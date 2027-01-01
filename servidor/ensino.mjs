import {janelaHoje} from './perfil.mjs';

export const aulas=[
  ['porcentagem','Matemática','Porcentagens sucessivas',
    'Transforme cada mudança em um fator. Um aumento de 20% multiplica por 1,20 e uma queda de 20% multiplica por 0,80. O segundo percentual incide sobre o valor já alterado.',
    'Uma camiseta de R$ 100 sobe 20% e depois cai 20%. Qual o preço final?', '96', '100 × 1,20 × 0,80 = 96. O desconto foi de R$ 24.'],
  ['velocidade','Física','Velocidade média',
    'Divida o deslocamento pelo intervalo de tempo total. Paradas entram no tempo. Em trajetos com velocidades diferentes, a média aritmética só funciona quando os intervalos são iguais.',
    'Um ciclista avança 30 km em 1 h, descansa meia hora e avança mais 10 km em meia hora. Qual a velocidade média em km/h?', '20', 'O deslocamento é 40 km em 2 h, incluindo o descanso.'],
  ['genetica','Biologia','Cruzamento monohíbrido',
    'Cada genitor Aa transmite A ou a com a mesma probabilidade. Se os dois são Aa, as combinações equiprováveis são AA, Aa, aA e aa. Com dominância completa, só aa expressa o fenótipo recessivo.',
    'Em Aa × Aa, qual a porcentagem esperada de descendentes aa?', '25', 'Uma entre quatro combinações é aa. Isso equivale a 25%.'],
  ['concentracao','Química','Concentração comum',
    'A concentração comum é a razão entre massa do soluto e volume da solução. Para obter g/L, converta mililitros para litros antes de dividir.',
    'Qual a concentração em g/L de 12 g de soluto em 300 mL de solução?', '40', '300 mL são 0,3 L. Dividindo 12 por 0,3 obtemos 40 g/L.'],
  ['escala','Geografia','Escala cartográfica',
    'Em uma escala 1:n, cada unidade do mapa corresponde a n unidades reais. Primeiro multiplique na mesma unidade. Depois converta o resultado.',
    'No mapa 1:50.000, quantos quilômetros representam 6 cm?', '3', '6 × 50.000 = 300.000 cm, ou 3 km.'],
  ['leitura','Português','Tese e argumento',
    'A tese apresenta a posição defendida. O argumento fornece uma razão para aceitá-la. Localize a conclusão e pergunte qual trecho oferece evidência para ela.',
    'Em “A biblioteca deve abrir à noite, pois muitos alunos trabalham de dia”, qual parte é a tese? Digite 1 para a primeira ou 2 para a segunda.', '1','A primeira parte defende a mudança de horário. A segunda explica por quê.']
].map(([id,materia,titulo,texto,exercicio,resposta,explicacao])=>({id,materia,titulo,texto,exercicio,resposta,explicacao}));

