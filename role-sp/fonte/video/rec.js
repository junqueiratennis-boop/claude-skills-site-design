// grava cenas do app quadro a quadro: node rec.js 0 3 6 ...
const fs=require('fs'),{chromium}=require('playwright');const FPS=25,U='file:///home/user/claude-skills-site-design/role-sp/prototipo/index.html';
const D=JSON.parse(fs.readFileSync('durs.json'));
(async()=>{const b=await chromium.launch();
for(const id of process.argv.slice(2).map(Number)){
 const x=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const c=await x.newPage();c.setDefaultTimeout(4000);c.on('pageerror',e=>console.log('ERRO',id,e.message));
 fs.rmSync(`q${id}`,{recursive:true,force:true});fs.mkdirSync(`q${id}`);let n=0,ult=null;const L=[];
 const cap=async()=>{ult=`q${id}/${n}.jpg`;await c.screenshot({path:ult,type:'jpeg',quality:92});L.push(ult);n++};
 const W=async s=>{const k=Math.round(s*FPS),r=Math.min(k,7);for(let i=0;i<r;i++)await cap();for(let i=r;i<k;i++)L.push(ult)};
 const ate=async s=>{const f=s*D[id]-L.length/FPS;if(f>0)await W(f)}; // espera ate a fracao s da cena
 const loc=t=>typeof t==='string'?c.locator(t).locator('visible=true').first():t;
 const tap=async(t,pos=.35)=>{const l=loc(t);await l.scrollIntoViewIfNeeded();const q=await l.boundingBox(),X=q.x+q.width/2,Y=q.y+q.height/2;
  await c.evaluate(([X,Y])=>{let d=document.getElementById('dedo');if(!d){d=document.createElement('div');d.id='dedo';d.style.cssText='position:fixed;width:52px;height:52px;margin:-26px;border-radius:50%;background:rgba(29,18,19,.38);border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:99999;pointer-events:none';document.body.append(d)}d.style.left=X+'px';d.style.top=Y+'px'},[X,Y]);
  for(const s of [1.5,1.3,1.12,1,1,.86,.8]){await c.evaluate(s=>{const d=document.getElementById('dedo');d.style.transform=`scale(${s})`;d.style.opacity=Math.min(1,1.9-s*.8)},s);await cap()}
  await l.click();await c.evaluate(()=>document.getElementById('dedo')?.remove());await W(pos)};
 const rola=async(dy,s,sel)=>{const k=Math.round(s*FPS);let ant=0;for(let i=1;i<=k;i++){const u=i/k,e=u*u*(3-2*u);await c.evaluate(([d,sel])=>{const t=sel?document.querySelector(sel):[...document.querySelectorAll('main,#tela,body *')].find(x=>x.scrollHeight>x.clientHeight+40&&/auto|scroll/.test(getComputedStyle(x).overflowY));t.scrollTop+=d},[Math.round(dy*e)-ant,sel]);ant=Math.round(dy*e);await cap()}};
 const digita=async(sel,t)=>{for(const ch of t){await loc(sel).pressSequentially(ch);await cap();L.push(ult)}};
 const vai=async h=>{await c.goto(U+(h?'#'+h:''));await c.waitForTimeout(500)};
 const bt=n=>c.getByRole('button',{name:n}).locator('visible=true').first();
 const entra=async()=>{await vai('papo');await bt('Simular checagem').click();await c.locator('#apelido').fill('Duda');await c.locator('#regras').check({force:true});await bt('Entrar no papo').click();await c.waitForTimeout(500)};
 const C=[
 async()=>{await vai();await W(.9);await rola(420,1.3);await rola(-420,.7)},
 async()=>{await vai();await ate(.42);await tap(bt('Tarde'),.8);await rola(560,1.4)},
 async()=>{await vai();await ate(.18);await tap(bt('Filtros'),.4);await tap(bt('Samba'),.5);await tap(bt(/^Ver \d+ lugar/),.5);await rola(300,1)},
 async()=>{await vai();await c.locator('a:has-text("Bar Exemplo")').first().evaluate(e=>e.scrollIntoView({block:'center'}));await W(.4);await tap('a:has-text("Bar Exemplo")',.9);await ate(.6);await tap('summary:has-text("Continua bom?")',.2);await rola(260,.6)},
 async()=>{await vai('lugar-bar-exemplo');await W(.5);await tap('summary:has-text("Cumpriu?")',.4);await rola(170,.6);await ate(.62);await tap(bt('Cumpriu'),.8)},
 async()=>{await vai('lugar-bar-exemplo');await W(.2);await tap('a:has-text("Avaliar")',.3);for(const r of ['Ótimo','Ótimo','Bom','Ótimo','Bom','Sim'])await tap(bt(r),.08);await ate(.72);await tap(bt('Simular leitura do código'),1)},
 async()=>{await vai('papo');await bt('Simular checagem').click();await c.waitForTimeout(300);await ate(.3);await tap('#apelido',.05);await digita('#apelido','Duda');await tap('#regras',.05);await tap(bt('Entrar no papo'),.4);await tap('textarea',.05);await digita('textarea','Chego 21h, guarda lugar!');await tap(bt('Enviar'),.3);for(let i=0;i<45;i++)await cap()},
 async()=>{await entra();await W(.4);await tap(c.locator('button[aria-label*="Vitão"]').first(),.35);await tap(bt('Denunciar mensagem'),.35);await tap(bt('Assédio ou insistência'),1)},
 async()=>{await entra();await c.goto(U+'#sua-turma');await c.waitForTimeout(500);await tap(bt('Lotou? Plano B'),.3);await tap('#vt label:has-text("Clementina")',.2);await tap(bt('Votar'),.3);console.log('PB',(await c.locator('button:visible').allInnerTexts()).filter(Boolean).join('|'));await W(.7);await tap(bt('Mudar o convite'),.8);console.log('PB2',(await c.locator('#fixo,#vt').allInnerTexts()).join('|').replace(/\n/g,' '))},
 async()=>{await vai('dono');await ate(.36);await tap(bt('Publicar promessa'),.6);await rola(330,.5);await tap('summary:has-text("Responder avaliação")',.2);await rola(200,.4);await W(.3);await tap(bt('Responder em público'),.8)}];
 C[12]=async()=>{await vai('dono');await W(.2);const f=c.locator('main input[type=text]:visible, main input:not([type]):visible');for(const [i,t] of [[0,'Samba às 21h'],[1,'R$ 30']]){await tap(f.nth(i),.04);await f.nth(i).fill('');for(const ch of t){await f.nth(i).pressSequentially(ch);await cap();L.push(ult)}}await W(.2);await tap(bt('Publicar promessa'),1.6)};D[12]=6;C[13]=async()=>{await vai('dono');const f=c.locator('main input[type=text]:visible, main input:not([type]):visible');await f.nth(0).fill('Samba às 21h');await f.nth(1).fill('R$ 30');await bt('Publicar promessa').click();await c.waitForTimeout(4500);await W(.2);await tap('summary:has-text("Responder avaliação")',.2);await rola(330,.6);await W(.4);await tap(bt('Responder em público'),1.4)};D[13]=5;
 try{if(C[id]){await C[id]();const e=L.length/FPS;await ate(1);console.log('cena',id,'acao',e.toFixed(1),'fala',D[id],'quadros',n)}}catch(e){console.log('FALHA',id,e.message.split('\n').slice(0,3).join(' '));await c.screenshot({path:`falha${id}.png`})}
 fs.writeFileSync(`q${id}.json`,JSON.stringify(L));await x.close()}
await b.close()})()
