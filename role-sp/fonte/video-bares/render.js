// node render.js folha | video ini fim saida
const fs=require('fs'),{spawn}=require('child_process'),{chromium}=require('playwright'),http=require('http'),path=require('path');
const [modo,A,B,out]=process.argv.slice(2),TL=JSON.parse(fs.readFileSync('tl.json')),F=TL.falas;
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('html')?'text/html; charset=utf-8':f.endsWith('jpg')?'image/jpeg':'font/woff2'});r.end(d)})});
(async()=>{await new Promise(o=>srv.listen(0,o));const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920},colorScheme:'light',locale:'pt-BR'});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto(`http://localhost:${srv.address().port}/palco.html`);await p.waitForTimeout(1500);
await p.evaluate(async([F,T])=>{
 await Promise.all([...document.fonts].map(f=>f.load()));
 const $=i=>document.getElementById(i),w=$('p').contentWindow,D=w.document,q=s=>D.querySelector(s),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
 await Promise.all([...D.images].map(i=>i.decode().catch(()=>{})));
 const K=1.9693,ic=await(await fetch('dono.jpg')).blob(),dono=URL.createObjectURL(ic);
 // posição de um elemento da página, em px do palco
 const pos=s=>{const e=typeof s==='string'?q(s):s;if(!e)return[9999,0];const r=e.getBoundingClientRect();return[156+(r.x+r.width/2)*K,486+(r.y+r.height/2)*K]};
 const L=(k,x=0)=>F[k].a+(F[k].b-F[k].a)*x;
 const tits=[[0,['O seu bar','*no app']],[L('v2')-.25,['A pessoa','*filtra o rolê']],[L('v3')-.25,['Abre','*a ficha']],[L('v4')-.25,['Você conta','*a noite']],[L('v5')-.25,['Quem foi','*dá a nota']]];
 const TX={v1:['Olha como o seu bar','pode aparecer no Vingou.'],v2:['A pessoa escolhe a região,','e o que tá a fim: drinque,','vinho, ou música ao vivo.'],v3:['Toca no bar, e abre a ficha.'],v4:['Você põe a sua foto,','e conta o que tem hoje:','atração, hora e entrada.','A ficha muda na hora.'],v5:['Depois, quem foi dá a nota.','E pagar nunca muda a nota.'],v6:['O Vingou tá em teste,','e participar é grátis.','Bora mostrar a sua casa?']};
 const leg=[];for(const k in TX){const s=TX[k],n=s.reduce((a,x)=>a+x.length,0);let u=F[k].a;for(const x of s){const d=(F[k].b-F[k].a)*x.length/n;leg.push([u,u+d,x]);u+=d}leg[leg.length-1][1]+=.35}
 // ações: aplicadas em ordem, uma vez
 let feito=0;const clica=s=>q(s).click(),poe=(id,v)=>{const e=q('#'+id);if(e.value!==v){e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}))}};
 const reg=v=>{const e=q('#onde');e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}))};
 const tl=()=>q('#tela'),top=e=>(typeof e==='string'?q(e):e).getBoundingClientRect().top+tl().scrollTop,VZ=w.VZ;
 Object.assign(VZ.S.d,{casa:'',nome:'Bar Exemplo',tipo:'Bar',bairro:'Pinheiros',frase:'Casa inventada para mostrar a ficha.'});
 const TH=[L('v2',.03),L('v2',.15)],T2=[L('v2',.29),L('v2',.6),L('v2',.76),L('v2',.9)];
 const V5=[L('v5')+.45,L('v5')+1,L('v5')+1.6],cat=k=>`[data-cat="${k}"]`,op=()=>q('.op5 .bt');
 const nota=()=>[...D.querySelectorAll('.bl')].find(x=>x.textContent.includes('De onde vem'));
 const ac=[[0,()=>VZ.ir('inicio')],[TH[0],()=>clica('#q-tarde')],[TH[1],()=>clica('#q-noite')],[T2[0],()=>reg('Pinheiros')],[T2[1],()=>clica(cat('Drinques'))],[T2[2],()=>clica(cat('Vinho'))],[T2[3],()=>clica(cat('Música ao vivo'))],
  [L('v3')-.2,()=>clica('#limpar')],[L('v3',.45),()=>VZ.ir('lugar-bar-exemplo')],[L('v4')-.12,()=>VZ.ir('donos')],[L('v4',.2),()=>VZ.poeFoto(dono)],
  [L('v5')-.15,()=>VZ.ir('avaliar')],[V5[0],()=>op().click()],[V5[1],()=>op().click()],[V5[2],()=>{VZ.ir('lugar-bar-exemplo')}],[V5[2],()=>{nota().open=true}]];
 const rol=(a,b,x,y,t)=>x+(y-x)*sm((t-a)/(b-a));
 window.quadro=async t=>{
  while(feito<ac.length&&t>=ac[feito][0]){ac[feito++][1]();await new Promise(o=>setTimeout(o,60))}
  let y=null;
  if(t<L('v2')-.5)y=rol(1.1,L('v2')-.9,0,560,t);
  else if(t<TH[0])y=rol(L('v2')-.5,TH[0]-.1,560,0,t);
  else if(t<L('v3')-.2)y=rol(T2[0]+.25,T2[0]+.9,0,395,t);
  else if(t<L('v3',.45))y=395;
  else if(t<L('v4')-.12)y=rol(L('v3',.6),L('v3',.98),0,250,t);
  else if(t<L('v5')-.15){const a=top('.arq')-70,b=top('#ficha')+75,c=top('#story')-14;
   y=t<L('v4',.72)?a:t<L('v4',1)+.1?rol(L('v4',.72),L('v4',.8),a,b,t):rol(L('v4',1)+.1,L('v4',1)+.45,b,c,t);
   const dig=(id,s,a,b)=>t>=a&&poe(id,s.slice(0,Math.ceil(s.length*cl((t-a)/(b-a)))));dig('d-atr','Roda de samba',L('v4',.3),L('v4',.5));if(t>L('v4',.56))poe('d-hora','21:00');dig('d-ent','R$ 30',L('v4',.62),L('v4',.7))}
  else if(t<V5[2])y=0;
  else if(t<L('v6')-.2){const n=nota(),u=t-V5[2],a=top('.fic .big')-30;y=rol(V5[2]+1,V5[2]+1.7,a,top(n)-14,t);
   q('.fic .big .n').textContent=(9*sm(u/.7)).toFixed(1).replace('.',',');const bs=[...n.querySelectorAll('.cr i')];[92,88,85,92,94].forEach((v,i)=>bs[i].style.setProperty('--w',v*sm((u-1.2-i*.1)/.7)+'%'))}
  if(y!==null)tl().scrollTop=y;
  // dedo
  const tq=[[TH[0],()=>pos('#q-tarde')],[TH[1],()=>pos('#q-noite')],[T2[0],()=>pos('#onde')],[T2[1],()=>pos(cat('Drinques'))],[T2[2],()=>pos(cat('Vinho'))],[T2[3],()=>pos(cat('Música ao vivo'))],[L('v3',.45),()=>pos('ul.l li')],[L('v4',.2),()=>pos('.arq')],[L('v4',.29),()=>pos('#d-atr')],[L('v4',.55),()=>pos('#d-hora')],[L('v4',.61),()=>pos('#d-ent')],[V5[0],()=>pos(op())],[V5[1],()=>pos(op())]];
  const d=$('d');let opa=0;for(const[u,f]of tq){const x=t-u;if(x>-.45&&x<.28&&!(u===L('v3',.45)&&x>.02)){const[a,b]=f();if(a>890||b<500||b>1440)break;opa=.92*Math.min(1,(x+.45)/.2)*(x>0?1-x/.28:1);const z=x<-.1?1.25:x<.05?.85:1;d.style.transform=`translate(${a}px,${b}px) scale(${z})`;break}}d.style.opacity=opa;
  // no celular, a fila de tipos rola de lado para mostrar o escolhido
  const fi=q('.fil');if(fi&&t>T2[2]&&t<L('v3')-.2)fi.scrollLeft=600*sm((t-T2[2]-.08)/.26);
  const h=[...tits].reverse().find(x=>t>=x[0])||tits[0],u=t-h[0],k=1+.08*(1-sm(u*6));
  if($('t').dataset.h!==h[1].join()){$('t').dataset.h=h[1].join();$('t').innerHTML=h[1].map(s=>`<div style="color:${s[0]==='*'?'#ffc935':'#fff'}">${s.replace('*','')}</div>`).join('');let yy=0;for(const e of $('t').children){const z=Math.min(205,200*960/e.scrollWidth*1);e.style.fontSize=z+'px';e.style.top=yy+'px';yy+=z*.98}$('t').style.top=60+(400-yy)/2+'px'}
  $('t').style.transform=`scale(${k})`;
  const l=leg.find(x=>t>=x[0]&&t<x[1]);$('l').innerHTML=l?`<span>${l[2]}</span>`:'';
  const fm=t>=L('v6')-.2;$('fim').style.display=fm?'block':'none';if(fm){$('fim').querySelector('.lg').style.transform=`scale(${1+.15*(1-sm((t-L('v6')+.2)*4))})`;if(l){$('l').style.zIndex=2;$('l').style.top='1390px'}}
  await new Promise(o=>requestAnimationFrame(()=>requestAnimationFrame(o)))};
},[F,TL.total]);
if(modo==='folha'){for(let i=0;i<16;i++){await p.evaluate(t=>quadro(t),(i+.5)*TL.total/16);await p.screenshot({path:`s${String(i).padStart(2,'0')}.png`})}}
else{const a=+A,b=+B,ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r','25','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-r','25',out]);ff.stderr.pipe(process.stderr);
 // refaz o caminho até o início do pedaço, para o estado da página ficar certo
 for(let t=0;t<a/25;t+=.2)await p.evaluate(t=>quadro(t),t);
 for(let i=a;i<b;i++){await p.evaluate(t=>quadro(t),i/25);if(!ff.stdin.write(await p.screenshot({type:'jpeg',quality:95})))await new Promise(o=>ff.stdin.once('drain',o))}
 ff.stdin.end();await new Promise(o=>ff.on('close',o));console.log(a,b,'ok')}
await br.close();srv.close()})()
