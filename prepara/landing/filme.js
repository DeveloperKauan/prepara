// O filme de 1 minuto: o selo na abertura, a tela cheia e o e-mail de verdade junto dele.
// O filme é deitado, e nenhum byte dele é baixado antes de a pessoa pedir.
import { beira } from './cenario.js';
import { htmlLista } from './formulario.js';
import { ABRE, calmo, segura } from './movimento.js';
import { marcaPasso } from './lista.js';
import { aberto } from './dados.js';

const DURA = 60;
// Daqui em diante o filme mostra um formulário desenhado. Com o filme na tela toda, quem toca nele recebe o de verdade.
const LISTA = 54.4;
// De quando até quando o filme usa o canto dos botões. Eles saem da frente.
const CANTO = [
  [5.5, 6.8],
  [28.7, 31],
  [39.3, 45.8],
];
// A cor da beirada do filme em cada cena. Ela pinta o alto do celular e, em tela muito larga, o que sobra dos lados.
// Cada linha tem o segundo, a cor e, quando a cena tem duas, a de baixo e onde ela começa.
const CORES = [
  [0, 'branco'],
  [8.6, 'ciano'],
  [11.8, 'mar'],
  [12.6, 'ciano'],
  [13.5, 'branco'],
  [17.5, 'mar'],
  [19.3, 'mar', 'branco', '23%'],
  [26.4, 'ceu'],
  [30.9, 'rosa'],
  [35.3, 'brasa'],
  [42.1, 'mar'],
  [48.7, 'sol'],
  [53.2, 'branco', 'mar', '65%'],
  [57.5, 'mar'],
];

const TOCA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L20 12Z"/></svg>';
const icone = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SOM = icone(
  '<path fill="currentColor" d="M3.5 9.5v5H7l5 4v-13l-5 4Z"/><path class="fi-onda" d="M15.6 9.2a4 4 0 0 1 0 5.6M18.6 6.4a8 8 0 0 1 0 11.2"/><path class="fi-corta" d="m16 9.4 5.2 5.2m0-5.2L16 14.6"/>',
);

// O filme convida para a oferta de Founder, então sai da página junto com ela.
export const htmlVer = () =>
  aberto()
    ? `<button type="button" class="fi-ver" data-filme><span class="tiras">${TOCA}</span><span class="so-leitor">Ver em 1 minuto</span><span class="fi-chama" aria-hidden="true">Ver&nbsp;em 1&nbsp;min<span>uto</span></span></button>`
    : '';
export const htmlFilme = () =>
  aberto()
    ? `<dialog class="filme" aria-label="O Prepara em 1 minuto" aria-describedby="fi-conta">
  <p class="so-leitor" id="fi-conta">Vídeo com música e sem fala. O Mico estuda, estuda, e a nota não sobe. No Prepara cada erro vem com o motivo, o que mais derruba vem primeiro, a semana se ajeita quando ele perde um dia, a resposta mostra a fonte e ninguém estuda sozinho. A comunidade já tem 200 aprovados. Os 500 primeiros da lista viram Founder, só até 15/01</p>
  <div class="fi-palco">
  <div class="fi-quadro"><video playsinline preload="none"></video><div class="tiras fi-cortina"></div>
  <button type="button" class="fi-toque" aria-label="Pausar"><span class="tiras">${TOCA}</span></button>${beira('mar', 12)}</div>
  <input class="fi-anda" type="range" min="0" max="${DURA}" step="1" value="0" aria-label="Andar no vídeo">
  <div class="fi-cantos"><button type="button" data-som aria-pressed="false" aria-label="Sem som">${SOM}</button><button type="button" data-tela aria-pressed="false" aria-label="Tela cheia">${icone('<path class="fi-abre" d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><path class="fi-volta" d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>')}</button><button type="button" data-denovo aria-label="Ver de novo">${icone('<path d="M4 12a8 8 0 1 0 8-8 8.7 8.7 0 0 0-6 2.4L4 8.4M4 3.8v4.6h4.6"/>')}</button><button type="button" data-sai aria-label="Fechar o vídeo">${icone('<path d="M5.5 5.5l13 13m0-13-13 13"/>')}</button></div>
  <div class="fi-fim" tabindex="-1"><h2>Os 500 primeiros <br>viram Founder, <br>só até 15/01</h2>${htmlLista('É grátis e sem cartão')}</div></div></dialog>`
    : '';

