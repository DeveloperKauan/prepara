const mobile = location.pathname.endsWith('-m.html');
const campo = id => document.getElementById((mobile ? 'm-' : '') + id);
const botao = campo('btn-save-profile');
const chave = 'prepara:perfil-local:v2';
const opcoes = {
  serie: {'1º ano EM':'em1','2º ano EM':'em2','3º ano EM':'em3','Cursinho':'cursinho'},
  idioma: {'Inglês':'ingles','Espanhol':'espanhol'},
  turno: {'Manhã':'manha','Tarde':'tarde','Noite':'noite'}
};
const campos = {
  nome:campo('input-nome'), curso:campo('select-curso'), universidade:campo('select-uni'),
  serie:campo('select-serie'), idioma:campo('select-idioma'), turno:campo('select-turno')
};

async function requisitar(rota, dados) {
  const r = await fetch('/v1/' + rota, {
    cache:'no-store', credentials:'same-origin', redirect:'error', signal:AbortSignal.timeout(8000),
    ...(dados ? {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(dados)} : {})
  });
  if (!dados && [401,503,404].includes(r.status)) return null;
  if (r.status === 409) throw new Error('Perfil atualizado em outra aba. Recarregue antes de salvar.');
  if (!r.ok || !r.headers.get('content-type')?.includes('application/json')) throw new Error();
  return r.json();
}

function restaurar(perfil) {
  for (const [nome, el] of Object.entries(campos)) {
    if (!el) continue;
    const valor = perfil?.[nome];
    const texto = opcoes[nome] ? Object.keys(opcoes[nome]).find(k => opcoes[nome][k] === valor) : valor;
    if (el.tagName === 'SELECT' && texto && !Array.from(el.options).some(o=>o.value===texto)) {
      el.add(new Option(texto, texto));
    }
    if (texto || nome === 'nome') el.value = texto || '';
  }
  campos.nome.dispatchEvent(new Event('input'));
}

async function iniciarPerfil() {
  const status = document.createElement('p');
  status.setAttribute('role','status');
  botao.after(status);
  botao.disabled = true;
  campos.nome.maxLength = 60;
  let remoto;
  try {
    remoto = await requisitar('perfil');
    const perfil = remoto ? remoto.perfil : JSON.parse(localStorage.getItem(chave));
    restaurar(perfil);
    status.textContent = remoto ? 'Perfil da sua conta' : 'Sem sessão. O perfil fica apenas neste navegador.';
  } catch {
    status.textContent = 'Não foi possível carregar o perfil. Recarregue a página.';
    return;
  }
  botao.disabled = false;
  botao.addEventListener('click', async () => {
    botao.disabled = true;
    const perfil = {...remoto?.perfil};
    for (const [nome, el] of Object.entries(campos)) {
      if (el) perfil[nome] = opcoes[nome]?.[el.value] || el.value.trim() || null;
    }
    try {
      if (remoto) {
        remoto = await requisitar('perfil', {versao:remoto.versao, perfil});
        status.textContent = 'Perfil salvo na conta.';
      } else {
        localStorage.setItem(chave, JSON.stringify(perfil));
        status.textContent = 'Perfil salvo neste navegador.';
      }
    } catch (e) {
      status.textContent = e.message.startsWith('Perfil atualizado') ? e.message : 'Falha ao salvar o perfil.';
    } finally { botao.disabled = false; }
  });
}

async function iniciarHoje() {
  const titulo = document.getElementById(mobile ? 'foco-mobile-title' : 'hero-hoje-title');
  const resumo = document.getElementById(mobile ? 'm-hero-desc' : 'hero-focus-desc');
  titulo.textContent = 'Vamos começar?';
  resumo.textContent = 'Escolha uma prova para começar a praticar.';
  try {
    const hoje = await requisitar('hoje');
    const perfil = hoje || JSON.parse(localStorage.getItem(chave));
    if (perfil?.nome) titulo.textContent = 'Olá, ' + perfil.nome + '!';
    const meta = [perfil?.curso, perfil?.universidade].filter(Boolean).join(' · ');
    const minutos = hoje?.plano?.minutosHoje;
    const atividade = hoje ? 'Respostas registradas na conta hoje: ' + hoje.atividade.respondidas : '';
    resumo.textContent = [meta, minutos != null ? minutos + ' min planejados' : '', atividade]
      .filter(Boolean).join(' · ') || resumo.textContent;
  } catch {
    resumo.textContent = 'Resumo indisponível. Você ainda pode acessar as questões.';
  }
}

if (botao) iniciarPerfil();
else iniciarHoje();
