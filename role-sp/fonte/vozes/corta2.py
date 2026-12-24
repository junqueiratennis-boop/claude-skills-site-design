import subprocess,re,unicodedata,difflib,wave,sys,os,json,numpy as np
from faster_whisper import WhisperModel
F={k:t for k,_,t in json.load(open('../duo/falas3.json'))}
J=[('n/vox_duda_1',['a4','a5','a6']),('n/vox_narra_2',['d0','d1']),('f/teo_2',['a1','a8']),('f/bia_1',['a2','a9','a11']),('f/caju_2',['a3','a10'])]
n=lambda s:re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFD',s.lower().replace('nove','9')).encode('ascii','ignore').decode().replace('-',' ')).split()
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
R=lambda f,r:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(r),'-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
def S(k,y):
    w=wave.open(f'../duo/{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(48000);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes());w.close()
for f,ks in J:
    y=R(f+'.wav',48000);seg,_=m.transcribe(R(f+'.wav',16000),language='pt',word_timestamps=True);rec=[(x,w) for s in seg for w in s.words for x in n(w.word)]
    exp=[(x,k) for k in ks for x in n(F[k])];mp={}
    for a,b,c in difflib.SequenceMatcher(None,[x for x,_ in exp],[x for x,_ in rec],autojunk=False).get_matching_blocks():
        for i in range(c):mp[a+i]=b+i
    I={k:[rec[mp[i]][1] for i,(x,q) in enumerate(exp) if q==k and i in mp] for k in ks}
    e=np.sqrt(np.array([(y[i:i+480]**2).mean() for i in range(0,len(y)-480,480)]));sm=np.convolve(e,np.ones(6)/6,'same')
    def vale(lo,hi): lo,hi=int(max(0,lo)*100),int(hi*100);return (lo+int(np.argmin(sm[lo:hi])))/100
    c=[0 if I[ks[0]][0].start<.45 and rec[0][0]==n(F[ks[0]])[0] else vale(I[ks[0]][0].start-.3,I[ks[0]][0].start+.05)]
    for a,b in zip(ks,ks[1:]): c.append(vale(I[a][-1].end-.15,I[b][0].start+.15))
    c.append(len(y)/48000);print(f,[(k,round(b-a,2)) for k,a,b in zip(ks,c,c[1:])],'nível nos cortes',[round(float(sm[min(len(sm)-1,int(x*100))]/sm.max()),3) for x in c[1:-1]])
    for k,a,b in zip(ks,c,c[1:]): S(k,y[int(a*48000):int(b*48000)])
for k,f in dict(a0='a0_1',a7='a7_2',d2='d2_1',d3='d3_1',d4='d4_2',d5='d5_1',d6='d6_1',a12='a12_1').items(): S(k,R(f'h/{f}.wav',48000))
for k in [k for f,ks in J for k in ks]: print(k,'|',' '.join(s.text for s in m.transcribe(R(f'../duo/{k}.wav',16000),language='pt')[0]))
