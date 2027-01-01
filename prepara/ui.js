export const $ = (selector) => document.querySelector(selector);
export const safe = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
export const icon = (name) =>
  `<svg aria-hidden="true" class="ico"><use href="/assets/icons.svg#${name}"></use></svg>`;
export const mascot = '<img alt="" class="face" src="assets/miolo.svg">';
const brand = `<a class="brand" href="#inicio">${mascot}Prepara</a>`;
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
  // A capa e o app têm folhas de estilo separadas: só valem as da tela aberta.
  document.documentElement.classList.toggle('capa', capa);
  for (const folha of document.querySelectorAll('link[data-de]'))
    folha.media = (folha.dataset.de === 'capa') === capa ? 'all' : 'not all';
  $('meta[name=theme-color]').content = capa ? '#ffffff' : '#00474c';
  // A capa traz o cabeçalho e o rodapé dentro das próprias seções.
  $('header').innerHTML = capa ? '' : `<div class="wrap bar">${brand}
 <nav aria-label="Cursinho">${links.map(([url, title, i]) => `<a ${page === url ? 'aria-current="page"' : ''} href="#${url}">${icon(i)}${title}</a>`).join('')}</nav>${action('tutor', 'Miolo', 'sparkles', 'mint small')}</div>`;
  $('footer').innerHTML = capa ? ''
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
// O próximo passo de quem já usou o app, como [rota, texto]. Nada para quem chega pela primeira vez.
export const retomar = (resume, firstDraft, rodadaEmCurso) =>
  firstDraft ? ['diagnostico', 'Retomar primeira questão']
    : rodadaEmCurso ? ['diagnostico', 'Retomar rodada de exemplos']
    : resume ? ['painel', 'Continuar estudando']
    : null;
// As entradas do app, no rodapé da capa.
export function home(resume, firstDraft = false, rodadaEmCurso = false, praticas = []) {
  const rodadaPrioritaria = firstDraft || rodadaEmCurso;
  const blocoPraticas = retomarPraticas(praticas, rodadaPrioritaria);
  const atalho = ([url, texto]) => `<a href="#${url}">${texto}</a>`;
  const principal = atalho(retomar(resume, firstDraft, rodadaEmCurso) ?? ['questoes', 'Abrir as questões']);
  const secundario = atalho(rodadaPrioritaria || resume
    ? ['questoes', 'Treinar por assunto']
    : ['diagnostico', 'Experimentar agora']);
  return `<nav class="fi-app" aria-label="Prévia do app">${rodadaPrioritaria ? '' : blocoPraticas}${principal}${secundario}
 ${atalho(['redacao', 'Redação'])}${atalho(['painel', 'Meu painel'])}${atalho(['progresso', 'Meus dados'])}${rodadaPrioritaria ? blocoPraticas : ''}</nav>`;
}
