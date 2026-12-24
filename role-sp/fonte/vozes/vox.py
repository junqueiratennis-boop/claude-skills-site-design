import torch,sys,time,glob,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
S=glob.glob('/root/.cache/huggingface/hub/models--openbmb--VoxCPM2/snapshots/*')[0]
D={'duda':'Brazilian Portuguese from São Paulo, young woman, 26, warm casual voice, chatting with friends, spontaneous, smiling, natural conversational pace',
'narra':'Male voice. A Brazilian man from São Paulo, 38 years old, deep low-pitched voice, relaxed and friendly, talking to a friend, natural conversational pace, Brazilian Portuguese'}
T={'duda':'Ó, da última vez eu escolhi, e o lugar tava vazio. Peraí, vou olhar no Vingou. Nota nove, e subindo! Tem samba às nove!',
'narra':'Tem noite que o bar enche. E tem noite que não aparece ninguém. A ideia do Vingou é simples: quem tá escolhendo o rolê encontra o seu bar.'}
t=time.time();m=VoxCPM.from_pretrained(S,load_denoiser=False,optimize=False);print('carregou',round(time.time()-t),flush=True)
for s in map(int,sys.argv[2:]):
  for q in sys.argv[1].split(','):
    t=time.time();torch.manual_seed(s);w=m.generate(text=f'({D[q]}){T[q]}',cfg_value=2.0,inference_timesteps=10);sr=m.tts_model.sample_rate
    sf.write(f'../voz/n/vox_{q}_{s}.wav',w,sr);print(q,s,round(len(w)/sr,1),'s em',round(time.time()-t),flush=True)
