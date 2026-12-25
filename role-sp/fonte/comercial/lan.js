import * as T from 'three';import {RoomEnvironment} from '/node_modules/three/examples/jsm/environments/RoomEnvironment.js';import {RoundedBoxGeometry as RB} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
const TL=await(await fetch('tl.json')).json(),AU=await(await fetch('aut.json')).json(),$=i=>document.getElementById(i);
const W=(k,i)=>TL[k].w[i],A=k=>TL[k].a,Z=k=>TL[k].b,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),out=x=>1-Math.pow(1-x,4),io=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,inn=x=>x*x*x,mix=(a,b,x)=>a+(b-a)*x;
const mola=x=>x<=0?0:1-Math.exp(-5.5*x)*Math.cos(9*x);           // x em segundos*~1.6
const R='#d32a18',Y='#ffc935',K='#1d1213',C='#fbf8f2';
// ---------- texto que se monta palavra por palavra ----------
const tx=[];function texto(pai,top,size,cor,ac,ws,sai,o={}){const d=document.createElement('div');d.className='t';d.style.cssText+=`top:${top}px;font-size:${size}px;color:${cor};${o.css||''}`;ws.forEach(([s,t,c])=>{if(s==='\n'){d.append(document.createElement('br'));return}const e=document.createElement('span');if(s.startsWith('<'))e.innerHTML=s;else e.textContent=s;d.append(e);tx.push({e,t,sai,cor:c||cor,ac:o.ac||ac})});$(pai).append(d);return d}
const mc=(a,b,x)=>'#'+new T.Color(a).lerp(new T.Color(b),x).getHexString();
function textos(t){for(const w of tx){const p=out(P(t,w.t-.07,.42)),q=inn(P(t,w.sai,.24)),e=w.e;e.style.opacity=p*(1-q);e.style.filter=(p<1||q>0)?`blur(${((1-p)*16+q*18).toFixed(1)}px)`:'none';e.style.transform=`translateY(${((1-p)*70-q*120).toFixed(1)}px) scale(${mix(.86,1,p)})`;e.style.color=mc(w.ac,w.cor,cl((t-w.t-.15)/.35))}}
// ---------- cena 3D: 1 unidade = 100 px no plano z=0 ----------
const rn=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rn.setSize(1080,1920);rn.setPixelRatio(1);rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.toneMapping=T.NeutralToneMapping;rn.toneMappingExposure=1;$('gl').append(rn.domElement);
const S=new T.Scene();S.environment=new T.PMREMGenerator(rn).fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.62;
const D=48,cam=new T.PerspectiveCamera(2*Math.atan(9.6/D)*180/Math.PI,1080/1920,1,200);cam.position.set(0,0,D);
const sol=new T.DirectionalLight('#fff3e6',2.3);sol.position.set(-12,20,18);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:70});sol.shadow.radius=9;sol.shadow.bias=-.0006;sol.shadow.normalBias=.04;S.add(sol);
const cha=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.2,depthWrite:false}));cha.rotation.x=-Math.PI/2;cha.receiveShadow=true;cha.renderOrder=-1;S.add(cha);
const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.28,clearcoat:.8,clearcoatRoughness:.12,...o});
const me=(g,m,x=0,y=0,z=0,p)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p&&p.add(o);return o};
const G=()=>{const g=new T.Group();S.add(g);g.visible=false;return g};
const v2=a=>a.map(p=>new T.Vector2(p[0],p[1]));const lat=(a,n=72)=>new T.LatheGeometry(v2(a),n);
const curva=(a,n=60)=>new T.SplineCurve(v2(a)).getPoints(n).map(p=>[Math.max(0,p.x),p.y]);
function visto(mat,r=1){const g=new T.Group(),a=new T.Vector3(-3.9,0,0).multiplyScalar(r),m=new T.Vector3(-1.39,-4.2,0).multiplyScalar(r),b=new T.Vector3(3.91,4.2,0).multiplyScalar(r);
 for(const[p,q]of[[a,m],[m,b]]){const c=me(new T.CapsuleGeometry(1.03*r,p.distanceTo(q),16,40),mat,0,0,0,g);c.position.copy(p).add(q).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize())}return g}
