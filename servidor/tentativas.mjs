import {constants, openSync, fstatSync, closeSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';

// Somente um arquivo local, em diretório privado do processo. Sem replicação.
export function abrirTentativas(caminho) {
  return abrir(caminho,false);
}

// A única fábrica de homologação não escreve no disco.
export function abrirTentativasEfemeras() {
  return abrir(':memory:',true);
}

function verificarArquivo(caminho) {
  if (typeof caminho !== 'string' || !caminho.startsWith('/'))
    throw new TypeError('Use caminho absoluto de armazenamento privado');
  const fd = openSync(caminho, constants.O_CREAT | constants.O_RDWR | constants.O_NOFOLLOW, 0o600);
  try {
    const s = fstatSync(fd);
    if (!s.isFile() || (s.mode & 0o077) !== 0)
      throw new TypeError('Arquivo local precisa ser privado (0600)');
  } finally {
    closeSync(fd);
  }
}

function abrir(caminho, efemero) {
  if (!efemero) verificarArquivo(caminho);
  const db = new DatabaseSync(caminho);

  try {
    db.exec(`
      PRAGMA busy_timeout=2000;
      PRAGMA secure_delete=ON;
      CREATE TABLE IF NOT EXISTS tentativas (
        recibo TEXT PRIMARY KEY, dono TEXT NOT NULL, operacao TEXT NOT NULL,
        lote TEXT NOT NULL, item TEXT NOT NULL, versao TEXT NOT NULL, ocorrencia TEXT NOT NULL,
        aberta INTEGER NOT NULL, digest TEXT, resultado TEXT, evento TEXT, respondida INTEGER,
        UNIQUE (dono, operacao)
      ) STRICT;
      CREATE INDEX IF NOT EXISTS tentativa_por_dono_e_data ON tentativas (dono, aberta);
      CREATE INDEX IF NOT EXISTS tentativa_por_dono_resposta ON tentativas (dono, lote, respondida);
      CREATE TABLE IF NOT EXISTS perfis (
        dono TEXT PRIMARY KEY, versao INTEGER NOT NULL CHECK(versao>0), dados TEXT
      ) STRICT;
    `);
  } catch (e) {
    db.close();
    throw e;
  }
  const pelaOperacao = db.prepare('SELECT * FROM tentativas WHERE dono = ? AND operacao = ?');
  const peloRecibo = db.prepare('SELECT * FROM tentativas WHERE dono = ? AND recibo = ?');
  const contar = db.prepare('SELECT count(*) AS n FROM tentativas WHERE dono = ? AND aberta >= ?');
  const inserir = db.prepare(`
    INSERT INTO tentativas (recibo, dono, operacao, lote, item, versao, ocorrencia, aberta)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const finalizar = db.prepare(`
    UPDATE tentativas SET digest = ?, resultado = ?, evento = ?, respondida = ?
    WHERE dono = ? AND recibo = ? AND digest IS NULL
  `);
  const limpar = db.prepare('DELETE FROM tentativas WHERE aberta < ?');
  const lerPerfil = db.prepare('SELECT versao, dados FROM perfis WHERE dono = ?');
  const gravarPerfil = db.prepare(`INSERT INTO perfis(dono,versao,dados) VALUES(?,?,?)
    ON CONFLICT(dono) DO UPDATE SET versao=excluded.versao,dados=excluded.dados`);
  const resumoDia = db.prepare(`SELECT count(*) AS respondidas,
      coalesce(sum(CASE WHEN json_extract(resultado,'$.acertou')=1 THEN 1 ELSE 0 END),0) AS acertos
    FROM tentativas WHERE dono=? AND lote=? AND respondida>=? AND respondida<?
      AND digest IS NOT NULL`);
  const perfilAtual = dono => {
    const r=lerPerfil.get(dono);
    return r?{versao:r.versao,perfil:r.dados===null?null:JSON.parse(r.dados)}:{versao:0,perfil:null};
  };
  function atomico(acao) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const r = acao();
      db.exec('COMMIT');
      return r;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
  return {
    // O adaptador precisa habilitar a persistência de perfil explicitamente.
    // Dados do dono permanecem opacos; revisões impedem sobrescritas entre aparelhos.
    perfis: {
      ler: perfilAtual,
      salvar(dono,versao,perfil) {
        return atomico(()=>{
          const atual=perfilAtual(dono);
          const igual=JSON.stringify(atual.perfil)===JSON.stringify(perfil);
          if (atual.versao!==versao) return igual && atual.versao===versao+1?atual:null;
          if (igual) return atual;
          const nova=versao+1;
          gravarPerfil.run(dono,nova,perfil===null?null:JSON.stringify(perfil));
          return perfilAtual(dono);
        });
      },
    },
    resumoDia(dono,lote,inicio,fim) {
      const {respondidas,acertos}=resumoDia.get(dono,lote,inicio,fim);
      return {respondidas,acertos,erros:respondidas-acertos};
    },
    emitir(dono, operacao, lote, {id,versao,ocorrencia}, agora) {
      return atomico(() => {
        const anterior = pelaOperacao.get(dono, operacao);
        if (anterior) return anterior;
        if (contar.get(dono, agora - 86400000).n >= 100) return null;
        const recibo = randomUUID();
        inserir.run(recibo, dono, operacao, lote, id, versao, ocorrencia, agora);
        return peloRecibo.get(dono, recibo);
      });
    },
    olhar: (dono, recibo) => peloRecibo.get(dono, recibo),
    responder(dono, recibo, avaliar) {
      return atomico(() => {
        const anterior = peloRecibo.get(dono, recibo);
        // Colaborador síncrono confiável, chamado sob a transação.
        const nova = avaliar(anterior);
        if (nova) {
          const {digest, correcao, evento, agora} = nova;
          const total = finalizar.run(digest, JSON.stringify(correcao), JSON.stringify(evento),
            agora, dono, recibo).changes;
          if (total !== 1) throw new Error('Não foi possível registrar a primeira resposta');
        }
        return peloRecibo.get(dono, recibo);
      });
    },
    // Chamar por operação local autorizada, nunca por rota pública.
    limparAntes: corte => limpar.run(corte).changes,
    fechar: () => db.close()
  };
}
