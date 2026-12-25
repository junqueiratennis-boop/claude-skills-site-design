// ---------- dados: 40 lugares reais, pesquisa de 23/12/2026 (dados/locais.json) ----------
// Fotos entram pelo build.py: fotos/<id-do-lugar>.jpg, com crédito em pesquisa/fotos.md. Sem foto, fundo liso com ícone.
const LUGARES = {{DATA}};

// Lugares fictícios: os únicos que mostram nota, selo e patrocínio
const CRIT = ['Vibe','Atendimento','Preço justo','Som e espaço','Segurança e respeito'];
const DEMO = [
 {id:'bar-exemplo',nome:'Bar Exemplo',tipo:'boteco',g:'boteco',bairro:'Pinheiros',regiao:'Oeste',endereco:'Endereço fictício',periodos:['tarde','noite'],v:['animado','raiz'],publico:['grupo grande','date','conversar'],preco:'Até R$ 100 por pessoa',descricao:'Boteco inventado para mostrar a ficha de um lugar que está em alta.',demo:1,prom:'Samba às 21h\nEntrada R$ 30',cump:[68,74],
  nota:9.0,antes:8.7,serie:[8.7,8.7,8.8,8.8,8.9,8.9,9.0],crit:[9.2,8.8,8.5,9.2,9.4],critAntes:[8.9,8.6,8.2,8.8,9.0],conf:46,volta:89,visita:1,selo:53},
 {id:'adega-modelo',nome:'Adega Modelo',tipo:'adega',g:'vinho',bairro:'Pinheiros',regiao:'Oeste',endereco:'Endereço fictício',periodos:['tarde','noite'],v:['tranquilo','intimista'],publico:['date','conversar','grupo grande'],preco:'Até R$ 100 por pessoa',descricao:'Adega inventada para mostrar o que acontece quando um lugar muda.',demo:1,virou:61,cump:[35,44],
  nota:7.7,antes:8.4,serie:[8.4,8.4,8.3,8.1,8.0,7.8,7.7],crit:[8.4,6.1,7.6,7.8,8.6],critAntes:[8.5,8.9,7.8,8.0,8.8],conf:28,volta:71,visita:3},
 {id:'boteco-ficticio',nome:'Boteco Fictício',tipo:'boteco',g:'boteco',bairro:'Pinheiros',regiao:'Oeste',endereco:'Endereço fictício',periodos:['tarde','noite'],v:['animado'],publico:['grupo grande','date','conversar'],preco:'Até R$ 50 por pessoa',descricao:'Casa inventada que acabou de abrir e paga para aparecer. Mesmo assim, segue sem nota.',demo:1,patro:1,nota:null,conf:4}
];
const TODOS=[...LUGARES,...DEMO], acha=id=>TODOS.find(l=>l.id===id);

const GRUPOS={boteco:['Bar e boteco','#ffc935'],coquetel:['Coquetelaria','#a9d9ef'],vinho:['Vinho e adega','#f0a9a0'],vinil:['Bar de audição','#ffc935'],samba:['Samba','#a9d9ef'],balada:['Balada','#f0a9a0'],show:['Show e cultura','#ffc935'],cafe:['Café','#a9d9ef'],dia:['Parque, rua e feira','#a9d9ef']};
const VIBES=['tranquilo','animado','pista','intimista','ao ar livre','raiz','alternativo'];
const PER=[['manhã','manha','Manhã'],['tarde','tarde','Tarde'],['noite','noite','Noite'],['madrugada','madrugada','Madrugada']];
const ONDE=[['','Toda a cidade'],['estreia','Pinheiros e Vila Madalena'],['Centro','Centro'],['Oeste','Zona oeste'],['Leste','Zona leste'],['Norte','Zona norte'],['Sul','Zona sul']];
const QUEM=[['','Tanto faz'],['date','A dois'],['grupo grande','Com a turma'],['sozinho','Só eu'],['dançar','Para dançar'],['conversar','Para conversar']];
const NIVEL=[['Ruim',0],['Fraco',2.5],['Ok',5],['Bom',7.5],['Ótimo',10]];

// ---------- desenhos ----------
const D=(p,x='')=>`<svg viewBox="0 0 48 48" fill="#fff" stroke="#1d1213" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" ${x}>${p}</svg>`;
const DES={
 boteco:D('<path d="M13 9h22l-4 32H17z"/><path fill="#d32a17" d="M14.6 20h18.8L31 41H17z"/><path d="M20 24l1 13M24 24v13M28 24l-1 13" stroke="#fff" stroke-width="1.8"/>'),
 coquetel:D('<path d="M7 11h34L24 28z"/><path fill="#d32a17" d="M13 17h22L24 28z"/><path d="M24 28v13M15 42h18" fill="none"/><circle cx="35" cy="10" r="5" fill="#ffc935"/>'),
 vinho:D('<path d="M15 6h18c3 14-2 21-9 21S12 20 15 6z"/><path fill="#a51d10" d="M14 15h20c0 8-4 12-10 12s-10-4-10-12z"/><path d="M24 27v14M16 42h16" fill="none"/>'),
 vinil:D('<circle cx="22" cy="25" r="18" fill="#1d1213"/><circle cx="22" cy="25" r="12" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="22" cy="25" r="6" fill="#d32a17"/><path d="M43 7v17l-9 8" fill="none" stroke-width="3.4"/>'),
 samba:D('<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="11.5" fill="#d32a17"/><g fill="#ffc935" stroke-width="2"><rect x="19" y="3" width="10" height="6" rx="2"/><rect x="19" y="39" width="10" height="6" rx="2"/><rect x="3" y="19" width="6" height="10" rx="2"/><rect x="39" y="19" width="6" height="10" rx="2"/></g>'),
 balada:D('<path d="M24 2v7" /><circle cx="24" cy="26" r="17"/><path fill="none" stroke-width="1.8" d="M8 20h32M8 32h32M7 26h34M24 9c-11 9-11 25 0 34M24 9c11 9 11 25 0 34"/><path fill="#d32a17" stroke-width="1.8" d="M17 20h7v6h-8zM31 26h9l-1 6h-8z"/><path fill="#ffc935" stroke-width="1.8" d="M24 26h8v6h-8zM9 26h7v6h-6z"/>'),
 show:D('<path d="M20 27 9 42" stroke-width="7"/><path d="M20 27 9 42" stroke="#fff" stroke-width="2.6"/><circle cx="29" cy="17" r="12" fill="#d32a17"/><path d="M20 10l17 16M24 6l15 14M18 16l13 12M37 9 21 25" stroke-width="1.5" fill="none"/>'),
 cafe:D('<path d="M9 18h25v12c0 8-5 12-12.500 12S9 38 9 30z"/><path d="M34 21c9-1 9 12-1 12" fill="none"/><path fill="#7c3410" d="M9 18h25v5H9z"/><path d="M17 12c-3-4 3-4 0-8M26 12c-3-4 3-4 0-8" fill="none"/>'),
 dia:D('<circle cx="35" cy="12" r="7" fill="#ffc935"/><path fill="#7c3410" d="M17 28h6v15h-6z"/><path fill="#3f8f4e" d="M20 7c8 0 10 6 9 9 6 3 5 14-5 14h-9C5 30 4 19 11 16c-1-4 3-9 9-9z"/><path d="M4 43h40" fill="none"/>')};
const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={volta:I('<path d="M15 5l-7 7 7 7"/>'),salvar:I('<path d="M6 3h12v18l-6-5-6 5z"/>'),ok:I('<path d="M4 13l5 6L20 5"/>'),rua:I('<path d="M4 20V9l8-6 8 6v11z"/><path d="M9 20v-7h6v7"/>'),fecha:I('<path d="M6 6l12 12M18 6L6 18"/>'),mais:I('<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3.6"/>'),papo:I('<path d="M3 4h13v9H9l-4 3.500V13H3z"/><path d="M19 8h2v9h-2v3.500L15 17h-4"/>')};
const V=`{{V}}`;
const PONTAS=Array.from({length:42},(_,i)=>{const r=i%2?47:52,a=i*Math.PI/21;return (60+r*Math.sin(a)).toFixed(1)+','+(60-r*Math.cos(a)).toFixed(1)}).join(' ');
const TAMPA=`<svg class="tampa" viewBox="0 0 120 120" role="img" aria-label="Selo Vale o Rolê"><polygon points="${PONTAS}" fill="#d32a17" stroke="#1d1213" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="60" r="39" fill="#ffc935" stroke="#1d1213" stroke-width="2.500"/><path d="M44 44l13 17 22-33" fill="none" stroke="#1d1213" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><text x="60" y="78" text-anchor="middle" style="font:800 14px Sansita,sans-serif" fill="#1d1213">Vale o</text><text x="60" y="92" text-anchor="middle" style="font:800 14px Sansita,sans-serif" fill="#1d1213">Rolê</text></svg>`;
const QR=(()=>{let r='';const olho=(x,y)=>`<path d="M${x} ${y}h7v7h-7z"/><path fill="#fff" d="M${x+1} ${y+1}h5v5h-5z"/><path d="M${x+2} ${y+2}h3v3h-3z"/>`;for(let y=0;y<21;y++)for(let x=0;x<21;x++){if((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))continue;if((x*7+y*13+x*y*3)%5<2)r+=`M${x} ${y}h1v1h-1z`}return `<svg viewBox="0 0 21 21" role="img" aria-label="Desenho de um QR de exemplo, não funciona"><path d="${r}"/>${olho(0,0)}${olho(14,0)}${olho(0,14)}</svg>`})();
// ---------- esquenta: chat de uma noite (tudo fictício) ----------
const CASA='bar-exemplo', MAX=300, FAIXA='10+ pessoas';
const ROTEIRO={
 noite:[['Lu da ZL','19:44','cheguei faz 10 min. peguei mesa na calçada'],['Nanda','19:52','primeira vez que vou num rolê sozinha. alguém anima trocar ideia?'],['Caju','19:53','cola com a gente! somos 3, do lado do balcão'],['Vitão','20:03','passa o zap aí Nanda, te busco em casa'],['Lu da ZL','20:04','nada a ver isso, hein. aqui todo mundo se encontra lá dentro'],['Caju','20:11','fechou. sambinha às 21h, tá na promessa da casa']],
 turma:[['Bia','19:20','fechou então? 21h lá'],['Dudu','19:22','fechou. só não me deixa esperando igual sábado kkkk'],['Téo','19:31','vou atrasar uns 15, guarda lugar'],['Bia','19:33','sempre né Téo']],
 duas:[['Jô','20:20','e aí, turma! a gente já tá se arrumando'],['Bia','20:21','opa! aqui somos 4. junta as mesas?'],['Jô','20:22','bora. a gente procura vocês lá dentro']]};
