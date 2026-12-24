import torch,json,sys,time,soundfile as sf
torch.set_num_threads(2)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as M
m=M.from_pretrained(device='cpu');F=json.load(open('../duo/falas2.json'));r=int(sys.argv[1]);only=sys.argv[3:];sd=int(sys.argv[2])
P={'duda':('r_duda.wav',.75,.35),'bia':('r_bia.wav',.8,.35),'teo':('r_teo.wav',.75,.35),'caju':('r_caju.wav',.75,.35),'narra':('ref.wav',.6,.4)}
for i,(k,q,x) in enumerate(F):
    if (only and k not in only) or i%2!=r: continue
    t=time.time();torch.manual_seed(sd+i);p,e,c=P[q]
    w=m.generate(x,language_id='pt',audio_prompt_path=p,exaggeration=e,cfg_weight=c,temperature=.75)
    sf.write(f'../duo/{k}.wav',w.squeeze(0).cpu().numpy(),m.sr);print('PRONTO',k,round(w.shape[-1]/m.sr,1),round(time.time()-t),flush=True)
