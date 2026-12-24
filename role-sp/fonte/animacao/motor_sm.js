// motor de animação 2D em canvas: personagens articulados e cenários
const W=1920,H=1080,TAU=Math.PI*2,{sin,cos,abs,min,max,PI,floor,hypot,atan2,acos,round}=Math;
const C={red:'#d32a18',sun:'#ffc935',ink:'#1d1213',sky:'#a9d9ef',plum:'#381722',night:'#241024',rose:'#efa79c',green:'#2f7d5b',cream:'#fff4e4'};
let g;const cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k,sm=x=>{x=cl(x);return x*x*(3-2*x)},seg=(t,a,b)=>sm((t-a)/(b-a));
const pop=x=>x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
const rnd=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-floor(v)};
const circ=(x,y,r,f)=>{g.fillStyle=f;corte(x,y,max(0,r),max(0,r),0);g.fill()};
let FR=0;const corte=(x,y,a,b,rot)=>{const n=max(a,b)<9?10:max(a,b)<40?13:max(a,b)<130?20:34,m=min(3.2,max(a,b)*.035),k=round(a*3.1+b*7.7);g.beginPath();for(let i=0;i<n;i++){const u=i/n*TAU,j=(rnd(k+i)-.5)*2*m,X=cos(u)*(a+j),Y=sin(u)*(b+j);g.lineTo(x+X*cos(rot)-Y*sin(rot),y+X*sin(rot)+Y*cos(rot))}g.closePath()};
const oval=(x,y,a,b,f,r=0)=>{g.fillStyle=f;corte(x,y,abs(a),abs(b),r);g.fill()};
const rr=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();if(h>14&&w>14&&w<1500){const m=min(3,min(w,h)*.04),k=round(w*1.3+h*2.1),j=i=>(rnd(k+i)-.5)*2*m,q=min(r,w/2,h/2),c=q*.35;[[x+q,y],[x+w-q,y],[x+w-c,y+c],[x+w,y+q],[x+w,y+h-q],[x+w-c,y+h-c],[x+w-q,y+h],[x+q,y+h],[x+c,y+h-c],[x,y+h-q],[x,y+q],[x+c,y+c]].forEach((p,i)=>g.lineTo(p[0]+j(i),p[1]+j(i+20)));g.closePath()}else g.roundRect(x,y,w,h,r);g.fill()};
const poly=(p,f)=>{g.fillStyle=f;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
const li=(p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const em=(x,y,s,r,f)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);f();g.restore()};
const txt=(t,x,y,s,c,{f='S',a='center',w=''}={})=>{g.fillStyle=c;g.font=`${w} ${s}px ${f}`;g.textAlign=a;g.textBaseline='middle';t.split('\n').forEach((l,i,L)=>g.fillText(l,x,y+(i-(L.length-1)/2)*s*1.08))};
const brilho=(x,y,r,c,a=.5)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'transparent');g.save();g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const grad=(a,b,y0=0,y1=H)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
// membro de dois ossos
const osso=(ax,ay,bx,by,l,dob)=>{let d=hypot(bx-ax,by-ay);const m=l*2-.5;if(d>m){bx=ax+(bx-ax)*m/d;by=ay+(by-ay)*m/d;d=m}const h=Math.sqrt(max(0,l*l-d*d/4)),nx=-(by-ay)/(d||1),ny=(bx-ax)/(d||1);return[[ax,ay],[(ax+bx)/2+nx*h*dob,(ay+by)/2+ny*h*dob],[bx,by]]};
const EL={
 duda:{pele:'#8d5534',cab:'#2b1712',top:C.sun,calca:'#34508a',t:'cachos',tenis:'#fff'},
 teo:{pele:'#e9b78f',cab:'#5a2f1a',top:'#5aa9d6',calca:'#3a2a35',t:'bone',tenis:C.red},
 bia:{pele:'#cf9166',cab:'#3a1810',top:'#fff',calca:C.red,t:'chanel',tenis:C.ink,lista:1},
 caju:{pele:'#5f3a26',cab:'#170d0a',top:C.green,calca:'#c9a57a',t:'barba',tenis:'#fff',flor:1},
 dono:{pele:'#dba27b',cab:'#8c8580',top:'#fff',calca:'#33272a',t:'bigode',tenis:C.ink,avental:1},
 m1:{pele:'#7a4a30',cab:'#1c100c',top:'#fff',calca:'#fff',t:'chapeu',tenis:C.red},
 m2:{pele:'#c78a5f',cab:'#2b1712',top:C.red,calca:'#fff',t:'chapeu',tenis:'#fff'}};
