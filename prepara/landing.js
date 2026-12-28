import { lista, lerContato, gravar } from './lista.js';
import { cidade, passageiro, bancos, quadros } from './arte.js';

// Questão do Enem 2024 (número 137), copiada do banco em servidor/questoes.
export const exemplo = {
  id: 'e9dac3325ca778b0a7',
  legenda: 'Enem 2024 · Matemática · Questão 137',
  texto: 'Ao calcular a média de suas notas em 4 provas, um estudante dividiu, por engano, a soma das notas por 5. Com isso, a média obtida foi 1 unidade menor do que deveria ser, caso fosse calculada corretamente.',
  pergunta: 'O valor correto da média das notas desse estudante é',
  opcoes: ['4.', '5.', '6.', '19.', '21.'],
  certa: 'B',
  dicas: [
    ['Como começar', 'Chame de S a soma das quatro notas.'],
    ['Dica 1', 'A média correta vale S/4 e a obtida por engano vale S/5.'],
    ['Dica 2', 'Subtraia as médias usando denominador 20.'],
  ],
  resolucao: 'Como S/4 − S/5 = 1, temos (5S − 4S)/20 = 1. A soma das notas é 20. Dividindo por quatro provas, a média correta é 5.',
};

const seta = '<svg aria-hidden="true" class="ico"><use href="assets/icons.svg#arrow-right"></use></svg>';
export const botaoLanding = (url, texto) => `<a class="lp-atalho" href="#${url}">${texto}${seta}</a>`;
const ir = (alvo, texto, classe = 'lp-btn') => `<button type="button" class="${classe}" data-act="lp-ir-${alvo}">${texto}</button>`;
const mico = (pose, classe = '', lazy = true) =>
  `<img class="${classe}" src="assets/mico-${pose}.svg" alt="" ${lazy ? 'loading="lazy"' : ''}>`;

function formulario(id) {
  return `<form class="lp-form" id="lp-form-${id}" novalidate>
  <label for="lp-contato-${id}">Seu e-mail ou WhatsApp</label>
  <div class="lp-linha">
    <input id="lp-contato-${id}" name="contato" autocomplete="email" placeholder="voce@email.com ou (11) 90000-0000" maxlength="120" required aria-describedby="lp-aviso-${id}">
    <button class="lp-btn">Entrar na lista</button>
  </div>
  <input class="lp-mel" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="lp-aviso" id="lp-aviso-${id}" role="status">Entrar é de graça, e usamos o contato só para falar do Prepara</p>
  </form>`;
}

function onibus(miolo, final = false) {
  return `<div class="lp-janela" aria-hidden="true">${final ? '' : cidade}</div>
  <div class="wrap lp-texto">${miolo}</div>
  <div class="lp-passageiro" aria-hidden="true">${final ? mico('pula', 'lp-salto') : passageiro}</div>
  <div class="lp-bancos" aria-hidden="true">${bancos}</div><i class="lp-cano"></i>`;
}

function questao() {
  return `<article class="lp-prova" aria-labelledby="lp-legenda">
  ${mico('pensa', 'lp-espia')}
  <p class="lp-legenda" id="lp-legenda">${exemplo.legenda}</p>
  <div class="lp-enunciado"><p>${exemplo.texto}</p><p>${exemplo.pergunta}</p></div>
  <div class="lp-alts" role="group" aria-label="Alternativas">
  ${exemplo.opcoes.map((texto, i) => {
    const letra = 'ABCDE'[i];
    return `<button type="button" class="lp-alt" data-act="lp-alt-${letra}" aria-pressed="false"><b>${letra}</b><span>${texto}</span></button>`;
  }).join('')}
  </div>
  <p class="lp-fala" id="lp-fala" role="status">Marque uma alternativa ou peça a primeira dica</p>
  <ol class="lp-pistas" id="lp-pistas" aria-live="polite"></ol>
  <div class="lp-acoes">
    <button type="button" class="lp-dica" data-act="lp-dica">Pedir uma dica</button>
    <button type="button" class="lp-link" data-act="lp-resolucao">Ver a resolução</button>
  </div>
  <div id="lp-fim" hidden>${ir('lista', 'Quero entrar na lista', 'lp-btn lp-cheio')}</div>
  </article>`;
}

const quadrinhos = [
  'Videoaula no ônibus, todo santo dia',
  'Na prova me dava branco',
  'Errava por distração uma que eu sabia',
  'Na redação só saía a mesma palavra',
  'E o gabarito eu só conferia e guardava',
];

