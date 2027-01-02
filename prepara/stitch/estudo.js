import {montarBanco} from '../banco.js';

const $=s=>document.querySelector(s);
const main=$('main');
let rascunho=null;
window.addEventListener('beforeunload',e=>{
  if(rascunho){e.preventDefault();e.returnValue=true;}
});
const escapar=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const botao=(nome,rota,estilo='primary')=>`<a class="btn ${estilo}" href="#${rota}">${nome}</a>`;
const painel=(titulo,html)=>`<section class="panel pilha"><h2>${titulo}</h2>${html}</section>`;
const campo=(nome,label,valor='',tipo='text',extra='')=>`<label>${label}<input name="${nome}" value="${escapar(valor)}" type="${tipo}" ${extra}></label>`;
const opcoes=(nome,label,valores,atual)=>`<label>${label}<select name="${nome}">${Object.entries(valores).map(([k,v])=>`<option value="${k}" ${k===atual?'selected':''}>${v}</option>`).join('')}</select></label>`;
const mensagens={
  credenciais_invalidas:'Confira seu usuário e a senha ou código de recuperação.',
  usuario_invalido:'Use de 3 a 32 letras sem acento, números, pontos, hífens ou sublinhados.',
  usuario_indisponivel:'Escolha outro usuário.',senha_invalida:'Use uma senha de 12 a 128 caracteres.',
  perfil_atualizado:'Perfil atualizado em outra aba. Recarregue antes de editar.',
  versao_desatualizada:'Outra versão foi salva. Copie seu texto antes de recarregar.',
  sessao_alterada:'A conta mudou em outra aba. Recarregue a página.',
  sessao_necessaria:'Entre novamente para continuar.',convite_invalido:'Confira o código do grupo.',
  tente_mais_tarde:'Muitas solicitações. Aguarde um minuto.',dados_invalidos:'Confira os dados preenchidos.'
};
let sessao,desmontar,geracao=0,temporizador;
function erro(e){
  $('#alerta').hidden=false;
  $('#alerta').textContent=mensagens[e.message]||'Não foi possível concluir. Confira sua conexão e tente novamente.';
  clearTimeout(temporizador);
  temporizador=setTimeout(()=>$('#alerta').hidden=true,6500);
}
async function api(rota,dados){
  const perfil=rota==='perfil';
  const r=await fetch('/v1/'+(perfil?'':'app/')+rota,{
    credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000),
    headers:{'Content-Type':'application/json',...(sessao?.usuario&&rota!=='sessao'?{'X-Prepara-Usuario':sessao.usuario}:{})},
    ...(dados?{method:perfil?'PUT':'POST',body:JSON.stringify(dados)}:{})
  });
  const v=await r.json();
  if(!r.ok)throw Error(v.erro);
  return v;
}
function enviar(form,acao){
  form.onsubmit=async e=>{
    e.preventDefault();
    if(form.inert)return;
    const dados=Object.fromEntries(new FormData(form));
    form.inert=true;
    form.setAttribute('aria-busy','true');
    e.submitter?.classList.add('enviando');
    try {await acao(dados);}catch(e){erro(e);}finally{
      form.inert=false;
      form.removeAttribute('aria-busy');
      e.submitter?.classList.remove('enviando');
    }
  };
}
function abrir(rota){
  if(location.hash==='#'+rota)render();
  else location.hash=rota;
}
const telas={hoje:'Hoje',questoes:'Questões',aulas:'Aulas',redacao:'Redação',progresso:'Progresso',comunidade:'Comunidade',chatbot:'Chatbot'};
const nav=$('nav');
function bordasMenu(){
  const limite=nav.scrollWidth-nav.clientWidth;
  nav.classList.toggle('com-rolagem',limite>1);
  nav.classList.toggle('antes',nav.scrollLeft>1);
  nav.classList.toggle('depois',nav.scrollLeft<limite-1);
}
nav.addEventListener('scroll',bordasMenu,{passive:true});
if('ResizeObserver' in window)new ResizeObserver(bordasMenu).observe(nav);
function cabecalho(rota){
  const links=sessao.usuario?telas:{questoes:'Questões'};
  nav.innerHTML=Object.entries(links).map(([k,v])=>`<a href="#${k}" ${rota===k?'aria-current="page"':''}>${v}</a>`).join('');
  $('#usuario').innerHTML=sessao.usuario?`<a href="#perfil">${escapar(sessao.usuario)}</a><button class="btn small" id="sair">Sair</button>`:botao('Entrar','entrar');
  const ativo=nav.querySelector('[aria-current]');
  if(ativo && nav.scrollWidth>nav.clientWidth)nav.scrollLeft=ativo.offsetLeft-(nav.clientWidth-ativo.offsetWidth)/2;
  bordasMenu();
  if($('#sair'))$('#sair').onclick=async()=>{
    if(rascunho && !confirm('Sair e descartar alterações não salvas?'))return;
    try {
      await api('sair',{});
      rascunho=null;
      history.replaceState(null,'','#entrar');
      await render();
    }catch(e){erro(e);}
  };
}
const agentes=[
  {nome:'Mico',area:'Tutor',img:'arte-05.svg'},
  {nome:'Cogui',area:'Acadêmico',img:'arte-93ae062634d9.svg'},
  {nome:'Quivo',area:'Vestibulares',img:'arte-de82a8adbcd5.svg'},
  {nome:'Nuno',area:'Orientação e comunidade',img:'arte-97b380b10baf.svg'}
];
function chat(){
  main.innerHTML=`<div class="chat-layout">
    <aside class="panel pilha"><h2>Seus agentes</h2><p class="fine">Mico está disponível. Os outros agentes estão em desenvolvimento.</p>
      ${agentes.map((a,i)=>`<div class="agent-card ${i?'':'ativo'}"><img src="${a.img}" alt=""><div><strong>${a.nome}</strong><small>${a.area} · ${i?'Em desenvolvimento':'Disponível'}</small></div></div>`).join('')}
    </aside>
    <section class="panel pilha chat-painel"><div class="between"><div class="agent-card"><img src="arte-05.svg" alt=""><div><h1>Mico · Tutor</h1><small>Guia de estudo</small></div></div></div>
      <div class="chat-mensagens" role="log" aria-live="polite"><p class="chat-resposta">Olá! Posso ajudar com conteúdos do acervo e sugestões de revisão. O que você está estudando?</p></div>
      <form class="pilha"><label>Qual é sua dúvida?<textarea name="pergunta" rows="3" maxlength="900" required placeholder="Ex.: Como revisar equações?"></textarea></label>
      ${sessao.ia?'<label><input type="checkbox" name="ia"> Autorizar envio da pergunta e contexto ao tutor externo</label>':''}
      <button class="btn primary">Enviar pergunta</button><small>O histórico desta conversa fica apenas nesta tela.</small></form>
    </section></div>`;
  const log=$('.chat-mensagens'),form=$('main form');
  const msg=(texto,classe)=>{const p=document.createElement('p');p.className=classe;p.textContent=texto;log.append(p);log.scrollTop=log.scrollHeight;return p;};
  enviar(form,async d=>{
    msg(d.pergunta,'chat-pergunta');form.reset();
    const resp=msg('Consultando…','chat-resposta pensando');
    try{const r=await api('mico',{pergunta:d.pergunta,usarIA:!!d.ia});resp.textContent=(r.ia?'Tutor externo · ':'Guia local · ')+r.resposta;}
    catch(e){resp.textContent='Não foi possível responder. Tente novamente.';throw e;}
    finally{resp.classList.remove('pensando');log.scrollTop=log.scrollHeight;}
  });
}
function cancelamento(){
  main.innerHTML=`<div class="estreito pilha"><h1>Assinatura e cancelamento</h1>
    ${painel('Nenhuma assinatura ativa','<p>O Prepara ainda não realiza cobranças nesta plataforma. Não há pagamento ou renovação para cancelar.</p>'+botao('Voltar ao perfil','perfil','outline'))}</div>`;
}
function acesso(rota){
  const criar=rota==='cadastrar',recuperar=rota==='recuperar';
  const titulo=criar?'Criar conta':recuperar?'Recuperar conta':'Entrar';
  main.innerHTML=`<div class="auth-layout">
    <div class="pilha"><div><h1>${titulo}</h1><p class="auth-sub">Da primeira dúvida ao primeiro semestre.</p></div>
    <form class="panel pilha">
      ${campo('usuario','Usuário','','text','autocomplete="username" minlength="3" maxlength="32" required')}
      ${criar?'<small>Use um apelido. Ele será visível nos grupos de estudo.</small>':''}
      ${recuperar?campo('codigo','Código de recuperação','','text','required autocomplete="off"'):''}
      ${campo('senha',recuperar?'Nova senha':'Senha','','password',`autocomplete="${criar||recuperar?'new-password':'current-password'}" required minlength="12" maxlength="128"`)}
      <div class="between"><small>Use pelo menos 12 caracteres.</small><button type="button" class="btn small" id="mostrar-senha" aria-pressed="false">Mostrar senha</button></div><button class="btn primary">${titulo}</button>
      <div class="between">${criar||recuperar?botao('Já tenho conta','entrar','plain'):botao('Criar conta','cadastrar','outline')}${recuperar?'':botao('Esqueci a senha','recuperar','plain')}</div>
    </form></div>
    <aside class="auth-companion pilha"><span class="etiqueta">PREPARA</span><h2>Seu estudo, com direção.</h2><p>Organize sua rotina, pratique questões e revise seus erros.</p>
    <div class="auth-agentes">${agentes.map(a=>`<div><img src="${a.img}" alt=""><strong>${a.nome}</strong><small>${a.area}</small></div>`).join('')}</div>
    <small>Mico é o guia disponível no app. Os demais representam as direções de desenvolvimento da tutoria.</small></aside></div>`;
  $('#mostrar-senha').onclick=e=>{
    const campo=$('input[name=senha]'),mostrar=campo.type==='password';campo.type=mostrar?'text':'password';
    e.currentTarget.setAttribute('aria-pressed',mostrar);e.currentTarget.textContent=mostrar?'Ocultar senha':'Mostrar senha';
  };
  enviar($('main form'),async d=>{
    const r=await api(criar?'cadastrar':recuperar?'recuperar':'entrar',d);
    if(r.codigo){
      main.innerHTML=`<section class="panel pilha estreito"><h1>Guarde seu código</h1>
        <p>Salve em um lugar seguro. Este código só aparece agora e permite redefinir sua senha uma vez.</p>
        <code class="bloco">${escapar(r.codigo)}</code>${botao('Já guardei',criar?'onboarding':'hoje')}</section>`;
    }else abrir('hoje');
  });
}
const dias={seg:'Seg',ter:'Ter',qua:'Qua',qui:'Qui',sex:'Sex',sab:'Sáb',dom:'Dom'};
function perfil(snapshot,inicio){
  const p=snapshot.perfil||{};
  main.innerHTML=`<form class="pilha"><h1>${inicio?'Seu plano de estudos':'Meu perfil'}</h1><div class="grade">
    ${painel('Seu objetivo',campo('nome','Nome',p.nome||sessao.usuario,'text','required maxlength="60"')+
      campo('curso','Curso',p.curso,'text','maxlength="100"')+campo('universidade','Universidade',p.universidade,'text','maxlength="100"')+
      opcoes('prova','Prova principal',{enem:'Enem',fuvest:'Fuvest',unicamp:'Unicamp',unesp:'Unesp','provao-paulista':'Provão Paulista',outra:'Outra'},p.provas?.[0])+
      opcoes('trilha','Área',{saude:'Saúde',exatas:'Exatas',tech:'Tecnologia',humanas:'Humanas',biologicas:'Biológicas'},p.trilha))}
    ${painel('Rotina semanal',`<p>Minutos disponíveis por dia. Use zero nos dias de descanso.</p><div class="dias">${Object.entries(dias).map(([k,v])=>campo(k,v,p.disponibilidade?.[k]??(k==='dom'?0:30),'number','min="0" max="1440" required')).join('')}</div>
      <p class="fine">O plano sugere até 30 questões por dia e prioriza o que você precisa revisar.</p>
      <button class="btn primary">Salvar plano</button>`)}
  </div></form>${inicio?'':'<a class="btn outline" href="#cancelamento">Assinatura e cancelamento</a>'}`;
  enviar($('main form'),async d=>{
    const disponibilidade=Object.fromEntries(Object.keys(dias).map(k=>[k,Number(d[k])]));
    await api('perfil',{versao:snapshot.versao,perfil:{...p,nome:d.nome,curso:d.curso,universidade:d.universidade,
      trilha:d.trilha,provas:[d.prova],disponibilidade,minutosSemana:null,onboardingConcluido:true}});
    abrir('hoje');
  });
}
const destino=q=>'questoes/'+encodeURIComponent(q.tipo)+'/'+q.pos;
function lista(itens,vazio){
  return itens.length?itens.map(q=>`<a class="linha" href="#${destino(q)}">
    <span>${escapar(q.titulo)}</span><span>${q.dia?escapar(q.dia)+' · '+escapar(q.escolha)+(q.acerto?' · Acerto':' · Rever'):'Resolver'} →</span></a>`).join(''):`<p class="fine">${vazio}</p>`;
}
const micoBotao='<button class="btn outline" id="chamar">Perguntar ao Mico</button>';
function chamar(contexto={}){
  const dialog=$('#mico'),form=$('#pergunta'),saida=form.querySelector('[role=status]');
  form.reset();
  $('#externo').hidden=!sessao.ia;
  saida.textContent='O guia local usa o acervo e seu plano.'+(contexto.redacao?' A revisão local verifica a estrutura, sem atribuir nota.':'');
  dialog.showModal();
  enviar(form,async d=>{
    saida.textContent='Consultando…';
    saida.classList.add('pensando');
    try {
      const r=await api('mico',{...contexto,pergunta:d.pergunta,usarIA:!!d.ia});
      saida.textContent=(r.ia?'IA · ':'Guia local · ')+r.resposta;
    }catch{saida.textContent='Serviço indisponível. Tente novamente.';}
    finally{saida.classList.remove('pensando');}
  });
}
$('#fechar').onclick=()=>$('#mico').close();
function anel(valor,total,conteudo,classe){
  const porcentagem=total?Math.min(100,Math.round(100*valor/total)):0;
  return `<div ${classe==='meta-diaria'?'aria-hidden="true"':''} class="anel ${classe}" style="--concluido:${porcentagem}%">${conteudo}</div>`;
}
function hoje(p,r){
  const nome=escapar(p.perfil?.nome||sessao.usuario);
  const meta=[p.perfil?.curso,p.perfil?.universidade].filter(Boolean).map(escapar).join(' · ');
  main.innerHTML=`<div class="pilha">
    <div class="painel"><div class="pilha"><h1>Olá, ${nome}!</h1>${meta?`<p>${meta}</p>`:''}
      <p>${r.minutos? r.minutos+' minutos planejados · '+r.feitas+' de '+r.alvo+' questões':'Hoje é dia de descanso.'}</p>
      <div class="row">${p.perfil?.onboardingConcluido?botao('Praticar',r.plano.length?destino(r.plano[0]):'questoes'):botao('Montar meu plano','onboarding')}</div>
    </div>${r.alvo?anel(r.feitas,r.alvo,'<img src="arte-05.svg" alt="">','meta-diaria'):'<img src="arte-05.svg" alt="Mico">'}</div>
    <div class="grade">${painel('Plano de hoje',lista(r.plano,'Nenhuma questão pendente para hoje.'))}
      <div class="pilha">${painel('Seu ritmo',`<div class="row"><span class="etiqueta">${r.xp} XP</span><span class="etiqueta">${r.ofensiva} ${r.ofensiva===1?'dia de estudo':'dias seguidos'}</span></div>
        <p>${r.erros.length} ${r.erros.length===1?'questão':'questões'} para rever.</p>${botao('Ver progresso','progresso','outline')}`)}
        ${painel('Mico',`<p>${r.materia?'Prioridade de estudo · '+escapar(r.materia):'Resolva uma questão para receber recomendações.'}</p>${micoBotao}`)}</div>
    </div></div>`;
  $('#chamar').onclick=()=>chamar();
}
function grafico(grupo){
  return grupo.map((t,i)=>`<div class="medida" style="--ordem:${Math.min(7,i)}"><div class="between"><span>${escapar(t.nome)}</span><b>${t.acertos}/${t.total} · ${Math.round(100*t.acertos/t.total)}%</b></div>
    <progress aria-label="${escapar(t.nome)}" max="${t.total}" value="${t.acertos}"></progress></div>`).join('')||'<p>Sem respostas ainda.</p>';
}
function atividade(dias){
  if(!dias.length)return '<p>Seus resultados por dia aparecerão aqui depois da primeira resposta.</p>'+botao('Resolver questões','questoes','outline');
  const maximo=Math.max(...dias.map(t=>t.total),1);
  return `<div class="atividade">
    <div class="legenda-atividade"><span>Acertos</span><span>Erros</span></div>
    <div class="colunas">${dias.map((t,i)=>{
      const dia=escapar(t.nome.slice(5).split('-').reverse().join('/'));
      return `<button type="button" data-dia="${i}" aria-label="${dia}, ${t.acertos} de ${t.total} ${t.total===1?'correta':'corretas'}"
        style="--volume:${100*t.total/maximo}%;--corretas:${100*t.acertos/t.total}%;--ordem:${i}">
        <span class="volume"></span><small>${dia}</small></button>`;
    }).join('')}</div>
    <p role="status" id="dia-ativo"></p>
  </div>`;
}
function progresso(r){
  main.innerHTML=`<div class="pilha"><h1>Progresso</h1>
    <div class="grade destaques">${painel('Acertos',`<div class="between"><strong class="numero">${r.acertos} / ${r.total}</strong>${r.total?anel(r.acertos,r.total,Math.round(100*r.acertos/r.total)+'%','acertos'):''}</div><p>Inclui novas tentativas.</p>`)}
    ${painel('Nível '+r.nivel,`<span class="numero">${r.xp} XP</span><progress aria-label="Próximo nível" max="100" value="${r.xp%100}"></progress><p>10 XP por questão acertada e 20 por aula, uma vez cada.</p>`)}
    ${painel(r.ofensiva+(r.ofensiva===1?' dia de estudo':' dias seguidos'),r.conquistas.map(c=>`<span class="etiqueta">${c}</span>`).join('')||'Complete uma aula ou acerte sua primeira questão.')}</div>
    <div class="grade">${painel('Por matéria',grafico(r.materias))}${painel('Questões por dia',atividade(r.evolucao))}</div>
    <div class="grade">${painel('Caderno de erros',lista(r.erros,'Nenhum erro pendente.'))}${painel('Favoritas',lista(r.favoritas,'Marque uma questão para guardá-la aqui.'))}</div>
    ${painel('Últimas 100 respostas',lista(r.historico,'Você ainda não respondeu.'))}</div>`;
  const colunas=[...main.querySelectorAll('[data-dia]')];
  if(colunas.length){
    const exibir=botao=>{
      const t=r.evolucao[Number(botao.dataset.dia)];
      colunas.forEach(b=>b.setAttribute('aria-pressed',String(b===botao)));
      $('#dia-ativo').textContent=t.nome.split('-').reverse().join('/')+' · '+t.acertos+' de '+t.total+(t.total===1?' correta (':' corretas (')+Math.round(t.acertos/t.total*100)+'%)';
    };
    for(const col of colunas)col.onclick=()=>exibir(col);
    const ultima=colunas.at(-1);
    exibir(ultima);
    ultima.parentElement.scrollLeft=ultima.parentElement.scrollWidth;
  }
}
function banco(r,tipo,pos){
  main.innerHTML='<div id="acervo"></div>';
  const opcoes=(card,m)=>{
    const row=document.createElement('div');
    row.className='row';
    let ativo=r?.favoritas.some(q=>q.id===m.id);
    if(!r)row.innerHTML=botao('Entrar para salvar respostas','entrar','outline');
    else{
      row.innerHTML='<button class="btn outline favorito"></button>'+micoBotao;
      const favorito=row.firstElementChild;
      function atualizar(){
        favorito.textContent=ativo?'★ Favorita':'☆ Favoritar';
        favorito.setAttribute('aria-pressed',String(ativo));
      }
      atualizar();
      favorito.onclick=async()=>{
        favorito.disabled=true;
        try {
          ativo=(await api('favorito',{id:m.id,ativo:!ativo})).ativo;
          r.favoritas=r.favoritas.filter(q=>q.id!==m.id);
          if(ativo)r.favoritas.push({id:m.id});
          atualizar();
        }catch(e){erro(e);}finally{favorito.disabled=false;}
      };
      row.lastElementChild.onclick=()=>chamar({id:m.id});
    }
    card.append(row);
  };
  desmontar=montarBanco($('#acervo'),'',{tipo,pos:Number(pos),opcoes,
    responder:r?(id,escolha,operacao)=>api('responder',{id,escolha,operacao}):null});
  main.append($('#provas').content.cloneNode(true));
  $('.bq-titulo a').href='../index.html#questoes/fontes';
}
function aulas(catalogo,r,id){
  const a=catalogo.find(x=>x.id===id);
  if(!a){
    main.innerHTML=`<div class="pilha"><h1>Aulas</h1><div class="grade">${catalogo.map(x=>painel(escapar(x.titulo),
      `<p>${escapar(x.materia)}</p>${botao(r.concluidas.includes(x.id)?'Revisar · concluída':'Estudar', 'aulas/'+x.id)}`)).join('')}</div></div>`;
    return;
  }
  main.innerHTML=`<div class="pilha">${botao('← Todas as aulas','aulas','plain')}<h1>${escapar(a.titulo)}</h1>
    <div class="grade">${painel(a.materia,'<p>'+escapar(a.texto)+'</p>')}
    <form class="panel pilha"><h2>Pratique</h2><p>${escapar(a.exercicio)}</p>
      ${campo('resposta','Resposta numérica','','text','required maxlength="60" inputmode="numeric"')}
      <button class="btn primary">Conferir</button><p role="status"></p></form></div></div>`;
  enviar($('main form'),async d=>{
    const saida=$('main form [role=status]');
    const v=await api('aula',{id,resposta:d.resposta});
    saida.className=v.acerto?'resultado-aula acerto':'resultado-aula revisar';
    saida.textContent=(v.acerto?'Aula concluída! ':'Tente novamente. ')+v.explicacao;
  });
}
function redacao(historico,atual){
  let id=atual?.id,versao=atual?.versao;
  main.innerHTML=`<div class="pilha"><h1>Redação</h1><div class="grade">
    <form class="panel pilha">
      ${campo('tema','Tema',atual?.tema,'text','required maxlength="180"')}
      <label>Texto<textarea name="texto" required rows="14" maxlength="12000" placeholder="Desenvolva sua tese…">${escapar(atual?.texto)}</textarea></label>
      <div class="medida escrita"><span class="fine" id="contador"></span>
        <progress max="12000" value="0" aria-label="Caracteres usados"></progress></div>
      <button class="btn primary">Salvar e revisar</button><p role="status"></p>
    </form><div class="pilha">${painel('Revisão estrutural','<p class="fine">Orientação automática, sem nota.</p><div id="retorno" class="pilha"></div>'+micoBotao)}
    ${painel('Minhas redações',botao('Novo texto','redacao','outline')+'<div id="textos"></div>')}</div></div></div>`;
  const form=$('main form'),area=form.elements.texto;
  const contar=()=>{
    const palavras=area.value.match(/\S+/g)?.length||0;
    $('#contador').textContent=palavras+(palavras===1?' palavra · ':' palavras · ')+area.value.length+' / 12000 caracteres';
    $('.escrita progress').value=area.value.length;
  };
  form.oninput=()=>{
    rascunho=location.hash;contar();
    form.querySelector('[role=status]').textContent='Alterações ainda não salvas.';
  };
  contar();
  const mostrar=r=>$('#retorno').innerHTML=`<b>${r.palavras} palavras · ${r.paragrafos} parágrafos</b>`+r.sugestoes.map(s=>'<p>'+escapar(s)+'</p>').join('');
  const indice=()=>$('#textos').innerHTML=historico.map(h=>`<a class="linha" href="#redacao/${h.id}">${escapar(h.tema)} <small>v${h.versao}</small></a>`).join('');
  indice();
  const versoes=atual?.versoes||[];
  const arquivo=document.createElement('div');
  $('#textos').after(arquivo);
  function anteriores(){
    if(!versoes.length)return;
    arquivo.innerHTML='<h3>Versões anteriores</h3>'+versoes.map(v=>
      `<button class="btn plain" type="button" data-versao="${v.versao}">Ler v${v.versao} · ${new Date(v.instante).toLocaleString('pt-BR')}</button>`
    ).join('')+'<p class="bloco"></p>';
    arquivo.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
      try{
        const v=await api('redacao',{id,versao:Number(b.dataset.versao)});
        arquivo.querySelector('p').textContent=v.tema+'\n\n'+v.texto;
      }catch(e){erro(e);}
    });
  }
  anteriores();
  if(atual)mostrar(atual.revisao);
  $('#chamar').onclick=()=>chamar({redacao:area.value});
  enviar(form,async d=>{
    const v=await api('salvar-redacao',{...d,id,versao});
    if(!form.isConnected)return;
    if(id)versoes.unshift({versao,instante:historico.find(h=>h.id===id)?.instante||Date.now()});
    id=v.id;versao=v.versao;
    anteriores();
    rascunho=null;
    history.replaceState(null,'','#redacao/'+id);
    historico=[{id,versao,tema:d.tema,instante:Date.now()},...historico.filter(t=>t.id!==id)];
    indice();mostrar(v.revisao);
    $('main [role=status]').textContent='Versão '+versao+' salva.';
  });
}
function grupos(itens){
  main.innerHTML=`<div class="pilha"><h1>Comunidade</h1>
    <p>Seu usuário e seu XP aparecem apenas nos grupos de que você participa.</p>
    <div class="grade">${painel('Meus grupos',itens.map(g=>`<a class="linha" href="#comunidade/${g.id}">${escapar(g.nome)} →</a>`).join('')||'Crie um grupo ou entre por convite.')}
      <form class="panel pilha" id="criar">${campo('nome','Nome do grupo','','text','required maxlength="60"')}<button class="btn primary">Criar grupo</button></form>
      <form class="panel pilha" id="participar">${campo('convite','Código de convite','','text','required maxlength="32"')}<button class="btn primary">Participar</button></form>
    </div></div>`;
  enviar($('#criar'),async d=>abrir('comunidade/'+(await api('criar-grupo',d)).id));
  enviar($('#participar'),async d=>abrir('comunidade/'+(await api('participar',d)).id));
}
function mural(grupo,r){
  const escrever=pai=>`<form class="pilha" data-pai="${pai}"><label>${pai?'Comentário':'Publicação'}<textarea rows="2" maxlength="1500" name="texto" required></textarea></label>
    <button class="btn outline">${pai?'Comentar':'Publicar'}</button></form>`;
  const mensagem=m=>`<div class="between"><strong>@${escapar(m.usuario)}</strong>
    ${r.convite||m.usuario===sessao.usuario?`<button class="btn small" data-remover="${m.id}">Excluir</button>`:''}</div>
    <p class="bloco">${escapar(m.texto)}</p>`;
  main.innerHTML=`<div class="pilha"><div class="between"><h1>${escapar(r.nome)}</h1>${botao('Meus grupos','comunidade','outline')}</div>
    <div class="grade"><div class="pilha">${painel('Mural',escrever(''))}
      ${r.mensagens.filter(m=>!m.pai).map(m=>`<article class="panel pilha">${mensagem(m)}
        <div class="respostas">${r.mensagens.filter(c=>c.pai===m.id).reverse().map(mensagem).join('')}</div>
        ${escrever(m.id)}</article>`).join('')}</div>
      <div class="pilha">${painel('Ranking do grupo',r.ranking.map((m,i)=>`<div class="linha">${i+1}. ${escapar(m.usuario)}<b>${m.xp} XP</b></div>`).join(''))}
      ${r.convite?painel('Convide colegas','<code class="bloco">'+escapar(r.convite)+'</code>'):'<button class="btn outline" id="deixar">Sair do grupo</button>'}
      </div></div></div>`;
  main.querySelectorAll('form').forEach(form=>enviar(form,async d=>{
    const atualizado=await api('publicar',{grupo,pai:form.dataset.pai,...d});
    if(form.isConnected)mural(grupo,atualizado);
  }));
  main.querySelectorAll('[data-remover]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Excluir esta mensagem e seus comentários?'))return;
    try {const v=await api('remover',{grupo,id:b.dataset.remover});if(b.isConnected)mural(grupo,v);}catch(e){erro(e);}
  });
  if($('#deixar'))$('#deixar').onclick=async()=>{
    try {await api('sair-grupo',{grupo});abrir('comunidade');}catch(e){erro(e);}
  };
}

