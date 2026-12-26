import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export {THREE};
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),io=x=>x*x*(3-2*x),lp=(a,b,x)=>a+(b-a)*x,ez=(t,a,b)=>io(sg(t,a,b)),PI=Math.PI;
export const rnd=i=>{const s=Math.sin(i*127.1+3.3)*43758.5;return s-Math.floor(s)};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const W=1080,H=1920;
export const ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setSize(810,1440,false);
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.0;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,W/H,1,600);
scene.environment=new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
export const sun=new THREE.DirectionalLight('#fff3e2',2.1);sun.position.set(-28,46,60);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-40,right:40,top:50,bottom:-40,near:1,far:180});sun.shadow.bias=-.0008;sun.shadow.normalBias=.08;scene.add(sun);
const rim=new THREE.DirectionalLight('#bfe6ff',.7);rim.position.set(40,20,-20);scene.add(rim);
export const mat=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.5,side:THREE.DoubleSide,...o});
export const M={gum:mat('#cf5068',{roughness:.36,clearcoat:.5,clearcoatRoughness:.3}),bone:mat('#ecd9b0',{roughness:.75}),enamel:mat('#fbf5e6',{roughness:.2,clearcoat:.8,clearcoatRoughness:.15}),ti:mat('#a9b3c2',{metalness:1,roughness:.32}),gold:mat('#d9b06a',{metalness:1,roughness:.3}),steel:mat('#dfe5ea',{metalness:1,roughness:.18}),white:mat('#f4f6f7',{roughness:.35}),teal:mat('#1d8a86',{roughness:.4}),dark:mat('#24333c',{roughness:.6}),water:mat('#7fd0f5',{roughness:.05,transparent:true,opacity:.75}),thread:mat('#2b3f9e',{roughness:.5}),mem:mat('#d9586e',{roughness:.45,clearcoat:.25}),nerve:mat('#f2c230',{roughness:.5})};
export function mesh(g,m,p=scene){const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=true;p.add(x);return x}
export function surf(f,nu,nv){const P=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(...f(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
export const lathe=(p,n=48)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),n);
export const grp=(p=scene)=>{const g=new THREE.Group();p.add(g);return g};
// ---- dente
const crv=new THREE.CatmullRomCurve3([[3.55,.6],[3.9,1.8],[4.55,3.4],[4.8,4.9],[4.55,6.4],[3.9,7.3],[2.8,7.35],[1.4,6.7],[0,6.5]].map(q=>V(q[0],q[1],0)));
const crownP=(v,th)=>{const q=crv.getPoint(v),k=-Math.cos(4*th),top=sg(q.x,1,3.2)*sg(q.y,5.5,7);const r=q.x*(1+.05*k*sg(q.y,.5,4));return[r*Math.cos(th),q.y+.55*k*top,r*Math.sin(th)*.95]};
export const crownGeo=(a=0,b=2*PI)=>surf((u,v)=>crownP(v,lp(a,b,u)),b-a>4?72:36,40);
function smooth(c,p){c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1])}
const spl=p=>new THREE.CatmullRomCurve3(p.map(q=>V(q[0],q[1],0)),true,'catmullrom',.5).getPoints(120).map(q=>[q.x,q.y]);
export function toothTex(L=12){const S=44,c=document.createElement('canvas');c.width=12*S;c.height=(L+10)*S;const x=c.getContext('2d');x.scale(S,-S);x.translate(6,-9);
 const root=(e,l)=>spl([[-3.5+e,1.2],[-3.55+e,-1.5],[-3.3+e,-L*.55],[-2.7+e*.6,-l],[-2+e*.2,-l+.3],[-1.2-e*.4,-L*.5],[-.5,-3.1],[0,-2.7],[.5,-3.1],[1.2+e*.4,-L*.5],[2-e*.2,-l+.3],[2.7-e*.6,-l],[3.3-e,-L*.55],[3.55-e,-1.5],[3.5-e,1.2],[0,1.6]]);
 x.beginPath();smooth(x,root(-.28,L+.3));x.fillStyle='#c9556b';x.fill(); // ligamento
 x.beginPath();smooth(x,root(0,L));x.fillStyle='#e2bd78';x.fill();
 const out=[];for(let i=0;i<=60;i++){const q=crownP(i/60,0);out.push([q[0],q[1]])}const full=[...out,...out.slice().reverse().map(q=>[-q[0],q[1]])];
 x.beginPath();smooth(x,full);x.closePath();x.fillStyle='#fbf6ea';x.fill();x.strokeStyle='#d9d2bd';x.lineWidth=.08;x.stroke();
 x.beginPath();smooth(x,spl([[-3.45,1],[-3.6,3.4],[-3.2,5.2],[-1.8,5.6],[0,5.1],[1.8,5.6],[3.2,5.2],[3.6,3.4],[3.45,1],[2.6,-1],[0,-1.6],[-2.6,-1]]));x.fillStyle='#e9c989';x.fill();
 x.strokeStyle='rgba(160,105,40,.16)';x.lineWidth=.07;for(let i=-9;i<=9;i++){x.beginPath();x.moveTo(i*.18,3);x.lineTo(i*.36,5.1);x.stroke()}
 x.beginPath();smooth(x,spl([[-1.9,3.7],[-1,3.1],[0,3],[1,3.1],[1.9,3.7],[2,2],[2.1,-1],[2.25,-L*.55],[2.35,-L+.8],[2.1,-L+.8],[1.65,-L*.5],[1.1,-2],[0,-.2],[-1.1,-2],[-1.65,-L*.5],[-2.1,-L+.8],[-2.35,-L+.8],[-2.25,-L*.55],[-2.1,-1],[-2,2]]));x.fillStyle='#d6394f';x.fill();
 x.lineCap='round';for(const s of[-1,1]){x.strokeStyle='#ffd34d';x.lineWidth=.16;x.beginPath();x.moveTo(s*2.2,-L+1);x.quadraticCurveTo(s*1.7,-L*.4,s*1.3,2.6);x.stroke();x.strokeStyle='#5d7ce0';x.lineWidth=.12;x.beginPath();x.moveTo(s*2.3,-L+1);x.quadraticCurveTo(s*2.05,-L*.4,s*1.65,2.8);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const half=crownGeo(PI,2*PI),front=crownGeo(0,PI),full=crownGeo();
export function tooth(p,L=12,face=true){const g=grp(p);g.back=mesh(half,M.enamel,g);g.front=mesh(front,M.enamel,g);g.front.visible=false;
 g.face=mesh(new THREE.PlaneGeometry(12,L+10),new THREE.MeshPhysicalMaterial({map:toothTex(L),alphaTest:.5,roughness:.55}),g);g.face.position.set(0,9-(L+10)/2,.04);g.face.castShadow=false;return g}
export const fullCrown=full;
// ---- tecido
const YZ={bone:o=>{const r=[];for(let i=0;i<=10;i++){const a=i/10*PI/2;r.push([-o-3*Math.sin(a)*1-0+(0),-3+3*Math.cos(a)])}return r}};
export function profile(top,depth,rad,bottom){const r=[[0,top]];for(let i=0;i<=10;i++){const a=i/10*PI/2;r.push([-(depth-rad)-rad*Math.sin(a),top-rad+rad*Math.cos(a)])}r.push([-depth,bottom]);return r}
export function ribbon(prof,x0,x1,m,p){const g=grp(p);mesh(surf((u,v)=>{const f=v*(prof.length-1),i=Math.min(prof.length-2,Math.floor(f)),k=f-i;return[lp(x0,x1,u),lp(prof[i][1],prof[i+1][1],k),lp(prof[i][0],prof[i+1][0],k)]},2,(prof.length-1)*2),m,g);
 for(const x of[x0,x1]){const s=new THREE.Shape([...prof.map(q=>new THREE.Vector2(q[0],q[1])),new THREE.Vector2(0,prof[prof.length-1][1])]);const e=mesh(new THREE.ShapeGeometry(s),m,g);e.rotation.y=-PI/2;e.position.x=x;e.scale.x=1}return g}
export function boneTexture(x,box,seed=0){ // osso esponjoso
 const[x0,y0,x1,y1]=box;x.fillStyle='#e8c98f';x.fillRect(x0,y0,x1-x0,y1-y0);const n=Math.round((x1-x0)*(y1-y0)*1.5);
 for(let i=0;i<n;i++){const X=lp(x0,x1,rnd(i+seed)),Y=lp(y0,y1,rnd(i*1.7+99+seed)),r=.16+rnd(i+5)*.4;x.beginPath();x.ellipse(X,Y,r,r*(.55+rnd(i+77)*.5),rnd(i+11)*3,0,7);x.fillStyle=i%3?'rgba(178,104,70,.55)':'rgba(150,66,58,.5)';x.fill();x.beginPath();x.ellipse(X-.04,Y+.05,r*.7,r*.4,rnd(i+11)*3,0,7);x.fillStyle='rgba(120,48,44,.35)';x.fill()}}
export function facePlane(w,x0,y0,x1,y1,S,p=scene){const c=document.createElement('canvas');c.width=(x1-x0)*S;c.height=(y1-y0)*S;const x=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=mesh(new THREE.PlaneGeometry(x1-x0,y1-y0),new THREE.MeshPhysicalMaterial({map:t,alphaTest:.5,roughness:.7}),p);m.position.set((x0+x1)/2,(y0+y1)/2,0);m.castShadow=false;let last='';
 return{m,redraw(key,f){if(key===last)return;last=key;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(S,0,0,-S,-x0*S,y1*S);f(x);t.needsUpdate=true}}}
// ---- peças
export function implant(p,L=11){const g=grp(p),R=1.9;const core=y=>{const d=-y/L;return R*(1-.28*d*d)*(d>.93?Math.sqrt(Math.max(0,1-((d-.93)/.07)**2))*.999+.001:1)};
 mesh(surf((u,v)=>{const th=u*2*PI,y=-v*L,ph=((y/.95-u)%1+1)%1,tr=Math.abs(ph*2-1),amp=.42*sg(-y,.7,1.4)*sg(L+y,.3,1.2);const r=core(y)+amp*cl(tr*1.5-.25);return[r*Math.cos(th),y,r*Math.sin(th)]},64,260),M.ti,g);
 mesh(lathe([[0,-.6],[1.05,-.6],[1.1,0],[1.9,0]],48),M.ti,g);const h=mesh(new THREE.CylinderGeometry(1.03,1.03,.02,6),M.dark,g);h.position.y=-.5;return g}
export function drill(p,R,L=11){const g=grp(p);mesh(surf((u,v)=>{const th=u*2*PI,y=-L+v*L,k=Math.min(1,(y+L)/(R*1.1)+.02);const r=R*k*(.8+.2*Math.cos(2*(th-y*.75)));return[r*Math.cos(th),y,r*Math.sin(th)]},48,120),M.steel,g);const s=mesh(new THREE.CylinderGeometry(R*.62,R*.62,5,24),M.steel,g);s.position.y=2.4;for(let i=0;i<3;i++){const b=mesh(new THREE.CylinderGeometry(R*1.0,R*1.0,.14,32),M.dark,g);b.position.y=-6-i*2+0;b.visible=false}return g}
export function handpiece(p){const g=grp(p);const h=mesh(lathe([[0,0],[2.3,0],[2.7,.5],[2.7,5],[2.2,6],[0,6.2]]),M.steel,g);const n=mesh(new THREE.CapsuleGeometry(1.9,22,8,24),M.white,g);n.rotation.z=-1.15;n.position.set(11.5,8.2,-2);const b=mesh(new THREE.CylinderGeometry(1.98,1.98,1.4,32),M.teal,g);b.rotation.z=-1.15;b.position.set(7,6.2,-2);h.position.z=0;return g}
export function syringe(p){const g=grp(p);const gl=mat('#dff2f7',{transparent:true,opacity:.45,roughness:.05});const n=mesh(new THREE.CylinderGeometry(.13,.05,8,10),M.steel,g);n.position.y=4;const b=mesh(new THREE.CylinderGeometry(1.7,1.7,12,32),gl,g);b.position.y=14;b.castShadow=false;const l=mesh(new THREE.CylinderGeometry(1.45,1.45,1,32),mat('#8fd6ec',{transparent:true,opacity:.8}),g);const c=mesh(new THREE.CylinderGeometry(.5,1.7,1,32),M.teal,g);c.position.y=8;const s=mesh(new THREE.CylinderGeometry(.5,.5,12,16),M.steel,g),t=mesh(new THREE.CylinderGeometry(2,2,.6,32),M.teal,g);const f=mesh(new THREE.BoxGeometry(7,.6,2.4),M.teal,g);f.position.y=20.2;g.push=k=>{const h=lp(10,2,k);l.scale.y=h;l.position.y=8.5+h/2;s.position.y=8.5+h+6;t.position.y=8.5+h+12};g.push(0);return g}
export function scalpel(p){const g=grp(p);const s=new THREE.Shape([[0,0],[.5,3.6],[-1.1,5],[-1.1,3]].map(q=>new THREE.Vector2(...q)));mesh(new THREE.ExtrudeGeometry(s,{depth:.15,bevelEnabled:false}),M.steel,g);const h=mesh(new THREE.BoxGeometry(1.3,20,.8),M.steel,g);h.position.set(-.3,14.5,.07);return g}
export function suture(p,w=1.6){const g=grp(p);const t=mesh(new THREE.TorusGeometry(w,.13,8,24,PI),M.thread,g);t.scale.y=.45;const k=mesh(new THREE.SphereGeometry(.32,12,12),M.thread,g);k.position.y=w*.45;for(const s of[-1,1]){const e=mesh(new THREE.CylinderGeometry(.07,.07,1.2,6),M.thread,g);e.position.set(s*.35,w*.45+.5,0);e.rotation.z=-s*.6}return g}
export function abutment(p){const g=grp(p);mesh(lathe([[0,-.4],[1,-.4],[1.5,0],[2.05,1],[2.35,1.9],[2.1,2.1],[1.75,2.3],[1.4,5.4],[1.15,5.7],[.6,5.7],[.6,5.2],[0,5.2]],56),M.gold,g);return g}
export function drops(p,n=70){const g=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),M.water,n);g.frustumCulled=false;p.add(g);const m=new THREE.Matrix4(),q=new THREE.Quaternion();
 g.run=(t,on,A,B,sp=.5)=>{g.visible=on;if(on)for(let i=0;i<n;i++){const k=(t*1.7+rnd(i))%1,j=k*k;const f=a=>(rnd(i+a+Math.floor(t*1.7+rnd(i))*7)-.5);m.compose(V(lp(A[0],B[0],k)+f(1)*sp*(1+k*3),lp(A[1],B[1],lp(k,j,.4))+f(2)*sp*2,lp(A[2],B[2],k)+f(3)*sp*(1+k*2)),q,V(1,1.5,1).multiplyScalar(.14+rnd(i+40)*.2));g.setMatrixAt(i,m)}g.instanceMatrix.needsUpdate=true};return g}
