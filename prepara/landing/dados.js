// Datas e respostas da landing. Nada aqui mexe na tela.
const LANCAMENTO = new Date('2027-01-15T00:00:00-03:00');
export const aberto = (hoje = new Date()) => hoje < LANCAMENTO;
export function restam(hoje = new Date()) {
  const s = Math.max(0, Math.floor((LANCAMENTO - hoje) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}

export const provas = ['Enem', 'Fuvest', 'Unicamp', 'Provão Paulista'];

// O que derruba quem estuda. A letra liga cada uma à tela que resolve.
export const dores = {
  A: 'Erro a mesma coisa toda semana',
  B: 'Reviso o que já sei porque é mais fácil',
  C: 'Monto o cronograma no domingo e largo na quarta',
  D: 'Minha redação volta com nota e sem explicação',
  E: 'Travo numa questão e não tenho pra quem perguntar',
};

// De onde a pessoa veio: ?de=convite em quem recebeu o link de um amigo, ou o utm_source de uma campanha.
export const origem = (() => {
  const p = new URLSearchParams(globalThis.location?.search);
  return (p.get('de') || p.get('utm_source') || '').slice(0, 40);
})();

// O que a pessoa já fez na página fica guardado só no aparelho dela.
const CHAVE = 'prepara:landing:6';
export function leEstado(texto) {
  let lido = {};
  try {
    lido = { ...JSON.parse(texto) };
  } catch {
    /* nada guardado, ou guardado pela metade */
  }
  // Dor que não existe mais entre as opções não vale.
  lido.marcou = Array.isArray(lido.marcou) ? lido.marcou.filter((l) => Object.hasOwn(dores, l)) : [];
  return lido;
}
export const estado = leEstado(
  (() => {
    try {
      return localStorage.getItem(CHAVE);
    } catch {
      return null;
    }
  })(),
);
export function guarda(novo) {
  Object.assign(estado, novo);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    /* sem espaço ou sem permissão, segue sem guardar */
  }
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
