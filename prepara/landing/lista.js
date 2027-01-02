// Lista de espera do Prepara no Google Apps Script.
// É o endereço da planilha que roda servidor/lista-de-espera.gs. Ela guarda o contato, manda o e-mail de confirmação
// e responde { "lugar": 37, "confirmou": true }. Enquanto o endereço for null, o formulário avisa que nada foi guardado.
// medicao é opcional: um endereço que recebe os passos do funil, sem nada que identifique a pessoa.
export const lista = { endereco: 'https://script.google.com/macros/s/AKfycbzhD8KAuUlj26jSb3r-ivjoK4FWLlTss-TlBNyQNUhwGLaYRZ_m1ljqDkZXU8N9Bpx2ag/exec', medicao: null, previa: false };
// Quantas carteiras de Founder existem. O script da planilha tem o mesmo número, em FOUNDERS.
export const LUGARES = 100;
// Depoimentos reais, com autorização de cada pessoa: { de: '480', para: '690', onde: 'em Matemática', fala, nome, detalhe }.
// de e para são a mesma nota, antes e depois. Enquanto a lista estiver vazia, o bloco não aparece.
// Com exemplo: true, ganha a etiqueta “Exemplo”. Use só para mostrar o layout, nunca na página publicada.
export const depoimentos = [];
// Quem ensina e corrige: { nome, detalhe }. Aparece embaixo dos depoimentos, com a mesma regra.
export const equipe = [];

// Erros de digitação comuns no fim do e-mail. Sem o e-mail certo, ninguém consegue responder a pessoa.
const TROCAS = [
  [/@g(?:mial|amil|mal|mai|nail|maill|mali|email)\.com(?:\.br)?$/, '@gmail.com'],
  [/@gmail\.(?:con|cm|co|comm|com\.br|cim|vom|xom)$/, '@gmail.com'],
  [/@gmail$/, '@gmail.com'],
  [/@h(?:otmial|otmal|otmai|otamil|tomail|otnail|ormail)\.com$/, '@hotmail.com'],
  [/@hotmail\.(?:con|cm|co|cim|vom|xom)$/, '@hotmail.com'],
  [/@hotmail$/, '@hotmail.com'],
  [/@(?:outlok|outloook|outlock|outllok)\.com$/, '@outlook.com'],
  [/@outlook\.(?:con|cm|co|cim)$/, '@outlook.com'],
  [/@(?:iclould|icloude|iclod|icoud)\.com$/, '@icloud.com'],
  [/@icloud\.(?:con|cm|co|cim)$/, '@icloud.com'],
  [/@(?:yaho|yahho|yhaoo)\.com(\.br)?$/, '@yahoo.com$1'],
  [/\.con$/, '.com'],
  [/\.com\.b$/, '.com.br'],
];
// Devolve { email } quando dá para usar, com { sugestao } se parecer engano, ou { erro } com o que falta.
export function lerEmail(texto) {
  const email = String(texto).trim().replace(/\s+/g, '').toLowerCase();
  if (!email) return { erro: 'Escreve o seu e-mail aqui' };
  const sugestao = TROCAS.reduce((e, [de, para]) => e.replace(de, para), email);
  if (sugestao !== email && /^[^@]+@[^@]+\.[^@.]{2,}$/.test(sugestao)) return { email, sugestao };
  if (!email.includes('@')) return { erro: 'Faltou o @ do e-mail' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email))
    return { erro: 'Confere o final do e-mail, parece que faltou um pedaço' };
  return { email };
}
// WhatsApp brasileiro com DDD, só com números. Vazio vale, porque o campo é opcional.
export function lerZap(texto) {
  const d = String(texto)
    .replace(/\D/g, '')
    .replace(/^55(?=\d{10,11}$)/, '');
  return !d || /^\d{10,11}$/.test(d) ? d : null;
}
// Vai como texto simples porque a planilha do Google não aceita a pergunta que o navegador faz antes de mandar JSON.
export async function gravar(dados, endereco = lista.endereco, buscar = globalThis.fetch) {
  if (!endereco) return false;
  try {
    const r = await buscar(endereco, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(dados),
      credentials: 'omit',
      signal: AbortSignal.timeout(20000),
    });
    // Quando a planilha falha, o Google responde uma página de erro com cara de sucesso. Só vale o que vier em JSON.
    const volta = r.ok && (await r.json());
    return volta && !volta.erro && Number.isSafeInteger(volta.lugar) && volta.lugar > 0
      && typeof volta.confirmou === 'boolean' ? volta : false;
  } catch {
    return false;
  }
}
export function marcaPasso(passo, extra = {}) {
  if (lista.medicao) navigator.sendBeacon(lista.medicao, JSON.stringify({ passo, ...extra }));
}
