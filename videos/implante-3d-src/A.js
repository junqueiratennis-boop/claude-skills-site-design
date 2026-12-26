import {THREE,cl,sg,io,lp,ez,PI,rnd,scene,M,mesh,grp,tooth,fullCrown,profile,ribbon,boneTexture,facePlane,implant,drill,handpiece,syringe,scalpel,suture,abutment,drops,c,txt,proj,label,view,compose,timeline,camPath,mat,pill,INK,COR,W,H,cam} from './lib.js';
const D=DATA.A,TL=timeline(D);window.TL=TL;const B=1.15,GT=2;
const st=k=>TL[k].start+TL[k].vo;
ribbon(profile(0,6.5,3,-22),-21,21,M.bone,scene);
const gp=profile(GT,8,3.6,-22);ribbon(gp,-21.05,-5.2,M.gum,scene);ribbon(gp,5.2,21.05,M.gum,scene);
{const lo=[[-8,-1.6],[-8,-22]];const g=mesh(new THREE.BoxGeometry(10.6,20.4,1.6),M.gum);g.position.set(0,-11.8,-7.2)}
// gengiva do meio (retalho)
function gumMid(x0,x1,p){const top=profile(GT,8,3.6,-1.7),inn=[[-6.4,-1.7],[-6.2,-1],[-5,-.02],[0,-.02]];const s=new THREE.Shape([...top,...inn].map(q=>new THREE.Vector2(q[0],q[1])));const g=new THREE.ExtrudeGeometry(s,{depth:x1-x0,bevelEnabled:false,curveSegments:8});const m=mesh(g,M.gum,p);m.rotation.y=PI/2;m.scale.x=-1;m.position.x=x0;return m}
// shape x = z -> gira: X=extrusão
const flap=grp();flap.position.set(0,-1.7,-7.2);const fi=grp(flap);fi.position.set(0,1.7,7.2);gumMid(-5.2,5.2,fi);
const lips=grp();gumMid(-5.2,-2.25,lips);gumMid(2.25,5.2,lips);
const face=facePlane(0,-21,-22,21,3,34);
const tl=tooth(scene),tr=tooth(scene),tc=tooth(scene);tl.position.x=-10.6;tr.position.x=10.6;
const wall=mesh(new THREE.CylinderGeometry(1,1,1,40,1,true,PI/2,PI),mat('#b98a5c',{roughness:.9}));wall.castShadow=false;const cap=mesh(new THREE.CircleGeometry(1,40),mat('#5b2a22',{roughness:1}));cap.rotation.x=-PI/2;cap.castShadow=false;
const im=implant(scene),ab=abutment(scene);const cov=mesh(new THREE.CylinderGeometry(1.55,1.75,.45,40),M.steel);
const crM=mat('#fbf5e6',{roughness:.2,clearcoat:.8,transparent:true});const crown=mesh(fullCrown,crM);
const dr=[.95,1.5,1.95].map(r=>drill(scene,r)),hp=handpiece(scene),sy=syringe(scene),sc=scalpel(scene),wa=drops(scene);
const su=[-3,0,3].map(x=>{const s=suture(scene,1.5);s.position.set(x,2,-1.4);s.rotation.y=PI/2;return s});
// chave
const drv=grp();{const a=mesh(new THREE.CylinderGeometry(.9,.9,6,6),M.steel,drv);a.position.y=2.6;const b=mesh(new THREE.CylinderGeometry(2.2,2.2,5,32),M.teal,drv);b.position.y=8;for(let i=0;i<12;i++){const q=mesh(new THREE.BoxGeometry(.4,4.6,.4),M.dark,drv);q.position.set(2.2*Math.cos(i*PI/6),8,2.2*Math.sin(i*PI/6))}}
const cells=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),mat('#f5e3b8',{roughness:.7}),240);scene.add(cells);cells.frustumCulled=false;
const brush=grp();{const h=mesh(new THREE.BoxGeometry(26,1.3,2),M.teal,brush);h.position.set(13,3.6,0);const n=mesh(new THREE.BoxGeometry(9,1,2.2),M.white,brush);n.position.set(0,3.4,0);for(let i=0;i<9;i++)for(let j=0;j<3;j++){const b=mesh(new THREE.CylinderGeometry(.33,.38,3,8),j==1?M.water:M.white,brush);b.position.set(-4+i,1.6,-.75+j*.75)}}
const V0={x:0,y:-3,z:0,d:104,az:.42,el:.2},cams=[[{...V0,az:.75,d:112},{...V0,az:.2,d:100}],[{...V0,y:-3,d:82,az:.12,el:.06},{...V0,y:-3,d:78,az:.0,el:.05}],[{...V0,az:.1,d:92,y:-2},{...V0,az:.4,d:92,y:-1}],[{...V0,y:-6,d:92,az:0,el:.04},{...V0,y:-6,d:90,az:0,el:.04}],[{...V0,y:0,az:.3,el:.36,d:90},{...V0,y:1,az:.12,el:.44,d:86}],[{...V0,y:-1,az:.3,el:.22,d:92},{...V0,y:-2,az:.12,el:.18,d:88}],[{...V0,y:-1,az:-.35,el:.2,d:90},{...V0,y:-3,az:.05,el:.14,d:78}],[{...V0,y:0,az:.35,el:.4,d:82},{...V0,y:0,az:.15,el:.42,d:80}],[{...V0,y:-5,az:.1,el:.06,d:62},{...V0,y:-6,az:-.12,el:.06,d:44}],[{...V0,y:0,az:.4,el:.24,d:84},{...V0,y:0,az:.15,el:.2,d:74}],[{...V0,y:1,az:-.3,el:.2,d:90},{...V0,y:-2,az:.35,el:.18,d:92}],[{...V0,y:0,az:.4,el:.22,d:96},{...V0,y:-2,az:-.35,el:.18,d:104}]];
const CP=camPath(TL,cams);
const titles=[[null,'Implante dentário','por dentro'],[null,'O dente por dentro'],[null,'O espaço que ficou'],[1,'Planejamento'],[2,'Anestesia e abertura'],[3,'Preparo do osso'],[4,'O implante entra'],[5,'Tampa e pontos'],[6,'Osseointegração'],[7,'O pilar'],[8,'A coroa'],[null,'Os cuidados']];
const q0=new THREE.Quaternion(),mx=new THREE.Matrix4();
window.draw=T=>{let k=TL.findIndex(s=>T<s.end);if(k<0)k=TL.length-1;const u=T-TL[k].start,v=u-TL[k].vo,L=TL[k].end-TL[k].start,at=(n,a,b)=>k>n?1:k<n?0:ez(v,a,b);
 const intro=k==0;
 // dente do meio
 const gone=at(2,.7,1.7);tc.visible=!intro&&gone<1;tc.position.y=gone*26;tc.position.z=gone*3;
 const showImp=intro||k>=6||(k==2&&v>3.2);
 // furo
 let R=0,dep=0,dI=-1,dy=30;const P=[[1.0,2.3],[2.4,3.7],[3.8,5.4]];
 if(k==5)P.forEach(([a,b],i)=>{if(v>a-.45&&v<=b+.15){dI=i;dy=v<a?lp(26,1,ez(v,a-.45,a)):v<a+(b-a)*.6?lp(1,-11+.0,sg(v,a,a+(b-a)*.6)):lp(-11,26,ez(v,a+(b-a)*.6,b+.15))}if(v>=a){R=v<a+.05&&i?R:[.95,1.5,1.95][i];const nd=11*sg(v,a,a+(b-a)*.6);dep=i?11:nd}});
 if(k>5||intro){R=1.98;dep=11}
 const fo=intro?0:k<4?0:k==4?ez(v,3.3,4.2):k<7?1:k==7?1-ez(v,1.0,1.9):0;const open2=intro||k>=9;
 flap.visible=!open2;flap.rotation.x=-fo*1.95;lips.visible=open2;
 const os=intro||k>8?1:k<8?0:ez(v,1,6.6);const hr=k==6?ez(v,2.2,4.2):1,halo=(k>=6||intro);
 face.redraw([R,dep.toFixed(2),halo,hr.toFixed(2),os.toFixed(2)].join(),x=>{x.save();x.beginPath();x.rect(-21,-22,42,22);x.clip();boneTexture(x,[-21,-22,21,0]);x.fillStyle='#f3e2ba';x.fillRect(-21,-1.1,42,1.1);x.strokeStyle='#f2c230';x.lineWidth=1.5;x.beginPath();x.moveTo(-21,-17.6);x.bezierCurveTo(-8,-18.6,8,-16.8,21,-17.4);x.strokeStyle='#8a4a34';x.lineWidth=2.5;x.stroke();x.strokeStyle='#f2c230';x.lineWidth=1.4;x.stroke();
  if(halo){const w=2.75;x.fillStyle=`rgba(190,84,70,${.7*hr*(1-os)})`;x.beginPath();x.roundRect(-w,-11.7,2*w,11.6,1.4);x.fill();x.fillStyle=`rgba(240,218,170,${.95*os})`;x.beginPath();x.roundRect(-w-.5,-12.1,2*w+1,12,1.6);x.fill()}
  x.restore();x.fillStyle='#d9667b';for(const s of[-1,1]){x.fillRect(s>0?5.2:-21,0,15.8,GT-.02)}
  if(dep>0&&R>0){x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(-R,.1);x.lineTo(R,.1);x.lineTo(R,-dep+R*.6);x.lineTo(0,-dep);x.lineTo(-R,-dep+R*.6);x.fill();x.globalCompositeOperation='source-over'}});
 wall.visible=cap.visible=dep>.05;if(dep>.05){wall.scale.set(R,dep,R);wall.position.y=-dep/2;cap.scale.set(R,R,1);cap.position.y=.03;cap.visible=k==5}
 // implante
 im.visible=showImp;let iy=0,rot=0;if(k==2){const e=ez(v,3.2,4.2);iy=lp(34,15,e);rot=T*1.2}if(k==6){const s=ez(v,1.7,4.2);iy=v<1.2?lp(34,12.5,ez(v,0,1.1)):lp(12.5,0,s);rot=-(12.5-iy)/.95*2*PI*.35}im.position.set(0,iy,k==2?2:0);im.rotation.y=rot;
 drv.visible=k==6;drv.position.y=iy+lp(0,24,ez(v,4.25,4.8));drv.rotation.y=rot;
 cov.visible=k==7||k==8;cov.position.y=k==7?lp(20,.15,ez(v,.1,.95)):.15;
 su.forEach((s,i)=>{const e=k==7?ez(v,2+i*.35,2.35+i*.35):k==8?1:0;s.visible=e>0;s.scale.setScalar(Math.max(.01,e))});
 ab.visible=intro||k>=9;ab.position.y=k==9?lp(26,0,ez(v,.6,2.2)):0;ab.rotation.y=k==9?(1-ez(v,.6,2.5))*9:0;
 let cy=k==10?lp(24,0,ez(v,1.2,3.7)):0;if(intro)cy=lp(17,0,ez(v,2.6,4.8));crown.visible=intro||k>=10;crown.position.y=cy+.75;crM.opacity=k==10?lp(.55,1,ez(v,3.7,4.6)):intro?lp(.6,1,ez(v,4,5)):1;
 // seringa / bisturi
 sy.visible=k==4&&v<2.3;if(sy.visible){const e=ez(v,.1,.9)*(1-ez(v,1.8,2.3));sy.position.set(lp(20,1.2,e),lp(30,1.2,e),lp(20,-1,e));sy.rotation.set(.35,0,-.5);sy.push(ez(v,.9,1.8))}
 sc.visible=k==4&&v>2.2&&v<3.6;if(sc.visible){const e=ez(v,2.2,2.6)*(1-ez(v,3.25,3.6));sc.position.set(lp(-4.8,4.8,ez(v,2.6,3.2)),lp(24,1.4,e),lp(6,-.2,e));sc.rotation.set(.35,0,.35)}
 dr.forEach((d,i)=>{d.visible=i==dI;d.position.y=dy+11*0;d.rotation.y=-T*38});dr.forEach(d=>d.position.y=dy+11);hp.visible=dI>=0;hp.position.y=dy+11+4.4;
 wa.run(T,k==5&&dI>=0&&dy<2,[4.5,dy+17,1.5],[1.5,0,1.6],.6);
 cells.visible=k==8;if(k==8){for(let i=0;i<240;i++){const s=i%2?1:-1,y=-.5-rnd(i)*11,r=2.0+rnd(i+300)*.95-(-y/11)*.35,a=ez(v,1+rnd(i+77)*4,2+rnd(i+77)*4)*(.2+rnd(i+9)*.24);mx.compose(new THREE.Vector3(s*r,y,.05+rnd(i+600)*.5),q0,new THREE.Vector3(a,a,a));cells.setMatrixAt(i,mx)}cells.instanceMatrix.needsUpdate=true}
 brush.visible=k==11&&v>.5&&v<4;brush.position.set(Math.sin(T*9)*3+lp(40,0,ez(v,.5,1))+lp(0,40,ez(v,3.4,4)),5+0,6);brush.rotation.x=PI/2;
 view(CP(T));
 compose(TL,D,T,titles,(k,u,v)=>{
  if(k==1){const f=1-ez(v,7.4,7.8);label('esmalte',[-4.1,4.6,.1],190,640,ez(v,2,2.3)*f,'#6b7d86');label('dentina',[2.8,4.4,.1],880,640,ez(v,2.8,3.1)*f,'#a86a14');label('polpa e nervo',[0,2.2,.1],540,520,ez(v,3.3,3.6)*f,COR);label('raiz',[2.5,-8,.1],850,1330,ez(v,5.8,6.1)*f,'#a86a14');label('osso',[-5.3,-8,.1],200,1330,ez(v,6.6,6.9)*f,INK)}
  if(k==2)label('implante de titânio',[1.5,iy-5,2],700,1430,ez(v,4.5,4.9),'#4a5a70');
  if(k==3){const e=ez(v,1.2,2.6)-ez(v,6.4,7)*0,y0=430,y1=lp(430,1575,e);if(e>0){c.save();c.beginPath();c.rect(0,y0,W,y1-y0);c.clip();c.globalCompositeOperation='saturation';c.fillStyle='#555';c.fillRect(0,y0,W,y1-y0);c.globalCompositeOperation='multiply';c.fillStyle='#5b8fb0';c.fillRect(0,y0,W,y1-y0);c.restore();if(e<1){c.fillStyle='#7ff0ff';c.fillRect(0,y1-4,W,8)}}
   const ar=(a,b,s,al,ox,oy)=>{if(al<=0)return;c.save();c.globalAlpha=al;c.strokeStyle='#ffe27a';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();const an=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const[p,r]of[[a,an],[b,an+PI]])for(const s of[-.6,.6]){c.beginPath();c.moveTo(...p);c.lineTo(p[0]+26*Math.cos(r+s),p[1]+26*Math.sin(r+s));c.stroke()}pill((a[0]+b[0])/2+ox-95,(a[1]+b[1])/2+oy-36,190,72,INK);txt(s,(a[0]+b[0])/2+ox,(a[1]+b[1])/2+oy+15,44,{col:'#ffe27a'});c.restore()};
   ar(proj(0,-.2,.1),proj(0,-16.2,.1),'altura',ez(v,3.7,4),0,0);ar(proj(-5.6,-3,.1),proj(5.6,-3,.1),'largura',ez(v,4.3,4.6),0,-62);label('nervo',[7,-17.2,.1],820,1420,ez(v,6.3,6.6),'#a37a00')}
  if(k==5&&dI>=0){pill(60,500,330,84,COR);txt(['broca fina','broca média','broca final'][dI],225,558,50,{col:'#fff'})}
  if(k==8){label('osso novo',[2.9,-5,.4],860,760,ez(v,5.2,5.6),'#a86a14');const e=ez(v,2.8,6);if(v>2.8){pill(200,425,680,150,'#fff',36);pill(240,455,600,26,'rgba(18,52,59,.2)');pill(240,455,Math.max(26,600*e),26,COR);txt('em geral, 3 a 6 meses',540,545,52,{})}}
  if(k==11){const f=ez(v,4.2,4.6);[['escova',.9],['fio dental',1.7],['revisão no dentista',2.4]].forEach(([s,t],i)=>{const a=ez(v,t,t+.25)*(1-f);if(a>0){c.save();c.globalAlpha=a;const y=430+i*96;pill(270,y-54,540,80,'#fff',26);c.strokeStyle='#1d8a86';c.lineWidth=11;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(300,y-14);c.lineTo(318,y+4);c.lineTo(348,y-34);c.stroke();txt(s,375,y+3,48,{align:'left',max:410});c.restore()}});label('gengiva',[4.2,2,.2],850,520,ez(v,6.2,6.6),COR)}
 })};
