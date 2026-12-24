# trilha e efeitos originais, sintetizados: python trilha.py A|B
import json,sys,wave,numpy as np
fl=sys.argv[1];TL=json.load(open('tl.json'))[fl];Vz=np.load('vozes.npz');SR=48000;T=TL['total'];N=int(T*SR);rng=np.random.default_rng(5);c=TL['cortes']+[T]
voz=np.zeros(N);[voz.__setitem__(slice(int(f['a']*SR),int(f['a']*SR)+len(Vz[k][:N-int(f['a']*SR)])),Vz[k][:N-int(f['a']*SR)]) for k,f in TL['falas'].items()]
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
[vush(b) for b in c[1:-1]]
E=lambda k:TL['falas'][k]['a'];F=lambda k:TL['falas'][k]['b']
if fl=='A':
    for j in range(4): plim(.5+j*.75,[740,660,740,590][j],.1)
    for j,(t,m) in enumerate([(0,57),(.8,60),(1.6,59),(2.4,55),(3.2,57)]): nota(t,m,.22)
    [plim(E(k)-.2,700+90*i,.1) for i,k in enumerate(('a1','a2','a3'))];[plim(F('a3')+.1+j*.085,520+j*45,.06) for j in range(9)]
    grilo(c[2]+.3,c[3]-.2);samba(c[3]+.25,E('a6')-.1,1);samba(E('a6')-.1,c[5],2);plim(E('a6')+.3,1040,.12);plim(E('a7')+.25,1240,.12);plim(E('a8')+.3,1040,.1);plim(E('a9')+.3,1170,.1)
    samba(c[5],c[7]+.5,3);publico(c[6],c[7],.09);clink(c[6]+1.2);cor=c[7]
else:
    m=TL['meio'];samba(0,m,3);publico(0,m,.1);grilo(m+.3,c[1]-.2);samba(c[1],c[3],2);plim(c[1]+2,1040,.12);samba(c[3],c[4],3);publico(c[3],c[4],.07);clink(c[3]+.7);plim(c[3]+1.75,1240,.13);samba(c[4],c[5],1);plim(c[4]+.6,620,.09);samba(c[5],c[6],2);samba(c[6],T-1.2,3);cor=c[6]+(T-c[6])*.55
for j,mm in enumerate([48,60,64,67,72,76]): nota((cor+.45 if fl=='A' else T-1.2)+j*.03,mm,.26)
mus=mus[:N];sfx=sfx[:N];mus/=max(1e-6,abs(mus).max());f=np.ones(N);f[-int(.7*SR):]=np.linspace(1,0,int(.7*SR));f[:2400]=np.linspace(0,1,2400)
box=lambda z,n:np.convolve(z,np.ones(n)/n,'same') if n<2 else (np.cumsum(np.pad(z,(n,0)))[n:]-np.cumsum(np.pad(z,(n,0)))[:-n])/n
d=np.clip(box((box(abs(voz),9600)>.008).astype(float),14400),0,1);voz*=.8/abs(voz).max()
y=voz+mus*f*.42*(1-.78*d)+sfx*f*(1-.65*d);y*=.94/max(.94,abs(y).max());w=wave.open(f'mix{fl}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
FA={k:t for k,_,t in json.load(open('falas2.json'))};tc=lambda s:f'{int(s//3600):02d}:{int(s//60%60):02d}:{s%60:06.3f}'
open(f'leg{fl}.vtt','w').write('WEBVTT\n\n'+'\n\n'.join(f"{tc(f['a'])} --> {tc(f['b']+.15)}\n{FA[k]}" for k,f in TL['falas'].items())+'\n');print(fl,'ok',T)
