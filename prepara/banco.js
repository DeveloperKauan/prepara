import {criarConsultaBancoPrivadoD1} from './banco-privado-d1.js';
import {normal, limpar, COND, ORDEM, TIPOS} from './banco-privado-comum.js';

// Nenhum arquivo é enviado. Só se aceita o snapshot verificado do próprio Prepara.
const snapshot = '64e198a8f340765920196ea3f51a0625a0e54cc8549a7ca94fa07cb9aa5abfe1';
const nomes = {ENEM:'Enem', PROVAO_PAULISTA:'Provão Paulista', UNICAMP:'Unicamp', FUVEST:'Fuvest', AUTORAL_PREPARACAO:'Autorais Prepara'};
const nome = v => nomes[v] || v;
const formatos = {META_HOLD:'Sem enunciado', VISUAL_HOLD:'Figura pendente', ANULADA_HOLD:'Questão anulada', CONDICIONAL_HOLD:'Material condicional', FATUAL_HOLD:'Modelo autoral', TEXTO_PRIVADO_HOLD_DECLARADO:'Texto em revisão', PEDAGOGIA_HOLD_SEM_ENUNCIADO:'Apoio de estudo'};
const n = valor => valor.toLocaleString('pt-BR');
const el = (tag, classe, texto) => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto != null) e.textContent = texto;
  return e;
};
function botao(titulo, acao, classe='outline small') {
  const b = el('button','btn '+classe,titulo);
  b.type='button'; b.onclick=acao;
  return b;
}
function rotulo(m) {
  return [nome(m.exame), m.edicao || '', m.fase && m.fase+'ª fase', m.dia && m.dia+'º dia', m.variante, m.grupo, m.idioma].filter(Boolean).join(' · ');
}
function abrirDados(db) {
  db.run('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; PRAGMA temp_store=MEMORY;');
  function linhas(sql,args=[]) {
    const st=db.prepare(sql);
    try {
      st.bind(args);
      const r=[];
      while (st.step()) r.push(st.getAsObject());
      return r;
    } finally { st.free(); }
  }
  // O leitor existente verifica o vínculo do anexo, o hash e a chave somente no detalhe solicitado.
  const consulta=criarConsultaBancoPrivadoD1({
    prepare(sql){return {sql,bind(...args){return {sql,args};}};},
    batch(comandos){return comandos.map(({sql,args})=>({success:true,results:linhas(sql,args)}));}
  });
  const indice=linhas(`SELECT q.id,exame,edicao,fase,dia,variante,grupo,idioma,disciplina,tema,habilidade,posicao,tipo_representacao,
    length(trim(prompt))>0 texto,
    EXISTS(SELECT 1 FROM imagens i WHERE i.questao_id=q.id AND i.alinea_id IS NULL AND i.tipo='ENUNCIADO_RASTER_PRIVADO' AND i.mime='image/png' AND i.publicado=0 AND i.treino=0 AND i.pontuavel=0) raster,
    EXISTS(SELECT 1 FROM respostas r WHERE r.questao_id=q.id AND r.publicado=0 AND r.treino=0 AND r.pontuavel=0) chave,
    (SELECT count(*) FROM alternativas o WHERE o.questao_id=q.id AND length(trim(o.texto))>0) opcoes,
    (como_comecar IS NOT NULL OR dica1 IS NOT NULL OR solucao IS NOT NULL OR EXISTS(SELECT 1 FROM alineas a WHERE a.questao_id=q.id)) apoio
    FROM v_questoes q WHERE ${COND} ORDER BY ${ORDEM}`);
  if (!indice.length || indice.some(m=>!TIPOS.includes(m.tipo_representacao))) throw Error();
  for (const m of indice) {
    m.objetiva=!!(m.texto && m.chave && [4,5].includes(m.opcoes) && ['FATUAL_HOLD','TEXTO_PRIVADO_HOLD_DECLARADO'].includes(m.tipo_representacao));
    m.busca=normal([rotulo(m),m.tema,m.habilidade,m.disciplina,m.posicao].join(' '));
  }
  return {indice,ler:params=>consulta(new URLSearchParams(params)),fechar:()=>db.close()};
}