export function revisar(texto){
  const palavras=texto.trim().split(/\s+/).filter(Boolean).length;
  const paragrafos=texto.trim().split(/\n+/).filter(x=>x.trim());
  const sugestoes=[];
  if(paragrafos.length<3)sugestoes.push('Separe a tese, o desenvolvimento e a conclusão em parágrafos.');
  if(paragrafos.some(p=>p.split(/\s+/).length>120))sugestoes.push('Há um parágrafo com mais de 120 palavras. Verifique se ele reúne argumentos diferentes.');
  if(!/por exemplo|segundo |de acordo com|conforme |pesquisa|estudo /i.test(texto))sugestoes.push('Confira se cada argumento tem evidência ou exemplo específico.');
  if(!/portanto|assim|logo|desse modo|dessa forma/i.test(paragrafos.at(-1)||''))sugestoes.push('Na conclusão, explicite a ligação entre a tese e o resultado da argumentação.');
  sugestoes.push('Releia o texto procurando frases ambíguas e confira as fontes citadas.');
  return {palavras,paragrafos:paragrafos.length,sugestoes};
}
const provas={enem:'Enem',fuvest:'Fuvest',unicamp:'Unicamp',unesp:'Unesp','provao-paulista':'Provão Paulista'};
const foco={saude:'Biologia',exatas:'Física',tech:'Matemática',humanas:'História',biologicas:'Biologia'};
export function progresso(db,aluno,indice,agora=Date.now()){
  const {data,dia}=janelaHoje(agora);
  const perfil=JSON.parse(aluno.perfil);
  const linhas=db.prepare('SELECT * FROM respostas WHERE aluno=? ORDER BY instante DESC,rowid DESC').all(aluno.id);
  const concluidas=db.prepare('SELECT aula,dia FROM aulas WHERE aluno=?').all(aluno.id);
  const favoritas=db.prepare('SELECT questao FROM estudo WHERE aluno=? AND favorita=1').all(aluno.id).map(r=>r.questao);
  const porMateria=new Map(),porDia=new Map(),ultimas=new Map(),certas=new Set();
  let acertos=0;
  for(const r of linhas){
    const m=indice.get(r.questao)?.meta;
    if(!m)continue;
    if(!ultimas.has(r.questao))ultimas.set(r.questao,r);
    if(r.acerto)certas.add(r.questao);
    acertos+=r.acerto;
    for(const [grupo,k] of [[porMateria,m.materia||'Geral'],[porDia,r.dia]]){
      const v=grupo.get(k)||{nome:k,total:0,acertos:0};
      v.total++;v.acertos+=r.acerto;grupo.set(k,v);
    }
  }
  const dias=new Set([...porDia.keys(),...concluidas.map(a=>a.dia)]);
  let ofensiva=0;
  const diaAnterior=n=>new Date(Date.parse(data)-n*86400000).toISOString().slice(0,10);
  for(let i=dias.has(data)?0:1;dias.has(diaAnterior(i));i++)ofensiva++;
  const erros=[...ultimas.values()].filter(r=>!r.acerto).map(r=>r.questao);
  const materias=[...porMateria.values()].sort((a,b)=>a.acertos/a.total-b.acertos/b.total);
  const xp=certas.size*10+concluidas.length*20;
  const conquistas=[];
  if(certas.size)conquistas.push('Primeiro acerto');
  if(certas.size>=10)conquistas.push('Dez questões dominadas');
  if(ofensiva>=3)conquistas.push('Três dias seguidos');
  if(concluidas.length)conquistas.push('Primeira aula');
  const minutos=perfil?.disponibilidade?.[dia]??20;
  const alvo=Math.min(30,Math.ceil(minutos/3));
  const feitas=porDia.get(data)?.total||0;
  const materia=indice.get(erros[0])?.meta.materia||materias[0]?.nome||foco[perfil?.trilha];
  const prova=provas[perfil?.provas[0]];
  const candidatos=[...indice.values()].filter(q=>q.meta.tipo==='Objetivas'&&!ultimas.has(q.meta.id));
  const prioridade=q=>(q.meta.materia===materia?2:0)+(q.meta.prova===prova?1:0);
  candidatos.sort((a,b)=>prioridade(b)-prioridade(a));
  const plano=[...erros.slice(0,Math.ceil(alvo/2)),...candidatos.map(q=>q.meta.id)].slice(0,Math.max(0,alvo-feitas));
  const descrever=id=>{
    const m=indice.get(id)?.meta;
    return m?{id,tipo:m.tipo,pos:indice.get(id).pos,titulo:[m.prova,m.ano,'Q'+m.numero,m.materia].filter(Boolean).join(' · ')}:null;
  };
  return {xp,ofensiva,conquistas,nivel:1+Math.floor(xp/100),certas:certas.size,acertos,total:linhas.length,
    materias,evolucao:[...porDia.values()].slice(0,14).reverse(),concluidas:concluidas.map(r=>r.aula),
    data,minutos,alvo,feitas,materia,plano:plano.map(descrever),erros:erros.map(descrever),
    favoritas:favoritas.map(descrever).filter(Boolean),
    historico:linhas.slice(0,100).map(r=>({...descrever(r.questao),dia:r.dia,acerto:r.acerto,escolha:r.escolha}))};
}
