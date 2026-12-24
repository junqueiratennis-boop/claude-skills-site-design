import torch,time,glob,os,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(glob.glob('/root/.cache/huggingface/hub/models--openbmb--VoxCPM2/snapshots/*')[0],load_denoiser=False,optimize=False);sr=m.tts_model.sample_rate
def g(o,x,s,**k):
    o=f'../voz/h/{o}_{s}.wav'
    if os.path.exists(o):return
    t=time.time();torch.manual_seed(s);w=m.generate(text=x,cfg_value=2.0,inference_timesteps=10,**k);sf.write(o,w,sr);print(o,round(len(w)/sr,1),'s em',round(time.time()-t),flush=True)
B='Brazilian Portuguese from São Paulo, '
O={'teo':(B+'male voice, young man, 24, bright and playful, excited, talking to friends','E aí, gente, onde vai ser hoje? Fechou, tô dentro!'),
'bia':(B+'female voice, woman, 27, soft low voice, laid-back and ironic, talking to friends','Ah, pra mim tanto faz. Já tô me arrumando! Você de novo, Duda!'),
'caju':(B+'male voice, man, 32, deep low-pitched voice, cheerful, laughing tone, talking to friends','Escolhe você, Duda! E semana que vem, quem escolhe?')}
for k,x,r,p in (('a2','Ah, pra mim, tanto faz.','bia_1',O['bia'][1]),('a9','Já tô me arrumando!','bia_1',O['bia'][1]),('a11','Você de novo, Duda!','bia_1',O['bia'][1]),('a3','Escolhe você, Duda!','caju_2','Gostei! '+O['caju'][1])):
    g(k,x,1,reference_wav_path=f'../voz/f/{r}.wav',prompt_wav_path=f'../voz/f/{r}.wav',prompt_text=p);g(k,x,2,reference_wav_path=f'../voz/f/{r}.wav')