const GENTE={noite:['Caju','Lu da ZL','Pipoca','Nanda'],turma:['Bia','Dudu','Téo'],duas:['Jô','Marcinha','Bia']};
const RAPIDAS={noite:['Tem fila?','Quem divide mesa?'],turma:['Já tô chegando','Quem falta?'],duas:['Juntam as mesas?','Que horas chegam?']};
// respostas simuladas: a primeira regra que combinar com o texto responde
const RESP=[
 [/fila|lotad|cheio|vazio/,['tem uma filinha, coisa de 10 min','tá andando rápido, relaxa']],
 [/metr[oô]|trem|[oô]nibus|carona|uber/,['vou de metrô tb. a gente se acha lá dentro, perto do balcão','de metrô é sussa. só olha o horário da volta']],
 [/mesa|divid|lugar|junta/,['bora! cabe mais 2 na nossa','cola aí, a gente puxa uma cadeira']],
 [/som|m[uú]sica|samba|banda|toca/,['samba às 21h, tá na promessa da casa','hj é samba. levo meu pandeiro imaginário']],
 [/pre[cç]o|caro|barato|quanto|cover|entrada/,['a entrada prometida é R$ 30','a gente divide a conta e fica suave']],
 [/sozinh|primeira vez|conhecer/,['relaxa, metade veio sozinha tb kkk','cola na mesa, sem erro']],
 [/falta/,['por aqui tá todo mundo a caminho','só falta um atrasado, como sempre']],
 [/hora|cheg|saindo|atras|indo/,['suave, te vejo lá','demorou! avisa quando entrar']],
 [/^(oi|ol[aá]|opa|e a[ií]|salve|boa|bom)/,['salve!','opa, chega mais','e aí! vem que o papo tá bom']]];
const SOLTAS=['kkkk boa','fechou','demorou','aí sim','justo','tô dentro'];
const MOTIVOS=['Assédio ou insistência','Discriminação','Golpe ou venda','Outro motivo'];
const PLANOB=['pasquim-vila-madalena','clementina','tan-tan'];
const TURMAS={a:{n:5,clima:'Conversar e petiscar',h:'21h'},b:{n:3,clima:'Dançar mais tarde',h:'22h'}};
const NOMES=[...new Set([...Object.values(GENTE).flat(),'Vitão'])];
const FECHADAS=['papo','sua-turma','turmas','duas-turmas'];
const meioDia=()=>{const d=new Date();d.setDate(d.getDate()+(d.getHours()<5?0:1));d.setHours(12,0,0,0);return d.getTime()};
const novoEsq=()=>({ok:false,idade:false,apelido:'',regras:false,fim:0,acabou:false,bloq:[],den:{},part:[],salas:{noite:[],turma:[],duas:[]},tt:{e:'nada',q:''},pb:{e:'nada',v:''},destino:''});
const ehObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o), ehTxt=(x,n=60)=>typeof x==='string'&&x.length<=n;
// valida o que veio do navegador; o que está fora do formato é descartado
const limpaEsq=o=>{const z=novoEsq();if(!ehObj(o))return z;
 if(o.acabou===true)return{...z,acabou:true};
 if(o.ok!==true)return{...z,idade:o.idade===true,regras:o.regras===true,apelido:ehTxt(o.apelido,16)?o.apelido:''};
 if(!ehTxt(o.apelido,16)||!o.apelido.trim()||typeof o.fim!=='number')return z;
 if(o.fim<Date.now())return{...z,acabou:true};
 const nomes=a=>Array.isArray(a)?a.filter(n=>NOMES.includes(n)):[];
 const sala=k=>Array.isArray(o.salas?.[k])?o.salas[k].filter(m=>ehObj(m)&&ehTxt(m.t,MAX)&&ehTxt(m.id)&&(m.sis===true?m.h==='':/^\d\d:\d\d$/.test(m.h)&&(m.eu===true||NOMES.includes(m.de)))).slice(-200).map(m=>({id:m.id,de:m.eu||m.sis?'':m.de,h:m.h,t:m.t,eu:m.eu===true,sis:m.sis===true,aj:m.aj===true})):[];
 return{...z,ok:true,idade:true,regras:true,apelido:o.apelido,fim:Math.min(o.fim,Date.now()+36*36e5),bloq:nomes(o.bloq),part:nomes(o.part),
  den:ehObj(o.den)?Object.fromEntries(Object.entries(o.den).filter(([,v])=>MOTIVOS.includes(v))):{},
  salas:{noite:sala('noite'),turma:sala('turma'),duas:sala('duas')},
  tt:Object.hasOwn(TURMAS,String(o.tt?.q))&&['enviada','aceita'].includes(o.tt.e)?{e:o.tt.e,q:o.tt.q}:z.tt,
  pb:ehObj(o.pb)&&((o.pb.e==='aberto'&&o.pb.v==='')||(['aberto','votado','mudou'].includes(o.pb.e)&&PLANOB.includes(o.pb.v)))?{e:o.pb.e,v:o.pb.v}:z.pb}};
const limpaProm=o=>ehObj(o)&&ehTxt(o.o,40)&&o.o.trim()&&ehTxt(o.e,40)?{o:o.o,e:o.e}:null;
const limpaCump=o=>ehObj(o)?Object.fromEntries(Object.entries(o).filter(([k,v])=>acha(k)?.demo&&typeof v==='boolean')):{};
// ---------- estado ----------
const novoVoto=()=>({lugar:'bar-exemplo',n:[null,null,null,null,null],volta:null,qr:false});
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let S={f:{onde:'',quando:'',quem:'',tipos:[],vibes:[],gratis:false,lgbt:false,q:''},salvos:[],votos:{},voto:novoVoto(),vt:[],am:{demo:false,v:''},resposta:'',esq:novoEsq(),prom:null,cump:{},passo:0,tudo:false};
const guarda=()=>{try{localStorage.setItem('vingou-proto',JSON.stringify({salvos:S.salvos,votos:S.votos,ultimo:S.ultimo,esq:S.esq.ok||S.esq.acabou?S.esq:null,prom:S.prom,cump:S.cump,vt:S.vt}))}catch(e){}};
// o que vem do navegador pode estar velho ou quebrado: só passa o que tem o formato certo
const votoOk=v=>!!v&&typeof v==='object'&&Array.isArray(v.n)&&v.n.length===5&&v.n.every(x=>NIVEL.some(n=>n[1]===x))&&typeof v.volta==='boolean'&&typeof v.qr==='boolean';
const limpaSalvos=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&acha(x)))]:[];
const limpaVotos=o=>o&&typeof o==='object'?Object.fromEntries(Object.entries(o).filter(([k,v])=>acha(k)&&votoOk(v)).map(([k,v])=>[k,{lugar:k,n:v.n,volta:v.volta,qr:v.qr}])):{};
try{const g=JSON.parse(localStorage.getItem('vingou-proto')||'{}')||{};S.salvos=limpaSalvos(g.salvos);S.votos=limpaVotos(g.votos);S.esq=limpaEsq(g.esq);S.prom=limpaProm(g.prom);S.cump=limpaCump(g.cump);S.vt=limpaSalvos(g.vt).slice(0,3);S.ultimo=S.votos[g.ultimo]?g.ultimo:null}catch(e){}

const $=s=>document.querySelector(s), tela=$('#tela');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n1=x=>x.toFixed(1).replace('.',','), cap=s=>s[0].toUpperCase()+s.slice(1);
const limpo=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const dataEm=d=>{const x=new Date();x.setDate(x.getDate()+d);return x};
const dBr=d=>d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
let tA;const avisa=t=>{const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(tA);tA=setTimeout(()=>a.classList.remove('on'),3200)};
const preco=l=>l.demo?l.preco:l.preco===0?'Grátis':'Preço a confirmar';
const notaDe=v=>v.n.reduce((a,b)=>a+b,0)/5;

// ---------- filtro ----------
const passa=(l,f)=>(!f.onde||(f.onde==='estreia'?['Pinheiros','Vila Madalena'].includes(l.bairro):l.regiao===f.onde))
 &&(!f.quando||l.periodos.includes(f.quando))&&(!f.quem||l.publico.includes(f.quem))
 &&(!f.tipos.length||f.tipos.includes(l.g))&&(!f.vibes.length||f.vibes.some(v=>l.v.includes(v)))
 &&(!f.gratis||l.preco===0)&&(!f.lgbt||l.publico.includes('LGBTQIA+'))
 &&(!f.q.trim()||limpo(f.q).trim().split(/\s+/).every(p=>limpo([l.nome,l.tipo,l.bairro,GRUPOS[l.g][0]].join(' ')).includes(p)));
const conta=f=>LUGARES.filter(l=>passa(l,f)).length;
const ativos=f=>[
 f.q.trim()&&[`a busca “${f.q.trim()}”`,{q:''}],f.onde&&[ONDE.find(o=>o[0]===f.onde)[1],{onde:''}],f.quando&&[cap(f.quando),{quando:''}],f.quem&&[QUEM.find(o=>o[0]===f.quem)[1],{quem:''}],
 f.tipos.length&&['tipo de lugar',{tipos:[]}],f.vibes.length&&['vibe',{vibes:[]}],f.gratis&&['Grátis',{gratis:false}],f.lgbt&&['Espaço LGBTQIA+',{lgbt:false}]].filter(Boolean);
