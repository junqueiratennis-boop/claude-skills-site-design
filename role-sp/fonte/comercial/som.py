# trilha original sintetizada, efeitos e voz
import json,numpy as np,soundfile as sf
TL=json.load(open('tl.json'));SR=48000;T=TL['total'];N=int(T*SR);rng=np.random.default_rng(3);W=lambda k,i:TL[k]['w'][i]
voz=np.zeros(N)
for k in [f'c{i}' for i in range(1,8)]:
    y,r=sf.read(f'k_{k}.wav');n=int(len(y)*SR/r);y=np.interp(np.arange(n)*r/SR,np.arange(len(y)),y);y=y/np.sqrt((y[abs(y)>.02]**2).mean());a=int(TL[k]['a']*SR);m=min(n,N-a);voz[a:a+m]+=y[:m]
mus=np.zeros((N+SR*4,2));sfx=np.zeros((N+SR*4,2));H=lambda m:440*2**((m-69)/12);tt=lambda d:np.arange(int(d*SR))/SR
def por(b,t,x,v,p=0):
    s=int(t*SR)
    if 0<=s<N:m=min(len(x),len(b)-s);b[s:s+m,0]+=x[:m]*v*(1-max(0,p));b[s:s+m,1]+=x[:m]*v*(1+min(0,p))
def filt(z,lo,hi):
    f=np.fft.rfft(z);fr=np.fft.rfftfreq(len(z),1/SR);f*=1/(1+(fr/hi)**6)*(1-1/(1+(fr/lo)**6));return np.fft.irfft(f,len(z))
