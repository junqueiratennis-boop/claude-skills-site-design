'use strict';
const { lerConfig } = require('./src/config');
const { abrirBanco } = require('./src/banco');
const { criarApp } = require('./src/app');

let cfg;
try { cfg = lerConfig(); } catch (e) { console.error(e.message); process.exit(1); }
const banco = abrirBanco(cfg.banco);
const app = criarApp({ cfg, banco });
app.listen(cfg.porta, () => {
  console.log(`Vingou no ar: ${cfg.url}`);
  if (!cfg.producao) console.log('Modo de teste. Senhas padrão: senha-de-teste (painel) e relatos-de-teste (relatos)');
});
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => {
  app.close(() => { banco.fechar(); process.exit(0); });
  setTimeout(() => process.exit(0), 5000).unref();
});
