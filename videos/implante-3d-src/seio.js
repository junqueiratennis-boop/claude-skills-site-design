import {THREE,cl,sg,io,lp,ez,PI,rnd,scene,M,mesh,grp,surf,tooth,ribbon,boneTexture,facePlane,implant,drill,handpiece,syringe,scalpel,suture,drops,c,txt,proj,label,view,compose,timeline,camPath,mat,pill,INK,COR,W,H} from './lib.js';
const D=DATA.B,TL=timeline(D);window.TL=TL;const Y1=37,CY=20,CA=17,CB=15.5;
const out=t=>{const a=Math.cos(t),b=Math.sin(t),e=2/2.35;return[CA*Math.sign(a)*Math.abs(a)**e,CB*Math.sign(b)*Math.abs(b)**e]};
const cv3=(p)=>new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q)));
const gprof=cv3([[0,-1.8,0],[-4.5,-1.7,0],[-7.6,.6,0],[-8.4,4.5,0],[-10.5,8,0],[-15,10,0],[-15.5,14,0],[-15.5,24,0],[-15.5,Y1,0]]).getPoints(40).map(p=>[p.x,p.y]);
ribbon(gprof,-22,22,M.gum,scene);const top=mesh(new THREE.BoxGeometry(44,.4,15.5),M.bone);top.position.set(0,Y1,-7.75);
const face=facePlane(0,-22,-2,22,Y1,30);
const bowl=mesh(surf((u,v)=>{const[a,b]=out(u*2*PI),f=v*PI/2;return[a*Math.cos(f),CY+b*Math.cos(f),-12*Math.sin(f)]},80,24),M.mem);bowl.castShadow=false;
const can=mesh(new THREE.CylinderGeometry(2.6,2.6,8,30,1,true,0,2*PI),M.mem);can.rotation.z=PI/2;can.position.set(19,27,-.0);can.scale.z=1;can.geometry=new THREE.CylinderGeometry(2.6,2.6,8,30,1,true,PI/2,PI);can.castShadow=false;
const wall=mesh(new THREE.CylinderGeometry(1.95,1.95,7.6,36,1,true,PI/2,PI),mat('#b98a5c',{roughness:.9}));wall.position.y=2;wall.castShadow=false;
const teeth=[-10.6,10.6].map(x=>{const t=tooth(scene,7.4);t.rotation.z=PI;t.position.set(x,-.7,0);return t});
const L=9,ig=grp(),im=implant(ig,L);im.position.y=L/2;ig.scale.setScalar(.92);
const glow=new THREE.PointLight('#ffe6d6',260,60);glow.position.set(0,24,6);scene.add(glow);
// frente
const F=grp();const rect=(a,b,x,y)=>new THREE.Shape([[a,b],[x,b],[x,y],[a,y]].map(q=>new THREE.Vector2(...q)));
const wx0=-4.5,wx1=9,wy0=8.6,wy1=18.6;const rrp=(C,e)=>{const a=wx0+e,b=wy0+e,w=wx1-e,h=wy1-e,r=2.6;C.moveTo(a+r,b);C.lineTo(w-r,b);C.quadraticCurveTo(w,b,w,b+r);C.lineTo(w,h-r);C.quadraticCurveTo(w,h,w-r,h);C.lineTo(a+r,h);C.quadraticCurveTo(a,h,a,h-r);C.lineTo(a,b+r);C.quadraticCurveTo(a,b,a+r,b);return C};
const ex=(s,d,m,p,z,bv=0)=>{const g=mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bv,bevelSize:bv,bevelThickness:bv,bevelOffset:-bv,bevelSegments:3,curveSegments:10}),m,p);g.position.z=z;return g};
{const s=rect(-22,0,22,Y1);s.holes.push(rrp(new THREE.Path(),0));ex(s,2,M.bone,F,.06)}
const lid=ex(rrp(new THREE.Shape(),.03),1.94,M.bone,F,.12);
const fl=[[-8.2,1.2],[8.2,1.2],[11.5,21],[-11.5,21]];
{const s=rect(-22,-1.8,22,23);s.holes.push(new THREE.Path(fl.map(q=>new THREE.Vector2(...q))));ex(s,1,M.gum,F,2.05);const b=ex(rect(-22,-1.8,22,0),2.1,M.gum,F,0);}
const skin=ex(rect(-22,-1.8,22,23),1.12,M.gum,F,2.05);const fv=grp(F);fv.position.set(0,21,2.05);const fp=ex(new THREE.Shape(fl.map(q=>new THREE.Vector2(q[0]*.99,q[1]-21))),1,M.gum,fv,0,.12);
{const h=mesh(new THREE.CylinderGeometry(1.4,1.4,.2,24),M.dark,F);h.rotation.x=PI/2;h.position.set(-15.5,28,2.1);for(let i=0;i<4;i++){const cu=cv3([[-15.5,28,1.5],[-15.5+(i-1.5)*.8,27,3.1],[-15.5+(i-1.5)*2,24.8,3.6],[-15.5+(i-1.5)*2.6,22.5,3.3]]);mesh(new THREE.TubeGeometry(cu,16,.38,8),M.nerve,F)}}
const hd=mesh(new THREE.CircleGeometry(1.9,32),mat('#5b1622',{roughness:.8}),F);hd.rotation.x=PI/2;hd.position.set(0,-1.84,0);const pg=mesh(new THREE.SphereGeometry(2.1,32,12),M.gum,F);pg.position.set(0,-1.7,0);
const dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.33,8,8),mat('#7a3b2a'),90);dots.frustumCulled=false;F.add(dots);
const per=rrp(new THREE.Path(),0).getSpacedPoints(89);const mx=new THREE.Matrix4();per.forEach((p,i)=>{mx.makeTranslation(p.x,p.y,2.05);dots.setMatrixAt(i,mx)});
const sus=[-6,-2,2,6].map(x=>{const s=suture(F,1.3);s.rotation.set(PI/2,0,0);s.rotation.order='XYZ';const g=grp(F);g.add(s);s.rotation.set(0,PI/2,0);g.rotation.x=PI/2;g.position.set(x,1.2,3.05);return g});
const sy=syringe(scene),sc=scalpel(scene);const bur=grp();mesh(new THREE.SphereGeometry(1.1,20,16),M.steel,bur);{const a=mesh(new THREE.CylinderGeometry(.5,.5,9,16),M.steel,bur);a.position.y=5;const h=mesh(new THREE.CapsuleGeometry(1.9,22,8,24),M.white,bur);h.position.y=21;const r=mesh(new THREE.CylinderGeometry(2,1.4,3,24),M.teal,bur);r.position.y=9.5}
const fo=grp(),arms=[-1,1].map(s=>{const g=grp(fo);mesh(new THREE.TubeGeometry(cv3([[s*.0,0,0],[s*1.7,4,0],[s*1.5,14,0],[s*.7,30,0],[0,44,0]]),40,.62,10),M.steel,g);const j=mesh(new THREE.SphereGeometry(.75,12,12),M.steel,g);return g});
const can2=grp();{const a=mesh(new THREE.CylinderGeometry(.8,.8,26,20),M.steel,can2);a.position.y=13;const b=mesh(new THREE.CylinderGeometry(2.4,2.4,14,32),M.teal,can2);b.position.y=32}
const probe=grp();{const a=mesh(new THREE.CylinderGeometry(.5,.35,24,16),M.steel,probe);a.position.y=-12;const b=mesh(new THREE.CylinderGeometry(1.4,1.4,20,20),M.steel,probe);b.position.y=-32}
const wa=drops(scene,90);
const scope=grp();{const a=mesh(new THREE.CylinderGeometry(1.15,1.15,44,28),M.dark,scope);a.position.y=22;const b=mesh(new THREE.CylinderGeometry(.85,.85,.1,24),new THREE.MeshBasicMaterial({color:'#fffbe0'}),scope);b.position.y=-.05;const co=mesh(new THREE.ConeGeometry(6,15,32,1,true),new THREE.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),scope);co.position.y=-7.5;co.castShadow=co.receiveShadow=false}
const claw=grp();[-1,1].forEach(s=>mesh(new THREE.TubeGeometry(cv3([[0,0,0],[s*2.4,-1.4,0],[s*2.5,-4,0],[s*1.7,-5,0]]),16,.3,8),M.steel,claw));let wire=mesh(new THREE.BufferGeometry(),M.steel);
const V0={x:0,y:12,z:0,d:106,az:.2,el:.1},K=o=>({...V0,...o,d:(o.d||106)*1.24,y:(o.y??12)+1});
const cams=[[K({az:.45,d:116}),K({az:.1,d:104})],[K({az:-.25}),K({az:.05,d:96,y:11})],[K({d:94,y:9,az:.1}),K({d:102,y:11,az:-.15})],[K({az:-.1,y:7,d:108}),K({az:.12,y:8,d:104})],[K({az:0,el:.03,d:104}),K({az:0,el:.03,d:102})],[K({az:-.45,d:112}),K({az:-.15,d:102})],[K({az:.35,d:98}),K({az:.12,d:94})],[K({az:-.25,d:88,el:.16}),K({az:-.12,d:98,el:.12})],[K({az:.25,d:80,y:12,el:.14}),K({az:.05,d:74,y:13,el:.14})],[K({az:-.25,d:96,el:-.12,y:9}),K({az:.1,d:96,el:-.2,y:9})],[K({az:-.2,d:112,y:14,x:4}),K({az:-.05,d:106,y:14,x:4})],[K({az:.3,d:110}),K({az:.1,d:112})],[K({az:.4,d:112}),K({az:-.3,d:108})]];
const CP=camPath(TL,cams);
const titles=[[null,'Implante caiu no','seio maxilar?'],[null,'O que é o seio maxilar'],[null,'Como ele cai'],[null,'Não pescar às cegas'],[1,'Localizar'],[2,'Anestesia e acesso'],[3,'Janela no osso'],[4,'Retirada'],[5,'Lavagem e inspeção'],[6,'Fechamento'],[null,'Outra via: pelo nariz'],[null,'Depois da cirurgia'],[null,'Procure um especialista']];
const P1=[3,8.4,-4,PI/2+.16],P2=[6.6,10.2,-4,PI/2+.42];const pose=(a,b,k)=>a.map((q,i)=>lp(q,b[i],k));
window.draw=T=>{let k=TL.findIndex(s=>T<s.end);if(k<0)k=TL.length-1;const u=T-TL[k].start,v=u-TL[k].vo;
 const hole=k==0||k>=2;const fr=k==5?ez(v,-.3,.75):(k>=6&&k<=9)||k==11?1:k==12?1-ez(v,-.3,.7):0;
 face.redraw([hole].join(),x=>{boneTexture(x,[-22,0,22,Y1],400);x.fillStyle='#f3e2ba';x.fillRect(-22,0,44,.8);x.fillStyle='#cf5068';x.fillRect(-22,-1.8,44,1.8);
  const pa=()=>{x.beginPath();for(let i=0;i<=90;i++){const q=out(i/90*2*PI);x.lineTo(q[0],CY+q[1])}x.closePath()};const ca=()=>{x.beginPath();x.rect(14,24.4,9,5.2)};
  x.strokeStyle='#f3e2ba';x.lineWidth=2.6;pa();x.stroke();x.strokeStyle='#d9586e';x.lineWidth=1.3;pa();x.stroke();ca();x.stroke();x.globalCompositeOperation='destination-out';pa();x.fill();ca();x.fill();if(hole)x.fillRect(-1.95,-2,3.9,8);x.globalCompositeOperation='source-over'});
 wall.visible=hole;F.visible=fr>0;F.position.z=(1-fr)*70;F.position.x=(1-fr)*-10;teeth.forEach(t=>t.front.visible=fr>.95);
 glow.intensity=fr?420:240;glow.position.z=fr?-3:8;
 // implante
 let p=P2;ig.visible=k!=1&&k!=8&&k!=9&&k!=11&&!(k==12&&v<.5);if(k==12)p=P1;
 if(k==0)p=P1;if(k==2){const seat=[0,4.2,0,PI];const w=ez(v,.5,.9)*(1-ez(v,2.6,2.9));p=[...seat];p[3]+=Math.sin(v*17)*.09*w;p[0]+=Math.sin(v*17)*.25*w;const a=ez(v,2.75,3.3);p=pose(p,[.8,15.5,-3,PI-.5],a);const q=sg(v,3.3,3.9);if(q>0){p=pose([.8,15.5,-3,PI-.5],P1,q);p[1]=lp(15.5,P1[1],q*q)+Math.abs(Math.sin(sg(v,3.9,4.3)*PI))*.9}}
 if(k==3){p=pose(P1,P2,ez(v,4.2,4.8))}
 if(k==7){const a=ez(v,2.9,4.0),b=ez(v,3.9,4.7);p=pose(P2,[5,13.5,16,PI/2],a);p=pose(p,[3,4,30,PI/2-.4],b)}
 if(k==10){p=pose(P2,[10.5,20.5,-1.5,PI*.72],ez(v,3.2,5.6))}
 ig.position.set(p[0],p[1],p[2]);ig.rotation.set(0,0,p[3]);
 probe.visible=k==3;if(k==3){const e=ez(v,1.2,2.0),j=ez(v,4.0,4.7),bk=ez(v,5.2,5.7);probe.position.set(lp(0,1.2,j),lp(lp(-14,4.6+Math.sin(v*8)*.5,e),7.8,j)-bk*30,lp(3,-.2,e));probe.rotation.z=-.12*j}
 // retalho
 const lift=k<5?0:k==5?ez(v,2.8,4.2):k<9?1:k==9?1-ez(v,2.3,3.4):0;fv.rotation.x=-lift*2.72;fv.position.z=2.05+lift*1.1;
 skin.visible=k==5&&v<2.7;fv.visible=!skin.visible;sy.visible=k==5&&v>.6&&v<2.1;if(sy.visible){const e=ez(v,.6,1.1)*(1-ez(v,1.75,2.1));sy.position.set(lp(18,2,e),lp(4,9,e),lp(40,2.6,e));sy.rotation.set(1.15,0,-.45);sy.push(ez(v,1.1,1.75))}
 sc.visible=k==5&&v>1.95&&v<3;if(sc.visible){const e=ez(v,1.95,2.2)*(1-ez(v,2.75,3));sc.position.set(lp(-8,8,ez(v,2.2,2.75)),lp(-6,1.2,e),lp(30,2.9,e));sc.rotation.set(1.5,0,-.5)}
 // janela
 const tr=k<6?0:k==6?sg(v,1.1,2.6):1;dots.count=Math.floor(tr*90);dots.visible=k==6&&v<3.1;if(k!=6)dots.count=0;
 bur.visible=k==6&&v>.5&&v<3;if(bur.visible){const e=ez(v,.5,1.1)*(1-ez(v,2.6,3)),q=per[Math.min(89,Math.floor(tr*89))];bur.position.set(lp(20,q.x,e),lp(0,q.y,e),lp(40,2.4,e));bur.rotation.set(1.05,T*0,-.6)}
 const op=k<6?0:k==6?ez(v,2.7,3.5):k<9?1:k==9?1-ez(v,.9,2.0):0;lid.position.set(op*4,-op*30,.12+Math.sin(cl(op*1.6)*PI/2)*16);lid.rotation.x=op*.5;lid.visible=op<1;
 fo.visible=k==7&&v>1;if(fo.visible){const e=ez(v,1.2,2.8),o=1-ez(v,2.7,3.0);arms.forEach((a,i)=>a.position.x=(i?1:-1)*(1.75+o*1.6));const s=v<2.9?[lp(12,P2[0],e),lp(4,P2[1],e),lp(50,P2[2]+.4,e)]:p;fo.position.set(s[0],s[1],s[2]);fo.rotation.order='XZY';fo.rotation.set(1.3,PI/2,-.35)}
 can2.visible=k==8;if(k==8){const e=ez(v,.2,1.1)*(1-ez(v,2.5,3));can2.position.set(lp(16,6,e),lp(4,14,e),lp(50,3.5,e));can2.rotation.set(1.2,0,-.5)}
 wa.run(T,k==8&&v>1&&v<2.7,[5.6,14,2],[-1,8,-9],3.2);
 hd.visible=F.visible;const cg=k==9?ez(v,2.6,3.7):k>=11?1:0;pg.visible=cg>0;pg.scale.set(cg||.01,.22,cg||.01);
 sus.forEach((s,i)=>{const e=k==9?ez(v,3.9+i*.25,4.2+i*.25):k>=11?1:0;s.visible=e>0;s.scale.setScalar(e||.01)});
 // endoscópio
 scope.visible=claw.visible=wire.visible=k==10;if(k==10){const e=ez(v,.6,2.3),dx=-Math.cos(.18),dy=-Math.sin(.18);const s=lp(28,0,e),t=[14.5-dx*s,26.3-dy*s,.2];scope.position.set(...t);scope.rotation.z=-PI/2+.18;const g=ez(v,2.4,3.2),h=[p[0]+1.4,p[1]+4.4,p[2]];const q=[lp(t[0],h[0],g),lp(t[1],h[1],g),lp(t[2],h[2],g)];claw.visible=wire.visible=g>0;claw.position.set(...q);claw.rotation.z=-.35;wire.geometry.dispose();wire.geometry=new THREE.TubeGeometry(cv3([[t[0]+.01,t[1],t[2]],[lp(t[0],q[0],.6),lp(t[1],q[1],.3),lp(t[2],q[2],.5)],q]),16,.32,8)}
 view(CP(T));
 compose(TL,D,T,titles,(k,u,v)=>{
  if(k==0)label('implante',[P1[0],P1[1]+1.5,P1[2]],800,620,ez(v,.6,1),COR);
  if(k==1){label('seio maxilar (ar)',[0,22,-8],540,560,ez(v,1.2,1.6),'#a83a50');label('osso fino',[0,2.2,.1],540,1400,ez(v,6.1,6.5),'#a86a14')}
  if(k==2)label('pouco osso',[2.6,2.4,.1],760,1400,ez(v,.4,.8)*(1-ez(v,2.3,2.6)),'#a86a14');
  if(k==3){const a=ez(v,1.1,1.4);c.save();c.globalAlpha=a;c.translate(880,560);c.beginPath();c.arc(0,0,92,0,7);c.fillStyle=COR;c.fill();c.strokeStyle='#fff';c.lineWidth=24;c.lineCap='round';c.beginPath();c.moveTo(-36,-36);c.lineTo(36,36);c.moveTo(36,-36);c.lineTo(-36,36);c.stroke();c.restore()}
  if(k==4){const e=ez(v,.7,2),y0=430,y1=lp(430,1575,e);if(e>0){c.save();c.beginPath();c.rect(0,y0,W,y1-y0);c.clip();c.globalCompositeOperation='saturation';c.fillStyle='#555';c.fillRect(0,y0,W,y1-y0);c.globalCompositeOperation='multiply';c.fillStyle='#5b8fb0';c.fillRect(0,y0,W,y1-y0);c.restore();if(e<1){c.fillStyle='#7ff0ff';c.fillRect(0,y1-4,W,8)}}
   const a=ez(v,2.1,2.5);if(a>0){const[X,Y]=proj(...P2);c.save();c.globalAlpha=a;c.strokeStyle='#ffe27a';c.lineWidth=10;const r=lp(260,135,a)+Math.sin(v*5)*5;c.beginPath();c.arc(X,Y,r,0,7);c.stroke();for(let i=0;i<4;i++){const an=i*PI/2;c.beginPath();c.moveTo(X+Math.cos(an)*(r-24),Y+Math.sin(an)*(r-24));c.lineTo(X+Math.cos(an)*(r+28),Y+Math.sin(an)*(r+28));c.stroke()}c.restore()}
   const b=ez(v,5.6,6);if(b>0){c.save();c.globalAlpha=b;pill(290,470,500,84,'#ffe27a');txt('exame recente',540,529,52);c.restore()}}
  if(k==6){label('raízes',[10.6,5,3],880,1420,ez(v,3.8,4.1),'#a86a14');label('nervo',[-15.5,25.5,3.6],190,520,ez(v,4.4,4.7),'#a37a00')}
  if(k==9)label('comunicação fechada',[0,-1.9,2],540,1440,ez(v,3.6,3.9)*(1-ez(v,5.3,5.6)),'#a83a50');
  if(k==10){label('caminho do nariz',[20,27,.2],800,500,ez(v,1.7,2.1)*(1-ez(v,5.8,6.2)),'#a83a50')}
  if(k==11){[['não assoar o nariz',1.45,0],['espirrar de boca aberta',2.75,1],['não fumar',4.3,0],['não usar canudo',4.95,0]].forEach(([s,t,ok],i)=>{const a=ez(v,t,t+.25);if(a>0){const y=560+i*190,dx=(1-a)*-60;c.save();c.globalAlpha=a;pill(110+dx,y-80,860,156,'#fff',40);c.beginPath();c.arc(205+dx,y-2,48,0,7);c.fillStyle=ok?'#1d8a86':COR;c.fill();c.strokeStyle='#fff';c.lineWidth=13;c.lineCap=c.lineJoin='round';c.beginPath();if(ok){c.moveTo(183+dx,y);c.lineTo(200+dx,y+17);c.lineTo(229+dx,y-20)}else{c.moveTo(187+dx,y-20);c.lineTo(223+dx,y+16);c.moveTo(223+dx,y-20);c.lineTo(187+dx,y+16)}c.stroke();txt(s,285+dx,y+20,66,{align:'left',max:650});c.restore()}})}
 })};