// símbolo
const tick=G();tick.add(visto(M(R,{roughness:.2}),.78));
// celular
const fone=G(),carga=new T.TextureLoader(),tex={};for(const k of['tarde','noite','madrugada']){tex[k]=await carga.loadAsync(`tela-${k}.png`);tex[k].colorSpace=T.SRGBColorSpace;tex[k].anisotropy=8;tex[k].generateMipmaps=true}
{me(new RB(5.7,12.05,.62,8,.3),M('#1d1213',{roughness:.22,metalness:.35}),0,0,0,fone);const w=5.3,h=11.47,r=.62,s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const g=new T.ShapeGeometry(s,24),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);
 fone.telas={};let z=.325;for(const k in tex){const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex[k],toneMapped:false,transparent:true}));m.position.z=z;z+=.006;fone.add(m);fone.telas[k]=m}
 for(const[y,l]of[[2.6,1],[1.2,.7]])me(new RB(.12,l,.3,4,.05),M('#3a2b2c',{metalness:.5}),2.88,y,0,fone)}
// drinque: copo baixo com gelo e laranja
const vid=()=>new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.04,transparent:true,opacity:.24,clearcoat:1,envMapIntensity:2.6,side:T.DoubleSide,depthWrite:false});
const semS=o=>{o.castShadow=false;o.receiveShadow=false;return o};
const rodela=(c1,c2,r)=>{const g=new T.Group();const a=me(new T.CylinderGeometry(r,r,.2,64),M(c1,{roughness:.45}),0,0,0,g);a.rotation.x=Math.PI/2;for(const s of[1,-1]){const w=me(new T.CylinderGeometry(r*.88,r*.88,.02,64),M('#fff3d6',{roughness:.6}),0,0,s*.1,g);w.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const sh=new T.Shape();sh.moveTo(.1,0);const q=Math.PI/4-.1;sh.absarc(0,0,r*.8,-q/2,q/2);sh.lineTo(.1,0);const m=me(new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.03,bevelThickness:.02,bevelSegments:3}),M(c2,{roughness:.25}),0,0,s>0?.11:-.15,g);m.rotation.z=i*Math.PI/4}}return g};
const drk=G();{const h=5.2;const l=me(lat([[0,-2.25],[1.62,-2.25],[1.8,-2.1],[2.12,1.15],[0,1.15]]),M('#ff7a1f',{roughness:.12,emissive:'#c33a00',emissiveIntensity:.28}),0,0,0,drk);
 for(const[x,y,z,a]of[[-.75,1.15,.5,.5],[.7,1.3,-.2,1.1],[-.1,1.05,-1,.2]]){const c=semS(me(new RB(1.15,1.15,1.15,5,.2),M('#fff6ea',{roughness:.1,transparent:true,opacity:.72}),x,y,z,drk));c.rotation.set(a,a*1.7,a*.6)}
 semS(me(lat([[0,-2.6],[1.75,-2.6],[1.95,-2.45],[2.42,2.6],[2.36,2.66],[2.28,2.6],[1.84,-2.2],[0,-2.25]]),vid(),0,0,0,drk));const r=rodela('#ff9a1f','#ffb52e',1.35);r.position.set(1.75,2.6,.5);r.rotation.set(0,-.35,.2);drk.add(r);
 const c=me(new T.CylinderGeometry(.13,.13,6.6,20),M(R),-.8,1.7,-.4,drk);c.rotation.z=.24}
// taça de vinho
const vin=G();{const p=curva([[1.05,-.6],[1.75,.35],[1.98,1.5],[1.8,2.9],[1.5,4]],50);const liq=curva([[.02,-.52],[1.0,-.45],[1.66,.4],[1.86,1.35]],40);me(lat([...liq,[0,1.35]]),M('#8c1020',{roughness:.08,emissive:'#4c0008',emissiveIntensity:.4}),0,0,0,vin);
 const V=vid();V.opacity=.3;semS(me(lat([[0,-.62],...p]),V,0,0,0,vin));const h=vid();h.opacity=.5;h.color.set('#efe6e2');const hs=me(lat(curva([[.55,-.72],[.17,-1.2],[.13,-2.6],[.2,-3.5],[1.0,-3.75],[1.7,-3.85]],50).concat([[1.7,-3.93],[0,-3.93]])),h,0,0,0,vin);hs.castShadow=true}
