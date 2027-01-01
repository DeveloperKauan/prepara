import {readdir,readFile} from 'node:fs/promises';

const normal = v => String(v??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const campos = ['prova','ano','materia','fase','dia','grupo','caderno','idioma','origem'];
const tipos = ['Objetivas','Discursivas','Outros enunciados','Apoio de estudo','Catálogo','Somatórias'];
const codigosSomatoria = ['01','02','04','08','16'];
const ordem = ['Provão Paulista','Enem','Fuvest','Unicamp','Unesp','UEL','UEM','UERJ','UFU','UFPR','Prepara'];
const base = new URL('./questoes/',import.meta.url);

function descrever({meta, texto, opcoes, opcoesNaImagem, figuras, inicio, dica1, dica2, partes, rotulo, resolucao, proposicoes}) {
  return {meta, texto, opcoes, opcoesNaImagem, figuras, inicio, dica1, dica2, rotulo,
    proposicoes:proposicoes?.map(({codigo,texto})=>({codigo,texto})),
    temResolucao:!!resolucao, partes:partes?.map(descrever)};
}
function opcoesDe(registros, campo) {
  const opcoes = [...new Set(registros.map(q=>q.meta[campo]).filter(Boolean))];
  if(campo==='prova')return opcoes.sort((a,b)=>ordem.indexOf(a)-ordem.indexOf(b));
  if(campo==='ano')return opcoes.sort((a,b)=>b-a);
  return opcoes.sort((a,b)=>String(a).localeCompare(String(b),'pt-BR',{numeric:true}));
}

// A projeção contém apenas material de estudo. O servidor nunca abre o SQLite privado.
export async function carregarQuestoes(indice) {
  const porId = new Map(), imagens = new Map(), registros = [];
  // Os recortes ficam em disco. Manter apenas os quatro últimos pacotes evita
  // carregar o acervo inteiro na memória do serviço.
  const recentes=new Map();
  async function imagem(id) {
    const nome=imagens.get(id);
    if(!nome)return null;
    if(!recentes.has(nome)){
      if(recentes.size>=4)recentes.delete(recentes.keys().next().value);
      recentes.set(nome,readFile(new URL(nome,base),'utf8').then(JSON.parse));
    }
    try { return Buffer.from((await recentes.get(nome))[id],'base64'); }
    catch { recentes.delete(nome); return null; }
  }
  for (const nome of (await readdir(base)).sort()) {
    if(!/^[a-z_]+-\d+\.json$/.test(nome)) continue;
    const lote = JSON.parse(await readFile(new URL(nome,base),'utf8'));
    if(nome.startsWith('figuras-')) {
      for(const id of Object.keys(lote)){
        if(!/^[a-f0-9]{24}$/.test(id)||imagens.has(id))throw Error('Identidade de imagem inválida');
        imagens.set(id,nome);
      }
      continue;
    }
    for(const q of lote) {
      const m=q.meta;
      if(m.condicao==='Anulada')continue;
      if(porId.has(m.id)||!tipos.includes(m.tipo))throw Error('Ocorrência inconsistente');
      if(m.tipo==='Objetivas') {
        const raster=q.opcoesNaImagem==='ABCDE' && q.opcoes===undefined &&
          ['Enem','Provão Paulista','Fuvest'].includes(m.prova) && !m.autoral &&
          q.figuras?.some(im=>im.inteira && !im.antes && !im.opcao);
        const textual=q.opcoesNaImagem===undefined && q.texto?.trim() &&
          Array.isArray(q.opcoes) && [4,5].includes(q.opcoes.length) &&
          q.opcoes.every(v=>typeof v==='string'&&v.trim());
        const perfil=raster?'ABCDE':'ABCDE'.slice(0,q.opcoes?.length);
        if(m.condicao||(!raster&&!textual)||!Array.from(perfil).includes(q.resolucao?.alternativa)||
           !q.resolucao?.explicacao||!q.inicio||!q.dica1||!q.dica2)
          throw Error('Objetiva incompleta');
        const visuais=q.figuras?.filter(im=>im.opcao).map(im=>im.opcao).sort().join('');
        if(visuais&&(!textual||visuais!==perfil))throw Error('Alternativas visuais incompletas');
      }
      if(m.tipo==='Somatórias'){
        const r=q.resolucao, corretas=r?.corretas, explicacoes=r?.porProposicao;
        const completa=Array.isArray(q.proposicoes)&&q.proposicoes.length===5&&
          q.proposicoes.every((p,i)=>p.codigo===codigosSomatoria[i]&&typeof p.texto==='string'&&p.texto.trim());
        const chave=Array.isArray(corretas)&&corretas.every(c=>codigosSomatoria.includes(c))&&
          new Set(corretas).size===corretas.length&&Number.isInteger(r.soma)&&r.soma>=0&&r.soma<=31&&
          r.soma===corretas.reduce((s,c)=>s+Number(c),0);
        const comentada=Array.isArray(explicacoes)&&explicacoes.length===5&&chave&&
          explicacoes.every((p,i)=>p.codigo===codigosSomatoria[i]&&p.correta===corretas.includes(p.codigo)&&
            typeof p.explicacao==='string'&&p.explicacao.trim());
        if(m.condicao||m.autoral||m.prova!=='UEM'||m.formato!=='somatoria'||!m.fonte?.trim()||
           q.opcoes!==undefined||q.opcoesNaImagem!==undefined||q.partes!==undefined||r?.alternativa!==undefined||
           !q.texto?.trim()||!q.inicio||!q.dica1||!q.dica2||!r?.explicacao||!r.erro||
           r.validade!=='UEM_DEFINITIVO_PUBLICADO'||!completa||!chave||!comentada)
          throw Error('Somatória incompleta');
      }
      if(m.tipo==='Discursivas'){
        const transcrita=['texto','texto_com_figura'].includes(m.formato);
        const completa=transcrita
          ? q.texto?.trim() && m.fonte?.trim() && q.partes?.every(a=>a.texto?.trim()) &&
            (m.formato==='texto'?!q.figuras?.length:q.figuras?.some(im=>im.alt?.trim()&&!im.inteira))
          : q.figuras?.some(im=>im.inteira);
        if(m.condicao||m.autoral||!completa||!q.partes?.length||
           !q.partes.every(p=>p.rotulo&&p.inicio&&p.dica1&&p.dica2&&p.resolucao?.explicacao))
          throw Error('Discursiva incompleta');
      }
      m.origem=m.autoral?'Modelo autoral':m.condicao||'Prova';
      const {id,...metadados}=m;
      q.busca=normal([...Object.values(metadados),q.texto,...(q.partes||[]).map(a=>a.texto),...(q.proposicoes||[]).map(a=>a.texto)].join(' '));
      porId.set(m.id,q);
      registros.push(q);
    }
  }
  for(const q of registros)for(const bloco of [q,...(q.partes||[])])
    for(const im of [...(bloco.figuras||[]),...(bloco.resolucao?.figuras||[])])
      if (!imagens.has(im.id)) throw Error('Figura ausente');
  const largura=q=>q.texto?.length||0;
  registros.sort((a,b)=>Number(!!a.meta.autoral)-Number(!!b.meta.autoral)||
    ordem.indexOf(a.meta.prova)-ordem.indexOf(b.meta.prova)||(b.meta.ano||0)-(a.meta.ano||0)||
    Number(!!a.figuras)-Number(!!b.figuras)||a.meta.numero-b.meta.numero||
    largura(a)-largura(b)||a.meta.id.localeCompare(b.meta.id));
  if(indice){
    const posicoes=new Map();
    for(const q of registros){
      const pos=(posicoes.get(q.meta.tipo)||0)+1;
      posicoes.set(q.meta.tipo,pos);
      indice.set(q.meta.id,{...q,pos});
    }
  }
  const porTipo=tipos.map(tipo=>({tipo,total:registros.filter(q=>q.meta.tipo===tipo).length}));
  function buscar(p) {
    const permitidos=new Set([...campos,'q','tipo','pos']);
    for(const [k,v] of p) if(!permitidos.has(k)||p.getAll(k).length!==1||v.length>160)return null;
    const tipo=p.get('tipo')||tipos[0],pos=p.get('pos')||'1';
    if(!tipos.includes(tipo)||!/^([1-9]\d{0,5})$/.test(pos))return null;
    const consulta=normal(p.get('q'));
    const porNumero=/^(?:q(?:uestao)?\s*)?0*(\d{1,3})$/.exec(consulta);
    const termos=consulta.split(/\s+/).filter(Boolean);
    const grupo=registros.filter(q=>q.meta.tipo===tipo);
    const prova=p.get('prova');
    const amostra=prova?grupo.filter(q=>q.meta.prova===prova):grupo;
    const filtros=Object.fromEntries(campos.map(k=>[k,opcoesDe(k==='prova'||k==='origem'?grupo:amostra,k)]));
    const ativos=campos.filter(k=>p.get(k));
    const lista=amostra.filter(q=>ativos.every(k=>String(q.meta[k]??'')===p.get(k))&&
      (porNumero?q.meta.numero===Number(porNumero[1]):termos.every(t=>q.busca.includes(t))));
    const i=Math.min(Number(pos),lista.length);
    return {tipos:porTipo, filtros, total:lista.length, pos:i, questao:i?descrever(lista[i-1]):null};
  }
  return async function atender(req,res,url,json) {
    if(!['GET','HEAD'].includes(req.method))return json(req,res,405,{erro:'metodo_invalido'},{Allow:'GET, HEAD'});
    const {pathname,searchParams:p}=new URL(url,'http://localhost');
    const falha=()=>json(req,res,404,{erro:'indisponivel'});
    if(pathname==='/v1/questoes') {
      const r=buscar(p);
      return r?json(req,res,200,r):json(req,res,400,{erro:'filtro_invalido'});
    }
    if(p.size)return falha();
    const sol=pathname.match(/^\/v1\/questoes\/([0-9a-f]{18})\/resolucao(?:\/(\d{1,2}))?$/);
    if(sol){
      const q=porId.get(sol[1]);
      const r=(sol[2]===undefined?q:q?.partes?.[Number(sol[2])])?.resolucao;
      return r?json(req,res,200,r):falha();
    }
    const img=pathname.match(/^\/v1\/questoes\/imagem\/([0-9a-f]{24})$/);
    const b=img&&await imagem(img[1]);
    if(!b)return falha();
    res.writeHead(200,{'Content-Type':'image/webp','Content-Length':b.length,
      'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=86400'});
    res.end(req.method==='HEAD'?undefined:b);
  };
}
