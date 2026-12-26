const W=1080,H=1920,c=document.getElementById('c').getContext('2d');
const S=[0,5,10.2,15.9,19.6,24.6,28.9,36.6],VO=[.4,.3,.3,.2,.3,.3,.35];
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3,
back=x=>x<=0?0:x>=1?1:1+2.7*(x-1)**3+1.7*(x-1)**2,lp=(a,b,x)=>a+(b-a)*x,PI=Math.PI;
const mix=(a,b,x)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));a=p(a);b=p(b);return`rgb(${a.map((v,i)=>Math.round(lp(v,b[i],x)))})`};
const rnd=i=>{const s=Math.sin(i*127.1+3.3)*43758.5;return s-Math.floor(s)};
const INK='#4A1F22',RED='#C92645',CREAM='#FFF6E6',PINK='#F58FA6',ORG='#D97757';
function P(f,s,lw){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function rr(x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function ci(x,y,r,f,ry){c.beginPath();c.ellipse(x,y,Math.max(0,r),Math.max(0,ry??r),0,0,7);if(f)P(f)}
function at(x,y,s,r,f){c.save();c.translate(x,y);c.rotate(r||0);c.scale(s,s);f();c.restore()}
function strawberry(x,y,s,r){at(x,y,s,r,()=>{c.beginPath();c.moveTo(0,70);c.bezierCurveTo(-45,48,-72,-5,-55,-35);c.bezierCurveTo(-40,-60,-12,-52,0,-45);c.bezierCurveTo(12,-52,40,-60,55,-35);c.bezierCurveTo(72,-5,45,48,0,70);P('#E2304A');
 c.save();c.clip();ci(38,20,50,'rgba(130,0,40,.18)',90);c.restore();
 [[-30,-15],[0,-18],[30,-12],[-17,12],[14,14],[0,40],[-38,8],[38,14]].forEach(p=>ci(p[0],p[1],3.4,'#FFD98A',5.5));
 c.beginPath();for(let i=0;i<5;i++){const a=PI*(.02+i*.24);c.moveTo(0,-50);c.quadraticCurveTo(Math.cos(a)*32-10,-50+Math.sin(a)*-6,Math.cos(a)*50,-50+Math.sin(a)*26-6);c.quadraticCurveTo(Math.cos(a)*22+8,-38,0,-50)}P('#3F8F4F','#3F8F4F',7);
 c.beginPath();c.moveTo(0,-50);c.quadraticCurveTo(3,-68,14,-76);c.lineCap='round';P(0,'#3F8F4F',8)})}
function pacoca(x,y,s,r){at(x,y,s,r,()=>{rr(-52,-50,104,105,22);P('#D9A05B');c.save();c.clip();c.fillStyle='rgba(120,60,10,.16)';c.fillRect(18,-60,60,130);for(let i=0;i<34;i++)ci(rnd(i)*104-52,rnd(i+50)*100-40,2+rnd(i+9)*4,i%2?'#B97A36':'#F0C584');c.restore();ci(0,-46,52,'#EBBB78',17);for(let i=0;i<10;i++)ci(rnd(i+80)*74-37,-46+rnd(i+90)*16-8,3,'#C98A45')})}
function scoop(x,y,s){at(x,y,s,0,()=>{ci(0,0,52,'#FFF0C9');c.save();c.clip();ci(22,22,52,'rgba(225,165,80,.25)');c.restore();ci(-18,-20,12,'#fff',8);for(let i=0;i<7;i++)ci(rnd(i+3)*70-35,rnd(i+31)*60-25,2,'#8a5a2b')})}
function carton(x,y,s,r){at(x,y,s,r,()=>{rr(-60,-60,120,200,8);P('#fff');c.fillStyle='#2F7F79';c.fillRect(-60,30,120,60);c.fillStyle='rgba(0,0,0,.07)';c.fillRect(25,-60,35,200);c.beginPath();c.moveTo(-60,-60);c.lineTo(-35,-120);c.lineTo(35,-120);c.lineTo(60,-60);P('#E7F1EE');rr(-38,-140,76,24,5);P('#2F7F79');c.font='700 38px Fr';c.textAlign='center';c.fillStyle='#fff';c.fillText('leite',0,73)})}
function claude(x,o){ // corpo atrás do balcão
 const y=o.y||0,t=o.t,sq=1+Math.sin(t*4.6)*.012;c.save();c.translate(x,1240+y);c.rotate(o.tilt||0);c.scale(2-sq,sq);
 rr(-185,-450,370,560,[150,150,60,60]);P(ORG);c.save();c.clip();ci(-60,-330,330,'rgba(255,190,150,.16)');
 rr(-125,-150,250,300,34);P(CREAM);c.fillStyle='rgba(201,38,69,.9)';for(let i=-2;i<3;i++)c.fillRect(i*50-9,-150,18,300);c.restore();
 c.lineCap='round';c.beginPath();c.moveTo(-122,-130);c.lineTo(-165,-190);c.moveTo(122,-130);c.lineTo(165,-190);P(0,CREAM,14);
 // estrela no avental
 ci(0,-85,44,CREAM);c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4+t*.4;c.moveTo(0,-85);c.lineTo(Math.cos(a)*27,-85+Math.sin(a)*27)}P(0,ORG,9);
 // chapéu
 c.save();c.translate(0,-440);c.rotate(-.05);c.beginPath();c.moveTo(-125,18);c.lineTo(-95,-70);c.quadraticCurveTo(0,-105,95,-70);c.lineTo(125,18);c.quadraticCurveTo(0,42,-125,18);c.closePath();P('#fff');c.beginPath();c.moveTo(-125,18);c.lineTo(-116,-10);c.quadraticCurveTo(0,14,116,-10);c.lineTo(125,18);c.quadraticCurveTo(0,42,-125,18);P(RED);c.restore();
 // rosto
 const lx=(o.lx||0)*20,ly=(o.ly||0)*16,bl=(t%2.9<.13)?.1:1,big=o.big||1;
 for(const s of[-1,1]){const ex=s*66+lx,ey=-315+ly;if(o.happy||(o.wink&&s>0)){c.beginPath();c.arc(ex,ey+10,24,PI*1.12,PI*1.88);P(0,INK,13)}else{ci(ex,ey,19*big,INK,29*bl*big);if(bl==1)ci(ex+6,ey-11,6.5*big,'#fff')}ci(s*122+lx*.5,-262+ly,25,'rgba(225,60,70,.32)',16)}
 const m=o.m||0;c.beginPath();if(m>.08){const w=24+m*8,h=8+m*30;c.ellipse(lx,-258+ly,w,h,0,0,7);P(INK);c.save();c.clip();ci(lx,-258+ly+h*.8,w*.8,'#E8576B',h*.6);c.restore()}else{c.arc(lx,-275+ly,27,PI*.18,PI*.82);P(0,INK,10)}
 c.restore()}
function arm(x1,y1,x2,y2,b=60){c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+b,x2,y2);P(0,'#C9663F',62);P(0,ORG,52);ci(x2,y2,40,'#E58A69')}
function room(k){ // parede e azulejos
 c.fillStyle=k?'#1F5F5A':'#FBDDA0';c.fillRect(-900,-900,2900,2200);
 if(!k){c.fillStyle='#F7CF84';for(let i=-9;i<20;i++)c.fillRect(i*110,-900,48,1900);c.fillStyle='#2F7F79';c.fillRect(-900,880,2900,400);for(let r=0;r<4;r++)for(let i=-9;i<20;i++){rr(i*130+(r%2)*65+4,884+r*92,122,84,8);P(rnd(r*40+i)>.7?'#3F938C':'#37887F')}c.fillStyle='#FFF1D2';c.fillRect(-900,858,2900,24);for(let i=-7;i<16;i++){c.fillStyle='rgba(74,31,34,.1)';c.beginPath();c.arc(i*120+60,112,60,0,PI);c.fill();c.fillStyle=i%2?RED:CREAM;c.fillRect(i*120,-900,120.5,992);c.beginPath();c.arc(i*120+60,90,60,0,PI);c.fill()}}}
