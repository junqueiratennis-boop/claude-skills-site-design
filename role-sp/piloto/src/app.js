'use strict';
const http = require('node:http');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash, createHmac, randomBytes } = require('node:crypto');
const { isIP } = require('node:net');
const qrcode = require('qrcode-generator');
const R = require('./regras');
const T = require('./telas');
const { aplicarRetencao } = require('./banco');

const CORPO_MAX = 16 * 1024;
const SESSAO_MS = 12 * 3600000;
const MAX_VOTOS = 200;

class Erro extends Error {
  constructor(status, titulo, texto, acao, extra) { super(titulo); Object.assign(this, { status, titulo, texto, acao, extra }); }
}
const naoAchei = () => new Erro(404, 'Página não encontrada', 'O link pode estar errado ou já ter sido apagado.', ['/', 'Criar votação']);

const ESTATICOS = {};
for (const [nome, tipo] of [['estilo.css', 'text/css; charset=utf-8'], ['tela.js', 'text/javascript; charset=utf-8'], ['icone.svg', 'image/svg+xml'],
  ['asap-latin-wght-normal.woff2', 'font/woff2'], ['sansita-latin-800-normal.woff2', 'font/woff2'], ['sansita-latin-900-italic.woff2', 'font/woff2']]) {
  ESTATICOS[nome] = { tipo, dados: readFileSync(join(__dirname, '..', 'publico', nome)) };
}
const VERSAO = createHash('sha256').update(ESTATICOS['estilo.css'].dados).update(ESTATICOS['tela.js'].dados).digest('hex').slice(0, 10);

const MSG = {
  votou: 'Voto contado.', criada: 'Votação criada. Mande o link para a turma.',
  casa: 'Casa cadastrada.', promessa: 'Promessa salva.', gerado: 'Link novo no ar.', revogado: 'Link revogado.',
  limite: 'Limite salvo.', apagado: 'Apagado.', decidida: 'Decisão salva.',
};

function criarLimitador(agora) {
  const mapa = new Map();
  return (chave, [max, segundos]) => {
    const t = agora();
    let e = mapa.get(chave);
    if (!e || e.fim <= t) {
      if (mapa.size >= 50000) {
        for (const [k, v] of mapa) if (v.fim <= t) mapa.delete(k);
        while (mapa.size >= 50000) mapa.delete(mapa.keys().next().value);
      }
      mapa.delete(chave);
      mapa.set(chave, e = { n: 0, fim: t + segundos * 1000 });
    }
    e.n += 1;
    return e.n <= max ? 0 : Math.ceil((e.fim - t) / 1000);
  };
}

