import torch,json,sys,time,soundfile as sf
torch.set_num_threads(2)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as M
m=M.from_pretrained(device='cpu');F=json.load(open('falas.json'));r=int(sys.argv[1])
for tk in (0,1):
    for i,x in enumerate(F):
        if i%2!=r: continue
        t=time.time();torch.manual_seed(11+tk*7+i)
        w=m.generate(x,language_id='pt',audio_prompt_path='ref.wav',exaggeration=.6,cfg_weight=.4,temperature=.75)
        sf.write(f'cb{tk}-{i}.wav',w.squeeze(0).cpu().numpy(),m.sr);print(tk,i,round(w.shape[-1]/m.sr,1),'s em',round(time.time()-t),flush=True)
