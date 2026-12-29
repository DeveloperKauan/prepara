// A conta da nota do Enem, com questões de verdade: Matemática do Enem 2024, caderno azul do segundo dia.
// Cada linha é [questão, a, b, c, assunto, página do PDF]. a, b e c são os parâmetros que o Inep publica nos microdados:
// discriminação, dificuldade e acerto ao acaso. O assunto é a etiqueta do acervo do Prepara.
export const PROVA = 'https://download.inep.gov.br/enem/provas_e_gabaritos/2024_PV_impresso_D2_CD7.pdf';
export const MICRODADOS = 'https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/microdados/enem';
export const QUESTOES = [
  [136, 2.160, 2.553, 0.122, 'Grandezas e medidas', 16],
  [137, 2.867, 1.623, 0.153, 'Estatística descritiva', 16],
  [138, 2.793, 2.050, 0.250, 'Análise combinatória', 16],
  [139, 2.270, 0.502, 0.100, 'Leitura de tabelas', 17],
  [140, 2.522, 1.606, 0.236, 'Porcentagem', 17],
  [141, 2.394, 2.019, 0.172, 'Leitura de gráficos', 17],
  [142, 2.352, 1.617, 0.087, 'Progressão geométrica', 18],
  [143, 1.879, 2.920, 0.209, 'Matemática financeira', 18],
  [144, 2.560, 1.365, 0.222, 'Geometria espacial', 18],
  [145, 3.092, 1.130, 0.200, 'Geometria plana', 18],
  [146, 1.524, 3.099, 0.150, 'Otimização', 19],
  [147, 1.825, 1.018, 0.100, 'Números racionais', 19],
  [148, 1.892, 2.761, 0.199, 'Função exponencial', 19],
  [149, 3.120, 2.033, 0.149, 'Geometria espacial', 19],
  [150, 1.027, 3.362, 0.187, 'Geometria plana', 20],
  [151, 3.905, 2.504, 0.112, 'Escalas', 20],
  [152, 2.703, 1.040, 0.090, 'Leitura de gráficos', 20],
  [153, 2.736, 1.228, 0.146, 'Porcentagem', 20],
  [154, 1.913, 0.645, 0.181, 'Estatística descritiva', 21],
  [155, 2.960, 2.237, 0.165, 'Geometria plana', 21],
  [156, 3.842, 0.912, 0.206, 'Expressões algébricas', 21],
  [157, 2.783, 1.117, 0.113, 'Matemática financeira', 22],
  [158, 1.762, 1.436, 0.274, 'Proporcionalidade', 22],
  [159, 2.466, 1.784, 0.215, 'Análise dimensional', 22],
  [160, 3.376, 1.845, 0.193, 'Vazão', 22],
  [161, 1.847, 2.387, 0.243, 'Função por partes', 23],
  [162, 1.497, 2.608, 0.142, 'Progressão geométrica', 24],
  [163, 1.971, 2.298, 0.146, 'Geometria plana', 24],
  [164, 1.007, 2.124, 0.217, 'Geometria plana', 24],
  [165, 1.498, 2.869, 0.212, 'Probabilidade', 25],
  [166, 2.906, 1.736, 0.095, 'Razões e proporções', 25],
  [167, 1.350, 2.019, 0.219, 'Números racionais', 25],
  [168, 1.970, 1.259, 0.168, 'Funções periódicas', 26],
  [169, 1.266, 2.727, 0.134, 'Probabilidade', 27],
  [170, 3.583, 2.294, 0.312, 'Logaritmos', 27],
  [171, 5.449, 2.872, 0.154, 'Geometria plana', 28],
  [172, 1.140, 1.735, 0.101, 'Movimento uniforme', 28],
  [173, 2.819, 1.471, 0.156, 'Probabilidade', 29],
  [174, 2.278, 1.630, 0.096, 'Geometria espacial', 29],
  [175, 3.292, 1.939, 0.136, 'Geometria espacial', 30],
  [176, 2.383, 1.451, 0.184, 'Função afim', 30],
  [177, 2.469, 1.739, 0.238, 'Função afim', 31],
  [178, 1.940, 0.735, 0.123, 'Estatística descritiva', 31],
  [179, 2.795, 2.069, 0.294, 'Divisão proporcional', 31],
  [180, 3.123, 2.425, 0.113, 'Análise combinatória', 31],
];
// A habilidade (θ) vira nota nesta escala. Com estes dois números a conta chega na maior nota oficial de Matemática
// de 2022, 2023 e 2024, e na contraprova de pesquisa/tri.
const MEIO = 500.03,
  PASSO = 129.65;
export const naEscala = (theta) => MEIO + PASSO * theta;
const grade = (n, ate) => Array.from({ length: n }, (_, i) => ate * ((2 * i) / (n - 1) - 1));
// A chance de quem tem a habilidade θ acertar a questão: modelo logístico de três parâmetros.
export const chance = (theta, [, a, b, c]) => c + (1 - c) / (1 + Math.exp(-a * (theta - b)));

// Quanto cada habilidade combina com as respostas dadas, partindo de uma turma normal. Soma 1.
function crenca(acertou, pontos) {
  const logs = pontos.map((t) =>
      QUESTOES.reduce((soma, q, i) => {
        const p = chance(t, q);
        return soma + Math.log(acertou[i] ? p : 1 - p);
      }, (-t * t) / 2),
    ),
    maior = Math.max(...logs),
    pesos = logs.map((l) => Math.exp(l - maior)),
    total = pesos.reduce((a, b) => a + b);
  return pesos.map((p) => p / total);
}
// A nota é a média dessa distribuição (EAP) nos mesmos 40 pontos, de -4 a 4, que o Inep usa.
const QUARENTA = grade(40, 4);
export const nota = (acertou) => naEscala(crenca(acertou, QUARENTA).reduce((s, p, i) => s + p * QUARENTA[i], 0));
// A curva para desenhar, entre duas notas: [[nota, altura]], com área 1.
export function curva(acertou, de, ate) {
  const passo = (ate - de) / 240,
    notas = Array.from({ length: 241 }, (_, i) => de + i * passo);
  return crenca(acertou, notas.map((v) => (v - MEIO) / PASSO)).map((p, i) => [notas[i], p / passo]);
}

// O caminho do simulador: sempre 25 acertos, começando pelas 25 questões mais fáceis da prova e terminando nas 25 mais difíceis.
// A cada passo a pessoa erra uma das fáceis e acerta uma das difíceis no lugar. A ordem foi escolhida para a nota cair em todo passo.
const FACEIS = [
  ...[156, 145, 157, 152, 153, 139, 178, 154, 147, 176, 140, 173, 137],
  ...[166, 144, 158, 142, 172, 174, 168, 177, 159, 160, 175, 167],
];
const DIFICEIS = [171, 150, 143, 146, 170, 151, 148, 165, 180, 141, 136, 164, 138, 179, 161, 149, 162, 169, 155, 163];
export const ACERTOS = FACEIS.length;
export const TROCAS = DIFICEIS.length;
// A questão fácil que a pessoa errou no passo de número n, a partir de 1.
export const erradaNoPasso = (n) => QUESTOES.findIndex(([q]) => q === FACEIS[n - 1]);
export function respostas(trocas) {
  const certas = new Set([...FACEIS.slice(trocas), ...DIFICEIS.slice(0, trocas)]);
  return QUESTOES.map(([q]) => certas.has(q));
}
