// O caminho único da página: entrar na lista de espera com o e-mail. O mesmo formulário aparece na primeira dobra,
// na oferta, no fim e na janela que os outros botões abrem. Quem entra numa ponta entra em todas.
// Depois da inscrição o Mico entrega a carteira numerada e faz quatro perguntas, uma por tela, que a pessoa pode pular.
import { mico } from './mico.js';
import { carteira, numerada } from './carteira.js';
import { icone } from './icones.js';
import { estado, guarda, origem, aberto, provas, esc } from './dados.js';
import { lista, LUGARES, lerEmail, lerZap, gravar, marcaPasso } from './lista.js';

export const ENTRAR = 'Entrar na lista de espera',
  ENTRAR_CURTO = 'Entrar já';
export const CUSTO = 'Lista de espera gratuita. Sem cartão.';
// A seta fica só nos botões que levam para a frente.
export const botao = (texto, classe = '', attrs = 'type="button"', seta = true) =>
  `<button class="bt${classe && ` ${classe}`}" ${attrs}><span>${texto}</span>${seta ? icone('segue') : ''}</button>`;

let quantos = 0;
export const htmlLista = (acao = ENTRAR, custo = CUSTO) => {
  const id = `lista-${++quantos}`;
  return `<form class="lista" data-custo="${esc(custo)}" novalidate>
  <div class="campo"><input id="${id}" name="email" type="email" maxlength="120" inputmode="email" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder=" " aria-describedby="${id}-aviso"><label for="${id}">Seu e-mail</label></div>
  ${botao(acao, '', 'type="submit"')}
  <p class="aviso" id="${id}-aviso" role="status">${custo}</p></form>`;
};

const opcoes = (nome, tipo, lista) =>
  `<div class="opcoes">${lista.map((o) => `<label class="opcao"><input type="${tipo}" name="${nome}" value="${o}"><span>${o}</span></label>`).join('')}</div>`;
export const SONHOS = ['Medicina', 'Direito', 'Engenharia', 'Psicologia', 'Computação', 'Ainda não sei'];
// As perguntas depois da inscrição, na ordem: [nome da tela, pergunta, o que a pessoa responde].
const PERGUNTAS = [
  [
    'sonho',
    'Me conta uma coisa… onde você quer que a gente chegue juntos?',
    `<div class="campo"><input id="ja-sonho" name="sonho" autocomplete="off" maxlength="60" placeholder=" "><label for="ja-sonho">Curso e universidade</label></div>${opcoes('curso', 'radio', SONHOS)}`,
  ],
  ['prova', 'E qual prova leva você até lá?', opcoes('prova', 'checkbox', [...provas, 'Outra'])],
  ['trava', 'O que mais derruba a sua nota hoje?', opcoes('trava', 'checkbox', ['Matemática', 'Redação', 'Natureza', 'Humanas', 'Linguagens', 'Falta de tempo'])],
  [
    'nome',
    'Como a gente te chama?',
    `<div class="campo"><input id="ja-nome" name="nome" autocomplete="given-name" maxlength="40" placeholder=" "><label for="ja-nome">Seu nome</label></div>
    <div class="campo"><input id="ja-zap" name="zap" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20" placeholder=" " aria-describedby="ja-aviso"><label for="ja-zap">WhatsApp, se preferir falar por lá</label></div>`,
  ],
];
const pergunta = ([nome, diz, campos], i) =>
  `<section class="ja-parte ja-pergunta" data-parte="${nome}"><p class="ja-conta" aria-label="Pergunta ${i + 1} de ${PERGUNTAS.length}">${PERGUNTAS.map((_, k) => `<i${k <= i ? ' class="foi"' : ''}></i>`).join('')}</p><h2>${diz}</h2>${campos}${i + 1 === PERGUNTAS.length ? '<p class="aviso" id="ja-aviso" role="status"></p>' : ''}${botao(i + 1 < PERGUNTAS.length ? 'Continuar' : 'Mandar para a equipe', '', 'type="submit"')}<button type="button" class="liga" data-fecha>Agora não</button></section>`;
