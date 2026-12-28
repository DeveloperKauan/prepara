import { bank, topics } from './demo.js';

// Founder: as primeiras 500 pessoas, e só até o lançamento. A oferta some da página quando a data chega.
// O limite de 500 precisa ser contado por quem recebe os contatos, por isso a página não mostra vagas restantes.
export const LANCAMENTO = new Date('2027-01-15T00:00:00-03:00');
export const founderAberto = (hoje = new Date()) => hoje < LANCAMENTO;
export const relogio = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');
export function contagem(hoje = new Date()) {
  const s = Math.max(0, Math.floor((LANCAMENTO - hoje) / 1000));
  const d = Math.floor(s / 86400);
  return `${d} ${d === 1 ? 'dia' : 'dias'} e ${relogio(s % 86400)}`;
}

// Primeiro dia da última edição de cada prova, com a página oficial de onde a data saiu.
// Quando uma edição nova tiver data, troque aqui.
export const provas = {
  Enem: { de: 'do', ultima: '2026-11-08', documento: 'Edital Inep nº 64/2026, item 1.3', fonte: 'https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396' },
  Fuvest: { de: 'da', ultima: '2026-11-01', documento: 'calendário da Fuvest 2027', fonte: 'https://www.fuvest.br/vestibular-da-usp' },
  Unicamp: { de: 'da', ultima: '2026-10-18', documento: 'calendário da Comvest', fonte: 'https://www.comvest.unicamp.br/ingresso-2027/vestibular-2027/' },
  'Provão Paulista': { de: 'do', ultima: '2026-11-04', documento: 'Agência SP', fonte: 'https://www.agenciasp.sp.gov.br/educacao/provao-paulista-380-k-3-serie-em/' },
};
// A mesma semana na próxima edição. Serve de estimativa enquanto a data oficial não sai.
export function proximaEdicao(prova, hoje = new Date()) {
  const alvo = new Date(provas[prova || 'Enem'].ultima + 'T12:00:00-03:00');
  while (alvo <= hoje) alvo.setUTCDate(alvo.getUTCDate() + 364);
  return alvo;
}
export const semanasAte = (prova, hoje = new Date()) => Math.floor((proximaEdicao(prova, hoje) - hoje) / 604800000);
// “este ano” só quando a prova é mesmo deste ano. Em dezembro, vira o ano da prova.
export function quando(hoje = new Date()) {
  const ano = proximaEdicao('Enem', hoje).getFullYear();
  return ano === hoje.getFullYear() ? 'este ano' : `em ${ano}`;
}

export const tempos = { '20 min': 20, '1 hora': 60, '2 horas': 120, '3 horas ou mais': 180 };
// Quanto do tempo até a prova vai para o que a pessoa já sabe, na conta dela.
export function perda({ prova, tempo, sabe }, hoje) {
  const total = semanasAte(prova, hoje);
  const perdidas = Math.round((total * sabe) / 10);
  return { total, perdidas, sobram: total - perdidas, horas: tempo ? Math.round((perdidas * 7 * tempos[tempo]) / 60) : null };
}

// Uma questão da demonstração por dúvida. O enunciado, as alternativas e a resposta vêm de demo.js.
// Aqui fica só o motivo de cada distrator e o caminho certo, em uma frase.
const porTema = {
  porcentagem: ['porcentagem-1', 'Um quarto de 80 é 20, e 80 menos 20 dá 60', {
    20: 'R$ 20 é o desconto. A pergunta era quanto sai do seu bolso',
    55: 'Você tirou 25 reais, mas o desconto era de 25 por cento',
    100: 'Você somou o desconto em vez de tirar',
  }],
  chance: ['chance-1', 'São 3 vermelhas em 8 bolas', {
    '3/9': 'Você contou uma bola a mais. São 8 no total',
    '2/8': 'Você tirou uma vermelha da urna antes do sorteio',
    '3/7': 'Você tirou uma bola do total antes do sorteio',
  }],
  velocidade: ['velocidade-1', '24 km em meia hora dão 48 km em uma hora', {
    '0,8': 'Essa é a conta por minuto. A pergunta pede por hora',
    24: 'Você usou uma hora inteira, e a viagem levou meia',
    96: 'Você dobrou duas vezes. Em uma hora cabem só duas meias horas',
  }],
  concentracao: ['concentracao-1', 'Em 1 litro cabem quatro vezes 250 mL, então são 4 × 20', {
    40: 'Você dividiu por meio litro, e 250 mL é um quarto de litro',
    '0,08': 'Essa é a conta por mL. A pergunta pede por litro',
    160: 'Você multiplicou por 8. Em 1 litro cabem quatro vezes 250 mL',
  }],
  ecologia: ['ecologia-1', 'O capim produz, e quem come o capim é o primeiro dos consumidores', {
    Sapo: 'O sapo come o gafanhoto, então ele é o consumidor secundário',
    Capim: 'O capim não come ninguém. Ele é o produtor da cadeia',
    Todos: 'Consumidor é quem come, e o capim fica de fora',
  }],
  argumento: ['argumento-1', 'A tese é o que a pessoa defende, e o “deve” entrega onde ela está', {
    'Faltam espaços de lazer': 'Isso é o motivo. A tese é o que ele defende por causa disso',
    'As aulas são aos sábados': 'O texto fala em abrir a escola, e aula ninguém citou',
    'O bairro é distante': 'Isso não está no texto. Você completou por conta própria',
  }],
};
const nomes = { chance: 'Probabilidade', concentracao: 'Concentração', ecologia: 'Cadeia alimentar', argumento: 'Tese do texto' };
export const questoes = Object.fromEntries(Object.entries(porTema).map(([tema, [id, caminho, motivos]]) => {
  const q = bank.find((x) => x.id === id);
  const certa = q.choices[q.correct].text;
  const numero = (t) => Number(t.replace(',', '.'));
  const opcoes = q.choices.map((c) => c.text);
  // Alternativas numéricas em ordem crescente, como nas provas.
  if (opcoes.every((t) => !Number.isNaN(numero(t)))) opcoes.sort((a, b) => numero(a) - numero(b));
  return [tema, { id, tema, nome: nomes[tema] || topics[q.topic].title, materia: topics[q.topic].subject, texto: q.text, opcoes, certa, caminho, motivos }];
}));

