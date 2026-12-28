// Lista de espera. FALTA PREENCHER o endereço que guarda os contatos.
// Precisa ser um endereço https que aceite POST em JSON e responda 2xx quando gravar
// (por exemplo, o de um formulário do Formspree). Enquanto for null, o formulário
// avisa que a lista não está recebendo e não mostra sucesso.
// Se o servidor contar as vagas, ele responde { "founder": true } para os 500 primeiros e false para os outros.
// medicao é opcional: um endereço que recebe os passos do funil, sem nada que identifique a pessoa.
export const lista = { endereco: null, medicao: null, previa: false };
// Depoimentos reais, com autorização de cada pessoa. Enquanto a lista estiver vazia, o bloco não aparece.
// Com exemplo: true, a conversa ganha a etiqueta “Exemplo”. Use só para mostrar o layout, nunca na página publicada.
export const depoimentos = [];
// Quem ensina e corrige: { nome, detalhe }. Mesma regra: vazia, o bloco não aparece.
export const equipe = [];
// Aceita e-mail ou telefone brasileiro com DDD. Devolve o contato limpo ou null.
export function lerContato(texto) {
  const t = String(texto).trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) return t.toLowerCase();
  const d = t.replace(/\D/g, '');
  return /^[\d\s()+.-]+$/.test(t) && d.length >= 10 && d.length <= 13 ? d : null;
}
export async function gravar(dados, endereco = lista.endereco, buscar = globalThis.fetch) {
  if (!endereco) return false;
  try {
    const r = await buscar(endereco, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(dados),
      credentials: 'omit',
      signal: AbortSignal.timeout(10000),
    });
    return r.ok ? { ...(await r.json().catch(() => ({}))) } : false;
  } catch {
    return false;
  }
}
export function marcaPasso(passo, extra = {}) {
  if (lista.medicao) navigator.sendBeacon(lista.medicao, JSON.stringify({ passo, ...extra }));
}
