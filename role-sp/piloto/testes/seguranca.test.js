'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const { lerConfig } = require('../src/config');
const { subir, navegador, socio, casaPronta, chegar } = require('./apoio');

const PROD = { NODE_ENV: 'production', URL_PUBLICA: 'https://piloto.exemplo.invalid', SEGREDO: 'k7Qz1xWv9Lm3Tn5Rb8Yc2Hd4Jf6Gs0PaEuIoKq', SENHA_PAINEL: 'cavalo-pilha-grampo-7', SENHA_RELATOS: 'outra-frase-comprida-3', CONTATO: 'a@exemplo.invalid', BANCO: '/x/y.db', PROXIES: '1' };
const XSS = '<script>alert(1)</script>"\'><img src=x onerror=alert(1)>';

test('produção não inicia sem segredos', () => {
  assert.doesNotThrow(() => lerConfig(PROD));
  for (const k of Object.keys(PROD).filter((k) => k !== 'NODE_ENV')) assert.throws(() => lerConfig({ ...PROD, [k]: '' }), new RegExp(k));
  assert.throws(() => lerConfig({ ...PROD, SEGREDO: 'curto' }), /SEGREDO/);
  assert.throws(() => lerConfig({ ...PROD, SEGREDO: 'a'.repeat(40) }), /SEGREDO/);
  assert.throws(() => lerConfig({ ...PROD, SENHA_PAINEL: '12345' }), /SENHA/);
  assert.throws(() => lerConfig({ ...PROD, URL_PUBLICA: 'http://x.invalid' }), /https/);
  try { lerConfig({ ...PROD, SEGREDO: 'curto-e-secreto' }); } catch (e) { assert.doesNotMatch(e.message, /curto-e-secreto/); }
});

test('CSRF: sem token, token alheio, outra origem', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const p = await socio(s), outro = navegador(s);
  await outro.ver('/');
  const d = { nome: 'Bar Exemplo', limite: 5 };
  assert.equal((await p.mandar('/painel/casas', { ...d, csrf: '' })).status, 403);
  assert.equal((await p.mandar('/painel/casas', { ...d, csrf: outro.csrf })).status, 403);
  assert.equal((await p.mandar('/painel/casas', d, { origin: 'https://mal.invalid' })).status, 403);
  assert.equal((await p.mandar('/painel/casas', d, { origin: 'null' })).status, 403);
  assert.equal((await p.mandar('/painel/casas', d, { 'sec-fetch-site': 'cross-site' })).status, 403);
  assert.equal(s.banco.um('SELECT count(*) n FROM casas').n, 0);
  assert.equal((await p.mandar('/painel/casas', d, { origin: s.cfg.url })).status, 303);
  const sem = navegador(s); // cookies bloqueados
  assert.equal((await sem.mandar('/votacao', { lugar: 'a' })).status, 403);
});

test('XSS: tudo que alguém digita sai escapado', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s, { nome: XSS.slice(0, 60), promessa: XSS });
  const n = await chegar(s, casa);
  await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim', comentario: XSS });
  await n.ver(`/relato/${casa.id}`); await n.mandar(`/relato/${casa.id}`, { texto: XSS, contato: XSS });
  await n.ver('/');
  const falhou = await n.mandar('/votacao', [['lugar', XSS], ['dia', XSS]]);
  const v = (await n.mandar('/votacao', [['lugar', XSS.slice(0, 50)], ['lugar', 'b'], ['dia', '2027-02-27']])).para;
  const paginas = [n.tela, falhou, await n.ver(v), await casa.bar.ver('/tela'), await n.ver(`/relato/${casa.id}`),
    ...await Promise.all(['/painel', `/painel/casa/${casa.id}`].map((x) => casa.p.ver(x))), (await socio(s, '/relatos')).pagina];
  for (const x of paginas) {
    assert.doesNotMatch(x.texto, /<script>|<img|onerror=alert\(1\)>/);
    assert.match(x.texto, /&lt;script&gt;/);
    assert.match(x.h.get('content-security-policy'), /default-src 'none'; style-src 'self'; script-src 'self'/);
    assert.doesNotMatch(x.texto, / style=| on\w+="/);
  }
});

test('comentário e relato não aparecem fora do painel', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s);
  const n = await chegar(s, casa);
  await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'nao', comentario: 'SEGREDO1' });
  await n.ver(`/relato/${casa.id}`); await n.mandar(`/relato/${casa.id}`, { texto: 'SEGREDO2', contato: 'SEGREDO3' });
  const m = await chegar(s, casa);
  for (const x of [m.tela, await casa.bar.ver('/tela'), await casa.bar.ver('/tela/codigo'), await n.ver(`/casa/${casa.id}?feito`), await n.ver(`/relato/${casa.id}`), await n.ver('/')]) assert.doesNotMatch(x.texto, /SEGREDO\d/);
  // o relato vive separado da resposta: nem no CSV, nem na página da casa
  assert.doesNotMatch((await casa.p.ver('/painel/respostas.csv')).texto, /SEGREDO[23]/);
  assert.doesNotMatch((await casa.p.ver(`/painel/casa/${casa.id}`)).texto, /SEGREDO[23]/);
  assert.match((await socio(s, '/relatos')).pagina.texto, /SEGREDO2/);
});

