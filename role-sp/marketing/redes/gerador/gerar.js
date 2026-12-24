// NODE_PATH=$(npm root -g) node gerar.js [filtro] : gera PNGs em ../
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R=path.resolve(__dirname,'../../..'),S=path.resolve(__dirname,'..'),b=f=>fs.readFileSync(path.join(R,f)).toString('base64');
const ff=(n,a,x='')=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${b('fonte/fontes/'+a)});${x}}`;
const N=['abertura','tantofaz','comofunciona','donos','vazio','teve','cidade','votacao','data'],EX="['Bar Exemplo','Samba','21h','R$ 30']";
const L=[];const add=(f,w,h,js,jpg)=>L.push({f,w,h,js});
N.forEach((n,i)=>{const k=String(i+1).padStart(2,'0');add(`posts/post-${k}-${n}${n=='comofunciona'?'-1':''}.png`,1080,1350,`P.${n}(0)`)});
[1,2,3].forEach(i=>add(`posts/post-03-comofunciona-${i+1}.png`,1080,1350,`P.passo${i}()`));
[['tantofaz','02'],['vazio','05'],['donos','04']].forEach(([n,k])=>add(`capas-videos/capa-${k}-${n}.png`,1080,1920,`g.translate(0,285);P.${n}(285)`));
add('perfil/foto-perfil.png',1080,1080,'avatar(1080)');
['como-funciona','votacao','para-casas','circuito','duvidas'].forEach((n,i)=>add(`perfil/destaque-${i+1}-${n}.png`,1080,1920,`destaque(${i})`));
[['storyHoje','story-1-hoje-tem',1920],['storyFoto','story-2-cumpriu',1920],['post','post-circuito',1350]].forEach(([m,n,h])=>{add(`modelos/${n}-vazio.png`,1080,h,`M.${m}()`);add(`modelos/${n}-exemplo.png`,1080,h,`M.${m}(${EX})`)});
add('aplicacoes/adesivo-codigo.png',1200,1200,'AP.adesivo()');add('aplicacoes/camiseta-anfitriao.png',1200,1200,'AP.camiseta()');
add('gerador/pessoas.png',2000,760,'pessoas()');
add('gerador/capa-turma.png',1500,900,`quatro.forEach((q,i)=>G(q,210+i*360,1230,{s:2.2,semPerna:1,hum:1,olha:[.4,.2,-.2,-.4][i]}))`);
(async()=>{const br=await chromium.launch(),p=await br.newPage();let erro=0;p.on('pageerror',e=>{erro=1;console.log('ERRO',e.message)});
await p.setContent(`<style>${ff('S','sansita-latin-800-normal.woff2')}${ff('SI','sansita-latin-900-italic.woff2')}${ff('A','asap-latin-wght-normal.woff2','font-weight:100 900')}</style><canvas id=c></canvas><i style="font-family:S">a</i><i style="font-family:SI">a</i><b style="font-family:A">a</b><u style="font-family:A;font-weight:500">a</u>`);
await p.addScriptTag({path:path.join(R,'fonte/animacao/motor.js')});await p.addScriptTag({path:path.join(__dirname,'artes.js')});
await p.evaluate(async fo=>{await document.fonts.ready;for(const k in fo){const i=new Image();i.src='data:image/jpeg;base64,'+fo[k];await i.decode();FT[k]=i}},{ibira:b('fotos/parque-ibirapuera.jpg'),augusta:b('fotos/capa.jpg')});
if(process.argv[2]==='medidas'){console.log(JSON.stringify(await p.evaluate(()=>{const x=document.getElementById('c').getContext('2d');x.font='1000px SI';const r={x:[...'ingou'].map((_,i)=>x.measureText('ingou'.slice(0,i+1)).width-x.measureText('ingou'[i]).width)};r.total=x.measureText('ingou').width;x.textBaseline='alphabetic';const a=x.measureText('ingou').actualBoundingBoxAscent;x.textBaseline='middle';r.base=a-x.measureText('ingou').actualBoundingBoxAscent;return r})));await br.close();return}
for(const a of L.filter(a=>!process.argv[2]||a.f.includes(process.argv[2]))){const d=await p.evaluate(([w,h,js])=>{const c=document.getElementById('c');c.width=w;c.height=h;g=c.getContext('2d');eval(js);return c.toDataURL('image/png').slice(22)},[a.w,a.h,a.js]);fs.writeFileSync(path.join(S,a.f),Buffer.from(d,'base64'))}
await br.close();console.log(L.length,'ok');process.exit(erro)})();
