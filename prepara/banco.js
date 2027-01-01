import {icon} from './ui.js';

const fonteFinalUnesp2020 = 'https://vestibular.unesp.br/Home/2020/gabarito_apos_recursos_vnsp1901_prova_1a_fase_15nov2019.pdf';
export function fonteAposRecursosUnesp(m, r) {
  return !m.autoral && m.prova === 'Unesp' && m.ano === 2020 && m.fase === 1 && m.dia === 1
    && m.caderno === 'Conhecimentos Gerais 001 — imprensa V1'
    && r.validade === 'GABARITO_APOS_RECURSOS' && r.fonteGabarito === fonteFinalUnesp2020
    ? fonteFinalUnesp2020 : null;
}
const chavesUfutipo1=new Map([
  [2024,{url:'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/4898db26f9e2d470f0d9931c4fc7b901',inicio:41,fim:48,idiomas:['Inglês','Espanhol']}],
  [2025,{url:'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/4c72c61607ee5069a12fc62b912c3bdc',inicio:41,fim:48,idiomas:['Inglês','Espanhol']}],
  [2026,{url:'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/b54b25d3e55ecd6033db40a728a21ca1',inicio:16,fim:20,idiomas:['Inglês','Espanhol','Francês']}],
]);
const suplementosFrancesUfu=new Map([
  [2024,{caderno:'2024-2 — Francês (suplemento)',url:'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/b42a895fb052aa5ec44b75d31af69a2a'}],
  [2025,{caderno:'2025-2 — Francês (Tipo único)',url:'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/a2ac50785658b26c06e6764f412d2229'}],
]);
export function fonteDefinitivaUfu(m,r) {
  const fr=suplementosFrancesUfu.get(m.ano);
  if(fr && !m.autoral && m.prova==='UFU' && m.fase===1 && m.dia===1 && m.numero>=41 && m.numero<=48 && m.idioma==='Francês' && m.caderno===fr.caderno)
    return r.validade==='UFU_DEFINITIVO_PUBLICADO' && r.fonteGabarito===fr.url ? fr.url : null;
  const folha=chavesUfutipo1.get(m.ano);
  if(!folha||m.autoral||m.prova!=='UFU'||m.fase!==1||m.dia!==1||r.validade!=='UFU_DEFINITIVO_PUBLICADO'||r.fonteGabarito!==folha.url) return null;
  const linguas=m.numero>=folha.inicio && m.numero<=folha.fim,base=m.ano+'-2 — Tipo 1';
  return (linguas ? folha.idiomas.includes(m.idioma) && m.caderno===base+' — '+m.idioma : !m.idioma && m.caderno===base) ? folha.url : null;
}
const fontesFinaisUfpr=new Map([
  [2024,'https://servicos.nc.ufpr.br/documentos/ps2024/provas/Geral.pdf'],
  [2025,'https://servicos.nc.ufpr.br/documentos/ps2025/provas/definitivo/Geral.pdf'],
  [2026,'https://servicos.nc.ufpr.br/documentos/ps2026/provas/definitivo/Geral.pdf'],
]);
export function fonteDefinitivaUfpr(m,r) {
  const fonte=fontesFinaisUfpr.get(m.ano);
  return !m.autoral && m.prova==='UFPR' && fonte && m.fase===1 && m.dia===1 && m.caderno==='Geral (ordem publicada)'
    && r.validade==='GABARITO_DEFINITIVO' && r.fonteGabarito===fonte ? fonte : null;
}
const rota = '/v1/questoes';
const n = x => x.toLocaleString('pt-BR');
const letras = 'ABCDE';
const el = (tag, classe, txt) => {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (txt != null) node.textContent = txt;
  return node;
};
function botao(texto, acao, classe='outline small') {
  const b = el('button','btn '+classe,texto);
  b.type='button'; b.onclick=acao;
  return b;
}
async function ler(url, signal) {
  const r = await fetch(url,{signal, credentials:'omit', cache:'no-store', redirect:'error'});
  if (!r.ok) throw Error();
  return r.json();
}
const campos = {prova:'Prova',materia:'Disciplina',ano:'Ano',fase:'Fase',dia:'Dia',grupo:'Série e aplicação',caderno:'Caderno',idioma:'Idioma',origem:'Origem'};
const todos = {prova:'Todas as provas', materia:'Todas as disciplinas',ano:'Todos os anos',origem:'Todas as origens'};
const preferencias = new Map();
const rascunhos = new Map();
const nomes = {Objetivas:'Questões objetivas',Discursivas:'Discursivas','Outros enunciados':'Outros enunciados','Apoio de estudo':'Apoio de estudo','Catálogo':'Catálogo',Somatórias:'Questões de somatória'};
function legenda(m) {
  return [m.prova,m.ano,m.fase&&m.fase+'ª fase',m.dia&&m.dia+'º dia',m.grupo,m.caderno,m.idioma].filter(Boolean).join(' · ');
}
function imagem(figura, falhou) {
  const img=el('img','bq-imagem');
  img.alt=figura.alt||'Figura da questão';
  img.onerror=()=>{img.replaceWith(el('p','fine','Não foi possível carregar a figura.'));falhou?.();};
  img.src=rota+'/imagem/'+figura.id;
  return img;
}
function ampliar(imagens) {
  const dlg=el('dialog','bq-ampliada');
  dlg.setAttribute('aria-label','Imagens da questão');
  const faixa=el('div','between');
  const area=el('div','bq-rolagem');
  const zoom=botao('Ajustar à tela',()=>{
    const ajustar=area.classList.toggle('ajustar');
    zoom.textContent=ajustar?'Tamanho original':'Ajustar à tela';
    area.scrollTo(0,0);
  });
  faixa.append(zoom,botao('Fechar',()=>dlg.close(),'primary small'));
  for(const img of imagens)area.append(img.cloneNode(false));
  dlg.append(faixa,area);
  imagens[0].closest('.bq-card').append(dlg);
  dlg.onclose=()=>dlg.remove();
  dlg.showModal();
}
function ajuda(titulo, conteudo) {
  const d=el('details','bq-ajuda');
  d.append(el('summary',null,titulo),el('p','bq-texto',conteudo));
  return d;
}

