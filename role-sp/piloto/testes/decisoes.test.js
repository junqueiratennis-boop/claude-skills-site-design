'use strict';
// Decisões 31 a 34, depois da auditoria.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync, readdirSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const R = require('../src/regras');
const { lerConfig } = require('../src/config');
const { abrirBanco } = require('../src/banco');
const { SEXTA_22H, subir, navegador, casaPronta, chegar, socio } = require('./apoio');

const conta = (s, onde = '1') => s.banco.um(`SELECT count(*) n FROM respostas WHERE ${onde}`).n;
const responder = (n, casa, d = {}) => n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim', ...d });

test('um código vazado para um script grava só o teto', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s, { limite: 1000 });
  const rs = await Promise.all(Array.from({ length: 100 }, async () => (await responder(await chegar(s, casa), casa)).status));
  assert.equal(conta(s), 10);
  assert.equal(rs.filter((x) => x === 303 ).length >= 10, true);
  // visitas já abertas continuam presas ao código de origem, mesmo quando a tela já trocou
  const abertas = []; s.relogio.t += 30000;
  for (let i = 0; i < 15; i++) abertas.push(await chegar(s, casa));
  s.relogio.t += 5 * 60000;
  await Promise.all(abertas.map((n) => responder(n, casa)));
  assert.equal(conta(s), 20);
  // e o próximo código aceita gente nova
  assert.equal((await responder(await chegar(s, casa), casa)).status, 303);
  assert.equal(conta(s), 21);
});

