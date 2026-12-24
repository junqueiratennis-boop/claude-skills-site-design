'use strict';
// Troca o banco pela cópia e revoga todos os links de casa. Uso, com o servidor parado:
// npm run restaurar -- /caminho/copia.db
const { DatabaseSync } = require('node:sqlite');
const { existsSync, copyFileSync, renameSync, rmSync, realpathSync } = require('node:fs');
const { abrirBanco } = require('../src/banco');
process.umask(0o077);
const banco = process.env.BANCO || 'dados/piloto.db';
const copia = process.argv[2];
const novo = `${banco}.restaurando`;
const parar = (m) => { for (const f of ['', '-wal', '-shm']) rmSync(novo + f, { force: true }); console.error(m); process.exit(1); };

if (!copia || !existsSync(copia)) parar('Diga qual cópia: npm run restaurar -- /caminho/copia.db');
if (existsSync(banco) && realpathSync(banco) === realpathSync(copia)) parar('Este já é o banco em uso. Aponte para uma cópia.');

let links = 0;
try {
  const c = new DatabaseSync(copia, { readOnly: true });
  const ok = c.prepare('PRAGMA integrity_check').get().integrity_check === 'ok' && c.prepare('PRAGMA user_version').get().user_version >= 1;
  c.close();
  if (!ok) throw new Error('conteúdo com defeito');
} catch (e) { parar(`A cópia não serve (${e.message}). Nada mudou.`); }

if (existsSync(banco)) {
  // Sair do modo WAL exige que ninguém mais esteja com o arquivo aberto.
  let db;
  try {
    db = new DatabaseSync(banco);
    db.exec('PRAGMA busy_timeout=500');
    db.exec('PRAGMA journal_mode=DELETE');
  } catch (e) {
    if (/lock|busy/i.test(e.message)) parar('Pare o servidor antes de restaurar. Nada mudou.');
    // Banco com defeito é motivo comum para restaurar: segue.
  } finally { try { db?.close(); } catch { /* já fechado */ } }
}
try {
  for (const f of ['-wal', '-shm']) rmSync(novo + f, { force: true });
  copyFileSync(copia, novo);
  const b = abrirBanco(novo);
  links = b.um('SELECT count(*) n FROM casas WHERE link_ativo = 1').n;
  b.fazer('UPDATE casas SET link_ativo = 0, link_versao = max(link_versao + 1, ?)', Date.now());
  b.esvaziarDiario();
  b.fechar();
} catch (e) { parar(`A cópia não serve (${e.message}). Nada mudou.`); }

let guardado = '';
if (existsSync(banco)) {
  guardado = `${banco}.antes-${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}`;
  for (const f of ['', '-wal', '-shm']) if (existsSync(banco + f)) renameSync(banco + f, guardado + f);
}
renameSync(novo, banco);
console.log(`Restaurado. ${links} ${links === 1 ? 'link de casa revogado' : 'links de casa revogados'}: gere novos no painel.`);
console.log('Apague de novo o que foi apagado depois desta cópia.');
if (guardado) console.log(`O banco anterior ficou em ${guardado}. Apague quando não precisar mais.`);
