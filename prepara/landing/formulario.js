// O caminho único da página: entrar na lista de espera com o e-mail. O mesmo formulário aparece na abertura,
// no fim e na janela que os outros botões abrem. Quem entra numa ponta entra em todas.
import { corpo, poses } from './mico.js';
import { icone } from './icones.js';
import { vivo } from './vivo.js';
import { estado, guarda, origem, aberto, provas, esc } from './dados.js';
import { lista, LUGARES, lerEmail, lerZap, gravar, marcaPasso } from './lista.js';

export const ENTRAR = 'Entrar na lista de espera',
  ENTRAR_CURTO = 'Entrar na lista';
export const botao = (texto, classe = '', attrs = 'type="button"') =>
  `<button class="bt${classe && ` ${classe}`}" ${attrs}>${texto}</button>`;

let quantos = 0;
// custo é a linha embaixo do campo: o que a pessoa paga, o que ganha e até quando.
export const htmlLista = (custo = 'É grátis, sem cartão, e a confirmação chega na hora no seu e-mail') => {
  const id = `lista-${++quantos}`;
  return `<form class="lista" data-custo="${esc(custo)}" novalidate>
  <div class="campo"><input id="${id}" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder=" " aria-describedby="${id}-aviso"><label for="${id}">Seu melhor e-mail</label></div>
  ${botao(ENTRAR, '', 'type="submit"')}
  <p class="aviso" id="${id}-aviso" role="status">${custo}</p></form>`;
};

const opcoes = (nome, tipo, lista) =>
  `<div class="opcoes">${lista.map((o) => `<label class="opcao"><input type="${tipo}" name="${nome}" value="${o}"><span>${o}</span></label>`).join('')}</div>`;
// O Mico está na mesa enquanto a pessoa escreve, comemora quando ela entra e dá joia no fim.
const POSES = { entrar: 'espera', conversa: 'comemora', fim: 'joia' };
export const htmlJanela = () => `<dialog class="janela" aria-labelledby="ja-titulo">
  <div class="ja-alto" aria-hidden="true"><svg class="mico ja-mico" viewBox="-300 -520 600 580">${corpo(poses.espera)}</svg></div>
  <button type="button" class="ja-fecha" data-fecha aria-label="Fechar">${icone('errado')}</button>
  <div class="ja-parte" data-parte="entrar"><h2></h2><p class="ja-texto"></p>${htmlLista()}</div>
  <form class="ja-parte" data-parte="conversa" novalidate><h2>Pré-inscrição confirmada</h2><p class="ja-texto"></p>
    <fieldset><legend>Que prova você vai fazer?</legend>${opcoes('prova', 'radio', [...provas, 'Outra'])}</fieldset>
    <fieldset><legend>O que mais derruba a sua nota?</legend>${opcoes('trava', 'checkbox', ['Matemática', 'Redação', 'Natureza', 'Humanas', 'Linguagens'])}</fieldset>
    <div class="ja-dupla"><div class="campo"><input id="ja-nome" name="nome" autocomplete="given-name" maxlength="40" placeholder=" "><label for="ja-nome">Seu nome</label></div>
    <div class="campo"><input id="ja-zap" name="zap" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20" placeholder=" " aria-describedby="ja-aviso"><label for="ja-zap">WhatsApp, se preferir</label></div></div>
    <p class="aviso" id="ja-aviso" role="status"></p>${botao('Mandar para a equipe', '', 'type="submit"')}<button type="button" class="liga" data-fecha>Agora não</button></form>
  <div class="ja-parte" data-parte="fim"><h2>Combinado</h2><p class="ja-texto"></p>${botao('Chamar um amigo', '', 'type="button" data-chama')}<button type="button" class="liga" data-fecha>Voltar para a página</button><p class="aviso" role="status"></p></div></dialog>`;

