# python monta.py p1|p2 saida.mp4 — põe as cenas 3D na moldura de cartaz e as telas reais do app no celular
import json,subprocess as S,sys,os
from PIL import Image,ImageDraw
q,out=sys.argv[1:3];T=json.load(open('../duo/tl.json'))['A'];C=T['cortes'];F=T['falas'];q3,q4=[json.load(open(f'../demo/{k}.json')) for k in('q3','q4')]
SEG=[(0,C[2]-.42)] if q=='p1' else [(C[2]+.45,C[6]-.4),(C[6]+.4,C[7]-.4)]
CEN=[('sala',0,C[1]),('trio',C[1],C[2]),('vazio',C[2]+.45,C[3]),('app',C[3],C[4]),('fechou',C[4],C[5]),('rua',C[5],C[6]),('samba',C[6]+.4,C[7])]
W,H=1080,900;falta=set()
def tela(t):
    a6,a7=F['a6']['a'],F['a7']['a']
    L,i=(q3,21+int(max(0,t-a6)*30)) if t<a7-.1 else (q4,int((t-a7+.1)*30))
    return Image.open('../demo/'+L[min(i,len(L)-1)]).convert('RGB')
def quadro(t):
    for n,a,b in CEN:
        if a-1e-6<=t<b-1e-6:break
    k=int((t-a)*25+1e-4);f=f'c_{n}/{k:04d}.jpg'
    while not os.path.exists(f) and k>0:falta.add(f);k-=1;f=f'c_{n}/{k:04d}.jpg'
    if not os.path.exists(f):falta.add(f);return None
    im=Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS)
    if n=='app':
        x0,y0,x1,y1=[v*m for v,m in zip(json.load(open(f[:-3]+'json')),(W,H,W,H))]
        if y0<H:
            w,h=round((x1-x0)*2),round((y1-y0)*2);te=tela(t).resize((w,h),Image.LANCZOS);ma=Image.new('L',(w,h),0);ImageDraw.Draw(ma).rounded_rectangle((0,0,w-1,h-1),44,fill=255)
            # só pinta onde o render mostra a tela branca, para o selo continuar na frente
            big=im.resize((W*2,H*2),Image.LANCZOS);px,py=round(x0*2),round(y0*2);rec=big.crop((px,py,px+w,py+h));mi=rec.split();import PIL.ImageChops as K
            mn=K.darker(K.darker(mi[1],mi[2]),mi[0]).point(lambda v:max(0,min(255,(v-120)*3)));lim=Image.new('L',(w,h),255);ImageDraw.Draw(lim).rectangle((150,200,w,h),fill=0)
            ma=K.multiply(ma,K.lighter(mn,K.invert(lim)));big.paste(te,(px,py),ma);im=big.resize((W,H),Image.LANCZOS)
    return im
base=S.Popen(['ffmpeg','-v','error','-i',f'../duo/{q}.mp4','-f','rawvideo','-pix_fmt','rgb24','-r','25','-'],stdout=S.PIPE)
o=S.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','25','-i','-','-i',f'../duo/{q}.mp4','-map','0:v','-map','1:a','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',out],stdin=S.PIPE)
n=0
while True:
    b=base.stdout.read(1080*1920*3)
    if len(b)<1080*1920*3:break
    t=n/25;r=None
    for a,z in SEG:
        if t<z-a-1e-6:r=a+t;break
        t-=z-a
    if r is not None:
        im=quadro(r)
        if im:g=Image.frombytes('RGB',(1080,1920),b);g.paste(im,(0,490));b=g.tobytes()
    o.stdin.write(b);n+=1
o.stdin.close();o.wait();print(q,n,'quadros; faltando',len(falta),sorted(falta)[:3])
