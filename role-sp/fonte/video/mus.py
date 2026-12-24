import json,wave,numpy as np
C=json.load(open('cenas.json'));_F=json.load(open('../tts/falas.json'));[c.update(leg=_F[i]) for i,c in enumerate(C)];sr=48000;T=sum(c['dur'] for c in C);N=int(T*sr);rng=np.random.default_rng(3)
voz=np.zeros(N);t0=.35;leg=[]
for i,c in enumerate(C):
    w=wave.open(f'n{i}.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
    a=np.interp(np.arange(len(a)*2)/2,np.arange(len(a)),a);s=int(t0*sr);voz[s:s+len(a)]+=a[:max(0,N-s)];leg.append((t0,t0+len(a)/sr,c['leg']));t0+=c['dur']
# trilha própria: violão (corda pinçada) em levada de bossa, com chocalho
def corda(f,d,v):
    n=int(sr/f);b=rng.uniform(-1,1,n);b=np.convolve(b,np.ones(5)/5,'same');L=int(d*sr);o=np.empty(L);o[:n]=b
    for k in range(n,L,n):
        m=min(n,L-k);p=o[k-n:k];q=.5*(p+np.roll(p,1))*.994;o[k:k+m]=q[:m]
    o*=np.minimum(1,np.arange(L)[::-1]/(sr*.05));return o*v
H=lambda m:440*2**((m-69)/12)
AC=[(45,[60,64,67,71]),(50,[60,65,69,72]),(43,[59,65,69,74]),(48,[59,64,67,71])]  # Am7 Dm7 G7 Cmaj7
bt=60/92;mus=np.zeros(N+sr*3);cache={}
def tocar(t,m,v,d=1.6):
    s=int(t*sr)
    if s>=N: return
    if m not in cache: cache[m]=corda(H(m),d,1)
    x=cache[m]*v;mus[s:s+len(x)]+=x[:len(mus)-s]
t=0;k=0
while t<T:
    bx,ac=AC[k%4]
    for q in(0,2): tocar(t+q*bt,bx if q==0 else bx+7-12*(bx>46),.5)
    for q in(0,1.5,2.5,3.5):
        for j,m in enumerate(ac): tocar(t+q*bt+j*.008,m,.2)
    for q in range(8):
        s=int((t+q*bt/2)*sr);n=int(.05*sr)
        if s+n<N: mus[s:s+n]+=np.diff(rng.normal(size=n+1))*np.exp(-np.arange(n)/(sr*.012))*(.05 if q%2 else .025)
    t+=4*bt;k+=1
mus=mus[:N];mus/=abs(mus).max();voz*=.8/abs(voz).max()
env=np.convolve(abs(voz),np.ones(sr//5)/(sr//5),'same');duck=np.where(env>.012,1,0);duck=np.convolve(duck,np.ones(sr//3)/(sr//3),'same')
mus*=.30*(1-.68*duck);f=np.ones(N);f[:sr//2]=np.linspace(0,1,sr//2);f[-2*sr:]=np.linspace(1,0,2*sr)
x=voz+mus*f;print('pico',abs(x).max());x/=max(1,abs(x).max()/.95)
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
tc=lambda s:f'{int(s//3600):02d}:{int(s//60%60):02d}:{s%60:06.3f}'
open('vingou.vtt','w').write('WEBVTT\n\n'+'\n\n'.join(f'{tc(a)} --> {tc(b+.4)}\n{l}' for a,b,l in leg)+'\n')
