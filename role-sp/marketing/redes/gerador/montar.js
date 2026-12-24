// SVG -> PNG transparente, e PDF da identidade
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),S=path.resolve(__dirname,'..');
(async()=>{const br=await chromium.launch(),p=await br.newPage();for(const f of fs.readdirSync(S+'/logo').filter(f=>f.endsWith('.svg'))){const s=fs.readFileSync(S+'/logo/'+f,'utf8'),[,,w,h]=s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number),W=f.startsWith('s')?1000:2400,H=Math.round(W*h/w);await p.setViewportSize({width:W,height:H});await p.setContent(`<style>body{margin:0}svg{display:block;width:${W}px}</style>${s}`);await p.screenshot({path:S+'/logo/'+f.replace('.svg','.png'),omitBackground:true})}
if(fs.existsSync(__dirname+'/identidade.html')){await p.goto('file://'+__dirname+'/identidade.html');await p.evaluate(()=>document.fonts.ready);await p.pdf({path:S+'/identidade.pdf',width:'297mm',height:'210mm',printBackground:true})}
if(fs.existsSync(__dirname+'/resumo.html')){await p.setViewportSize({width:1600,height:1200});await p.goto('file://'+__dirname+'/resumo.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:S+'/resumo.png'})}
await br.close()})()
