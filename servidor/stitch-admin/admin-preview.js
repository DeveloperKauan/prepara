(() => {
  // As prévias são protótipos isolados; não enviam inscrições, pagamentos ou credenciais.
  const nomes={inicio:'Landing',planos:'Planos',lista:'Lista de espera',confirmacao:'Confirmação',
    onboarding:'Onboarding',hoje:'Hoje',aulas:'Aulas',questoes:'Questões',redacao:'Redação',
    progresso:'Progresso',comunidade:'Comunidade',perfil:'Perfil',login:'Login',
    chatbot:'Chatbot',metodologia:'Metodologia',cancelamento:'Cancelamento',metricas:'Métricas'};
  const unicas=new Set(['metodologia','cancelamento','metricas']);
  const atual=location.pathname.split('/').pop();
  const barra=document.createElement('div');
  barra.className='prepara-previa admin-preview';
  const seletor=document.createElement('select');
  seletor.setAttribute('aria-label','Escolher tela e versão');
  for(const [id,nome] of Object.entries(nomes)){
    for(const mobile of unicas.has(id)?[false]:[false,true]){
      const arq=id+(mobile?'-m':'')+'.html';
      seletor.add(new Option(nome+(unicas.has(id)?'':mobile?' · Mobile':' · Desktop'),arq,false,arq===atual));
    }
  }
  seletor.onchange=()=>location.assign(seletor.value);
  const link=(nome,href)=>Object.assign(document.createElement('a'),{textContent:nome,href});
  barra.append('Admin · Prévia ilustrativa — não use dados reais',seletor,link('Métricas reais','/admin'),link('Site público','/'));
  document.body.prepend(barra);
  // Evita armazenar dados reais de pagamento/conta nas demonstrações e qualquer envio de formulário.
  document.addEventListener('submit',e=>e.preventDefault(),true);
  if(atual==='metricas.html'){
    const painel=document.createElement('section');
    painel.className='admin-real-metrics';
    const h=document.createElement('h2');h.textContent='Indicadores reais · banco de produção';
    const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Consultando banco…';
    painel.append(h,status);barra.after(painel);
    fetch('/admin/metricas',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{
      if(!d.disponivel){status.textContent='Banco de estudos não configurado.';return;}
      status.textContent='Contagens atuais. O painel de design abaixo contém exemplos, não dados operacionais.';
      const grid=document.createElement('div');grid.className='admin-metrics-grid';
      for(const [k,nome] of Object.entries({alunos:'Contas',respostas:'Respostas',redacoes:'Redações',grupos:'Grupos',aulas:'Aulas concluídas',sessoesAtivas:'Sessões ativas'})){
        const card=document.createElement('div'),num=document.createElement('strong');
        num.textContent=new Intl.NumberFormat('pt-BR').format(d[k]);card.append(nome,num);grid.append(card);
      }
      painel.append(grid);
    }).catch(()=>{status.textContent='Não foi possível consultar os indicadores.';});
  }
})();