// Na prévia nada é guardado, e a página diz isso assim que a pessoa manda o e-mail.
const avisoPrevia = () => (lista.previa ? '<span class="exemplo">Prévia: nada foi guardado nem enviado</span>' : '');
// Só fala da posição quando a planilha disse qual é.
const posicao = () => {
  const n = estado.lugar;
  if (!n) return '';
  if (!aberto()) return `Você é a pessoa <b>${n}</b> da lista. `;
  return n <= LUGARES
    ? `Você é a pessoa <b>${n}</b> da lista, então entra como Founder. `
    : `Os ${LUGARES} lugares de Founder já foram, e você é a pessoa <b>${n}</b> da lista. `;
};
// O e-mail de confirmação sai da planilha. Se a cota do dia acabou, ele sai depois, e a página não diz que já foi.
const correio = (negrito = (t) => t) =>
  estado.confirmou === false
    ? `A confirmação chega mais tarde em ${negrito(esc(estado.email))}`
    : `A confirmação foi para ${negrito(esc(estado.email))}`;
const naTela = (el) => {
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight;
};
const avisa = (el, texto, erro) => {
  el.classList.toggle('erro', Boolean(erro));
  el.textContent = texto;
};
// O Mico que está perto do formulário reage ao que aconteceu nele. O gesto é um nome de vivo.js.
const reage = (form, gesto) => form.dispatchEvent(new CustomEvent('lista', { bubbles: true, detail: gesto }));

