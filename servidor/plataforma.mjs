import {randomUUID} from 'node:crypto';
import {abrirBanco,criarContas,exigir,texto,transacao} from './contas.mjs';
import {normalizarPerfil,janelaHoje,montarHoje} from './perfil.mjs';
import {aulas,progresso,revisar} from './ensino.mjs';
import {comunidade} from './comunidade.mjs';

async function ler(req){
  exigir(req.headers['content-type']?.split(';')[0]==='application/json','tipo_invalido',415);
  const partes=[];
  let total=0;
  for await(const b of req){
    total+=b.length;
    exigir(total<=65536,'pedido_grande',413);
    partes.push(b);
  }
  let d;
  try {d=JSON.parse(Buffer.concat(partes).toString());}catch{}
  exigir(d && typeof d==='object'&&!Array.isArray(d));
  return d;
}
function limitador(){
  const uso=new Map();
  return (k,max)=>{
    const agora=Date.now();
    if(uso.size>5000){
      for(const [chave,v] of uso)if(v.ate<=agora)uso.delete(chave);
      exigir(uso.size<=5000,'tente_mais_tarde',429);
    }
    if(!uso.has(k)||uso.get(k).ate<=agora)uso.set(k,{ate:agora+60000,n:0});
    exigir(++uso.get(k).n<=max,'tente_mais_tarde',429);
  };
}
export function criarPlataforma({arquivo,origem,tutor},raiz,indice,json){
  const url=new URL(origem);
  exigir(url.origin===origem&&(url.protocol==='https:'||
    (url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))),'origem_invalida');
  const db=abrirBanco(arquivo,raiz);
  const contas=criarContas(db,url.protocol==='https:');
  const limitar=limitador();
  const catalogo=aulas.map(({resposta,explicacao,...a})=>a);
  async function executar(req,res){
    const rota=req.url.replace(/^\/v1\/(app\/)?/,'');
    const leitura=req.method==='GET';
    if(!leitura){
      exigir(req.headers.origin===origem,'origem_invalida',403);
      exigir(req.method===(rota==='perfil'?'PUT':'POST'),'metodo_invalido',405);
    }
    const aluno=contas.sessao(req);
    if(rota==='sessao'&&leitura)return {usuario:aluno?.usuario??null,ia:!!tutor};
    if(!leitura&&['entrar','cadastrar','recuperar'].includes(rota)){
      limitar('acesso:'+req.socket.remoteAddress,30);
      const d=await ler(req);
      limitar('usuario:'+texto(d.usuario,32).toLowerCase(),10);
      return contas.entrar(res,rota,d);
    }
    if(rota==='sair'&&!leitura){contas.sair(res,aluno);return {ok:true};}
    exigir(aluno,'sessao_necessaria',401);
    exigir(!req.headers['x-prepara-usuario']||req.headers['x-prepara-usuario']===aluno.usuario,'sessao_alterada',409);
    const uid=aluno.id;
    limitar(uid,180);
    const snapshot={perfil:JSON.parse(aluno.perfil),versao:aluno.versao};
    if(leitura){
      if(rota==='perfil')return snapshot;
      if(rota==='hoje'){
        const j=janelaHoje(Date.now());
        const atividade=db.prepare('SELECT COUNT(*) respondidas,COALESCE(SUM(acerto),0) acertos FROM respostas WHERE aluno=? AND dia=?').get(uid,j.data);
        return montarHoje(snapshot,j,atividade);
      }
      if(rota==='progresso')return progresso(db,aluno,indice);
      if(rota==='aulas')return catalogo;
      if(rota==='grupos')return comunidade(db,aluno,rota);
      if(rota==='redacoes')return db.prepare('SELECT id,tema,versao,instante FROM redacoes WHERE aluno=? ORDER BY instante DESC').all(uid);
      exigir(false,'rota_indisponivel',404);
    }
    const d=await ler(req);
    exigir(contas.sessao(req)?.id===uid,'sessao_necessaria',401);
    const agora=Date.now();
    if(rota==='perfil'){
      let perfil;
      try {perfil=normalizarPerfil(d.perfil);}catch{exigir(false,'perfil_invalido');}
      exigir(Number.isSafeInteger(d.versao));
      exigir(db.prepare('UPDATE alunos SET perfil=?,versao=versao+1 WHERE id=? AND versao=?')
        .run(JSON.stringify(perfil),uid,d.versao).changes,'perfil_atualizado',409);
      return {perfil,versao:d.versao+1};
    }
    if(rota==='favorito'||rota==='responder'){
      const q=indice.get(d.id);
      exigir(q,'questao_indisponivel',404);
      if(rota==='favorito'){
        exigir(typeof d.ativo==='boolean');
        if(d.ativo)db.prepare('INSERT OR IGNORE INTO estudo VALUES(?,?,1)').run(uid,d.id);
        else db.prepare('DELETE FROM estudo WHERE aluno=? AND questao=?').run(uid,d.id);
        return {ativo:d.ativo};
      }
      exigir(['Objetivas','Somatórias'].includes(q.meta.tipo));
      const escolha=texto(d.escolha,5);
      if(q.meta.tipo==='Objetivas')exigir(escolha.length===1 && 'ABCDE'.slice(0,q.opcoes?.length??5).includes(escolha));
      else exigir(/^(?:[0-9]|[12][0-9]|3[01])$/.test(escolha));
      const acerto=escolha===String(q.resolucao.alternativa??q.resolucao.soma);
      const op=texto(d.operacao,64,16);
      const inseriu=db.prepare('INSERT OR IGNORE INTO respostas VALUES(?,?,?,?,?,?,?)')
        .run(uid,op,d.id,escolha,+acerto,janelaHoje(agora).data,agora).changes;
      if(!inseriu)exigir(db.prepare('SELECT 1 FROM respostas WHERE aluno=? AND operacao=? AND questao=? AND escolha=?')
        .get(uid,op,d.id,escolha),'operacao_reutilizada',409);
      return {acerto};
    }
    if(rota==='aula'){
      const a=aulas.find(x=>x.id===d.id);
      exigir(a);
      const acerto=texto(d.resposta,60)===a.resposta;
      if(acerto)db.prepare('INSERT OR IGNORE INTO aulas VALUES(?,?,?)').run(uid,a.id,janelaHoje(agora).data);
      return {acerto,explicacao:a.explicacao};
    }
    if(rota==='redacao'){
      const r=db.prepare('SELECT id,tema,texto,versao FROM redacoes WHERE id=? AND aluno=?').get(texto(d.id,36),uid);
      exigir(r,'redacao_indisponivel',404);
      const versoes=db.prepare('SELECT versao,instante FROM revisoes WHERE id=? ORDER BY versao DESC').all(r.id);
      if(d.versao!=null){
        exigir(Number.isSafeInteger(d.versao));
        const anterior=db.prepare('SELECT tema,texto FROM revisoes WHERE id=? AND versao=?').get(r.id,d.versao);
        exigir(anterior,'versao_indisponivel',404);
        Object.assign(r,anterior);
      }
      return {...r,versoes,revisao:revisar(r.texto)};
    }
    if(rota==='salvar-redacao'){
      const tema=texto(d.tema,180),conteudo=texto(d.texto,12000);
      const id=d.id?texto(d.id,36):randomUUID();
      if(!d.id)db.prepare('INSERT INTO redacoes VALUES(?,?,?,?,1,?)').run(id,uid,tema,conteudo,agora);
      else{
        exigir(Number.isSafeInteger(d.versao));
        transacao(db,()=>{
          exigir(db.prepare(`INSERT INTO revisoes SELECT id,versao,tema,texto,instante FROM redacoes
            WHERE aluno=? AND id=? AND versao=?`).run(uid,id,d.versao).changes,'versao_desatualizada',409);
          db.prepare('UPDATE redacoes SET tema=?,texto=?,versao=versao+1,instante=? WHERE aluno=? AND id=?')
            .run(tema,conteudo,agora,uid,id);
        });
      }
      return {id,versao:d.id?d.versao+1:1,revisao:revisar(conteudo)};
    }
    if(rota==='mico'){
      limitar('mico:'+uid,10);
      const pergunta=texto(d.pergunta,900);
      const resumo=progresso(db,aluno,indice);
      const q=indice.get(d.id);
      const redacao=d.redacao?texto(d.redacao,12000):null;
      if(tutor&&d.usarIA===true){
        const contexto={pergunta,redacao,materia:resumo.materia,questao:q?.texto,dica:q?.dica1};
        const resposta=await tutor(contexto);
        exigir(typeof resposta==='string'&&resposta.trim(),'tutor_indisponivel',502);
        return {resposta:resposta.slice(0,6000),ia:true};
      }
      if(redacao)return {resposta:revisar(redacao).sugestoes.join(' ')};
      if(q)return {resposta:[q.inicio,q.dica1,q.dica2].filter(Boolean).join(' ')||'Comece identificando o comando da questão.'};
      const termos=pergunta.toLowerCase().split(/\s+/).filter(t=>t.length>3);
      const aula=aulas.find(a=>termos.some(t=>(a.materia+' '+a.titulo).toLowerCase().includes(t)));
      return {resposta:aula?.texto||('Você tem '+resumo.erros.length+' questões para revisar. '+
        (resumo.plano[0]?'Comece por '+resumo.plano[0].titulo+'.':'Revise as soluções das questões que já respondeu.'))};
    }
    return comunidade(db,aluno,rota,d);
  }
  return {metricas:()=>({
    ...Object.fromEntries(['alunos','respostas','redacoes','grupos','aulas'].map(t=>[t,db.prepare('SELECT COUNT(*) n FROM '+t).get().n])),
    sessoesAtivas:db.prepare('SELECT COUNT(*) n FROM sessoes WHERE expira>?').get(Date.now()).n
  }),fechar:()=>db.close(),async atender(req,res){
    try {json(req,res,200,await executar(req,res));}
    catch(e){json(req,res,e.status||500,{erro:e.status?e.message:'servico_indisponivel'});}
  }};
}
