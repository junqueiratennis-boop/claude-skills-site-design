# linha do tempo: apara e nivela as vozes, calcula cortes e envelope da boca
import json,os,numpy as np,soundfile as sf
FA=json.load(open('falas2.json'));SR=48000;est=lambda t:.075*len(t);V={}
for k,q,t in FA:
    if os.path.exists(k+'.wav'):
        a,sr=sf.read(k+'.wav');h=sr//50;r=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);on=np.where(r>r.max()*.05)[0];a=a[max(0,on[0]*h-sr//40):min(len(a),on[-1]*h+sr//9)]
        v=a[abs(a)>.02];a=np.tanh(a*.1/np.sqrt((v**2).mean()));a=np.interp(np.arange(int(len(a)*SR/sr))*sr/SR,np.arange(len(a)),a);n=SR//100;a[:n]*=np.linspace(0,1,n);a[-3*n:]*=np.linspace(1,0,3*n)
    else: a=np.zeros(int(est(t)*SR));print('falta',k)
    V[k]=a
d=lambda k:len(V[k])/SR
def monta(cenas,fim):
    t=0;cortes=[];pos={}
    for ini,itens,saida in cenas:
        cortes.append(round(t,2));t+=ini
        for k,gap in itens: pos[k]=t;t+=d(k)+gap
        t+=saida
    f={}
    for k,a in pos.items():
        x=V[k];h=SR//25;e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x),h)]);e=np.clip((e/ (np.percentile(e,92)+1e-6))**.8,0,1);e=np.where(e<.16,0,e);f[k]=dict(a=round(a,3),b=round(a+d(k),3),env=[round(float(v),2) for v in e])
    return dict(falas=f,cortes=cortes,total=round(t+fim,2))
A=lambda anda:monta([(1.1,[('a0',.5)],0),(.3,[('a1',.05),('a2',.05),('a3',0)],1.35),(.8,[('a4',0)],1.2),(.45,[('a5',.6),('a6',.3),('a7',0)],.7),(.3,[('a8',.05),('a9',0)],.7),(anda,[],0),(2.1,[('a10',.15),('a11',0)],1.2),(.95,[('a12',0)],0)],1.9)
base=A(3)['total'];TA=A(max(2.4,3+45-base));print('A',TA['total'],TA['cortes'],round(TA['cortes'][6]-TA['cortes'][5],2))
TB=monta([(.6,[('d0',0)],.9),(.4,[('d1',0)],.9),(.4,[('d2',0)],1.0),(.4,[('d3',0)],1.1),(.4,[('d4',0)],1.0),(.35,[('d5',0)],.8),(.7,[('d6',0)],0)],2.4)
f=TB['falas']['d0'];TB['meio']=round(f['a']+(f['b']-f['a'])*.47,2);print('B',TB['total'],TB['cortes'],TB['meio'])
json.dump(dict(A=TA,B=TB),open('tl.json','w'));np.savez('vozes.npz',**V)