const analises = {
  sabe: ['Isso parece distração', 'Você acertou 7 das últimas 8 de porcentagem, inclusive mais difíceis que esta, e aqui parou no valor do desconto. Em vez de rever a aula, vêm questões curtas em que a pergunta muda no final'],
  nao: ['Aqui falta um pedaço da matéria', 'Você errou 5 das últimas 8 de porcentagem, quase sempre ao passar do desconto para o preço final. Vem uma explicação curta e três questões fáceis desse ponto'],
};

// Acertos da mais fácil para a mais difícil; a nota vem do mesmo modelo TRI simplificado da landing original.
const alunos = [['Bia', 520, '1111110000'], ['Caio', 434, '0100101111']];

export function landing({ principal = '', secundario = '', antes = '', depois = '' }) {
  return `<div class="lp">
<section class="hero lp-bus" id="lista">${onibus(`
  <p class="lp-selo">Lista de espera aberta</p>
  <h1>Descubra por que você erra e estude só o que falta</h1>
  <p class="lp-lide">Estamos construindo o Prepara para acompanhar cada resposta sua, estimar seu nível com TRI e montar o que você estuda hoje, no tempo que você tem</p>
  ${antes}
  ${formulario('topo')}
  <p class="lp-passaram"><b>${lista.aprovados}</b> alunos que estudaram com a gente já passaram no vestibular</p>
  <div class="lp-atalhos">${principal}${secundario}</div>
  ${depois}`)}
</section>

<section class="lp-hq" id="historia"><div class="wrap">
  <h2>Como eu estudava, por Mico</h2>
  <div class="lp-tira">${quadrinhos.map((t, i) => `<figure class="lp-quadro q${i + 1}"><figcaption>${t}</figcaption>${quadros[i]}</figure>`).join('')}</div>
</div></section>

<section class="lp-erros"><div class="wrap">
  <div>
    <h2>Faltava alguém olhar para os meus erros</h2>
    <p class="lp-lide">A mesma alternativa errada pode ser pressa para um aluno e matéria que faltou para outro, e é essa diferença que o Prepara vai olhar</p>
    <div class="lp-troca" role="group" aria-label="Comparar dois alunos">
      <button type="button" data-act="lp-ana-sabe" aria-pressed="true">Ana sabe a matéria</button>
      <button type="button" data-act="lp-ana-nao" aria-pressed="false">Léo ainda não sabe</button>
    </div>
  </div>
  <div class="lp-mesa">
    <div class="lp-folha"><p><b>Questão 14</b></p><p>Uma livraria oferece 25% de desconto em uma coleção de R$ 80. Quanto o cliente paga?</p>
      <ul><li class="certa"><b>A</b>R$ 60 <em>certa</em></li><li><b>B</b>R$ 100</li><li class="sua"><b>C</b>R$ 20 <em>marcou essa</em></li><li><b>D</b>R$ 55</li></ul></div>
    <div class="lp-bilhete" id="lp-bilhete" aria-live="polite"><h3>${analises.sabe[0]}</h3><p>${analises.sabe[1]}</p></div>
    <p class="lp-miudo">Exemplo de como a análise vai funcionar</p>
  </div>
</div></section>

<section class="lp-teste" id="experimentar"><div class="wrap">
  <div>
    <h2>Uma parte você já pode testar agora</h2>
    <p class="lp-lide">Resolva uma questão de verdade e peça dica antes de olhar a resposta</p>
  </div>
  ${questao()}
</div></section>

<section class="lp-vai" id="vaiter"><div class="wrap">
  <h2>O que o Prepara vai ter</h2>
  <p class="lp-lide">A ideia é você conseguir estudar para a prova inteira num lugar só, e cada pessoa ver um Prepara diferente conforme usa</p>
  <div class="lp-grade">
    <article class="lp-cartao largo">
      <div><h3>Seu nível com TRI</h3><p>Bia e Caio acertam 6 de 10 e ficam com níveis diferentes, porque acertar as difíceis errando as fáceis parece chute</p></div>
      <div class="lp-tri">${alunos.map(([nome, nota, acertos]) => `<div><p><b>${nome}</b><strong>${nota}</strong></p><ol aria-label="Acertos de ${nome}, da mais fácil para a mais difícil">${[...acertos].map((x) => `<li class="${x === '1' ? 'ok' : ''}"><span class="lp-oculto">${x === '1' ? 'certa' : 'errada'}</span></li>`).join('')}</ol></div>`).join('')}<p class="lp-miudo">Da mais fácil para a mais difícil · modelo simplificado, sem valor de nota oficial</p></div>
    </article>
    <article class="lp-cartao amarelo">${mico('celular')}<h3>Plano que se refaz</h3><p>Você conta a prova, o prazo e o tempo que tem. Se perder a terça, a semana se reorganiza com o que pesa mais</p></article>
    <article class="lp-cartao">
      <h3>Redação corrigida</h3><p class="lp-pauta">É <mark>importante</mark> que os jovens leiam mais. A leitura é muito <mark>importante</mark> para a escola</p>
      <p>A correção vai apontar palavra repetida, argumento pela metade e estrutura</p>
    </article>
    <article class="lp-cartao">
      <h3>Tutor para suas dúvidas</h3>
      <p class="lp-eu">não entendi pq não é 20</p><p class="lp-ele">20 é quanto a loja tirou. Se custava 80, quanto você entrega no caixa?</p>
      <p>Ele vai partir da questão que você errou, sem você explicar tudo de novo</p>
    </article>
    <article class="lp-cartao escuro">${mico('oi')}<h3>Gente estudando junto</h3><p>Uma comunidade de vestibulandos com grupos de estudo e tempo marcado, no espírito do study twitter</p></article>
  </div>
  <div class="lp-centro">${ir('lista', 'Quero entrar na lista')}</div>
</div></section>

<section class="lp-compara"><div class="wrap">
  <h2>E o curso de videoaula que eu já pago?</h2>
  <p class="lp-lide">Aula boa ajuda, e o Prepara quer cuidar do que acontece depois dela</p>
  <table><thead><tr><td></td><th scope="col">Curso de videoaula, em geral</th><th scope="col">Prepara, quando abrir</th></tr></thead><tbody>
  ${[['Você errou uma questão', 'Mostra o gabarito e a resolução', 'Descobre se foi pressa ou matéria e muda o treino'],
    ['Você já sabe o assunto', 'Você decide se pula a aula', 'Tira da frente e traz de volta para revisar'],
    ['Você perdeu um dia', 'As aulas vão acumulando', 'Refaz a semana com o que pesa mais']]
    .map(([a, b, c]) => `<tr><th scope="row">${a}</th><td data-rotulo="Videoaula">${b}</td><td data-rotulo="Prepara">${c}</td></tr>`).join('')}
  </tbody></table>
</div></section>

<section class="lp-duvidas" id="duvidas"><div class="wrap">
  <h2>Pode perguntar</h2>
  <div>${[
    ['Já dá para usar?', 'A plataforma completa ainda está sendo construída. Hoje dá para resolver questões com dicas e resolução, sem cadastro, e a lista avisa quando o resto abrir'],
    ['Quando abre e quanto vai custar?', 'Ainda não temos data nem preço. Entrar na lista é de graça e não é compromisso de compra'],
    ['Já pago outro curso, preciso trocar?', 'Não precisa. Você pode usar o Prepara junto, para treinar e entender o que errou'],
    ['Tenho pouco tempo, adianta?', 'O plano vai partir do tempo que você disser. Com menos tempo, a ideia é cortar assunto em vez de espremer tudo'],
    ['A inteligência artificial pode errar?', 'Pode. Por isso a explicação vai mostrar a questão de onde saiu, e você vai poder avisar quando algo não fizer sentido'],
    ['Vocês garantem que eu passo?', 'Não, e ninguém consegue garantir. Cada aluno que passou precisou de um caminho diferente'],
  ].map(([p, r]) => `<details><summary>${p}</summary><p>${r}</p></details>`).join('')}</div>
</div></section>

<section class="lp-bus lp-dia">${onibus(`
  <h2>Eu passei, e continuo indo de ônibus</h2>
  <p class="lp-lide">Deixa seu contato que eu te aviso quando o Prepara abrir</p>
  ${formulario('fim')}`, true)}
</section>
<div class="lp-barra">${ir('lista', 'Entrar na lista de espera', 'lp-btn lp-cheio')}</div>
</div>`;
}

