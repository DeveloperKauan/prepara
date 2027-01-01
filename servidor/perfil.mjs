// Contrato canônico para Perfil/Onboarding do Stitch. Não recebe foto, e-mail,
// token, identificador de conta, nota estimada ou metas inferidas do cliente.
const enumera = {
  trilha: ['saude','exatas','tech','humanas','biologicas'],
  serie: ['em1','em2','em3','cursinho','outro'],
  idioma: ['ingles','espanhol'],
  turno: ['manha','tarde','noite'],
  tomMico: ['socratico','direto','acolhedor','banca'],
  prioridade: ['alavanca','peso_curso','equilibrado'],
};
const PROVAS = ['enem','fuvest','unicamp','unesp','provao-paulista','ita','outra'];
const DIFICULDADES = ['eletrodinamica','geometria','quimica-organica','genetica','historia-brasil'];
const INTERESSES = ['saude-publica','tecnologia-ia','meio-ambiente','cinema-literatura','filosofia-contemporanea'];
const DIAS = ['seg','ter','qua','qui','sex','sab','dom'];
const ALERTAS = ['editais','simulados','revisoes'];
const falhar = () => { throw new TypeError('perfil_invalido'); };
const objeto = v => v && Object.getPrototypeOf(v) === Object.prototype;
const apenas = (v,ks) => objeto(v) && Object.keys(v).every(k=>ks.includes(k));
const inteiro = (v,max) => Number.isSafeInteger(v) && v>=0 && v<=max;
function texto(v,max) {
  if (v == null || v === '') return null;
  if (typeof v !== 'string' || v.length>max || /[\p{Cc}\p{Cf}<>]/u.test(v)) falhar();
  return v.trim() || null;
}
function escolha(v,opcoes) {
  if (v == null) return null;
  if (!opcoes.includes(v)) falhar();
  return v;
}
function selecoes(v,opcoes) {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length>opcoes.length || v.some(x=>!opcoes.includes(x)) ||
      new Set(v).size!==v.length) falhar();
  return opcoes.filter(x=>v.includes(x));
}
export function normalizarPerfil(v) {
  if (v === null) return null; // remoção da preferência, não da conta
  const campos=['nome','curso','universidade','trilha','serie','idioma','turno','tomMico','prioridade',
    'provas','dificuldades','interesses','minutosSemana','disponibilidade','alertas','onboardingConcluido'];
  if (!apenas(v,campos)) falhar();
  if (v.onboardingConcluido!==undefined && typeof v.onboardingConcluido!=='boolean') falhar();
  const alertas=v.alertas===undefined ? {} : v.alertas;
  if (!apenas(alertas,ALERTAS) || Object.values(alertas).some(x=>typeof x!=='boolean')) falhar();
  let disponibilidade=null;
  if (v.disponibilidade!=null) {
    if (!apenas(v.disponibilidade,DIAS) || Object.keys(v.disponibilidade).length!==DIAS.length ||
        !DIAS.every(d=>inteiro(v.disponibilidade[d],1440))) falhar();
    disponibilidade=Object.fromEntries(DIAS.map(d=>[d,v.disponibilidade[d]]));
  }
  let minutosSemana=v.minutosSemana??null;
  if (minutosSemana!==null && !inteiro(minutosSemana,10080)) falhar();
  if (disponibilidade) {
    const soma=Object.values(disponibilidade).reduce((a,b)=>a+b,0);
    if (minutosSemana!==null && minutosSemana!==soma) falhar();
    minutosSemana=soma;
  }
  return {
    nome:texto(v.nome,60),curso:texto(v.curso,100),universidade:texto(v.universidade,100),
    ...Object.fromEntries(Object.entries(enumera).map(([k,opcoes])=>[k,escolha(v[k],opcoes)])),
    provas:selecoes(v.provas,PROVAS),dificuldades:selecoes(v.dificuldades,DIFICULDADES),
    interesses:selecoes(v.interesses,INTERESSES),minutosSemana,disponibilidade,
    alertas:Object.fromEntries(ALERTAS.map(k=>[k,alertas[k]??false])),
    onboardingConcluido:v.onboardingConcluido??false,
  };
}

// O calendário do primeiro corte é explicitamente brasileiro. A janela UTC
// é calculada via Intl (não depende do timezone do processo nem do cliente).
const ZONA='America/Sao_Paulo';
const calendario=new Intl.DateTimeFormat('en-CA',{timeZone:ZONA,year:'numeric',month:'2-digit',day:'2-digit'});
const dataLocal=ms=>{
  const partes=Object.fromEntries(calendario.formatToParts(ms).map(({type,value})=>[type,value]));
  return partes.year+'-'+partes.month+'-'+partes.day;
};
export function janelaHoje(ms) {
  if (!Number.isSafeInteger(ms) || ms<0 || ms>8640000000000000-172800000) throw new TypeError('relogio_invalido');
  const data=dataLocal(ms);
  // Busca binária pelo primeiro instante pertencente a cada dia local.
  const limite=alvo=>{
    let a=ms-172800000,b=ms+172800000;
    while(a<b) {
      const m=a+Math.floor((b-a)/2);
      if(dataLocal(m)<alvo) a=m+1; else b=m;
    }
    return a;
  };
  const diaUtc=new Date(data+'T00:00:00Z');
  const dia=DIAS[(diaUtc.getUTCDay()+6)%7];
  diaUtc.setUTCDate(diaUtc.getUTCDate()+1);
  return {data,dia,fuso:ZONA,inicio:limite(data),fim:limite(diaUtc.toISOString().slice(0,10))};
}
export function montarHoje(snapshot,j,atividade) {
  const p=snapshot.perfil;
  return {
    data:j.data,dia:j.dia,fuso:j.fuso,perfilVersao:snapshot.versao,
    nome:p?.nome??null,trilha:p?.trilha??null,curso:p?.curso??null,
    universidade:p?.universidade??null,provas:p?.provas??[],
    plano:{minutosHoje:p?.disponibilidade?.[j.dia]??null,minutosSemana:p?.minutosSemana??null},
    atividade,
    proximaAcao:!p?.onboardingConcluido?'onboarding':atividade.respondidas?'continuar_treino':'iniciar_treino',
  };
}