// coxinha: boteco
const cox=G();{const g=lat(curva([[0,-2.1],[1.3,-2.05],[2.1,-1.3],[2.15,-.3],[1.55,.8],[.75,1.7],[.3,2.5],[0,2.85]],90).map(p=>p),140);const p=g.attributes.position,n=g.attributes.normal;const h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
 const no=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,q=y-j,r=z-k,s=u=>u*u*(3-2*u);let v=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)v+=h(i+a,j+b,k+c)*(a?s(f):1-s(f))*(b?s(q):1-s(q))*(c?s(r):1-s(r));return v};
 const cc=[],c0=new T.Color('#a8540f'),c1=new T.Color('#f2a537');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=no(x*7+9,y*7+9,z*7+9)*.6+no(x*15+3,y*15+3,z*15+3)*.4,d=(v-.5)*.24;p.setXYZ(i,x+n.getX(i)*d,y+n.getY(i)*d,z+n.getZ(i)*d);const c=c0.clone().lerp(c1,cl(v*1.5-.25));cc.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.computeVertexNormals();
 const mt=()=>M('#ffffff',{vertexColors:true,roughness:.55,clearcoat:.25,clearcoatRoughness:.4});const a=me(g,mt(),-1.05,-.35,.3,cox);a.rotation.z=.16;const b=me(g,mt(),1.55,-.75,-.9,cox);b.scale.setScalar(.82);b.rotation.z=-.22;b.rotation.y=2;
 me(lat([[0,-2.75],[3.3,-2.75],[4,-2.4],[4.05,-2.3],[3.95,-2.26],[3.25,-2.55],[0,-2.55]]),M('#ffffff',{roughness:.2}),0,0,0,cox)}
// microfone: música ao vivo
const mic=G();{const i=new T.Group();mic.add(i);const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,64,64);c.fillStyle='#000';for(const[x,y]of[[16,16],[48,48]]){c.beginPath();c.arc(x,y,12,0,7);c.fill()}const tt=new T.CanvasTexture(cv);tt.wrapS=tt.wrapT=T.RepeatWrapping;tt.repeat.set(26,15);
 me(new T.SphereGeometry(1.5,64,48),M('#d9d3cf',{metalness:.9,roughness:.32,bumpMap:tt,bumpScale:6,map:tt}),0,2.3,0,i);me(new T.TorusGeometry(1.47,.17,20,72),M(Y,{metalness:.3}),0,2.1,0,i).rotation.x=Math.PI/2;me(lat([[0,1.15],[1.2,1.15],[1.28,1.3],[1.18,1.45],[0,1.45]]),M(K),0,0,0,i);me(lat([[0,-3.9],[.55,-3.9],[.68,-3.75],[1.18,1.15],[0,1.15]]),M(R,{roughness:.2}),0,0,0,i);me(new RB(.34,.8,.2,4,.08),M('#fff'),0,-.4,.95,i).rotation.x=-.1;i.rotation.z=-.5;i.position.x=-.4}
