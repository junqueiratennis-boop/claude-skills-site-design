(() => {
'use strict';
const SITE = 'https://www.lumilux.com.br';

// Categorias, marcas e produtos tirados da página inicial atual.
const CATS = [
  { id: 20027113, name: 'Instalação Elétrica',
    brands: ['3M','Cemar','Conex','Daneva','Dispan','Elecon','Exosolda','ExSuper','Forceline','GFC','Hellermann','Intelli','Isolet','Lorenzetti','MTM','Multiduto','Nathiflex','Phoenix Contact','Pial','Semikron','Sindal','Termotécnica','Weidmuller Conexel','Wetzel'],
    items: [
      ['CDP-6','Conector de derivação perfurante','Intelli'],
      ['112MD','Barra de bornes marfim 6 mm² 25 A, 1 a 12 polos','Sindal'],
      ['TEL6170','Grampo terra simples em bronze 16–70 mm²','Termotécnica'],
      ['TAGRP60200','Eletroduto espiral revestido PVC 2", 15 m','Nathiflex'],
      ['A2FB012A/8-11.5/NBR','Prensa cabo A2F BSP 1/2" para áreas classificadas','ExSuper'],
    ] },
  { id: 20027744, name: 'Automação Industrial',
    brands: ['ABB','APC','Hirschmann','Metaltex','Omron','Rockwell - Allen Bradley','Schneider','Sick','Siemens'],
    items: [
      ['LV431852','Disjuntor NSX250N TM160D tetrapolar','Schneider'],
      ['ATV630D18N4Z','Inversor de frequência ATV630, 18 kW, 380–480 Vac','Schneider'],
      ['XS108B3NBL2','Sensor indutivo M08 12–24 Vcc NPN NF, cabo 2 m','Schneider'],
      ['7KN2712-1CE40-0YC0','Licença adicional Powermanager, 2 clientes','Siemens'],
    ] },
  { id: 20027563, name: 'Comando e Sinalização',
    brands: ['Kap','Schmersal','Steck','Weg'],
    items: [
      ['14978553','Inversor CFW500','WEG'],
    ] },
  { id: 20030418, name: 'Fios e Cabos',
    brands: ['Induscabos','Poliron'],
    items: [
      ['5x4','Cabo de controle 1000 V blindado com fita de cobre 5 × 4 mm²','Induscabos'],
    ] },
  { id: 20032611, name: 'Iluminação',
    brands: ['Fortlight','Ledvance','Lumilux','Novvalight','Ourolux','Stella','Technomast','Visolight'],
    items: [
      ['FLVBR-01','Suporte antivibratório para refletores 88 × 100 mm','Fortlight'],
      ['930100207','Poste articulável 3,0 m galvanizado a fogo','Technomast'],
      ['VS4000PINUCL250','Lâmpada halógena infravermelha tubular 250 mm 4000 W','Visolight'],
    ] },
  { id: 20028951, name: 'Equipamentos de Proteção', brands: ['Tagout'], items: [] },
  { id: 20036742, name: 'Ferramentas', brands: ['Megapolo'], items: [] },
  { id: 20032400, name: 'Rede e Dados', brands: ['Furukawa'], items: [] },
  { id: 20032416, name: 'Segurança Eletrônica', brands: ['Intelbras'], items: [] },
  { id: 20043903, name: 'Detecção e Alarme de Incêndio', brands: ['Honeywell','Simplex'], items: [] },
];

const KEY = 'lumilux-proposta-orcamento';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
let list = read();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} render(); };
const has = code => list.some(i => i.code === code);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

// Desenho: a tinta âmbar entra em registro ao aparecer.
const plates = document.querySelector('.plates');
if (plates) {
  const go = () => plates.classList.add('in-register');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { go(); io.disconnect(); } }, { threshold: .4 });
    io.observe(plates);
  } else go();
}

// Categorias
const catsEl = document.querySelector('[data-cats]');
const panel = document.querySelector('[data-panel]');
const catLink = document.querySelector('[data-cat-link]');
let current = 0;

function addButton(item) {
  const [code, name, brand] = item;
  const b = el('button', { type: 'button', className: 'add' });
  const sync = () => {
    const on = has(code);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'No orçamento' : 'Incluir no orçamento';
  };
  b.addEventListener('click', () => {
    if (has(code)) list = list.filter(i => i.code !== code);
    else list.push({ code, name, brand, qty: 1 });
    save(); sync();
  });
  b.dataset.code = code;
  b._sync = sync;
  sync();
  return b;
}

