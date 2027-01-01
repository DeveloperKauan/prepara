import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {randomBytes,randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {criarApi} from '../servidor/api.mjs';
import {abrirTentativas} from '../servidor/tentativas.mjs';
import {normalizarPerfil,janelaHoje} from '../servidor/perfil.mjs';
import {dados,fonte} from './fonte-ficticia.mjs';

const origem='https://prepara.example';
const preferencias={
  nome:'Aluno',curso:'Estatística',universidade:'USP',trilha:'exatas',serie:'em3',
  idioma:'ingles',turno:'manha',tomMico:'direto',prioridade:'equilibrado',
  provas:['fuvest','enem'],dificuldades:['geometria'],interesses:['tecnologia-ia'],
  disponibilidade:{seg:60,ter:30,qua:60,qui:0,sex:45,sab:90,dom:0},
  alertas:{editais:true},onboardingConcluido:true
};
const corrigida=normalizarPerfil(preferencias);

test('Perfil valida as opções do Stitch, permite pular onboarding e não deduz horas por dia',()=>{
  assert.equal(corrigida.minutosSemana,285);
  assert.deepEqual(corrigida.provas,['enem','fuvest']);
  assert.deepEqual(corrigida.alertas,{editais:true,simulados:false,revisoes:false});
  assert.equal(normalizarPerfil({minutosSemana:840}).disponibilidade,null);
  assert.equal(normalizarPerfil({}).onboardingConcluido,false);
  assert.equal(normalizarPerfil(null),null);
  for(const perfil of [
    {...preferencias,notaTri:800},{nome:'<script>'},{trilha:'inventada'},{provas:['enem','enem']},
    {disponibilidade:{seg:50}},{...preferencias,minutosSemana:10},{minutosSemana:-1},
    {minutosSemana:1.5},{alertas:{editais:'true'}},{alertas:{marketing:true}},
    {dificuldades:['não existe']},{onboardingConcluido:'sim'},{idAluno:randomUUID()},
  ]) assert.throws(()=>normalizarPerfil(perfil),/perfil_invalido/);
});

test('Hoje usa a meia-noite brasileira, não UTC nem o fuso do processo',()=>{
  const antes=janelaHoje(Date.parse('2027-01-01T02:59:59Z'));
  const depois=janelaHoje(Date.parse('2027-01-01T03:00:00Z'));
  assert.equal(antes.data,'2026-12-31');
  assert.equal(antes.dia,'qui');
  assert.equal(depois.data,'2027-01-01');
  assert.equal(depois.dia,'sex');
  assert.equal(antes.fim,depois.inicio);
});

async function ambiente(t,habilitar=true,sessao=false){
  const pasta=mkdtempSync(join(tmpdir(),'prepara-perfil-'));
  const db=join(pasta,'privado.sqlite');
  const tokens=[randomBytes(32).toString('base64url'),randomBytes(32).toString('base64url')];
  const contas=new Map(tokens.map(c=>[c,randomUUID()]));
  const chavePrivada=randomBytes(32);
  let agora=Date.parse('2027-01-01T13:00:00Z');
  const ativos=[];
  t.after(async()=>{
    for(const a of ativos) if(!a.fechado) await a.fechar();
    rmSync(pasta,{recursive:true,force:true});
  });
  return {avancar:ms=>agora+=ms, async abrir(){
    const tentativas=abrirTentativas(db);
    const s=criarApi({registros:dados,fonte,versaoLote:'teste',tentativas,chavePrivada,origem,
      autenticarSessao:sessao ? cookie=>cookie==="teste=aluno" ? contas.get(tokens[0]) : null : null,
      autenticar:async token=>contas.get(token),agora:()=>agora,perfis:habilitar?tentativas.perfis:null});
    s.listen(0,'127.0.0.1');await once(s,'listening');
    const base='http://127.0.0.1:'+s.address().port;
    const a={fechado:false,async fechar(){
      await new Promise((resolve,reject)=>s.close(e=>e?reject(e):resolve()));
      tentativas.fechar();a.fechado=true;
    },req(path,method='GET',body,conta=0,headers={}){
      return fetch(base+'/v1/'+path,{method,headers:{Origin:origem,
        ...(conta>=0?{Authorization:'Bearer '+tokens[conta]}:{}),
        ...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},
        ...(body!==undefined?{body:JSON.stringify(body)}:{})});
    }};
    ativos.push(a);return a;
  }};
}
const json=async (req,status=200)=>{const r=await req;assert.equal(r.status,status);assert.equal(r.headers.get('cache-control'),'no-store');return r.json();};

test('rotas de perfil e Hoje só são habilitadas por adaptador explícito',async t=>{
  const a=await (await ambiente(t,false)).abrir();
  assert.equal((await a.req('perfil')).status,503);
  assert.equal((await a.req('hoje')).status,503);
});

test('perfil isolado por conta, reenvio idempotente, revisão concorrente, remoção e reinício',async t=>{
  const e=await ambiente(t);
  const a=await e.abrir();
  assert.deepEqual(await json(a.req('perfil')),{versao:0,perfil:null});
  await json(a.req('perfil','GET',undefined,-1),401);
  await json(a.req('hoje','GET',undefined,0,{Origin:'https://outra.example'}),403);
  await json(a.req('perfil','PUT',{versao:0,perfil:{email:'a@x.test'}}),400);
  await json(a.req('perfil?dono=outra'),400);
  const body={versao:0,perfil:preferencias};
  const snapshot=await json(a.req('perfil','PUT',body));
  assert.deepEqual(snapshot,{versao:1,perfil:corrigida});
  assert.deepEqual(await json(a.req('perfil','PUT',body)),snapshot);
  assert.deepEqual(await json(a.req('perfil','GET',undefined,1)),{versao:0,perfil:null});
  const b=await e.abrir();
  const [r1,r2]=await Promise.all([
    a.req('perfil','PUT',{versao:1,perfil:{...preferencias,curso:'Matemática'}}),
    b.req('perfil','PUT',{versao:1,perfil:{...preferencias,curso:'Física'}})
  ]);
  assert.deepEqual([r1.status,r2.status].sort(),[200,409]);
  await a.fechar();await b.fechar();
  const c=await e.abrir();
  assert.equal((await json(c.req('perfil'))).versao,2);
  assert.deepEqual(await json(c.req('perfil','PUT',{versao:2,perfil:null})),{versao:3,perfil:null});
  await json(c.req('perfil','PUT',body),409);
  assert.deepEqual(await json(c.req('perfil')),{versao:3,perfil:null});
});

test('Hoje mostra minutos planejados e tentativas respondidas reais da conta no dia',async t=>{
  const e=await ambiente(t),a=await e.abrir();
  const vazio=await json(a.req('hoje'));
  assert.equal(vazio.proximaAcao,'onboarding');
  assert.equal(vazio.plano.minutosHoje,null);
  assert.deepEqual(vazio.atividade,{respondidas:0,acertos:0,erros:0});
  await json(a.req('perfil','PUT',{versao:0,perfil:preferencias}));
  const hoje=await json(a.req('hoje'));
  assert.equal(hoje.data,'2027-01-01');assert.equal(hoje.plano.minutosHoje,45);
  assert.equal(hoje.proximaAcao,'iniciar_treino');
  const {id,versao,ocorrencia}=dados[0];
  const {recibo}=await json(a.req('tentativas','POST',{operacao:randomUUID(),id,versao,ocorrencia}));
  assert.equal((await json(a.req('hoje'))).atividade.respondidas,0);
  const resposta={recibo,alternativa:'B',chute:false};
  await json(a.req('tentativas/responder','POST',resposta));
  await json(a.req('tentativas/responder','POST',resposta));
  const depois=await json(a.req('hoje'));
  assert.deepEqual(depois.atividade,{respondidas:1,acertos:1,erros:0});
  assert.equal(depois.proximaAcao,'continuar_treino');
  assert.equal((await json(a.req('hoje','GET',undefined,1))).atividade.respondidas,0);
  assert.doesNotMatch(JSON.stringify(depois),/gabarito|digest|recibo|explicacao|notaTri|xp/i);
  e.avancar(86400000);
  const amanha=await json(a.req('hoje'));
  assert.equal(amanha.plano.minutosHoje,90);
  assert.equal(amanha.atividade.respondidas,0);
});

test('sessão opcional do site compartilha Perfil e Hoje com a conta correta', async t=>{
  const a=await (await ambiente(t,true,true)).abrir();
  const cookie={Cookie:'teste=aluno'};
  const corpo={versao:0,perfil:{nome:'Ana'}};
  await json(a.req('perfil','PUT',corpo,-1,{...cookie,Origin:'https://outra.example'}),403);
  await json(a.req('perfil','PUT',corpo,-1,{...cookie,Origin:''}),403);
  await json(a.req('perfil','GET',undefined,-1,{Cookie:'teste=ausente'}),401);
  await json(a.req('perfil','PUT',corpo,-1,cookie));
  assert.equal((await json(a.req('hoje','GET',undefined,-1,cookie))).nome,'Ana');
  assert.equal((await json(a.req('perfil'))).perfil.nome,'Ana');
  assert.equal((await json(a.req('perfil','GET',undefined,1))).perfil,null);
  const b=await (await ambiente(t)).abrir();
  await json(b.req('perfil','GET',undefined,-1,cookie),401);
});
