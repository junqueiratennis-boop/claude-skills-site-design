'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync, readFileSync, existsSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const { subir, navegador, casaPronta, chegar, socio } = require('./apoio');
const raiz = join(__dirname, '..');

test('promessa trava depois da primeira resposta e não aceita noite passada', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s);
  const salvar = (noite, texto) => casa.p.mandar(`/painel/casa/${casa.id}/promessa`, { noite, hora: '21:00', texto });
  assert.equal((await salvar('2027-02-26', 'pagode')).status, 303);
  assert.equal((await salvar('2027-02-25', 'ontem')).status, 422);
  assert.equal((await salvar('2027-02-26', '')).status, 422);
  const n = await chegar(s, casa);
  await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim' });
  assert.match((await salvar('2027-02-26', 'mudou')).texto, /não muda mais/);
  assert.equal(s.banco.um('SELECT texto FROM promessas').texto, 'pagode');
});

test('trocar o link derruba o antigo na hora', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s);
  assert.equal((await casa.bar.ver('/tela')).status, 200);
  await casa.p.mandar(`/painel/casa/${casa.id}/link`, { acao: 'gerar' });
  assert.equal((await casa.bar.ver('/tela')).status, 403);
  assert.equal((await navegador(s).ver(casa.link)).status, 403);
});

test('CSV abre no Excel e não executa fórmula', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const casa = await casaPronta(s, { nome: '@SUM(1)' });
  const n = await chegar(s, casa);
  await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'nao', comentario: '=HYPERLINK("http://x";"é")' });
  const r = await fetch(s.base + '/painel/respostas.csv', { headers: { cookie: [...casa.p.jarro.values()].map((c) => `${c.nome}=${c.valor}`).join('; ') } });
  const bruto = Buffer.from(await r.arrayBuffer());
  assert.deepEqual([...bruto.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  const linhas = bruto.toString().slice(1).trim().split('\r\n');
  assert.equal(linhas.length, 2);
  assert.equal(linhas[1], `"'@SUM(1)";"2027-02-26";"roda de samba";"20:00";"não cumpriu";"'=HYPERLINK(""http://x"";""é"")";"26/02/2027 22:00";"normal"`);
});

test('apagar funciona de verdade, inclusive nos arquivos', async (t) => {
  const pasta = mkdtempSync(join(tmpdir(), 'vingou-')); t.after(() => rmSync(pasta, { recursive: true }));
  const caminho = join(pasta, 'b.db');
  const s = await subir({ caminho }); t.after(s.fechar);
  const casa = await casaPronta(s);
  const noArquivo = (x) => ['', '-wal'].some((f) => existsSync(caminho + f) && readFileSync(caminho + f).includes(x));
  const n = await chegar(s, casa);
  await n.mandar(`/casa/${casa.id}/resposta`, { cumpriu: 'sim', comentario: 'MARCA-UM' });
  await n.ver(`/relato/${casa.id}`); await n.mandar(`/relato/${casa.id}`, { texto: 'MARCA-DOIS' });
  await n.ver('/'); const v = (await n.mandar('/votacao', [['lugar', 'MARCA-TRES'], ['lugar', 'b'], ['dia', '2027-02-27']])).para;
  assert.ok(noArquivo('MARCA-UM') && noArquivo('MARCA-DOIS') && noArquivo('MARCA-TRES'));

  // cópia com o servidor ligado
  const copia = join(pasta, 'copia.db');
  const rodar = (env, ...a) => spawnSync(process.execPath, a, { cwd: raiz, env: { ...process.env, ...env }, encoding: 'utf8' });
  const c = rodar({ BANCO: caminho }, 'scripts/copia.js', copia);
  assert.equal(c.status, 0, c.stderr);
  const d = new DatabaseSync(copia); assert.equal(d.prepare('SELECT comentario FROM respostas').get().comentario, 'MARCA-UM'); d.close();
  assert.equal(rodar({ BANCO: caminho }, 'scripts/copia.js', copia).status, 1, 'não escreve por cima');

  await casa.p.mandar('/painel/resposta/1/apagar'); assert.ok(!noArquivo('MARCA-UM'));
  await (await socio(s, '/relatos')).mandar('/relatos/1/apagar'); assert.ok(!noArquivo('MARCA-DOIS'));
  await casa.p.mandar('/painel/votacao/apagar', { votacao: s.base + v }); assert.ok(!noArquivo('MARCA-TRES'));
  assert.equal((await casa.p.mandar(`/painel/casa/${casa.id}/apagar`, { confirma: 'sim' })).status, 422);
  assert.equal((await casa.p.mandar('/painel/apagar-tudo', { confirma: '' })).status, 422);
  await casa.p.mandar('/painel/apagar-tudo', { confirma: 'APAGAR' });
  for (const x of ['casas', 'promessas', 'respostas', 'relatos', 'votacoes', 'votos', 'totais']) assert.equal(s.banco.um(`SELECT count(*) n FROM ${x}`).n, 0);
});

test('banco novo começa vazio; exemplos não entram em produção; servidor recusa sem segredo', async (t) => {
  const s = await subir(); t.after(s.fechar);
  assert.match((await (await socio(s)).ver('/painel')).texto, /Nenhuma casa ainda/);
  const env = { ...process.env, NODE_ENV: 'production', SEGREDO: '', SENHA_PAINEL: '' };
  const a = spawnSync(process.execPath, ['scripts/exemplo.js'], { cwd: raiz, env, encoding: 'utf8' }); assert.equal(a.status, 1);
  const b = spawnSync(process.execPath, ['servidor.js'], { cwd: raiz, env, encoding: 'utf8', timeout: 5000 }); assert.equal(b.status, 1); assert.match(b.stderr, /SEGREDO[\s\S]*SENHA_PAINEL/);
});
