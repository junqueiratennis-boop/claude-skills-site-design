import json,subprocess,numpy as np
from PIL import Image,ImageDraw
from multiprocessing import Pool
C=json.load(open('cenas.json'));fps=25;W,H=1920,1080;SW,SH=440,940;X,Y=1286,70
Q=[json.load(open(f'q{i}.json')) for i in range(len(C)-1)]+[None]
ac=0;NF=[];tot=0
for c in C: ac+=c['dur']*fps;n=round(ac)-tot;tot+=n;NF.append(n)
m=Image.new('L',(SW*2,SH*2),0);ImageDraw.Draw(m).rounded_rectangle((0,0,SW*2-1,SH*2-1),100,fill=255);M=(np.asarray(m.resize((SW,SH),Image.LANCZOS)).astype(np.float32)/255)[...,None]
e=lambda u:u*u*(3-2*u)
_c={}
def tela(p):
    if p not in _c:
        _c.clear();a=np.asarray(Image.open(p).resize((SW,round(1688*SW/780)),Image.LANCZOS));t=a[:SH];t=np.concatenate([a[:SH-70],a[-70:]]) if a.shape[0]>SH else t;_c[p]=t
    return _c[p]
def quadro(i,k,B):
    f=B.copy()
    if Q[i]:
        s=tela(Q[i][min(k,len(Q[i])-1)]);r=f[Y:Y+SH,X:X+SW].astype(np.float32);f[Y:Y+SH,X:X+SW]=(r*(1-M)+s*M).astype(np.uint8)
    return f
L=lambda i:np.asarray(Image.open(f'b{i}.png').convert('RGB'))
def cena(i):
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-c:v','libx264','-preset','veryfast','-crf','21','-threads','2','-pix_fmt','yuv420p',f'c{i}.mp4'],stdin=subprocess.PIPE)
    B=L(i);ant=quadro(i-1,NF[i-1]-1,L(i-1)).astype(np.float32) if i else None
    for k in range(NF[i]):
        f=quadro(i,k,B)
        if ant is not None and k<8: a=e((k+1)/9);f=(ant*(1-a)+f*a).astype(np.uint8)
        p.stdin.write(f.tobytes())
    p.stdin.close();return p.wait()
if __name__=='__main__':
    print('sobra de gravacao',[len(q)-n for q,n in zip(Q,NF) if q])
    with Pool(4) as q: print(q.map(cena,range(len(C)),1))
    open('l.txt','w').write(''.join(f"file 'c{i}.mp4'\n" for i in range(len(C))))
    subprocess.run('ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -i mix.wav -c:v copy -af loudnorm=I=-16:TP=-1.5 -ar 48000 -c:a aac -b:a 160k -movflags +faststart -shortest vingou.mp4',shell=True,check=True)
