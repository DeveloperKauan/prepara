// Lista de espera. FALTA PREENCHER o endereço que guarda os contatos.
// Precisa ser um endereço https que aceite POST em JSON e responda 2xx quando gravar
// (por exemplo, o de um formulário do Formspree). Enquanto for null, o formulário
// avisa que a lista não está recebendo e não mostra sucesso.
export const lista = {
  endereco: null,
  // Número informado pelo Kauan: alunos acompanhados por ele antes do Prepara.
  aprovados: 200,
};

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