// Interação da capa. Só o formulário envia dados.
let pistas = 0;
export function reiniciarExemplo() {
  pistas = 0;
}
const $ = (s) => document.querySelector(s);
const humor = (pose) => {
  $('.lp-espia').src = `assets/mico-${pose}.svg`;
};
function mostrarPista(titulo, texto) {
  const li = document.createElement('li');
  const b = document.createElement('b');
  b.textContent = titulo;
  li.append(b, ' ', texto);
  $('#lp-pistas').append(li);
}
function encerrar(fala) {
  $('.lp-prova').classList.add('lp-resolvida');
  document.querySelectorAll('.lp-alt').forEach((alt) => {
    if (alt.dataset.act === 'lp-alt-' + exemplo.certa) alt.classList.add('lp-certa');
    alt.setAttribute('aria-disabled', 'true');
  });
  $('#lp-pistas').replaceChildren();
  mostrarPista('Resolução', exemplo.resolucao);
  $('#lp-fala').textContent = fala;
  $('#lp-fim').hidden = false;
  $('.lp-acoes').hidden = true;
  humor('feliz');
}
export function acaoLanding(acao, arg, alvo) {
  if (acao === 'ir') {
    // Rolagem sem trocar o hash, para não redesenhar a página e apagar o que foi digitado.
    const destino = document.getElementById(arg);
    destino.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    if (arg === 'lista') $('#lp-contato-topo')?.focus({ preventScroll: true });
    return;
  }
  if (acao === 'ana') {
    document.querySelectorAll('.lp-troca button').forEach((b) => b.setAttribute('aria-pressed', String(b === alvo)));
    $('#lp-bilhete h3').textContent = analises[arg][0];
    $('#lp-bilhete p').textContent = analises[arg][1];
    return;
  }
  if ($('.lp-resolvida')) return;
  if (acao === 'dica') {
    const [titulo, texto] = exemplo.dicas[pistas++];
    mostrarPista(titulo, texto);
    $('#lp-fala').textContent = 'Agora tente de novo';
    humor('aberto');
    if (pistas === exemplo.dicas.length) $('.lp-dica').hidden = true;
  } else if (acao === 'resolucao') {
    encerrar(`A resposta é a alternativa ${exemplo.certa}`);
  } else if (acao === 'alt') {
    if (arg === exemplo.certa) return encerrar('Acertou, a média correta é 5');
    alvo.classList.add('lp-errada');
    alvo.setAttribute('aria-pressed', 'true');
    $('#lp-fala').textContent = pistas < exemplo.dicas.length
      ? `Ainda não é a ${arg}. Peça uma dica e tente outra`
      : `Ainda não é a ${arg}. Veja a resolução ou tente outra`;
    humor('nervoso');
  }
}