function montarDicas(card,d,id){
  const pistas=[['Como começar',d.inicio,'compass'],['Dica 1',d.dica1,'lightbulb'],['Dica 2',d.dica2,'sparkles']].filter(([,t])=>t);
  if(!pistas.length)return;
  const caixa=el('div','bq-dicas'),cab=el('div','bq-dicas-topo');
  const titulo=el('strong','bq-miolo','Dicas do Miolo');
  const atalhos=el('div','bq-passos'),fala=el('p','bq-pista');
  fala.id=id;
  fala.setAttribute('aria-live','polite');
  fala.setAttribute('aria-atomic','true');
  atalhos.setAttribute('role','group');
  atalhos.setAttribute('aria-label','Dicas do Miolo');
  for(const [nome,conteudo,icone] of pistas){
    const b=el('button','bq-passo');
    b.type='button';
    b.innerHTML=icon(icone);
    b.append(el('span',null,nome));
    b.setAttribute('aria-controls',id);
    b.setAttribute('aria-expanded','false');
    b.onclick=()=>{
      const abrir=b.getAttribute('aria-expanded')==='false';
      for(const outro of atalhos.children)outro.setAttribute('aria-expanded',String(abrir&&outro===b));
      fala.textContent=abrir?conteudo:'';
    };
    atalhos.append(b);
  }
  cab.append(titulo,atalhos);
  caixa.append(cab,fala);
  card.append(caixa);
}

