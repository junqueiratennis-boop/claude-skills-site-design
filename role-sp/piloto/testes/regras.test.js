'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('../src/regras');
const { aplicarRetencao } = require('../src/banco');
const { SEXTA_22H, subir, navegador, casaPronta, chegar } = require('./apoio');

test('a noite vira ao meio-dia de São Paulo', () => {
  const n = (s) => R.noiteDe(Date.parse(s));
  assert.equal(n('2027-02-26T11:59:59-03:00'), '2027-02-25');
  assert.equal(n('2027-02-26T12:00:00-03:00'), '2027-02-26');
  assert.equal(n('2027-02-27T04:00:00-03:00'), '2027-02-26');
  assert.equal(n('2027-02-27T11:59:59-03:00'), '2027-02-26');
  assert.equal(n('2027-03-01T03:00:00-03:00'), '2027-02-28');
  assert.equal(n('2027-01-01T03:00:00-03:00'), '2026-12-31');
});

test('código: aceita a janela atual e uma anterior, recusa o resto', () => {
  const cofre = R.criarCofre('x'.repeat(40)), casa = { id: 'aaaaaaaa', link_versao: 1 };
  const t0 = Math.floor(SEXTA_22H / 30000) * 30000;
  const cod = R.criarCodigo(cofre, casa, t0, 30);
  const em = (s, c = casa, k = cod, co = cofre) => R.conferirCodigo(co, c, k, t0 + s * 1000, 30);
  assert.equal(em(0), 'ok'); assert.equal(em(59), 'ok');
  assert.equal(em(60), 'vencido'); assert.equal(em(-1), 'invalido');
  assert.equal(em(0, { ...casa, id: 'bbbbbbbb' }), 'invalido');
  assert.equal(em(0, { ...casa, link_versao: 2 }), 'invalido');
  assert.equal(em(0, casa, cod, R.criarCofre('y'.repeat(40))), 'invalido');
  const [j, mac] = cod.split('.');
  assert.equal(em(0, casa, `${(parseInt(j, 36) + 1).toString(36)}.${mac}`), 'invalido');
  assert.equal(em(0, casa, `${j}.${(mac[0] === 'A' ? 'B' : 'A') + mac.slice(1)}`), 'invalido');
  for (const x of ['', null, 'abc', `${j}.`, cod + 'x']) assert.equal(em(0, casa, x), 'invalido');
});

test('pela rede: código vencido, falsificado e de outra casa', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const a = await casaPronta(s);
  const b = await casaPronta(s, { nome: 'Adega Modelo', p: a.p });
  const n = navegador(s);
  const velho = a.codigo();
  assert.equal((await n.ver(velho.replace(a.id, b.id))).status, 403);
  assert.equal((await n.ver(velho.slice(0, -4) + 'AAAA')).status, 403);
  s.relogio.t += 61000;
  const r = await n.ver(velho);
  assert.equal(r.status, 410); assert.match(r.texto, /venceu/);
  assert.equal((await n.ver(`/casa/${a.id}`)).status, 403);
  // visita à casa A não abre a casa B
  await chegar(s, a, n);
  assert.equal((await n.mandar(`/casa/${b.id}/resposta`, { cumpriu: 'sim' })).status, 403);
  assert.equal(s.banco.um('SELECT count(*) n FROM respostas').n, 0);
});