const esc=(h,k)=>{if(h.length<7)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16),f=v=>round(cl(v*k,0,255));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
/* pessoa: x,y = chão. o: s,vira,anda(fase),senta,mE,mD (mãos), olho, boca 0..1, hum -1..1, tomba, olha(-1..1), t */
const tacha=(x,y)=>{circ(x,y,5.5,'#c79a3a');g.save();g.shadowColor='transparent';g.globalAlpha=.6;g.fillStyle='#fff3c4';g.beginPath();g.arc(x-1.5,y-1.5,1.8,0,TAU);g.fill();g.restore()};
function gente(q,x,y,o={}){const e=EL[q],{s=1,vira=1,anda=null,senta=0,boca=0,hum=.4,tomba=0,olha=0,olhaY=0,t=0,cel=0,copo=0,pul=0,semPerna=0}=o,k=x*.013+q.length*1.7;
 g.save();const jz=q.length*13+q.charCodeAt(0),jt=i=>rnd(FR*3.7+jz+i)-.5;g.translate(x+jt(1)*5,y-pul+jt(2)*4);g.rotate(jt(3)*.022);g.scale(s*vira,s);
 const resp=sin(t*2.4+k)*2.2,bal=anda!=null?abs(cos(anda))*-9+5:0,hy=(senta?-104:-176)+bal,om=hy-132+resp;
 if(!senta&&!semPerna){g.save();g.globalAlpha=.18;oval(0,pul+2,74,11,'#000');g.restore()}
 const perna=(dx,f,esc1)=>{let fx,fy;const cor=esc(e.calca,esc1);if(senta){const p=[[dx*.7,hy],[dx+62,hy+6],[dx+58,-8]];li(p,40,cor);rr(dx+38,-20,62,24,12,e.tenis);return}
  if(anda!=null){fx=sin(f)*62;fy=-max(0,cos(f))*34-9}else{fx=dx*1.25;fy=-9}
  const p=osso(dx*.6,hy,fx+(anda!=null?0:0),fy-6,86,anda!=null?-1:(dx<0?.25:-.25));li(p,38,cor);g.save();g.translate(p[2][0],p[2][1]+3);g.rotate(anda!=null?-max(0,cos(f+1))*.35:0);rr(-19,-9,anda!=null||dx>0?60:56,24,12,e.tenis);g.restore()};
 const lw=30,maoR=17,OM=[[-50,om+20],[50,om+20]];let mE=o.mE||(anda!=null?[-sin(anda)*62-6,hy+2]:[-66,hy+16]),mD=o.mD||(anda!=null?[sin(anda)*62+6,hy+2]:[66,hy+16]);
 if(o.mE)mE=[mE[0],mE[1]+(hy+176)];if(o.mD)mD=[mD[0],mD[1]+(hy+176)];
 const braco=(i,m,dob)=>{const p=osso(OM[i][0],OM[i][1],m[0],m[1],74,dob);li([p[0],p[1],p[2]],lw-5,e.pele);li([p[0],[mix(p[0][0],p[1][0],.78),mix(p[0][1],p[1][1],.78)]],lw+8,esc(e.top,i&&!o.mD?1:.93));
  if(i&&cel){g.save();g.translate(p[2][0],p[2][1]-12);g.rotate(cel===2?-.1:.12);rr(-19,-36,38,70,8,C.ink);rr(-15,-31,30,58,4,o.tela||'#ffe9b0');g.restore()}
  if(i&&copo){g.save();g.translate(p[2][0],p[2][1]-16);poly([[-17,-34],[17,-34],[13,24],[-13,24]],'rgba(255,255,255,.55)');poly([[-15,-20],[15,-20],[12,21],[-12,21]],'#f0a91d');rr(-17,-37,34,16,8,'#fff');g.restore()}
  circ(p[2][0],p[2][1],maoR,e.pele);tacha(p[1][0],p[1][1])};
 if(!semPerna){if(anda!=null){perna(-6,anda+PI,.8);perna(6,anda,1)}else{perna(-26,0,.88);perna(26,0,1)}}
 if(anda!=null)braco(0,mE,-1);
 // tronco
 g.save();g.beginPath();g.moveTo(-44,om);g.quadraticCurveTo(-64,om+4,-60,om+44);g.lineTo(-47,hy+14);g.quadraticCurveTo(0,hy+30,47,hy+14);g.lineTo(60,om+44);g.quadraticCurveTo(64,om+4,44,om);g.closePath();g.fillStyle=e.top;g.fill();g.clip();
 if(e.lista)for(let i=0;i<6;i++)rr(-70,om+22+i*25,140,11,0,C.red);
 if(e.flor)for(let i=0;i<14;i++)circ(-54+(i*37)%112,om+16+(i*53)%138,7,i%2?C.sun:'#f4ede2');
 if(e.avental){rr(-34,om+34,68,160,10,C.red);li([[-34,om+38],[-22,om-4]],7,C.red);li([[34,om+38],[22,om-4]],7,C.red)}
 g.globalAlpha=.1;rr(22,om-10,60,190,0,'#000');g.restore();
 // cabeça
 g.save();g.translate(jt(5)*3,om+4+jt(6)*3);g.rotate(jt(4)*.05+tomba+sin(t*1.7+k)*.018);rr(-15,-26,30,40,12,esc(e.pele,.86));g.translate(0,-66);const L=olha*11,LY=olhaY*7;
 if(e.t==='cachos'){for(let i=0;i<13;i++){const a=PI*.86+i/12*PI*1.28;circ(cos(a)*56,sin(a)*52-6,27+sin(i*2.3)*4,e.cab)}circ(0,-34,46,e.cab)}
 if(e.t==='chanel'){g.fillStyle=e.cab;g.beginPath();g.roundRect(-60,-58,120,116,[60,60,22,22]);g.fill();circ(-6,-70,25,e.cab)}
 circ(-50+L*.3,6,11,esc(e.pele,.92));circ(50+L*.3,6,11,esc(e.pele,.92));
 g.fillStyle=e.pele;g.beginPath();g.roundRect(-50,-50,100,108,[50,50,46,46]);g.fill();
 if(e.t==='barba'){g.save();g.beginPath();g.roundRect(-50,-50,100,108,[50,50,46,46]);g.clip();g.fillStyle=e.cab;g.beginPath();g.moveTo(-52,4);g.quadraticCurveTo(-34,26,-24+L,20);g.quadraticCurveTo(L,10,24+L,20);g.quadraticCurveTo(34,26,52,4);g.lineTo(52,70);g.lineTo(-52,70);g.fill();rr(-54,-60,108,34,12,e.cab);g.restore()}
 if(e.t==='cachos')for(let i=0;i<5;i++)circ(-36+i*18,-44+abs(i-2)*4,15,e.cab);
 if(e.t==='chanel'){g.fillStyle=e.cab;g.beginPath();g.moveTo(-52,-4);g.quadraticCurveTo(-50,-58,0,-56);g.quadraticCurveTo(52,-58,52,-4);g.quadraticCurveTo(44,-30,16,-33);g.quadraticCurveTo(-24,-34,-52,-4);g.fill()}
 if(e.t==='bone'){rr(-53,-30,14,34,7,e.cab);rr(39,-30,14,34,7,e.cab);g.fillStyle=C.red;g.beginPath();g.arc(0,-20,53,PI,0);g.closePath();g.fill();rr(-10+L,-28,76,15,8,'#a51d10');circ(0,-73,6,'#a51d10')}
 if(e.t==='bigode'){rr(-54,-26,15,40,8,e.cab);rr(39,-26,15,40,8,e.cab)}
 if(e.t==='chapeu'){rr(-52,-20,13,26,6,e.cab);rr(39,-20,13,26,6,e.cab);oval(0,-31,72,12,'#f6e7c8');g.fillStyle='#f6e7c8';g.beginPath();g.roundRect(-40,-72,80,42,[20,20,0,0]);g.fill();rr(-40,-46,80,12,0,C.red)}
 // rosto
 const pis=((t*1+k)%3.4)<.13||o.dorme?.1:1,ey=-2+LY;
 for(const d of[-1,1]){const ex=d*20+L;oval(ex,ey,6.6,8.6*pis,C.ink);if(pis>.5)circ(ex+2.4,ey-3,2.2,'#fff');g.save();g.translate(ex,ey-20-(o.susto||0)*7);g.rotate(d*(hum<0?.32*-hum*-1:-.1)*-1);rr(-11,-3,22,6,3,e.t==='barba'||e.t==='cachos'?C.ink:e.cab);g.restore()}
 if(e.t==='barba'){g.strokeStyle='#f4ede2';g.lineWidth=4.5;for(const d of[-1,1]){g.beginPath();g.arc(d*20+L,ey,16,0,TAU);g.stroke()}li([[-4+L,ey],[4+L,ey]],4.5,'#f4ede2')}
 oval(L*1.25,14+LY,6,5,esc(e.pele,.8));
 if(hum>.2){g.save();g.globalAlpha=.3;circ(-32+L*.7,18,9,C.red);circ(32+L*.7,18,9,C.red);g.restore()}
 const by=33+LY*.6;if(e.t==='bigode'){oval(-11+L,by-9,16,8,e.cab,.2);oval(11+L,by-9,16,8,e.cab,-.2)}
 if(boca>.07){g.save();g.beginPath();g.ellipse(L,by+3,11+boca*4+max(0,hum)*4,3+boca*13,0,0,TAU);g.fillStyle='#5c1016';g.fill();g.clip();rr(L-14,by-14-boca*6,28,14,3,'#fff');oval(L,by+7+boca*12,10,7,'#e8685f');g.restore()}
 else if(hum>.75){g.save();g.beginPath();g.moveTo(-17+L,by-5);g.quadraticCurveTo(L,by+24,17+L,by-5);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#5c1016';g.lineWidth=3.5;g.lineJoin='round';g.stroke();g.restore()}
 else{g.strokeStyle=e.t==='barba'?'#e8a08f':'#5c1016';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-13+L,by-hum*4);g.quadraticCurveTo(L,by+hum*13,13+L,by-hum*4);g.stroke()}
 g.restore();
 if(anda==null)braco(0,mE,o.dE||max(-1,min(1,(mE[1]-om)/45)));braco(1,mD,o.dD||-max(-1,min(1,(mD[1]-om)/45)));
 if(o.extra)o.extra(om,hy);g.restore()}
