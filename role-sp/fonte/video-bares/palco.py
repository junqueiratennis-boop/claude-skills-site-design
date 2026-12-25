# monta palco.html a partir da página de verdade: a página roda num quadro, o palco só anima
import json,re
R='/home/user/claude-skills-site-design/role-sp/'
h=open(R+'bares/index.html').read()
# Bar Exemplo (fictício) ganha ficha própria só no vídeo
ex={'id':'bar-exemplo','nome':'Bar Exemplo','tipo':'boteco, fictício','g':'boteco','regiao':'x','bairro':'Pinheiros','endereco':'Endereço fictício','conhecido_por':'Casa inventada para mostrar a ficha.','fontes':[],'conferido':'','cat':'x','foto':{'autor':'','url':'x'}}
h=h.replace("BARES.find(x=>'#'+x.id===location.hash)","[...BARES,"+json.dumps(ex,ensure_ascii=False)+"].find(x=>'#'+x.id===location.hash)")
h=h.replace('fotos/${b.id}.jpg" alt=""><span>','fotos/${b.id==="bar-exemplo"?"exemplo":b.id}.jpg" alt=""><span>').replace('loading="lazy"','')
h=h.replace("if(foto)URL.revokeObjectURL(foto);foto=URL.createObjectURL(b);","foto=URL.createObjectURL(b);").replace('</style>','::-webkit-scrollbar{display:none}*{caret-color:transparent;outline:0!important}:focus,:focus-visible{box-shadow:none!important}.ficha{border:0!important;border-radius:14px!important}</style>',1)
h=h.replace("const semFoto=","window.poeFoto=u=>{foto=u;$('#ft').textContent='Trocar foto';ficha()};const semFoto=")
h=h.replace('type="time"','type="text"').replace('<p class="sem">Ainda sem nota</p>','<p class="sem">${b.id==="bar-exemplo"?"Nota 9,0":"Ainda sem nota"}</p>')
a='<p>${b.horario?';assert h.count(a)==1;h=h.replace(a,'<p${b.id==="bar-exemplo"?" hidden":""}>${b.horario?')
open('va/pag.html','w').write(h)
c=json.load(open(R+'dados/bares.json'));aut=[]
for x in [b['foto']['autor'] for b in c]+['Steve Mays','Fabio Goveia']:
    if x not in aut:aut.append(x)
logo=re.search(r'<svg viewBox="0 0 30 30".*?</svg>',h)[0]
open('va/palco.html','w').write('''<!DOCTYPE html><meta charset=utf-8><style>
@font-face{font-family:LG;src:url(lg.woff2)}@font-face{font-family:A;src:url(asap.woff2);font-weight:100 900}
@font-face{font-family:S;src:url(sans.woff2)}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:A;color:#fff;background:#d32a18}
#t{position:absolute;left:60px;top:70px;width:960px;height:370px;transform-origin:0 0}#t div{font:200px/1 LG;text-transform:uppercase;white-space:nowrap;position:absolute;left:0;transform-origin:0 0}
#f{position:absolute;left:140px;top:470px;width:800px;height:1090px;border:16px solid #1d1213;border-radius:70px;overflow:hidden;background:#fff}
iframe{border:0;width:390px;height:538px;transform-origin:0 0;transform:scale(1.9693);display:block}
#d{position:absolute;width:96px;height:96px;margin:-48px;border-radius:50%;background:#ffc935;border:7px solid #1d1213;opacity:0}
#l{position:absolute;left:0;right:0;top:1592px;text-align:center}#l span{display:inline-block;background:#ffc935;color:#1d1213;font-weight:700;font-size:50px;line-height:1.15;padding:16px 32px;border-radius:18px;max-width:960px}
#n{position:absolute;left:40px;right:40px;top:1722px;text-align:center;white-space:nowrap;font-size:27px;font-weight:500}
.lg{font:italic 900 100px/1 S;display:inline-flex;align-items:flex-end}.lg b{font-weight:900;color:#ffc935;margin:0 .015em 0 .03em}.lg svg{width:1em;height:.98em;margin-right:-.1em;margin-bottom:.1em;overflow:visible}
#m{position:absolute;left:0;right:0;top:1782px;text-align:center}#m .lg{font-size:78px}
#fim{position:absolute;inset:0;background:#d32a18;display:none;text-align:center}#fim .lg{font-size:230px;margin-top:430px}
#fim h1{font:230px/1 LG;text-transform:uppercase;color:#ffc935;margin-top:90px}#fim h2{font:700 56px A;margin-top:30px}#fim p{position:absolute;left:70px;right:70px;bottom:70px;font-size:23px;line-height:1.4}
</style><div id=t></div><div id=f><iframe id=p src=pag.html></iframe></div><div id=d></div><div id=l></div><div id=n>Prévia em teste. Casas ainda não parceiras. Fotos ilustrativas. Voz sintética.</div><div id=m><span class=lg>LOGO<span>in<b>GO</b>u</span></span></div>
<div id=fim><span class=lg>LOGO<span>in<b>GO</b>u</span></span><h1>Mostre a sua casa</h1><h2>Em teste. Participar é grátis.</h2><p>Voz sintética. Bar Exemplo é fictício. Fotos ilustrativas do Flickr, CC BY 2.0, cortadas: AUTORES.</p></div>
'''.replace('LOGO',logo).replace('AUTORES',', '.join(aut)))
