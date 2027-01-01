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
    if (valido(dados)) recibo.textContent = exibir(dados);
  } catch { /* Sem recibo verificável, mantenha o estado neutro. */ }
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
    aviso.textContent = 'Inscrições ainda fechadas. O banco de questões já está disponível.';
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
    aviso.textContent = 'Enviando…';
    const prova = document.querySelector('.exam-pill[aria-pressed=true]')?.dataset.exam;
    const resultado = await gravar({email, prova, origem:'site', quando:new Date().toISOString()});
    botao.disabled = false;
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