// O gabarito só sabe se você acertou. Com a certeza junto, o mesmo acerto ou erro vira seis casos.
export const certezas = { certeza: 'Com certeza', duvida: 'Entre duas', chute: 'No chute' };
const casos = {
  certeza: [
    ['Erro teimoso', ['Você tinha certeza, então nunca ia revisar', 'É o erro mais caro, porque se repete prova após prova'], ['{T}, no ponto em que você errou', 'o mais caro primeiro']],
    ['Domina', ['Acertou e sabia por quê', 'Isso sai da sua semana e só volta daqui a um mês, para conferir'], ['Diagnóstico de {M}, já sem {t}', 'uma a menos']],
  ],
  duvida: [
    ['Faltou um passo', ['Você cortou as outras e escorregou na última', 'Uma revisão curta resolve, nem precisa voltar para a aula'], ['{T}, só o passo que faltou', 'essa é rápida']],
    ['Quase sua', ['Acertou, mas a outra ainda parecia certa', 'Uma parecida volta na quinta, com outra cara'], ['Diagnóstico de {M}', 'quase tudo certo']],
  ],
  chute: [
    ['Matéria nova', ['Aqui falta a matéria, e só fazer questão não ensina', 'Primeiro a aula, depois o treino'], ['Aula de {t}, depois 5 questões', 'começa pela aula']],
    ['Sorte', ['O gabarito conta como acerto, e você nunca voltaria nela', 'Aqui ela entra na sua semana do mesmo jeito'], ['{T} desde o começo', 'essa você chutou']],
  ],
};
export function corrigir(tema, escolha, certeza) {
  const q = questoes[tema], certa = escolha === q.certa;
  const [titulo, [sentido, porque], [tarefa, nota]] = casos[certeza][Number(certa)];
  const trocar = (s) => s.replace('{T}', q.nome).replace('{t}', q.nome.toLowerCase()).replace('{M}', q.materia);
  return { certa, titulo, sentido, porque, letra: 'ABCD'[q.opcoes.indexOf(q.certa)], tarefa: trocar(tarefa), nota };
}

// A primeira semana. A segunda-feira só existe depois da questão 4.
export function semanaDe({ prova, tempo, tema, laudo } = {}) {
  const min = tempos[tempo || '1 hora'], p = prova || 'Enem', de = provas[p].de;
  const q = questoes[tema];
  const domina = laudo?.titulo === 'Domina';
  return [
    { dia: 'Segunda', tarefa: laudo?.tarefa ?? '', nota: laudo?.nota ?? 'falta a questão 4', min },
    { dia: 'Terça', tarefa: `Diagnóstico de ${q?.materia === 'Matemática' ? 'Linguagens' : 'Matemática'}`, min },
    { dia: 'Quarta', tarefa: `Redação no formato ${de} ${p}`, nota: 'volta corrigida', min },
    { dia: 'Quinta', tarefa: !q ? 'A mesma dúvida, com outra cara' : domina ? `${q.materia} um nível acima` : `${q.nome} de novo, com outra cara`, nota: q ? (domina ? 'você aguenta' : 'para ver se ficou') : '', min },
    { dia: 'Sexta', tarefa: 'Refazer o que errou na semana', min },
    { dia: 'Sábado', tarefa: `Questões no ritmo ${de} ${p}`, min },
    { dia: 'Domingo', tarefa: 'Folga', nota: 'é sério', min: 0 },
  ];
}
export const sairam = ['Decidir por onde começar', 'Rever o que você já domina', 'Refazer o cronograma'];