function counter(k){c.fillStyle=RED;c.fillRect(-900,1270,2900,1500);c.fillStyle='rgba(0,0,0,.1)';c.fillRect(-900,1280,2900,26);c.fillStyle='#FFF1DC';c.fillRect(-900,1188,2900,84);c.fillStyle='#E9CFA9';c.fillRect(-900,1262,2900,20)}
const MIX='#F79BB0';
function jarPath(){c.beginPath();c.moveTo(-122,-345);c.lineTo(122,-345);c.lineTo(88,0);c.quadraticCurveTo(0,14,-88,0);c.closePath()}
function jar(o){ // origem = base do copo
 c.save();c.lineJoin='round';c.beginPath();c.moveTo(108,-280);c.bezierCurveTo(215,-290,205,-60,95,-70);P(0,'#8FB9B8',26);
 jarPath();P('rgba(255,255,255,.42)');c.save();c.clip();const L=o.level||0;
 if(L>0){const y=-L*300,w=o.wave||0,t=o.t;c.beginPath();c.moveTo(-140,20);c.lineTo(-140,y);for(let i=0;i<=14;i++){const q=i/14;c.lineTo(-140+280*q,y+Math.sin(q*9+t*30)*12*w+(Math.abs(q-.5)*2)**2*-60*w)}c.lineTo(140,20);c.closePath();P(o.col||'#FFF9EC')}
 o.items&&o.items();
 if(o.swirl){c.globalAlpha=o.swirl;for(let i=0;i<6;i++){const p=(i/6+o.t*2.4)%1;c.beginPath();c.ellipse(0,-20-p*250,105*Math.sin(p*PI)+20,24,Math.sin(o.t*25+i)*.12,o.t*30+i,o.t*30+i+3.6);P(0,i%2?'#E2506F':'#FFD9E0',13)}c.globalAlpha=1}
 c.restore();jarPath();P(0,'#8FB9B8',10);c.lineCap='round';c.beginPath();c.moveTo(-92,-300);c.lineTo(-72,-70);P(0,'rgba(255,255,255,.75)',13);
 for(let i=0;i<4;i++){c.beginPath();c.moveTo(48,-70-i*62);c.lineTo(76,-70-i*62);P(0,'rgba(70,110,110,.45)',6)}
 if(o.lid!=null){at(0,-350-o.lid,1,0,()=>{rr(-132,-26,264,38,14);P('#24504E');rr(-46,-60,92,38,12);P('#24504E')})}c.restore()}
