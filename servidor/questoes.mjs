import {readdir,readFile} from 'node:fs/promises';

const normal = v => String(v??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const campos = ['prova','ano','materia','fase','dia','grupo','caderno','idioma','origem'];
const tipos = ['Objetivas','Outros enunciados','Apoio de estudo','Catálogo'];
const ordem = ['Provão Paulista','Enem','Fuvest','Unicamp','Prepara'];
const base = new URL('./questoes/',import.meta.url);

function descrever({meta, texto, opcoes, figuras, inicio, dica1, dica2, partes, rotulo, resolucao}) {
  return {meta, texto, opcoes, figuras, inicio, dica1, dica2, rotulo,
    temResolucao:!!resolucao, partes:partes?.map(descrever)};
}
function opcoesDe(registros, campo) {
  const opcoes = [...new Set(registros.map(q=>q.meta[campo]).filter(Boolean))];
  if(campo==='prova')return opcoes.sort((a,b)=>ordem.indexOf(a)-ordem.indexOf(b));
  if(campo==='ano')return opcoes.sort((a,b)=>b-a);
  return opcoes.sort((a,b)=>String(a).localeCompare(String(b),'pt-BR',{numeric:true}));
}

// A projeção contém apenas material de estudo. O servidor nunca abre o SQLite privado.
export async function carregarQuestoes() {
  const porId = new Map(), imagens = new Map(), registros = [];
  for (const nome of (await readdir(base)).sort()) {
    if(!/^[a-z_]+-\d+\.json$/.test(nome)) continue;
    const lote = JSON.parse(await readFile(new URL(nome,base),'utf8'));
    if(nome.startsWith('figuras-')) {
      for(const [id,dados] of Object.entries(lote)) imagens.set(id,Buffer.from(dados,'base64'));
      continue;
    }
    for(const q of lote) {
      const m=q.meta;
      if(porId.has(m.id)||!tipos.includes(m.tipo))throw Error('Ocorrência inconsistente');
      if(m.tipo==='Objetivas' && (![4,5].includes(q.opcoes?.length)||q.opcoes.some(v=>!v?.trim())||m.condicao||!q.texto||
         !Array.from('ABCDE'.slice(0,q.opcoes.length)).includes(q.resolucao?.alternativa)||!q.resolucao?.explicacao))
        throw Error('Objetiva incompleta');
      m.origem=m.autoral?'Modelo autoral':m.condicao||'Prova';
      q.busca=normal([...Object.values(m),q.texto,...(q.partes||[]).map(a=>a.texto)].join(' '));
      porId.set(m.id,q);
      registros.push(q);
    }
  }
  for(const q of registros)for(const bloco of [q,...(q.partes||[])])
    for(const im of [...(bloco.figuras||[]),...(bloco.resolucao?.figuras||[])])
      if (!imagens.has(im.id)) throw Error('Figura ausente');
  const largura=q=>q.texto?.length||0;
  registros.sort((a,b)=>ordem.indexOf(a.meta.prova)-ordem.indexOf(b.meta.prova)||
    (b.meta.ano||0)-(a.meta.ano||0)||Number(!!a.meta.autoral)-Number(!!b.meta.autoral)||
    Number(!!a.figuras)-Number(!!b.figuras)||a.meta.numero-b.meta.numero||
    largura(a)-largura(b)||a.meta.id.localeCompare(b.meta.id));
  const porTipo=tipos.map(tipo=>({tipo,total:registros.filter(q=>q.meta.tipo===tipo).length}));
  function buscar(p) {
    const permitidos=new Set([...campos,'q','tipo','pos']);
    for(const [k,v] of p) if(!permitidos.has(k)||p.getAll(k).length!==1||v.length>160)return null;
    const tipo=p.get('tipo')||tipos[0],pos=p.get('pos')||'1';
    if(!tipos.includes(tipo)||!/^([1-9]\d{0,5})$/.test(pos))return null;
    const termos=normal(p.get('q')).split(/\s+/).filter(Boolean);
    const grupo=registros.filter(q=>q.meta.tipo===tipo);
    const prova=p.get('prova');
    const amostra=prova?grupo.filter(q=>q.meta.prova===prova):grupo;
    const filtros=Object.fromEntries(campos.map(k=>[k,opcoesDe(k==='prova'?grupo:amostra,k)]));
    const ativos=campos.filter(k=>p.get(k));
    const lista=amostra.filter(q=>ativos.every(k=>String(q.meta[k]??'')===p.get(k))&&termos.every(t=>q.busca.includes(t)));
    const i=Math.min(Number(pos),lista.length);
    return {tipos:porTipo, filtros, total:lista.length, pos:i, questao:i?descrever(lista[i-1]):null};
  }
  return function atender(req,res,url,json) {
    if(!['GET','HEAD'].includes(req.method))return json(req,res,405,{erro:'metodo_invalido'},{Allow:'GET, HEAD'});
    const {pathname,searchParams:p}=new URL(url,'http://localhost');
    const falha=()=>json(req,res,404,{erro:'indisponivel'});
    if(pathname==='/v1/questoes') {
      const r=buscar(p);
      return r?json(req,res,200,r):json(req,res,400,{erro:'filtro_invalido'});
    }
    if(p.size)return falha();
    const sol=pathname.match(/^\/v1\/questoes\/([0-9a-f]{18})\/resolucao(?:\/(\d{1,2}))?$/);
    if(sol){
      const q=porId.get(sol[1]);
      const r=(sol[2]===undefined?q:q?.partes?.[Number(sol[2])])?.resolucao;
      return r?json(req,res,200,r):falha();
    }
    const img=pathname.match(/^\/v1\/questoes\/imagem\/([0-9a-f]{24})$/);
    const b=img&&imagens.get(img[1]);
    if(!b)return falha();
    res.writeHead(200,{'Content-Type':'image/webp','Content-Length':b.length,
      'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=86400'});
    res.end(req.method==='HEAD'?undefined:b);
  };
}