test('quem passa do teto não perde o que escreveu, nem relendo o código', async (t) => {
  const s = await subir({ env: { TETO_CODIGO: '1' } }); t.after(s.fechar);
  const casa = await casaPronta(s);
  const a = await chegar(s, casa), b = await chegar(s, casa);
  await responder(a, casa);
  const comentario = 'Só começou às 22h "e" <meia>. ' + '🎉'.repeat(240);
  const r = await responder(b, casa, { cumpriu: 'nao', comentario });
  assert.equal(r.status, 429);
  assert.match(r.texto, /Muita gente respondendo\. Leia o código de novo em instantes\./);
  const guardou = (x) => { assert.match(x.texto, /Só começou às 22h &quot;e&quot; &lt;meia&gt;/); assert.match(x.texto, /value="nao" checked/); };
  guardou(r);
  const cheio = await navegador(s).ver(casa.codigo()); // avisa antes de a pessoa escrever
  assert.equal(cheio.status, 429); assert.match(cheio.texto, /Muita gente respondendo/); assert.match(cheio.texto, /\/relato\//);
  s.relogio.t += 30000;
  await b.ver(casa.codigo());
  const volta = await b.ver(`/casa/${casa.id}`);
  guardou(volta); assert.ok(volta.texto.includes(`action="/casa/${casa.id}/resposta"`));
  assert.equal((await responder(b, casa, { cumpriu: 'nao', comentario })).status, 303);
  assert.ok(![...b.jarro.keys()].some((k) => k.includes('rascunho')), 'rascunho some depois do envio');
  assert.equal(s.banco.um('SELECT comentario FROM respostas WHERE cumpriu = 0').comentario, comentario);
});

test('vazão: 300 pessoas em 4 horas, ninguém barrado e nenhum alerta', async (t) => {
  const s = await subir({ agora: Date.parse('2027-02-26T20:00:00-03:00') }); t.after(s.fechar);
  const casa = await casaPronta(s, { limite: s.cfg.limiteNoite });
  let x = 7; const sorte = () => (x = (x * 48271) % 2147483647) / 2147483647;
  const t0 = s.relogio.t, fila = [];
  for (let i = 0; i < 300; i++) { const n = navegador(s), em = Math.floor(t0 + sorte() * 4 * 3600000); fila.push([em, 'le', n], [em + 40000, 'envia', n]); }
  fila.sort((a, b) => a[0] - b[0]);
  for (const [em, o, n] of fila) {
    s.relogio.t = em;
    if (o === 'le') await chegar(s, casa, n); else assert.equal((await responder(n, casa)).status, 303);
  }
  assert.equal(conta(s), 300);
  assert.equal(s.banco.um('SELECT conferir FROM promessas').conferir, 0);
});

test('pico marca a noite para conferir; sócio libera ou descarta; pico novo volta a marcar', async (t) => {
  const s = await subir({ env: { TETO_CODIGO: '3', PICO_10MIN: '5' } }); t.after(s.fechar);
  const casa = await casaPronta(s);
  const estado = () => s.banco.um('SELECT conferir FROM promessas').conferir;
  const mais = async () => responder(await chegar(s, casa), casa);
  const pagina = async () => (await casa.p.ver(`/painel/casa/${casa.id}`)).texto;
  const decidir = (x) => casa.p.mandar(`/painel/casa/${casa.id}/noite/2027-02-26/${x}`);
  await mais(); await mais(); assert.equal(estado(), 0); assert.doesNotMatch(await pagina(), /Conferir/);
  await mais(); assert.equal(estado(), 1, 'um código chegou ao teto');
  assert.match(await pagina(), /Conferir[\s\S]*3 respostas[\s\S]*5 em 10 minutos/);
  assert.match((await casa.p.ver('/painel')).texto, /Conferir/);
  assert.match((await casa.p.ver('/painel/respostas.csv')).texto, /;"conferir"/);
  await decidir('liberar'); assert.equal(estado(), 2);
  assert.match((await casa.p.ver('/painel/respostas.csv')).texto, /;"liberada"/);
  s.relogio.t += 1000; for (let i = 0; i < 5; i++) { s.relogio.t += 30000; await mais(); }
  assert.equal(estado(), 2, 'cinco em 10 minutos ainda é normal');
  s.relogio.t += 30000; await mais(); assert.equal(estado(), 1, 'a sexta passa do pico');
  await decidir('descartar'); s.relogio.t += 30000; await mais(); assert.equal(estado(), 3);
  assert.match(await pagina(), /Descartada/); assert.match((await casa.p.ver('/painel/respostas.csv')).texto, /;"descartada"/);
  assert.equal((await casa.p.mandar(`/painel/casa/${casa.id}/noite/2027-02-25/liberar`)).status, 404);
});

test('hora da promessa: madrugada pertence à noite anterior', () => {
  const em = (n, h) => new Date(R.inicioPromessa(n, h)).toISOString();
  assert.equal(em('2027-02-26', '20:00'), '2027-02-26T23:00:00.000Z');
  assert.equal(em('2027-02-26', '00:30'), '2027-02-27T03:30:00.000Z');
  assert.equal(em('2027-02-28', '01:00'), '2027-03-01T04:00:00.000Z');
  assert.equal(em('2027-02-26', '12:00'), '2027-02-26T15:00:00.000Z');
  assert.equal(em('2027-02-26', '11:59'), '2027-02-27T14:59:00.000Z');
});

test('só responde depois da hora; relato funciona sempre', async (t) => {
  const s = await subir(); t.after(s.fechar); // 22h
  const casa = await casaPronta(s, { hora: '00:30' });
  assert.match((await casa.bar.ver('/tela')).texto, /a partir da 0h30/);
  assert.equal(JSON.parse((await casa.bar.ver('/tela/codigo')).texto).estado, 'cedo');
  const n = navegador(s); await n.ver(casa.codigo());
  const r = await n.ver(`/casa/${casa.id}`);
  assert.equal(r.status, 403); assert.match(r.texto, /a partir da 0h30/); assert.match(r.texto, /\/relato\//);
  n.csrf = (await n.ver(`/relato/${casa.id}`)) && n.csrf;
  assert.equal((await n.mandar(`/casa/${casa.id}/idade`, { maior: 'sim' })).status, 403);
  assert.equal((await responder(n, casa)).status, 403); assert.equal(conta(s), 0);
  assert.equal((await n.mandar(`/relato/${casa.id}`, { texto: 'x' })).status, 200);
  assert.equal(s.banco.um('SELECT com_codigo FROM relatos').com_codigo, 1);
  s.relogio.t = Date.parse('2027-02-27T00:29:59-03:00'); await n.ver(casa.codigo());
  assert.equal((await n.ver(`/casa/${casa.id}`)).status, 403);
  s.relogio.t += 1000;
  assert.equal((await responder(await chegar(s, casa, n), casa)).status, 303);
  assert.equal(s.banco.um('SELECT noite FROM respostas').noite, '2027-02-26');
  for (const hora of ['', '24:00', '9:00', '20:60', '<b>']) assert.equal((await casa.p.mandar(`/painel/casa/${casa.id}/promessa`, { noite: '2027-02-27', hora, texto: 'a' })).status, 422);
});

test('sem promessa ou com a noite cheia, o código ainda leva ao relato', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s, { promessa: null });
  const e = JSON.parse((await casa.bar.ver('/tela/codigo')).texto);
  assert.equal(e.estado, 'vazio'); assert.ok(e.d.length > 100);
  const n = navegador(s); await n.ver(casa.codigo());
  assert.match((await n.ver(`/casa/${casa.id}`)).texto, /\/relato\//);
});

test('relatos: senha própria; painel só sabe que há relato novo', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s), n = navegador(s);
  assert.doesNotMatch((await casa.p.ver('/painel')).texto, /relato de segurança novo/);
  await n.ver(`/relato/${casa.id}`); await n.mandar(`/relato/${casa.id}`, { texto: 'SIGILO', contato: 'CONTATO-X' });
  await casa.p.mandar('/painel/casas', { nome: 'Adega Modelo', limite: 5 });
  const painel = (await casa.p.ver('/painel')).texto, daCasa = (await casa.p.ver(`/painel/casa/${casa.id}`)).texto;
  assert.match(painel, /Há relato de segurança novo/);
  for (const x of [painel, daCasa, (await casa.p.ver('/painel/respostas.csv')).texto]) assert.doesNotMatch(x, /SIGILO|CONTATO-X/);
  assert.doesNotMatch(daCasa, /relato de segurança novo/i, 'não diz qual casa');
  assert.equal((await casa.p.ver('/relatos')).para, '/relatos/entrar');
  assert.equal((await casa.p.mandar('/relatos/1/apagar')).status, 403);
  await casa.p.ver('/relatos/entrar');
  assert.equal((await casa.p.mandar('/relatos/entrar', { senha: s.cfg.senha })).status, 401);
  // cookie do painel com o nome do outro também não abre
  const ck = casa.p.jarro.get('painel/'); casa.p.jarro.set('relatos/', { ...ck, nome: 'relatos' });
  assert.equal((await casa.p.ver('/relatos')).para, '/relatos/entrar');

  // apagar a casa ou tudo pelo painel não some com o relato
  await casa.p.ver('/painel');
  assert.equal((await casa.p.mandar(`/painel/casa/${casa.id}/apagar`, { confirma: 'APAGAR' })).status, 303);
  await casa.p.mandar('/painel/apagar-tudo', { confirma: 'APAGAR' });
  const r = await socio(s, '/relatos');
  assert.match(r.pagina.texto, /Bar Exemplo[\s\S]*SIGILO[\s\S]*CONTATO-X/);
  assert.equal((await r.ver('/painel')).para, '/painel/entrar', 'senha de relatos não abre o painel');
  assert.doesNotMatch((await casa.p.ver('/painel')).texto, /relato de segurança novo/, 'já foi lido');
  await r.ver('/relatos');
  assert.equal((await r.mandar('/relatos/1/apagar')).para, '/relatos?ok=apagado');
  assert.match((await r.ver('/relatos')).texto, /Nenhum relato/);
  await r.mandar('/relatos/sair'); assert.equal((await r.ver('/relatos')).para, '/relatos/entrar');
});