function showCat(i) {
  current = i;
  const c = CATS[i];
  for (const [n, b] of [...catsEl.querySelectorAll('button')].entries()) b.setAttribute('aria-pressed', String(n === i));
  const kids = [el('h3', { textContent: c.name }),
    el('p', { className: 'brands', textContent: `${c.brands.length === 1 ? 'Marca' : 'Marcas'}: ${c.brands.join(', ')}.` })];
  if (c.items.length) {
    kids.push(el('ul', { className: 'items' }, ...c.items.map(it =>
      el('li', {},
        el('span', {}, it[1], el('span', { className: 'meta', textContent: `${it[2]}${/^\d+x\d+$/.test(it[0]) ? '' : ' · ' + it[0]}` })),
        addButton(it)))));
  } else {
    kids.push(el('p', { className: 'empty-note', textContent: 'Nenhum destaque desta categoria na página inicial atual. Veja os produtos na categoria ou peça pelo código.' }));
  }
  panel.replaceChildren(...kids);
  catLink.href = `${SITE}/categoria/${c.id}.html`;
  catLink.textContent = `Ver tudo em ${c.name}`;
}

if (catsEl && panel) {
  CATS.forEach((c, i) => {
    const b = el('button', { type: 'button' }, c.name, el('span', { textContent: String(c.brands.length), title: 'marcas' }));
    b.setAttribute('aria-label', `${c.name}, ${c.brands.length} ${c.brands.length === 1 ? 'marca' : 'marcas'}`);
    b.addEventListener('click', () => showCat(i));
    catsEl.append(el('li', {}, b));
  });
  showCat(0);
}

// Marcas por categoria
const dl = document.querySelector('[data-brands]');
if (dl) for (const c of CATS) {
  dl.append(el('div', {},
    el('dt', {}, el('a', { href: `${SITE}/categoria/${c.id}.html`, textContent: c.name })),
    el('dd', { textContent: c.brands.join(', ') })));
}

// Lista do visitante
const box = document.querySelector('[data-mylist]');
const whats = document.querySelector('[data-whats]');
const mail = document.querySelector('[data-mail]');
const counts = document.querySelectorAll('[data-count]');

function message() {
  if (!list.length) return 'Olá, gostaria de um orçamento.';
  return 'Olá, gostaria de um orçamento destes itens:\n' +
    list.map((i, n) => `${n + 1}. ${i.name} · ${i.brand}${/^\d+x\d+$/.test(i.code) ? '' : ' · ' + i.code} · qtd. ${i.qty}`).join('\n');
}

function render() {
  for (const c of counts) c.textContent = String(list.length);
  if (box) {
    if (!list.length) {
      box.replaceChildren(el('p', { className: 'empty-note', textContent: 'Sua lista está vazia. Inclua produtos na seção Produtos por categoria ou mande a sua própria lista pelo WhatsApp.' }));
    } else {
      box.replaceChildren(el('ol', {}, ...list.map(i => {
        const q = el('input', { type: 'number', min: '1', value: String(i.qty), inputMode: 'numeric' });
        q.style.cssText = 'inline-size:5rem;min-block-size:2.75rem;margin-inline-start:.5rem;padding:.3rem .5rem;font:inherit;border:1.5px solid #2b1946;border-radius:.16em';
        q.setAttribute('aria-label', `Quantidade de ${i.name}`);
        q.addEventListener('change', () => { i.qty = Math.max(1, parseInt(q.value, 10) || 1); save(); });
        const rm = el('button', { type: 'button', textContent: 'Remover' });
        rm.setAttribute('aria-label', `Remover ${i.name}`);
        rm.addEventListener('click', () => {
          list = list.filter(x => x.code !== i.code); save();
          for (const b of document.querySelectorAll('.add')) b._sync?.();
          document.getElementById('h-lista')?.setAttribute('tabindex', '-1');
          document.getElementById('h-lista')?.focus();
        });
        return el('li', {}, `${i.name} (${i.brand})`, q, rm);
      })));
    }
  }
  const text = message();
  if (whats) whats.href = `https://wa.me/551150912400?text=${encodeURIComponent(text)}`;
  if (mail) mail.href = `mailto:contato@lumilux.com.br?subject=${encodeURIComponent('Pedido de orçamento')}&body=${encodeURIComponent(text)}`;
}
render();
})();