const provasLista = ['Enem', 'Fuvest', 'Unicamp', 'Provão Paulista', 'Outra'];
export async function enviarLista(form) {
  const campo = form.elements.contato, aviso = form.querySelector('.lp-aviso'), botao = form.querySelector('.lp-btn');
  const contato = lerContato(campo.value);
  campo.setAttribute('aria-invalid', String(!contato));
  if (!contato) {
    aviso.textContent = 'Confira o contato: um e-mail completo ou um WhatsApp com DDD';
    campo.focus();
    return;
  }
  if (form.elements.site.value || botao.disabled) return;
  botao.disabled = true;
  aviso.textContent = 'Enviando…';
  const ok = await gravar({ contato, origem: 'landing' });
  botao.disabled = false;
  if (!ok) {
    aviso.textContent = lista.endereco
      ? 'Não deu para salvar agora. Seu contato continua no campo, tente de novo'
      : 'A lista ainda não está recebendo contatos, então nada foi salvo';
    return;
  }
  const pronto = document.createElement('div');
  pronto.className = 'lp-pronto';
  pronto.setAttribute('role', 'status');
  pronto.innerHTML = `<p><b>Você está na lista</b></p><p>Se quiser, conte qual prova vai fazer</p><div class="lp-fichas">${provasLista.map((p) => `<button type="button">${p}</button>`).join('')}</div>`;
  pronto.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const salvou = await gravar({ contato, prova: b.textContent, origem: 'landing' });
    pronto.querySelector('p:last-of-type').textContent = salvou ? `Anotado: ${b.textContent}` : 'Não deu para anotar a prova, mas seu contato já está salvo';
    if (salvou) pronto.querySelector('.lp-fichas').remove();
  });
  form.replaceChildren(pronto);
}
