# corta silêncio, acha as palavras e monta a linha do tempo: tl.py '{"c1":2}'
import subprocess,json,sys,re,unicodedata,difflib,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
E=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
X=dict(c1='Sexta oito da noite E o grupo só responde tanto faz',c2='Então abre o Vingou',c3='Drinque vinho boteco ou música ao vivo',c4='De tarde de noite ou de madrugada',c5='Junta o lugar a hora e a turma Pronto rolê montado',c6='Depois quem foi dá a nota E pagar nunca muda a nota',c7='Vingou Bora decidir o rolê')
G=dict(c1=.5,c2=1.35,c3=.6,c4=.75,c5=1.0,c6=.75,c7=0);n=lambda w:re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',w.lower()).encode('ascii','ignore').decode()).replace('8','oito')
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4);t=.35;o={};R=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
for k,x in X.items():
    f=f'{k}_{E.get(k,1)}.wav';y,sr=sf.read(f);e=np.abs(y)>.012;a,b=np.argmax(e),len(y)-np.argmax(e[::-1]);y=y[max(0,a-int(.03*sr)):b+int(.08*sr)];sf.write(f'k_{k}.wav',y,sr);d=len(y)/sr
    ex=[n(w) for w in x.split()];s,_=m.transcribe(R(f'k_{k}.wav'),language='pt',word_timestamps=True,initial_prompt='Vingou, rolê, boteco.');rc=[(n(w.word),w.start) for q in s for w in q.words];W=[None]*len(ex)
    for i,j,c in difflib.SequenceMatcher(None,ex,[r[0] for r in rc],autojunk=False).get_matching_blocks():
        for q in range(c):W[i+q]=rc[j+q][1]
    achou=sum(w is not None for w in W);W[0]=0 if W[0] is None else W[0];K=[i for i,w in enumerate(W) if w is not None];W=[float(np.interp(i,K+([len(W)] if K[-1]<len(W) else []),[W[q] for q in K]+[d])) for i in range(len(W))]
    print(k,round(d,2),f'{achou}/{len(ex)}',' '.join(r[0] for r in rc),[round(w,2) for w in W]);o[k]=dict(a=round(t,3),b=round(t+d,3),w=[round(t+w,3) for w in W]);t+=d+G[k]
o['total']=round(t+2.2,2);json.dump(o,open('tl.json','w'));print('total',o['total'])
