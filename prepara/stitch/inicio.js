import { monta } from '../landing/landing.js';
import { mico } from '../landing/mico.js';

const main = document.querySelector('#conteudo');
const modo = document.documentElement.dataset.contas;
await monta(main);
const topo = main.querySelector('.topo-linha');
if (modo !== 'off') {
  const login = document.createElement('a');
  login.href = '../stitch/login.html';
  login.className = 'acesso';
  login.textContent = 'Login';
  topo.querySelector('.bt').before(login);
  if (modo === 'lista') ligaConta(login);
}
const destino = document.getElementById(location.hash.slice(1));
if (destino?.matches('main > section')) destino.scrollIntoView();

// A conta e a inscrição por e-mail são independentes. Só o servidor estabelece a sessão.
function ligaConta(login) {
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
    area.innerHTML = `${mico('so')}<h2 id="titulo-conta" tabindex="-1"></h2>${conteudo}<p role="alert"></p>`;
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