test('painel fechado sem senha; senha errada trava; sessão vence e sai', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const n = navegador(s); await n.ver('/painel/entrar');
  for (const x of ['/painel', '/painel/respostas.csv', '/painel/casa/aaaaaaaa']) assert.equal((await n.ver(x)).para, '/painel/entrar');
  for (const x of ['/painel/casas', '/painel/apagar-tudo', '/painel/sair']) assert.equal((await n.mandar(x, { confirma: 'APAGAR' })).status, 403);
  const p = await socio(s);
  const velho = p.jarro.get('painel/');
  assert.match(velho.cru, /HttpOnly; SameSite=Strict/);
  await p.mandar('/painel/sair');
  p.jarro.set('painel/', velho);
  assert.equal((await p.ver('/painel')).para, '/painel/entrar');
  const q = await socio(s);
  s.relogio.t += 12 * 3600000 + 1;
  assert.equal((await q.ver('/painel')).para, '/painel/entrar');
  await n.ver('/painel/entrar');
  let r;
  for (let i = 0; i < 8; i++) { r = await n.mandar('/painel/entrar', { senha: 'errada' }); assert.equal(r.status, 401); }
  r = await n.mandar('/painel/entrar', { senha: s.cfg.senha });
  assert.equal(r.status, 429); assert.ok(Number(r.h.get('retry-after')) > 0);
});

test('limites de taxa e tamanho', async (t) => {
  const s = await subir({ limites: { criar: [2, 3600], votar: [3, 600] } }); t.after(s.fechar);
  const n = navegador(s); await n.ver('/');
  const criar = () => n.mandar('/votacao', [['lugar', 'a'], ['lugar', 'b'], ['dia', '2027-02-27']]);
  const v = (await criar()).para.split('?')[0]; await criar();
  assert.equal((await criar()).status, 429);
  for (const e of [303, 303, 303, 429]) assert.equal((await n.mandar(v + '/voto', { opcao: '0' })).status, e);
  s.relogio.t += 601000;
  assert.equal((await n.mandar(v + '/voto', { opcao: '0' })).status, 303);
  assert.equal((await n.mandar('/votacao', { lugar: 'x'.repeat(20000) })).status, 413);
  assert.equal((await n.pedir('/votacao', { metodo: 'POST', corpo: '{}', h: { 'content-type': 'application/json' } })).status, 415);
  const casa = await casaPronta(s); const c = await chegar(s, casa);
  assert.equal((await c.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim', comentario: 'é'.repeat(281) })).status, 422);
  assert.equal((await c.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'talvez' })).status, 422);
  assert.equal((await c.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim', comentario: '🎉'.repeat(280) })).status, 303);
  // corpo sem tamanho declarado também é cortado
  const { hostname, port } = new URL(s.base);
  const volta = await new Promise((ok) => {
    const k = net.connect(port, hostname, () => { k.write('POST /votacao HTTP/1.1\r\nHost: x\r\nContent-Type: application/x-www-form-urlencoded\r\nTransfer-Encoding: chunked\r\n\r\n'); for (let i = 0; i < 5; i++) k.write('1000\r\n' + 'a'.repeat(4096) + '\r\n'); });
    let d = ''; k.on('data', (x) => { d += x; }); k.on('close', () => ok(d)); k.on('error', () => {});
  });
  assert.match(volta, /^HTTP\/1\.1 413/);
});

test('produção: cookies presos, HSTS, proxy confiável e nenhum IP no banco', async (t) => {
  const s = await subir({ env: PROD, limites: { criar: [1, 3600] } }); t.after(s.fechar);
  const de = (ip) => navegador(s, { 'x-forwarded-for': ip });
  const criar = async (n) => { await n.ver('/'); return (await n.mandar('/votacao', [['lugar', 'a'], ['lugar', 'b'], ['dia', '2027-02-27']])).status; };
  const a = de('9.9.9.9, 203.0.113.7');
  assert.equal(await criar(a), 303);
  assert.equal(await criar(de('1.2.3.4, 203.0.113.7')), 429, 'IP inventado pelo cliente não engana');
  assert.equal(await criar(de('203.0.113.8')), 303);
  assert.equal(await criar(de('2001:db8:1:2::1')), 303);
  assert.equal(await criar(de('2001:0db8:1:2:9::5')), 429, 'mesmo /64');
  const r = await a.ver('/');
  assert.match(r.h.get('strict-transport-security'), /max-age/);
  for (const c of a.jarro.values()) { assert.match(c.nome, /^__(Host|Secure)-/); assert.match(c.cru, /HttpOnly; SameSite=Lax; .*Secure/); }
  const tudo = s.banco.todos("SELECT name FROM sqlite_master WHERE type = 'table'").map((x) => JSON.stringify(s.banco.todos(`SELECT * FROM ${x.name}`))).join();
  assert.doesNotMatch(tudo, /203\.0\.113|2001:db8/);
  for (const c of a.jarro.values()) assert.ok(!tudo.includes(c.valor), 'cookie em claro no banco');
  assert.match((await a.ver('/painel/entrar')).texto, /Senha/); assert.doesNotMatch((await a.ver('/')).texto, /exemplo\.invalid\/v|SENHA/);
});

test('caminhos tortos não derrubam nem vazam', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const n = navegador(s);
  for (const x of ['/e/../src/app.js', '/e/%2e%2e/servidor.js', '/e/constructor', '/__proto__', '/v/AAAA', '/c/%00/x', "/v/' OR 1=1--", '/%', '/tela/aaaaaaaa/x']) assert.equal((await n.ver(x)).status, 404, x);
  assert.equal((await n.ver('/tela')).status, 403);
  assert.equal((await n.ver('/votacao')).status, 405);
  assert.equal((await n.pedir('/', { metodo: 'DELETE' })).status, 405);
  assert.equal((await n.ver('/saude')).texto, 'ok');
});