export const htmlJanela = () => `<dialog class="janela" aria-labelledby="ja-titulo">
  <button type="button" class="ja-fecha" data-fecha aria-label="Fechar">${icone('errado')}</button>
  <div class="ja-parte" data-parte="entrar"><h2></h2><p class="ja-texto"></p>${htmlLista()}</div>
  <div class="ja-parte ja-entrega" data-parte="entrega"><div class="ja-palco"></div><h2></h2><p class="ja-texto"></p>${botao('Continuar', '', 'type="button" data-conta')}<button type="button" class="liga" data-fecha>Agora não</button><p class="ja-correio"></p></div>
  <form class="ja-perguntas" novalidate>${PERGUNTAS.map(pergunta).join('')}</form>
  <div class="ja-parte" data-parte="fim"><div class="ja-rosto">${mico('so', { olhos: 'feliz', boca: 'riso' })}</div><h2></h2><p class="ja-texto"></p>${botao('Chamar um amigo', '', 'type="button" data-chama', false)}<button type="button" class="liga" data-fecha>Voltar para a página</button><p class="aviso" role="status"></p></div></dialog>`;

// Na prévia nada é guardado, e a página diz isso assim que a pessoa manda o e-mail.
const avisoPrevia = () => (lista.previa ? '<span class="exemplo">Prévia: nada foi guardado nem enviado</span>' : '');
// Só fala da posição quando a planilha disse qual é. Na prévia, o número é um exemplo.
const lugar = () => (lista.previa ? 37 : estado.lugar);
export const ehFounder = () => Boolean(estado.email) && aberto() && !(lugar() > LUGARES);
// O e-mail de confirmação sai da planilha. Se a cota do dia acabou, ele sai depois, e a página não diz que já foi.
const correio = (negrito = (t) => t) =>
  estado.confirmou === false
    ? `A confirmação chega mais tarde em ${negrito(esc(estado.email))}`
    : `A confirmação foi para ${negrito(esc(estado.email))}`;
const numero = () => (lugar() ? `<b>Nº ${numerada(lugar())}</b>/${LUGARES}` : 'Primeira geração');
const pe = () => `<span>${esc(estado.sonho || '')}</span><span>${numero()}</span>`;
export const minhaCarteira = () =>
  carteira({ linha: `<b>${esc((estado.nome || 'Você').split(' ')[0].slice(0, 14))}</b>`, pe: pe() });

const naTela = (el) => {
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight;
};
const avisa = (el, texto, erro) => {
  el.classList.toggle('erro', Boolean(erro));
  el.textContent = texto;
};

