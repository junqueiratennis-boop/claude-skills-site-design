'use strict';
const { DatabaseSync } = require('node:sqlite');
const { mkdirSync, chmodSync } = require('node:fs');
const { dirname } = require('node:path');
const { somaDias, noiteDe, DIA_MS } = require('./regras');

const ESQUEMA = `
CREATE TABLE casas(
  id TEXT PRIMARY KEY, nome TEXT NOT NULL, ficticia INTEGER NOT NULL DEFAULT 0,
  limite INTEGER NOT NULL, link_versao INTEGER NOT NULL DEFAULT 0, link_ativo INTEGER NOT NULL DEFAULT 0,
  criada_em INTEGER NOT NULL) STRICT;
CREATE TABLE promessas(
  id INTEGER PRIMARY KEY, casa TEXT NOT NULL REFERENCES casas(id) ON DELETE CASCADE,
  noite TEXT NOT NULL, texto TEXT NOT NULL, UNIQUE(casa, noite)) STRICT;
CREATE TABLE respostas(
  id INTEGER PRIMARY KEY, casa TEXT NOT NULL, noite TEXT NOT NULL,
  navegador TEXT, cumpriu INTEGER NOT NULL CHECK(cumpriu IN (0,1)), comentario TEXT, criada_em INTEGER NOT NULL,
  UNIQUE(casa, noite, navegador),
  FOREIGN KEY(casa, noite) REFERENCES promessas(casa, noite) ON DELETE CASCADE) STRICT;
CREATE TABLE relatos(
  id INTEGER PRIMARY KEY, casa TEXT NOT NULL REFERENCES casas(id) ON DELETE CASCADE,
  noite TEXT NOT NULL, texto TEXT NOT NULL, contato TEXT, com_codigo INTEGER NOT NULL, criado_em INTEGER NOT NULL) STRICT;
CREATE TABLE votacoes(
  id TEXT PRIMARY KEY, dia TEXT NOT NULL, lugares TEXT NOT NULL,
  encerrada INTEGER NOT NULL DEFAULT 0) STRICT;
CREATE TABLE votos(
  votacao TEXT NOT NULL REFERENCES votacoes(id) ON DELETE CASCADE, navegador TEXT NOT NULL,
  opcao INTEGER NOT NULL, PRIMARY KEY(votacao, navegador)) STRICT, WITHOUT ROWID;
CREATE TABLE totais(nome TEXT PRIMARY KEY, n INTEGER NOT NULL) STRICT;
PRAGMA user_version = 1;`;

function abrirBanco(caminho) {
  if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true, mode: 0o700 });
  process.umask(0o077); // nem por um instante o arquivo fica legível para outros usuários
  const db = new DatabaseSync(caminho);
  if (caminho !== ':memory:') chmodSync(caminho, 0o600);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA busy_timeout=3000;');
  const { user_version: versao } = db.prepare('PRAGMA user_version').get();
  if (versao === 0) db.exec('BEGIN;' + ESQUEMA + 'COMMIT;');
  else if (versao !== 1) throw new Error(`Banco na versão ${versao}; este programa conhece a 1.`);

  const feitos = new Map();
  const q = (sql) => {
    if (!feitos.has(sql)) feitos.set(sql, db.prepare(sql));
    return feitos.get(sql);
  };
  return {
    um: (sql, ...p) => q(sql).get(...p),
    todos: (sql, ...p) => q(sql).all(...p),
    fazer: (sql, ...p) => q(sql).run(...p),
    exec: (sql) => db.exec(sql),
    // O registro do que foi apagado também sai do arquivo auxiliar (WAL).
    esvaziarDiario: () => db.exec('PRAGMA wal_checkpoint(TRUNCATE)'),
    fechar: () => db.close(),
  };
}

// Roda ao iniciar e de hora em hora.
function aplicarRetencao(b, cfg, ms) {
  const noite = noiteDe(ms);
  let n = 0;
  const f = (sql, ...p) => { n += Number(b.fazer(sql, ...p).changes); };
  f('UPDATE respostas SET navegador = NULL WHERE navegador IS NOT NULL AND noite < ?', somaDias(noite, -1));
  f('DELETE FROM respostas WHERE noite < ?', somaDias(noite, -cfg.reterRespostasDias));
  f('DELETE FROM promessas WHERE noite < ?', somaDias(noite, -cfg.reterRespostasDias));
  f('DELETE FROM relatos WHERE criado_em < ?', ms - cfg.reterRelatosDias * DIA_MS);
  f('DELETE FROM votacoes WHERE dia < ?', somaDias(noite, -7));
  if (n) b.esvaziarDiario();
  return n;
}
module.exports = { abrirBanco, aplicarRetencao };
