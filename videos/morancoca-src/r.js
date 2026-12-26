const {chromium}=require('playwright'),{spawn}=require('child_process');
(async()=>{const [a,b,o]=process.argv.slice(2);const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>document.fonts.load('700 50px Fr'));
const g=t=>p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.95).split(',')[1]},t).then(s=>Buffer.from(s,'base64'));
if(o=='still'){const fs=require('fs');let i=0;for(const t of a.split(','))fs.writeFileSync(`s/${String(i++).padStart(2,'0')}.jpg`,await g(+t))}
else{const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});
for(let i=+a;i<+b;i++)if(!f.stdin.write(await g(i/30)))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();await new Promise(r=>f.on('close',r))}
await br.close()})()
