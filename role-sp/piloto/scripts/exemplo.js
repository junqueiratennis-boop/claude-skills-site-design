'use strict';
// Casas fictícias para testar. Não roda em produção.
if (process.env.NODE_ENV === 'production') { console.error('Exemplos não entram em produção.'); process.exit(1); }
const { lerConfig } = require('../src/config');
const { abrirBanco } = require('../src/banco');
const { noiteDe, idCurto } = require('../src/regras');
const cfg = lerConfig();
if (cfg.producao) { console.error('Exemplos não entram em produção.'); process.exit(1); }
const b = abrirBanco(cfg.banco);
if (b.um('SELECT 1 x FROM casas')) { console.error('O banco já tem casas. Use outro arquivo em BANCO.'); process.exit(1); }
const noite = noiteDe(Date.now());
for (const [nome, promessa, hora] of [['Bar Exemplo', 'roda de samba', '20:00'], ['Adega Modelo', 'chope em dobro', '18:00'], ['Boteco Fictício', null]]) {
  const id = idCurto(8);
  b.fazer('INSERT INTO casas(id, nome, ficticia, limite, link_versao, link_ativo, criada_em) VALUES(?,?,1,?,1,1,?)', id, nome, cfg.limiteNoite, Date.now());
  if (promessa) b.fazer('INSERT INTO promessas(casa, noite, texto, hora) VALUES(?,?,?,?)', id, noite, promessa, hora);
}
b.fechar();
console.log('Três casas fictícias criadas.');
