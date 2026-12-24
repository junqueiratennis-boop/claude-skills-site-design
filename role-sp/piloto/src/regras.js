'use strict';
// Regras puras: noite, códigos, assinaturas e textos. Nada aqui toca rede ou banco.
const { createHmac, hkdfSync, randomBytes, timingSafeEqual, createHash } = require('node:crypto');

const DIA_MS = 86400000;
const TOLERANCIA = 1; // janelas anteriores ainda aceitas
const VISITA_MS = 20 * 60000; // tempo para responder depois de ler o código

const relogioSP = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
});
function partesSP(ms) {
  return Object.fromEntries(relogioSP.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
}
function somaDias(dia, n) {
  return new Date(Date.parse(dia + 'T00:00:00Z') + n * DIA_MS).toISOString().slice(0, 10);
}
// A noite de sexta vai do meio-dia de sexta até o meio-dia de sábado, em São Paulo.
function noiteDe(ms) {
  const p = partesSP(ms);
  const dia = `${p.year}-${p.month}-${p.day}`;
  return Number(p.hour) < 12 ? somaDias(dia, -1) : dia;
}
// Dia do calendário em São Paulo. De manhã, quem combina pensa em hoje, não na noite que passou.
function hojeSP(ms) {
  const p = partesSP(ms);
  return `${p.year}-${p.month}-${p.day}`;
}
function diaValido(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
  const t = Date.parse(s + 'T00:00:00Z');
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}
function diaPorExtenso(dia) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
    .format(new Date(dia + 'T00:00:00Z'));
}
function horaSP(ms) {
  const p = partesSP(ms);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

const horaValida = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || '');
// Instante da promessa. Hora antes do meio-dia é a madrugada: já é o dia seguinte no calendário.
function inicioPromessa(noite, hora) {
  const dia = hora < '12:00' ? somaDias(noite, 1) : noite;
  const alvo = Date.parse(`${dia}T${hora}:00Z`);
  const p = partesSP(alvo + 3 * 3600000);
  return alvo + 3 * 3600000 + (alvo - Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`));
}
const horaCurta = (s) => { const [h, m] = s.split(':'); return `${Number(h)}h${m === '00' ? '' : m}`; };
const aPartirDe = (s) => `a partir ${Number(s.slice(0, 2)) < 2 ? 'da' : 'das'} ${horaCurta(s)}`;

const ALFABETO = '23456789abcdefghjkmnpqrstuvwxyz'; // 31 letras, sem as que se confundem
function idCurto(n) {
  let s = '';
  while (s.length < n) for (const b of randomBytes(n * 2)) if (b < 248 && s.length < n) s += ALFABETO[b % 31];
  return s;
}
const aleatorio = () => randomBytes(16).toString('base64url');

function igual(a, b) {
  const h = (x) => createHash('sha256').update(String(x)).digest();
  return timingSafeEqual(h(a), h(b));
}

// Uma chave por finalidade: assinatura feita para uma coisa não vale para outra.
function criarCofre(segredo) {
  const chaves = new Map();
  const chave = (uso) => {
    if (!chaves.has(uso)) chaves.set(uso, Buffer.from(hkdfSync('sha256', segredo, 'vingou-piloto', uso, 32)));
    return chaves.get(uso);
  };
  const assinar = (uso, ...partes) =>
    createHmac('sha256', chave(uso)).update(JSON.stringify(partes)).digest().subarray(0, 18).toString('base64url');
  return {
    assinar,
    conferir: (uso, mac, ...partes) => igual(mac || '', assinar(uso, ...partes)),
    selar(uso, dados) {
      const corpo = Buffer.from(JSON.stringify(dados)).toString('base64url');
      return `${corpo}.${assinar(uso, corpo)}`;
    },
    abrir(uso, texto) {
      const [corpo, mac, sobra] = String(texto || '').split('.');
      if (!corpo || !mac || sobra !== undefined || !igual(mac, assinar(uso, corpo))) return null;
      try { return JSON.parse(Buffer.from(corpo, 'base64url').toString()); } catch { return null; }
    },
  };
}

const janelaDe = (ms, janelaS) => Math.floor(ms / (janelaS * 1000));
function criarCodigo(cofre, casa, ms, janelaS) {
  const j = janelaDe(ms, janelaS);
  return `${j.toString(36)}.${cofre.assinar('qr', casa.id, casa.link_versao, j)}`;
}
// 'ok' | 'vencido' | 'invalido'
function conferirCodigo(cofre, casa, codigo, ms, janelaS) {
  const m = /^([0-9a-z]{1,10})\.([\w-]{24})$/.exec(codigo || '');
  if (!m) return 'invalido';
  const j = parseInt(m[1], 36);
  if (!cofre.conferir('qr', m[2], casa.id, casa.link_versao, j)) return 'invalido';
  const idade = janelaDe(ms, janelaS) - j;
  if (idade < 0) return 'invalido';
  return idade <= TOLERANCIA ? 'ok' : 'vencido';
}

// Tira controles, marcas invisíveis e inversão de direção; preserva acento e emoji.
function limpar(s) {
  return String(s ?? '').normalize('NFC')
    .replace(/[\u202a-\u202e\u2066-\u2069\u200b\u200e\u200f\u2060\ufeff]/g, '')
    .replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, ' ').trim();
}
const tamanho = (s) => [...s].length;

// Planilha executa célula que começa com = + - @. O apóstrofo impede.
function celula(v) {
  let s = String(v ?? '');
  if (/^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
const csv = (linhas) => '\ufeff' + linhas.map((l) => l.map(celula).join(';')).join('\r\n') + '\r\n';

module.exports = {
  DIA_MS, VISITA_MS, noiteDe, hojeSP, somaDias, diaValido, diaPorExtenso, horaSP, horaValida, inicioPromessa, horaCurta, aPartirDe, idCurto, aleatorio, igual,
  criarCofre, janelaDe, criarCodigo, conferirCodigo, limpar, tamanho, csv,
};