// Devolve a função que fecha o filme na hora, para quem entrou na lista por ele.
export function ligaFilme(main, sinal) {
  const filme = main.querySelector('.filme');
  if (!filme) return () => {};
  const acha = (s) => filme.querySelector(s),
    [imagem, video, toque, barra, fim, som, tela] = [
      '.fi-quadro',
      'video',
      '.fi-toque',
      '.fi-anda',
      '.fi-fim',
      '[data-som]',
      '[data-tela]',
    ].map(acha),
    selo = main.querySelector('.fi-ver .tiras'),
    tema = document.querySelector('meta[name="theme-color"]'),
    corDaPagina = tema.content;
  let quadro = 0,
    largura = 0,
    cena;

  // abre, toca, para, busca (a internet não acompanhou), fim, falhou e sai. filme.css mostra o que cada um pede.
  const esta = (...estados) => estados.includes(filme.dataset.estado);
  const fica = (estado) => {
    filme.dataset.estado = estado;
    toque.setAttribute('aria-label', esta('para') ? 'Continuar' : 'Pausar');
  };
  // A forma da tela diz onde o e-mail fica. Na alta e na meia ele está sempre embaixo do filme. Na larga, em que sobra pouco,
  // e na cheia, em que não sobra nada, ele chega no fim, por cima. Virado é o celular em pé com o filme deitado nele.
  const virado = () => filme.classList.contains('virado');
  const arruma = (vira = false) => {
    filme.classList.toggle('virado', vira);
    tela.setAttribute('aria-pressed', vira);
    largura = innerWidth;
    const [w, h] = vira ? [innerHeight, innerWidth] : [innerWidth, innerHeight],
      sobra = h - (w * 9) / 16;
    filme.dataset.forma = w < h ? 'alta' : sobra > 110 ? 'meia' : sobra > 0 ? 'larga' : 'cheia';
  };
  const porCima = () => ['larga', 'cheia'].includes(filme.dataset.forma);
  const acompanha = () => {
    const t = video.currentTime,
      agora = CORES.findLast(([quando]) => quando <= t);
    barra.value = t;
    barra.style.setProperty('--ate', `${(t / DURA) * 100}%`);
    filme.classList.toggle(
      'canto',
      CANTO.some(([de, ate]) => t >= de && t < ate),
    );
    if (agora === cena) return;
    cena = agora;
    const [, cor, outra = cor, onde = 0] = cena;
    imagem.style.background = `linear-gradient(var(--${cor}) ${onde}, var(--${outra}) 0)`;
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
  // No computador e no tablet vai o arquivo grande. No celular, o leve, que gasta menos internet.
  const carrega = () => {
    video.src = `assets/filme${Math.max(innerWidth, innerHeight) < 1000 ? '-leve' : ''}.mp4`;
    toca();
  };
  const termina = (estado) => {
    video.pause();
    arruma();
    fica(estado);
    if (estado === 'fim') marcaPasso('filme-fim');
    // embaixo do filme o campo já estava à vista, e a pessoa pode estar escrevendo nele
    if (!porCima()) return;
    const campo = fim.querySelector('input');
    // no celular o foco abriria o teclado em cima do convite
    (campo && matchMedia('(pointer: fine)').matches ? campo : fim).focus({ preventScroll: true });
  };

  const noSelo = () => {
    const r = selo.getBoundingClientRect();
    return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 9px)`;
  };
  const TUDO = 'inset(0 round 0px)';
  const abre = () => {
    fica('abre');
    arruma();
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
  const ponto = (e) => (virado() ? e.clientY / innerHeight : e.clientX / innerWidth) * DURA;
  ouve(barra, 'input', () => vaiPara(barra.value));
  for (const evento of ['mousedown', 'touchstart']) ouve(barra, evento, (e) => e.preventDefault());
  for (const evento of ['pointerdown', 'pointermove']) ouve(barra, evento, (e) => e.buttons && vaiPara(ponto(e)));
  ouve(window, 'resize', () => {
    // mudou só a altura e o campo está em uso: foi o teclado que subiu
    if (innerWidth === largura && fim.contains(document.activeElement)) return;
    arruma(virado() && innerWidth < innerHeight);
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
    else if (b === tela) arruma(!virado());
    else if ('denovo' in b.dataset) {
      fim.querySelector('.aviso').textContent = fim.querySelector('form')?.dataset.custo || '';
      if (video.error) {
        fica('abre');
        return carrega();
      }
      video.currentTime = 0;
      toca();
    } else if (b === toque) {
      if (porCima() && video.currentTime > LISTA) {
        vaiPara(DURA - 0.05);
        termina('fim');
      } else if (video.paused) toca();
      else video.pause();
    }
  });
  sinal.addEventListener('abort', () => fecha(true));
  return () => fecha(true);
}