export function montarBanco(raiz,prova='',conta=null) {
  const filtro = conta ? {tipo:conta.tipo||"Objetivas",pos:conta.pos||1,prova} : preferencias.get(prova)||{prova,tipo:'Objetivas',pos:1};
  if(!conta)preferencias.set(prova,filtro);
  else rascunhos.clear();
  let controle, atual;
  raiz.classList.add('banco');
  raiz.innerHTML=`
    <div class="between bq-titulo"><h1>Banco de <em>questões</em></h1>
      <a class="btn plain small" href="#questoes/fontes">Provas em PDF ${icon('arrow-right')}</a>
    </div>
    <div class="bq-layout">
      <details class="panel bq-filtros">
        <summary>${icon('search')} Filtrar questões</summary>
        <form role="search">
          <label>Buscar<input type="search" name="q" placeholder="Número, assunto ou palavra" maxlength="120"></label>
          <label>Material<select name="tipo"></select></label>
          <div class="bq-principais"></div>
          <details class="bq-extra"><summary>Mais filtros</summary><div></div></details>
          <button class="btn primary small">Buscar</button>
          <button type="button" class="btn plain small" data-limpar>Limpar filtros</button>
        </form>
      </details>
      <section class="bq-itens">
        <div class="between bq-barra">
          <span role="status">Carregando questões…</span>
          <div class="row">
            <button class="btn plain small" aria-label="Anterior" disabled>${icon('arrow-left')}</button>
            <form><input type="number" aria-label="Ir para questão" min="1" step="1" required><button class="btn plain small">Ir</button></form>
            <button class="btn outline small" aria-label="Próxima" disabled>Próxima ${icon('arrow-right')}</button>
          </div>
        </div>
        <div class="bq-corpo"></div>
      </section>
    </div>`;
  const $ = s=>raiz.querySelector(s);
  const lateral=$('.bq-filtros'),form=$('.bq-filtros form'),extra=$('.bq-extra');
  const alvo=$('.bq-corpo'),status=$('[role=status]'),salto=$('.bq-barra form'),numero=salto.querySelector('input');
  const anterior=$('[aria-label="Anterior"]'),proxima=$('[aria-label="Próxima"]');
  const celular=matchMedia('(max-width: 800px)');
  lateral.open=!celular.matches;
  form.elements.q.value=filtro.q||'';
  for(const [k,t] of Object.entries(campos)) {
    const l=el('label',null,t),s=el('select'); s.name=k;
    l.append(s); (todos[k]?$('.bq-principais'):extra.querySelector('div')).append(l);
  }
  function opcoes(s,itens,padrao) {
    s.replaceChildren();
    if(padrao)s.add(new Option(padrao,''));
    for(const [valor,texto] of itens)s.add(new Option(texto,valor));
    s.value=filtro[s.name]||'';
  }
  function preencher(r) {
    opcoes(form.elements.tipo,r.tipos.map(({tipo,total})=>[tipo,nomes[tipo]+' ('+n(total)+')']));
    let extras=false;
    for(const [k,vals] of Object.entries(r.filtros)) {
      const s=form.elements[k];
      opcoes(s,vals.map(v=>[v,v]),todos[k]||'Todos');
      s.parentElement.hidden=(!todos[k]&&!vals.length)||(k==='origem'&&vals.length<=1&&!filtro.origem);
      if(!todos[k]&&vals.length)extras=true;
    }
    extra.hidden=!extras;
    if(filtro.q||Object.keys(campos).some(k=>filtro[k])) {
      lateral.querySelector('summary').lastChild.textContent=' Filtros aplicados';
    } else lateral.querySelector('summary').lastChild.textContent=' Filtrar questões';
  }
  function buscar(foco) {
    filtro.q=form.elements.q.value.trim();
    if(foco&&celular.matches)lateral.open=false;
    carregar(1,foco);
  }
  form.onsubmit=e=>{e.preventDefault();buscar(true);};
  form.onchange=e=>{
    const s=e.target;
    if(s.tagName!=='SELECT')return;
    if(s.name==='tipo'||s.name==='prova'){
      for(const k in campos){
        if(s.name==='prova'&&k==='origem')continue;
        delete filtro[k];
      }
    }
    filtro[s.name]=s.value;
    buscar(false);
  };
  function limpar(){
    for(const k of Object.keys(filtro))delete filtro[k];
    filtro.tipo='Objetivas';form.elements.q.value='';extra.open=false;
    buscar(true);
  }
  $('[data-limpar]').onclick=limpar;
  salto.onsubmit=e=>{e.preventDefault();if(salto.checkValidity())carregar(numero.valueAsNumber,true);};
  anterior.onclick=()=>carregar(filtro.pos-1,true);
  proxima.onclick=()=>carregar(filtro.pos+1,true);
  let timer;
  form.elements.q.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>buscar(false),340);};

  async function carregar(pos,foco) {
    clearTimeout(timer);controle?.abort();
    controle=new AbortController();
    const signal=controle.signal;
    filtro.pos=pos;
    anterior.disabled=proxima.disabled=numero.disabled=true;
    alvo.setAttribute('aria-busy','true');
    alvo.replaceChildren();status.textContent='Buscando…';
    try {
      const r=await ler(rota+'?'+new URLSearchParams(filtro),signal);
      if(signal.aborted||!raiz.isConnected)return;
      preencher(r);
      alvo.removeAttribute('aria-busy');
      filtro.pos=r.pos||1; numero.max=String(r.total);numero.value=r.pos?String(r.pos):'';
      numero.disabled=!r.total;
      anterior.disabled=r.pos<=1; proxima.disabled=r.pos>=r.total;
      if(!r.questao){
        status.textContent='Nenhum resultado';
        const vazio=el('div','panel stack');
        vazio.append(el('h2',null,'Nenhuma questão com esses filtros'),botao('Limpar filtros',limpar));
        alvo.append(vazio);return;
      }
      status.textContent=n(r.pos)+' de '+n(r.total)+(r.total===1?' resultado':' resultados');
      atual=r.questao;
      const m=atual.meta;
      const card=el('article','panel bq-card'),cab=el('div','bq-cab');
      const h=el('h2',null,'Questão '+m.numero); h.tabIndex=-1;
      cab.append(h,el('span','bq-prova',legenda(m)));
      const tags=el('div','row bq-tags');
      for(const t of [m.materia,m.tema,m.origem!=='Prova'?m.origem:null].filter(Boolean))tags.append(el('span',null,t));
      card.append(cab,tags);
      conta?.opcoes(card,m);
      if(m.fonte)card.append(el('small','fine',m.fonte));
      alvo.append(card);
      const sequencia=()=>carregar(r.pos+1,true);
      const rodape=el('div','row bq-rodape');
      if(r.pos<r.total)rodape.append(botao('Próxima questão',sequencia,'primary small'));
      else rodape.append(botao('Voltar à primeira',()=>carregar(1,true)));
      const bloqueios=[];
      const falhou=()=>{
        if(signal.aborted)return;
        for(const travar of bloqueios)travar();
        const aviso=el('div','row');
        aviso.append(el('span',null,'Imagem indisponível.'),botao('Tentar de novo',()=>carregar(r.pos,true)));
        if(!card.querySelector('[role=alert]')){aviso.setAttribute('role','alert');card.prepend(aviso);}
      };
      montarParte(card,atual,m,signal,falhou,bloqueios,undefined,conta);
      for(const [i,a] of (atual.partes||[]).entries()){
        const sec=el('section','bq-parte');sec.append(el('h3',null,'Item '+a.rotulo));
        montarParte(sec,a,m,signal,falhou,bloqueios,i);card.append(sec);
      }
      card.append(rodape);
      if(foco){
        h.focus({preventScroll:true});
        $('.bq-barra').scrollIntoView({block:'start'});
      }
    }catch{
      if(!signal.aborted){
        status.textContent='Não foi possível carregar esta questão.';
        alvo.removeAttribute('aria-busy');alvo.replaceChildren(botao('Tentar novamente',()=>carregar(pos,true)));
      }
    }
  }
  carregar(filtro.pos,false);
  window.scrollTo(0,0);
  return ()=>{clearTimeout(timer);controle?.abort();};
}