function base(x,on){c.save();c.translate(x,1240);ci(0,4,170,'rgba(74,31,34,.16)',16);c.beginPath();c.moveTo(-100,-150);c.lineTo(100,-150);c.lineTo(142,0);c.lineTo(-142,0);c.closePath();c.lineJoin='round';P('#2F7F79','#2F7F79',18);c.fillStyle='rgba(255,255,255,.13)';c.fillRect(-88,-142,30,134);ci(0,-66,40,CREAM);ci(0,-66,27,on?'#46C06A':RED);c.restore()}
// copo: origem na base, borda em y=-600
function gp(){c.beginPath();c.moveTo(-158,-590);c.lineTo(158,-590);c.lineTo(108,-52);c.quadraticCurveTo(0,-30,-108,-52);c.closePath()}
function glass(x,y,s,o){at(x,y,s,o.r||0,()=>{ci(0,2,150,'rgba(74,31,34,.18)',18);
 if(o.straw){const d=(1-o.straw)*-700;c.save();c.translate(24,d);c.rotate(.17);rr(-17,-960,34,640,17);P('#fff');c.save();c.clip();for(let i=0;i<14;i++){c.beginPath();c.moveTo(-40,-950+i*56);c.lineTo(40,-990+i*56);P(0,RED,20)}c.restore();c.restore()}
 rr(-112,-26,224,28,14);P('#D3E9E8');c.fillStyle='#D3E9E8';c.fillRect(-30,-50,60,34);
 gp();P('rgba(255,255,255,.45)');c.save();c.clip();const y0=-lp(20,585,o.fill||0);
 if(o.fill>0){const g=c.createLinearGradient(-150,0,150,0);g.addColorStop(0,'#FBB3C3');g.addColorStop(.55,MIX);g.addColorStop(1,'#E97E98');c.fillStyle=g;c.fillRect(-170,y0,340,650);ci(0,y0,170,'#FDC3CF',14);for(let i=0;i<16;i++){const by=-60-rnd(i+4)*500;if(by>y0+20)ci(rnd(i)*240-120,by,4+rnd(i+8)*6,'rgba(210,50,85,.4)')}}
 if(o.sauce){for(let i=0;i<7;i++){const p=sg(o.sauce,i*.09,i*.09+.42),X=-138+i*46,len=(250+rnd(i+20)*230)*p;if(p<=0)continue;const k=(X/158);c.beginPath();c.moveTo(X,-600);c.quadraticCurveTo(X+16*(i%2?1:-1),-600+len*.5,X-k*len*.09,-600+len);c.lineCap='round';P(0,'rgba(196,24,58,.86)',24-6*rnd(i));ci(X-k*len*.09,-600+len,15,'rgba(196,24,58,.9)',19)}}
 c.restore();gp();c.lineJoin='round';P(0,'#A9CFCD',10);c.lineCap='round';c.beginPath();c.moveTo(-122,-540);c.lineTo(-90,-140);P(0,'rgba(255,255,255,.7)',15);
 const cr=o.cream||0,R=[[0,-600,172,52],[8,-655,142,50],[-5,-708,108,45],[4,-755,72,38],[8,-795,36,30]];
 R.forEach((q,i)=>{const p=back(sg(cr,i*.19,i*.19+.24));if(p<=0)return;ci(q[0],q[1]+9,q[2]*p,'#EBD3BC',q[3]*p);ci(q[0],q[1],q[2]*p,'#FFFAF0',q[3]*p);c.beginPath();c.ellipse(q[0],q[1]-4,q[2]*p*.8,q[3]*p*.55,-.1,.3,2.5);P(0,'#F3DFC9',7)});
 if(o.crumb)for(let i=0;i<70;i++){const p=sg(o.crumb,rnd(i)*.72,rnd(i)*.72+.28);if(p<=0)continue;const l=Math.floor(rnd(i+200)*4),q=R[l],a=rnd(i+300)*PI,ex=q[0]+Math.cos(a)*q[2]*.9,ey=q[1]+Math.sin(a)*q[3]*.72-8;at(lp(ex*.7,ex,p),lp(-1060,ey,p*p),1,rnd(i)*6,()=>{const z=6+rnd(i+7)*8;rr(-z,-z*.7,z*2,z*1.4,4);P(['#C98A45','#E3AD66','#A9692C'][i%3])})}
 if(o.berry){const p=o.berry,b=p<.6?(p/.6)**2:1-Math.sin((p-.6)/.4*PI)*.05;strawberry(4,lp(-1500,-868,b),1.05,.12+(1-p)*2)}
 })}
