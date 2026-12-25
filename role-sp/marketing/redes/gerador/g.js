const fs=require('fs'),{chromium}=require('playwright');const R='/home/user/claude-skills-site-design/role-sp/',b=p=>fs.readFileSync(p).toString('base64');
const T=(h,x,s='')=>`<div class="t ${s}" data-h=${h}>${x}</div>`,L=(t,c='')=>`<div class="l ${c}"><span>${t}</span></div>`,logo=c=>`<img class=logo src="data:image/svg+xml;base64,${b(R+'marketing/redes/logo/vingou-'+c+'.svg')}">`;
const pe=(t,c)=>`<footer>${logo(c)}<small>${t}</small></footer>`,ft=(n,s='')=>`<img class=ft src="f/${n}.jpg" style="${s}">`;
const QR=()=>{const q=require(R+'piloto/node_modules/qrcode-generator')(0,'M');q.addData('EXEMPLO VINGOU');q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x} ${y}h1v1h-1z`;return `<svg viewBox="0 0 ${n} ${n}" shape-rendering=crispEdges style="width:100%"><path d="${p}"/></svg>`};
const S=(n,t)=>[n[0],`<img class=disco src="f/${n[1]}.jpg">`,1920];
const camp=(e,h)=>`<div class=ca><p>Casa</p><b>${e?'Bar Exemplo':''}</b><p>O que vai ter</p><b>${e?'Samba':''}</b><div class=du><div><p>Hora</p><b>${e?'21h':''}</b></div><div><p>Entrada</p><b>${e?'R$ 30':''}</b></div></div></div>`;
const vz=T(1080,L('Você escolheu')+L('e tava')+L('vazio','y2')),tf=T(1090,L('tanto faz')+L('vocês que sabem')+L('tanto faz','v')+L('por mim qualquer lugar')+L('tanto faz')),dn=T(465,L('Tem bar em Pinheiros')+L('ou na Vila?','v'));
const cGov='Foto: Fabio Goveia, Vitória (ES), CC BY 2.0, modificada';
const A={
'posts/post-01-abertura':['k g',ft('vila','object-position:38% 50%')+T(600,L('Qual vai')+L('ser o rolê?'),'v')+pe('Vila Madalena depois da chuva.<br>Foto: Rodrigo Paoletti, CC BY 2.0','branco')],
'posts/post-02-tantofaz':['y',tf+pe('','tinta')],
'posts/post-03-comofunciona-1':['r',T(1090,L('Como')+L('o Vingou')+L('funciona','y2'))+pe('Passe para o lado','branco')],
'posts/post-03-comofunciona-2':['p',T(1090,L('A casa promete')+`<div class=cz>${L('Samba')}${L('21h · R$ 30')}</div>`)+pe('Exemplo fictício','vermelho')],
'posts/post-03-comofunciona-3':['y',T(300,L('Você vai')+L('e lê o código'))+`<div class=qr>${QR()}</div>`+pe('O código muda sozinho.<br>Este é só um exemplo.','tinta')],
'posts/post-03-comofunciona-4':['p',T(1080,L('E responde')+L('cumpriu','v')+L('não cumpriu'))+pe('O código mostra que alguém esteve perto dele. Não prova que são pessoas diferentes.','vermelho')],
'posts/post-04-donos':['y g',dn+`<img class=ba src="f/r_rua.jpg">`+pe(cGov,'branco')],
'posts/post-05-vazio':['k',ft('r_fechando')+vz+pe('Foto: Fabio Goveia,<br>CC BY 2.0, modificada','branco')],
'posts/post-06-teve':['r g',T(500,L('Prometeu samba às nove')+L('Teve?','y2'))+`<img class=ba src="f/r_show.jpg">`+pe('Foto: Teca Lamboglia,<br>CC BY 2.0, modificada','branco')],
'posts/post-07-cidade':['k g',ft('augusta')+T(700,L('São Paulo')+L('é grande'))+`<div class=me>A gente começa por<br>Pinheiros e Vila Madalena.</div>`+pe('Rua Augusta.<br>Foto: Mark Hillary, CC BY 2.0','branco')],
'posts/post-08-votacao':['p',T(400,L('Três lugares, um link')+L('a turma vota','v'))+`<div class=tr><div><img src="f/croquete.jpg" style="object-position:35% 50%"><b>1</b></div><div><img src="f/maos.jpg"><b>2</b></div><div><img src="f/augusta.jpg"><b>3</b></div></div>`+pe('Fotos: Fabio Goveia, Teca Lamboglia<br>e Mark Hillary, CC BY 2.0','vermelho')],
'posts/post-09-data':['r',T(1090,L('15/2','y2')+L('começa o teste')+L('Pinheiros')+L('e Vila Madalena'))+pe('Guia de rolês de São Paulo','branco')],
'capas-videos/capa-02-tantofaz':['y st',tf+pe('','tinta'),1920],
'capas-videos/capa-04-donos':['y st',T(700,L('Tem bar')+L('em Pinheiros')+L('ou na Vila?','v'))+`<img class="ba al" src="f/r_rua.jpg">`+'<div class=sob></div>'+pe(cGov,'branco'),1920],
'capas-videos/capa-05-vazio':['k st',ft('r_fechando')+vz+pe('Foto: Fabio Goveia, CC BY 2.0, modificada','branco'),1920],
'perfil/destaque-1-como-funciona':S(['y','r_antena']),'perfil/destaque-2-votacao':S(['r','d_show']),'perfil/destaque-3-para-casas':S(['p','d_rua']),'perfil/destaque-4-circuito':S(['r','d_augusta']),'perfil/destaque-5-duvidas':S(['y','d_croquete']),
};A['aplicacoes/adesivo-codigo']=['y',T(300,L('Cumpriu?'))+`<div class=qr style="width:640px">${QR()}</div>`+pe('Leia o código e responda.<br>No lugar do exemplo vai a tela que muda sozinha.','tinta')];for(const e of [0,1]){const x=e?'exemplo':'vazio',n=e?'Exemplo fictício':'';
A['modelos/story-1-hoje-tem-'+x]=['y st',T(430,L('Hoje tem'))+camp(e)+pe(n,'tinta'),1920];
A['modelos/story-2-cumpriu-'+x]=['r st',T(560,L('Já foi?')+L('Cumpriu?','y2'))+`<div class=fo>${e?'<img src="f/maos.jpg">':'<p>Sua foto aqui</p>'}</div>`+pe(e?'Exemplo. Foto: Teca Lamboglia, CC BY 2.0':'','branco'),1920];
A['modelos/post-circuito-'+x]=['p',T(330,L('Hoje no Circuito','v'))+camp(e)+pe(n?n+'. 18+':'18+','vermelho')]}
const V=JSON.parse(fs.readFileSync('cartelas.json'));for(const [v,l] of Object.entries(V))l.forEach((c,i)=>{const av=v=='p4'?'Lugar e nota fictícios. Voz sintética.':'Lugar e nota fictícios. Vozes sintéticas.';for(const q of [0,1])A[`cart/${v}-${String(i).padStart(2,'0')}-${q}`]=[c.bg+' st vd'+q,(c.ft?ft(c.ft,c.pos||''):'')+(c.fim?`<div class=fim>${logo('branco')}</div>`+T(c.h,c.l.map(x=>L(...x)).join('')):T(c.h,c.l.map(x=>L(...x)).join('')))+`<footer>${c.fim?'':logo(c.bg=='y'?'tinta':c.bg=='p'?'vermelho':'branco')}<small>${c.cr?c.cr+'<br>':''}${av}</small></footer>`,1920]});
const css=`@font-face{font-family:LG;src:url(package/files/league-gothic-latin-400-normal.woff2)}@font-face{font-family:A;font-weight:100 900;src:url(data:font/woff2;base64,${b(R+'fonte/fontes/asap-latin-wght-normal.woff2')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:A;display:flex;flex-direction:column;padding:92px 60px 0}
.y{background:#ffc935;color:#1d1213}.r{background:#d32a18;color:#fff}.p{background:#f4f0e8;color:#1d1213}.k{background:#1d1213;color:#fff}
.ft{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.t{position:relative;margin-top:-60px;padding-top:60px;font-family:LG;text-transform:uppercase}.mul{mix-blend-mode:multiply}.st{height:1920px;padding-top:290px}.st footer{bottom:330px}.al{height:900px;object-fit:cover}.sob{position:absolute;left:0;right:0;bottom:290px;height:150px;background:#1d1213}.g footer,.al~footer{color:#fff}.fim{margin:240px 0 60px}.fim .logo{height:300px;width:100%;object-fit:contain}.disco{position:absolute;left:0;top:420px;width:1080px;height:1080px}.ca{margin-top:30px;border-top:8px solid;}.ca p{font:600 30px A;margin-top:26px}.ca b{display:block;height:120px;border-bottom:4px solid;font:108px/1.1 LG;text-transform:uppercase}.du{display:flex;gap:40px}.du div{flex:1}.fo{height:560px;margin-top:20px;background:#fff;color:#1d1213;display:grid;place-items:center;font:600 34px A;overflow:hidden}.fo img{width:100%;height:100%;object-fit:cover;object-position:0 70%}
.l{overflow:visible;white-space:nowrap}.l span{display:inline-block;transform-origin:0 0}.v{color:#d32a18}.y2{color:#ffc935}
.me{position:relative;font:700 50px/1.2 A;margin-top:26px}.cz{background:#d32a18;color:#fff;padding:34px 34px 26px;margin-top:24px;transform:rotate(-2deg)}.qr{width:660px;margin:26px auto 0;background:#fff;padding:46px}
.ba{position:absolute;left:0;bottom:0;width:1080px}.tr{display:flex;gap:14px;margin-top:34px;position:relative}.tr div{flex:1;height:670px;position:relative}.tr img{width:100%;height:100%;object-fit:cover}.tr b{position:absolute;left:0;bottom:0;background:#d32a18;color:#fff;font:150px/1 LG;padding:12px 26px 2px}
footer{position:absolute;left:60px;right:60px;bottom:44px;display:flex;align-items:flex-end;gap:30px}.logo{height:62px;flex:none}small br{}small{font:500 24px/1.3 A;margin-left:auto;text-align:right;max-width:640px}
.vila footer,.k footer{color:#fff}.g:after{content:'';position:absolute;inset:auto 0 0;height:300px;background:linear-gradient(#0000,#1d1213d0)}footer{z-index:2}`;
module.exports={A,css};
(async()=>{const br=await chromium.launch({args:['--allow-file-access-from-files']});const p=await br.newPage({viewport:{width:1080,height:1350}});p.on('pageerror',e=>console.log(e.message));for(const d of ['posts','capas-videos','perfil','modelos','aplicacoes','cart'])fs.mkdirSync('o/'+d,{recursive:true});
for(const [n,[c,h,H]] of Object.entries(A)){if(process.argv[2]&&!n.includes(process.argv[2]))continue;await p.setViewportSize({width:1080,height:H||1350});fs.writeFileSync('x.html',`<!doctype html><meta charset=utf-8><style>${css}</style><body class="${c}">${h}`);await p.goto('file://'+process.cwd()+'/x.html');await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));
// tipo de madeira: cada linha ocupa a largura toda; o conjunto estica até a altura pedida
const t=document.querySelector('.t');if(t){const q=[...t.querySelectorAll('.l')].map(l=>{const s=l.firstChild;s.style.fontSize='200px';s.style.lineHeight='1';const f=Math.min(200*l.clientWidth/s.offsetWidth,460);s.style.fontSize=f+'px';return[l,s,f,l.clientWidth/s.offsetWidth]});const cz=t.querySelector('.cz')?84:0,sum=q.reduce((x,o)=>x+o[2]*.745,0),k=Math.max(.5,Math.min(1.55,(t.dataset.h-cz-q.length*22)/sum));
for(const [l,s,f,kx] of q){s.style.transform=`translateY(${-f*.155*k}px) scale(${kx},${k})`;l.style.height=f*.745*k+'px';l.style.marginBottom='22px'}}});
await p.screenshot({path:`o/${n}.png`});}
await br.close()})()