function criarApp({ cfg, banco: b, agora = Date.now }) {
  const cofre = R.criarCofre(cfg.segredo);
  const limitar = criarLimitador(agora);
  const sessoes = new Map(); // só em memória: reiniciar o servidor desconecta os sócios
  const chaveRede = randomBytes(32);
  const seguro = cfg.url.startsWith('https://');
  const nomeCookie = (n, raiz = true) => (seguro ? (raiz ? '__Host-' : '__Secure-') : '') + n;

  // ---------- pedido ----------
  function rede(req) {
    let ip = req.socket.remoteAddress || '';
    if (cfg.proxies > 0) {
      const lista = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim());
      const c = lista[lista.length - cfg.proxies];
      if (c && isIP(c)) ip = c;
    }
    ip = ip.replace(/^::ffff:/, '');
    if (isIP(ip) === 6) { // um aparelho IPv6 tem um /64 inteiro
      const [a, z = ''] = ip.toLowerCase().split('::');
      const e = a.split(':').filter(Boolean), d = z.split(':').filter(Boolean);
      const tudo = ip.includes('::') ? [...e, ...Array(Math.max(0, 8 - e.length - d.length)).fill('0'), ...d] : e;
      ip = tudo.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':');
    }
    return createHmac('sha256', chaveRede).update(ip).digest('base64url').slice(0, 16);
  }
  function lerCookies(req) {
    const r = {};
    for (const p of String(req.headers.cookie || '').split(';')) {
      const i = p.indexOf('=');
      if (i > 0) { const k = p.slice(0, i).trim(); if (!(k in r)) r[k] = p.slice(i + 1).trim(); }
    }
    return r;
  }
  function lerCorpo(req) {
    return new Promise((ok, falha) => {
      if (!/^application\/x-www-form-urlencoded\b/i.test(req.headers['content-type'] || '')) return falha(new Erro(415, 'Formato não aceito', 'Use o formulário da página.'));
      const grande = () => new Erro(413, 'Texto grande demais', 'Encurte o texto e tente de novo.');
      if (Number(req.headers['content-length']) > CORPO_MAX) return falha(grande());
      const partes = []; let n = 0;
      req.on('data', (c) => { n += c.length; if (n > CORPO_MAX) { req.pause(); falha(grande()); } else partes.push(c); });
      req.on('end', () => ok(new URLSearchParams(Buffer.concat(partes).toString('utf8'))));
      req.on('error', falha);
    });
  }
  function porCookie(c, nome, valor, { segundos, path = '/', estrito = false }) {
    const n = nomeCookie(nome, path === '/');
    c.cookies[n] = valor;
    c.guardar.push(`${n}=${valor}; Path=${path}; HttpOnly; SameSite=${estrito ? 'Strict' : 'Lax'}; Max-Age=${segundos}${seguro ? '; Secure' : ''}`);
  }
  const cookie = (c, nome, raiz = true) => c.cookies[nomeCookie(nome, raiz)];

  // Número sorteado que identifica o navegador. No banco só entra a versão embaralhada por contexto.
  function navegador(c) {
    const atual = cookie(c, 'nav');
    if (/^[\w-]{22}$/.test(atual || '')) return atual;
    const novo = R.aleatorio();
    porCookie(c, 'nav', novo, { segundos: 60 * 86400 });
    return novo;
  }
  const marca = (c, ...contexto) => cofre.assinar('navegador', navegador(c), ...contexto);
  const csrf = (c) => cofre.assinar('csrf', navegador(c), c.sessao || '');
  function limite(c, nome, chave = c.rede) {
    const espera = limitar(`${nome}:${chave}`, cfg.limites[nome]);
    if (!espera) return;
    c.res.setHeader('Retry-After', espera);
    const m = Math.ceil(espera / 60);
    throw new Erro(429, 'Muitos pedidos desta rede', `Espere ${m} ${m === 1 ? 'minuto' : 'minutos'} ou troque o Wi-Fi pelos dados do celular.`);
  }

  // ---------- resposta ----------
  function cabecalhos(res) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'self'; script-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin'); // no-referrer mandaria Origin: null nos formulários
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    if (seguro) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }
  function enviar(c, status, tipo, corpo) {
    if (c.guardar.length) c.res.setHeader('Set-Cookie', c.guardar);
    c.res.statusCode = status;
    c.res.setHeader('Content-Type', tipo);
    c.res.setHeader('Content-Length', Buffer.byteLength(corpo));
    c.res.end(c.req.method === 'HEAD' ? undefined : corpo);
  }
  const mostrar = (c, tela, status = 200) => enviar(c, status, 'text/html; charset=utf-8', T.pagina({ ...tela, versao: VERSAO }));
  function ir(c, para) { c.res.setHeader('Location', para); enviar(c, 303, 'text/plain; charset=utf-8', ''); }
  const msgDe = (c) => { const k = c.busca.get('ok'); return Object.hasOwn(MSG, k) ? MSG[k] : undefined; };

  // ---------- votação ----------
  const prazo = () => { const n = R.noiteDe(agora()); return { min: n, max: R.somaDias(n, 60) }; };
  const inicio = (c) => mostrar(c, T.criarVotacao({ csrf: csrf(c), dia: R.hojeSP(agora()), ...prazo() }));

  function criarVotacao(c) {
    const lugares = c.form.getAll('lugar').slice(0, 4).map(R.limpar);
    const dia = c.form.get('dia');
    const cheios = lugares.filter(Boolean);
    const p = prazo();
    const erro = cheios.length < 2 ? 'Ponha pelo menos dois lugares.'
      : cheios.length > 3 ? 'São até três lugares.'
      : cheios.some((l) => R.tamanho(l) > 60) ? 'Cada lugar pode ter até 60 letras.'
      : new Set(cheios.map((l) => l.toLocaleLowerCase('pt-BR'))).size < cheios.length ? 'Há lugar repetido.'
      : !R.diaValido(dia) || dia < p.min || dia > p.max ? 'Escolha um dia entre hoje e daqui a 60 dias.' : '';
    if (erro) return mostrar(c, T.criarVotacao({ csrf: csrf(c), erro, lugares, dia, ...p }), 422);
    limite(c, 'criar');
    const id = R.idCurto(10);
    b.fazer('INSERT INTO votacoes(id, dia, lugares) VALUES(?,?,?)', id, dia, JSON.stringify(cheios));
    somar('votacoes');
    darOrganizador(c, id);
    ir(c, `/v/${id}?ok=criada`);
  }
  const somar = (nome) => b.fazer('INSERT INTO totais(nome, n) VALUES(?, 1) ON CONFLICT(nome) DO UPDATE SET n = n + 1', nome);
  const segredoOrg = (id) => cofre.assinar('organizador', id);
  const darOrganizador = (c, id) => porCookie(c, 'org', segredoOrg(id), { segundos: 70 * 86400, path: `/v/${id}` });
  function acharVotacao(id) {
    const v = b.um('SELECT * FROM votacoes WHERE id = ?', id);
    if (!v) throw new Erro(404, 'Votação não encontrada', 'O link pode estar cortado, ou a votação já foi apagada.', ['/', 'Criar votação']);
    return { ...v, aberta: !v.encerrada && R.noiteDe(agora()) <= v.dia };
  }
  const organiza = (c, id) => cofre.conferir('organizador', cookie(c, 'org', false), id);

  function verVotacao(c, id) {
    const v = acharVotacao(id);
    const lugares = JSON.parse(v.lugares);
    const contagem = lugares.map(() => 0);
    for (const l of b.todos('SELECT opcao, count(*) n FROM votos WHERE votacao = ? GROUP BY opcao', id)) contagem[l.opcao] = l.n;
    const meu = b.um('SELECT opcao FROM votos WHERE votacao = ? AND navegador = ?', id, marca(c, 'voto', id));
    const organizador = organiza(c, id);
    mostrar(c, T.votacao({ v, lugares, contagem, meu: meu ? meu.opcao : null, aberta: v.aberta, organizador, csrf: csrf(c), msg: msgDe(c),
      linkVotar: `${cfg.url}/v/${id}`, linkOrganizador: organizador && `${cfg.url}/v/${id}/organizar/${segredoOrg(id)}` }));
  }
  function votar(c, id) {
    limite(c, 'votar', `${c.rede}:${id}`);
    const v = acharVotacao(id);
    if (!v.aberta) return ir(c, `/v/${id}`);
    const o = c.form.get('opcao');
    if (!/^[012]$/.test(o || '') || Number(o) >= JSON.parse(v.lugares).length) throw new Erro(422, 'Escolha um lugar', 'O voto não foi contado.', [`/v/${id}`, 'Voltar à votação']);
    const quem = marca(c, 'voto', id);
    const jaVotou = b.um('SELECT 1 x FROM votos WHERE votacao = ? AND navegador = ?', id, quem);
    if (!jaVotou && b.um('SELECT count(*) n FROM votos WHERE votacao = ?', id).n >= MAX_VOTOS) throw new Erro(409, 'Votação cheia', `Cabem ${MAX_VOTOS} votos.`, [`/v/${id}`, 'Ver a contagem']);
    b.fazer('INSERT INTO votos(votacao, navegador, opcao) VALUES(?,?,?) ON CONFLICT DO UPDATE SET opcao = excluded.opcao', id, quem, Number(o));
    if (!jaVotou) somar('votos');
    ir(c, `/v/${id}?ok=votou`);
  }
  function entrarOrganizador(c, id, segredo) {
    acharVotacao(id);
    if (!cofre.conferir('organizador', segredo, id)) throw naoAchei();
    darOrganizador(c, id);
    ir(c, `/v/${id}`); // tira o segredo da barra de endereço
  }
  function exigirOrganizador(c, id) {
    acharVotacao(id);
    if (!organiza(c, id)) throw new Erro(403, 'Só quem criou pode fazer isso', 'Abra o link secreto de organizador neste navegador.', [`/v/${id}`, 'Voltar à votação']);
  }
  function encerrar(c, id) { exigirOrganizador(c, id); b.fazer('UPDATE votacoes SET encerrada = 1 WHERE id = ?', id); ir(c, `/v/${id}`); }
  function apagarVotacao(c, id) {
    exigirOrganizador(c, id);
    b.fazer('DELETE FROM votacoes WHERE id = ?', id); b.esvaziarDiario();
    mostrar(c, T.recado({ titulo: 'Votação apagada', texto: 'O link deixou de funcionar.', acao: ['/', 'Criar outra'] }));
  }

  // ---------- código da casa ----------
  const acharCasa = (id) => b.um('SELECT * FROM casas WHERE id = ?', id);
  const promessaDe = (casa, noite) => b.um('SELECT * FROM promessas WHERE casa = ? AND noite = ?', casa, noite);
  const cheia = (casa, noite) => b.um('SELECT count(*) n FROM respostas WHERE casa = ? AND noite = ?', casa.id, noite).n >= casa.limite;
  const segredoCasa = (casa) => cofre.assinar('casa', casa.id, casa.link_versao);
  const linkCasa = (casa) => casa.link_ativo ? `${cfg.url}/tela/${casa.id}/${segredoCasa(casa)}` : null;
  function casaDoLink(id, segredo) {
    const casa = acharCasa(id);
    if (!casa || !casa.link_ativo || !R.igual(segredo || '', segredoCasa(casa))) {
      throw new Erro(403, 'Este link não vale mais', 'Peça um novo aos sócios da Vingou.');
    }
    return casa;
  }
  function abrirTela(c, id, segredo) {
    casaDoLink(id, segredo);
    porCookie(c, 'casa', `${id}.${segredo}`, { segundos: 60 * 86400 });
    ir(c, '/tela'); // o segredo não fica visível no aparelho do balcão
  }
  function desenharQR(texto) {
    const qr = qrcode(0, 'M');
    qr.addData(texto); qr.make();
    const n = qr.getModuleCount(), folga = 4;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) {
      let l = 1; while (x + l < n && qr.isDark(y, x + l)) l++;
      d += `M${x + folga} ${y + folga}h${l}v1h-${l}z`; x += l;
    }
    return { d, lado: n + folga * 2 };
  }
  function estadoTela(casa) {
    const t = agora(), noite = R.noiteDe(t), p = promessaDe(casa.id, noite);
    const troca = cfg.janelaS * 1000 - (t % (cfg.janelaS * 1000));
    // O código aparece em todo estado: mesmo sem resposta aberta, ele leva ao relato de segurança.
    const qr = { troca, ...desenharQR(`${cfg.url}/c/${casa.id}/${R.criarCodigo(cofre, casa, t, cfg.janelaS)}`) };
    const soRelato = 'O código agora só abre o relato de segurança.';
    if (!p) return { estado: 'vazio', titulo: 'Falta a promessa de hoje', texto: `Avise os sócios da Vingou. ${soRelato}`, promessa: '', ...qr };
    if (cheia(casa, noite)) return { estado: 'cheio', titulo: 'Respostas de hoje completas', texto: soRelato, promessa: '', ...qr };
    const promessa = `Hoje: ${p.texto}, ${R.horaCurta(p.hora)}`;
    if (t < R.inicioPromessa(noite, p.hora)) return { estado: 'cedo', titulo: `Responda ${R.aPartirDe(p.hora)}`, texto: soRelato, promessa, ...qr };
    return { estado: 'ok', titulo: 'Cumpriu?', texto: 'Aponte a câmera e responda.', promessa, ...qr };
  }
  const casaDoCookie = (c) => casaDoLink(...String(cookie(c, 'casa') || '.').split('.', 2));
  // Renova a cada uso: o aparelho do balcão não pode cair no meio da noite porque o cookie fez 60 dias.
  const renovarTela = (c) => porCookie(c, 'casa', cookie(c, 'casa'), { segundos: 60 * 86400 });
  function tela(c) { const casa = casaDoCookie(c); renovarTela(c); const estado = estadoTela(casa); mostrar(c, T.telaCasa({ casa, estado, promessa: estado.promessa })); }
  function telaCodigo(c) { const casa = casaDoCookie(c); renovarTela(c); enviar(c, 200, 'application/json; charset=utf-8', JSON.stringify(estadoTela(casa))); }

  // ---------- cumpriu? ----------
  function lerCodigo(c, id, codigo) {
    const casa = acharCasa(id);
    const r = casa && casa.link_ativo ? R.conferirCodigo(cofre, casa, codigo, agora(), cfg.janelaS) : 'invalido';
    if (r === 'vencido') throw new Erro(410, 'Este código venceu', 'Ele muda o tempo todo. Aponte a câmera de novo para a tela da casa.');
    // Código certo nunca esbarra no limite: o bar inteiro lê pelo mesmo Wi-Fi.
    if (r !== 'ok') limite(c, 'codigo');
    if (r !== 'ok') throw new Erro(403, 'Código inválido', 'Leia o código direto na tela da casa.');
    const anterior = visita(c, casa);
    const t = agora(), noite = R.noiteDe(t), cod = parseInt(codigo, 36); // número da janela que assinou o código
    porCookie(c, 'visita', cofre.selar('visita', { casa: id, v: casa.link_versao, noite, cod, ate: t + R.VISITA_MS, nav: marca(c, 'visita'), maior: !!anterior?.maior }), { segundos: R.VISITA_MS / 1000 });
    // Avisa antes de a pessoa escrever à toa.
    if (usos(id, noite, cod) >= cfg.tetoCodigo) throw new Erro(429, 'Muita gente respondendo', 'Leia o código de novo em instantes.', null, T.ajuda(casa));
    ir(c, `/casa/${id}`);
  }
  const usos = (casa, noite, cod) => b.um('SELECT count(*) n FROM respostas WHERE casa = ? AND noite = ? AND codigo = ?', casa, noite, cod).n;
  function visita(c, casa) {
    const v = cofre.abrir('visita', cookie(c, 'visita'));
    return v && Number.isInteger(v.cod) && casa && v.casa === casa.id && v.v === casa.link_versao && casa.link_ativo && v.ate > agora() && R.igual(v.nav, marca(c, 'visita')) ? v : null;
  }
  // Tudo que precisa valer antes de ver a promessa e antes de gravar.
  function exigirVisita(c, id) {
    const casa = acharCasa(id);
    const v = visita(c, casa);
    if (!v) throw new Erro(403, 'Leia o código da casa', 'A resposta só abre pelo código na tela da casa. Se você já leu, o prazo de 20 minutos acabou ou os cookies estão bloqueados.', null, casa && T.ajuda(casa));
    const promessa = promessaDe(casa.id, v.noite);
    if (!promessa) throw new Erro(404, 'Sem promessa hoje', 'A casa ainda não publicou a noite. Tente mais tarde.', null, T.ajuda(casa));
    if (agora() < R.inicioPromessa(v.noite, promessa.hora)) throw new Erro(403, 'Ainda é cedo', `Responda ${R.aPartirDe(promessa.hora)}. Leia o código de novo nessa hora.`, null, T.ajuda(casa));
    const quem = marca(c, 'resposta', casa.id, v.noite);
    if (b.um('SELECT 1 x FROM respostas WHERE casa = ? AND noite = ? AND navegador = ?', casa.id, v.noite, quem)) {
      throw new Erro(409, 'Você já respondeu hoje', 'Vale uma resposta por noite em cada casa.', null, T.ajuda(casa));
    }
    if (cheia(casa, v.noite)) throw new Erro(409, 'Respostas de hoje completas', 'Esta casa chegou ao limite da noite.', null, T.ajuda(casa));
    return { casa, v, promessa, quem };
  }
  // Marca do texto que a pessoa leu, para a resposta não cair em outra promessa.
  const lida = (p) => cofre.assinar('promessa', p.casa, p.noite, p.texto, p.hora);
  // Quem esbarra no teto lê outro código e encontra o texto como deixou. Fica só no aparelho da pessoa.
  function rascunho(c, { casa, v }) {
    const r = cofre.abrir('rascunho', cookie(c, 'rascunho'));
    return r && r.casa === casa.id && r.noite === v.noite ? { comentario: r.comentario, escolha: r.escolha } : {};
  }
  function verCasa(c, id) {
    if (c.busca.has('feito')) {
      const casa = acharCasa(id);
      if (!casa) throw naoAchei();
      return mostrar(c, T.recado({ titulo: 'Resposta enviada', texto: 'Obrigado. Vale uma por noite em cada casa.', extra: T.ajuda(casa) }));
    }
    const x = exigirVisita(c, id);
    mostrar(c, x.v.maior ? T.cumpriu({ casa: x.casa, promessa: x.promessa, lida: lida(x.promessa), csrf: csrf(c), ...rascunho(c, x) }) : T.idade({ casa: x.casa, csrf: csrf(c) }));
  }
  function confirmarIdade(c, id) {
    const { casa, v } = exigirVisita(c, id);
    if (c.form.get('maior') !== 'sim') throw new Erro(403, 'Só para maiores de 18', 'Nada foi guardado.', null, T.ajuda(casa));
    porCookie(c, 'visita', cofre.selar('visita', { ...v, maior: true }), { segundos: Math.ceil((v.ate - agora()) / 1000) });
    ir(c, `/casa/${id}`);
  }
  // O teto é conferido dentro do próprio INSERT, pelo código de origem da visita. O UNIQUE barra o repetido.
  function gravar(casa, v, quem, cumpriu, comentario) {
    const t = agora();
    b.exec('BEGIN IMMEDIATE');
    try {
      const n = b.fazer(`INSERT INTO respostas(casa, noite, navegador, cumpriu, comentario, criada_em, codigo) SELECT ?,?,?,?,?,?,?
        WHERE (SELECT count(*) FROM respostas WHERE casa = ? AND noite = ? AND codigo = ?) < ?`, casa.id, v.noite, quem, cumpriu, comentario, t, v.cod, casa.id, v.noite, v.cod, cfg.tetoCodigo).changes;
      // Pico: um código chegou ao teto, ou 10 minutos passaram do normal. Descartada não volta.
      if (n) b.fazer(`UPDATE promessas SET conferir = 1 WHERE casa = ? AND noite = ? AND conferir IN (0, 2) AND (? >= ?
        OR (SELECT count(*) FROM respostas r WHERE r.casa = promessas.casa AND r.noite = promessas.noite AND r.criada_em > max(? - 600000, promessas.conferida_em)) > ?)`,
      casa.id, v.noite, usos(casa.id, v.noite, v.cod), cfg.tetoCodigo, t, cfg.pico10min);
      b.exec('COMMIT');
      return n > 0;
    } catch (e) { b.exec('ROLLBACK'); throw e; }
  }
  function responder(c, id) {
    const { casa, v, promessa, quem } = exigirVisita(c, id);
    limite(c, 'responder', `${c.rede}:${id}`);
    if (!v.maior) return ir(c, `/casa/${id}`);
    const escolha = c.form.get('cumpriu');
    const comentario = R.limpar(c.form.get('comentario'));
    const mudou = c.form.has('promessa') && c.form.get('promessa') !== lida(promessa);
    const erro = mudou ? 'A promessa foi corrigida. Leia e responda de novo.' : !['sim', 'nao'].includes(escolha) ? 'Escolha cumpriu ou não cumpriu.' : R.tamanho(comentario) > 280 ? 'O comentário pode ter até 280 letras.' : '';
    if (erro) return mostrar(c, T.cumpriu({ casa, promessa, lida: lida(promessa), csrf: csrf(c), erro, comentario, escolha: mudou ? '' : escolha }), 422);
    if (!gravar(casa, v, quem, escolha === 'sim' ? 1 : 0, comentario || null)) {
      porCookie(c, 'rascunho', cofre.selar('rascunho', { casa: id, noite: v.noite, comentario, escolha }), { segundos: R.VISITA_MS / 1000 });
      return mostrar(c, T.cumpriu({ casa, promessa, lida: lida(promessa), csrf: csrf(c), erro: 'Muita gente respondendo. Leia o código de novo em instantes.', comentario, escolha }), 429);
    }
    if (cookie(c, 'rascunho')) porCookie(c, 'rascunho', '', { segundos: 0 });
    ir(c, `/casa/${id}?feito`);
  }
  function verRelato(c, id) {
    const casa = acharCasa(id);
    if (!casa) throw naoAchei();
    mostrar(c, T.relato({ casa, csrf: csrf(c) }));
  }
  function relatar(c, id) {
    const casa = acharCasa(id);
    if (!casa) throw naoAchei();
    const texto = R.limpar(c.form.get('texto')), contato = R.limpar(c.form.get('contato'));
    const erro = !texto ? 'Conte o que aconteceu.' : R.tamanho(texto) > 1000 ? 'O relato pode ter até 1.000 letras.' : R.tamanho(contato) > 100 ? 'O contato pode ter até 100 letras.' : '';
    if (erro) return mostrar(c, T.relato({ casa, csrf: csrf(c), erro, texto, contato }), 422);
    try { limite(c, 'relatar', `${c.rede}:${id}`); } catch (e) { // não perde o que a pessoa escreveu
      return mostrar(c, T.relato({ casa, csrf: csrf(c), erro: `O relato ainda não foi enviado. ${e.texto}`, texto, contato }), 429);
    }
    const v = visita(c, casa);
    b.fazer('INSERT INTO relatos(casa, casa_nome, noite, texto, contato, com_codigo, criado_em) VALUES(?,?,?,?,?,?,?)', id, casa.nome, v ? v.noite : R.noiteDe(agora()), texto, contato || null, v ? 1 : 0, agora());
    mostrar(c, T.recado({ titulo: 'Relato recebido', texto: 'Só quem cuida dos relatos na Vingou lê. Em perigo, ligue 190.' }));
  }

  // ---------- painel ----------
  // Duas áreas, duas senhas, dois cookies. Quem abre uma não abre a outra.
  const AREAS = { painel: { senha: cfg.senha, titulo: 'Painel dos sócios' }, relatos: { senha: cfg.senhaRelatos, titulo: 'Relatos de segurança' } };
  const areaDe = (caminho) => /^\/(painel|relatos)(\/|$)/.exec(caminho)?.[1];
  function sessaoDe(c) {
    if (!c.area) return null;
    const s = cookie(c, c.area);
    const k = s && createHash('sha256').update(`${c.area}:${s}`).digest('hex');
    const ate = k && sessoes.get(k);
    if (!ate) return null;
    if (ate <= agora()) { sessoes.delete(k); return null; }
    return k;
  }
  const verEntrar = (c, erro) => mostrar(c, T.entrar({ area: c.area, titulo: AREAS[c.area].titulo, csrf: csrf(c), erro }), erro ? 401 : 200);
  function entrar(c) {
    limite(c, 'entrar', `${c.area}:${c.rede}`); limite(c, 'entrarTodos', c.area);
    if (!R.igual(c.form.get('senha') || '', AREAS[c.area].senha)) return verEntrar(c, 'Senha errada.');
    const s = randomBytes(32).toString('base64url');
    for (const [k, ate] of sessoes) if (ate <= agora()) sessoes.delete(k);
    sessoes.set(createHash('sha256').update(`${c.area}:${s}`).digest('hex'), agora() + SESSAO_MS);
    porCookie(c, c.area, s, { segundos: SESSAO_MS / 1000, estrito: true });
    ir(c, `/${c.area}`);
  }
  function sair(c) { sessoes.delete(c.sessao); porCookie(c, c.area, '', { segundos: 0, estrito: true }); ir(c, `/${c.area}/entrar`); }

  const SOMAS = "coalesce(sum(r.cumpriu = 1), 0) sim, coalesce(sum(r.cumpriu = 0), 0) nao";
  function verPainel(c, erro, form) {
    const noite = R.noiteDe(agora());
    const casas = b.todos(`SELECT c.*, p.texto promessa, (SELECT count(*) FROM promessas x WHERE x.casa = c.id AND x.conferir = 1) conferir, ${SOMAS} FROM casas c LEFT JOIN promessas p ON p.casa = c.id AND p.noite = ? LEFT JOIN respostas r ON r.casa = c.id AND r.noite = p.noite GROUP BY c.id ORDER BY c.nome`, noite);
    const totais = Object.fromEntries(b.todos('SELECT nome, n FROM totais').map((t) => [t.nome, t.n]));
    mostrar(c, T.painel({ casas, totais, relatoNovo: !!b.um('SELECT 1 x FROM relatos WHERE visto = 0'), csrf: csrf(c), erro, form, msg: msgDe(c), limitePadrao: cfg.limiteNoite, noite }), erro ? 422 : 200);
  }
  const lerLimite = (c) => { const n = Number(c.form.get('limite')); return Number.isInteger(n) && n >= 1 && n <= 5000 ? n : 0; };
  function criarCasa(c) {
    const nome = R.limpar(c.form.get('nome')), lim = lerLimite(c);
    if (!nome || R.tamanho(nome) > 60 || !lim) return verPainel(c, !lim ? 'O limite vai de 1 a 5.000.' : 'Dê um nome de até 60 letras.', { nome, limite: c.form.get('limite') });
    const id = R.idCurto(8);
    b.fazer('INSERT INTO casas(id, nome, limite, criada_em) VALUES(?,?,?,?)', id, nome, lim, agora());
    ir(c, `/painel/casa/${id}?ok=casa`);
  }
  const exigirCasa = (id) => { const x = acharCasa(id); if (!x) throw new Erro(404, 'Casa não encontrada', 'Ela pode ter sido apagada.', ['/painel', 'Ver as casas']); return x; };
  function verCasaPainel(c, id, erro, form) {
    const casa = exigirCasa(id);
    mostrar(c, T.painelCasa({ casa, cfg, link: linkCasa(casa), csrf: csrf(c), erro, form, msg: msgDe(c), noite: R.noiteDe(agora()), hoje: R.hojeSP(agora() - 6 * 3600000), // até as 6h, "hoje" ainda é a noite que está rolando
      promessas: b.todos(`SELECT p.noite, p.texto, p.hora, p.conferir, ${SOMAS} FROM promessas p LEFT JOIN respostas r ON r.casa = p.casa AND r.noite = p.noite WHERE p.casa = ? GROUP BY p.id ORDER BY p.noite DESC`, id),
      respostas: b.todos('SELECT * FROM respostas WHERE casa = ? ORDER BY criada_em DESC LIMIT 2000', id) }), erro ? 422 : 200);
  }
  function salvarPromessa(c, id) {
    exigirCasa(id);
    const noite = c.form.get('noite'), texto = R.limpar(c.form.get('texto')), hora = c.form.get('hora'), hoje = R.noiteDe(agora());
    const erro = !R.diaValido(noite) || noite < hoje || noite > R.somaDias(hoje, 120) ? 'Escolha uma noite de hoje em diante.'
      : !texto || R.tamanho(texto) > 120 ? 'Escreva a promessa em até 120 letras.'
      : !R.horaValida(hora) ? 'Diga a hora da promessa.'
      : b.um('SELECT 1 x FROM respostas WHERE casa = ? AND noite = ?', id, noite) ? 'Esta noite já tem resposta. A promessa não muda mais.' : '';
    if (erro) return verCasaPainel(c, id, erro, { noite, texto, hora });
    b.fazer('INSERT INTO promessas(casa, noite, texto, hora) VALUES(?,?,?,?) ON CONFLICT(casa, noite) DO UPDATE SET texto = excluded.texto, hora = excluded.hora', id, noite, texto, hora);
    ir(c, `/painel/casa/${id}?ok=promessa`);
  }
  function decidirNoite(c, id, noite, acao) {
    exigirCasa(id);
    const n = b.fazer('UPDATE promessas SET conferir = ?, conferida_em = ? WHERE casa = ? AND noite = ? AND conferir > 0', acao === 'liberar' ? 2 : 3, agora(), id, noite).changes;
    if (!n) throw naoAchei();
    ir(c, `/painel/casa/${id}?ok=decidida`);
  }
  function mudarLink(c, id) {
    exigirCasa(id);
    const gerar = c.form.get('acao') === 'gerar';
    // Pelo relógio, e não de 1 em 1: depois de restaurar uma cópia, um número já revogado não volta a ser usado.
    b.fazer('UPDATE casas SET link_versao = max(link_versao + 1, ?), link_ativo = ? WHERE id = ?', agora(), gerar ? 1 : 0, id);
    ir(c, `/painel/casa/${id}?ok=${gerar ? 'gerado' : 'revogado'}`);
  }
  function mudarLimite(c, id) {
    exigirCasa(id);
    const lim = lerLimite(c);
    if (!lim) return verCasaPainel(c, id, 'O limite vai de 1 a 5.000.');
    b.fazer('UPDATE casas SET limite = ? WHERE id = ?', lim, id);
    ir(c, `/painel/casa/${id}?ok=limite`);
  }
  function apagarCasa(c, id) {
    exigirCasa(id);
    if (c.form.get('confirma') !== 'APAGAR') return verCasaPainel(c, id, 'Nada foi apagado. Escreva APAGAR para confirmar.');
    b.fazer('DELETE FROM casas WHERE id = ?', id); b.esvaziarDiario();
    ir(c, '/painel?ok=apagado');
  }
  function apagarResposta(c, id) {
    const r = b.um('SELECT casa FROM respostas WHERE id = ?', Number(id));
    if (!r) throw naoAchei();
    b.fazer('DELETE FROM respostas WHERE id = ?', Number(id)); b.esvaziarDiario();
    ir(c, `/painel/casa/${r.casa}?ok=apagado`);
  }
  function verRelatos(c) {
    const lista = b.todos('SELECT * FROM relatos ORDER BY criado_em DESC');
    b.fazer('UPDATE relatos SET visto = 1 WHERE visto = 0');
    mostrar(c, T.relatos({ csrf: csrf(c), msg: msgDe(c), lista }));
  }
  function apagarRelato(c, id) { b.fazer('DELETE FROM relatos WHERE id = ?', Number(id)); b.esvaziarDiario(); ir(c, '/relatos?ok=apagado'); }
  function apagarVotacaoPainel(c) {
    const m = /([a-z0-9]{10})\/?$/.exec(R.limpar(c.form.get('votacao')).split('?')[0]);
    const n = m ? b.fazer('DELETE FROM votacoes WHERE id = ?', m[1]).changes : 0;
    if (!n) return verPainel(c, 'Votação não encontrada. Confira o link.');
    b.esvaziarDiario(); ir(c, '/painel?ok=apagado');
  }
  function apagarTudo(c) {
    if (c.form.get('confirma') !== 'APAGAR') return verPainel(c, 'Nada foi apagado. Escreva APAGAR para confirmar.');
    b.exec('BEGIN; DELETE FROM casas; DELETE FROM votacoes; DELETE FROM totais; COMMIT;');
    b.exec('VACUUM'); b.esvaziarDiario();
    ir(c, '/painel?ok=apagado');
  }
  function baixar(c) {
    const l = b.todos('SELECT c.nome, r.noite, p.texto, p.hora, p.conferir, r.cumpriu, r.comentario, r.criada_em FROM respostas r JOIN casas c ON c.id = r.casa JOIN promessas p ON p.casa = r.casa AND p.noite = r.noite ORDER BY r.criada_em');
    c.res.setHeader('Content-Disposition', 'attachment; filename="respostas.csv"');
    enviar(c, 200, 'text/csv; charset=utf-8', R.csv([['casa', 'noite', 'promessa', 'hora prometida', 'resposta', 'comentario', 'respondida em', 'situacao da noite'],
      ...l.map((r) => [r.nome, r.noite, r.texto, r.hora, r.cumpriu ? 'cumpriu' : 'não cumpriu', r.comentario, R.horaSP(r.criada_em), T.SITUACAO[r.conferir].toLowerCase()])]));
  }

  // ---------- caminhos ----------
  const V = '([a-z0-9]{10})', C = '([a-z0-9]{8})', N = '(\\d{1,15})', S = '([\\w-]{24})';
  const rotas = [
    ['GET', '/', inicio], ['POST', '/votacao', criarVotacao],
    ['GET', `/v/${V}`, verVotacao], ['POST', `/v/${V}/voto`, votar], ['GET', `/v/${V}/organizar/${S}`, entrarOrganizador],
    ['POST', `/v/${V}/encerrar`, encerrar], ['POST', `/v/${V}/apagar`, apagarVotacao],
    ['GET', `/tela/${C}/${S}`, abrirTela], ['GET', '/tela', tela], ['GET', '/tela/codigo', telaCodigo],
    ['GET', `/c/${C}/([\\w.-]{1,60})`, lerCodigo], ['GET', `/casa/${C}`, verCasa],
    ['POST', `/casa/${C}/idade`, confirmarIdade], ['POST', `/casa/${C}/resposta`, responder],
    ['GET', `/relato/${C}`, verRelato], ['POST', `/relato/${C}`, relatar],
    ['GET', '/privacidade', (c) => mostrar(c, T.privacidade({ cfg }))],
    ['GET', '/(?:painel|relatos)/entrar', (c) => verEntrar(c)], ['POST', '/(?:painel|relatos)/entrar', entrar], ['POST', '/(?:painel|relatos)/sair', sair],
    ['GET', '/relatos', verRelatos], ['POST', `/relatos/${N}/apagar`, apagarRelato],
    ['GET', '/painel', (c) => verPainel(c)], ['GET', '/painel/respostas.csv', baixar],
    ['POST', '/painel/casas', criarCasa], ['GET', `/painel/casa/${C}`, (c, id) => verCasaPainel(c, id)],
    ['POST', `/painel/casa/${C}/promessa`, salvarPromessa], ['POST', `/painel/casa/${C}/noite/(\\d{4}-\\d\\d-\\d\\d)/(liberar|descartar)`, decidirNoite], ['POST', `/painel/casa/${C}/link`, mudarLink], ['POST', `/painel/casa/${C}/limite`, mudarLimite], ['POST', `/painel/casa/${C}/apagar`, apagarCasa],
    ['POST', `/painel/resposta/${N}/apagar`, apagarResposta],
    ['POST', '/painel/votacao/apagar', apagarVotacaoPainel], ['POST', '/painel/apagar-tudo', apagarTudo],
  ].map(([m, p, f]) => [m, new RegExp(`^${p}$`), f]);

  async function tratar(req, res) {
    const c = { req, res, guardar: [], cookies: {}, busca: new URLSearchParams() };
    cabecalhos(res);
    try {
      const [caminho, busca = ''] = req.url.split('?', 2);
      c.busca = new URLSearchParams(busca);
      if (caminho === '/saude') { b.um('SELECT 1 x'); return enviar(c, 200, 'text/plain', 'ok'); }
      const est = req.method !== 'POST' && caminho.startsWith('/e/') && Object.hasOwn(ESTATICOS, caminho.slice(3)) && ESTATICOS[caminho.slice(3)];
      if (est) { res.setHeader('Cache-Control', 'public, max-age=86400'); return enviar(c, 200, est.tipo, est.dados); }

      c.cookies = lerCookies(req);
      c.rede = rede(req);
      // A tela do bar tem cota própria: movimento no Wi-Fi não pode apagar o código.
      if (caminho === '/tela' || caminho === '/tela/codigo') limite(c, 'geral', `casa:${casaDoCookie(c).id}`);
      else limite(c, 'geral');
      const metodo = req.method === 'HEAD' ? 'GET' : req.method;
      const candidatas = rotas.map(([m, re, f]) => ({ m, x: re.exec(caminho), f })).filter((r) => r.x);
      const rota = candidatas.find((r) => r.m === metodo);
      if (!rota) {
        if (!candidatas.length) throw naoAchei();
        res.setHeader('Allow', candidatas.map((r) => r.m).join(', '));
        throw new Erro(405, 'Ação não aceita', 'Volte e tente de novo.');
      }
      c.area = areaDe(caminho);
      c.sessao = sessaoDe(c);
      if (metodo === 'POST') {
        const origem = req.headers.origin, site = req.headers['sec-fetch-site'];
        if ((origem !== undefined && origem !== cfg.url) || (site && site !== 'same-origin')) throw new Erro(403, 'Pedido recusado', 'O envio precisa sair desta página.');
        c.form = await lerCorpo(req);
        const enviado = c.form.get('csrf');
        if (!cookie(c, 'nav') || !R.igual(enviado || '', csrf(c))) throw new Erro(403, 'A página venceu', 'Volte, recarregue e envie de novo. Se repetir, libere os cookies deste site.');
      }
      if (c.area && caminho !== `/${c.area}/entrar` && !c.sessao) {
        if (metodo === 'GET') return ir(c, `/${c.area}/entrar`);
        throw new Erro(403, 'Entre de novo', 'A sessão acabou.', [`/${c.area}/entrar`, 'Entrar']);
      }
      await rota.f(c, ...rota.x.slice(1));
    } catch (e) {
      if (res.headersSent) return res.destroy();
      if (!(e instanceof Erro)) { console.error('erro interno:', e.stack); e = new Erro(500, 'Algo falhou aqui', 'Tente de novo em um minuto.'); }
      if (e.status === 413 || e.status === 415) res.setHeader('Connection', 'close');
      mostrar(c, T.recado(e), e.status);
    }
  }
  const servidor = http.createServer({ maxHeaderSize: 16384, headersTimeout: 10000, requestTimeout: 15000 }, tratar);
  // Atrás de proxy, fechar antes dele causa erro 502 de vez em quando.
  servidor.keepAliveTimeout = cfg.proxies > 0 ? 75000 : 5000;
  servidor.maxConnections = 2000;
  const relogio = setInterval(() => { try { aplicarRetencao(b, cfg, agora()); } catch (e) { console.error('retenção falhou:', e.message); } }, 3600000);
  relogio.unref();
  aplicarRetencao(b, cfg, agora());
  servidor.on('close', () => clearInterval(relogio));
  return servidor;
}
module.exports = { criarApp };
