'use strict';
// Cópia íntegra com o servidor ligado. Uso: npm run copia -- /caminho/copia.db
const { DatabaseSync } = require('node:sqlite');
const { existsSync, chmodSync } = require('node:fs');
const origem = process.env.BANCO || 'dados/piloto.db';
const destino = process.argv[2];
if (!destino) { console.error('Diga o destino: npm run copia -- /caminho/copia.db'); process.exit(1); }
if (!existsSync(origem)) { console.error(`Banco não encontrado: ${origem}`); process.exit(1); }
if (existsSync(destino)) { console.error(`Já existe: ${destino}. Escolha outro nome.`); process.exit(1); }
process.umask(0o077);
const db = new DatabaseSync(origem);
db.exec('PRAGMA busy_timeout=5000');
db.prepare('VACUUM INTO ?').run(destino);
db.close();
chmodSync(destino, 0o600);
const copia = new DatabaseSync(destino, { readOnly: true });
const ok = copia.prepare('PRAGMA integrity_check').get().integrity_check === 'ok';
copia.close();
console.log(ok ? `Cópia conferida: ${destino}` : 'A cópia está com defeito.');
process.exit(ok ? 0 : 1);