test('SENHA_RELATOS: obrigatória, forte e diferente em produção', () => {
  const P = { NODE_ENV: 'production', URL_PUBLICA: 'https://x.invalid', SEGREDO: 'k7Qz1xWv9Lm3Tn5Rb8Yc2Hd4Jf6Gs0PaEuIoKq', SENHA_PAINEL: 'cavalo-pilha-grampo-7', SENHA_RELATOS: 'outra-frase-comprida-3', CONTATO: 'a@x.invalid', BANCO: '/x/y.db', PROXIES: '1' };
  assert.doesNotThrow(() => lerConfig(P));
  for (const x of ['', 'curta', P.SENHA_PAINEL, P.SEGREDO, 'relatos-de-teste']) assert.throws(() => lerConfig({ ...P, SENHA_RELATOS: x }), /SENHA_RELATOS/, x);
});

test('privacidade fala das cópias e de quem lê relatos', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const x = (await navegador(s).ver('/privacidade')).texto;
  assert.match(x, /[Cc]ópias[\s\S]*30 dias/); assert.match(x, /senha própria/);
});

test('restaurar: revoga os links, exige servidor parado e guarda o banco trocado', async (t) => {
  const pasta = mkdtempSync(join(tmpdir(), 'vingou-')); t.after(() => rmSync(pasta, { recursive: true }));
  const banco = join(pasta, 'b.db'), copia = join(pasta, 'copia.db');
  const rodar = (nome, ...a) => spawnSync(process.execPath, [`scripts/${nome}.js`, ...a], { cwd: join(__dirname, '..'), env: { ...process.env, BANCO: banco }, encoding: 'utf8' });
  let s = await subir({ caminho: banco });
  const casa = await casaPronta(s);
  await responder(await chegar(s, casa), casa);
  const aberta = await chegar(s, casa);
  assert.equal(rodar('copia', copia).status, 0);
  await casa.p.mandar('/painel/apagar-tudo', { confirma: 'APAGAR' });
  const ligado = rodar('restaurar', copia);
  assert.equal(ligado.status, 1); assert.match(ligado.stderr, /Pare o servidor/);
  assert.equal(s.banco.um('SELECT count(*) n FROM casas').n, 0, 'nada mudou');
  await s.fechar();
  const r = rodar('restaurar', copia);
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /1 link/);
  assert.equal(readdirSync(pasta).filter((f) => f.startsWith('b.db.antes-')).length, 1);
  s = await subir({ caminho: banco });
  assert.equal(conta(s), 1);
  assert.equal((await navegador(s).ver(casa.link.replace(/^http:\/\/[^/]+/, s.base))).status, 403);
  const p = await socio(s);
  assert.match((await p.ver(`/painel/casa/${casa.id}`)).texto, /Nenhum link ativo/);
  await p.mandar(`/painel/casa/${casa.id}/link`, { acao: 'gerar' });
  const n = navegador(s); for (const [k, v] of aberta.jarro) n.jarro.set(k, v);
  assert.equal((await n.ver(`/casa/${casa.id}`)).status, 403, 'visita antiga caiu');
  // cópia ruim não troca nada
  writeFileSync(join(pasta, 'lixo.db'), 'isto não é um banco'.repeat(100));
  await s.fechar();
  assert.equal(rodar('restaurar', join(pasta, 'lixo.db')).status, 1);
  assert.equal(rodar('restaurar', banco).status, 1);
  const d = new DatabaseSync(banco); assert.equal(d.prepare('SELECT count(*) n FROM respostas').get().n, 1); d.close();
});