// ---- 2D
export const cv=document.getElementById('c'),c=cv.getContext('2d');
export const INK='#12343b',COR='#d8475b';
export function txt(s,x,y,size,o={}){c.save();c.globalAlpha*=o.al??1;c.font=`${o.w||700} ${size}px Fr`;c.textAlign=o.align||'center';const w=c.measureText(s).width,k=Math.min(1,(o.max||960)/w)*(o.sc||1);c.translate(x,y);c.scale(k,k);c.fillStyle=o.col||INK;c.fillText(s,0,0);c.restore();return w*Math.min(1,(o.max||960)/w)}
export function pill(x,y,w,h,f,r=h/2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()}
export const proj=(x,y,z=0)=>{const v=V(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
export function label(s,p3,lx,ly,a,col=INK){if(a<=0)return;const[X,Y]=proj(...p3);c.save();c.globalAlpha=a;c.font='700 46px Fr';const w=c.measureText(s).width+48,ex=lp(X,lx,io(a)),ey=lp(Y,ly,io(a));c.strokeStyle='#fff';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.lineTo(ex,ey);c.stroke();c.strokeStyle=col;c.lineWidth=5;c.stroke();c.beginPath();c.arc(X,Y,11,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.stroke();const bx=cl(ex-w/2,28,W-28-w);pill(bx,ey-38,w,76,col);txt(s,bx+w/2,ey+16,46,{col:'#fff',max:w});c.restore()}
export function chunks(L){const tk=L.text.split(' '),o=[];let seg=[];const flush=()=>{const n=Math.ceil(seg.map(q=>q.s).join(' ').length/25),tot=seg.map(q=>q.s).join(' ').length;let cur=null,done=0;seg.forEach((q,i)=>{if(!cur){cur={t:q.t,s:q.s}}else cur.s+=' '+q.s;const left=seg.slice(i+1);if(!left.length||(cur.s.length+left[0].s.length*.5>tot/n&&!/^(a|o|as|os|de|do|da|e|um|uma|no|na|em|ao|se|que|com|não|pelo)$/i.test(q.s))){o.push(cur);cur=null}});seg=[]};
 tk.forEach((w,i)=>{seg.push({t:(L.words[i]||L.words[L.words.length-1])[0],s:w});if(i==tk.length-1||/[.!?:]$/.test(w)||(/,$/.test(w)&&seg.map(q=>q.s).join(' ').length>9))flush()});return o}
window.R3={ren,scene,cam,sun};
export function view(k){ // {t:[x,y,z],d,az,el}
 const e=k.el,a=k.az;k={...k,d:k.d*1.1,y:k.y+2.2};cam.position.set(k.x+k.d*Math.sin(a)*Math.cos(e),k.y+k.d*Math.sin(e),k.z+k.d*Math.cos(a)*Math.cos(e));cam.lookAt(k.x,k.y,k.z);cam.updateMatrixWorld()}
export function compose(TL,D,T,titles,hook){const k=TL.findIndex((s,i)=>T<s.end||i==TL.length-1),s=TL[k],u=T-s.start;
 const g=c.createRadialGradient(540,900,100,540,960,1250);g.addColorStop(0,'#eef6f1');g.addColorStop(1,'#a9ccc4');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H);
 ren.render(scene,cam);c.imageSmoothingQuality='high';c.drawImage(ren.domElement,0,0,W,H);hook(k,u,u-s.vo);
 {const hd=k==0||titles[k]&&titles[k][2]?400:titles[k][0]!=null?390:320,z=c.createLinearGradient(0,0,0,hd+70);z.addColorStop(0,'rgba(222,238,231,.97)');z.addColorStop(hd/(hd+70)*.9,'rgba(222,238,231,.94)');z.addColorStop(1,'rgba(222,238,231,0)');c.fillStyle=z;c.fillRect(0,0,W,hd+70)}
 const t=titles[k];if(t){const a=ez(u,0,.35),yy=lp(-40,0,a);c.save();c.globalAlpha=a;if(t[0]!=null&&typeof t[0]=='number'){c.beginPath();c.arc(540,175+yy,62,0,7);c.fillStyle=COR;c.fill();txt(String(t[0]),540,203+yy,80,{col:'#fff'});txt(t[1],540,330+yy,92,{max:980})}else{txt(t[1],540,(t[2]?205:245)+yy,104,{max:980});if(t[2])txt(t[2],540,320+yy,104,{max:980,col:COR})}c.restore()}
 const n=chunks(D[k]);let q=null;for(const p of n)if(u-s.vo>=p.t-.06)q=p;if(q){const a=ez(u-s.vo,q.t-.06,q.t+.12);c.save();c.font='700 74px Fr';const w=Math.min(960,c.measureText(q.s).width)+70;c.globalAlpha=a;pill(540-w/2,1590,w,128,INK,34);txt(q.s,540,1678,74,{col:'#fff',max:960});c.restore()}
 const N=TL.length;for(let i=0;i<N;i++){const w=(1000-(N-1)*8)/N;pill(40+i*(w+8),52,w,10,'rgba(18,52,59,.2)');const f=i<k?1:i==k?cl(u/(s.end-s.start)):0;if(f>0)pill(40+i*(w+8),52,Math.max(10,w*f),10,INK)}
 pill(k==0||k==N-1?70:360,1762,k==0||k==N-1?940:360,58,'rgba(222,238,231,.85)');if(k==0||k==N-1){txt('Vídeo educativo. Não substitui a avaliação do dentista.',540,1800,36,{w:600,max:880})}else txt('Ilustração simplificada',540,1800,32,{w:600})}
export function timeline(D){let t=0;return D.map((L,i)=>{const vo=.35,d=vo+L.end+(i==D.length-1?1.7:.65),r={start:t,end:t+d,vo};t+=d;return r})}
export function camPath(TL,K){return T=>{let k=TL.findIndex(s=>T<s.end);if(k<0)k=TL.length-1;const u=T-TL[k].start,L=TL[k].end-TL[k].start,at=(i,x)=>{const[a,b]=K[i];const o={};for(const q in a)o[q]=lp(a[q],(b||a)[q],io(x));return o};const n=at(k,sg(u,.0,L));if(k==0||u>1.0)return n;const p=at(k-1,1),e=io(u/1.0),o={};for(const q in n)o[q]=lp(p[q],n[q],e);return o}}