// objetos
const balao=(x,y,t,k,{bico=-1,cor='#fff',tc=C.ink,s=46}={})=>{if(k<=0)return;g.font=`700 ${s}px A`;const w=max(...t.split('\n').map(l=>g.measureText(l).width))+s*1.5,h=t.split('\n').length*s*1.15+s*.95;em(x,y,pop(k),0,()=>{rr(-w/2,-h/2,w,h,s*.75,cor);if(bico)poly([[bico*w*.22,h/2-4],[bico*w*.22+bico*52,h/2+34],[bico*w*.22+bico*46,h/2-6]],cor);txt(t,0,3,s,tc,{f:'A',w:'700'})})};
const celular=(x,y,h,img,r=0,sombra=1)=>em(x,y,h/940,r,()=>{if(sombra){g.save();g.globalAlpha=.22;rr(-226,-446,488,988,78,'#000');g.restore()}rr(-244,-494,488,988,74,C.ink);g.save();g.beginPath();g.roundRect(-220,-470,440,940,50);g.clip();rr(-220,-470,440,940,0,'#fff');if(img){g.drawImage(img,-220,-470,440,882);const ih=img.height;g.drawImage(img,0,ih-140,780,140,-220,391,440,79);g.drawImage(img,0,0,780,ih-140,-220,-470,440,(ih-140)*440/780)}g.restore()});
const marca=(x,y,s,c,k=1)=>{g.save();g.font=`${s}px SI`;const w=g.measureText('ingou').width,m=s*.95,x0=x-(w+m)/2;g.translate(x0,y);const p=[[.13,.0],[.4,.42],[.97,-.42]].map(q=>[q[0]*s*.93,q[1]*s]);const a=cl(k*2),b=cl(k*2-.55,0,1);const pts=[p[0],[mix(p[0][0],p[1][0],cl(a*2.2)),mix(p[0][1],p[1][1],cl(a*2.2))]];if(a>.45)pts.push([mix(p[1][0],p[2][0],(a-.45)/.55),mix(p[1][1],p[2][1],(a-.45)/.55)]);if(k>0)li(pts,s*.205,c);if(b>0){g.save();g.beginPath();g.rect(m-s*.1,-s,(w+s*.3)*sm(b*1.4),s*2);g.clip();g.fillStyle=c;g.textAlign='left';g.textBaseline='middle';g.fillText('ingou',m-s*.06,s*.03);g.restore()}g.restore()};
const varal=(t,y,n,acesa,c='#120a10')=>{g.strokeStyle=c;g.lineWidth=4;g.beginPath();for(let j=0;j<3;j++){g.moveTo(j*640,y);g.quadraticCurveTo(j*640+320,y+130,j*640+640,y)}g.stroke();for(let i=0;i<n;i++){const u=(i+.5)/n*3,j=floor(u),f=u-j,X=u*640,Y=y+260*f*(1-f)+14,cor=[C.sun,'#fff3cf',C.red][i%3];if(acesa){brilho(X,Y,72,'#ffd873',.32+.14*sin(t*3+i));circ(X,Y,12,cor)}else circ(X,Y,12,'#57535c')}};
const predios=(dx,y,cor,seed,jan=0,t=0)=>{for(let i=-1;i<17;i++){const b=i+floor(dx/150),X=i*150-(((dx%150)+150)%150),w=100+rnd(b+seed)*58,h=170+rnd(b*3+seed)*330;rr(X,y-h,w,h+4,0,cor);if(rnd(b*7+seed)>.6)li([[X+w/2,y-h],[X+w/2,y-h-70]],5,cor);if(jan)for(let r=0;r<floor(h/42)-1;r++)for(let c=0;c<3;c++)if(rnd(b*31+r*7+c*3+seed)>.52)rr(X+16+c*(w-28)/3,y-h+22+r*42,17,22,2,jan)}};
const masp=(x,y,s=1)=>em(x,y,s,0,()=>{rr(-330,-300,660,150,4,'#8fa3b5');for(let i=0;i<14;i++)rr(-316+i*46,-284,36,108,2,i%3?'#ffdf91':'#f5c65a');rr(-352,-330,704,34,4,C.red);rr(-352,-166,704,34,4,C.red);rr(-352,-330,44,330,4,C.red);rr(308,-330,44,330,4,C.red);rr(-352,-6,704,10,0,'#2a1830')});
const banespa=(x,y,s=1,c='#4b2a4d')=>em(x,y,s,0,()=>{rr(-110,-330,220,330,0,c);rr(-78,-450,156,130,0,c);rr(-48,-540,96,100,0,c);rr(-22,-590,44,60,0,c);li([[0,-590],[0,-680]],6,c);poly([[0,-680],[58,-668],[0,-646]],C.red);for(let r=0;r<9;r++)for(let i=0;i<5;i++)if(rnd(r*5+i)>.4)rr(-90+i*40,-312+r*33,18,20,2,'#ffd77a')});
// cenários
const sala=t=>{g.fillStyle='#7a2f3a';g.fillRect(0,0,W,H);g.fillStyle='#692530';for(let i=0;i<20;i++)g.fillRect(i*100,0,48,820);rr(1120,110,560,430,12,'#f6e2c4');g.save();g.beginPath();g.rect(1142,132,516,386);g.clip();g.fillStyle=grad('#3b1d4f','#f07a4a',132,518);g.fillRect(1142,132,516,386);circ(1560,430,56,'#ffcf6b');g.save();g.translate(1142,518);g.scale(.42,.42);predios(200,0,'#2e1638',4,'#ffd77a');banespa(620,0,.95,'#2e1638');g.restore();g.restore();rr(1392,132,16,386,0,'#f6e2c4');rr(1142,316,516,14,0,'#f6e2c4');
 g.fillStyle='#4d1a24';g.fillRect(0,820,W,260);oval(820,960,720,86,'#b8433a');oval(820,960,640,70,'#c95547');
 circ(320,250,84,'#fff');circ(320,250,72,C.cream);for(let i=0;i<12;i++)circ(320+cos(i*TAU/12)*58,250+sin(i*TAU/12)*58,3.5,C.ink);li([[320,250],[320+cos(PI/2+TAU*7/12-PI)*0+cos(-PI/2+TAU*7/12)*34,250+sin(-PI/2+TAU*7/12)*34]],8,C.ink);li([[320,250],[320,198]],6,C.ink);circ(320,250,6,C.red);
 li([[1800,900],[1800,480]],12,C.ink);oval(1800,900,70,14,C.ink);brilho(1800,470,360,'#ffd873',.45);poly([[1745,370],[1855,370],[1895,490],[1705,490]],C.sun);
 rr(330,560,900,300,60,'#f0b429');rr(290,640,150,250,54,'#dd9f1b');rr(1120,640,150,250,54,'#dd9f1b');rr(400,730,760,140,34,'#ffc935');li([[780,745],[780,858]],5,'#dd9f1b');rr(350,880,36,44,6,C.ink);rr(1176,880,36,44,6,C.ink);
 em(640,650,1,-.12,()=>rr(-62,-56,124,116,24,C.red))};
