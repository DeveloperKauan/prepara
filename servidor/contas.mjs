import {randomBytes, randomUUID, createHash, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {DatabaseSync} from 'node:sqlite';
import {isAbsolute,dirname,resolve} from 'node:path';
import {realpathSync,lstatSync,openSync,closeSync} from 'node:fs';

export function exigir(ok,erro='dados_invalidos',status=400){
  if(!ok) throw Object.assign(new Error(erro),{status});
}
export function texto(valor,max,min=1){
  exigir(typeof valor==='string' && valor.trim().length>=min && valor.length<=max && !valor.includes('\0'));
  return valor.trim();
}
export function abrirBanco(arquivo,publico){
  exigir(isAbsolute(arquivo),'caminho_invalido');
  const raiz=realpathSync(publico),dir=realpathSync(dirname(arquivo));
  exigir(dir===dirname(arquivo) && dir!==raiz && !dir.startsWith(raiz+'/'),'pasta_invalida');
  const anterior=lstatSync(arquivo,{throwIfNoEntry:false});
  if(anterior) exigir(anterior.isFile() && anterior.nlink===1 && (anterior.mode&0o077)===0,'banco_nao_privado');
  else closeSync(openSync(arquivo,'wx',0o600));
  const db=new DatabaseSync(resolve(arquivo));
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS alunos (
      id TEXT PRIMARY KEY, usuario TEXT UNIQUE NOT NULL, senha TEXT NOT NULL, recuperacao TEXT NOT NULL,
      perfil TEXT, versao INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      chave TEXT PRIMARY KEY, aluno TEXT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE, expira INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessoes_por_aluno ON sessoes(aluno);
    CREATE TABLE IF NOT EXISTS estudo (
      aluno TEXT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE, questao TEXT NOT NULL,
      favorita INTEGER DEFAULT 0, PRIMARY KEY(aluno,questao)
    );
    CREATE TABLE IF NOT EXISTS respostas (
      aluno TEXT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE, operacao TEXT NOT NULL,
      questao TEXT NOT NULL, escolha TEXT NOT NULL, acerto INTEGER NOT NULL, dia TEXT NOT NULL,
      instante INTEGER NOT NULL, PRIMARY KEY(aluno,operacao)
    );
    CREATE INDEX IF NOT EXISTS historico ON respostas(aluno,questao,instante);
    CREATE TABLE IF NOT EXISTS redacoes (
      id TEXT PRIMARY KEY, aluno TEXT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
      tema TEXT NOT NULL, texto TEXT NOT NULL, versao INTEGER NOT NULL, instante INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS revisoes (
      id TEXT NOT NULL REFERENCES redacoes(id) ON DELETE CASCADE, versao INTEGER NOT NULL,
      tema TEXT NOT NULL, texto TEXT NOT NULL, instante INTEGER NOT NULL, PRIMARY KEY(id,versao)
    );
    CREATE TABLE IF NOT EXISTS aulas (
      aluno TEXT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE, aula TEXT NOT NULL,
      dia TEXT NOT NULL, PRIMARY KEY(aluno,aula)
    );
    CREATE TABLE IF NOT EXISTS grupos (
      id TEXT PRIMARY KEY, nome TEXT NOT NULL, dono TEXT NOT NULL REFERENCES alunos(id), convite TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS membros (
      grupo TEXT NOT NULL REFERENCES grupos(id), aluno TEXT NOT NULL REFERENCES alunos(id), PRIMARY KEY(grupo,aluno)
    );
    CREATE TABLE IF NOT EXISTS mensagens (
      id TEXT PRIMARY KEY, grupo TEXT NOT NULL REFERENCES grupos(id), aluno TEXT NOT NULL REFERENCES alunos(id),
      pai TEXT REFERENCES mensagens(id) ON DELETE CASCADE, texto TEXT NOT NULL, instante INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS mural ON mensagens(grupo,instante);
  `);
  return db;
}
export function transacao(db,acao){
  db.exec('BEGIN IMMEDIATE');
  try { const resultado=acao(); db.exec('COMMIT'); return resultado; }
  catch(e){ db.exec('ROLLBACK'); throw e; }
}

const derivar=promisify(scrypt);
const hash=s=>createHash('sha256').update(s).digest('hex');
const segredo=()=>randomBytes(32).toString('base64url');
const duracao=7*24*3600;
export function criarContas(db,seguro){
  const nome=seguro?'__Host-prepara':'prepara_local';
  const cookie=(res,valor,segundos)=>res.setHeader('Set-Cookie',
    nome+'='+valor+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+segundos+(seguro?'; Secure':''));
  function sessao(req){
    const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(nome+'='));
    if(!token)return null;
    const chave=hash(token.slice(nome.length+1));
    return db.prepare('SELECT a.id,a.usuario,a.perfil,a.versao,s.chave FROM sessoes s JOIN alunos a ON s.aluno=a.id WHERE chave=? AND expira>?').get(chave,Date.now());
  }
  function sair(res,aluno){
    if(aluno)db.prepare('DELETE FROM sessoes WHERE chave=?').run(aluno.chave);
    cookie(res,'',0);
  }
  let ativas=0;
  async function entrar(res,acao,d){
    const usuario=texto(d.usuario,32,3).toLowerCase();
    exigir(/^[a-z0-9][a-z0-9_.-]{2,31}$/.test(usuario),'usuario_invalido');
    exigir(typeof d.senha==='string'&&d.senha.length>=12&&d.senha.length<=128,'senha_invalida');
    exigir(ativas<3,'tente_mais_tarde',429);
    const antes=db.prepare('SELECT * FROM alunos WHERE usuario=?').get(usuario);
    const sal=acao==='entrar'&&antes?antes.senha.split('.')[0]:segredo();
    ativas++;
    let prova;
    try {prova=await derivar(d.senha,sal,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});}
    finally{ativas--;}
    const senha=sal+'.'+prova.toString('hex');
    const token=segredo(),codigo=segredo();
    const id=antes?.id||randomUUID();
    transacao(db,()=>{
      if(acao==='cadastrar'){
        exigir(db.prepare('INSERT OR IGNORE INTO alunos(id,usuario,senha,recuperacao) VALUES(?,?,?,?)')
          .run(id,usuario,senha,hash(codigo)).changes,'usuario_indisponivel',409);
      }else if(acao==='recuperar'){
        exigir(db.prepare('UPDATE alunos SET senha=?,recuperacao=? WHERE id=? AND recuperacao=?')
          .run(senha,hash(codigo),id,hash(texto(d.codigo,80))).changes,'credenciais_invalidas',401);
        db.prepare('DELETE FROM sessoes WHERE aluno=?').run(id);
      }else{
        const atual=db.prepare('SELECT senha FROM alunos WHERE id=?').get(id);
        exigir(atual && atual.senha===antes?.senha && timingSafeEqual(prova,Buffer.from(atual.senha.split('.')[1],'hex')),
          'credenciais_invalidas',401);
      }
      db.prepare('DELETE FROM sessoes WHERE expira<=?').run(Date.now());
      db.prepare('INSERT INTO sessoes VALUES(?,?,?)').run(hash(token),id,Date.now()+duracao*1000);
    });
    cookie(res,token,duracao);
    return {usuario,codigo:acao==='entrar'?undefined:codigo};
  }
  return {entrar,sessao,sair};
}
