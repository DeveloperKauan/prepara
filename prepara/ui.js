import { landing, botaoLanding, founderAberto } from './landing.js';
export const $ = (selector) => document.querySelector(selector);
export const safe = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
export const icon = (name) =>
  `<svg aria-hidden="true" class="ico"><use href="assets/icons.svg#${name}"></use></svg>`;
export const mascot = '<img alt="" class="face" src="assets/miolo.svg">';
const brand = `<a class="brand" href="#inicio">${mascot}Prepara</a>`;
const brandLanding = (arquivo) => `<a class="brand" href="#inicio"><img alt="" class="lp-simbolo" src="assets/${arquivo}.svg">Prepara</a>`;
export const link = (url, title, i = 'arrow-right', style = 'primary') =>
  `<a class="btn ${style}" href="#${url}">${title}${i ? icon(i) : ''}</a>`;
export const action = (name, title, i = '', style = 'soft') =>
  `<button type="button" class="btn ${style}" data-act="${name}">${title}${i ? icon(i) : ''}</button>`;
export const tutorButton = () => action('tutor', 'Perguntar ao Miolo', 'sparkles', 'outline');
export const kicker = (title, i = 'sparkles') => `<div class="kicker">${icon(i)} ${title}</div>`;
const links = [
  ['painel', 'Painel', 'house'],
  ['planejar', 'Planejar', 'list-checks'],
  ['questoes', 'Questões', 'layers'],
  ['redacao', 'Redação', 'notebook-pen'],
  ['progresso', 'Progresso', 'chart-no-axes-column'],
];
export function frame(page) {
  const capa = page === 'inicio';
  document.body.classList.toggle('landing', capa);
  $('meta[name=theme-color]').content = capa ? '#ffd02e' : '#00474c';
  $('header').innerHTML = `<div class="wrap bar">${capa ? brandLanding('simbolo') : brand}
 ${
   capa
     ? `<nav id="menu">${[['questao', 'Diagnóstico'], ['agentes', 'Agentes de IA'], ['comunidade', 'Salas'], ...(founderAberto() ? [['founder', 'Founder']] : []), ['duvidas', 'Dúvidas']].map(([alvo, t]) => `<button type="button" data-act="lp-ir-${alvo}">${t}</button>`).join('')}</nav>
 <div class="row"><button type="button" class="lp-btn lp-segue" data-act="lp-seguir">Montar meu plano</button><button class="menu" aria-label="Menu" aria-controls="menu" aria-expanded="false" data-act="menu">${icon('menu')}</button></div>`
     : `<nav aria-label="Cursinho">${links.map(([url, title, i]) => `<a ${page === url ? 'aria-current="page"' : ''} href="#${url}">${icon(i)}${title}</a>`).join('')}</nav>${action('tutor', 'Miolo', 'sparkles', 'mint small')}`
 }</div>`;
  $('footer').innerHTML = capa
    ? `<div class="wrap foot">${brandLanding('simbolo')}<span>Plataforma em construção · Prepara é independente das bancas das provas</span><div><a href="#questoes">Questões</a><a href="#redacao">Redação</a><a href="#painel">Meu painel</a><a href="#progresso">Meus dados</a></div></div>`
    : `<div class="wrap foot">${brand}<span>Prévia do cursinho · Conteúdo de demonstração</span><div><a href="#aulas">Aulas</a><a href="#questoes">Questões</a><a href="#progresso">Meus dados</a></div></div>`;
}
// Um link exato quando há um único rascunho. Vários: escolha explícita,
// em ordem de catálogo; não escolher automaticamente ou alterar o filtro.
export function retomarPraticas(praticas = [], secundaria = false) {
  if (!praticas.length) return '';
  const abrir = p => link('questao/' + encodeURIComponent(p.id), 'Retomar exemplo · ' + safe(p.titulo),
    'arrow-right', secundaria || praticas.length > 1 ? 'outline' : 'primary');
  return `<div data-praticas-em-andamento>
    ${praticas.length === 1
      ? `<p class="fine">Prática em andamento · ainda não conferida.</p><div class="row">${abrir(praticas[0])}</div>`
      : `<details><summary>Escolher entre ${praticas.length} práticas em andamento</summary>
        <p class="fine">Estas práticas ainda não foram conferidas.</p><div class="stack">${praticas.map(abrir).join('')}</div></details>`}
    </div>`;
}
export function home(resume, firstDraft = false, rodadaEmCurso = false, praticas = []) {
  const rodadaPrioritaria = firstDraft || rodadaEmCurso;
  const blocoPraticas = retomarPraticas(praticas, rodadaPrioritaria);
  const atalho = botaoLanding;
  const principal = firstDraft ? atalho('diagnostico', 'Retomar primeira questão')
    : rodadaEmCurso ? atalho('diagnostico', 'Retomar rodada de exemplos')
    : resume ? atalho('painel', 'Continuar estudando')
    : atalho('questoes', 'Abrir as questões');
  const secundario = rodadaPrioritaria || resume
    ? atalho('questoes', 'Treinar por assunto')
    : atalho('diagnostico', 'Experimentar agora');
  return landing({
    principal,
    secundario,
    antes: rodadaPrioritaria ? '' : blocoPraticas,
    depois: rodadaPrioritaria ? blocoPraticas : '',
    voltando: Boolean(rodadaPrioritaria || resume || praticas.length),
  });
}
