// Desenha todas as artes. Usa os personagens e cenários de fonte/animacao/motor.js.
const FT={}; // fotos carregadas por gerar.js
const caixa=(w,h,f)=>{g.fillStyle=f;g.fillRect(0,0,w,h)};
const linhas=(t,x,y,s,c,{f='S',a='left',w='',lh=1.02}={})=>{g.fillStyle=c;g.font=`${w} ${s}px ${f}`;g.textAlign=a;g.textBaseline='alphabetic';t.split('\n').forEach((l,i)=>g.fillText(l,x,y+s*.78+i*s*lh))};
const cabe=(t,mw,ms,f='S',w='')=>{g.font=`${w} 100px ${f}`;return min(ms,mw/max(...t.split('\n').map(l=>g.measureText(l).width))*100)};
const titulo=(t,y,c,{x=80,mw=920,ms=170,a='left'}={})=>{const s=cabe(t,mw,ms);linhas(t,x,y,s,c,{a});return y+t.split('\n').length*s*1.02};
const rodape=(t,c,y=1290,x=540)=>linhas(t,x,y,30,c,{f:'A',w:'500',a:'center'});
const foto=(im,x,y,w,h,fx=.5,fy=.5)=>{const k=max(w/im.width,h/im.height),sw=w/k,sh=h/k;g.drawImage(im,(im.width-sw)*fx,(im.height-sh)*fy,sw,sh,x,y,w,h)};
const recorta=(x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();f();g.restore()};
const botao=(x,y,w,h,t,cor,tc,s=54)=>{rr(x,y,w,h,20,cor);txt(t,x+w/2,y+h/2+2,s,tc,{f:'A',w:'700'})};
const visto=(x,y,s,c)=>li([[x-.4*s,y],[x-.1*s,y+.36*s],[x+.45*s,y-.4*s]],s*.2,c);
// falso QR: só textura, não abre nada
const qrFalso=(x,y,l,c=C.ink)=>{const n=21,u=l/n;const olho=(a,b)=>{rr(x+a*u,y+b*u,7*u,7*u,u,c);rr(x+(a+1)*u,y+(b+1)*u,5*u,5*u,u*.6,'#fff');rr(x+(a+2)*u,y+(b+2)*u,3*u,3*u,u*.4,c)};for(let j=0;j<n;j++)for(let i=0;i<n;i++){if((i<8&&j<8)||(i>12&&j<8)||(i<8&&j>12)||(abs(i-10)<6&&abs(j-10)<2))continue;if(rnd(i*7+j*31)>.52)g.fillStyle=c,g.fillRect(x+i*u,y+j*u,u+.4,u+.4)}olho(0,0);olho(14,0);olho(0,14);txt('EXEMPLO',x+l/2,y+l/2+2,l*.085,c,{f:'A',w:'700'})};
const cel=(x,y,h,r,f)=>em(x,y,h/940,r,()=>{rr(-244,-494,488,988,74,C.ink);rr(-220,-470,440,940,50,'#fff');f()});
// personagem sempre de olho aberto (o motor pisca conforme o tempo)
const G=(q,x,y,o={})=>{let t=o.t??1;while(((t+x*.013+q.length*1.7)%3.4)<.2)t+=.25;gente(q,x,y,{...o,t})};
const faixa=(t,o=0,c=C.ink,tc='#fff')=>{g.fillStyle=c;g.fillRect(0,1262,1080,88+o);txt(t,540,1307,30,tc,{f:'A',w:'500'})};
const quatro=['duda','teo','bia','caju'];
const samba=(x,y,s)=>em(x,y,s,0,()=>{const t=.32;gente('m1',-150,0,{t,hum:1,tomba:.05,mE:[-10,-205],mD:[36,-212],boca:.5,extra:()=>{circ(-14,-232,36,'#c8792f');circ(-14,-232,29,'#f8ecd4');for(let i=0;i<6;i++)circ(-14+cos(i*TAU/6)*33,-232+sin(i*TAU/6)*33,5,'#ffe9a8');circ(-34,-206,14,EL.m1.pele);circ(12,-222,15,EL.m1.pele)}});
 gente('m2',150,0,{t:1,hum:1,tomba:-.05,mE:[-112,-262],mD:[20,-196],extra:()=>{li([[0,-205],[-118,-268]],15,'#6b3215');em(8,-200,1,-.45,()=>{oval(30,0,46,36,'#c8792f');oval(-14,0,32,27,'#c8792f');circ(8,0,11,'#3a1810')});circ(-112,-264,14,EL.m2.pele);circ(22,-196,15,EL.m2.pele)}})});

