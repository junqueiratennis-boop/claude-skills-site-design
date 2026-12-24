'use strict';
// Defeitos achados na auditoria. Cada teste falhava antes da correção.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lerConfig } = require('../src/config');
const { subir, navegador, casaPronta, chegar, socio } = require('./apoio');

test('bar cheio no mesmo Wi-Fi: 300 pessoas respondem e a tela continua', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s, { limite: 1000 });
  // de 10 em 10 por código: o teto por código veio depois (DECISOES, item 31)
  for (let i = 0; i < 300; i += 10, s.relogio.t += 30000) await Promise.all(Array.from({ length: 10 }, async () => {
    const n = await chegar(s, casa);
    assert.equal((await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' })).status, 303);
  }));
  assert.equal(s.banco.um('SELECT count(*) n FROM respostas').n, 300);
  assert.equal((await casa.bar.ver('/tela/codigo')).status, 200);
});

test('rede no limite não apaga a tela do bar; código inválido não trava o certo', async (t) => {
  const s = await subir({ limites: { codigo: [2, 600] } }); t.after(s.fechar);
  const casa = await casaPronta(s);
  const n = navegador(s), ruim = casa.codigo().slice(0, -4) + 'AAAA';
  for (const e of [403, 403, 429]) assert.equal((await n.ver(ruim)).status, e);
  assert.equal((await n.ver(casa.codigo())).status, 303);
  s.cfg.limites.geral = [30, 60];
  let r; for (let i = 0; i < 40; i++) r = await n.ver('/');
  assert.equal(r.status, 429); assert.match(r.texto, /dados do celular/);
  assert.equal((await casa.bar.ver('/tela/codigo')).status, 200);
});

test('voto: o limite de uma votação não trava outra', async (t) => {
  const s = await subir({ limites: { votar: [1, 600] } }); t.after(s.fechar);
  const n = navegador(s); await n.ver('/');
  const criar = async () => (await n.mandar('/votacao', [['lugar', 'a'], ['lugar', 'b'], ['dia', '2027-02-27']])).para.split('?')[0];
  const a = await criar(), b = await criar();
  await n.mandar(a + '/voto', { opcao: '0' });
  assert.equal((await n.mandar(a + '/voto', { opcao: '0' })).status, 429);
  assert.equal((await n.mandar(b + '/voto', { opcao: '0' })).status, 303);
});

test('relato barrado pelo limite não perde o texto nem parece enviado', async (t) => {
  const s = await subir({ limites: { relatar: [1, 3600] } }); t.after(s.fechar);
  const casa = await casaPronta(s), n = navegador(s);
  await n.ver(`/relato/${casa.id}`); await n.mandar(`/relato/${casa.id}`, { texto: 'um' });
  const r = await n.mandar(`/relato/${casa.id}`, { texto: 'fui seguida até a porta', contato: 'zap' });
  assert.equal(r.status, 429);
  assert.match(r.texto, /ainda não foi enviado[\s\S]*fui seguida até a porta[\s\S]*zap/); assert.match(r.texto, /tel:190/);
});

test('resposta não cai numa promessa que a pessoa não leu', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s), n = await chegar(s, casa);
  const lida = /name="promessa" value="([^"]+)"/.exec(n.tela.texto)?.[1] || '';
  await casa.p.mandar(`/painel/casa/${casa.id}/promessa`, { noite: '2027-02-26', hora: '20:00', texto: 'chope em dobro' });
  const r = await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'nao', promessa: lida });
  assert.equal(r.status, 422); assert.match(r.texto, /foi corrigida/); assert.match(r.texto, /chope em dobro/); assert.doesNotMatch(r.texto, /checked/);
  const nova = /name="promessa" value="([^"]+)"/.exec(r.texto)[1];
  assert.equal((await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim', promessa: nova })).status, 303);
});

test('senha e segredo de teste não servem em endereço público', () => {
  const P = { NODE_ENV: 'production', URL_PUBLICA: 'https://x.invalid', SEGREDO: 'k7Qz1xWv9Lm3Tn5Rb8Yc2Hd4Jf6Gs0PaEuIoKq', SENHA_PAINEL: 'cavalo-pilha-grampo-7', SENHA_RELATOS: 'outra-frase-comprida-3', CONTATO: 'a@x.invalid', BANCO: '/x/y.db', PROXIES: '1' };
  assert.throws(() => lerConfig({ ...P, SENHA_PAINEL: 'senha-de-teste' }), /SENHA_PAINEL/);
  assert.throws(() => lerConfig({ ...P, SEGREDO: 'so-para-desenvolvimento-nao-usar-em-producao' }), /SEGREDO/);
  assert.throws(() => lerConfig({ URL_PUBLICA: 'https://x.invalid' }), /SEGREDO/, 'esqueceu NODE_ENV');
});

test('100 erros espalhados não trancam os sócios fora do painel', async (t) => {
  const s = await subir({ env: { PROXIES: '1' } }); t.after(s.fechar);
  for (let i = 0; i < 13; i++) {
    const n = navegador(s, { 'x-forwarded-for': `203.0.113.${i}` }); await n.ver('/painel/entrar');
    for (let j = 0; j < 8; j++) await n.mandar('/painel/entrar', { senha: 'x' });
  }
  await socio(s);
});

test('cópia restaurada: trocar o link não ressuscita um já revogado', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s);
  const copia = s.banco.um('SELECT link_versao FROM casas').link_versao;
  const trocar = () => casa.p.mandar(`/painel/casa/${casa.id}/link`, { acao: 'gerar' });
  s.relogio.t += 1000; await trocar();
  const vazado = /value="([^"]+\/tela\/[^"]+)"/.exec((await casa.p.ver(`/painel/casa/${casa.id}`)).texto)[1];
  s.relogio.t += 1000; await trocar();
  s.banco.fazer('UPDATE casas SET link_versao = ?', copia); // voltou a cópia
  s.relogio.t += 1000; await trocar();
  assert.equal((await navegador(s).ver(vazado)).status, 403);
});

test('miúdos: aviso forjado, cookie da tela renovado, noite certa de madrugada, resposta antiga ao alcance', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s, { limite: 500 });
  assert.doesNotMatch((await casa.p.ver('/painel?ok=constructor')).texto, /native code/);
  assert.match((await casa.bar.ver('/tela/codigo')).h.get('set-cookie') || '', /casa=.*Max-Age=5184000/);
  s.relogio.t = Date.parse('2027-02-27T00:30:00-03:00');
  assert.match((await casa.p.ver(`/painel/casa/${casa.id}`)).texto, /name="noite" min="2027-02-26" required value="2027-02-26"/);
  for (let i = 0; i < 150; i++) s.banco.fazer('INSERT INTO respostas(casa, noite, navegador, cumpriu, criada_em) VALUES(?,?,?,1,?)', casa.id, '2027-02-26', 'n' + i, i);
  assert.match((await casa.p.ver(`/painel/casa/${casa.id}`)).texto, /resposta\/1\/apagar/);
});

test('atrás de proxy, a conexão ociosa dura mais que a do proxy (evita 502)', (t) => {
  const banco = require('../src/banco').abrirBanco(':memory:');
  const app = require('../src/app').criarApp({ cfg: lerConfig({ PROXIES: '1' }), banco });
  t.after(() => { app.emit('close'); banco.fechar(); });
  assert.ok(app.keepAliveTimeout > 60000);
});
