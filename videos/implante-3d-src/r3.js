const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');
(async()=>{const [X,a,b,o]=process.argv.slice(2);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage({viewport:{width:400,height:400}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,400)));
await p.goto('file://'+__dirname+'/'+X+'.html');await p.evaluate(()=>Promise.all([document.fonts.load('700 50px Fr'),document.fonts.load('600 50px Fr')]));
const g=t=>p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.94).split(',')[1]},t).then(s=>Buffer.from(s,'base64'));
if(o=='still'){fs.mkdirSync('s'+X,{recursive:true});let i=0;const t0=Date.now();for(const t of a.split(',')){const[k,v]=t.split(':');const T=v===undefined?+k:await p.evaluate(([k,v])=>TL[k].start+TL[k].vo+v,[+k,+v]);fs.writeFileSync(`s${X}/${String(+b+i++).padStart(2,'0')}.jpg`,await g(T))}console.log('s/frame',(Date.now()-t0)/1000/i,'dur',await p.evaluate(()=>TL[TL.length-1].end))}
else{const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','24','-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});
for(let i=+a;i<+b;i++)if(!f.stdin.write(await g(i/24)))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();await new Promise(r=>f.on('close',r))}
await br.close()})()
