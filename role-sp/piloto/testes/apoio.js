'use strict';
const { lerConfig } = require('../src/config');
const { abrirBanco } = require('../src/banco');
const { criarApp } = require('../src/app');

// Sexta, 26/2/2027, 22h em São Paulo.
const SEXTA_22H = Date.parse('2027-02-27T01:00:00Z');

async function subir({ env = {}, agora = SEXTA_22H, limites = {}, caminho = ':memory:' } = {}) {
  const cfg = lerConfig(env);
  Object.assign(cfg.limites, limites);
  const relogio = { t: agora };
  const banco = abrirBanco(caminho);
  const app = criarApp({ cfg, banco, agora: () => relogio.t });
  await new Promise((ok) => app.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${app.address().port}`;
  if (!cfg.producao) cfg.url = base;
  return { cfg, banco, relogio, base, fechar: () => new Promise((ok) => { app.close(() => { banco.fechar(); ok(); }); app.closeAllConnections(); }) };
}

// Um navegador de mentira: guarda cookies e pega o token do formulário.
function navegador(s, cabecalhos = {}) {
  const jarro = new Map();
  const eu = {
    jarro, csrf: '',
    async pedir(caminho, { metodo = 'GET', corpo, h = {} } = {}) {
      const url = caminho.startsWith('http') ? caminho.replace(s.cfg.url, s.base) : s.base + caminho;
      const p = new URL(url).pathname;
      const cookies = [...jarro.values()].filter((c) => p.startsWith(c.path)).map((c) => `${c.nome}=${c.valor}`).join('; ');
      const r = await fetch(url, { method: metodo, redirect: 'manual', body: corpo, headers: { ...cabecalhos, ...(cookies && { cookie: cookies }), ...h } });
      for (const c of r.headers.getSetCookie()) {
        const [, nome, valor] = /^([^=]+)=([^;]*)/.exec(c);
        const path = /Path=([^;]+)/.exec(c)[1];
        if (/Max-Age=0/.test(c)) jarro.delete(nome + path); else jarro.set(nome + path, { nome, valor, path, cru: c });
      }
      const texto = await r.text();
      const t = /name="csrf" value="([^"]+)"/.exec(texto);
      if (t) eu.csrf = t[1];
      return { status: r.status, texto, para: r.headers.get('location'), h: r.headers };
    },
    ver: (caminho, h) => eu.pedir(caminho, { h }),
    mandar: (caminho, dados = {}, h) => eu.pedir(caminho, { metodo: 'POST', h, corpo: new URLSearchParams(Array.isArray(dados) ? [...dados, ['csrf', eu.csrf]] : { csrf: eu.csrf, ...dados }) }),
  };
  return eu;
}

async function socio(s, area = '/painel') {
  const n = navegador(s);
  await n.ver(area + '/entrar');
  const r = await n.mandar(area + '/entrar', { senha: area === '/relatos' ? s.cfg.senhaRelatos : s.cfg.senha });
  if (r.status !== 303) throw new Error('não entrou: ' + r.status);
  n.pagina = await n.ver(area);
  return n;
}
// Cadastra pelo painel, abre a tela do bar e devolve como ler o código.
async function casaPronta(s, { nome = 'Bar Exemplo', promessa = 'roda de samba', hora = '20:00', limite = 50, p } = {}) {
  p ||= await socio(s);
  const id = (await p.mandar('/painel/casas', { nome, limite })).para.match(/casa\/(\w+)/)[1];
  if (promessa) await p.mandar(`/painel/casa/${id}/promessa`, { noite: '2027-02-26', hora, texto: promessa });
  await p.mandar(`/painel/casa/${id}/link`, { acao: 'gerar' });
  const link = /value="([^"]+\/tela\/[^"]+)"/.exec((await p.ver(`/painel/casa/${id}`)).texto)[1];
  const bar = navegador(s);
  await bar.ver(link);
  const R = require('../src/regras');
  const codigo = () => `/c/${id}/${R.criarCodigo(R.criarCofre(s.cfg.segredo), s.banco.um('SELECT * FROM casas WHERE id = ?', id), s.relogio.t, s.cfg.janelaS)}`;
  return { id, p, link, bar, codigo };
}
// Do código até o formulário aberto.
async function chegar(s, casa, n = navegador(s)) {
  await n.ver(casa.codigo());
  await n.ver(`/casa/${casa.id}`);
  await n.mandar(`/casa/${casa.id}/idade`, { maior: 'sim' });
  n.tela = await n.ver(`/casa/${casa.id}`);
  return n;
}
module.exports = { SEXTA_22H, subir, navegador, socio, casaPronta, chegar };
