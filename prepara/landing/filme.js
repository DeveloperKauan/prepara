// O filme de 30 segundos: o selo na abertura, a tela cheia e, no fim, o e-mail de verdade por cima do desenhado.
// Cada formato de tela tem o seu arquivo, e nenhum é baixado antes de a pessoa pedir.
import { beira } from './cenario.js';
import { htmlLista } from './formulario.js';
import { ABRE, calmo, segura } from './movimento.js';
import { marcaPasso } from './lista.js';
import { aberto } from './dados.js';

const DURA = 30;
// Daqui em diante o filme mostra um formulário desenhado. Quem toca nele recebe o de verdade.
const LISTA = 27;
// De quando até quando um título do filme passa no canto dos botões. Eles saem da frente.
const TITULO = { 'em-pe': [0, 3.5], deitado: [21.2, 24.6] };
// A cor em volta do filme em cada cena, para ele ir até a borda em tela de qualquer formato.
// Cada linha tem o segundo, a cor e, quando a cena tem duas, a segunda, onde ela começa e para que lado.
const CORES = {
  'em-pe': [
    [0, 'branco'],
    [7, 'ciano'],
    [8.35, 'mar'],
    [8.58, 'ciano'],
    [8.92, 'branco'],
    [10.6, 'mar'],
    [10.78, 'mar', 'branco', '25%'],
    [14.03, 'ceu'],
    [15.84, 'rosa'],
    [17.56, 'brasa'],
    [21.12, 'mar'],
    [24.62, 'sol'],
    [26.6, 'branco', 'mar', '71%'],
  ],
  deitado: [
    [0, 'branco'],
    [7, 'ciano'],
    [8.95, 'branco'],
    [10.6, 'mar'],
    [10.8, 'mar', 'branco', '44%', '90deg'],
    [14.03, 'ceu'],
    [15.84, 'rosa'],
    [17.56, 'brasa'],
    [21.12, 'mar'],
    [24.62, 'sol'],
    [26.6, 'branco', 'mar', '67%'],
  ],
};

const TOCA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L20 12Z"/></svg>';
const icone = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SOM = icone(
  '<path fill="currentColor" d="M3.5 9.5v5H7l5 4v-13l-5 4Z"/><path class="fi-onda" d="M15.6 9.2a4 4 0 0 1 0 5.6M18.6 6.4a8 8 0 0 1 0 11.2"/><path class="fi-corta" d="m16 9.4 5.2 5.2m0-5.2L16 14.6"/>',
);

// O filme convida para a oferta de Founder, então sai da página junto com ela.
export const htmlVer = () =>
  aberto()
    ? `<button type="button" class="fi-ver" data-filme><span class="tiras">${TOCA}</span><span class="so-leitor">Ver em 30 segundos</span><span class="fi-chama" aria-hidden="true">Ver&nbsp;em 30&nbsp;s<span>egundos</span></span></button>`
    : '';
export const htmlFilme = () =>
  aberto()
    ? `<dialog class="filme" aria-label="O Prepara em 30 segundos" aria-describedby="fi-conta">
  <p class="so-leitor" id="fi-conta">Vídeo com música e sem fala. O Mico estuda, estuda, e a nota não sobe. No Prepara cada erro vem com o motivo, o que mais derruba vem primeiro, a semana se ajeita quando ele perde um dia, a resposta mostra a fonte e a sala de estudo nunca está vazia. Os 500 primeiros da lista viram Founder, só até 15/01</p>
  <video playsinline preload="none"></video><div class="tiras fi-cortina"></div>
  <button type="button" class="fi-toque" aria-label="Pausar"><span class="tiras">${TOCA}</span></button>
  <input class="fi-anda" type="range" min="0" max="${DURA}" step="1" value="0" aria-label="Andar no vídeo">
  <div class="fi-fim" tabindex="-1" hidden>${beira('mar', 12)}${htmlLista('É grátis e sem cartão')}</div>
  <div class="fi-cantos"><button type="button" data-som aria-pressed="false" aria-label="Sem som">${SOM}</button><button type="button" data-denovo aria-label="Ver de novo">${icone('<path d="M4 12a8 8 0 1 0 8-8 8.7 8.7 0 0 0-6 2.4L4 8.4M4 3.8v4.6h4.6"/>')}</button><button type="button" data-sai aria-label="Fechar o vídeo">${icone('<path d="M5.5 5.5l13 13m0-13-13 13"/>')}</button></div></dialog>`
    : '';