// Liga todos os formulários da página e a janela. aoEntrar avisa o resto da página que a pessoa está na lista.
export function ligaListas(main, janela, sinal, aoEntrar = () => {}) {
  const parte = (nome) => janela.querySelector(`[data-parte="${nome}"]`),
    conversa = parte('conversa'),
    aviso = (de) => de.querySelector('.aviso'),
    mico = vivo(janela.querySelector('.ja-mico'), 'espera', { sinal });
  let voltaPara = null;
  janela.addEventListener('lista', ({ detail }) => mico.gesto(detail), { signal: sinal });

  const mostra = (nome) => {
    for (const p of janela.querySelectorAll('.ja-parte')) p.hidden = p.dataset.parte !== nome;
    mico.pose(POSES[nome]);
    const titulo = parte(nome).querySelector('h2');
    janela.querySelector('#ja-titulo')?.removeAttribute('id');
    titulo.id = 'ja-titulo';
    titulo.tabIndex = -1;
    if (nome === 'conversa')
      parte(nome).querySelector('.ja-texto').innerHTML =
        `${avisoPrevia()}${posicao()}${correio((t) => `<b>${t}</b>`)} <button type="button" class="liga" data-troca>Trocar</button><br>Se não aparecer, olha no spam. Depois a equipe te chama, e isto aqui já adianta a conversa`;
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
    parte('entrar').querySelector('.bt').textContent = acao;
    mostra('entrar');
  };
  const fecha = () => janela.close();
  janela.addEventListener('close', () => {
    if (voltaPara?.isConnected) voltaPara.focus({ preventScroll: true });
  });

  // Quem já entrou vê o lugar guardado no lugar do campo.
  const vesteTodas = () => {
    if (!estado.email) return;
    for (const b of main.querySelectorAll('[data-entrar]')) b.textContent = 'Ver o meu lugar';
    for (const f of main.querySelectorAll('.lista')) {
      if (janela.contains(f)) continue;
      f.replaceWith(
        Object.assign(document.createElement('div'), {
          className: 'lista guardada',
          innerHTML: `<p>${avisoPrevia()}<b>${icone('certo')}Pré-inscrição confirmada</b><span>${correio()}</span></p>${botao('Chamar um amigo', '', 'type="button" data-chama')}<p class="aviso" role="status"></p>`,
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
      reage(form, 'nega');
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
      reage(form, 'concorda');
      return;
    }
    const { email } = lido;
    campo.removeAttribute('aria-invalid');
    botaoEnvia.disabled = true;
    avisa(aviso(form), 'Guardando o seu lugar');
    const r = lista.previa
      ? {}
      : await gravar({ email, origem, quando: new Date().toISOString() });
    botaoEnvia.disabled = false;
    if (!r) {
      avisa(
        aviso(form),
        lista.endereco
          ? 'Não consegui guardar agora. Tenta de novo em um minuto'
          : 'A lista ainda não está ligada, então o seu e-mail não foi guardado',
        true,
      );
      return;
    }
    if (lista.previa) Object.assign(estado, { email });
    else guarda({ email, lugar: Number(r.lugar) || 0, confirmou: r.confirmou !== false });
    marcaPasso('entrou');
    vesteTodas();
    mostra('conversa');
    mico.gesto('anima');
  }

  main.addEventListener(
    'submit',
    (e) => {
      e.preventDefault();
      if (e.target.matches('.lista')) entra(e.target);
      else if (e.target === conversa) conta();
    },
    { signal: sinal },
  );
  main.addEventListener(
    'input',
    (e) => {
      const f = e.target.closest('.lista,.ja-parte');
      if (!f || !e.target.matches('.campo input')) return;
      e.target.removeAttribute('aria-invalid');
      delete f.dataset.teimou;
      if (f.matches('.lista')) {
        avisa(aviso(f), f.dataset.custo);
        // o botão acorda quando o e-mail fica inteiro
        const { erro, sugestao } = lerEmail(e.target.value),
          pronto = !erro && !sugestao;
        if (pronto && !f.classList.contains('pronto')) reage(f, 'concorda');
        f.classList.toggle('pronto', pronto);
      } else if (f === conversa) avisa(aviso(f), '');
    },
    { signal: sinal },
  );

  async function conta() {
    const d = new FormData(conversa),
      zap = lerZap(d.get('zap'));
    if (zap === null) {
      conversa.elements.zap.setAttribute('aria-invalid', 'true');
      avisa(aviso(conversa), 'Confere o WhatsApp, precisa do DDD e do número inteiro', true);
      conversa.elements.zap.focus();
      return;
    }
    const nome = d.get('nome').trim(),
      dados = { email: estado.email, nome, zap, prova: d.get('prova') || '', trava: d.getAll('trava').join(', ') },
      b = conversa.querySelector('.bt');
    b.disabled = true;
    avisa(aviso(conversa), 'Mandando');
    const r = lista.previa ? {} : await gravar({ ...dados, origem, quando: new Date().toISOString() });
    b.disabled = false;
    if (!r) {
      avisa(aviso(conversa), 'Não consegui mandar agora. Seu lugar continua guardado', true);
      return;
    }
    avisa(aviso(conversa), '');
    if (nome) guarda({ nome });
    marcaPasso('contou');
    aoEntrar();
    parte('fim').querySelector('h2').textContent = nome ? `Combinado, ${nome.split(' ')[0]}` : 'Combinado';
    parte('fim').querySelector('.ja-texto').innerHTML =
      `${avisoPrevia()}A equipe já chega na conversa sabendo disso. Quer chamar alguém que também vai fazer a prova?`;
    mostra('fim');
  }

  async function chama(b) {
    const d = {
        title: 'Prepara',
        text: aberto()
          ? `Entra comigo na lista do Prepara. A IA acha o que está derrubando a nota e monta o que estudar hoje. Os ${LUGARES} primeiros ganham desconto, só até 15/01`
          : 'Entra comigo na lista do Prepara. A IA acha o que está derrubando a nota e monta o que estudar hoje',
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
      if (e.target === janela) return fecha();
      const b = e.target.closest('button,[data-entrar]');
      if (!b) return;
      if ('fecha' in b.dataset) fecha();
      else if ('chama' in b.dataset) chama(b);
      else if ('troca' in b.dataset) {
        parte('entrar').querySelector('input').value = estado.email;
        pede('Digitou errado?', 'A gente troca na hora', 'Trocar o e-mail');
      } else if ('entrar' in b.dataset) {
        e.preventDefault();
        if (estado.email) return mostra('conversa');
        const perto = [...main.querySelectorAll('.lista:not(.guardada) input')].find(
          (c) => !janela.contains(c) && naTela(c),
        );
        if (perto) perto.focus({ preventScroll: true });
        else
          pede(
            'Guarda o seu lugar',
            aberto()
              ? `Os ${LUGARES} primeiros entram como Founder, só até 15/01`
              : 'A gente te chama assim que abrir uma vaga',
          );
      }
    },
    { signal: sinal },
  );
  vesteTodas();
}