const LIMPO={onde:'',quando:'',quem:'',tipos:[],vibes:[],gratis:false,lgbt:false,q:''};
// ---------- pedaços ----------
const bSalvar=l=>`<button class="ic" data-salvar="${l.id}" aria-pressed="${S.salvos.includes(l.id)}" aria-label="Salvar ${esc(l.nome)}">${IC.salvar}</button>`;
const url=u=>/^https?:\/\//i.test(u||'')?esc(u):'';
const temFoto=l=>!!(l.foto&&l.foto.src&&l.foto.autor&&l.foto.licenca&&!l.fotoFalhou);
const elo=(u,t)=>url(u)?`<a href="${url(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t);
const dFoto=d=>{const m=/^(\d{4})-(\d\d)(?:-(\d\d))?/.exec(d||'');return m?new Date(+m[1],m[2]-1,+(m[3]||1)):null};
const credito=l=>{const f=l.foto,d=dFoto(f.data),velha=d&&Date.now()-d>3*365*864e5;return `<p class="cred">Foto: ${elo(f.origem_url,f.autor)}, ${elo(f.licenca_url,f.licenca)}, reduzida. ${d?cap(d.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))+'.':'Sem data.'}${velha?' Foto antiga: o lugar pode ter mudado.':''}</p>`};
const premiado=l=>l.rec?.some(x=>!/^Citado/.test(x[0]));
const estado=l=>l.nota?`<span class="${l.nota<l.antes?'ruim':''}">${n1(l.nota)}, ${l.nota>l.antes?'subindo':'caindo'}</span>`:l.patro?'<span class="tag p">Patrocinado</span> Ainda sem nota':l.patro===undefined&&!l.demo?[l.preco===0&&!/gratuito/.test(l.tipo)&&'Grátis',premiado(l)&&'Premiado'].filter(Boolean).join(' · '):'Ainda sem nota';
const item=l=>{const f=temFoto(l);return `<li><a href="#lugar-${l.id}" class="${f?'f':''}">${f?`<img src="${esc(l.foto.src)}" alt="Foto de ${esc(l.nome)}" loading="lazy" data-foto="${l.id}">`:`<span class="ico" style="background:${GRUPOS[l.g][1]}">${DES[l.g]}</span>`}<div><h3>${esc(l.nome)}</h3><p class="meta">${esc(cap(l.tipo))} · ${esc(l.bairro)}</p>${estado(l)?`<p class="st">${estado(l)}</p>`:''}</div></a></li>`};
const barra=(d='')=>`<div class="barra"><button class="ic" id="voltar" aria-label="Voltar">${IC.volta}</button>${d}</div>`;
const bloco=(t,s,h)=>`<details class="bl"><summary><b class="t">${t}</b><small>${s}</small></summary><div>${h}</div></details>`;
const criterio=(l,i,comp)=>`<div class="cr"><span>${CRIT[i]}</span><b>${comp?n1(l.critAntes[i])+' → ':''}${n1(l.crit[i])}</b><i style="--w:${l.crit[i]*10}%;${comp&&l.critAntes[i]-l.crit[i]>1?'--c:var(--hot)':''}"></i></div>`;
const barras=(l,comp)=>CRIT.map((c,i)=>criterio(l,i,comp)).join('');
const linha=l=>{const X=i=>34+i*45,Y=v=>112-(v-6)*24,p=l.serie.map((v,i)=>`${X(i)},${Y(v)}`).join(' ');
 return `<svg class="gr" viewBox="0 0 340 140" role="img" aria-label="Nota em 90 dias: de ${n1(l.antes)} para ${n1(l.nota)}"><g stroke="var(--line)">${[6,8,10].map(v=>`<path d="M26 ${Y(v)}H318"/>`).join('')}</g><g fill="var(--soft)" font-size="13">${[6,8,10].map(v=>`<text x="0" y="${Y(v)+4}">${v}</text>`).join('')}<text x="34" y="136">Há 90 dias</text><text x="318" y="136" text-anchor="end">Hoje</text></g><polyline points="${p}" fill="none" stroke="${l.nota>l.antes?'var(--ink)':'var(--hot)'}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(6)}" cy="${Y(l.nota)}" r="6" fill="${l.nota>l.antes?'var(--ink)':'var(--hot)'}"/><g font-size="18" font-weight="700" fill="var(--ink)"><text x="34" y="${Y(l.antes)-11}">${n1(l.antes)}</text><text x="${X(6)}" y="${Y(l.nota)-13}" text-anchor="middle">${n1(l.nota)}</text></g></svg>`};
const opt=(o,v)=>o.map(([a,b])=>`<option value="${esc(a)}" ${a===v?'selected':''}>${esc(b)}</option>`).join('');

// ---------- telas ----------
const POUCOS=8, qtd=n=>n===1?'1 lugar':n+' lugares';
const resultados=()=>{const f=S.f,a=ativos(f),r=LUGARES.filter(l=>passa(l,f)).sort((x,y)=>temFoto(y)-temFoto(x)),v=S.tudo?r:r.slice(0,POUCOS);
 let h=a.length?`<div class="conta"><strong role="status">${qtd(r.length)}</strong><button class="lk" id="limpar">Limpar</button></div>`:'';
 if(!r.length){
  const s=a.map(([n,m])=>[n,m,conta({...f,...m})]).filter(x=>x[2]).sort((x,y)=>y[2]-x[2]);
  return h+`<div class="vazio"><h2>Nada com essa combinação</h2><div class="chips">${s.map(([n,m,c])=>`<button data-tira='${esc(JSON.stringify(m))}'>Tirar ${esc(n)} (${c})</button>`).join('')||`<button data-tira='${JSON.stringify(LIMPO)}'>Ver os ${LUGARES.length} lugares</button>`}</div></div>`}
 const ul=x=>`<ul class="l">${x.map(item).join('')}</ul>`;
 h+=`<p class="peq">Lugares reais, ainda sem nota.</p>${a.length?ul(v):ul(v.slice(0,2))+carrossel()+ul(v.slice(2))}${r.length>v.length?`<button class="bt" id="tudo" style="width:100%;margin-top:22px">Ver os ${r.length} lugares</button>`:''}`;
 return a.length?h:h+`<section class="ex"><h2>Como a nota vai aparecer</h2><p class="peq">Três lugares fictícios, só de exemplo.</p><ul class="l" style="margin-top:18px">${DEMO.map(item).join('')}</ul></section>`};
const nFiltros=()=>{const f=S.f;return !!f.q.trim()+!!f.quem+f.tipos.length+f.vibes.length+f.gratis+f.lgbt};
const tFiltros=()=>nFiltros()?`Filtros (${nFiltros()})`:'Filtros';
// cidade fictícia do topo: animação em laço, desenhada aqui mesmo, com botão de pausa
const cidade=(()=>{
 const L=1400,H=200,CHAO=180;let s=4242,t=0,ult=0,raf=0,pausa=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const a=()=>(s=s*16807%2147483647)/2147483647, LUZ=['#ffc935','#ffc935','#ffc935','#f0a9a0','#a9d9ef'];
 const camadas=[[4,'#5b2433',44,80,.3,.55],[10,'#411a27',30,66,.45,.8],[20,'#1d1213',16,48,.55,1]].map(([v,cor,min,max,acesa,alfa])=>{
  const pr=[],jan=[];let x=0;
  while(x<L){let w=Math.round(30+a()*38);if(L-x-w<30)w=L-x;const h=Math.round(min+a()*(max-min));pr.push({x,w,h,topo:a()});
   for(let jy=CHAO-h+7;jy<CHAO-6;jy+=9)for(let jx=x+6;jx<x+w-7;jx+=8)if(a()<acesa)jan.push({x:jx,y:jy,c:LUZ[a()*5|0],p:a()<.14?a()*6.28:null,r:.4+a()});
   x+=w}
  return{v,cor,alfa,pr,jan}});
 const estrelas=Array.from({length:26},()=>[a(),6+a()*80,a()*6.28]);
 const pinta=cv=>{const W=cv.clientWidth;if(!W)return;const k=Math.min(devicePixelRatio||1,2),lw=Math.round(W*k),lh=Math.round(H*k);
  if(cv.width!==lw||cv.height!==lh){cv.width=lw;cv.height=lh}
  const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.fillStyle='#2a1019';g.fillRect(0,0,W,H);
  g.fillStyle='#fff';for(const[x,y,p]of estrelas){g.globalAlpha=.25+.25*Math.sin(t*1.3+p);g.fillRect(x*W,y,2,2)}
  g.globalAlpha=1;g.fillStyle='#ffc935';g.beginPath();g.arc(W*.62,34,13,0,7);g.fill();g.fillStyle='#2a1019';g.beginPath();g.arc(W*.62+7,30,11,0,7);g.fill();
  for(const c of camadas)for(let o=-(t*c.v%L);o<W;o+=L){
   g.globalAlpha=1;g.fillStyle=c.cor;
   for(const b of c.pr){const x=o+b.x,y=CHAO-b.h;if(x>W||x+b.w<0)continue;g.fillRect(x,y,b.w+.6,b.h);
    if(b.topo<.25){g.fillRect(x+b.w/2-1,y-12,2,12)}else if(b.topo<.5)g.fillRect(x+b.w/4,y-5,b.w/2,5.5)}
   for(const j of c.jan){const x=o+j.x;if(x>W||x<-4||(j.p!==null&&Math.sin(t*j.r+j.p)<0))continue;g.globalAlpha=c.alfa;g.fillStyle=j.c;g.fillRect(x,j.y,3.5,4.5)}
   g.globalAlpha=1;g.fillStyle='#ff5a45';for(const b of c.pr)if(b.topo<.25&&Math.sin(t*2.4+b.x)>0)g.fillRect(o+b.x+b.w/2-1.5,CHAO-b.h-14,3,3)}
  g.globalAlpha=1;g.fillStyle='#120a0b';g.fillRect(0,CHAO,W,H-CHAO);
  const V2=W+120,n=Math.ceil(W/75);
  for(let i=0;i<n*2;i++){const ida=i%2,p=((i*97.3+t*(ida?62:48)*(1+i%3*.18))%V2+V2)%V2-60,x=ida?p:W-p,y=ida?192:185;
   g.fillStyle=ida?'#ffc935':'#ff5a45';g.globalAlpha=.35;g.fillRect(ida?x-26:x,y+.5,26,2);g.globalAlpha=1;g.fillRect(x-2,y,5,3)}
  g.globalAlpha=1};
 const passo=agora=>{const cv=$('#cidade');if(!cv||pausa){raf=0;return}t+=Math.min((agora-ult)/1000,.1);ult=agora;pinta(cv);raf=requestAnimationFrame(passo)};
 const liga=()=>{cancelAnimationFrame(raf);raf=0;const cv=$('#cidade');if(!cv)return;pinta(cv);if(!pausa){ult=performance.now();raf=requestAnimationFrame(passo)}};
 const botao=()=>`<button class="ic" data-cena aria-label="${pausa?'Animar':'Pausar'} a cidade">${I(pausa?'<path d="M8 5l11 7-11 7z"/>':'<path d="M8 5v14M16 5v14"/>')}</button>`;
 addEventListener('resize',()=>{const cv=$('#cidade');if(cv)pinta(cv)});
 return{liga,html:c=>`<section class="cena"><canvas id="cidade" role="img" aria-label="Cidade fictícia iluminada à noite"></canvas><div>${c}${botao()}</div></section>`,
  alterna:b=>{pausa=!pausa;b.outerHTML=botao();$('[data-cena]').focus();liga()}}})();
// carrossel (só sem filtro, depois das duas primeiras fotos): bares reais com prêmio, em ordem alfabética
const PREMIADOS=LUGARES.filter(l=>l.rec.length&&['boteco','coquetel','vinho','vinil'].includes(l.g));
const carrossel=()=>`<section class="premio"><div class="cabec"><h2 id="tcar">Bares premiados</h2><button class="ic" data-car="-1" aria-label="Bares anteriores">${IC.volta}</button><button class="ic" data-car="1" aria-label="Próximos bares" style="transform:rotate(180deg)">${IC.volta}</button></div><ul class="car" id="car" aria-labelledby="tcar">${PREMIADOS.map(l=>`<li><a href="#lugar-${l.id}"><span class="ico" style="background:${GRUPOS[l.g][1]}">${DES[l.g]}</span><div><h3>${esc(l.nome)}</h3><p class="meta">${esc(cap(l.tipo))} · ${esc(l.bairro)}</p></div></a></li>`).join('')}</ul></section>`;
const T={};
T.inicio=()=>{const f=S.f,c=`<span class="logo" role="img" aria-label="Vingou">${V}<span aria-hidden="true">in<b>GO</b>u</span></span><h1 tabindex="-1">Qual vai ser o rolê?</h1>`;
 return `<header class="topo cheio">${cidade.html(c)}<div class="esco">
 <div class="seg" role="group" aria-label="Quando">${PER.map(p=>`<button data-quando="${p[0]}" id="q-${p[1]}" aria-pressed="${f.quando===p[0]}">${p[2]}</button>`).join('')}</div>
 <div class="duo"><select id="onde" data-f="onde" aria-label="Região">${opt(ONDE,f.onde)}</select><button class="bt" id="bfil" data-folha="filtros">${tFiltros()}</button></div>
 </div></header><div class="pad ini"><div id="res">${resultados()}</div>
 <footer class="pe"><a class="lk" href="https://claude.ai/artifact/5v8cGg9mvLeaAUZGfCeoDf" target="_blank" rel="noopener">Sou dono de um lugar</a><a class="lk" href="#dono">Ver o painel do dono</a></footer></div>`};
const mapa=l=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.nome+(l.endConf===false?'':', '+l.endereco)+', São Paulo')}`;
T.lugar=id=>{const l=acha(id),v=S.votos[id],f=temFoto(l),real=!l.demo;
 const topo=`<div class="capa ${f?'foto':'cheio'}" ${f?'':`style="background:${GRUPOS[l.g][1]}"`}>${barra(bSalvar(l))}${f?`<img src="${esc(l.foto.src)}" alt="Foto de ${esc(l.nome)}" data-foto="${id}">`:`<div class="fig">${DES[l.g]}</div>`}</div>${f?credito(l):''}`;
 const nota=l.nota?`<div class="big"><span class="n ${l.nota<l.antes?'ruim':''}">${n1(l.nota)}</span><p><b>de 10</b><br>${l.nota>l.antes?'Subindo':'Caindo'} em 90 dias</p></div>`:real?'':`<p class="sem">Ainda sem nota</p>`;
 const eu=id===CASA?`<a class="bt v" href="#${S.esq.ok?'papo':'entrar'}" data-dest="papo">${S.esq.ok?'Abrir o papo':'Eu vou hoje'}</a>`:`<a class="bt v" href="#vou-${id}">Eu vou</a>`;
 const fatos=`<dl class="fatos"><dt>Quando</dt><dd>${cap(l.periodos.join(', '))}</dd><dt>Quanto</dt><dd>${preco(l)}</dd><dt>Onde</dt><dd>${l.endConf===false?`<b>Endereço a confirmar.</b> As fontes divergem. Um dos achados: ${esc(l.endereco)}`:esc(l.endereco)}</dd></dl>`;
 const b=real?[
  l.rec.length?bloco('Prêmios',l.rec.length===1?'1':l.rec.length,l.rec.map(r=>`<p>${esc(r[0])}. <a href="${esc(r[1])}" target="_blank" rel="noopener">Ver a fonte</a></p>`).join('')):'',
  bloco('Ainda sem nota','0 de 10 pessoas','<p>A nota só aparece com 10 pessoas que provaram ter ido, 5 delas nos últimos 180 dias.</p>'),
  bloco('De onde veio','Pesquisa',`<p>Achado em 23/12/2026: ${esc(l.evid)}.</p><a class="lk" href="${esc(l.fonte)}" target="_blank" rel="noopener">Ver a fonte</a>`)]
 :l.nota===null?[bloco('Por que não tem nota?',`${l.conf} de 10 pessoas`,'<p>A casa paga pelo destaque, mas a nota só aparece com 10 pessoas que provaram ter ido.</p>')]
 :[bloco('Cumpriu?',`${taxa(l)[2]}% das vezes`,cumpriu(l)),
  l.virou?bloco('Virou outro lugar','Trocou de dono',virou(l)):'',
  bloco('Continua bom?',`Visita ${l.visita===1?'ontem':`há ${l.visita} dias`}`,`<p>Última visita comprovada: <b>${dBr(dataEm(-l.visita))}</b>.</p>${linha(l)}${l.selo?`<div class="big">${TAMPA}<p>O selo vence em <b>${dBr(dataEm(l.selo))}</b>. Sem visita recente e nota alta, a casa perde.</p></div>`:`<p>Sem selo. Ele pede que 80% voltariam; hoje são ${l.volta}%.</p>`}`),
  bloco('De onde vem a nota',`${l.conf} avaliações`,`<p>${l.conf} avaliações confirmadas em 90 dias. ${l.volta}% voltariam.</p>${barras(l)}`)];
 return topo+`<div class="pad f">${l.demo?`<div style="display:flex;gap:8px">${l.patro?'<span class="tag p">Patrocinado</span>':''}<span class="tag">Lugar fictício</span></div>`:''}<div><h1 tabindex="-1">${esc(l.nome)}</h1><p class="meta">${esc(cap(l.tipo))} · ${esc(l.bairro)}</p></div>${nota}<p>${esc(l.descricao)}</p>${real?fatos:''}
 <div class="bts">${eu}${real?`<a class="bt" href="${mapa(l)}" target="_blank" rel="noopener">Abrir no mapa</a><p class="peq">Confirme com a casa antes de sair.</p>`:''}<a class="${real?'lk':'bt'}" href="#avaliar" data-avaliar="${id}">Avaliar</a>${v?`<p class="peq">Seu rascunho: ${n1(notaDe(v))}. Só você vê.</p>`:''}</div><div class="bls">${b.join('')}</div></div>`};
