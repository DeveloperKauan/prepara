import { monta } from './landing/landing.js';
import { arte, icone } from './landing/icones.js';

const main = document.querySelector('#conteudo');
const modo = document.documentElement.dataset.contas;
await monta(main);
const topo = main.querySelector('.topo-linha');
if (modo !== 'off') {
  const login = document.createElement('a');
  login.href = 'login.html';
  login.className = 'acesso';
  login.textContent = 'Login';
  topo.querySelector('.bt').before(login);
  if (modo === 'lista') ligaConta(login);
}
ligaGuia();
const destino = document.getElementById(location.hash.slice(1));
if (destino?.matches('main > section')) destino.scrollIntoView();

// A conta e a inscrição por e-mail são independentes. Só o servidor estabelece a sessão.
function ligaConta(login) {
  if (!document.getElementById('conta')) {
    document.body.insertAdjacentHTML('beforeend',
      '<div class="lp"><dialog id="conta" aria-labelledby="titulo-conta"><button type="button" class="fechar" aria-label="Fechar">×</button><div id="acesso"></div></dialog></div>');
  }
  const janela = document.getElementById('conta');
  const area = document.getElementById('acesso');
  const titulos = { entrar: 'Entrar', cadastrar: 'Criar conta', recuperar: 'Recuperar conta' };
  const mensagens = {
    credenciais_invalidas: 'Confira o usuário e a senha ou o código de recuperação.',
    usuario_invalido: 'Use de 3 a 32 letras sem acento, números, pontos, hífens ou sublinhados.',
    usuario_indisponivel: 'Esse nome de usuário já está em uso.',
    senha_invalida: 'Use uma senha de 12 a 128 caracteres.',
    tente_mais_tarde: 'Muitas tentativas. Aguarde um minuto e tente novamente.',
  };
  async function api(rota, dados) {
    const r = await fetch('/v1/app/' + rota, {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(20000),
      ...(dados && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }),
    });
    const v = await r.json();
    if (!r.ok) throw Error(v.erro);
    return v;
  }

  const acao = (rota, nome) => `<button type="button" class="liga" data-acao="${rota}">${nome}</button>`;
  function mostra(titulo, conteudo) {
    area.innerHTML = `${arte('10')}<h2 id="titulo-conta" tabindex="-1"></h2>${conteudo}<p role="alert"></p>`;
    area.querySelector('h2').textContent = titulo;
    if (!janela.open) janela.showModal();
    area.querySelector('input, h2').focus();
  }
  function formulario(rota) {
    const recuperar = rota === 'recuperar', entrar = rota === 'entrar';
    mostra(titulos[rota], `<p>O Prepara está em pré-lançamento. Sua conta ficará pronta para a abertura da área de estudos.</p>
      <form data-rota="${rota}" method="post">
        <label>Usuário<input name="usuario" autocomplete="username" autocapitalize="none" minlength="3" maxlength="32" required></label>
        ${recuperar ? '<label>Código de recuperação<input name="codigo" autocomplete="off" required></label>' : ''}
        <label>${recuperar ? 'Nova senha' : 'Senha'}<input name="senha" type="password" autocomplete="${entrar ? 'current-password' : 'new-password'}" minlength="12" maxlength="128" required></label>
        ${entrar ? '' : '<small>Use pelo menos 12 caracteres.</small>'}
        <button class="bt" type="submit">${titulos[rota]}</button>
      </form><div class="atalhos">
        ${entrar ? acao('cadastrar', 'Criar conta') : acao('entrar', 'Já tenho conta')}
        ${recuperar ? '' : acao('recuperar', 'Esqueci a senha')}
      </div>`);
  }
  function conta(usuario) {
    mostra('Olá, ' + usuario + '!', `<p>Sua conta está pronta. A área de estudos abre em breve. Para receber o aviso por e-mail, entre na lista de espera.</p>
      <button class="bt" data-acao="lista">Ver lista de espera</button>${acao('sair', 'Sair da conta')}`);
  }
  let ocupado = false;
  async function executar(rota, dados) {
    if (ocupado) return;
    ocupado = true;
    area.inert = true;
    area.setAttribute('aria-busy', 'true');
    try {
      const { usuario, codigo } = await api(rota, dados);
      login.textContent = usuario ? 'Minha conta' : 'Login';
      if (!janela.open) return;
      if (codigo) {
        mostra('Guarde seu código', `<p>Este código só aparece uma vez. Guarde-o em um lugar seguro para recuperar sua conta.</p>
          <code></code><button class="bt" data-acao="sessao">Já guardei</button>`);
        area.querySelector('code').textContent = codigo;
      } else if (usuario) conta(usuario);
      else formulario('entrar');
    } catch (e) {
      if (janela.open) area.querySelector('[role=alert]').textContent = mensagens[e.message] || 'Não foi possível acessar sua conta. Tente novamente.';
    } finally {
      ocupado = false;
      area.inert = false;
      area.removeAttribute('aria-busy');
      if (janela.open) area.querySelector('h2').focus();
    }
  }
  janela.querySelector('.fechar').onclick = () => janela.close();
  janela.addEventListener('close', () => { area.replaceChildren(); login.focus({ preventScroll: true }); });
  area.addEventListener('submit', (e) => {
    e.preventDefault();
    executar(e.target.dataset.rota, Object.fromEntries(new FormData(e.target)));
  });
  area.addEventListener('click', (e) => {
    const rota = e.target.dataset.acao;
    if (!rota) return;
    if (rota === 'lista') {
      janela.close();
      main.querySelector('[data-entrar]').click();
    } else if (titulos[rota]) formulario(rota);
    else executar(rota, rota === 'sair' ? {} : undefined);
  });
  login.onclick = (e) => {
    e.preventDefault();
    if (ocupado) return;
    formulario('entrar');
    executar('sessao');
  };
  if (location.hash === '#entrar') login.click();
}