test('banco da versão 1 é atualizado sem perder nada', (t) => {
  const pasta = mkdtempSync(join(tmpdir(), 'vingou-')); t.after(() => rmSync(pasta, { recursive: true }));
  const caminho = join(pasta, 'v1.db');
  const v = new DatabaseSync(caminho);
  v.exec(`CREATE TABLE casas(id TEXT PRIMARY KEY, nome TEXT NOT NULL, ficticia INTEGER NOT NULL DEFAULT 0, limite INTEGER NOT NULL, link_versao INTEGER NOT NULL DEFAULT 0, link_ativo INTEGER NOT NULL DEFAULT 0, criada_em INTEGER NOT NULL) STRICT;
CREATE TABLE promessas(id INTEGER PRIMARY KEY, casa TEXT NOT NULL REFERENCES casas(id) ON DELETE CASCADE, noite TEXT NOT NULL, texto TEXT NOT NULL, UNIQUE(casa, noite)) STRICT;
CREATE TABLE respostas(id INTEGER PRIMARY KEY, casa TEXT NOT NULL, noite TEXT NOT NULL, navegador TEXT, cumpriu INTEGER NOT NULL CHECK(cumpriu IN (0,1)), comentario TEXT, criada_em INTEGER NOT NULL, UNIQUE(casa, noite, navegador), FOREIGN KEY(casa, noite) REFERENCES promessas(casa, noite) ON DELETE CASCADE) STRICT;
CREATE TABLE relatos(id INTEGER PRIMARY KEY, casa TEXT NOT NULL REFERENCES casas(id) ON DELETE CASCADE, noite TEXT NOT NULL, texto TEXT NOT NULL, contato TEXT, com_codigo INTEGER NOT NULL, criado_em INTEGER NOT NULL) STRICT;
CREATE TABLE votacoes(id TEXT PRIMARY KEY, dia TEXT NOT NULL, lugares TEXT NOT NULL, encerrada INTEGER NOT NULL DEFAULT 0) STRICT;
CREATE TABLE votos(votacao TEXT NOT NULL REFERENCES votacoes(id) ON DELETE CASCADE, navegador TEXT NOT NULL, opcao INTEGER NOT NULL, PRIMARY KEY(votacao, navegador)) STRICT, WITHOUT ROWID;
CREATE TABLE totais(nome TEXT PRIMARY KEY, n INTEGER NOT NULL) STRICT;
INSERT INTO casas VALUES('aaaaaaaa','Bar Exemplo',1,50,1,1,1); INSERT INTO promessas VALUES(1,'aaaaaaaa','2027-02-26','samba');
INSERT INTO respostas VALUES(1,'aaaaaaaa','2027-02-26','n',1,'oi',1); INSERT INTO relatos VALUES(1,'aaaaaaaa','2027-02-26','texto',null,1,1); PRAGMA user_version=1;`);
  v.close();
  const b = abrirBanco(caminho);
  assert.equal(b.um('SELECT hora FROM promessas').hora, '12:00');
  assert.equal(b.um('SELECT comentario FROM respostas').comentario, 'oi');
  assert.equal(b.um('SELECT casa_nome FROM relatos').casa_nome, 'Bar Exemplo');
  b.fazer("DELETE FROM casas"); assert.equal(b.um('SELECT count(*) n FROM relatos').n, 1); assert.equal(b.um('SELECT count(*) n FROM respostas').n, 0);
  b.fechar(); abrirBanco(caminho).fechar();
});