// Agentes. As duas citações abaixo são reais e foram conferidas no documento original em 28/12/2026.
export const agentes = [
  {
    id: 'materia', nome: 'Matéria', cor: 'var(--ciano)', rosto: ['pensa', 'sorriso'],
    pergunta: 'Sobe 10% e depois cai 2%. Por que não dá 8%?',
    resposta: 'Porque os 2% saem do preço que já subiu. R$ 1.000 vira R$ 1.100, e 2% de 1.100 são 22. Fica R$ 1.078, dois reais a menos do que na conta dos 8%',
    fonte: {
      tipo: 'Questão de prova', titulo: 'Enem 2022, caderno azul', timbre: 'Questão 167',
      trecho: ['Ela calculou que o valor a ser pago seria o ', 'preço promocional acrescido de 8%', '. Ao ser informada pela loja do valor a pagar, segundo sua opção, percebeu uma diferença entre seu cálculo e o valor que lhe foi apresentado.'],
      url: '#questoes/2022-167', abrir: 'Abrir a questão',
    },
  },
  {
    id: 'edital', nome: 'Edital', cor: 'var(--amarelo)', rosto: ['nervoso', 'reta'],
    pergunta: 'Fiz 7 linhas na redação do Enem. Zera?',
    resposta: 'Pode zerar. Até 7 linhas à mão contam como texto insuficiente, seja qual for o conteúdo, e linha copiada da proposta nem entra na conta',
    fonte: {
      tipo: 'Documento oficial', titulo: 'Itens 14.7.3 e 14.8', timbre: 'Edital Inep nº 64, de 21 de maio de 2026',
      trecho: ['14.7.3 Apresente ', 'até 7 (sete) linhas manuscritas, qualquer que seja o conteúdo', ', o que configurará “Texto insuficiente”'],
      url: 'https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396', abrir: 'Abrir o edital',
    },
  },
  {
    id: 'rotina', nome: 'Rotina', cor: 'var(--rosa)', rosto: ['pisca', 'riso'],
    pergunta: 'Só tenho 40 minutos hoje. O que eu faço?',
  },
];
// O agente de rotina responde com o que a própria pessoa marcou na página.
export function respostaDaRotina({ tema = '', escolha = '', certeza = '' } = {}) {
  if (!tema || !certeza) return {
    resposta: 'Ainda não dá para responder com fonte. Marque a questão 4 e eu digo por onde os 40 minutos começam',
    fonte: { tipo: 'O que você marcou', titulo: 'Nesta página', timbre: 'Questão 4, em branco', trecho: ['Sem a sua resposta, qualquer conselho aqui ', 'seria chute', ''], ir: 'questao', abrir: 'Marcar a questão 4' },
  };
  const q = questoes[tema], c = corrigir(tema, escolha, certeza), t = q.nome.toLowerCase();
  return {
    resposta: c.titulo === 'Domina'
      ? `Pula ${t}, que você já domina. Use 25 minutos em um assunto novo de ${q.materia} e 15 em questões misturadas`
      : `Fica em ${t}. São 15 minutos no ponto em que você travou e 25 em questões parecidas, da mais fácil para a mais difícil`,
    fonte: { tipo: 'O que você marcou', titulo: 'Nesta página', timbre: `Questão 4, ${t}`, trecho: ['Você marcou ', `“${escolha}”, ${certezas[certeza].toLowerCase()}`, `. Diagnóstico: ${c.titulo.toLowerCase()}`], ir: 'questao', abrir: 'Ver a questão' },
  };
}

export const temas = ['Amarelo', 'Rosa', 'Azul', 'Branco', 'Onda', 'Pulso', 'Brilho'];
export const temasAnimados = ['Onda', 'Pulso', 'Brilho'];
export const emojis = ['🔥', '🚀', '🧠', '⚡', '🎯', '🐒'];
export const beneficios = [
  ['Você entra antes', 'Acesso antecipado, enquanto os outros esperam'],
  ['Você paga menos', 'Desconto de fundador'],
  ['Você fala com quem faz', 'Contato direto com a equipe criadora'],
  ['Você chega com o 1ST', 'Selo na carteira que você compartilha, no perfil e no Ranking'],
  ['Você recebe primeiro', 'Novidades lançadas só para Founders e um ícone exclusivo nos apps'],
];