function montarParte(card,d,m,signal,falhou,bloqueios,i,conta) {
  const figuras=d.figuras||[];
  const integral=figuras.some(im=>im.inteira);
  const imagens=figuras.map(fig=>imagem(fig,falhou));
  const decodificar=Promise.all(imagens.map(img=>img.decode()));
  if(imagens.length){
    const abrir=botao(imagens.length===1?'Ampliar imagem':'Ampliar imagens',()=>ampliar(imagens),'plain small');
    abrir.classList.add('bq-ampliar');
    abrir.disabled=true;
    decodificar.then(()=>{if(!signal.aborted)abrir.disabled=false;},()=>{});
    card.append(abrir);
  }
  card.append(...imagens.filter((_,j)=>figuras[j].antes));
  if(d.texto&&!integral)card.append(el('p','bq-texto',d.texto));
  card.append(...imagens.filter((_,j)=>!figuras[j].antes&&!figuras[j].opcao));
  if(integral&&d.texto)card.append(ajuda('Ler em texto',d.texto));
  if(i==null&&!d.texto&&!integral&&!d.partes?.length) {
    const info=m.tipo==='Catálogo'?'Este registro ainda não tem enunciado.':'Material para revisão. O enunciado ainda não está disponível.';
    card.append(el('p','fine',info));
  }
  const conjunto=el('fieldset'),acoes=el('div','row bq-acoes'),saida=el('section','bq-retorno');
  saida.setAttribute('aria-live','polite');saida.tabIndex=-1;
  const conferir=botao('Responder',()=>resolver(true),'primary');
  const revelar=botao('Resolução comentada',()=>resolver(false),'plain small');
  let travado=false;
  bloqueios.push(()=>{travado=true;conjunto.disabled=conferir.disabled=revelar.disabled=true;});
  const rascunho=rascunhos.get(m.id)||{riscadas:new Set()};
  const salvar=()=>rascunhos.set(m.id,rascunho);
  const noRecorte=integral&&d.opcoesNaImagem==='ABCDE'&&!d.opcoes;
  const objetiva=m.tipo==='Objetivas'&&(noRecorte||d.opcoes?.length)&&i===undefined;
  const somatoria=m.tipo==='Somatórias'&&Array.isArray(d.proposicoes)&&i===undefined;
  const selecionadas=rascunho.somatorias||new Set();
  const soma=()=>[...selecionadas].reduce((total,codigo)=>total+Number(codigo),0);
  const dois=n=>String(n).padStart(2,'0');
  if(somatoria){
    conjunto.className='bq-somatoria';
    conjunto.append(el('legend','bq-instrucao','Selecione todas as proposições corretas.'));
    const total=el('p','bq-instrucao');
    total.setAttribute('aria-live','polite');total.setAttribute('aria-atomic','true');
    const atualizar=()=>{total.textContent='Soma selecionada: '+dois(soma());};
    for(const {codigo,texto} of d.proposicoes){
      const l=el('label','option'),entrada=el('input');
      entrada.type='checkbox';entrada.name='banco-proposicao';entrada.value=codigo;
      entrada.checked=selecionadas.has(codigo);
      entrada.onchange=()=>{
        if(entrada.checked)selecionadas.add(codigo);else selecionadas.delete(codigo);
        rascunho.somatorias=selecionadas;salvar();atualizar();
      };
      l.append(entrada,el('span',null,codigo),document.createTextNode(texto));
      conjunto.append(l);
    }
    atualizar();
    card.append(conjunto,total);
    acoes.append(conferir);
  }else if(objetiva){
    conjunto.append(el('legend','sr','Escolha uma alternativa'));
    if(noRecorte){
      conjunto.className='bq-letras';
      card.append(el('p','bq-instrucao','Marque a alternativa que você escolheu na imagem.'));
    }
    const opcoes=noRecorte?Array.from(d.opcoesNaImagem,()=>''):d.opcoes;
    for(const [j,texto] of opcoes.entries()){
      const letra=letras[j];
      const linha=el('div','bq-opcao'),l=el('label','option');
      const entrada=el('input');entrada.type='radio';entrada.name='banco-alternativa';entrada.value=letra;
      entrada.checked=rascunho.marcada===letra;
      entrada.onchange=()=>{rascunho.marcada=letra;salvar();conferir.disabled=false;};
      l.append(entrada,el('span',null,letra));
      const fig=figuras.findIndex(im=>im.opcao===letra);
      if(fig>=0){
        const original=imagens[fig];
        original.alt=texto;
        l.append(original);
      }else if(texto)l.append(document.createTextNode(texto));
      const atualizar=()=>{
        entrada.disabled=rascunho.riscadas.has(letra);
        riscar.setAttribute('aria-pressed',String(entrada.disabled));
        l.classList.toggle('bq-riscada',entrada.disabled);
      };
      const riscar=botao('',()=>{
        if(entrada.checked){entrada.checked=false;delete rascunho.marcada;conferir.disabled=true;}
        if(entrada.disabled)rascunho.riscadas.delete(letra);
        else rascunho.riscadas.add(letra);
        salvar();atualizar();
      },'plain small');
      riscar.setAttribute('aria-label','Riscar alternativa '+letra);
      riscar.title='Riscar ou restaurar alternativa '+letra;
      riscar.innerHTML='<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 12 12M8 16 20 4"/></svg>';
      atualizar();linha.append(l,riscar);conjunto.append(linha);
    }
    card.append(conjunto);
    conferir.disabled=!rascunho.marcada;acoes.append(conferir);
  } else if(d.opcoes) {
    const op=el('ol','bq-lista');op.type='A';
    for(const t of d.opcoes)op.append(el('li',null,t));
    card.append(op);
  }
  if(m.tipo==='Discursivas'&&i!=null){
    const chave=m.id+'-'+i;
    const campo=el('label','bq-campo','Sua resposta ao item '+d.rotulo);
    const area=el('textarea');
    area.rows=4;area.maxLength=5000;
    area.placeholder='Escreva aqui e compare com a resolução.';
    area.value=rascunhos.get(chave)||'';
    area.oninput=()=>area.value?rascunhos.set(chave,area.value):rascunhos.delete(chave);
    bloqueios.push(()=>{area.disabled=true;});
    campo.append(area,el('small','fine','Rascunho nesta aba até recarregar. Sem nota automática.'));
    card.append(campo);
  }
  montarDicas(card,d,'pista-'+m.id+'-'+(i??'geral'));
  if(d.temResolucao)acoes.append(revelar);
  if(acoes.childElementCount)card.append(acoes,saida);

  if(imagens.length && acoes.childElementCount){
    conjunto.disabled=conferir.disabled=revelar.disabled=true;
    decodificar.then(()=>{
      if(signal.aborted||travado)return;
      conjunto.disabled=revelar.disabled=false;conferir.disabled=!somatoria&&!rascunho.marcada;
    },falhou);
  }
  async function resolver(marcar) {
    if(travado||conjunto.disabled||signal.aborted||!d.temResolucao||(marcar&&!somatoria&&!rascunho.marcada))return;
    conjunto.disabled=conferir.disabled=revelar.disabled=true;
    saida.textContent='Abrindo resolução…';
    try {
      const r=await ler(rota+'/'+m.id+'/resolucao'+(i==null?'':'/'+i),signal);
      if(signal.aborted||travado||!card.isConnected)return;
      saida.replaceChildren();
      if(conta?.responder && marcar && (somatoria||objetiva)){
        const escolha=somatoria?String(soma()):rascunho.marcada;
        const operacao=crypto.randomUUID();
        const salvarTentativa=async()=>{
          aviso.textContent='Salvando resposta…';
          try {
            await conta.responder(m.id,escolha,operacao);
            aviso.textContent='Resposta salva no histórico.';
          }catch{
            aviso.replaceChildren('Resposta não salva. ',botao('Tentar novamente',salvarTentativa));
          }
        };
        const aviso=el('p','fine');
        aviso.setAttribute('role','status');
        saida.append(aviso);
        salvarTentativa();
      }
      if(somatoria){
        const certas=new Set(r.corretas);
        const bate=soma()===r.soma&&selecionadas.size===certas.size&&[...selecionadas].every(c=>certas.has(c));
        saida.append(el('h3',marcar&&!bate?'bq-rever':null,marcar?(bate?'Você acertou!':'Vamos rever?'):'Resolução comentada'));
        const resumo=el('div','bq-resultado');
        if(marcar)resumo.append(el('span','bq-escolha','Sua soma · '+dois(soma())));
        resumo.append(el('b',null,'Gabarito definitivo UEM · '+dois(r.soma)));
        saida.append(resumo);
        for(const l of conjunto.querySelectorAll('label')){
          const entrada=l.querySelector('input');
          if(certas.has(entrada.value))l.classList.add('good');
          else if(marcar&&entrada.checked)l.classList.add('bad');
        }
        for(const p of r.porProposicao)saida.append(el('p','bq-texto',p.codigo+' · '+(p.correta?'Correta':'Incorreta')+' — '+p.explicacao));
        rascunhos.delete(m.id);
      }else if(r.alternativa) {
        const certa=r.alternativa;
        const bate=rascunho.marcada===certa;
        const preliminar=r.validade==='PRELIMINAR_NAO_DEFINITIVA';
        const titulo=marcar?(bate?(preliminar?'Sua escolha coincide com o gabarito preliminar':'Você acertou!'):'Vamos rever?'):'Resolução comentada';
        saida.append(el('h3',marcar&&!bate?'bq-rever':null,titulo));
        if(objetiva){
          for(const l of conjunto.querySelectorAll('label')){
            const radio=l.querySelector('input');
            l.classList.remove('bq-riscada');
            if(radio.value===certa)l.classList.add('good');
            else if(marcar&&radio.checked)l.classList.add('bad');
          }
          rascunhos.delete(m.id);
        }
        const referencia=r.validade==='REFERENCIA'||r.validade==='PROVISORIA';
        const uelDef=r.validade==='UEL_DEFINITIVO_PUBLICADO'&&m.prova==='UEL'&&[2026,2027].includes(m.ano)&&m.dia===1&&m.caderno==='T1-INGLES';
        const unespFinal=fonteAposRecursosUnesp(m,r), ufuFinal=fonteDefinitivaUfu(m,r), ufprFinal=fonteDefinitivaUfpr(m,r);
        const tipo=preliminar?'Gabarito preliminar':m.autoral?'Resposta do modelo':referencia?'Resposta de referência':unespFinal?'Gabarito após recursos':(uelDef||ufuFinal||ufprFinal)?'Gabarito definitivo':'Gabarito publicado';
        const resumo=el('div','bq-resultado');
        if(marcar&&!bate)resumo.append(el('span','bq-escolha','Você marcou '+rascunho.marcada));
        resumo.append(el('b',null,tipo+' · '+certa));
        saida.append(resumo);
        if(r.validade==='INEP_PUBLICADO'&&m.prova==='Enem'&&m.ano>=2017&&m.ano<=2025&&m.dia===2&&m.caderno==='C7-Azul') {
          saida.append(el('small','fine','Gabarito do Inep · Enem '+m.ano+' · 2º dia · caderno 7 azul'));
        }else if(unespFinal){
          const nota=el('small','fine'),fonte=el('a',null,'Ver gabarito oficial da Unesp após os recursos');
          fonte.href=unespFinal;fonte.target='_blank';fonte.rel='noopener noreferrer';
          nota.append(fonte);saida.append(nota);
        }else if(ufprFinal){
          const nota=el('small','fine'),fonte=el('a',null,'Ver gabarito definitivo da UFPR · ordem do caderno geral');
          fonte.href=ufprFinal;fonte.target='_blank';fonte.rel='noopener noreferrer';nota.append(fonte);saida.append(nota);
        }else if(ufuFinal){
          const nota=el('small','fine'),fonte=el('a',null,'Ver gabarito definitivo da UFU · '+(m.idioma==='Francês'?m.caderno:m.ano+'-2 · Tipo 1'));
          fonte.href=ufuFinal;fonte.target='_blank';fonte.rel='noopener noreferrer';nota.append(fonte);saida.append(nota);
        }else if(uelDef){saida.append(el('small','fine','Gabarito definitivo da UEL · Vestibular '+m.ano+' · Tipo 1 (Inglês)'));
        }else if(!m.autoral)saida.append(el('small','fine',preliminar?'A banca pode alterar esta resposta.':referencia?'Correção para estudo. Gabarito definitivo ainda não confirmado.':'A versão definitiva do gabarito não foi confirmada.'));
      }else saida.append(el('h3',null,'Resolução comentada'));
      if(r.explicacao)saida.append(el('p','bq-texto',r.explicacao));
      for(const fig of r.figuras||[])saida.append(imagem(fig));
      if(r.erro)saida.append(ajuda('Erro comum',r.erro));
      acoes.hidden=true;
      saida.focus({preventScroll:true});saida.scrollIntoView({block:'nearest'});
    }catch{
      if(signal.aborted||travado)return;
      conjunto.disabled=revelar.disabled=false;conferir.disabled=!somatoria&&!rascunho.marcada;
      saida.textContent='Não foi possível abrir a resolução. Tente novamente.';
    }
  }
}