// Liga todos os formulários da página e a janela. aoEntrar avisa o resto da página que a pessoa está na lista.
export function ligaListas(main, janela, sinal, aoEntrar = () => {}) {
  const parte = (nome) => janela.querySelector(`[data-parte="${nome}"]`),
    perguntas = janela.querySelector('.ja-perguntas'),
    ordem = PERGUNTAS.map(([nome]) => nome),
    aviso = (de) => de.querySelector('.aviso');
  let voltaPara = null,
    atual = 'entrar',
    falta = false; // tem resposta que ainda não foi para a planilha

  const mostra = (nome) => {
    atual = nome;
    for (const p of janela.querySelectorAll('.ja-parte')) p.hidden = p.dataset.parte !== nome;
    const titulo = parte(nome).querySelector('h2');
    janela.querySelector('#ja-titulo')?.removeAttribute('id');
    titulo.id = 'ja-titulo';
    titulo.tabIndex = -1;
    if (!janela.open) {
      voltaPara = document.activeElement;
      janela.showModal();
    }
    janela.scrollTop = 0;
    (nome === 'entrar' ? parte(nome).querySelector('input') : titulo).focus({ preventScroll: true });
  };
  const pede = (titulo, texto, acao = ENTRAR) => {
    parte('entrar').querySelector('h2').textContent = titulo;
    parte('entrar').querySelector('.ja-texto').textContent = texto;
    parte('entrar').querySelector('.bt span').textContent = acao;
    mostra('entrar');
  };
  // A carteira entregue usa o tema escolhido e a posição confirmada pela lista.
  const entrega = () => {
    const p = parte('entrega'),
      founder = ehFounder(),
      n = lugar();
    p.querySelector('.ja-palco').innerHTML = founder ? minhaCarteira() : mico('le');
    if (founder) p.querySelector('.carteira').dataset.tema = main.querySelector('.fo-temas :checked')?.value || 'ciano';
    p.querySelector('h2').textContent = founder ? 'Boas-vindas à Turma Founder!' : 'Seu lugar está guardado.';
    p.querySelector('.ja-texto').innerHTML = founder
      ? 'Sua carteira já tem número. A gente te avisa por e-mail quando o acesso antecipado abrir.'
      : `${n ? `Você é a pessoa <b>${n}</b> da lista. ` : ''}${aberto() ? `As ${LUGARES} carteiras de Founder já saíram, e a gente te chama assim que abrir.` : 'A gente te chama assim que abrir uma vaga.'}`;
    p.querySelector('.ja-correio').innerHTML =
      `${avisoPrevia()}${correio((t) => `<b>${t}</b>`)}. Se não aparecer, olha no spam. <button type="button" class="liga" data-troca>Trocar o e-mail</button>`;
    mostra('entrega');
  };
  janela.addEventListener('close', () => {
    if (falta) manda();
    if (voltaPara?.isConnected) voltaPara.focus({ preventScroll: true });
  });

  // Quem já entrou vê o lugar guardado no lugar do campo.
  const vesteTodas = () => {
    if (!estado.email) return;
    for (const b of main.querySelectorAll('[data-entrar]')) {
      const nome = ehFounder() ? 'Ver a minha carteira' : 'Ver o meu lugar';
      if (b.closest('.topo')) b.textContent = ehFounder() ? 'Carteira' : 'Meu lugar';
      else (b.querySelector('span') || b).textContent = nome;
    }
    for (const f of main.querySelectorAll('.lista')) {
      if (janela.contains(f)) continue;
      f.replaceWith(
        Object.assign(document.createElement('div'), {
          className: 'lista guardada',
          innerHTML: `<p>${avisoPrevia()}<b>${icone('certo')}${ehFounder() && lugar() ? `Seu lugar é o ${numerada(lugar())}` : 'Seu lugar está guardado'}</b><span>${correio()}</span></p>${botao('Chamar um amigo', '', 'type="button" data-chama', false)}<p class="aviso" role="status"></p>`,
        }),
      );
    }
    aoEntrar();
  };

  async function entra(form) {
    const campo = form.elements.email,
      botaoEnvia = form.querySelector('.bt'),
      lido = lerEmail(campo.value),
      teimou = form.dataset.teimou === lido.email;
    if (lido.erro) {
      campo.setAttribute('aria-invalid', 'true');
      avisa(aviso(form), lido.erro, true);
      campo.focus();
      return;
    }
    if (lido.sugestao && !teimou) {
      form.dataset.teimou = lido.email;
      const a = aviso(form);
      avisa(a, 'Você quis dizer ', true);
      const b = document.createElement('button');
      Object.assign(b, { type: 'button', className: 'liga', textContent: lido.sugestao });
      b.addEventListener('click', () => {
        campo.value = lido.sugestao;
        entra(form);
      });
      a.append(b, '?');
      return;
    }
    const { email } = lido;
    campo.removeAttribute('aria-invalid');
    botaoEnvia.disabled = true;
    avisa(aviso(form), 'Guardando o seu lugar');
    const r = lista.previa ? {} : await gravar({ email, origem, sonho: estado.sonho || '', quando: new Date().toISOString() });
    botaoEnvia.disabled = false;
    if (!r) {
      avisa(
        aviso(form),
        lista.endereco
          ? 'Não consegui guardar agora. Tenta de novo em um minuto'
          : 'As inscrições ainda não abriram. Seu e-mail não foi salvo.',
        true,
      );
      return;
    }
    if (lista.previa) Object.assign(estado, { email });
    else guarda({ email, lugar: Number(r.lugar) || 0, confirmou: r.confirmou !== false });
    marcaPasso('entrou');
    vesteTodas();
    entrega();
  }

  main.addEventListener(
    'submit',
    (e) => {
      e.preventDefault();
      if (e.target.matches('.lista')) entra(e.target);
      else if (e.target === perguntas) segue();
    },
    { signal: sinal },
  );
  main.addEventListener(
    'input',
    (e) => {
      const f = e.target.closest('.lista,.ja-perguntas');
      if (!f) return;
      e.target.removeAttribute('aria-invalid');
      if (f === perguntas) {
        falta = true;
        // escolher um curso escreve ele no campo, para a pessoa completar com a universidade
        if (e.target.name === 'curso') f.elements.sonho.value = e.target.value;
        else if (e.target.name === 'sonho') for (const c of f.elements.curso) c.checked = c.value === e.target.value;
        else if (e.target.name === 'zap') avisa(aviso(f), '');
        return;
      }
      delete f.dataset.teimou;
      avisa(aviso(f), f.dataset.custo);
    },
    { signal: sinal },
  );

  // O que a pessoa respondeu até agora. A planilha completa a linha dela com o que vier preenchido.
  const respostas = () => {
    const d = new FormData(perguntas);
    return {
      ...{ sonho: d.get('sonho').trim(), nome: d.get('nome').trim(), zap: lerZap(d.get('zap')) || '' },
      ...{ prova: d.getAll('prova').join(', '), trava: d.getAll('trava').join(', ') },
    };
  };
  const manda = async () => {
    const dados = respostas(),
      { nome, sonho } = dados;
    falta = false;
    const novo = { ...(nome && { nome }), ...(sonho && { sonho }) };
    if (lista.previa) Object.assign(estado, novo);
    else guarda(novo);
    aoEntrar();
    return lista.previa || (await gravar({ email: estado.email, ...dados, origem, quando: new Date().toISOString() }));
  };
  // O botão de cada tela segue para a próxima. Na última, manda tudo.
  async function segue() {
    const i = ordem.indexOf(atual);
    if (i < ordem.length - 1) return mostra(ordem[i + 1]);
    if (lerZap(perguntas.elements.zap.value) === null) {
      perguntas.elements.zap.setAttribute('aria-invalid', 'true');
      avisa(aviso(perguntas), 'Confere o WhatsApp, precisa do DDD e do número inteiro', true);
      perguntas.elements.zap.focus();
      return;
    }
    const b = parte(atual).querySelector('.bt');
    b.disabled = true;
    avisa(aviso(perguntas), 'Mandando');
    const foi = await manda();
    b.disabled = false;
    if (!foi) return avisa(aviso(perguntas), 'Não consegui mandar agora. Seu lugar continua guardado', true);
    avisa(aviso(perguntas), '');
    marcaPasso('contou');
    const { nome, sonho } = respostas();
    parte('fim').querySelector('h2').textContent = nome ? `Combinado, ${nome.split(' ')[0]}.` : 'Combinado.';
    parte('fim').querySelector('.ja-texto').innerHTML =
      `${avisoPrevia()}${sonho && sonho !== 'Ainda não sei' ? `${esc(sonho)}, então. ` : ''}A equipe já chega na conversa sabendo disso. Conhece alguém que também vai fazer a prova?`;
    mostra('fim');
  }

  async function chama(b) {
    const d = {
        title: 'Prepara',
        text: aberto()
          ? `Entra comigo na lista do Prepara, o cursinho com IA que descobre onde você perde pontos. Os ${LUGARES} primeiros ganham desconto`
          : 'Entra comigo na lista do Prepara, o cursinho com IA que descobre onde você perde pontos',
        url: `${location.origin}${location.pathname}?de=convite`,
      },
      a = aviso(b.closest('.lista,.ja-parte'));
    if (lista.previa) return avisa(a, 'Isto é uma prévia. O convite funciona quando a página estiver no ar');
    marcaPasso('chamou');
    // Sem o menu de compartilhar do celular, ou se ele falhar, o convite vai para a área de transferência.
    try {
      if (navigator.share) return await navigator.share(d);
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(`${d.text}: ${d.url}`);
      avisa(a, 'Link copiado, é só colar na conversa');
    } catch {
      avisa(a, 'Não deu para copiar daqui. Copia o endereço da página');
    }
  }

  main.addEventListener(
    'click',
    (e) => {
      if (e.target === janela) return janela.close();
      const b = e.target.closest('button,[data-entrar]');
      if (!b) return;
      if ('fecha' in b.dataset) janela.close();
      else if ('conta' in b.dataset) {
        if (estado.sonho && !perguntas.elements.sonho.value) perguntas.elements.sonho.value = estado.sonho;
        mostra(ordem[0]);
      } else if ('chama' in b.dataset) chama(b);
      else if ('troca' in b.dataset) {
        parte('entrar').querySelector('input').value = estado.email;
        pede('Digitou errado?', 'A gente troca na hora.', 'Trocar o e-mail');
      } else if ('entrar' in b.dataset) {
        e.preventDefault();
        if (estado.email) return entrega();
        const perto = [...main.querySelectorAll('.lista:not(.guardada) input')].find(
          (c) => !janela.contains(c) && naTela(c),
        );
        if (perto) perto.focus({ preventScroll: true });
        else if (aberto()) pede('Você chegou antes de todo mundo.', `Os ${LUGARES} primeiros garantem um desconto exclusivo e a carteira Founder numerada.`, 'Garantir meu desconto');
        else pede('Guarda o seu lugar.', 'A gente te chama assim que abrir uma vaga.');
      }
    },
    { signal: sinal },
  );
  vesteTodas();
}
