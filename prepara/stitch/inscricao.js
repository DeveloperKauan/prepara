import {gravar, lerEmail, lista} from '../landing/lista.js';

const chave = 'prepara:recibo:v1';
const valido = r => Number.isSafeInteger(r?.lugar) && r.lugar > 0 && typeof r.confirmou === 'boolean';
function exibir(r) {
  const envio = r.confirmou ? 'E-mail de confirmação enviado.' : 'Envio do e-mail pendente.';
  return 'Inscrição registrada na posição ' + r.lugar + '. ' + envio;
}

const recibo = document.getElementById('recibo-texto');
if (recibo) {
  try {
    const dados = JSON.parse(sessionStorage.getItem(chave));
    if (valido(dados)) {
      recibo.textContent = exibir(dados);
      document.getElementById('recibo-titulo').textContent = 'Inscrição registrada';
      recibo.closest('section').classList.add('confirmada');
    }
  } catch { /* Sem recibo verificável, mantenha o estado neutro. */ }
}

const chamada = document.querySelector('header a[href="#lista-espera"]');
if (!lista.endereco && chamada && document.getElementById('founder-pass')) {
  chamada.href = '#founder-pass';
  chamada.querySelector('span').textContent = 'Ver Founder';
  for (const link of document.querySelectorAll('a[data-plan-select]')) {
    const founder = link.dataset.planSelect.startsWith('Founder');
    link.href = founder ? '#founder-pass' : '#comparar';
    link.querySelector('span').textContent = founder ? 'Explorar carteira' : 'Comparar recursos';
    if (!founder) link.addEventListener('click', () => document.querySelector('[data-cmp-idx="1"]')?.click());
  }
  const legenda = document.querySelector('[id$="founder-lock-timer"]');
  if (legenda) legenda.textContent = 'Experimente os 7 temas';
}

for (const form of document.querySelectorAll('.waitlist-form, #popup-waitlist-form')) {
  const campo = form.querySelector('input[type=email]');
  const botao = form.querySelector('button[type=submit]');
  const aviso = document.createElement('p');
  aviso.setAttribute('role', 'status');
  aviso.className = 'font-body text-body-sm text-light-primary';
  form.after(aviso);
  if (!lista.endereco) {
    form.hidden = true;
    const praticar = document.createElement('a');
    praticar.className = 'acesso-questoes';
    praticar.href = location.pathname.endsWith('-m.html') ? 'questoes-m.html' : 'questoes.html';
    praticar.textContent = 'Resolver questões';
    const seta = document.createElement('span');
    seta.setAttribute('aria-hidden', 'true');
    seta.textContent = '→';
    praticar.append(seta);
    aviso.classList.add('inscricoes-fechadas');
    aviso.append(praticar, 'Inscrições ainda fechadas.');
    continue;
  }
  form.hidden = false;
  campo.maxLength = 120;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (botao.disabled) return;
    const {email, erro} = lerEmail(campo.value);
    if (erro || !campo.checkValidity()) {
      aviso.textContent = erro || 'Confira o e-mail.';
      campo.focus();
      return;
    }
    botao.disabled = true;
    form.setAttribute('aria-busy','true');
    aviso.textContent = 'Enviando…';
    const prova = document.querySelector('.exam-pill[aria-pressed=true]')?.dataset.exam;
    const resultado = await gravar({email, prova, origem:'site', quando:new Date().toISOString()});
    botao.disabled = false;
    form.removeAttribute('aria-busy');
    if (!valido(resultado)) {
      aviso.textContent = 'Não foi possível confirmar a inscrição. Tente novamente.';
      return;
    }
    campo.value = '';
    aviso.textContent = exibir(resultado);
    const {lugar, confirmou} = resultado;
    try {
      sessionStorage.setItem(chave, JSON.stringify({lugar, confirmou}));
      location.assign(location.pathname.endsWith('-m.html') ? 'confirmacao-m.html' : 'confirmacao.html');
    } catch { /* A confirmação continua visível mesmo sem armazenamento. */ }
  });
}