const bar=(t,cheio=1,nome='BAR EXEMPLO')=>{const a=cheio;g.fillStyle=a?grad('#7b2018','#3e0f16'):grad('#4d5562','#343a46');g.fillRect(0,0,W,H);const esc2=a?'#5c1613':'#3d434e';for(let r=0;r<9;r++)for(let c=0;c<14;c++)rr(c*150+(r%2)*75-75,250+r*60,138,50,4,a?'#ffffff0a':'#ffffff08');
 for(let j=0;j<2;j++){rr(120,330+j*130,520,14,3,a?'#2c0a0c':'#262b34');for(let i=0;i<11;i++){const c=(a?[C.sun,C.green,'#e9e0d0',C.red,'#5aa9d6']:['#7d838f','#69707c','#8b919c','#5d636f','#767d89'])[(i*3+j)%5];rr(140+i*45,262+j*130,26,68,7,c);rr(148+i*45,240+j*130,10,28,3,c)}}
 if(a)brilho(1290,240,520,'#ff5a3c',.42);g.save();g.lineWidth=10;g.strokeStyle=a?'#ffb6a3':'#5f6672';g.beginPath();g.roundRect(960,150,660,150,40);g.stroke();g.restore();if(a){g.save();g.shadowColor='#ff6a4a';g.shadowBlur=34;txt(nome,1290,229,84,'#fff1e8');g.restore()}else txt(nome,1290,229,84,'#6a717d');
 g.fillStyle=a?'#2c0a10':'#282d36';g.fillRect(0,820,W,260);for(let i=0;i<14;i++)poly([[i*170-200,1080],[i*170-196,1080],[960+(i*170-960)*.62,820],[958+(i*170-960)*.62,820]],a?'#ffffff10':'#ffffff0c');varal(t,56,24,a);if(a)brilho(960,700,900,'#ff9a4a',.24)};