x=tt(.4);bumbo=np.sin(2*np.pi*(48*x+11*(1-np.exp(-x*32))/3.2))*np.exp(-x*9);bumbo[:200]+=rng.normal(size=200)*.12*np.linspace(1,0,200)
x=tt(.22);palma=filt(rng.normal(size=len(x)),900,6500)*(np.exp(-x*26)+.6*np.exp(-((x-.012)/.004)**2)+.6*np.exp(-((x-.024)/.004)**2));palma/=abs(palma).max()
x=tt(.07);chi=filt(rng.normal(size=len(x)),7000,16000)*np.exp(-x*70);chi/=abs(chi).max();x=tt(.2);chia=filt(rng.normal(size=len(x)),6500,15000)*np.exp(-x*17);chia/=abs(chia).max()
def baixo(f,d):x=tt(d);return np.tanh(1.6*(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)))*np.minimum(1,x*200)*np.exp(-x*3)*np.minimum(1,(d-x)*60)
def pluck(f,d=.55):x=tt(d);return sum(np.sin(2*np.pi*f*k*x*(1+.0006*k))*np.exp(-x*(5+4*k))/k for k in range(1,8))*np.minimum(1,x*600)
def pad(fs,d):x=tt(d);return sum(np.sin(2*np.pi*f*x*(1+dt)+k)*.5+.2*np.sin(4*np.pi*f*x*(1-dt)) for k,f in enumerate(fs) for dt in(-.003,.003))/len(fs)*np.minimum(1,x*2.5)*np.minimum(1,(d-x)*4)
BPM=118;q=60/BPM;AC=[(41,[60,64,67,72]),(43,[59,62,67,71]),(45,[60,64,69,72]),(40,[59,64,67,71])] # F G Am Em
drop=W('c2',3);ini=drop-np.ceil(drop/(4*q))*4*q;t=ini;k=0;fimm=TL['c7']['a']-.42;cor=[]
while t<T:
    bx,ac=AC[k%4];f1=t+4*q;cheio=t>=drop-.01 and t<fimm-.1
    if f1>0:por(mus,max(0,t),pad([H(a-12) for a in ac],4*q)[:int((f1-max(0,t))*SR)],.16)
    for s in range(16):
        u=t+s*q/4
        if u<0 or u>T-1.6 or (u>fimm and u<fimm+.9):continue
        if s in(0,3,6,8,11,14):
            for j,a in enumerate(ac[(s//3)%2::2]):por(mus,u+j*.008,pluck(H(a+(12 if s in(6,14) else 0))),.10 if cheio else .06,(-.4 if s%2 else .4))
        if cheio or u>fimm+.9:
            if s%4==0:por(mus,u,bumbo,.62)
            if s in(4,12):por(mus,u,palma,.26,.1)
            if s%4==2:por(mus,u,chia,.10,-.2)
            por(mus,u,chi,.06 if s%2 else .035,.3)
            if s in(0,3,6,10,12,14):por(mus,u,baixo(H(bx-0),q*.42),.30)
        elif u>1.0 and s%4==0:por(mus,u,bumbo,.28)
    t=f1;k+=1
def vush(t,d=.5,v=.16,lo=400,hi=5000):
    z=filt(rng.normal(size=int(d*SR)),lo,hi);e=np.sin(np.linspace(0,np.pi,len(z))**1.0)**2.2;z*=e;por(sfx,t-d/2,z/abs(z).max(),v)
def pop(t,f=620,v=.16,p=0):x=tt(.09);por(sfx,t,np.sin(2*np.pi*(f*x+f*2.2*x*x*4))*np.exp(-x*42),v,p)
def tum(t,v=.4):x=tt(.35);z=np.sin(2*np.pi*(70*x+7*(1-np.exp(-x*30))/3))*np.exp(-x*13);z[:600]+=filt(rng.normal(size=600),300,3000)*np.linspace(.6,0,600);por(sfx,t,z,v)
def sino(t,m=84,v=.1):x=tt(1.1);por(sfx,t,sum(np.sin(2*np.pi*H(m)*r*x)*np.exp(-x*g)*a for r,g,a in((1,4,1),(2.01,6,.5),(3.9,10,.25))),v)
s1=W('c1',4)-.12;s2=TL['c2']['a']-.28;s2b=TL['c2']['b']+.55;s3,s4,s5,s6=[TL[f'c{i}']['a']-.3 for i in(3,4,5,6)];s7=TL['c7']['a']-.42
[vush(x) for x in(s1,s2,s3,s4,s5+.15,s6+.15,s7+.45)];[pop(s1+.12+d,540+i*45,.15,(-1)**i*.4) for i,d in enumerate(sorted([0,.25,.12,.5,.72,.9,1.05,.4,.85]))]
tum(s2+.52,.5);vush(s2b+.1,.5,.12);[(pop(W('c3',i)-.1,700+90*j,.2),vush(W('c3',i)-.12,.3,.08)) for j,i in enumerate((0,1,2,4))]
[pop(W('c4',i)-.08,900-150*j,.16) for j,i in enumerate((1,3,6))]
b1,b2,b3,b4=W('c5',1)-.1,W('c5',3)-.1,W('c5',5)-.1,W('c5',8)-.12
for a in(b1-.02,b1+.26,b2,b2+.22,b3-.02,b3+.28,b4+.1):tum(a+.34,.34)
sino(b4+.46,84,.12);sino(b4+.54,88,.1)
c6=W('c6',3)-.1;[pop(c6+1.0*(1-(1-i/14)**.5),500+i*40,.07) for i in range(14)];sino(c6+.95,91,.09);tum(s7+.5,.5);sino(s7+1.0,79,.12);sino(s7+1.12,84,.12)
f=np.ones(N);f[-int(1.1*SR):]=np.linspace(1,0,int(1.1*SR));f[:1200]=np.linspace(0,1,1200)
mus=mus[:N]/abs(mus).max();w=int(.18*SR);en=np.convolve((abs(voz)>.12).astype(float),np.ones(w)/w,'same');d=np.clip(en*2.2,0,1);d=np.convolve(d,np.ones(4800)/4800,'same')
voz*=.115;y=voz[:,None]+(mus*.36*(1-.60*d[:,None])+sfx[:N]*.85*(1-.35*d[:,None]))*f[:,None];rm=lambda z:20*np.log10(np.sqrt((z**2).mean())+1e-9);i=d>.8
print('voz',round(rm(voz[i]),1),'fundo sob a voz',round(rm((y-voz[:,None])[i]),1),'pico',round(abs(y).max(),2));y=np.tanh(y*1.15)/1.0;y*=.93/abs(y).max();sf.write('mix.wav',y,SR)