// ---------- posts: desenhados em 1080x1350; "o" é a sobra em cima e embaixo nas capas verticais ----------
const P={
 abertura(o){caixa(1080,1350,C.sun);foto(FT.ibira,0,500,1080,850,.5,1);titulo('Qual vai ser\no rolê?',138,C.ink,{ms:160});
  quatro.forEach((q,i)=>G(q,192+i*232,1215,{s:1.3,t:1,hum:1,olha:[.6,.3,-.3,-.6][i],mD:q=='bia'?[64,-250]:q=='caju'?[92,-392]:null,cel:q=='bia'?1:0}));
  faixa('Foto: Rodrigo Soldon, 2009, CC BY 2.0, com desenho')},
 tantofaz(o){[['teo',C.red,0],['bia',C.sun,360],['caju',C.sky,720]].forEach(([q,c,x],i)=>{g.fillStyle=c;g.fillRect(x,-o,361,1350+2*o);circ(x+180,930,170,'#ffffff30');recorta(x,-o,360,1350+2*o,()=>G(q,x+180,1525,{s:1.7,semPerna:1,t:1,hum:.1,olha:[.5,.1,-.5][i],cel:1,mD:[62,-236],mE:[-62,-150]}))});
  rr(60,150,960,470,44,C.ink);titulo('Todo grupo\ntem um\n“tanto faz”',192,'#fff',{x:540,mw:820,ms:136,a:'center'});poly([[500,616],[580,616],[540,668]],C.ink);
  faixa('Animação. Personagens fictícios.',o)},
 comofunciona(){caixa(1080,1350,C.green);titulo('Como o\nVingou\nfunciona?',135,'#fff',{ms:170});G('duda',735,1690,{s:2.1,semPerna:1,hum:1,olha:-.6,olhaY:-.4,cel:1,mD:[76,-240],mE:[-110,-340]});txt('Passe para o lado',80,1150,42,'#fff',{f:'A',w:'600',a:'left'})},
 passo1(){caixa(1080,1350,C.green);titulo('1. A casa\ndiz o que\nvai ter.',110,'#fff',{ms:150});G('dono',300,1780,{s:2.5,semPerna:1,t:1,hum:1,olha:.6,mE:[-66,-160],mD:[104,-330]});em(735,900,1,.03,()=>{rr(-265,-190,530,380,28,'#fff');linhas('Hoje, no\nBar Exemplo',-215,-150,42,C.ink,{f:'A',w:'600',lh:1.15});linhas('Samba, 21h\nEntrada R$ 30',-215,-12,64,C.red,{lh:1.12})});rodape('Bar e dados fictícios','#fff',1290,790)},
 passo2(){caixa(1080,1350,C.green);titulo('2. Você vai\ne lê o código\nlá na casa.',110,'#fff',{ms:150});em(330,880,1,-.03,()=>{rr(-235,-275,470,550,34,C.sun);rr(-185,-225,370,370,20,'#fff');qrFalso(-155,-195,310);txt('Leia aqui',0,212,64,C.ink)});G('teo',830,1570,{s:2.05,semPerna:1,hum:.9,olha:-.9,mE:[-92,-268],mD:[62,-150],extra:()=>{g.save();g.translate(-92,-268);rr(-19,-46,38,70,8,C.ink);circ(0,0,17,EL.teo.pele);g.restore()}});faixa('O código muda sozinho. Este é só um exemplo.',0,'#1f5a40')},
 passo3(){caixa(1080,1350,C.green);titulo('3. E responde:\ncumpriu?',110,'#fff',{ms:150});botao(80,500,440,140,'Cumpriu',C.sun,C.ink,62);botao(560,500,440,140,'Não cumpriu','#fff',C.ink,62);G('bia',290,1775,{s:2.1,semPerna:1,t:1,hum:1,olha:.5,mE:[-100,-352],mD:[62,-150]});linhas('O código mostra que\nalguém esteve perto dele.\nNão prova que são\npessoas diferentes.',560,860,40,'#fff',{f:'A',w:'600',lh:1.28})},
 cidade(){caixa(1080,1350,C.red);foto(FT.augusta,0,0,1080,770,.5,.42);titulo('São Paulo é grande.\nA gente começa\npor um pedaço.',812,'#fff',{ms:112});linhas('Teste em Pinheiros e Vila Madalena',80,1150,42,'#fff',{f:'A',w:'600'});g.fillStyle='rgba(29,18,19,.82)';g.fillRect(0,712,1080,58);txt('Rua Augusta. Foto: Mark Hillary, 2014, CC BY 2.0',540,742,29,'#fff',{f:'A',w:'500'})},
 vazio(o){g.fillStyle='#363d49';g.fillRect(0,-o,1080,1350+2*o);for(let r=-6;r<20;r++)for(let c=0;c<9;c++)rr(c*150+(r&1)*75-75,r*64,138,54,4,'#ffffff09');g.fillStyle='#262b34';g.fillRect(0,1130,1080,220+o);
  titulo('Você escolheu.\nE o lugar\ntava vazio.',135,'#fff',{ms:150});quatro.forEach((q,i)=>G(q,165+i*250,1370,{s:1.5,semPerna:1,hum:-.9,olha:i<2?.7:-.7,mE:[-52,-168],mD:[52,-168],tomba:i%2?.06:-.06}));mesa(540,1085,0,960);faixa('Animação. Personagens e bar fictícios.',o,'#1d2129')},
 teve(){g.save();g.scale(1.25,1.25);g.translate(-560,0);caixa(1920,1080,C.sun);g.restore();titulo('Prometeu\nsamba às nove.\nTeve?',135,C.ink,{ms:150});circ(540,900,330,'#ffd968');samba(540,1185,1.38);rr(130,1180,820,40,12,C.red);rr(160,1214,760,34,0,'#a51d10');rodape('Exemplo fictício',C.ink,1286)},
 donos(o){g.fillStyle=C.sky;g.fillRect(0,-o,1080,1350+2*o);titulo('Tem bar em\nPinheiros ou na\nVila Madalena?',135,C.ink,{ms:150});const Y=650;rr(150,Y,780,900+o,10,'#8f2318');for(let j=0;j<10;j++)poly([[110+j*86,Y],[196+j*86,Y],[196+j*86,Y+100],[110+j*86,Y+100]],j%2?'#fff':C.red);rr(210,Y+160,300,250,10,'#ffcf6b');rr(352,Y+160,14,250,0,'#5c1613');rr(610,Y+160,250,760+o,10,'#ffb84d');G('dono',735,1240,{s:1.12,t:1,hum:1,olha:-.5,mE:[-110,-392]});g.fillStyle=C.ink;g.fillRect(0,1235,1080,115+o);rodape('Animação. Personagem e bar fictícios.','#fff',1280)},
 votacao(){caixa(1080,1350,C.sky);titulo('Três lugares.\nUm link.\nA turma vota.',135,C.ink,{ms:128});[['Bar Exemplo',0],['Adega Modelo',1],['Boteco Fictício',0]].forEach(([n,v],i)=>{const y=548+i*98;rr(80,y,920,84,18,v?C.red:'#fff');txt(n,116,y+44,44,v?'#fff':C.ink,{f:'A',w:'700',a:'left'});if(v)visto(930,y+44,46,'#fff')});quatro.forEach((q,i)=>G(q,192+i*232,1450,{s:1.28,semPerna:1,hum:1,olhaY:-.9,olha:[.4,.1,-.1,-.4][i]}));faixa('Demonstração com lugares fictícios')},
 data(){caixa(1080,1350,C.red);txt('15/2',540,280,335,'#fff');linhas('Começa o teste em\nPinheiros e Vila Madalena',540,492,64,'#fff',{a:'center',lh:1.15});g.fillStyle=C.rose;g.fillRect(0,672,1080,560);quatro.forEach((q,i)=>G(q,185+i*235,1230,{s:1.2,anda:i*1.1+.4,hum:1,olha:.8}));rr(0,1230,1080,120,0,C.ink)}
};
// ---------- perfil ----------
const avatar=(l)=>{g.save();g.scale(l/1080,l/1080);caixa(1080,1080,C.red);li([[322,560],[478,742],[790,330]],138,'#fff');g.restore()};
const DEST=[['como-funciona','duda',C.sky],['votacao','bia',C.sun],['para-casas','dono',C.green],['circuito','m1',C.red],['duvidas','teo',C.rose]];
const destaque=i=>{const[n,q,c]=DEST[i];caixa(1080,1920,c);const o={s:4,semPerna:1,t:1,hum:1,olha:0};if(n=='duvidas')Object.assign(o,{hum:-.2,susto:1,tomba:.12,olhaY:-.9,olha:.5});G(q,540,n=='votacao'||n=='circuito'?2450:2420,o)};
// ---------- modelos do Circuito ----------
const campos=(L,x,y,w,h,d,tc=C.ink)=>L.forEach((n,i)=>{const Y=y+i*(h+74);linhas(n,x+4,Y,38,tc,{f:'A',w:'600'});rr(x,Y+48,w,h,18,'#fff');if(d)txt(d[i],x+30,Y+48+h/2+2,cabe(d[i],w-60,h*.5,'A','700'),C.ink,{f:'A',w:'700',a:'left'})});
const M={
 storyHoje(d){caixa(1080,1920,C.sun);titulo('Hoje tem',270,C.ink,{ms:230});campos(['Casa','O que vai ter'],80,560,920,130,d);const e=d&&d.slice(2);linhas('Hora',84,968,38,C.ink,{f:'A',w:'600'});linhas('Entrada',554,968,38,C.ink,{f:'A',w:'600'});rr(80,1016,440,130,18,'#fff');rr(550,1016,450,130,18,'#fff');if(e){txt(e[0],110,1083,62,C.ink,{f:'A',w:'700',a:'left'});txt(e[1],580,1083,62,C.ink,{f:'A',w:'700',a:'left'})}samba(390,1652,1.02);rr(0,1650,1080,270,0,C.red);em(890,1420,1,.05,()=>{circ(0,0,92,C.ink);txt('18+',0,4,78,'#fff')});marca(540,1740,92,'#fff')},
 storyFoto(d){caixa(1080,1920,C.red);if(d)foto(FT.augusta,60,250,960,930,.5,.4);else{rr(60,250,960,930,24,'#e9908a')}linhas('Casa',64,1212,38,'#fff',{f:'A',w:'600'});rr(60,1260,960,120,18,'#fff');if(d)txt(d[0],95,1322,60,C.ink,{f:'A',w:'700',a:'left'});titulo('Cumpriu?',1418,'#fff',{x:60,ms:170});linhas('Leia o código na casa e responda.',64,1615,42,'#fff',{f:'A',w:'600'});if(d){g.fillStyle='rgba(29,18,19,.82)';g.fillRect(60,1122,960,58);txt('Foto de exemplo: Rua Augusta, Mark Hillary, CC BY 2.0',540,1152,29,'#fff',{f:'A',w:'500'})}},
 post(d){caixa(1080,1350,C.sky);titulo('Hoje no Circuito',105,C.ink,{ms:150});campos(['Casa','O que vai ter'],80,300,920,120,d);linhas('Hora',84,690,38,C.ink,{f:'A',w:'600'});linhas('Entrada',554,690,38,C.ink,{f:'A',w:'600'});rr(80,738,440,120,18,'#fff');rr(550,738,450,120,18,'#fff');if(d){txt(d[2],110,800,60,C.ink,{f:'A',w:'700',a:'left'});txt(d[3],580,800,60,C.ink,{f:'A',w:'700',a:'left'})}quatro.forEach((q,i)=>G(q,150+i*200,1432,{s:1.22,semPerna:1,hum:1,olha:.3}));rr(0,1250,1080,100,0,C.ink);em(935,1130,1,.05,()=>{circ(0,0,78,C.red);txt('18+',0,4,66,'#fff')});marca(540,1300,58,'#fff')}
};
// ---------- aplicações ----------
const AP={
 adesivo(){caixa(1200,1200,C.sun);txt('Cumpriu?',600,140,180,C.ink);em(600,600,1,0,()=>{rr(-290,-330,580,660,44,C.ink);rr(-262,-302,524,604,24,'#fff');qrFalso(-205,-230,410);txt('muda sozinho',0,245,44,C.ink,{f:'A',w:'600'})});txt('Leia o código e responda',600,1010,58,C.ink,{f:'A',w:'700'});marca(600,1105,84,C.red)},
 camiseta(){caixa(1200,1200,'#efe7e2');g.fillStyle=C.red;g.beginPath();g.moveTo(430,170);g.quadraticCurveTo(600,280,770,170);g.lineTo(900,220);g.lineTo(1090,470);g.lineTo(930,585);g.lineTo(870,505);g.lineTo(870,1080);g.lineTo(330,1080);g.lineTo(330,505);g.lineTo(270,585);g.lineTo(110,470);g.lineTo(300,220);g.closePath();g.fill();g.strokeStyle='#a51d10';g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(430,170);g.quadraticCurveTo(600,280,770,170);g.stroke();li([[330,505],[338,430]],5,'#a51d10');li([[870,505],[862,430]],5,'#a51d10');marca(600,500,118,'#fff');txt('Anfitrião',600,630,64,C.sun)}
};
const pessoas=()=>{caixa(2000,760,'#fff');['duda','teo','bia','caju','dono'].forEach((q,i)=>{const x=200+i*400;rr(x-185,20,370,720,28,[C.sky,C.rose,C.sun,'#e3d5c8',C.green][i]);G(q,x,712,{s:1.42,t:1,hum:1,olha:0})})};
