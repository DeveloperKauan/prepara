// Datas, contas e respostas da landing. Nada aqui mexe na tela.
export const LANCAMENTO = new Date('2027-01-15T00:00:00-03:00');
export const aberto = (hoje = new Date()) => hoje < LANCAMENTO;
export function restam(hoje = new Date()) {
  const s = Math.max(0, Math.floor((LANCAMENTO - hoje) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}

// Primeiro dia da última edição de cada prova, com a página oficial de onde a data saiu.
// Quando uma edição nova tiver data, troque aqui.
export const provas = {
  Enem: {
    pro: 'pro',
    ultima: '2026-11-08',
    fonte: 'https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396',
  },
  Fuvest: { pro: 'pra', ultima: '2026-11-01', fonte: 'https://www.fuvest.br/vestibular-da-usp' },
  Unicamp: { pro: 'pra', ultima: '2026-10-18', fonte: 'https://www.comvest.unicamp.br/ingresso-2027/vestibular-2027/' },
  'Provão Paulista': {
    pro: 'pro',
    ultima: '2026-11-04',
    fonte: 'https://www.agenciasp.sp.gov.br/educacao/provao-paulista-380-k-3-serie-em/',
  },
};
// A mesma semana na próxima edição. Serve de estimativa enquanto a data oficial não sai.
export function proximaEdicao(prova, hoje = new Date()) {
  const alvo = new Date(provas[prova].ultima + 'T12:00:00-03:00');
  while (alvo <= hoje) alvo.setUTCDate(alvo.getUTCDate() + 364);
  return alvo;
}
export const semanasAte = (prova, hoje = new Date()) => Math.floor((proximaEdicao(prova, hoje) - hoje) / 604800000);

// Os três toques. Cada opção tem o que o Mico comenta quando ela é escolhida.
export const passos = [
  {
    id: 'prova',
    h: 'Que prova você vai fazer?',
    op: [
      ['Enem', '180 questões, respira'],
      ['Fuvest', 'Essa me tirou o sono'],
      ['Unicamp', 'Duas fases, bora'],
      ['Provão Paulista', 'Conta desde o 1º ano'],
    ],
  },
  {
    id: 'tempo',
    h: 'Quanto tempo você tem por dia?',
    op: [
      ['20 min', 'Dá jogo, um pouco todo dia'],
      ['40 min', 'O meu era esse também'],
      ['1 hora', 'Já rende bastante'],
      ['2 horas', 'Boa, mas dorme também'],
    ],
  },
  {
    id: 'trava',
    h: 'O que mais te derruba?',
    op: [
      ['Matemática', 'Entra na fila comigo'],
      ['Redação', 'Essa a gente destrava'],
      ['Natureza', 'Física me pegava'],
      ['Humanas', 'É muita data, eu sei'],
      ['Linguagens', 'Texto longo cansa mesmo'],
    ],
  },
];
export const minutos = { '20 min': 20, '40 min': 40, '1 hora': 60, '2 horas': 120 };
const assuntos = {
  Matemática: ['Porcentagem', 'Função afim'],
  Redação: ['Tese', 'Repertório'],
  Natureza: ['Ecologia', 'Velocidade'],
  Humanas: ['Era Vargas', 'Cidadania'],
  Linguagens: ['Crase', 'Ironia'],
};
// A primeira semana: começa pelo que mais derruba e não passa do tempo que a pessoa tem.
export function semanaDe({ prova = 'Enem', tempo = '40 min', trava = 'Matemática' } = {}) {
  const [a, b] = assuntos[trava],
    outra = trava === 'Matemática' ? 'Linguagens' : 'Matemática',
    m = minutos[tempo];
  return [
    ['Segunda', a],
    ['Terça', assuntos[outra][0]],
    ['Quarta', trava === 'Redação' ? 'Ecologia' : 'Redação'],
    ['Quinta', b],
    ['Sexta', 'Refazer erros'],
    ['Sábado', `Prova d${provas[prova].pro === 'pro' ? 'o' : 'a'} ${prova === 'Provão Paulista' ? 'Provão' : prova}`],
  ].map(([dia, o]) => ({ dia, o, m }));
}
export function conta({ prova = 'Enem', tempo = '40 min' } = {}, hoje) {
  const semanas = semanasAte(prova, hoje);
  return { semanas, horas: Math.round((semanas * 6 * minutos[tempo]) / 60) };
}

// De onde a pessoa veio: ?de=convite em quem recebeu o link de um amigo, ou o utm_source de uma campanha.
export const origem = (() => {
  const p = new URLSearchParams(globalThis.location?.search);
  return (p.get('de') || p.get('utm_source') || '').slice(0, 40);
})();

// O que a pessoa já fez na página fica guardado só no aparelho dela.
const CHAVE = 'prepara:landing:5';
export function leEstado(texto) {
  let lido = {};
  try {
    lido = { ...JSON.parse(texto) };
  } catch {
    /* nada guardado, ou guardado pela metade */
  }
  // Resposta que não existe mais entre as opções não vale.
  for (const { id, op } of passos) if (!op.some(([o]) => o === lido[id])) delete lido[id];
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
