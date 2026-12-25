# trilha original, sintetizada, com a voz por cima
import json,wave,numpy as np,soundfile as sf
from math import gcd
TL=json.load(open('tl.json'));F=TL['falas'];SR=48000;T=TL['total'];N=int(T*SR);rng=np.random.default_rng(5)
voz=np.zeros(N)
for k,f in F.items():
    y,r=sf.read(f'c_{k}.wav');n=int(len(y)*SR/r);y=np.interp(np.arange(n)*r/SR,np.arange(len(y)),y) if r!=SR else y
    a=int(f['a']*SR);m=min(len(y),N-a);voz[a:a+m]+=y[:m]
mus=np.zeros(N+SR*4);sfx=np.zeros(N+SR*4);H=lambda m:440*2**((m-69)/12)
def corda(f,d):
    n=int(SR/f);b=np.convolve(rng.uniform(-1,1,n),np.ones(4)/4,'same');L=int(d*SR);o=np.empty(L);o[:n]=b
    for k in range(n,L,n): m=min(n,L-k);p=o[k-n:k];o[k:k+m]=(.5*(p+np.roll(p,1))*.994)[:m]
    return o*np.minimum(1,np.arange(L)[::-1]/(SR*.05))/abs(o).max()
CH={}
def por(b,t,x,v):
    s=int(t*SR)
    if 0<=s<N: m=min(len(x),len(b)-s);b[s:s+m]+=x[:m]*v
def nota(t,m,v,d=1.2):
    if m not in CH: CH[m]=corda(H(m),d)
    por(mus,t,CH[m],v)
tt=lambda d:np.arange(int(d*SR))/SR;ru=lambda d:rng.normal(size=int(d*SR))
x=tt(.45);surdo=np.sin(2*np.pi*(62*x+9*(1-np.exp(-x*28))/28*6))*np.exp(-x*8)
x=tt(.09);cho=np.diff(ru(.09),prepend=0)*np.exp(-x*46)*.35
x=tt(.14);pand=(np.diff(ru(.14),prepend=0)*.25+np.sin(2*np.pi*6300*x)*.18)*np.exp(-x*30);x=tt(.12);tapa=np.sin(2*np.pi*(260*x-300*x*x))*np.exp(-x*34)
x=tt(.07);tam=(np.sin(2*np.pi*820*x)+.5*np.sin(2*np.pi*1290*x))*np.exp(-x*62)
AC=[(45,[60,64,67,71]),(50,[60,65,69,72]),(43,[59,65,69,74]),(48,[59,64,67,71])]
TAM=[1,0,1,0,1,1,0,1,0,1,0,1,0,1,1,0]
def samba(a,b,niv,bpm=112): # niv 1 violao, 2 +chocalho/surdo, 3 cheio com cavaco
    q=60/bpm;t=a;k=0
    while t<b-.05:
        bx,ac=AC[k%4]
        for p in(0,2):
            if t+p*q<b: nota(t+p*q,bx if p==0 else bx+7,.42)
        for p in(0,.75,1.5,2.5,3.25):
            if t+p*q<b: [nota(t+p*q+j*.006,m,.13) for j,m in enumerate(ac)]
        for s in range(16):
            u=t+s*q/4
            if u>=b: break
            if niv>=2: por(mus,u,cho,.2 if s%4 in(0,3) else .1)
            if niv>=2 and s%8==4: por(mus,u,surdo,.62)
            if niv>=2 and s%8==0: por(mus,u,surdo,.3)
            if niv>=3:
                por(mus,u,pand,.3 if s%4==0 else .14)
                if s%4==2: por(mus,u,tapa,.3)
                if TAM[s]: por(mus,u,tam,.1);[nota(u+j*.004,m+12,.075,.5) for j,m in enumerate(ac)]
        t+=4*q;k+=1
def plim(t,f=880,v=.16): x=tt(.22);por(sfx,t,np.sin(2*np.pi*f*x)*np.exp(-x*20)+.5*np.sin(2*np.pi*f*1.5*np.maximum(0,x-.06))*np.exp(-x*16)*(x>.06),v)
def vush(t,v=.13):
    n=int(.5*SR);z=ru(.5);e=np.sin(np.linspace(0,np.pi,n))**2;f=np.fft.rfft(z);fr=np.fft.rfftfreq(n,1/SR);f*=np.exp(-((np.log(fr+1)-np.log(900))/.7)**2);z=np.fft.irfft(f,n);por(sfx,t-.25,z/abs(z).max()*e,v)
def clink(t): x=tt(.6);[por(sfx,t,np.sin(2*np.pi*f*x)*np.exp(-x*11),.07) for f in(2350,3170,4410)]
def grilo(a,b):
    x=tt(.16);g=np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*34*x)>0)*np.sin(np.pi*x/.16);u=a
    while u<b: por(sfx,u,g,.045);por(sfx,u+.2,g,.045);u+=.95
def publico(a,b,v):
    n=int((b-a)*SR);z=rng.normal(size=n);f=np.fft.rfft(z);fr=np.fft.rfftfreq(n,1/SR);f*=np.exp(-((np.log(fr+1)-np.log(520))/.6)**2);z=np.fft.irfft(f,n);z/=abs(z).max();e=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(SR*.4));por(sfx,a,z*e*(1+.35*np.sin(np.arange(n)/SR*5)),v)

L=lambda k,x=0:F[k]['a']+(F[k]['b']-F[k]['a'])*x
[vush(L(k)-.25) for k in('v2','v3','v4','v5','v6')]
samba(0,L('v2')-.25,1);samba(L('v2')-.25,L('v4')-.25,2);samba(L('v4')-.25,L('v6')-.25,3);samba(L('v6')-.25,T-1.2,3)
[plim(t,f,.12) for t,f in((L('v2',.22),880),(L('v2',.6),990),(L('v2',.76),1100),(L('v2',.9),1240),(L('v3',.45),990),(L('v4',.2),1100),(L('v4',.85),1240),(L('v5')+1,1320))]
for j,mm in enumerate([48,60,64,67,72,76]): nota(T-1.2+j*.03,mm,.26)
mus=mus[:N];sfx=sfx[:N];mus/=max(1e-6,abs(mus).max());f=np.ones(N);f[-int(.7*SR):]=np.linspace(1,0,int(.7*SR));f[:2400]=np.linspace(0,1,2400)
box=lambda z,n:np.convolve(z,np.ones(n)/n,'same') if n<2 else (np.cumsum(np.pad(z,(n,0)))[n:]-np.cumsum(np.pad(z,(n,0)))[:-n])/n
d=np.clip(box((box(abs(voz),9600)>.008).astype(float),14400),0,1);voz*=.8/abs(voz).max()
y=voz+mus*f*.42*(1-.78*d)+sfx*f*(1-.65*d);y*=.94/max(.94,abs(y).max());sf.write('mix.wav',y,SR);print('som ok',T)
