# tempos das cartelas do vídeo de donos, a partir da linha do tempo nova; grava também o áudio p4
import json,subprocess as S
B=json.load(open('../duo/tl.json'))['B'];c=B['cortes'];f=B['falas'];C=json.load(open('cartelas.json'))
seg=[(c[2]+.1,c[3]-.15),(c[4]+.1,c[6]-.15),(c[6]+.35,B['total'])]
def u(t):
    s=0
    for a,b in seg:
        if t<=b: return max(s,s+t-a)
        s+=b-a
p=lambda k,q:f[k]['a']+(f[k]['b']-f[k]['a'])*q
T=[0,p('d2',.02),p('d4',0)-.1,p('d4',.52),p('d5',0)-.1,p('d5',.42),p('d6',0)-.1,p('d6',.62),f['d6']['b']+.15]
t=[0]+[round(u(x),2) for x in T[1:]];print(t,seg)
X=C['p4'];X[1]['t']=max(1.1,t[1]);[X[i].__setitem__('t',t[i]) for i in range(2,9)]
json.dump(C,open('cartelas.json','w'));n=len(seg)
fl=';'.join(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st={b-a-.12:.2f}:d=0.12[a{i}]' for i,(a,b) in enumerate(seg))+';'+''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1,loudnorm=I=-15:TP=-1.5,aresample=48000[a]'
S.run(['ffmpeg','-y','-v','error','-i','../duo/mixB.wav','-filter_complex',fl,'-map','[a]','-c:a','aac','-b:a','160k','../duo/p4.mp4'],check=True)