// O guia leva aos exemplos públicos. Cada resposta tem um destino na própria página.
function ligaGuia() {
  const temas = [
    {
      pergunta: 'Estudo e minha nota não sobe',
      dica: 'Dá pra acertar 25 questões e tirar duas notas bem diferentes. Arraste a barra e repare no que acontece quando você troca uma fácil por uma difícil.',
      acao: 'Testar a TRI', alvo: '#no-arrasta', pose: '07',
    },
    {
      pergunta: 'Esqueço o que estudei',
      dica: 'Vamos testar com genética? Compare as duas curvas no dia 30. A diferença entre elas são três revisões de 12 minutos.',
      acao: 'Ver as revisões', alvo: '.mo-memoria', pose: '13',
    },
    {
      pergunta: 'Perdi um dia de estudo',
      dica: 'Calma, o domingo ainda é seu. Escolha “Não estudei” e veja como eu distribuo as matérias de terça pelos próximos dias.',
      acao: 'Experimentar o plano', alvo: '.pl-terca input:checked', pose: '06',
    },
    {
      pergunta: 'Como entro na Turma Founder?',
      dica: 'É só entrar na lista com seu e-mail. Os primeiros inscritos recebem a carteira numerada e acesso antecipado quando o Prepara abrir.',
      acao: 'Ver a Turma Founder', alvo: '#founder', pose: '05',
    },
  ].filter(({ alvo }) => main.querySelector(alvo));

  topo.querySelector('.acesso, .bt').insertAdjacentHTML('beforebegin',
    `<button id="mico-chat-fab" type="button" aria-label="Conversar com o Mico" aria-controls="mico-chat-panel"
      popovertarget="mico-chat-panel" aria-expanded="false" title="Conversar com o Mico">${arte('00')}</button>`);
  main.insertAdjacentHTML('beforeend', `<aside popover id="mico-chat-panel" aria-label="Guia do Mico">
    <header><b>Mico</b> Guia do Prepara
      <button type="button" aria-label="Fechar guia" popovertarget="mico-chat-panel" popovertargetaction="hide">${icone('errado')}</button>
    </header>
    <div class="guia-fala">${arte('10')}<p tabindex="-1" autofocus></p></div>
    <div class="guia-opcoes"></div></aside>`);
  const abre = topo.querySelector('#mico-chat-fab');
  const guia = main.querySelector('#mico-chat-panel');
  const fala = guia.querySelector('p');
  const opcoes = guia.querySelector('.guia-opcoes');
  function mostra(tema) {
    guia.querySelector('img').src = `arte-${tema?.pose || '10'}.svg`;
    fala.textContent = tema?.dica || 'Oi, eu sou o Mico! Qual dessas dúvidas é a sua?';
    opcoes.replaceChildren();
    const opcao = (rotulo, aoClicar) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.textContent = rotulo;
      botao.insertAdjacentHTML('beforeend', icone('anda'));
      botao.onclick = aoClicar;
      opcoes.append(botao);
    };
    if (tema) {
      opcao(tema.acao, () => {
        guia.hidePopover();
        const alvo = main.querySelector(tema.alvo);
        if (!alvo.matches('input')) alvo.tabIndex = -1;
        alvo.focus({ preventScroll: true });
        const bloco = alvo.closest('#nota, #plano') || alvo;
        bloco.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: bloco.offsetHeight < innerHeight - 112 ? 'center' : 'start',
        });
      });
      opcao('Outra dúvida', () => mostra());
    } else {
      for (const item of temas) opcao(item.pergunta, () => mostra(item));
    }
    if (guia.matches(':popover-open')) fala.focus({ preventScroll: true });
  }
  guia.addEventListener('beforetoggle', ({ newState }) => {
    abre.setAttribute('aria-expanded', String(newState === 'open'));
    if (newState === 'open') mostra();
  });
}