export function montarBanco(raiz, exame='', oficial=true) {
  const topo=el('div','between');
  const titulo=el('h1',null,'Banco de ');
  titulo.append(el('em',null,'questões'));
  topo.append(titulo);
  const corpo=el('section','stack');
  raiz.classList.add('banco');
  raiz.replaceChildren(topo,corpo);
  const arquivo=el('input'); arquivo.type='file'; arquivo.accept='.sqlite3,.sqlite,.db';
  arquivo.setAttribute('aria-label','Banco SQLite do Prepara');
  const aviso=el('p','fine'); aviso.setAttribute('role','status');
  const abrir=botao('Abrir meu banco',()=>arquivo.click(),'primary');
  const inicial=el('div','panel stack');
  inicial.append(el('h2',null,'Questões do seu acervo'),el('p',null,'Selecione o arquivo .sqlite3 do Prepara. Ele fica neste aparelho e será fechado ao sair desta tela.'),abrir,aviso);
  if (oficial) {
    const link=el('a','btn plain small','Provas em PDF');link.href='#questoes/fontes';inicial.append(link);
  }
  corpo.append(inicial);
  let dados, geracao=0;
  function fechar() {
    geracao++; dados?.fechar(); dados=null; arquivo.value='';
    corpo.replaceChildren(inicial); fecharBtn.remove(); aviso.textContent='';
  }
  const fecharBtn=botao('Fechar banco',fechar,'plain small');
  arquivo.onchange=async()=>{
    const arq=arquivo.files[0];
    if (!arq) return;
    const g=++geracao; abrir.disabled=true; aviso.textContent='Conferindo o arquivo…';
    let db;
    try {
      if (arq.size!==69812224) throw Error();
      const bytes=new Uint8Array(await arq.arrayBuffer());
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
      if(hash!==snapshot) throw Error();
      const {default:init}=await import('./sqlite.js');
      const SQL=await init();
      if (geracao!==g || !raiz.isConnected) return;
      db=new SQL.Database(bytes);
      dados=abrirDados(db);
      topo.append(fecharBtn);
      filtros();
    } catch {
      db?.close();dados=null;arquivo.value='';fecharBtn.remove();corpo.replaceChildren(inicial);
      aviso.textContent='Use o arquivo SQLite do Prepara que acompanha esta versão.';
    } finally {abrir.disabled=false;}
  };
  function filtros() {
    const {indice}=dados;
    const painel=el('form','panel banco-filtros');
    const busca=el('input'); busca.type='search';busca.placeholder='Tema, habilidade ou número';busca.setAttribute('aria-label','Buscar no banco');
    painel.append(busca);
    function selecao(label, pares) {
      const select=el('select');select.setAttribute('aria-label',label);
      for(const [v,t] of pares) select.add(new Option(t,v));
      return select;
    }
    const modo=selecao('Material',[
      ['objetivas','Com alternativas e chave'],['enunciado','Com enunciado'],['apoio','Com apoio de estudo'],['todos','Acervo completo']
    ]);
    const chaves={exame:'Prova',edicao:'Edição',disciplina:'Disciplina',fase:'Fase',dia:'Dia',variante:'Caderno',idioma:'Idioma'};
    const mais=el('details','banco-mais'), grade=el('div','banco-filtros');
    mais.append(el('summary',null,'Mais filtros'),grade);
    const filtros={};
    for(const [k,label] of Object.entries(chaves)){
      const itens=[...new Set(indice.map(m=>m[k]).filter(Boolean))].sort((a,b)=>String(nome(a)).localeCompare(String(nome(b)),'pt-BR',{numeric:true}));
      if(k==='edicao') itens.reverse();
      const s=selecao(label,[['',label],...itens.map(v=>[v,limpar(nome(v))])]);
      filtros[k]=s;
      (['exame','edicao','disciplina'].includes(k)?painel:grade).append(s);
    }
    modo.name='material';
    filtros.exame.value=exame;
    const faixa=el('div','between'),status=el('span','fine');status.setAttribute('role','status');
    const prev=botao('Anterior',()=>mostrar(pos-1),'plain small'),prox=botao('Próxima',()=>mostrar(pos+1));
    const pagina=el('input');pagina.type='number';pagina.min='1';pagina.step='1';
    pagina.setAttribute('aria-label','Ir para resultado');
    const pular=el('form','row');
    pular.append(pagina,botao('Ir',()=>pular.requestSubmit(),'plain small'));
    pular.onsubmit=e=>{e.preventDefault();const i=pagina.valueAsNumber;if(Number.isInteger(i)&&i>0&&i<=lista.length)mostrar(i-1);};
    const controles=el('div','row');controles.append(prev,pular,prox);faixa.append(status,controles);
    const alvo=el('div','stack');
    const limparTudo=botao('Limpar filtros',()=>{painel.reset();mais.open=false;atualizar();},'plain small');
    painel.append(modo,limparTudo,mais);
    corpo.replaceChildren(painel,faixa,alvo);
    let lista=[],pos=0;
    function atualizar() {
      const q=normal(busca.value.trim());
      const ativos=Object.entries(filtros).filter(([,s])=>s.value);
      lista=indice.filter(m=>(modo.value==='todos'||(modo.value==='objetivas'?m.objetiva:modo.value==='enunciado'?m.texto||m.raster:m.apoio))
        && ativos.every(([k,s])=>String(m[k]??'')===s.value) && m.busca.includes(q));
      mostrar(0,false);
    }
    async function mostrar(i,focar=true) {
      const g=++geracao;pos=i;const m=lista[i];alvo.replaceChildren();
      pagina.max=String(lista.length);pagina.value=m?String(i+1):'';pagina.disabled=!m;
      prev.disabled=!m||i===0;prox.disabled=!m||i+1>=lista.length;
      status.textContent=(m?n(i+1)+' de '+n(lista.length):'0 resultados')+' · '+n(indice.length)+' registros no banco';
      if(!m){alvo.append(el('p','panel','Nenhum resultado. Altere o material ou limpe os filtros.'));return;}
      const card=el('article','panel question stack');
      const h=el('h2',null,'Questão '+m.posicao);h.tabIndex=-1;
      const id=el('div','between'); id.append(h,el('span','tag',formatos[m.tipo_representacao]));
      card.append(id,el('b',null,limpar(rotulo(m))),el('span','fine',limpar([m.disciplina,m.tema].filter(Boolean).join(' · '))));
      alvo.append(card);
      if(focar){h.focus({preventScroll:true});faixa.scrollIntoView({block:'start'});}
      const atual=()=>geracao===g&&card.isConnected;
      try{
        const d=await dados.ler({acao:'detalhe',id:m.id});
        if(!atual())return;
        if(!await parte(card,d,d.imagens,m,null,atual))return;
        for(const a of d.alineas){
          if(!atual())return;
          const sec=el('section','stack');sec.append(el('h3',null,'Alínea '+limpar(a.rotulo)));card.append(sec);
          await parte(sec,a,d.imagens,m,a.id,atual);
        }
        if(!atual())return;
        if(i+1<lista.length)card.append(botao('Próxima questão',()=>mostrar(i+1),'outline'));
      }catch{if(atual())card.append(el('p','fine','Esta questão está indisponível.'));}
    }
    painel.onsubmit=e=>{e.preventDefault();atualizar();};
    painel.onchange=e=>{if(e.target.tagName==='SELECT')atualizar();};
    let timer;
    busca.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(painel.isConnected)atualizar();},160);};
    atualizar();
  }
  window.addEventListener('pagehide',fechar);
  return ()=>{window.removeEventListener('pagehide',fechar);fechar();};

  async function parte(card,d,imagens,m,alinea,atual) {
    const vinculo={id:m.id,...alinea===null?{}:{alinea}};
    const anexos=imagens.filter(im=>im.alinea===alinea);
    const raster=anexos.some(im=>im.tipo==='ENUNCIADO_RASTER_PRIVADO');
    const temTexto=!!d.prompt?.trim();
    if(temTexto&&!raster)card.append(el('p','enunciado',d.prompt));
    if(anexos.length){
      const apoio=el('div','stack');
      const espera=el('p','fine','Carregando imagem…');card.append(espera);
      try {
        for(const im of anexos) {
          if(!atual())return false;
          const bytes=await dados.ler({acao:'imagem',...vinculo,imagem:im.id,escopo:'enunciado'});
          if(!atual())return false;
          const img=el('img','banco-imagem');img.alt=im.alt||'Recorte do enunciado sem descrição disponível';
          const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
          try {img.src=url;await img.decode();} finally {URL.revokeObjectURL(url);}
          apoio.append(img);
        }
        if(!atual())return false;
        espera.replaceWith(apoio);
      }catch{espera.textContent='Figura indisponível. Não foi possível abrir a questão inteira.';return false;}
    }
    const temEnunciado=raster||temTexto;
    if(!temEnunciado)card.append(el('p','fine',m.tipo_representacao==='ANULADA_HOLD'?'Item anulado.':'Enunciado ainda indisponível para esta parte.'));
    const opcoes=d.alternativas||[];
    const marcavel=temEnunciado&&[4,5].includes(opcoes.length)&&opcoes.every((o,i)=>o.rotulo==='ABCDE'[i]&&o.texto?.trim());
    const campo=el('fieldset');
    let escolha=null;
    if(marcavel) {
      campo.append(el('legend','sr','Escolha sua alternativa'));
      for(const o of opcoes) {
        const linha=el('div','banco-opcao'),label=el('label','option');
        const input=el('input');input.type='radio';input.name='alternativa-banco';input.value=o.rotulo;
        label.append(input,el('span',null,o.rotulo),document.createTextNode(o.texto));
        const riscar=botao('✂',()=>{
          const riscada=!input.disabled;
          if(riscada&&input.checked){input.checked=false;escolha=null;responder.disabled=true;}
          input.disabled=riscada;
          label.classList.toggle('riscada',riscada);
          riscar.setAttribute('aria-pressed',String(riscada));
        },'plain small');
        riscar.setAttribute('aria-label','Riscar alternativa '+o.rotulo);
        riscar.setAttribute('aria-pressed','false');
        input.onchange=()=>{escolha=o.rotulo;responder.disabled=false;};
        linha.append(label,riscar);campo.append(linha);
      }
      card.append(campo);
    } else if(temEnunciado&&opcoes.length) {
      for(const o of opcoes)card.append(el('p',null,o.rotulo+' · '+o.texto));
    }
    for(const [k,t] of [['como_comecar','Como começar'],['dica1','Dica 1'],['dica2','Dica 2']]){
      if(!d[k]?.trim())continue;
      const bloco=el('details'); bloco.append(el('summary',null,t),el('p','enunciado',d[k]));card.append(bloco);
    }
    const botoes=el('div','row'),saida=el('section','stack');
    saida.setAttribute('aria-live','polite');saida.tabIndex=-1;
    const responder=botao('Responder',()=>resolver(true),'primary');
    const revelar=botao('Resolução comentada',()=>resolver(false),'outline');
    responder.disabled=true;
    if(marcavel)botoes.append(responder);
    if(d.resolucao_disponivel)botoes.append(revelar);
    if(botoes.childElementCount)card.append(botoes,saida);
    async function resolver(marcar) {
      if(!atual()||campo.disabled||(marcar&&!escolha))return;
      campo.disabled=true; responder.disabled=revelar.disabled=true;
      try {
        const r=d.resolucao_disponivel?await dados.ler({acao:'resolucao',...vinculo}):{};
        if(!atual())return;
        if(marcar)saida.append(el('b',null,'Sua escolha · '+escolha));
        if(r.resposta) {
          const {letra,validade}=r.resposta;
          const categoria=validade==='MODELO_AUTORAL_NAO_OFICIAL'?'Resposta do modelo autoral':
            validade==='PRELIMINAR_NAO_DEFINITIVA'?'Gabarito preliminar':'Gabarito publicado, sem confirmação de versão definitiva';
          saida.append(el('b',null,categoria+' · '+letra));
        }else if(marcar)saida.append(el('p','fine','Sem chave confirmada para comparar sua escolha.'));
        if(r.solucao)saida.append(el('h3',null,'Resolução comentada'),el('p','enunciado',r.solucao));
        if(r.erro_comum)saida.append(el('h3',null,'Erro comum'),el('p','enunciado',r.erro_comum));
        saida.append(el('small','fine','Conferência pessoal, sem nota ou registro de tentativa.'));
        saida.focus({preventScroll:true});saida.scrollIntoView({block:'nearest'});
      } catch {
        campo.disabled=false;revelar.disabled=false;responder.disabled=!escolha;
        saida.textContent='Não foi possível abrir a resolução.';
      }
    }
    return true;
  }
}
