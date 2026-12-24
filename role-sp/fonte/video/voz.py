# apara silencio, nivela cada fala, grava n{i}.wav (24 kHz) e define a duracao das cenas
import json,wave,sys,numpy as np,soundfile as sf
F=json.load(open('../tts/falas.json'));mn=json.load(open('min.json'));D=[]
for i,t in enumerate(F):
    a,sr=sf.read(f'../tts/cb0-{i}.wav');h=sr//50;r=np.array([np.sqrt((a[k:k+h]**2).mean()) for k in range(0,len(a)-h,h)]);on=np.where(r>r.max()*.03)[0]
    a=a[max(0,on[0]*h-sr//25):min(len(a),on[-1]*h+sr//8)];v=a[abs(a)>.02];a=a*.09/np.sqrt((v**2).mean());a=np.tanh(a*1.1)/1.1;n=sr//100;a[:n]*=np.linspace(0,1,n);a[-n*4:]*=np.linspace(1,0,n*4)
    w=wave.open(f'n{i}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes((a*32767).astype(np.int16).tobytes());w.close()
    d=len(a)/sr;D.append(round(max(d+.7+(.3 if i==0 else 0)+(2.8 if i==len(F)-1 else 0),mn[i]),2))
json.dump(D,open('durs.json','w'));print(D,sum(D))