// lanche que se monta
const lan=G(),cam_=[];{const pao=c=>M(c,{roughness:.42,clearcoat:.55});const add=(o,y)=>{const g=new T.Group();g.add(...[].concat(o));lan.add(g);cam_.push({g,y});return g};
 add(me(lat(curva([[0,-.55],[2.3,-.55],[2.75,-.2],[2.72,.25],[2.4,.42],[0,.42]],50)),pao('#e09a45')),-2.6);
 const al=(n,a,r,c)=>{const g=new T.CylinderGeometry(r,r,.13,160,1,false),R2=new T.RingGeometry(.01,r,180,10);R2.rotateX(-Math.PI/2);const p=R2.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z)/r,h=Math.atan2(z,x);p.setY(i,Math.sin(h*n)*a*d**5+Math.sin(h*n*2.3+1)*a*.4*d**6-(d**6)*.12)}R2.computeVertexNormals();return me(R2,M(c,{side:T.DoubleSide,roughness:.4,clearcoat:.3}))};
 add([al(13,.24,3.05,'#4a9426')],-1.98);
 const carne=lat(curva([[0,-.5],[2.4,-.5],[2.78,-.15],[2.78,.2],[2.4,.5],[0,.5]],40),120);{const p=carne.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1+.022*Math.sin(x*9+y*5)*Math.sin(z*8+y*7);p.setXYZ(i,x*d,y,z*d)}carne.computeVertexNormals()}
 add(me(carne,M('#5b2a17',{roughness:.6,clearcoat:.35})),-1.4);
 const q=new T.BoxGeometry(4.5,.14,4.5,40,1,40);{const p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z);p.setY(i,p.getY(i)-Math.max(0,d-2.15)**1.5*.95)}q.computeVertexNormals()}const qm=me(q,M('#ffc22e',{roughness:.3}));qm.rotation.y=.62;add(qm,-.8);
 add([[-1.2,.5],[1.25,.4],[0,-1.2]].map(([x,z])=>me(lat(curva([[0,-.15],[1.3,-.15],[1.42,0],[1.3,.15],[0,.15]],24)),M('#dd3322',{roughness:.18}),x,0,z)),-.5);
 const pt_=curva([[0,-.4],[2.35,-.4],[2.78,-.1],[2.62,.7],[1.9,1.4],[.9,1.75],[0,1.83]],200).slice(80).reverse(),topo=r=>{for(const[x,y]of pt_)if(x>=r)return y;return 0};const tp=[me(lat(curva([[0,-.4],[2.35,-.4],[2.78,-.1],[2.62,.7],[1.9,1.4],[.9,1.75],[0,1.83]],60)),pao('#e8a24c'))];const sg=new T.SphereGeometry(.12,14,10);sg.scale(1,.55,.62);for(let i=0;i<70;i++){const a=i*2.39996,r=2.25*Math.sqrt((i+.5)/70),y=topo(r)+.02;const s=me(sg,M('#fff0cf',{roughness:.5}),Math.cos(a)*r,y,Math.sin(a)*r);s.rotation.set(Math.sin(a)*r*.25,a*3,-Math.cos(a)*r*.25);tp.push(s)}
 add(tp,.1);const b=visto(M(R,{roughness:.2}),.26);b.position.y=2.6;const pau=me(new T.CylinderGeometry(.06,.06,3.2,12),M('#e9cf9f'),-.36,.3,0);lan.sim=add([b,pau],2)}