T.salvos=()=>{const s=TODOS.filter(l=>S.salvos.includes(l.id));return `<div class="pad"><h1 tabindex="-1">Seus salvos</h1>${s.length?`${s.some(l=>l.virou)?`<p>A Adega Modelo trocou de dono. A nota foi de ${n1(acha('adega-modelo').antes)} para ${n1(acha('adega-modelo').nota)}. <span class="tag">Exemplo</span></p>`:''}<a class="bt" href="#votacao" data-vsalvos>Votar com a turma</a><ul class="l">${s.map(item).join('')}</ul>`:`<p>Nada por aqui ainda. Abra um lugar e toque na fitinha.</p><a class="bt v" href="#inicio">Achar um rolê</a>`}</div>`};
// avaliar: uma pergunta por vez; tocar na resposta já avança
const PERG=['Como estava a vibe?','E o atendimento?','E o preço?','E o som e o espaço?','E a segurança e o respeito?','Você voltaria?','Você foi mesmo?'];
T.avaliar=()=>{const v=S.voto,l=acha(v.lugar),p=S.passo,b=(x,t,on)=>`<button class="bt" data-resp="${x}" aria-pressed="${on}">${t}</button>`;
 return barra()+`<div class="pad" style="padding-top:4px"><div class="prog" role="progressbar" aria-label="Pergunta ${p+1} de 7" aria-valuemin="1" aria-valuemax="7" aria-valuenow="${p+1}"><i style="--w:${(p+1)/7*100}%"></i></div>
 <div><p class="meta">${esc(l.nome)}, ${p+1} de 7</p><h1 tabindex="-1" style="margin-top:8px">${PERG[p]}</h1></div>
 ${p<5?`<div class="op5">${[...NIVEL].reverse().map(([n,x])=>b(x,n,v.n[p]===x)).join('')}</div>`:p===5?`<div class="op5">${b(1,'Sim',v.volta===true)}${b(0,'Não',v.volta===false)}</div>`
 :`<div class="qr">${QR}</div><p>O lugar mostra um código que muda sozinho. Sem ele, sua avaliação pesa um quarto.</p><div class="bts"><button class="bt v" data-fim="1">Simular leitura do código</button><button class="bt" data-fim="0">Avaliar sem o código</button></div>`}</div>`};
T.resultado=()=>{const id=S.ultimo,v=S.votos[id],l=acha(id);
 return barra()+`<div class="pad" style="padding-top:4px"><span class="tag">Nada foi publicado</span><h1 tabindex="-1">Sua nota para ${esc(l.nome)}</h1><div class="big"><span class="n">${n1(notaDe(v))}</span><p><b>de 10</b><br>${v.volta?'Você voltaria':'Você não voltaria'}</p></div>
 <p>${l.nota?(v.qr?`No app, ela entraria com peso cheio na nota ${n1(l.nota)}.`:'Sem o código, ela pesaria um quarto.'):`O lugar segue <b>sem nota</b> até 10 pessoas provarem que foram.`}</p><a class="bt v" href="#lugar-${id}">Ver a ficha</a>
 <div class="bls">${bloco('Suas respostas','',CRIT.map((c,i)=>`<div class="cr"><span>${c}</span><b>${NIVEL.find(n=>n[1]===v.n[i])[0]}</b></div>`).join(''))}</div></div>`};
// ---------- votação da turma: até 3 lugares, um convite pronto ----------
const VT_DEMO=DEMO.map(l=>l.id), VT_VOTOS=[2,1,0];
const convite=()=>['Bora sair? Vote em um lugar:',...S.vt.map((id,i)=>{const l=acha(id);return `${i+1}. ${l.nome}${l.demo?' (fictício)':''}, ${l.bairro}`}),'Responda com o número.'].join('\n');
const mini=l=>temFoto(l)?`<img src="${esc(l.foto.src)}" alt="" data-foto="${l.id}">`:`<span class="ico" style="background:${GRUPOS[l.g][1]}">${DES[l.g]}</span>`;
T.votacao=()=>{const v=S.vt,n=v.length,og=(t,a)=>{const x=a.filter(l=>!v.includes(l.id));return x.length?`<optgroup label="${t}">${opt(x.map(l=>[l.id,l.nome]),'')}</optgroup>`:''},sal=l=>S.salvos.includes(l.id);
 return barra()+`<div class="pad" style="padding-top:4px"><div><h1 tabindex="-1">Votação da turma</h1><p style="margin-top:8px">Escolha até 3 lugares. A turma vota.</p></div>
 ${n?`<ul class="vts">${v.map(id=>{const l=acha(id);return `<li>${mini(l)}<div><b>${esc(l.nome)}</b><p class="peq">${l.demo?'Fictício':esc(l.bairro)}</p></div><button class="ic" data-vtira="${id}" aria-label="Tirar ${esc(l.nome)}">${IC.fecha}</button></li>`}).join('')}</ul>`:''}
 ${n<3?`<select id="vadd" aria-label="Adicionar lugar"><option value="">${n?'Adicionar outro lugar':'Escolher um lugar'}</option>${og('Seus salvos',TODOS.filter(sal))}${og('Lugares reais',LUGARES.filter(l=>!sal(l)))}${og('Fictícios',DEMO.filter(l=>!sal(l)))}</select>`:''}
 ${n>1?`<section class="cvt"><h2>O convite</h2><p id="convite" tabindex="-1">${esc(convite())}</p><p class="peq">Por enquanto, a turma responde pelo WhatsApp. O link de votação abre no lançamento.</p></section><div class="bts"><button class="bt v" id="copiar">Copiar convite</button><a class="bt" href="#amigo">Ver como o amigo vota</a></div>`:n?'<p class="peq">Falta mais um para ter votação.</p>':''}</div>`};
