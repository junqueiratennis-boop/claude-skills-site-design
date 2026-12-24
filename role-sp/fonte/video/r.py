import json,subprocess,numpy as np
from PIL import Image,ImageDraw
from multiprocessing import Pool
C=json.load(open('cenas.json'));fps=25;W,H=1920,1080;SW,SH=440,940;X,Y=1286,70
for c in C:
    if c['img']==['s1']: c['img']=['alto']; c['fixo']=1
ac=0;NF=[];tot=0
for c in C: ac+=c['dur']*fps;n=round(ac)-tot;tot+=n;NF.append(n)
m=Image.new('L',(SW*2,SH*2),0);ImageDraw.Draw(m).rounded_rectangle((0,0,SW*2-1,SH*2-1),100,fill=255);M=(np.asarray(m.resize((SW,SH),Image.LANCZOS)).astype(np.float32)/255)[...,None]
e=lambda u:u*u*(3-2*u)
def tela(c):
    i=Image.open(c['img'][0]+'.png').convert('RGB');return np.asarray(i.resize((SW,round(i.height*SW/i.width)),Image.LANCZOS))
def quadro(i,k,B,T):
    c=C[i];n=NF[i];f=B.copy()
    if T is None: return f
    if T.shape[0]>SH+60:
        nav=round(66*SW/390);mx=T.shape[0]-SH
        u=0 if c.get('fixo') else e(min(1,max(0,(k-35)/(n-70))));y=int(round(u*mx));s=T[y:y+SH].copy();s[-nav:]=T[-nav:]
    else:
        s=np.full((SH,SW,3),255,np.uint8);h=min(SH,T.shape[0]);s[:h]=T[:h]
    dy=int(round((1-e(min(1,(k+1)/14)))*70)) if C[i-1]['img']!=c['img'] else 0
    r=f[Y:Y+SH,X:X+SW].astype(np.float32);f[Y:Y+SH,X:X+SW]=(r*(1-M)+s*M).astype(np.uint8)
    if dy:
        a=f[:, 1240:1790].copy();f[:,1240:1790]=B[5:6,5:6];f[dy:,1240:1790]=a[:H-dy]
    return f
L=lambda i:(np.asarray(Image.open(f'b{i}.png').convert('RGB')),tela(C[i]) if C[i]['img'] else None)
def cena(i):
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-c:v','libx264','-preset','veryfast','-crf','21','-threads','2','-pix_fmt','yuv420p',f'c{i}.mp4'],stdin=subprocess.PIPE)
    B,T=L(i);ant=None
    if i: b,t=L(i-1);ant=quadro(i-1,NF[i-1]-1,b,t).astype(np.float32)
    for k in range(NF[i]):
        f=quadro(i,k,B,T)
        if ant is not None and k<9: a=e((k+1)/10);f=(ant*(1-a)+f*a).astype(np.uint8)
        p.stdin.write(f.tobytes())
    p.stdin.close();return p.wait()
if __name__=='__main__':
    with Pool(4) as q: print(q.map(cena,range(len(C)),1))
    open('l.txt','w').write(''.join(f"file 'c{i}.mp4'\n" for i in range(len(C))))
    subprocess.run('ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -i mix.wav -c:v copy -af loudnorm=I=-16:TP=-1.5 -ar 48000 -c:a aac -b:a 128k -movflags +faststart -shortest vingou.mp4',shell=True,check=True)
