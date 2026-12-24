'use strict';
// Melhorias. Sem este arquivo, votar e responder continuam funcionando.
for (const bt of document.querySelectorAll('[data-enviar]')) {
  const url = bt.dataset.enviar, nome = bt.textContent;
  bt.hidden = false;
  bt.addEventListener('click', async () => {
    const campo = document.querySelector('.link[value="' + CSS.escape(url) + '"]');
    try {
      if (navigator.share) return void await navigator.share({ url });
      await navigator.clipboard.writeText(url);
      bt.textContent = 'Link copiado';
    } catch (e) {
      if (e.name === 'AbortError') return;
      campo?.select();
      bt.textContent = 'Copie o link acima';
    }
    setTimeout(() => { bt.textContent = nome; }, 3000);
  });
}
for (const c of document.querySelectorAll('.link')) c.addEventListener('focus', () => c.select());

const caixa = document.getElementById('codigo');
if (caixa) {
  const $ = (id) => document.getElementById(id);
  const por = (e) => {
    caixa.dataset.estado = e.estado;
    $('chamada').textContent = e.titulo; $('texto').textContent = e.texto; $('promessa').textContent = e.promessa || '';
    if (e.d) { const s = caixa.querySelector('svg'); s.setAttribute('viewBox', `0 0 ${e.lado} ${e.lado}`); s.querySelector('path').setAttribute('d', e.d); }
  };
  let timer, vence = Date.now() + 8000, pedindo = false;
  const buscar = async () => {
    if (pedindo) return;
    pedindo = true; clearTimeout(timer);
    let espera = 3000;
    const corte = new AbortController(); const t = setTimeout(() => corte.abort(), 8000);
    try {
      const r = await fetch('/tela/codigo', { cache: 'no-store', signal: corte.signal });
      if (r.status === 403) { por({ estado: 'erro', titulo: 'Este link não vale mais', texto: 'Peça um novo aos sócios da Vingou.' }); espera = 60000; }
      else if (!r.ok) throw new Error(r.status);
      else { const e = await r.json(); por(e); espera = e.troca + 150; vence = Date.now() + e.troca + 8000; }
    } catch {
      // Código velho não ajuda ninguém: some assim que deixa de valer.
      if (Date.now() > vence) por({ estado: 'erro', titulo: 'Sem conexão', texto: 'Confira a internet do aparelho. O código volta sozinho.' });
    } finally { clearTimeout(t); pedindo = false; timer = setTimeout(buscar, espera); }
  };
  buscar();
  // Mantém a tela acesa quando o aparelho permite (exige HTTPS).
  const acender = () => { if (document.visibilityState === 'visible') { navigator.wakeLock?.request('screen').catch(() => {}); buscar(); } };
  document.addEventListener('visibilitychange', acender);
  addEventListener('online', buscar);
  acender();
}
