// Lista de espera. FALTA PREENCHER o endereço que guarda os contatos.
// Precisa ser um endereço https que aceite POST em JSON e responda 2xx quando gravar
// (por exemplo, o de um formulário do Formspree). Enquanto for null, o formulário
// avisa que a lista não está recebendo e não mostra sucesso.
export const lista = {
  endereco: null,
};

// Depoimentos e professores reais, com autorização de cada pessoa. Enquanto a lista estiver vazia, o bloco não aparece.
// Com exemplo: true, a peça ganha a etiqueta “Exemplo”. Use só para mostrar o layout, nunca na página publicada.
// { nome: 'Ana', detalhe: 'passou em Física', mensagens: [['texto do print', '21:47']] }
export const depoimentos = [];
// { nome: 'Ana', aula: 'Redação', credencial: 'corrigiu redações do Enem por 6 anos' }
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
    return r.ok;
  } catch {
    return false;
  }
}