function fit(s,x,y,size,max,col,sc=1,al=1){c.save();c.globalAlpha=al;c.textAlign='center';c.font=`700 ${size}px Fr`;const w=c.measureText(s).width;c.translate(x,y);c.scale(sc*Math.min(1,max/w),sc*Math.min(1,max/w));c.fillStyle=col;c.fillText(s,0,0);c.restore()}
const CAP=[[[.1,'Oi, eu sou','o Claude!'],[2.46,'Hoje eu vou criar'],[3.33,'um milkshake','pra vender.']],[[.1,'A ideia:'],[.83,'morango','com paçoca.'],[2.79,'Azedinho, doce'],[3.97,'e bem brasileiro.']],[[.1,'No liquidificador:'],[1.44,'sorvete de creme,'],[2.73,'morango congelado'],[3.82,'e leite bem gelado.']],[[.1,'Agora é','só bater!']],[[.1,'Calda de morango','no copo,'],[1.61,'e o milkshake','bem cremoso'],[3.13,'por cima.']],[[.1,'Chantilly,'],[.97,'paçoca esfarelada'],[2.02,'e um morango','pra fechar.']],[[.1,''],[2.3,'Gelado, cremoso'],[3.58,'e feito pra vender.'],[5.31,'Peça o seu!']]];
function caption(k,u){const v=u-VO[k];let q=null;for(const p of CAP[k])if(v>=p[0]-.05)q=p;if(!q)return;const L=q.slice(1),p=back(sg(v,q[0]-.05,q[0]+.2)),last=k==6&&q[0]>5,sz=last?178:112;L.forEach((s,i)=>fit(s,540,(last?1600:1545)+(L.length>1?(i-.5)*118:0)+30,sz,930,last?'#FFD98A':CREAM,.7+.3*p,cl(p*2)))}
const cam=(cx,z)=>{c.translate(540,1330);c.scale(z,z);c.translate(-cx,-1235)};
function inJar(u,all){const it=[[1.74,'s',-42,-52],[2.0,'s',44,-60],[2.27,'s',0,-128],[3.0,'b',-52,-150],[3.2,'b',50,-165],[3.45,'b',0,-215]];return it.map(q=>({q,p:all?1:sg(u,q[0]-.05,q[0]+.45)}))}
function draw(T){let k=0;while(k<6&&T>=S[k+1])k++;const u=T-S[k],v=u-VO[k],m=MOUTH[Math.min(MOUTH.length-1,Math.round(T*30))]||0;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.save();
 const JX=770,JY=1085;
 if(k==0){const z=lp(1.0,1.1,io(sg(u,0,5)));cam(lp(520,500,sg(u,0,5)),z);room();const e=back(sg(u,.05,.6));claude(400,{t:T,y:(1-e)*600,m,lx:u>2.6?.6:0,happy:u>1.7&&u<2.5});counter();base(JX);c.save();c.translate(JX,JY);jar({t:T});c.restore();
  if(e>.9){const h=io(sg(u,.5,.8))*(1-io(sg(u,2.5,2.9)));const a=Math.sin(u*13)*45*h;arm(235,1040,lp(170,130,h)+a,lp(1185,770,h),lp(0,70,h));const h2=io(sg(u,2.7,3.1));arm(560,1050,lp(610,640,h2),lp(1185,1010,h2),30)}
  strawberry(938,1196,.56,-.2)}
 if(k==1){cam(520,1);room();claude(400+130*io(sg(u,0,.4)),{t:T,m,ly:-.9,lx:v<1.4?-.5:v<2.6?.6:0,tilt:Math.sin(u*2)*.03,happy:v>4});counter();
  const cx=530;arm(cx-165,1045,cx-lp(150,240,io(sg(v,.7,1))),lp(1180,850,io(sg(v,.7,1))),40);arm(cx+165,1045,cx+lp(150,240,io(sg(v,1.3,1.6))),lp(1180,850,io(sg(v,1.3,1.6))),40);
  const a=back(sg(v,.8,1.15)),b=back(sg(v,1.42,1.77)),p=back(sg(v,1.28,1.5)),j=io(sg(v,3.9,4.25)),f=Math.sin(u*3)*10;
  strawberry(lp(290,430,j),440+f,2*a,-.15);pacoca(lp(770,630,j),430-f,2*b,.12);if(p>0&&j<1)fit('+',530,480,190,300,RED,p*(1-j));
  if(j>.5)for(let i=0;i<10;i++){if(i==2)continue;const r=lp(250,360,out(sg(v,4,4.5))),an=i*PI/5+.3;c.beginPath();c.moveTo(530+Math.cos(an)*r*1.1,435+Math.sin(an)*r*.72);c.lineTo(530+Math.cos(an)*(r+45)*1.1,435+Math.sin(an)*(r+45)*.72);c.lineCap='round';P(0,ORG,14)}}
 if(k==2||k==3){const on=k==3&&u>1.45&&u<3.35,bl=k==3?sg(u,1.45,3.0):0,sh=on?1:0;const jx=Math.sin(T*97)*7*sh;c.translate(Math.sin(T*83)*5*sh,Math.cos(T*71)*5*sh);
  cam(k==2?lp(560,590,io(sg(u,0,5))):lp(590,570,sg(u,0,1)),k==2?lp(1.02,1.12,io(sg(u,0,5))):1.12+.04*sh);room();
  const milk=k==3?1:sg(v,3.95,5),toss=k==2?inJar(v).reduce((a,o)=>Math.max(a,o.p>0&&o.p<1?Math.sin(o.p*PI):0),0):0;
  claude(330+Math.sin(T*90)*4*sh,{t:T,m,lx:.9,ly:k==2?-.2-toss*.4:.1,big:on?1.25:1,happy:k==3&&u>3.35,tilt:toss*.05});counter();base(JX+jx*.4,on);
  c.save();c.translate(JX+jx,JY);const its=inJar(v,k==3);const lid=k==3?lp(260,0,out(sg(u,.1,.5))):null;
  jar({t:T,level:lp(milk*.62,.86,bl),wave:sh,swirl:sh*.9,col:mix('#FFF9EC',MIX,bl),lid,items:()=>{its.forEach(({q,p},i)=>{if(p<1)return;c.globalAlpha=1-cl(bl*2.2);const X=q[2]+Math.sin(T*22+i*2)*50*sh,Y=q[3]+Math.cos(T*19+i)*60*sh;q[1]=='s'?scoop(X,Y,1):strawberry(X,Y,.62,i+T*9*sh);c.globalAlpha=1});if(milk>0&&milk<1){c.fillStyle='#fff';c.fillRect(-13,-400,26,420-milk*170)}}});c.restore();
  its.forEach(({q,p},i)=>{if(p<=0||p>=1)return;const X=lp(500,JX+q[2]*.6,p),Y=lp(930,JY+q[3],p)-Math.sin(p*PI)*(330);q[1]=='s'?scoop(X,Y,1):strawberry(X,Y,.62,p*6)});
  if(k==2){const e=out(sg(v,3.45,3.85))*(1-io(sg(v,5.05,5.3)));if(milk>0&&milk<1){c.fillStyle='#fff';c.fillRect(JX-13,622,26,125)}if(e>0)carton(lp(1300,JX+120,e),lp(300,560,e),1.1,-1.95);
   arm(180,1045,150,1185,0);arm(490,1050,lp(510,600,toss),lp(1100,880,toss),50)}
  else{const pr=io(sg(u,1.1,1.42))*(1-io(sg(u,3.35,3.7)));arm(180,1045,150+Math.sin(T*90)*4*sh,1185,0);arm(490,1060,lp(560,JX-28,pr),lp(1185,1178,pr),70*pr)}
  if(on){c.restore();c.save();fit('VRRRRRR!',540+Math.sin(T*60)*10,330+Math.cos(T*75)*8,190,900,RED,back(sg(u,1.45,1.7)))}}
 if(k==4||k==5){cam(k==4?lp(560,575,sg(u,0,5)):570,k==4?lp(1.12,1.04,io(sg(u,0,5))):lp(1.0,.96,sg(u,0,4.3)));room();const GX=690;
  const fill=k==5?1:io(sg(v,1.75,4.0)),pour=k==4&&v>1.55&&v<4.05;
  claude(270,{t:T,m,lx:.9,ly:k==4?lp(.3,-.3,fill):-.7,happy:k==5&&v>2.95});counter();
  const o=k==4?{sauce:sg(v,.15,1.35),fill}:{sauce:1,fill:1,cream:sg(v,.05,.95),crumb:sg(v,1,2.1),berry:sg(v,2.1,2.65),straw:back(sg(v,2.75,3.1))};
  if(k==4&&pour){const top=640,bot=lp(1200,665,fill);c.lineCap='round';c.beginPath();c.moveTo(GX+22,lp(490,505,1));c.quadraticCurveTo(GX+2+Math.sin(T*14)*5,560,GX+Math.sin(T*11)*5,v<1.75?lp(505,1190,sg(v,1.55,1.75)):bot);P(0,MIX,46)}
  glass(GX,1240,1,o);arm(105,1050,95,1190,0);
  if(k==4){const e=out(sg(v,-.3,.1))*(1-io(sg(v,1.3,1.5)));if(e>0)at(GX-130+260*sg(v,.15,1.2),lp(-200,560,e),1.1,PI,()=>{rr(-52,40,104,230,26);P('#E2304A');c.beginPath();c.moveTo(-50,60);c.lineTo(-10,-20);c.lineTo(10,-20);c.lineTo(50,60);P(CREAM);strawberry(0,160,.7,PI)});
   const j=out(sg(v,1.25,1.6))*(1-io(sg(v,4.1,4.4)));if(j>0)at(lp(1500,GX+345,j),lp(200,390,j),1,-1.75,()=>jar({t:T,level:lp(1.08,.4,fill),col:MIX}));
   arm(435,1060,470,1185,0)}
  else{const e=out(sg(v,-.3,.05))*(1-io(sg(v,.95,1.15))),q=sg(v,.05,.95);if(e>0)at(GX+Math.sin(v*24)*lp(80,10,q),lp(-300,lp(620,430,q),e),1.1,0,()=>{c.beginPath();c.moveTo(-14,0);c.lineTo(-90,-200);c.quadraticCurveTo(0,-330,90,-200);c.lineTo(14,0);c.closePath();P('#fff');c.beginPath();c.moveTo(-14,0);c.lineTo(-34,-55);c.lineTo(34,-55);c.lineTo(14,0);P('#2F7F79')});
   const a=io(sg(v,.8,1.05))*(1-io(sg(v,2.05,2.35)));if(a>.02){const hx=lp(470,GX-10+Math.sin(v*22)*28,a),hy=lp(1185,195,a);arm(435,1060,hx,hy,lp(0,-130,a));if(a>.7)pacoca(hx+12,hy+30,.55,Math.sin(v*22)*.3)}else arm(435,1060,470,1185,0)}}
 if(k==6){const wp=io(sg(u,0,.45));const scene=(h)=>{c.save();cam(570,.96);room(h);const GX=lp(690,730,wp);claude(270,{t:T,m,lx:v>5.2?0:.35,ly:0,wink:v>5.75,happy:v>.6&&v<2.2,tilt:.02*Math.sin(T*5)});counter(h);
   glass(GX,1240,lp(1,.86,wp),{sauce:1,fill:1,cream:1,crumb:1,berry:1,straw:1,r:Math.sin(T*2.5)*.012});arm(105,1050,lp(95,85,wp),1190,0);const g=io(sg(u,.2,.7));arm(435,1060,lp(470,GX-105,g),lp(1185,1010,g),20);c.restore()};
  if(wp<1)scene(0);c.save();c.beginPath();c.arc(690,800,wp*1500,0,7);c.clip();scene(1);
  c.restore();const q=back(sg(v,.62,1));if(q>0){fit('Morançoca',540,265,220,960,'#FFF6E6',.6+.4*q,cl(q*2));}
  fit('milkshake de morango com paçoca',540,345,62,900,'#FFD98A',1,sg(v,1.15,1.45));
  if(q>0&&v<2.2)for(let i=0;i<46;i++){const p=v-.62,a=rnd(i)*7,s=400+rnd(i+60)*750,X=540+Math.cos(a)*s*p*.8,Y=520+Math.sin(a)*s*p*.7+900*p*p-300*p;at(X,Y,cl(1.6-p),a+p*8,()=>{rr(-13,-8,26,16,5);P(['#FFD98A','#F79BB0','#D9A05B','#fff'][i%4])})}}
 c.restore();caption(k,u)}
