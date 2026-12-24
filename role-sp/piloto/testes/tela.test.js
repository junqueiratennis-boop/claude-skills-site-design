'use strict';
// Ponta a ponta em navegador de verdade, a 390 px. Usa o Playwright global.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { execSync } = require('node:child_process');
const { join } = require('node:path');
const jsQR = require('jsqr');
const { subir, casaPronta } = require('./apoio');
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(join(execSync('npm root -g').toString().trim(), 'playwright'))); }

const FOTOS = process.env.CAPTURAS || join(require('node:os').tmpdir(), 'vingou-capturas');
mkdirSync(FOTOS, { recursive: true });
let nav;
before(async () => { nav = await chromium.launch(); });
after(() => nav.close());

async function celular(s, op = {}) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'pt-BR', colorScheme: 'light', baseURL: s.base, ...op });
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  p.problemas = [];
  p.on('console', (m) => { if (m.type() === 'error' && !/status of 4\d\d|ERR_INTERNET/.test(m.text())) p.problemas.push(m.text()); });
  p.on('pageerror', (e) => p.problemas.push(e.message));
  return p;
}
// Sem vazamento lateral, alvos de 44 px, rótulos e contraste AA. Depois, a captura.
async function conferir(p, nome) {
  await p.evaluate(() => document.fonts.ready);
  const falhas = await p.evaluate(() => {
    const r = [];
    if (document.documentElement.scrollWidth > innerWidth) r.push('vaza de lado');
    const visivel = (e) => e.checkVisibility() && !e.closest('.sr');
    for (const e of document.querySelectorAll('a,button,input:not([type=hidden]),textarea,summary')) {
      if (!visivel(e) || (e.tagName === 'A' && e.closest('p'))) continue;
      const b = e.getBoundingClientRect();
      if (b.height < 43.9 || b.width < 43.9) r.push(`alvo pequeno: ${e.outerHTML.slice(0, 80)} ${b.width}x${b.height}`);
      if (/INPUT|TEXTAREA/.test(e.tagName) && !e.labels.length) r.push('sem rótulo: ' + e.outerHTML.slice(0, 80));
    }
    const cor = (s) => s.match(/[\d.]+/g).map(Number);
    const luz = ([a, b, c]) => [a, b, c].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const e = walker.currentNode.parentElement;
      if (!walker.currentNode.data.trim() || !visivel(e)) continue;
      let f = e; while (f && (cor(getComputedStyle(f).backgroundColor)[3] === 0)) f = f.parentElement;
      const x = luz(cor(getComputedStyle(e).color)), y = luz(cor(getComputedStyle(f || document.body).backgroundColor));
      const c = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      if (c < 4.5) r.push(`contraste ${c.toFixed(1)}: ${walker.currentNode.data.trim().slice(0, 30)}`);
    }
    if (document.querySelectorAll('h1').length !== 1) r.push('precisa de um h1');
    return r;
  });
  await p.screenshot({ path: join(FOTOS, nome + '.png'), fullPage: true });
  assert.deepEqual(falhas, [], nome);
  assert.deepEqual(p.problemas, [], nome);
}
// Lê o QR pela imagem da tela, como a câmera faria.
async function lerQR(p) {
  const png = (await p.locator('.qr').screenshot()).toString('base64');
  const aux = await nav.newPage();
  const img = await aux.evaluate(async (b64) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
    const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0);
    return { d: [...c.getImageData(0, 0, i.width, i.height).data], w: i.width, h: i.height };
  }, png);
  await aux.close();
  return jsQR(Uint8ClampedArray.from(img.d), img.w, img.h)?.data;
}
async function entrar(p) {
  await p.goto('/painel');
  await p.getByLabel('Senha').fill('senha-de-teste');
  await p.getByRole('button', { name: 'Entrar' }).click();
}