async function render(){
  if(rascunho && !confirm('Descartar alterações não salvas da redação?')){
    history.replaceState(null,'',rascunho);
    return;
  }
  rascunho=null;
  const ciclo=++geracao;
  desmontar?.();desmontar=null;
  $('#mico').close();
  $('#alerta').hidden=true;
  main.innerHTML='<p class="carregando" role="status">Carregando…</p>';
  try{
    const [rota,id,pos]=decodeURIComponent(location.hash.slice(1)||'hoje').split('/');
    const usuario=await api('sessao');
    if(ciclo!==geracao)return;
    sessao=usuario;
    cabecalho(rota);
    main.dataset.tela=!usuario.usuario && rota!=='questoes'?'acesso':rota;
    const dados=async(chave,body)=>{
      const v=await api(chave,body);
      if(ciclo!==geracao)throw Error('cancelado');
      return v;
    };
    if(rota==='questoes')banco(sessao.usuario?await dados('progresso'):null,id,pos);
    else if(!sessao.usuario)acesso(rota);
    else if(rota==='chatbot')chat();
    else if(rota==='cancelamento')cancelamento();
    else if(rota==='perfil'||rota==='onboarding')perfil(await dados('perfil'),rota==='onboarding');
    else if(rota==='progresso')progresso(await dados('progresso'));
    else if(rota==='aulas')aulas(await dados('aulas'),await dados('progresso'),id);
    else if(rota==='redacao')redacao(await dados('redacoes'),id?await dados('redacao',{id}):null);
    else if(rota==='comunidade'&&id)mural(id,await dados('mural',{grupo:id}));
    else if(rota==='comunidade')grupos(await dados('grupos'));
    else hoje(await dados('perfil'),await dados('progresso'));
    document.title=(main.querySelector('h1')?.textContent||'Estudos')+' · Prepara';
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }catch(e){
    if(ciclo!==geracao)return;
    main.innerHTML='<p>Não foi possível abrir esta página.</p><button class="btn primary">Tentar novamente</button>';
    $('main button').onclick=render;erro(e);
  }
}
$('.salto').onclick=e=>{e.preventDefault();main.focus();};
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',e=>{if(e.persisted)render();});
render();