// Devolve a função que fecha o filme na hora, para quem entrou na lista por ele.
export function ligaFilme(main, sinal) {
  const filme = main.querySelector('.filme');
  if (!filme) return () => {};
  const acha = (s) => filme.querySelector(s),
    [video, toque, barra, fim, som] = ['video', '.fi-toque', '.fi-anda', '.fi-fim', '[data-som]'].map(acha),
    selo = main.querySelector('.fi-ver .tiras'),
    tema = document.querySelector('meta[name="theme-color"]'),
    corDaPagina = tema.content,
    deitada = matchMedia('(min-aspect-ratio: 1/1)'),
    larga = matchMedia('(min-aspect-ratio: 19/10)');
  let quadro = 0,
    cena;

  // abre, toca, para, busca (a internet não acompanhou), fim, falhou e sai. filme.css mostra o que cada um pede.
  const esta = (...estados) => estados.includes(filme.dataset.estado);
  const fica = (estado) => {
    filme.dataset.estado = estado;
    toque.setAttribute('aria-label', esta('para') ? 'Continuar' : 'Pausar');
    fim.hidden = !esta('fim', 'falhou');
  };
  const acompanha = () => {
    const t = video.currentTime,
      lado = deitada.matches ? 'deitado' : 'em-pe',
      [de, ate] = TITULO[lado],
      agora = CORES[lado].findLast(([quando]) => quando <= t);
    barra.value = t;
    barra.style.setProperty('--ate', `${(t / DURA) * 100}%`);
    filme.classList.toggle('titulo', t >= de && t < ate);
    if (agora === cena) return;
    cena = agora;
    const [, cor, outra, onde, para = '180deg'] = cena;
    filme.style.background = outra
      ? `linear-gradient(${para}, var(--${cor}) ${onde}, var(--${outra}) 0)`
      : `var(--${cor})`;
    tema.content = getComputedStyle(filme).getPropertyValue(`--${cor}`);
  };
  const roda = () => {
    acompanha();
    quadro = requestAnimationFrame(roda);
  };

  const toca = () =>
    video.play().catch((e) => {
      // o navegador não deixou começar sozinho: a pessoa toca de novo
      if (e.name === 'NotAllowedError') fica('para');
    });
  const arquivo = () => `assets/filme-${larga.matches ? 'largo' : deitada.matches ? 'deitado' : 'em-pe'}.mp4`;
  const carrega = (de = 0) => {
    video.src = arquivo() + (de ? `#t=${de.toFixed(2)}` : '');
    toca();
  };
  const termina = (estado) => {
    video.pause();
    fica(estado);
    const campo = fim.querySelector('input');
    // no celular o foco abriria o teclado em cima do convite
    (campo && matchMedia('(pointer: fine)').matches ? campo : fim).focus({ preventScroll: true });
    if (estado === 'fim') marcaPasso('filme-fim');
  };

  const noSelo = () => {
    const r = selo.getBoundingClientRect();
    return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 9px)`;
  };
  const TUDO = 'inset(0 round 0px)';
  const abre = () => {
    fica('abre');
    segura(true);
    filme.showModal();
    carrega();
    if (!calmo()) filme.animate({ clipPath: [noSelo(), TUDO] }, ABRE);
    marcaPasso('filme');
  };
  const fecha = (ja) => {
    if (!filme.open || (!ja && esta('sai'))) return;
    fica('sai');
    segura(false);
    video.pause();
    cancelAnimationFrame(quadro);
    if (ja || calmo()) return filme.close();
    const volta = filme.animate({ clipPath: [TUDO, noSelo()] }, { ...ABRE, duration: 320, fill: 'forwards' });
    volta.onfinish = () => {
      filme.close();
      volta.cancel();
    };
  };

  const ouve = (alvo, evento, faz) => alvo.addEventListener(evento, faz, { signal: sinal });
  ouve(video, 'playing', () => {
    fica('toca');
    cancelAnimationFrame(quadro);
    roda();
  });
  ouve(video, 'waiting', () => esta('toca') && fica('busca'));
  ouve(video, 'pause', () => {
    cancelAnimationFrame(quadro);
    if (esta('toca', 'busca') && !video.ended) fica('para');
  });
  ouve(video, 'ended', () => termina('fim'));
  ouve(video, 'error', () => {
    termina('falhou');
    fim.querySelector('.aviso').textContent = 'O vídeo não abriu. Confere a internet e tenta de novo';
  });
  const vaiPara = (t) => {
    video.currentTime = t;
    acompanha();
  };
  // As setas do teclado andam um segundo. O dedo e o mouse valem em qualquer ponto da barra, e não só no puxador dela.
  ouve(barra, 'input', () => vaiPara(barra.value));
  for (const evento of ['mousedown', 'touchstart']) ouve(barra, evento, (e) => e.preventDefault());
  for (const evento of ['pointerdown', 'pointermove'])
    ouve(barra, evento, (e) => e.buttons && vaiPara((e.clientX / innerWidth) * DURA));
  // Virou o celular ou mudou o tamanho da janela: o arquivo do outro formato segue do mesmo ponto.
  for (const formato of [deitada, larga])
    ouve(formato, 'change', () => {
      cena = null;
      if (esta('toca', 'busca') && !video.src.includes(arquivo())) carrega(video.currentTime);
    });
  ouve(filme, 'cancel', (e) => {
    e.preventDefault();
    fecha();
  });
  ouve(filme, 'close', () => {
    video.removeAttribute('src');
    video.load();
    acompanha();
    tema.content = corDaPagina;
  });
  ouve(main, 'click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('filme' in b.dataset) abre();
    else if ('sai' in b.dataset) fecha();
    else if (b === som) som.setAttribute('aria-pressed', (video.muted = !video.muted));
    else if ('denovo' in b.dataset) {
      fim.querySelector('.aviso').textContent = fim.querySelector('form')?.dataset.custo || '';
      if (video.error) {
        fica('abre');
        return carrega();
      }
      video.currentTime = 0;
      toca();
    } else if (b === toque) {
      if (video.currentTime > LISTA) termina('fim');
      else if (video.paused) toca();
      else video.pause();
    }
  });
  sinal.addEventListener('abort', () => fecha(true));
  return () => fecha(true);
}
