// Refaz as duas imagens do app usadas na proposta. Precisa de Playwright e do ImageMagick (convert).
// Ordem: python3 fonte/build.py, node fonte/telas.js, python3 fonte/build.py
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),path=require('path'),{execFileSync}=require('child_process'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:1.6,colorScheme:'light'});
 for(const [i,h] of [[1,'inicio'],[2,'lugar-bar-exemplo']]){await p.goto('file://'+path.join(__dirname,'../prototipo/index.html')+'#'+h);await p.reload();await p.waitForTimeout(600);
  const f=path.join(__dirname,'telas/tela'+i);await p.screenshot({path:f+'.png'});execFileSync('convert',[f+'.png','-quality','82',f+'.webp']);fs.unlinkSync(f+'.png')}
 await b.close()})();
