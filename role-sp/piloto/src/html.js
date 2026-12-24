'use strict';
// Todo valor é escapado. Só o que veio de h`` ou cru() passa direto.
class Cru { constructor(s) { this.s = s; } toString() { return this.s; } }
const TROCA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapar = (v) => String(v).replace(/[&<>"']/g, (c) => TROCA[c]);
function pedaco(v) {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (v instanceof Cru) return v.s;
  if (Array.isArray(v)) return v.map(pedaco).join('');
  return escapar(v);
}
const h = (partes, ...vals) => new Cru(partes.reduce((s, p, i) => s + p + (i < vals.length ? pedaco(vals[i]) : ''), ''));
const cru = (s) => new Cru(s);
module.exports = { h, cru, escapar };