const balcao=a=>{rr(80,600,640,34,8,a?'#e09a3a':'#7c828d');rr(104,632,592,230,4,a?'#8f3a1e':'#565d69');for(let i=0;i<5;i++)rr(124+i*114,656,96,180,6,a?'#7a2e17':'#4c525d')};
const mesa=(x,y,a=1,w=620)=>{li([[x-w*.3,y+10],[x-w*.36,y+230]],18,a?'#4a1a10':'#3b404a');li([[x+w*.3,y+10],[x+w*.36,y+230]],18,a?'#4a1a10':'#3b404a');rr(x-w/2,y,w,34,12,a?C.sun:'#8a909b');rr(x-w/2,y+24,w,12,6,a?'#dd9f1b':'#6d737e')};
const publico=(t,n,y,cor,s=1,sd=0)=>{for(let i=0;i<n;i++){const X=(i+.5)/n*W+rnd(i+sd)*50-25,b=abs(sin(t*4.6+i*1.3+sd))*20,h=y-rnd(i*3+sd)*46;circ(X,h-b,40*s,cor);rr(X-62*s,h+34*s-b,124*s,900,54*s,cor);if(rnd(i*9+sd)>.62)li([[X+42*s,h+70*s-b],[X+74*s,h-46*s-b+sin(t*4.6+i)*12]],24*s,cor)}};
const confete=(t,n=70,k=1)=>{if(t<0)return;for(let i=0;i<n;i++){const v=170+rnd(i)*190,X=rnd(i*5)*W+sin(t*2+i)*36,Y=-40-rnd(i*7)*500+v*t;if(Y<H)em(X,Y,1,t*3+i,()=>rr(-9,-5,18,10*abs(cos(t*5+i))+2,2,[C.sun,C.red,'#fff',C.sky,C.green][i%5]))}};
const rua=(t,dx,{ma=null}={})=>{g.fillStyle=grad('#1f1038','#e0633f',0,860);g.fillRect(0,0,W,H);for(let i=0;i<40;i++)circ(rnd(i)*W,rnd(i*3)*330,1.5+rnd(i*5)*1.8,'#ffffff'+(['66','aa','cc'][i%3]));circ(1500,190,64,'#fff0cd');circ(1476,176,58,'#33193f');g.save();predios(dx*.16,860,'#4a2350',9);banespa(760-dx*.16,860,1.05,'#5a2b5c');predios(dx*.38+300,860,'#331640',2,'#ffcf6b');g.restore();if(ma!=null)masp(ma-dx*.75,862,1.15);
 g.fillStyle='#6b4a5e';g.fillRect(0,860,W,92);g.save();g.translate(-((dx)%120),0);for(let i=0;i<19;i++){g.save();g.translate(i*120,906);g.fillStyle='#ffffff1c';g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(50,-40,10,40,60,40);g.lineTo(100,40);g.bezierCurveTo(50,40,90,-40,40,-40);g.fill();g.restore()}g.restore();g.fillStyle='#2a1726';g.fillRect(0,952,W,128);for(let i=-1;i<9;i++)rr(i*260-(dx*1.15%260),1010,130,12,4,'#ffc93599');
 for(let i=-1;i<4;i++){const X=i*720-(dx%720)+300;li([[X,872],[X,440],[X+54,404]],11,'#1c0f22');brilho(X+76,412,240,'#ffd873',.4);oval(X+76,410,30,12,'#fff0c4')}};
const planta=(t,x,y)=>em(x,y-abs(sin(t*5))*60,1,t*5,()=>{g.strokeStyle='#a5885a';g.lineWidth=4;for(let i=0;i<16;i++){g.beginPath();g.ellipse(0,0,44,14+rnd(i)*30,i*.4,0,TAU);g.stroke()}});
const vinheta=(a=.35)=>{const q=g.createRadialGradient(960,520,520,960,540,1200);q.addColorStop(0,'transparent');q.addColorStop(1,`rgba(10,4,10,${a})`);g.fillStyle=q;g.fillRect(0,0,W,H)};
const cam=(z,x,y,f)=>{g.save();g.translate(960,540);g.scale(z,z);g.translate(-x,-y);f();g.restore()};
const varre=(k,c1,c2)=>{if(k<=0||k>=1)return;const q=(u,c)=>{const x=mix(-3300,3300,u);poly([[x-500,-10],[x+2900,-10],[x+2600,1090],[x-800,1090]],c)};q(k+.05,c1);q(k-.02,c2)};
