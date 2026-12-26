import numpy as np,wave,json
SR=48000;D=36.6;N=int(D*SR);S=[0,5,10.2,15.9,19.6,24.6,28.9];VO=[.4,.3,.3,.2,.3,.3,.35]
r=np.random.default_rng(1)
def rd(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
voice=np.zeros(N)
def add(b,x,t,g=1):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*g
for i in range(7):add(voice,rd(f'v/{i}.wav'),S[i]+VO[i])
voice*=.85/abs(voice).max()
fr=SR//30;n=N//fr;e=np.sqrt((voice[:n*fr].reshape(n,fr)**2).mean(1));e=np.clip(e/np.percentile(e,95),0,1)
e=np.where(e<.12,0,e);open('mouth.js','w').write('const MOUTH='+json.dumps([round(float(x),2) for x in e]))
f=lambda m:440*2**((m-69)/12)
def pluck(m,d=.7):
    t=np.arange(int(d*SR))/SR;h=sum(np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*(5+3*k))/k**1.2 for k in range(1,7));return h*np.minimum(1,t/.003)
def bass(m,d=.4):
    t=np.arange(int(d*SR))/SR;return np.tanh(1.6*np.sin(2*np.pi*f(m)*t))*np.exp(-t*5)*np.minimum(1,t/.005)
def noise(d,lo,hi):
    k=int(d*SR);F=np.fft.rfft(r.standard_normal(k));q=np.fft.rfftfreq(k,1/SR);F[(q<lo)|(q>hi)]=0;x=np.fft.irfft(F,k);return x/abs(x).max()
mus=np.zeros(N);b=60/116;CH=[(60,64,67,72),(57,60,64,69),(53,57,60,65),(55,59,62,67)];t0=0;bar=0
sh=noise(.07,6000,14000)*np.exp(-np.arange(int(.07*SR))/SR*60)
mel=[76,None,79,76,None,74,72,None, 72,None,76,72,None,71,69,None, 69,None,72,77,None,76,72,None, 74,None,71,74,None,79,78,79]
while t0<D-1.6:
    ch=CH[bar%4]
    for s in range(8):
        t=t0+s*b/2+(.02 if s%2 else 0)
        if t>D-1.5:break
        if s in(0,3,4,6,7):
            for j,m in enumerate(ch):add(mus,pluck(m),t+j*.009,.13)
        if s in(0,3,4):add(mus,bass(ch[0]-24),t,.34)
        add(mus,sh,t,.10 if s%2 else .05)
        m=mel[(bar%4)*8+s]
        if m and (bar//4)%2==0 or m and t>28.9:add(mus,pluck(m,.5),t,.13)
        if s in(2,6):add(mus,noise(.05,1200,5000)*np.exp(-np.arange(int(.05*SR))/SR*70),t,.13)
    t0+=4*b;bar+=1
for j,m in enumerate((48,60,64,67,72,76)):add(mus,pluck(m,1.4),D-1.35+j*.02,.2)
fx=np.zeros(N)
def pop(t,a=350,z=900,g=.3,d=.12):
    x=np.arange(int(d*SR))/SR;q=a+(z-a)*x/d;add(fx,np.sin(2*np.pi*np.cumsum(q)/SR)*np.exp(-x*22),t,g)
def nz(t,d,lo,hi,g):
    x=noise(d,lo,hi);k=len(x);x=x*np.minimum(1,np.arange(k)/(.06*SR))*np.minimum(1,np.arange(k)[::-1]/(.12*SR));add(fx,x,t,g)
v=[a+c for a,c in zip(S,VO)]
nz(.05,.4,300,2500,.12)
for t in(.8,1.42):pop(v[1]+t)
pop(v[1]+3.95,500,1400,.3)
for t in(1.74,2.0,2.27,3.0,3.2,3.45):pop(v[2]+t+.42,320,110,.4,.16)
nz(v[2]+3.95,1.05,500,3500,.13)
pop(S[3]+.45,200,90,.4);pop(S[3]+1.42,900,700,.25,.05)
d=1.95;x=np.arange(int(d*SR))/SR;q=95+60*np.minimum(1,x/.35)+7*np.sin(x*31);ph=2*np.pi*np.cumsum(q)/SR
mo=(sum(np.sin(ph*k)/k for k in range(1,14))*.4+noise(d,400,5000)*.5)*np.minimum(1,x/.12)*np.minimum(1,(d-x)/.2);add(fx,mo,S[3]+1.45,.26)
nz(v[4]+.15,1.1,800,4000,.07);nz(v[4]+1.6,2.4,250,2200,.15)
nz(v[5]+.05,.9,2500,9000,.07)
for i in range(16):add(fx,noise(.03,3000,9000)*np.exp(-np.arange(int(.03*SR))/SR*150),v[5]+1.15+i*.06,.09)
pop(v[5]+2.43,300,110,.45,.16);pop(v[5]+3.0,600,1100,.25)
nz(S[6],.45,300,3500,.16)
for j,m in enumerate((84,88,91,96)):add(fx,pluck(m,1),v[6]+.62+j*.05,.15)
env=np.convolve(np.abs(voice),np.ones(9600)/9600,'same');duck=1-.55*np.clip(env/.06,0,1)
mix=np.tanh((voice+mus*.62*duck+fx*.8)*1.05)
mix*=.92/abs(mix).max()
L=mix;w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((L*32767).astype('<i2').tobytes())