test('votação da turma', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const dono = await celular(s);
  await dono.goto('/'); await conferir(dono, '01-criar-votacao');
  const lugares = dono.locator('input[name=lugar]');
  await lugares.nth(0).fill('Bar Exemplo'); await lugares.nth(1).fill('Bar Exemplo');
  await dono.getByRole('button', { name: 'Criar votação' }).click();
  await dono.getByRole('alert').waitFor(); await conferir(dono, '02-criar-votacao-erro');
  await lugares.nth(1).fill('Adega Modelo'); await lugares.nth(2).fill('Boteco Fictício');
  await dono.getByRole('button', { name: 'Criar votação' }).click();
  await dono.getByText('Ninguém votou ainda').waitFor(); await conferir(dono, '03-votacao-vazia-organizador');
  const link = await dono.getByLabel('Link para a turma').inputValue();

  const a = await celular(s, { colorScheme: 'dark' }), b = await celular(s, { javaScriptEnabled: false });
  await a.goto(link); await a.getByRole('button', { name: /Adega Modelo/ }).click();
  await a.getByText('Voto contado').waitFor(); await conferir(a, '04-votei-escuro');
  await b.goto(link); await b.getByRole('button', { name: /Bar Exemplo/ }).click(); await b.getByText('Voto contado').waitFor();
  // troca o voto só com o teclado
  await a.getByRole('button', { name: /Bar Exemplo/ }).focus(); await a.keyboard.press('Enter');
  await a.getByRole('button', { name: /Bar Exemplo\s*2/, pressed: true }).waitFor();

  await dono.getByText('Você organiza').click(); await conferir(dono, '05-organizador-aberto');
  await dono.getByRole('button', { name: 'Encerrar votação' }).click();
  await dono.getByRole('heading', { name: 'Deu Bar Exemplo' }).waitFor(); await conferir(dono, '06-votacao-encerrada');
  await a.goto('/v/2222222222'); await conferir(a, '07-votacao-nao-encontrada');
});

test('do painel ao QR lido na tela, resposta e relato', async (t) => {
  const s = await subir(); t.after(s.fechar);
  const p = await celular(s);
  await p.goto('/painel'); await conferir(p, '10-painel-entrar');
  await p.getByLabel('Senha').fill('errada'); await p.getByRole('button', { name: 'Entrar' }).click();
  await p.getByRole('alert').waitFor(); await conferir(p, '11-painel-senha-errada');
  await entrar(p); await conferir(p, '12-painel-vazio');
  await p.getByLabel('Nome').fill('Bar Exemplo'); await p.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  s.banco.fazer('UPDATE casas SET ficticia = 1');
  await p.reload(); await conferir(p, '13-painel-casa-nova');
  await p.getByRole('button', { name: 'Gerar link' }).click();
  const link = await p.getByLabel('Abra no aparelho da casa').inputValue();

  const bar = await celular(s, { viewport: { width: 1024, height: 768 }, colorScheme: 'dark' });
  await bar.goto(link);
  assert.equal(new URL(bar.url()).pathname, '/tela', 'segredo some do endereço');
  await bar.getByText('Falta a promessa de hoje').waitFor(); await conferir(bar, '14-tela-sem-promessa');
  await p.getByLabel('Noite', { exact: true }).fill('2027-02-26'); await p.getByLabel('O que a casa promete').fill('roda de samba'); await p.getByLabel('A partir de que horas').fill('20:00');
  await p.getByRole('button', { name: 'Salvar promessa' }).click(); await p.getByText('Promessa salva').waitFor();
  await bar.reload(); await conferir(bar, '15-tela-tablet');
  const barCel = await celular(s); await barCel.goto(link); await conferir(barCel, '16-tela-celular');

  const lido = await lerQR(bar);
  assert.ok(lido?.startsWith(`${s.base}/c/`), 'o QR da tela abre na câmera');
  const c = await celular(s);
  await c.goto(lido); await conferir(c, '17-idade');
  await c.getByRole('button', { name: 'Tenho 18 ou mais' }).click();
  await c.getByText('roda de samba').waitFor(); await conferir(c, '18-cumpriu');
  await c.getByRole('radio', { name: 'Não cumpriu' }).check();
  await c.getByLabel(/Comentário/).fill('Começou uma hora depois. <b>Som</b> bom.');
  await conferir(c, '19-cumpriu-preenchido');
  await c.getByRole('button', { name: 'Enviar resposta' }).click();
  await c.getByText('Resposta enviada').waitFor(); await conferir(c, '20-enviada');
  await c.goto(lido); await conferir(c, '21-ja-respondeu');
  await c.getByRole('link', { name: /Relatar algo grave/ }).click(); await conferir(c, '22-relato');
  await c.getByLabel('O que aconteceu?').fill('Texto de teste do relato.');
  await c.getByRole('button', { name: 'Enviar relato' }).click(); await c.getByText('Relato recebido').waitFor(); await conferir(c, '23-relato-recebido');

  await p.goto('/painel'); await conferir(p, '24-painel');
  await p.getByRole('link', { name: /Bar Exemplo/ }).click();
  await p.getByText('<b>Som</b>').waitFor(); await conferir(p, '25-painel-respostas');
  await p.goto('/relatos'); await conferir(p, '26-relatos-entrar');
  await p.getByLabel('Senha').fill('relatos-de-teste'); await p.getByRole('button', { name: 'Entrar' }).click();
  await p.getByText('Texto de teste do relato.').waitFor(); await conferir(p, '26b-relatos');
  const [arq] = await Promise.all([p.waitForEvent('download'), p.goto('/painel/respostas.csv').catch(() => {})]);
  assert.equal(arq.suggestedFilename(), 'respostas.csv');

  s.relogio.t += 90000;
  const tarde = await celular(s, { colorScheme: 'dark' }); await tarde.goto(lido); await conferir(tarde, '27-codigo-vencido');
  await tarde.goto('/privacidade'); await conferir(tarde, '28-privacidade');
});

