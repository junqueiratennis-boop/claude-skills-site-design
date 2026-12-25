import torch,time,glob,sys,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(glob.glob('/root/.cache/huggingface/hub/models--openbmb--VoxCPM2/snapshots/*')[0],load_denoiser=False,optimize=False);sr=m.tts_model.sample_rate
T='Tem noite que o bar enche. E tem noite que não aparece ninguém. A ideia do Vingou é simples: quem tá escolhendo o rolê encontra o seu bar.'
N={'v1':'Olha como o seu bar pode aparecer no Vingou.','v2':'A pessoa escolhe a região, e o que tá a fim: drinque, vinho, ou música ao vivo.','v3':'Toca no bar, e abre a ficha.',
'v4':'Você põe a sua foto, e conta o que tem hoje: atração, hora e entrada. A ficha muda na hora.','v5':'Depois, quem foi dá a nota. E pagar nunca muda a nota.','v6':'O Vingou tá em teste, e participar é grátis. Bora mostrar a sua casa?'}
for s in (1,2):
  for k,x in N.items():
    t=time.time();torch.manual_seed(s);w=m.generate(text=x,cfg_value=2.0,inference_timesteps=10,reference_wav_path='voz/n/vox_narra_2.wav',prompt_wav_path='voz/n/vox_narra_2.wav',prompt_text=T);sf.write(f'va/{k}_{s}.wav',w,sr);print(k,s,round(len(w)/sr,1),'em',round(time.time()-t),flush=True)
