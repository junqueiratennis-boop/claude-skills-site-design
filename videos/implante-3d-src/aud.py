import numpy as np,wave,json
SR=48000;W=json.load(open('w.json'));r=np.random.default_rng(2);f=lambda m:440*2**((m-69)/12)
def rd(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
def noise(d,lo,hi):
    k=int(d*SR);F=np.fft.rfft(r.standard_normal(k));q=np.fft.rfftfreq(k,1/SR);F[(q<lo)|(q>hi)]=0;x=np.fft.irfft(F,k);return x/abs(x).max()
def fade(x,a,b):
    k=np.arange(len(x))/SR;return x*np.minimum(1,k/a)*np.minimum(1,k[::-1]/b)
def bell(m,d=1.6):
    t=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f(m)*t)+.35*np.sin(4*np.pi*f(m)*t)*np.exp(-t*4))*np.exp(-t*3)*np.minimum(1,t/.006)
EV={'A':[(2,'wh',.7),(2,'wh',3.2),(3,'scan',1.2),(4,'pop',1.0),(4,'wh',3.3),(5,'drill',1.0,1.2),(5,'drill',2.4,1.1),(5,'drill',3.8,1.4),(5,'water',.8,4.4),(6,'click',1.9),(6,'click',2.5),(6,'click',3.1),(6,'click',3.7),(6,'click',4.2),(7,'pop',.9),(7,'pop',2.2),(7,'pop',2.55),(7,'pop',2.9),(8,'ding',6.3),(9,'click',2.2),(10,'click',3.7),(10,'ding',4),(11,'pop',.9),(11,'pop',1.7),(11,'pop',2.4)],
'B':[(2,'wh',2.75),(2,'thud',3.9),(3,'low',1.15),(3,'thud',4.25),(4,'scan',.7),(4,'ding',2.2),(5,'wh',-.3),(5,'wh',2.8),(6,'drill',1.1,1.5),(6,'wh',2.7),(7,'click',2.9),(7,'wh',3.9),(8,'water',1,1.7),(9,'wh',.9),(9,'wh',2.3),(9,'pop',4),(9,'pop',4.25),(9,'pop',4.5),(9,'pop',4.75),(10,'wh',.6),(10,'click',3.1),(11,'low',1.45),(11,'pop',2.75),(11,'low',4.3),(11,'low',4.95),(12,'wh',-.3)]}
for X,name in(('A','A'),('B','seio')):
    st=[];t=0
    for i,L in enumerate(W[X]):st.append(t+.35);t+=.35+L['end']+(1.7 if i==len(W[X])-1 else .65)
    D=t;N=int(D*SR);v=np.zeros(N);m=np.zeros(N);x=np.zeros(N)
    def add(b,s,t,g=1):
        i=max(0,int(t*SR));s=s[:max(0,N-i)];b[i:i+len(s)]+=s*g
    for i in range(len(st)):add(v,rd(f'v/{X}{i}.wav'),st[i])
    v*=.85/abs(v).max()
    CH=[(57,60,64,71),(53,57,60,67),(48,55,64,67),(55,59,62,69)] if X=='A' else [(57,60,64,69),(52,59,62,67),(53,57,60,69),(55,59,62,66)]
    b=.62;T=0;bar=0
    while T<D-2:
        ch=CH[bar%4];d=8*b/2+.8;k=np.arange(int(d*SR))/SR
        p=sum(np.sin(2*np.pi*f(n)*k*(1+e))for n in ch for e in(-.0015,.0015));add(m,fade(p,.7,.8),T,.028)
        add(m,fade(np.sin(2*np.pi*f(ch[0]-12)*k),.05,1.2),T,.13)
        for s in range(8):add(m,bell(ch[[0,2,1,3,2,3,1,2][s]]+12),T+s*b/2,.05)
        T+=4*b;bar+=1
    add(m,bell(ch[0]+12,2)+bell(72,2)+bell(79,2),D-1.9,.06);m[-SR:]*=np.linspace(1,0,SR)
    for e in EV[X]:
        t=st[e[0]]+e[2];k=e[1];a=lambda d:np.arange(int(d*SR))/SR
        if k=='wh':add(x,fade(noise(.45,300,2600),.18,.25),t,.10)
        if k=='pop':q=a(.12);add(x,np.sin(2*np.pi*(420*q+2200*q*q))*np.exp(-q*28),t,.25)
        if k=='low':q=a(.22);add(x,np.sin(2*np.pi*(230*q-250*q*q))*np.exp(-q*14),t,.3)
        if k=='thud':q=a(.2);add(x,np.sin(2*np.pi*120*q)*np.exp(-q*25)+.3*noise(.2,1500,5000)*np.exp(-q*60),t,.4)
        if k=='click':q=a(.06);add(x,noise(.06,1800,7000)*np.exp(-q*110),t,.28)
        if k=='ding':add(x,bell(84)+bell(88)*.7,t,.10)
        if k=='scan':q=a(1.3);add(x,fade(np.sin(2*np.pi*(500*q+260*q*q)),.2,.4),t,.05)
        if k=='water':add(x,fade(noise(e[3],900,6000),.2,.4),t,.055)
        if k=='drill':
            q=a(e[3]);p=2*np.pi*(330*q);add(x,fade(sum(np.sin(p*j)/j for j in range(1,9))*.5+noise(e[3],1500,6000)*.3,.12,.18),t,.07)
    env=np.convolve(np.abs(v),np.ones(9600)/9600,'same');y=np.tanh(v+m*(1-.45*np.clip(env/.06,0,1))+x*.85);y*=.92/abs(y).max()
    w=wave.open(name+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());print(name,round(D,2))