test('antes da hora, teto do código e noite a conferir', async (t) => {
  const s = await subir({ env: { TETO_CODIGO: '1' } }); t.after(s.fechar);
  const casa = await casaPronta(s, { hora: '23:00' });
  const bar = await celular(s, { viewport: { width: 1024, height: 768 } }); await bar.goto(casa.link);
  await bar.getByText('Responda a partir das 23h').waitFor(); await conferir(bar, '40-tela-antes-da-hora');
  const a = await celular(s), b = await celular(s, { colorScheme: 'dark' });
  await a.goto(await lerQR(bar)); await conferir(a, '41-ainda-e-cedo');
  s.relogio.t += 3600000;
  for (const x of [a, b]) { await x.goto(casa.codigo()); await x.getByRole('button', { name: 'Tenho 18 ou mais' }).click(); await x.getByRole('radio', { name: 'Não cumpriu' }).check(); await x.getByLabel(/Comentário/).fill('Ainda montando o som.'); }
  await a.getByRole('button', { name: 'Enviar resposta' }).click(); await a.getByText('Resposta enviada').waitFor();
  await b.getByRole('button', { name: 'Enviar resposta' }).click();
  await b.getByText('Muita gente respondendo').waitFor(); await conferir(b, '42-teto-do-codigo');
  s.relogio.t += 30000; await b.goto(casa.codigo()); // outro código, texto intacto
  assert.equal(await b.getByLabel(/Comentário/).inputValue(), 'Ainda montando o som.');
  assert.equal(await b.getByRole('radio', { name: 'Não cumpriu' }).isChecked(), true);
  await b.getByRole('button', { name: 'Enviar resposta' }).click(); await b.getByText('Resposta enviada').waitFor();
  const p = await celular(s); await entrar(p); await p.getByRole('link', { name: /Bar Exemplo.*Conferir/s }).waitFor(); await conferir(p, '43-painel-conferir');
  await p.getByRole('link', { name: /Bar Exemplo/ }).click(); await p.getByText('Não divulgue').waitFor(); await conferir(p, '44-noite-a-conferir');
  await p.getByRole('button', { name: /Descartar/ }).click(); await p.getByText('Descartada', { exact: true }).waitFor(); await conferir(p, '45-noite-descartada');
});

test('o QR muda sozinho e some sem conexão', async (t) => {
  const s = await subir({ env: { QR_JANELA_S: '10' } }); t.after(s.fechar);
  const p = await celular(s); await entrar(p);
  await p.getByLabel('Nome').fill('Adega Modelo'); await p.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await p.getByLabel('Noite', { exact: true }).fill('2027-02-26'); await p.getByLabel('O que a casa promete').fill('chope em dobro'); await p.getByLabel('A partir de que horas').fill('21:00'); await p.getByRole('button', { name: 'Salvar promessa' }).click();
  await p.getByRole('button', { name: 'Gerar link' }).click();
  await p.goto(await p.getByLabel('Abra no aparelho da casa').inputValue());
  const inicio = Date.now(), base = s.relogio.t; // relógio anda de verdade neste teste
  const anda = setInterval(() => { s.relogio.t = base + Date.now() - inicio; }, 50); t.after(() => clearInterval(anda));
  const antes = await lerQR(p);
  await p.waitForFunction((d) => document.querySelector('#codigo path').getAttribute('d') !== d, await p.locator('#codigo path').getAttribute('d'), { timeout: 15000 });
  const depois = await lerQR(p);
  assert.ok(antes && depois && antes !== depois);
  await p.context().setOffline(true);
  await p.getByRole('heading', { name: 'Sem conexão' }).waitFor({ timeout: 30000 });
  assert.equal(await p.locator('#codigo').isVisible(), false);
  await conferir(p, '30-tela-sem-conexao');
  await p.context().setOffline(false);
  await p.getByRole('heading', { name: 'Cumpriu?' }).waitFor({ timeout: 15000 });
});
