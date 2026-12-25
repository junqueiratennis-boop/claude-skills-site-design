import json,sys,glob,soundfile as sf,numpy as np
E=json.loads(sys.argv[1]) if len(sys.argv)>1 else {};t=.35;F={}
for i in range(1,7):
    k=f'v{i}';y,sr=sf.read(f'va/{k}_{E.get(k,1)}.wav');e=np.abs(y)>.012;a,b=np.argmax(e),len(y)-np.argmax(e[::-1]);y=y[max(0,a-int(.03*sr)):b+int(.08*sr)]
    sf.write(f'va/c_{k}.wav',y,sr);F[k]=dict(a=round(t,3),b=round(t+len(y)/sr,3));t+=len(y)/sr+{1:.6,2:.6,3:1.0,4:1.3,5:1.0,6:.3}[i]
json.dump(dict(falas=F,total=round(t+1.3,2)),open('va/tl.json','w'));print(F,t+1.3)