// ---------- textos ----------
const f=(k,i)=>W(k,i),s1=f('c1',4)-.12,s2=A('c2')-.28,s2b=Z('c2')+.55,s3=A('c3')-.35,s4=A('c4')-.3,s5=A('c5')-.3,s6=A('c6')-.3,s7=A('c7')-.42;
texto('tb',690,250,'#ffffff',Y,[['Sexta,',-.3]],s1-.05);texto('tb',960,190,'#ffffff',Y,[['oito ',f('c1',1)],['da ',f('c1',2)],['noite.',f('c1',3)]],s1-.05,{css:'left:0;right:0;'});
texto('ta',770,84,K,R,[['E ',f('c1',4)],['o ',f('c1',5)],['grupo ',f('c1',6)],['só ',f('c1',7)],['responde',f('c1',8)]],s2-.05);texto('ta',870,250,R,'#ff9a5c',[['tanto ',f('c1',9)],['faz.',f('c1',10)]],s2-.05,{css:'left:0;right:0;'});
texto('tb',250,150,K,R,[['Então, ',f('c2',0)],['abre ',f('c2',1)],['o',f('c2',2)]],s3-.12);const lg=await(await fetch('vingou-tinta.svg')).text();texto('tb',420,100,K,K,[[lg.replace('<svg','<svg style="width:860px;display:block"'),f('c2',3)]],s3-.12);
texto('tb',230,210,'#fff',Y,[['De ',f('c4',0)],['tarde.',f('c4',1)]],f('c4',2)-.12);texto('tb',230,210,'#fff',Y,[['De ',f('c4',2)],['noite.',f('c4',3)]],f('c4',4)-.12);texto('tb',260,142,'#fff',Y,[['De ',f('c4',5)],['madrugada.',f('c4',6)]],s5-.1,{css:'left:0;right:0;'});
const b1=f('c5',1)-.1,b2=f('c5',3)-.1,b3=f('c5',5)-.1,b4=f('c5',8)-.12;
texto('tb',210,250,K,R,[['O ',b1+.1],['lugar.',f('c5',2)]],b2+.02);texto('tb',210,250,'#fff',Y,[['A ',b2+.1],['hora.',f('c5',4)]],b3+.02);texto('tb',220,225,Y,'#fff',[['A ',f('c5',6)],['turma.',f('c5',7)]],b4+.02);texto('tb',90,200,'#fff',Y,[['Rolê',f('c5',9)],['\n'],['montado.',f('c5',10)]],s6-.1);
const pg=f('c6',6)-.1;texto('tb',190,170,K,R,[['Quem ',f('c6',1)],['foi',f('c6',2)],['\n'],['dá ',f('c6',3)],['a ',f('c6',4)],['nota.',f('c6',5),R]],pg);texto('tb',190,150,K,R,[['Pagar ',f('c6',7)],['nunca',f('c6',8),R],['\n'],['muda ',f('c6',9)],['a ',f('c6',10)],['nota.',f('c6',11)]],s7+.05);
texto('tb',590,54,K,R,[['Bar Exemplo, lugar fictício',f('c6',1)+.2]],s7+.05,{css:'font-family:A;font-weight:600;letter-spacing:0;'});
// balões
const BA=[['vcs que sabem',70,300,1,0,0],['pode ser qualquer lugar',330,470,.82,0,.25],['bora, mas onde?',420,170,.9,1,.12],['tanto faz',90,1290,1.15,0,.5],['por mim tanto faz',430,1450,1,0,.72],['alguém decide?',60,1640,.86,1,.9],['kkkk tb nao sei',560,1690,.8,0,1.05],['tanto faz',690,620,.66,0,.4],['tanto faz',60,610,.6,0,.85]].map(([s,x,y,e,r,d])=>{const o=document.createElement('div');o.className='b'+(r?' r':'');o.textContent=s;o.style.left=x+'px';o.style.top=y+'px';$('ta').append(o);return{o,x,y,e,d}});
// lista
const LI=[['Drinque',f('c3',0),drk,Y,'#fff'],['Vinho',f('c3',1),vin,'#f3d9d2'],['Boteco',f('c3',2),cox,R],['Música ao vivo',f('c3',4),mic,K]].map(([s,t,g,c],i)=>{const o=document.createElement('div');o.className='li';o.textContent=s;$('ta').append(o);return{o,t,g,c,i}});
const pin=document.createElement('div');pin.style.cssText=`position:absolute;left:56px;width:0;height:0`;$('ta').append(pin);
// nota
const no=document.createElement('div');no.style.cssText='position:absolute;left:0;right:0;top:660px;text-align:center;font-size:430px;line-height:1;letter-spacing:-.03em';$('tb').append(no);
const BR=[['Vibe',9.2],['Atend.',8.8],['Preço',8.5],['Som',9.2],['Segur.',9.4]].map(([s,v],i)=>{const o=document.createElement('div');o.className='br';o.style.left=70+i*192+'px';o.innerHTML=`<i>${String(v).replace('.',',')}</i><b>${s}</b>`;$('ta').append(o);return{o,v,i}});
// fim
{const s=await(await fetch('vingou-branco.svg')).text();$('fim').innerHTML=s.replace('<svg','<svg id=lf style="position:absolute;left:90px;top:760px;width:900px;overflow:visible"')+`<div id=l2 style="position:absolute;left:0;right:0;top:1090px;text-align:center;font-size:104px">Bora decidir o rolê?</div><div id=l3 style="position:absolute;left:0;right:0;top:1230px;text-align:center;font:600 46px A">Em teste em São Paulo</div><div id=l4 style="position:absolute;left:80px;right:80px;bottom:80px;text-align:center;font:500 25px/1.45 A">Voz sintética. Bar Exemplo é fictício. As outras casas ainda não são parceiras. Fotos ilustrativas do Flickr, CC BY 2.0, cortadas: ${AU.join(', ')}.</div>`}
const [pv,pl,pgo]=$('lf').querySelectorAll('path');pv.setAttribute('pathLength',1);pv.style.strokeDasharray='1 2';
const pop=(g,x,y,z,s)=>{g.visible=s>.002;g.position.set(x,y,z);g.scale.setScalar(Math.max(.001,s))};
window.total=TL.total;
window.quadro=t=>{
 textos(t);for(const g of[tick,fone,drk,vin,cox,mic,lan])g.visible=false;cha.visible=false;cam.position.set(0,0,D);cam.lookAt(0,0,0);
 // fundo
 let bg=R;if(t>=s2)bg=C;if(t>=s6)bg=C;$('bg').style.background=t<s1?`radial-gradient(circle at ${30+t*14}% ${25+t*8}%,#ff6a3d,${R} 60%)`:bg===R?C:t>=s2&&t<s3?`radial-gradient(circle at 50% 62%,#ffe3ae,${C} 58%)`:C;
 // abertura: balões
 for(const b of BA){const p=mola((t-s1-.12-b.d)*1.5),q=io(P(t,s2-.28,.42)),k=t-s1;b.o.style.opacity=cl(p*2)*(1-inn(q));const dx=(540-b.x-200)*q,dy=(960-b.y)*q-k*26*b.e;b.o.style.transform=`translate(${dx}px,${dy}px) scale(${b.e*p*(1-.85*q)}) rotate(${Math.sin(k*1.6+b.x)*2}deg)`;b.o.style.filter=b.e<.7?'blur(4px)':'none'}
 // símbolo cai
 if(t>s2&&t<s2b+.4){const u=t-s2,q=mola(u*1.35),r=inn(P(t,s2b-.22,.3));pop(tick,0,mix(16,-2.6,Math.min(q,1.08))-0,0,1.0*(1-r));tick.rotation.set(.12*Math.sin(u*2),(1-out(cl(u/1.25)))*-7+Math.sin(u*1.4)*.28,0);cha.visible=true;cha.position.y=-6.6;cha.material.opacity=.2*(1-r)}
 // celular entra e mergulha
 if(t>s2b-.1&&t<s3+.35){const q=mola((t-s2b+.1)*1.25),r=inn(P(t,s3-.1,.42));pop(fone,0,mix(-17,-3.1,Math.min(q,1.03)),r*22,1);fone.rotation.set(mix(-.5,-.06,q),mix(-1.3,-.24,q)*(1-r)+Math.sin(t*1.5)*.05,.05*(1-r));fone.telas.tarde.material.opacity=1;fone.telas.noite.material.opacity=fone.telas.madrugada.material.opacity=0;if(r>=1)fone.visible=false}
 // lista com objetos
 const on3=t>=s3&&t<s4+.05,e3=out(P(t,s3+.05,.45)),x3=inn(P(t,s4-.22,.25));let at=0;LI.forEach((l,i)=>{if(t>=l.t-.12)at=i});
 $('card').style.opacity=on3?e3*(1-x3):0;$('card').style.transform=`translateY(${(1-e3)*500-x3*200}px) scale(${mix(.9,1,e3)})`;{const p=P(t,LI[at].t-.12,.28),c=at?LI[at-1].c:LI[0].c;$('card').style.background=mc(c,LI[at].c,p)}
 LI.forEach((l,i)=>{const o=l.o,en=out(P(t,s3+.08+i*.06,.4)),k=out(P(t,l.t-.12,.25))*(1-(i<3?out(P(t,LI[i+1].t-.12,.25)):0));o.style.top=170+i*146+'px';o.style.opacity=on3?en*(1-x3)*mix(.2,1,k):0;o.style.color=mc(K,R,k);o.style.transform=`translateX(${(1-en)*-140+k*34}px) scale(${mix(.94,1.08,k)})`;
  if(!on3)return;const a=l.t-.14,n=i<3?LI[i+1].t-.14:s4-.24;if(t<a||t>n+.22)return;const q=mola((t-a)*1.7),r=inn(P(t,n,.2)),g=l.g,u=t-a,dir=1;pop(g,mix(9,0,Math.min(1.12,q))-r*12,-3.2+[-.2,0,.1,-.1][i],0,[1.12,.98,1.05,1.0][i]*mix(.7,1,cl(q)));g.rotation.set(.3,(1-q)*2.4+u*.55-.4,(1-q)*-.35+r*.3);cha.visible=true;cha.position.y=-3.2-[3.1,3.9,2.8,4.2][i];cha.material.opacity=.24*(1-r)});
 // tarde, noite, madrugada
 const n2=f('c4',2)-.1,n3=f('c4',4)-.1,o4=t>=s4&&t<s5+.45;const no2=P(t,n2,.35),no3=P(t,n3,.4);
 $('f0').style.backgroundImage='url(sp-dia.jpg)';$('f1').style.backgroundImage='url(sp-noite.jpg)';const z4=1.04+(t-s4)*.035;$('f0').style.opacity=o4?P(t,s4-.0,.2):0;$('f1').style.opacity=o4?no2:0;$('f0').style.transform=$('f1').style.transform=`scale(${z4})`;$('f1').style.filter=`blur(2px) brightness(${mix(1,.42,no3)}) saturate(${mix(1.1,.8,no3)})`;$('esc').style.opacity=o4?P(t,s4,.2):0;
 if(o4){const q=mola((t-s4)*1.35),r=inn(P(t,s5-.12,.4));pop(fone,0,mix(-18,-3.1,q)-r*20,0,1.18);fone.rotation.set(-.05,.34-(t-s4)*.2+(1-q)*1.2+out(no2)*Math.PI*0,-.03);fone.telas.tarde.material.opacity=1;fone.telas.noite.material.opacity=no2;fone.telas.madrugada.material.opacity=no3}
 S.environmentIntensity=o4?mix(.62,.3,no2):.62;sol.intensity=o4?mix(2.3,1.1,no2):2.3;
 // lanche se monta, em blocos de cor
 [[b1-.1,Y],[b2,R],[b3,K],[b4,R]].forEach(([a,c],i)=>{const e=$('b'+i),q=io(P(t,i?a:s5,.45)),v=t<s6+.02||i<3;e.style.background=i===3?`radial-gradient(circle at 50% 62%,#ff6a3d,${R} 55%)`:c;const s=io(P(t,s6,.45));e.style.transform=`translateY(${t>=s6?(i<3?-101:-101*s):101*(1-q)}%)`});
 if(t>s5+.05&&t<s6+.5){const T0=[b1-.02,b1+.26,b2,b2+.22,b3-.02,b3+.28,b4+.1],s=inn(P(t,s6,.4)),pul=t>b4?Math.sin(cl((t-b4-.42)/.35)*Math.PI)*.07:0;lan.visible=true;lan.position.set(0,-3.4+s*24,0);lan.scale.set(1.33*(1+pul),1.33*(1-pul),1.33*(1+pul));lan.rotation.set(.3,(t-s5)*.55-.7,0);
  cam_.forEach((c,i)=>{const u=t-T0[i];c.g.visible=u>0;const w=cl(u/.34),y=c.y+(1-(w*w))*11+(u>.34?Math.exp(-(u-.34)*9)*Math.abs(Math.sin((u-.34)*13))*.45:0);c.g.position.y=y;c.g.rotation.y=(1-out(w))*2.2;c.g.rotation.z=(1-w)*.4*(i%2?1:-1)});lan.sim.rotation.y=-lan.rotation.y+.15;cha.visible=true;cha.position.y=-3.4-3.15*1.33+s*24;cha.material.opacity=.3*(1-s)}
 // nota
 const o6=t>=s6+.1&&t<s7+.4,c6=f('c6',3)-.1,en=out(P(t,s6+.35,.5)),sx=inn(P(t,s7,.3)),v=9*out(P(t,c6,1.0));no.style.opacity=o6?P(t,c6-.15,.25)*(1-sx):0;no.style.transform=`scale(${mix(.8,1,out(P(t,c6-.15,.5)))+(t>pg?0:0)}) translateY(${-sx*200}px)`;const sv=v.toFixed(1).replace('.',',');no.innerHTML=`<span style="background:linear-gradient(#1d1213 45%,#d32a18);-webkit-background-clip:text;color:transparent;padding:0 .06em">${sv}</span>`;
 BR.forEach(b=>{const q=mola((t-s6-.45-b.i*.09)*1.5),h=(b.v-7.4)*330+70;b.o.style.height=h*Math.max(0,q)*(1-sx)+'px';b.o.style.opacity=o6&&t>s6+.4+b.i*.09?1-sx:0});
 // ponto vira tela, logo se desenha
 const pp=t<s7+.32?mola((t-s7)*2.6):1,ex=inn(P(t,s7+.3,.36));$('pt').style.transform=`scale(${t<s7?0:pp+ex*22})`;const ov=t>s7+.55;$('fim').style.opacity=ov?1:0;if(ov){const u=t-s7-.55;pv.style.strokeDashoffset=1-io(cl(u/.42));pv.style.opacity=u>.02?1:0;[pl,pgo].forEach((p,i)=>{const q=out(cl((u-.3-i*.1)/.5));p.style.opacity=q;p.style.transform=`translateX(${(1-q)*-420}px)`});
  const w=out(P(t,f('c7',1)-.1,.5)),y=out(P(t,f('c7',4)+.35,.5)),e=1+.02*out(cl(u/3));$('lf').style.transform=`scale(${e})`;$('l2').style.opacity=w;$('l2').style.transform=`translateY(${(1-w)*60}px)`;$('l2').style.filter=w<1?`blur(${(1-w)*12}px)`:'none';$('l3').style.opacity=$('l4').style.opacity=y}
 rn.render(S,cam)};
