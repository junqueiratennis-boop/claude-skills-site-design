import torch,time,glob,soundfile as sf
torch.set_num_threads(3)
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(glob.glob('/root/.cache/huggingface/hub/models--openbmb--VoxCPM2/snapshots/*')[0],load_denoiser=False,optimize=False);sr=m.tts_model.sample_rate
T='Tem noite que o bar enche. E tem noite que não aparece ninguém. A ideia do Vingou é simples: quem tá escolhendo o rolê encontra o seu bar.'
N={'c1':'Sexta, oito da noite. E o grupo só responde: tanto faz.','c2':'Então, abre o Vingou.','c3':'Drinque, vinho, boteco, ou música ao vivo.','c4':'De tarde, de noite, ou de madrugada.','c5':'Junta o lugar, a hora, e a turma. Pronto: rolê montado.','c6':'Depois, quem foi dá a nota. E pagar nunca muda a nota.','c7':'Vingou. Bora decidir o rolê?'}
for s in (1,2):
  for k,x in N.items():
    t=time.time();torch.manual_seed(s);w=m.generate(text=x,cfg_value=2.0,inference_timesteps=10,reference_wav_path='voz/n/vox_narra_2.wav',prompt_wav_path='voz/n/vox_narra_2.wav',prompt_text=T);sf.write(f'com/{k}_{s}.wav',w,sr);print(k,s,round(len(w)/sr,1),'em',round(time.time()-t),flush=True)