test('uma resposta por navegador, casa e noite, mesmo relendo o código', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s);
  const n = await chegar(s, casa);
  assert.match(n.tela.texto, /roda de samba/);
  // dois envios ao mesmo tempo contam um
  const rs = await Promise.all([n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' }), n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'nao' })]);
  assert.deepEqual(rs.map((r) => r.status).sort(), [303, 409]);
  await n.ver(casa.codigo());
  assert.equal((await n.ver(`/casa/${casa.id}`)).status, 409);
  assert.equal(s.banco.um('SELECT count(*) n FROM respostas').n, 1);
  // outra noite, vale de novo
  s.relogio.t += R.DIA_MS;
  await casa.p.ver('/painel/entrar'); await casa.p.mandar('/painel/entrar', { senha: s.cfg.senha }); await casa.p.ver('/painel');
  await casa.p.mandar(`/painel/casa/${casa.id}/promessa`, { noite: '2027-02-27', hora: '20:00', texto: 'outra' });
  await chegar(s, casa, n);
  assert.equal((await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' })).status, 303);
});

test('leu antes do meio-dia e respondeu depois: conta para a noite que passou', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s);
  s.relogio.t = Date.parse('2027-02-27T11:55:00-03:00');
  const n = await chegar(s, casa);
  s.relogio.t += 10 * 60000;
  assert.equal((await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' })).status, 303);
  assert.equal(s.banco.um('SELECT noite FROM respostas').noite, '2027-02-26');
  const m = await navegador(s); await m.ver(casa.codigo());
  assert.match((await m.ver(`/casa/${casa.id}`)).texto, /Sem promessa hoje/);
});

test('18+, prazo da visita, limite da noite e link revogado', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s, { limite: 1 });
  const n = navegador(s);
  await n.ver(casa.codigo());
  const tela = await n.ver(`/casa/${casa.id}`);
  assert.match(tela.texto, /18 anos/); assert.doesNotMatch(tela.texto, /roda de samba/);
  await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' }); // pulou a idade
  assert.equal((await n.mandar(`/casa/${casa.id}/idade`, { maior: 'nao' })).status, 403);
  assert.equal(s.banco.um('SELECT count(*) n FROM respostas').n, 0);
  const atrasado = await chegar(s, casa);
  const a = await chegar(s, casa), b = await chegar(s, casa);
  assert.equal((await a.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'nao' })).status, 303);
  const r = await b.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' });
  assert.equal(r.status, 409); assert.match(r.texto, /completas/);
  assert.match((await casa.bar.ver('/tela')).texto, /completas/);
  await casa.p.mandar(`/painel/casa/${casa.id}/limite`, { limite: 9 });
  s.relogio.t += R.VISITA_MS + 1;
  assert.equal((await atrasado.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' })).status, 403);
  const c = await chegar(s, casa);
  const cod = casa.codigo();
  await casa.p.mandar(`/painel/casa/${casa.id}/link`, { acao: 'revogar' });
  assert.equal((await c.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' })).status, 403);
  assert.equal((await navegador(s).ver(cod)).status, 403);
  assert.equal((await casa.bar.ver('/tela/codigo')).status, 403);
  assert.equal((await casa.bar.ver(casa.link)).status, 403);
});

test('votação: valida, conta um por navegador, troca e encerra só por quem criou', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const dono = navegador(s); await dono.ver('/');
  const criar = (lugares, dia = '2027-02-27') => dono.mandar('/votacao', [...lugares.map((l) => ['lugar', l]), ['dia', dia]]);
  assert.equal((await criar(['Bar Exemplo'])).status, 422);
  assert.equal((await criar(['a', 'A'])).status, 422);
  assert.equal((await criar(['a', 'b', 'c', 'd'])).status, 422);
  assert.equal((await criar(['a', 'x'.repeat(61)])).status, 422);
  for (const d of ['2027-02-20', '2027-02-30', '2028-01-01', '']) assert.equal((await criar(['a', 'b'], d)).status, 422);
  const url = (await criar(['Bar Exemplo', 'Adega Modelo'])).para.split('?')[0];
  const pagina = await dono.ver(url);
  const secreto = /value="([^"]+\/organizar\/[^"]+)"/.exec(pagina.texto)[1];

  const amigo = navegador(s);
  const vista = await amigo.ver(url);
  assert.doesNotMatch(vista.texto, /organizar|Encerrar/);
  assert.equal((await amigo.mandar(url + '/voto', { opcao: '2' })).status, 422);
  await amigo.mandar(url + '/voto', { opcao: '0' });
  await amigo.mandar(url + '/voto', { opcao: '0' });
  await amigo.mandar(url + '/voto', { opcao: '1' });
  assert.deepEqual(s.banco.todos('SELECT opcao FROM votos').map((v) => v.opcao), [1]);
  assert.equal(s.banco.um("SELECT n FROM totais WHERE nome = 'votos'").n, 1);
  assert.equal((await amigo.mandar(url + '/encerrar')).status, 403);
  assert.equal((await amigo.mandar(url + '/apagar')).status, 403);
  assert.equal((await amigo.ver(url + '/organizar/' + 'A'.repeat(24))).status, 404);

  const outro = navegador(s); // organizador em outro aparelho
  assert.equal((await outro.ver(secreto)).para, url);
  await outro.ver(url);
  await outro.mandar(url + '/encerrar');
  await amigo.mandar(url + '/voto', { opcao: '0' });
  assert.match((await amigo.ver(url)).texto, /Deu Adega Modelo/);
  assert.equal(s.banco.um('SELECT opcao FROM votos').opcao, 1);
  assert.equal((await outro.mandar(url + '/apagar')).status, 200);
  assert.equal(s.banco.um('SELECT count(*) n FROM votos').n, 0);
  assert.equal((await amigo.ver(url)).status, 404);
});

test('votação fecha sozinha ao meio-dia seguinte', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const n = navegador(s); await n.ver('/');
  const url = (await n.mandar('/votacao', [['lugar', 'a'], ['lugar', 'b'], ['dia', '2027-02-26']])).para.split('?')[0];
  await n.ver(url);
  s.relogio.t = Date.parse('2027-02-27T12:00:00-03:00');
  await n.mandar(url + '/voto', { opcao: '0' });
  assert.match((await n.ver(url)).texto, /Encerrada sem votos/);
});

test('retenção: solta a marca do navegador e apaga no prazo', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s);
  const n = await chegar(s, casa);
  await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' });
  await n.ver(`/relato/${casa.id}`); await n.mandar(`/relato/${casa.id}`, { texto: 'x' });
  await n.ver('/'); await n.mandar('/votacao', [['lugar', 'a'], ['lugar', 'b'], ['dia', '2027-02-26']]);
  const conta = (q) => s.banco.um(`SELECT count(*) n FROM ${q}`).n;
  const passar = (d) => aplicarRetencao(s.banco, s.cfg, SEXTA_22H + d * R.DIA_MS);
  passar(1); assert.equal(conta('respostas WHERE navegador IS NOT NULL'), 1);
  passar(2); assert.equal(conta('respostas WHERE navegador IS NOT NULL'), 0); assert.equal(conta('respostas'), 1);
  passar(7); assert.equal(conta('votacoes'), 1); passar(8); assert.equal(conta('votacoes'), 0);
  passar(90); assert.equal(conta('respostas'), 1); passar(91); assert.equal(conta('respostas'), 0); assert.equal(conta('promessas'), 0);
  passar(180); assert.equal(conta('relatos'), 1); passar(181); assert.equal(conta('relatos'), 0);
});