await document.fonts.ready;await Promise.all([...document.fonts].map(x=>x.load()));for(const s of['sp-dia.jpg','sp-noite.jpg']){const i=new Image();i.src=s;await i.decode()}

document.body.style.background='transparent';for(const e of document.body.children)if(e.id!=='gl'&&e.tagName!=='SCRIPT')e.style.display='none';
// monta conforme a rolagem: cada camada cai num trecho de p
window.lanche=p=>{for(const g of[tick,fone,drk,vin,cox,mic])g.visible=false;sol.intensity=2.3;S.environmentIntensity=.62;lan.visible=true;lan.position.set(-.15,-2.3,0);lan.scale.setScalar(1.42);lan.rotation.set(.3,p*2.6-.75,0);lan.sim.rotation.y=-lan.rotation.y+.15;
 sol.position.set(-6,24,13);S.environmentIntensity=.52;const T0=[-1,.02,.10,.32,.53,.61,.84];cam_.forEach((c,i)=>{const w=cl((p-T0[i])/.125);c.g.visible=i===0||w>0;{const h=cl(w/.22);c.g.scale.setScalar(i?Math.max(.001,1-(1-h)**3):1);const u=cl((w-.12)/.88);c.g.position.y=c.y+(1-u*u)*(i===6?.9:4.3-c.y*.75);}c.g.rotation.y=i===6?-lan.rotation.y+.15:(1-out(w))*1.6;c.g.rotation.z=i?(1-w)*.35*(i%2?1:-1):0});
 cha.visible=true;cha.position.y=-2.3-3.15*1.42;cha.material.opacity=.3;rn.render(S,cam)};
window.pronto=1;