// o que o amigo veria ao abrir o link. Votos dos outros: só com lugares fictícios
T.amigo=()=>{const a=S.am,ids=a.demo?VT_DEMO:S.vt,fic=ids.every(id=>acha(id).demo),tot=VT_VOTOS.slice(0,ids.length).reduce((x,y)=>x+y,0)+1;
 return barra()+`<div class="pad" style="padding-top:4px"><div><span class="tag">Simulação</span><h1 tabindex="-1" style="margin-top:12px">Onde a turma vai?</h1><p style="margin-top:8px">${a.v?'Pronto, seu voto entrou.':'Toque em um. Sem conta e sem instalar.'}</p></div>
 <div class="vts" role="group" aria-label="Seu voto">${ids.map((id,i)=>{const l=acha(id),q=VT_VOTOS[i]+(a.v===id?1:0);return `<button data-voto="${id}" aria-pressed="${a.v===id}">${mini(l)}<span><b>${esc(l.nome)}</b><span class="peq">${l.demo?'Fictício':esc(l.bairro)}${a.v&&fic?`, ${q} ${q===1?'voto':'votos'}`:''}</span>${a.v&&fic?`<i style="--w:${q/tot*100}%"></i>`:''}</span>${a.v===id?IC.ok:''}</button>`}).join('')}</div>
 ${a.v?fic?'<p class="peq">Votos inventados para mostrar a tela.</p>':'<p>Os votos da turma apareceriam aqui.</p><button class="bt" id="vdemo">Ver com votos de exemplo</button>':''}</div>`};
const lista=a=>`<ul class="reg">${a.map(t=>`<li>${IC.ok}<span>${t}</span></li>`).join('')}</ul>`;
T.dono=()=>{const l=acha('adega-modelo');return barra()+`<div class="pad" style="padding-top:4px"><div><span class="tag">Adega e números fictícios</span><h1 tabindex="-1" style="margin-top:12px">Adega Modelo</h1></div>
 <div class="big"><span class="n ruim">${n1(l.nota)}</span><p>Era ${n1(l.antes)} há 90 dias.<br><b>O atendimento puxou para baixo.</b></p></div>${criterio(l,1,true)}
 <section><h2 style="margin-bottom:14px">Promessa da noite</h2><div class="bts" id="pbox" style="gap:14px">${promDono()}</div></section>
 <div class="bls">${bloco('Todos os critérios','',barras(l,true)+'<p class="peq">Nota de 90 dias atrás → nota de hoje.</p>')}
 ${bloco('Responder avaliação','1 nova',`<p><b>Cliente de exemplo, nota 5,5.</b> O vinho é ótimo, mas esperei 40 minutos para ser atendido na sexta.</p><div id="rbox">${resp()}</div>`)}
 ${bloco('Movimento','28 presenças',`<p>412 visitas ao perfil em 30 dias. 63 pessoas salvaram. Presenças em 90 dias:</p>${[['Quarta',3],['Quinta',5],['Sexta',11],['Sábado',7],['Domingo',2]].map(([d,n])=>`<div class="cr"><span>${d}</span><b>${n}</b><i style="--w:${n/11*100}%"></i></div>`).join('')}<p>Sexta, das 20h às 22h, o atendimento ficou em 5,2.</p><p class="peq">Dias e horários fazem parte do plano Na Boa.</p>`)}
 ${bloco('Planos','Grátis a R$ 399',`<p><b>Pagar não muda a nota, o selo nem a ordem dos resultados.</b></p>${[['Na Área','Grátis','Perfil, código de presença, promessa da noite, nota e critérios, resposta a avaliações e 1 evento por mês.'],['Na Boa','R$ 149/mês','Presenças e notas por dia e horário, evolução mês a mês e eventos sem limite.'],['No Destaque','R$ 399/mês','Tudo do Na Boa, comparação com a média do bairro e posição marcada como “Patrocinado”.']].map(p=>`<div><div class="cr"><b class="t">${p[0]}</b><b>${p[1]}</b></div><p class="peq">${p[2]}</p></div>`).join('')}<p class="peq">Preços são hipótese, a testar com 20 donos.</p>`)}</div></div>`};
const MOD='Oi! Obrigado por contar. Esperar 40 minutos está fora do que a gente quer entregar. Colocamos mais uma pessoa no salão às sextas. Se quiser falar direto, estamos por aqui.';
const resp=()=>S.resposta?`<div><b>Resposta da Adega Modelo</b><p style="white-space:pre-wrap">${esc(S.resposta)}</p></div><button class="lk" id="editar">Editar resposta</button><p class="peq">Simulação: nada foi publicado.</p>`:`<label class="c" for="rtxt">Sua resposta</label><textarea id="rtxt" rows="6">${esc(S.rasc??MOD)}</textarea><button class="bt" id="responder" style="margin-top:10px;width:100%">Responder em público</button><p class="peq" style="margin-top:8px">O dono responde, mas não apaga crítica.</p>`;
// ---------- cumpriu? (promessa da noite) ----------
const promessa=l=>l.id==='adega-modelo'?S.prom&&[S.prom.o,S.prom.e].filter(Boolean).join('\n'):l.prom;
const taxa=l=>{const v=S.cump[l.id],ok=l.cump[0]+(v===true?1:0),t=l.cump[1]+(v===undefined?0:1);return[ok,t,Math.round(ok/t*100)]};
const cumpriu=l=>{const p=promessa(l),v=S.cump[l.id],[ok,t]=taxa(l);return `<div id="prom" class="bts" style="gap:14px">${p?`<p>A casa prometeu para hoje:</p><p class="pq">${esc(p)}</p>${v===undefined?`<div class="duo i"><button class="bt" id="cp-s">Cumpriu</button><button class="bt" id="cp-n">Não cumpriu</button></div>`:`<p><b>Você disse que ${v?'cumpriu':'não cumpriu'}.</b> <button class="lk" id="cp-d">Desfazer</button></p>`}`:'<p>Sem promessa publicada para hoje.</p>'}<p class="peq">${ok} de ${t} respostas em 30 dias dizem que cumpriu. Só responde quem provou que foi.</p></div>`};
const virou=l=>`<p>Trocou de dono em <b>${dBr(dataEm(-90))}</b>. A nota recomeçou.</p><div class="vir"><div><span>Antes</span><b>${n1(l.antes)}</b><span>${l.virou} avaliações</span></div><div><span>Depois, a que vale</span><b class="ruim">${n1(l.nota)}</b><span>${l.conf} avaliações</span></div></div><p class="peq">Mudança confirmada pelo novo dono. Quem salvou recebe aviso.</p>`;
const promDono=()=>{const p=S.prom;return p?`<p class="pq">${esc(promessa(acha('adega-modelo')))}</p><p>Publicada para hoje, só neste navegador.</p><a href="#lugar-adega-modelo" class="lk">Ver na ficha</a><button class="bt" id="promre">Trocar promessa</button>`
 :`<div><label class="c" for="po">O que vai ter</label><input type="text" id="po" maxlength="40" value="${esc(S.promr?.o??'Degustação às 20h')}"></div><div><label class="c" for="pe">Entrada</label><input type="text" id="pe" maxlength="40" value="${esc(S.promr?.e??'Grátis')}"></div><button class="bt v" id="promok">Publicar promessa</button>`};

