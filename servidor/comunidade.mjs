import {randomBytes,randomUUID} from 'node:crypto';
import {exigir,texto,transacao} from './contas.mjs';

export function comunidade(db,aluno,acao,d){
  const uid=aluno.id;
  if(acao==='grupos')return db.prepare('SELECT g.id,g.nome FROM grupos g JOIN membros m ON g.id=m.grupo WHERE m.aluno=? ORDER BY g.nome').all(uid);
  if(acao==='criar-grupo'||acao==='participar'){
    exigir(db.prepare('SELECT COUNT(*) n FROM membros WHERE aluno=?').get(uid).n<20,'limite_de_grupos');
    return transacao(db,()=>{
      let id;
      if(acao==='criar-grupo'){
        id=randomUUID();
        db.prepare('INSERT INTO grupos VALUES(?,?,?,?)').run(id,texto(d.nome,60),uid,randomBytes(16).toString('hex'));
      }else{
        id=db.prepare('SELECT id FROM grupos WHERE convite=?').get(texto(d.convite,32))?.id;
        exigir(id,'convite_invalido',404);
      }
      db.prepare('INSERT OR IGNORE INTO membros VALUES(?,?)').run(id,uid);
      return {id};
    });
  }
  const grupo=texto(d.grupo,36);
  const g=db.prepare('SELECT g.* FROM grupos g JOIN membros m ON g.id=m.grupo WHERE g.id=? AND m.aluno=?').get(grupo,uid);
  exigir(g,'grupo_indisponivel',404);
  const dono=g.dono===uid;
  if(acao==='publicar'){
    const pai=d.pai?texto(d.pai,36):null;
    if(pai)exigir(db.prepare('SELECT 1 FROM mensagens WHERE id=? AND grupo=? AND pai IS NULL').get(pai,grupo));
    db.prepare('INSERT INTO mensagens VALUES(?,?,?,?,?,?)').run(randomUUID(),grupo,uid,pai,texto(d.texto,1500),Date.now());
  }else if(acao==='remover'){
    exigir(db.prepare('DELETE FROM mensagens WHERE id=? AND grupo=? AND (aluno=? OR ?=1)').run(texto(d.id,36),grupo,uid,+dono).changes,'mensagem_indisponivel',404);
  }else if(acao==='sair-grupo'){
    exigir(!dono,'administrador_do_grupo');
    db.prepare('DELETE FROM membros WHERE aluno=? AND grupo=?').run(uid,grupo);
    return {ok:true};
  }else exigir(acao==='mural','rota_indisponivel',404);
  const ranking=db.prepare(`SELECT a.usuario,
    10*(SELECT COUNT(DISTINCT questao) FROM respostas WHERE aluno=a.id AND acerto=1)
    +20*(SELECT COUNT(*) FROM aulas WHERE aluno=a.id) xp
    FROM membros m JOIN alunos a ON a.id=m.aluno WHERE m.grupo=? ORDER BY xp DESC,a.usuario LIMIT 50`).all(grupo);
  const mensagens=db.prepare(`WITH posts AS (
    SELECT id FROM mensagens WHERE grupo=? AND pai IS NULL ORDER BY instante DESC LIMIT 30
  ) SELECT m.id,m.pai,m.texto,m.instante,a.usuario FROM mensagens m JOIN alunos a ON a.id=m.aluno
    WHERE m.grupo=? AND (m.id IN posts OR m.pai IN posts) ORDER BY m.instante DESC`).all(grupo,grupo);
  return {nome:g.nome,convite:dono?g.convite:null,ranking,mensagens};
}