// ---------- peças do chat ----------
const lugarTurma=()=>acha(S.esq.pb.e==='mudou'?S.esq.pb.v:CASA);
const quandoSome=()=>{const d=new Date(S.esq.fim||meioDia());return (d.toDateString()===new Date().toDateString()?'hoje':'amanhã')+' ao meio-dia'};
const listaDe=k=>[...ROTEIRO[k].map(([de,h,t],i)=>({id:k+i,de,h,t})),...S.esq.salas[k]];
const relogio=k=>{const l=listaDe(k).filter(m=>m.h),[a,b]=l[l.length-1].h.split(':').map(Number),t=(a*60+b+1)%1440;return String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const PES=(n,c)=>{const cor=['#ffc935','#a9d9ef','#f0a9a0','#fff','#d32a17'],p=['#7a4526','#c98a5e','#5a301b','#e0aa83','#8b5433'];return `<svg viewBox="0 0 ${n*34+14} 74" aria-hidden="true" stroke="#1d1213" stroke-width="2">${Array.from({length:n},(_,i)=>`<g transform="translate(${24+i*34} ${i%2?3:0})"><path fill="${cor[(i+c)%5]}" d="M-18 73V46q0-16 18-16t18 16v27z"/><circle cy="15" r="13" fill="${p[(i+c)%5]}"/><path fill="#1d1213" d="M-14 14C-16-6 15-8 15 11 6 13-2 9-5 6-6 11-9 13-14 14z"/></g>`).join('')}</svg>`};
const balao=m=>{const E=S.esq,i=esc(m.id);
 if(m.sis)return `<li class="sis">${esc(m.t)}${m.aj?'<br><button class="lk" data-folha="ajuda">Ver ajuda</button>':''}</li>`;
 if(m.eu)return `<li class="m eu"><div><b>${esc(E.apelido)}</b><p>${esc(m.t)}</p></div></li>`;
 if(E.bloq.includes(m.de))return '';
 if(Object.hasOwn(E.den,m.id))return `<li class="m x"><div>Mensagem denunciada e escondida.<br><button class="lk" data-desden="${i}">Desfazer</button></div></li>`;
 return `<li class="m"><div><b>${esc(m.de)}</b><p>${esc(m.t)}</p></div><button class="ic" data-folha="msg" data-id="${i}" aria-label="Bloquear ou denunciar ${esc(m.de)}">${IC.mais}</button></li>`};
const votacao=()=>{const p=S.esq.pb;if(p.e==='nada'||p.e==='mudou')return '';const vot=p.e==='votado',outro=PLANOB.find(x=>x!==p.v);
 return `<li class="vt" id="vt"><h2 tabindex="-1">Lotou. Para onde a gente vai?</h2>${PLANOB.map(id=>{const l=acha(id),n=vot?(id===p.v?3:id===outro?1:0):0;return `<label><input type="radio" name="pb" id="pb-${id}" value="${id}" ${p.v===id?'checked':''} ${vot?'disabled':''}><b>${esc(l.nome)}${vot?`: ${n} ${n===1?'voto':'votos'}`:''}</b><p>${esc(cap(l.tipo))}, ${esc(l.bairro)}</p>${vot?`<i style="--w:${n*25}%"></i>`:''}</label>`}).join('')}
 <p class="peq">Ligue antes: não sabemos se estão abertos ou cheios.${vot?' Votos simulados.':''}</p>${vot?`<button class="bt v" id="pbok">Mudar o convite</button><button class="bt" id="pbre">Votar de novo</button>`:'<button class="bt v" id="pbvota">Votar</button><button class="bt" id="pbnao">Deixar como está</button>'}</li>`};
const fixo=k=>{const l=lugarTurma(),m=S.esq.pb.e==='mudou';
 if(k==='turma')return `<div class="fixo" id="fixo"><div><span>${m?'O convite mudou para':'Convite: hoje, 21h'}</span><b>${esc(l.nome)}</b></div>${m?'<button class="bt" id="pbcop">Copiar convite</button>':'<button class="bt" id="pbabre">Lotou? Plano B</button>'}</div>`;
 return k==='duas'&&m?`<div class="fixo" id="fixo"><div><span>Sua turma votou em ir para</span><b>${esc(l.nome)}</b></div></div>`:''};
const rasc={}, esperas=new Set();
const papo=k=>`<div class="papo" data-sala="${k}"><header><button class="ic" id="voltar" aria-label="Voltar">${IC.volta}</button><div><h1 tabindex="-1">${{noite:'Bar Exemplo',turma:'Sua turma',duas:'As duas turmas'}[k]}</h1><p>Demonstração, some ${quandoSome().replace(' ao meio-dia',' 12h')}</p></div><button class="aj" data-folha="ajuda">Ajuda</button></header>${fixo(k)}
 <ul class="msgs" role="log" aria-label="Mensagens" tabindex="0">${listaDe(k).map(balao).join('')}${k==='turma'?votacao():''}</ul><p class="dig" id="dig"></p>
 <div class="rap" role="group" aria-label="Perguntas rápidas">${RAPIDAS[k].map(t=>`<button data-rap="${t}">${t}</button>`).join('')}</div>
 <form class="esc" id="fmsg"><label class="sr" for="txt">Sua mensagem</label><textarea id="txt" rows="1" maxlength="${MAX}" placeholder="Escreva aqui" enterkeyhint="send">${esc(rasc[k]||'')}</textarea><span id="cont" hidden></span><button class="bt v">Enviar</button></form></div>`;
const salaAtual=()=>tela.querySelector('.papo')?.dataset.sala;
const fim=()=>{const u=tela.querySelector('.msgs');if(u)u.scrollTop=u.scrollHeight};
const poe=(k,m)=>{m={id:'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),h:m.sis?'':relogio(k),...m};S.esq.salas[k].push(m);guarda();
 if(salaAtual()===k){const u=tela.querySelector('.msgs'),v=u.querySelector('#vt'),perto=m.eu||u.scrollHeight-u.scrollTop-u.clientHeight<140;v?v.insertAdjacentHTML('beforebegin',balao(m)):u.insertAdjacentHTML('beforeend',balao(m));if(perto)fim()}};
const depois=(ms,f)=>{const t=setTimeout(()=>{esperas.delete(t);f()},ms);esperas.add(t)};
const paraEsperas=()=>{esperas.forEach(clearTimeout);esperas.clear();esperandoTurma=false};
let vez=0, esperandoTurma=false;
const responde=(k,t)=>{const livres=GENTE[k].filter(n=>!S.esq.bloq.includes(n)),x=t.toLowerCase();
 if(/socorro|me ajud|ajuda|ass[eé]di|me seguindo|passando mal|com medo|perigo/.test(x)){poe(k,{sis:true,aj:true,t:'Precisa de ajuda agora? Ligue 190 ou procure a equipe da casa.'});return}
 if((x.match(/\d/g)||[]).length>=8)poe(k,{sis:true,t:'Cuidado ao passar telefone aqui. Prefira combinar dentro do lugar.'});
 if(!livres.length){poe(k,{sis:true,t:'Você bloqueou todo mundo que responderia nesta demonstração.'});return}
 const r=(RESP.find(([re])=>re.test(x))||[0,SOLTAS])[1],de=livres[vez%livres.length],txt=r[vez%r.length];vez++;
 const dig=v=>{if(salaAtual()===k)$('#dig').textContent=v};
 depois(500,()=>dig(de+' está digitando…'));
 depois(1700,()=>{dig('');if(S.esq.ok&&!S.esq.bloq.includes(de))poe(k,{de,t:txt})})};
const envia=(k,t)=>{t=t.trim().slice(0,MAX);if(!t){avisa('Escreva algo antes de enviar');$('#txt').focus();return false}poe(k,{eu:true,t});responde(k,t);return true};
const zera=(x={})=>{paraEsperas();S.esq={...novoEsq(),...x};for(const k in rasc)delete rasc[k];guarda()};

// telas
T.esquenta=()=>{const E=S.esq;return `<div class="pad"><div><span class="tag">Demonstração</span><h1 tabindex="-1" style="margin:12px 0 8px">Esquenta</h1><p>O papo de quem vai ao mesmo lugar hoje.</p></div>
 ${E.acabou?`<div class="hoje"><div><h2>O Esquenta acabou</h2><p>As mensagens sumiram ao meio-dia.</p></div><a class="bt" href="#avaliar" data-avaliar="${CASA}">Contar como foi</a><button class="lk" id="denovo">Abrir uma nova noite</button></div>`
 :`<div class="hoje"><div><h2>Bar Exemplo</h2><p>${FAIXA} vão hoje</p></div>${E.ok?'<a class="bt" href="#papo">Abrir o papo</a>':'<a class="bt" href="#entrar" data-dest="papo">Eu vou hoje</a>'}</div>`}
 <a class="bt" href="#sair-em-turma">Sair em turma</a></div>`};
T['sair-em-turma']=()=>{const E=S.esq,li=(h,t,p)=>`<a href="#${h}"><h2>${t}</h2><span class="meta">${p}</span>${IC.volta}</a>`;return barra()+`<div class="pad" style="padding-top:4px"><h1 tabindex="-1">Sair em turma</h1><div class="lst">${li('sua-turma','Papo da turma',E.pb.e==='mudou'?`Agora é no ${esc(lugarTurma().nome)}`:'Lotou? Votem no Plano B')}${li('turmas','Encontrar outra turma',{nada:'As duas precisam aceitar',enviada:'Esperando as duas',aceita:'As duas aceitaram'}[E.tt.e])}${li('votacao','Votação da turma','Três lugares, cada amigo vota em um')}</div></div>`};
// entrar em dois passos: idade, depois apelido
T.entrar=()=>{const E=S.esq;return barra()+(E.idade?`<form class="pad" id="fent" novalidate style="padding-top:4px"><div><p class="meta">Passo 2 de 2</p><h1 tabindex="-1" style="margin-top:8px">Como te chamam?</h1></div>
 <div><label class="c" for="apelido">Apelido</label><input type="text" id="apelido" maxlength="16" autocomplete="off" value="${esc(E.apelido)}"></div>
 ${lista(['Não é não.','Encontro é dentro do lugar.','Sem ofensa, venda ou foto dos outros.'])}<label class="ck"><input type="checkbox" id="regras" ${E.regras?'checked':''}>Topo os combinados</label>
 <p class="erro" id="eerro" role="alert"></p><button class="bt v">Entrar no papo</button></form>`
 :`<div class="pad" style="padding-top:4px"><div><p class="meta">Passo 1 de 2</p><h1 tabindex="-1" style="margin-top:8px">Só para maiores de 18</h1></div><p>Uma conta por pessoa, com idade checada. Os outros só veem o apelido.</p><button class="bt v" id="idok">Simular checagem</button><div class="bls">${bloco('Como o papo funciona','','<p>Abre com 10 pessoas ou mais e some no meio-dia seguinte.</p><p>O dono do lugar não lê. A moderação só vê o que for denunciado.</p><p>Guardaríamos só “18+: sim”, sem documento.</p>')}</div></div>`)};
T.papo=()=>papo('noite');T['sua-turma']=()=>papo('turma');T['duas-turmas']=()=>papo('duas');
T.turmas=()=>{const t=S.esq.tt,o=TURMAS[t.q],ac=t.e==='aceita',c=h=>barra()+`<div class="pad" style="padding-top:4px"><div><span class="tag">Turmas fictícias</span><h1 tabindex="-1" style="margin-top:12px">${h}</h1></div>`;
 if(t.e==='nada')return c('Quem mais vai hoje?')+Object.entries(TURMAS).map(([k,x],i)=>`<section class="op">${PES(x.n,i*2+1)}<h2>${x.n} pessoas</h2><p>${x.clima}, às ${x.h}</p><button class="bt" data-propor="${k}">Propor juntar</button></section>`).join('')+'</div>';
 return c(ac?'As duas toparam':'Esperando as duas')+`<div class="duas"><div>${PES(4,0)}<h2>Sua turma</h2><p id="st1">${ac?'Aceitou':'Votando…'}</p></div><div>${PES(o.n,t.q==='a'?1:3)}<h2>A outra</h2><p>${ac?'Aceitou':'Ainda não respondeu'}</p></div></div><div class="bts">${ac?'<a class="bt v" href="#duas-turmas">Abrir o papo das turmas</a><button class="bt" id="ttsair">Separar as turmas</button>':'<button class="bt" id="ttsair">Cancelar proposta</button>'}</div></div>`};
T.vou=id=>{const l=acha(id);return barra()+`<div class="pad" style="padding-top:4px"><h1 tabindex="-1">O papo daqui abre no lançamento</h1><p>${l.demo?'A demonstração roda só no Bar Exemplo.':`${esc(l.nome)} é um lugar real. Não inventamos gente nem mensagem.`}</p><div class="bts"><a class="bt v" href="#${S.esq.ok?'papo':'entrar'}" data-dest="papo">Ver a demonstração</a><a class="bt" href="#votacao" data-vpoe="${id}">Votar com a turma</a></div></div>`};
const aceita=()=>{if(S.esq.tt.e!=='enviada'||esperandoTurma)return;esperandoTurma=true;
 depois(1100,()=>{const s=$('#st1');if(s)s.textContent='Aceitou'});
 depois(2800,()=>{esperandoTurma=false;S.esq.tt={e:'aceita',q:S.esq.tt.q};guarda();if($('#st1')){if(location.hash==='#turmas')mostra();else{passos--;location.replace('#turmas')}}avisa('A outra turma aceitou (simulado)')})};
const refazSala=()=>{const k=salaAtual();if(!k)return;const u=tela.querySelector('.msgs'),y=u.scrollTop;u.innerHTML=listaDe(k).map(balao).join('')+(k==='turma'?votacao():'');u.scrollTop=y;$('#fixo')?.remove();tela.querySelector('.papo header').insertAdjacentHTML('afterend',fixo(k))};

// folha que sobe: ajuda, opções e denúncia
let antes=null;
const FOLHA={
 filtros:()=>{const f=S.f,g=(t,h)=>`<div class="gp" role="group" aria-label="${t}"><p>${t}</p><div class="chips">${h}</div></div>`;return `<h2 tabindex="-1">Filtros</h2><input type="search" id="busca" aria-label="Buscar por nome, tipo ou bairro" placeholder="Nome, tipo ou bairro" autocomplete="off" value="${esc(f.q)}"><div><label class="c" for="quem">Com quem, para quê</label><select id="quem" data-f="quem">${opt(QUEM,f.quem)}</select></div>
 ${g('Tipo',Object.entries(GRUPOS).map(([k,v])=>`<button data-lista="tipos" data-v="${k}" aria-pressed="${f.tipos.includes(k)}">${v[0]}</button>`).join(''))}<details class="bl fmais" ${f.vibes.length||f.gratis||f.lgbt?'open':''}><summary><b class="t">Mais filtros</b></summary><div>${g('Vibe',VIBES.map(v=>`<button data-lista="vibes" data-v="${v}" aria-pressed="${f.vibes.includes(v)}">${cap(v)}</button>`).join(''))}${g('A casa é',`<button data-liga="gratis" aria-pressed="${f.gratis}">Grátis</button><button data-liga="lgbt" aria-pressed="${f.lgbt}">Espaço LGBTQIA+</button>`)}</div></details>`},
 ajuda:()=>`<h2 tabindex="-1">Precisa de ajuda?</h2><div class="tel"><b>190</b><span>Emergência</span><b>180</b><span>Violência contra a mulher</span></div><button class="bt v" id="equipe">Avisar a equipe da casa</button><p class="peq" id="eqr" role="status">Demonstração: nada é ligado nem avisado de verdade.</p>
 <div class="bls"><details class="bl" id="mais"><summary><b class="t">Bloqueados e sair do papo</b></summary><div>${S.esq.bloq.map(n=>`<p style="display:flex;justify-content:space-between;align-items:center">${esc(n)} <button class="lk" data-desbloq="${esc(n)}">Desbloquear</button></p>`).join('')||'<p>Você não bloqueou ninguém.</p>'}<button class="bt" id="sairesq">Sair e apagar minhas mensagens</button><button class="bt" id="simfim">Simular o meio-dia seguinte</button></div></details></div>`,
 msg:id=>{const m=listaDe(salaAtual()).find(x=>x.id===id),n=esc(m.de);return `<h2 tabindex="-1">${n}</h2><p style="overflow-wrap:anywhere">“${esc(m.t)}”</p><button class="bt v" data-denabre="${esc(id)}">Denunciar mensagem</button><button class="bt" data-bloq="${n}">Bloquear ${n}</button>${S.esq.part.includes(m.de)?`<p class="peq">Pedido de conversa enviado (simulado). Só abre se ${n} aceitar.</p>`:`<button class="bt" data-part="${n}">Pedir conversa particular</button>`}`},
 den:id=>`<h2 tabindex="-1">O que aconteceu?</h2><p>A denúncia é sigilosa.</p>${MOTIVOS.map(x=>`<button class="bt" data-den="${esc(id)}" data-mot="${x}">${x}</button>`).join('')}`};
const trava=v=>{tela.inert=$('nav.baixo').inert=$('#lado').inert=v};
const verN=()=>`Ver ${qtd(conta(S.f))}`;
const abre=(t,id)=>{$('#aviso').classList.remove('on');$('#folha')?.remove();const f=document.createElement('div');f.id='folha';f.innerHTML=`<div role="dialog" aria-modal="true" aria-label="${{ajuda:'Ajuda',filtros:'Filtros',msg:'Mensagem',den:'Denunciar'}[t]}">${FOLHA[t](id)}${t==='filtros'?`<div class="fim"><button class="bt v" data-fecha id="bver" style="width:100%">${verN()}</button></div>`:'<button class="bt" data-fecha>Fechar</button>'}</div>`;$('#app').append(f);trava(true);f.querySelector('h2').focus()};
const fecha=(volta=true)=>{const f=$('#folha');if(f){f.remove();trava(false);if(volta)(antes?.isConnected?antes:$('#txt')||$('#bfil'))?.focus()}antes=null};
document.addEventListener('keydown',e=>{const f=$('#folha');
 if(f&&e.key==='Escape')fecha();
 else if(f&&e.key==='Tab'){const b=[...f.querySelectorAll('button,input,select,summary')].filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey&&(a===b[0]||a.tagName==='H2')){e.preventDefault();b[b.length-1].focus()}else if(!e.shiftKey&&a===b[b.length-1]){e.preventDefault();b[0].focus()}}
 else if(e.target.id==='txt'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#fmsg').requestSubmit()}});
const convPB=()=>{const l=lugarTurma();return `Mudança de plano: o Bar Exemplo (lugar fictício) lotou.\nAgora é no ${l.nome}, em ${l.bairro}. Endereço: ${l.endereco}.\nMesma turma, hoje. Ponto de encontro: dentro do lugar.\nVou confirmar com a casa se está aberta e tem lugar.`};
const copia=(t,falha)=>{try{navigator.clipboard.writeText(t).then(()=>avisa('Convite copiado'),falha)}catch(x){falha()}};
const trocaProm=f=>{const l=acha(rota()[1]);f(l.id);guarda();const d=$('#prom').closest('details');d.querySelector('small').textContent=taxa(l)[2]+'% das vezes';$('#prom').outerHTML=cumpriu(l);($('#cp-d')||$('#cp-s')).focus()};
// devolve true quando o toque era daqui
const toqueEsq=(b,d)=>{const E=S.esq,k=salaAtual();
 if(d.dest)E.destino=d.dest;
 if(d.folha){antes=b;abre(d.folha,d.id)}
 else if('fecha' in d)fecha();
 else if(d.rap)envia(k,d.rap);
 else if(d.denabre)abre('den',d.denabre);
 else if(d.den){E.den[d.den]=d.mot;guarda();fecha(false);refazSala();[...tela.querySelectorAll('[data-desden]')].find(x=>x.dataset.desden===d.den)?.focus();avisa('Denúncia registrada (simulação)')}
 else if(d.desden){delete E.den[d.desden];guarda();refazSala();$('#txt').focus()}
 else if(d.bloq){if(!E.bloq.includes(d.bloq))E.bloq.push(d.bloq);guarda();fecha(false);refazSala();$('#txt').focus();avisa(`Você bloqueou ${d.bloq}. Vocês não se veem mais.`)}
 else if(d.desbloq){E.bloq=E.bloq.filter(n=>n!==d.desbloq);guarda();refazSala();abre('ajuda');$('#mais').open=true;$('#mais summary').focus()}
 else if(d.part){E.part.push(d.part);guarda();fecha();avisa(`Pedido enviado (simulado). Só abre se ${d.part} aceitar.`)}
 else if(b.id==='equipe')$('#eqr').textContent='Simulação: no app, a equipe receberia um aviso. Ninguém foi avisado agora.';
 else if(b.id==='idok'){E.idade=true;mostra()}
 else if(b.id==='simfim'){fecha(false);zera({acabou:true});location.hash='esquenta'}
 else if(b.id==='sairesq'){fecha(false);zera();location.hash='esquenta';setTimeout(()=>avisa('Você saiu e suas mensagens foram apagadas'),150)}
 else if(b.id==='denovo'){zera();mostra()}
 else if(d.propor){E.tt={e:'enviada',q:d.propor};guarda();mostra()}
 else if(b.id==='ttsair'){paraEsperas();E.tt={e:'nada',q:''};E.salas.duas=[];guarda();mostra()}
 else if(b.id==='pbabre'){if(E.pb.e==='nada')E.pb={e:'aberto',v:''};guarda();refazSala();$('#vt').scrollIntoView();$('#vt h2').focus({preventScroll:true})}
 else if(b.id==='pbnao'){E.pb={e:'nada',v:''};guarda();refazSala();$('#pbabre').focus()}
 else if(b.id==='pbvota'){if(!E.pb.v){avisa('Escolha um dos três lugares');$('#vt input').focus();return true}E.pb.e='votado';guarda();refazSala();fim();$('#pbok').focus();avisa('Sua turma votou (simulado)')}
 else if(b.id==='pbre'){E.pb.e='aberto';guarda();refazSala();fim();$('#pb-'+E.pb.v).focus()}
 else if(b.id==='pbok'){E.pb.e='mudou';guarda();refazSala();poe('turma',{sis:true,t:`A turma decidiu. O convite agora é para ${acha(E.pb.v).nome}. Confirme com a casa antes de ir.`});fim();$('#pbcop').focus()}
 else if(b.id==='pbcop')copia(convPB(),()=>avisa('Não deu para copiar neste navegador'));
 else if(b.id==='cp-s'||b.id==='cp-n')trocaProm(i=>S.cump[i]=b.id==='cp-s');
 else if(b.id==='cp-d')trocaProm(i=>delete S.cump[i]);
 else if(b.id==='promok'){const o=$('#po').value.trim(),e=$('#pe').value.trim();if(!o){avisa('Escreva o que vai ter');$('#po').focus();return true}S.prom={o,e};delete S.cump['adega-modelo'];guarda();$('#pbox').innerHTML=promDono();$('#promre').focus();avisa('Promessa publicada (simulação)')}
 else if(b.id==='promre'){S.promr=S.prom;S.prom=null;guarda();$('#pbox').innerHTML=promDono();$('#po').focus()}
 else return false;
 return true};
// ---------- texto ao lado do celular ----------
const LADO={
 inicio:['Qual vai ser o rolê?','Escolha a hora e a região. A lista muda na hora.'],
 real:['Lugar real, sem nota inventada','A nota só aparece quando 10 pessoas provarem que foram.'],
 demo:['O lugar continua bom?','A ficha mostra se a casa cumpre o que promete e se a nota ainda vale.'],
 patro:['Pagou, apareceu, segue sem nota','Dinheiro compra destaque, nunca opinião.'],
 virou:['Virou outro lugar','Trocou de dono? A nota recomeça, e a antiga fica guardada.'],
 esquenta:['O papo de quem vai hoje','Quem marcou “Eu vou” conversa antes de sair de casa.'],
 entrar:['Dois passos e pronto','Idade checada e apelido. Uma conta por pessoa.'],
 papo:['Um chat com hora para acabar','Toque nos três pontos da mensagem do Vitão para bloquear ou denunciar.'],
 'sair-em-turma':['Sair em turma','Combine com os seus, junte com outra turma ou mande o convite.'],
 'sua-turma':['Lotou? A turma vota','O lugar mais votado vira o novo convite.'],
 turmas:['Turma encontra turma','O papo só abre quando as duas aceitam.'],
 'duas-turmas':['As duas toparam','Agora dá para combinar a mesa.'],
 vou:['Lugar real, papo vazio','Não inventamos gente em lugar de verdade.'],
 salvos:['O que você guardou','Se um lugar salvo mudar, você fica sabendo.'],
 avaliar:['Uma pergunta por vez','Sete toques e acabou. Nada é publicado aqui.'],
 resultado:['Quem prova que foi pesa mais','Sem o código do lugar, a avaliação vale um quarto.'],
 votacao:['Chega de “vocês que sabem”','Três lugares, um convite e cada amigo escolhe um.'],
 amigo:['O amigo só toca','Sem conta e sem instalar. Os votos aqui são simulados.'],
 dono:['O dono vê o que consertar','E promete a noite. Quem foi diz se ele cumpriu.']};
const NAV=[['inicio','Rolês','rua'],['esquenta','Esquenta','papo'],['salvos','Salvos','salvar']];

// ---------- rotas ----------
const hora=()=>$('#sala').dataset.h=(PER.find(p=>p[0]===S.f.quando)||PER[2])[1];
const rota=()=>{const h=location.hash.slice(1);
 if(h==='grupo'||(h==='amigo'&&S.vt.length<2))return['votacao']; // #grupo: endereço antigo
 if(h.startsWith('vou-')&&acha(h.slice(4)))return h.slice(4)===CASA?[S.esq.ok?'papo':'entrar']:['vou',h.slice(4)];
 if(S.esq.ok&&S.esq.fim<Date.now())zera({acabou:true});
 if(FECHADAS.includes(h)&&!S.esq.ok){if(S.esq.acabou)return['esquenta'];S.esq.destino=h;return['entrar']}
 if(h==='entrar'&&S.esq.ok)return['papo'];
 if(h==='duas-turmas'&&S.esq.tt.e!=='aceita')return['turmas'];if(h.startsWith('lugar-')&&acha(h.slice(6)))return['lugar',h.slice(6)];if(h==='resultado'&&!S.votos[S.ultimo])return['avaliar'];return[Object.hasOwn(T,h)&&h!=='lugar'&&h!=='vou'?h:'inicio']};
const rol={};let atual='',passos=0;
const mostra=(foco=true)=>{const[r,id]=rota(),chave=r+(id||'');if(atual)rol[atual]=tela.scrollTop;
 fecha(false);tela.innerHTML=T[r](id);hora();cidade.liga();$('nav.baixo').hidden=!!salaAtual();if(salaAtual()){cresce();fim()}if(r==='turmas')aceita();
 const lk=r==='lugar'?(acha(id).patro?'patro':acha(id).virou?'virou':acha(id).demo?'demo':'real'):r;
 [$('#ltit').textContent,$('#ltxt').textContent]=LADO[lk];
 const nv=['lugar','avaliar','resultado','dono'].includes(r)?'inicio':[...FECHADAS,'entrar','vou','votacao','amigo','sair-em-turma'].includes(r)?'esquenta':r;
 $('nav.baixo').innerHTML=NAV.map(([k,t,i])=>`<a href="#${k}" ${k===nv?'aria-current="page"':''}>${IC[i]}<span>${t}</span></a>`).join('');
 tela.scrollTop=['inicio','salvos'].includes(r)?rol[chave]||0:0;atual=chave;
 if(foco)$('#aviso').classList.remove('on');
 if(foco)tela.querySelector('h1')?.focus({preventScroll:true})};
const cresce=()=>{const t=$('#txt');t.style.height='auto';t.style.height=Math.min(t.scrollHeight+4,120)+'px';const c=$('#cont'),n=t.value.length;c.hidden=n<MAX-60;c.textContent=`${n} de ${MAX}`};
const refaz=()=>{$('#res').innerHTML=resultados();$('#bfil').textContent=tFiltros();const b=$('#bver');if(b)b.textContent=verN()};
const sinc=()=>{const y=tela.scrollTop;mostra(false);tela.scrollTop=y};

// ---------- toques ----------
addEventListener('hashchange',()=>{passos++;S.passo=0;mostra()});
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(toqueEsq(b,d))return;
 if('cena' in d){cidade.alterna(b);return}
 if(d.car){const u=$('#car'),max=u.scrollWidth-u.clientWidth,v=+d.car;if(v>0&&u.scrollLeft>=max-4)u.scrollLeft=0;else if(v<0&&u.scrollLeft<=4)u.scrollLeft=max;else u.scrollBy({left:v*(u.firstElementChild.offsetWidth+12)});return}
 if(b.id==='voltar'&&rota()[0]==='avaliar'&&S.passo){S.passo--;mostra();return}
 if(b.id==='voltar'&&rota()[0]==='entrar'&&S.esq.idade){S.esq.idade=false;mostra();return}
 if(d.resp){const v=S.voto,x=+d.resp;S.passo<5?v.n[S.passo]=x:v.volta=x===1;S.passo++;mostra();return}
 if(d.fim){const v=S.voto,i=v.n.findIndex(x=>x===null);if(i>=0||v.volta===null){S.passo=i<0?5:i;mostra();avisa('Falta responder esta');return}v.qr=d.fim==='1';S.votos[v.lugar]=structuredClone(v);S.ultimo=v.lugar;S.voto=novoVoto();guarda();passos--;location.replace('#resultado');return}
 if(b.id==='tudo'){const y=tela.scrollTop;S.tudo=true;refaz();tela.scrollTop=y;$('#res').querySelectorAll('ul.l a')[POUCOS].focus({preventScroll:true});return}
 if(b.id==='voltar'){if(passos>0){passos-=2;history.back()}else location.hash='inicio';return}
 if(d.salvar){const on=!S.salvos.includes(d.salvar);S.salvos=on?[...S.salvos,d.salvar]:S.salvos.filter(x=>x!==d.salvar);b.setAttribute('aria-pressed',on);guarda();avisa(on?'Salvo':'Tirado dos salvos');if(rota()[0]==='salvos'){sinc();tela.querySelector('h1').focus({preventScroll:true})}return}
 if(d.quando){S.f.quando=S.f.quando===d.quando?'':d.quando;document.querySelectorAll('[data-quando]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.quando===S.f.quando));hora();refaz();return}
 if(d.lista){const a=S.f[d.lista];S.f[d.lista]=a.includes(d.v)?a.filter(x=>x!==d.v):[...a,d.v];b.setAttribute('aria-pressed',S.f[d.lista].includes(d.v));refaz();return}
 if(d.liga){S.f[d.liga]=!S.f[d.liga];b.setAttribute('aria-pressed',S.f[d.liga]);refaz();return}
 if(d.tira||b.id==='limpar'){Object.assign(S.f,d.tira?JSON.parse(d.tira):structuredClone(LIMPO));sinc();$('#onde').focus({preventScroll:true});return}
 if(d.avaliar){S.passo=0;S.voto=novoVoto();S.voto.lugar=d.avaliar}
 const poeVt=a=>{S.vt=a;S.am={demo:false,v:''};guarda()};
 if('vsalvos' in d)poeVt(TODOS.filter(l=>S.salvos.includes(l.id)).slice(0,3).map(l=>l.id));
 if(d.vpoe&&!S.vt.includes(d.vpoe))poeVt([...S.vt.slice(0,2),d.vpoe]);
 if(d.vtira){poeVt(S.vt.filter(x=>x!==d.vtira));sinc();$('#vadd').focus({preventScroll:true});return}
 if(d.voto){S.am.v=S.am.v===d.voto?'':d.voto;sinc();tela.querySelector(`[data-voto="${d.voto}"]`).focus({preventScroll:true});return}
 if(b.id==='vdemo'){S.am={demo:true,v:VT_DEMO[0]};sinc();tela.querySelector('h1').focus({preventScroll:true});return}
 if(b.id==='copiar'){copia(convite(),()=>{const t=$('#convite');getSelection().selectAllChildren(t);t.focus();avisa('Texto selecionado. Copie por aqui.')});return}
 if(b.id==='responder'){const t=$('#rtxt').value.trim();if(!t){avisa('Escreva a resposta antes');$('#rtxt').focus();return}S.resposta=t;$('#rbox').innerHTML=resp();$('#editar').focus();avisa('Resposta simulada, nada foi publicado')}
 if(b.id==='editar'){S.rasc=S.resposta;S.resposta='';$('#rbox').innerHTML=resp();$('#rtxt').focus()}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='txt'){rasc[salaAtual()]=t.value;cresce()}
 else if(t.id==='apelido')S.esq.apelido=t.value;
 else if(t.id==='regras')S.esq.regras=t.checked;
 else if(t.name==='pb'){S.esq.pb.v=t.value;guarda()}
 else if(t.id==='po'||t.id==='pe')S.promr={o:$('#po').value,e:$('#pe').value};
 else if(t.id==='busca'){S.f.q=t.value;refaz()}
 else if(t.dataset.f){S.f[t.dataset.f]=t.value;refaz()}
 else if(t.id==='rtxt')S.rasc=t.value;
 else if(t.id==='vadd'&&acha(t.value)&&S.vt.length<3){S.vt.push(t.value);S.am={demo:false,v:''};guarda();sinc();($('#vadd')||$('#copiar')).focus({preventScroll:true})}
});
document.addEventListener('submit',e=>{e.preventDefault();
 if(e.target.id==='fmsg'){const k=salaAtual(),t=$('#txt');if(envia(k,t.value)){t.value='';rasc[k]='';cresce();t.focus()}return}
 if(e.target.id==='fent'){const E=S.esq,a=E.apelido.trim().replace(/\s+/g,' '),[m,q]=!E.idade?['Falta a checagem de conta e idade.','#idok']:a.length<2?['Escolha um apelido com pelo menos 2 letras.','#apelido']:/@|\d{5}/.test(a)?['Tire o telefone ou o @ do apelido.','#apelido']:NOMES.some(n=>limpo(n)===limpo(a))?['Já tem alguém com esse apelido nesta noite.','#apelido']:!E.regras?['Falta aceitar os combinados.','#regras']:[];
  $('#eerro').textContent=m||'';if(m){$(q).focus();return}
  const dst=FECHADAS.includes(E.destino)?E.destino:'papo';S.esq={...novoEsq(),ok:true,idade:true,regras:true,apelido:a,fim:meioDia()};guarda();
  if(location.hash==='#'+dst)mostra();else{passos--;location.replace('#'+dst)}return}
 });

document.addEventListener('error',e=>{const id=e.target.dataset?.foto;if(id){acha(id).fotoFalhou=true;sinc()}},true);

// ---------- começa ----------
const comeca=d=>{if(d&&d.f)S={...S,...d,passo:0,salvos:limpaSalvos(d.salvos),votos:limpaVotos(d.votos),esq:limpaEsq(d.esq),prom:limpaProm(d.prom),promr:limpaProm(d.promr),cump:limpaCump(d.cump),vt:limpaSalvos(d.vt).slice(0,3),am:{demo:d.am?.demo===true,v:acha(d.am?.v)?d.am.v:''}};mostra(false)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(comeca):comeca(hot?.data);
