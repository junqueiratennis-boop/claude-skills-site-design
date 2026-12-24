import torch,time,glob,os,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(glob.glob('/root/.cache/huggingface/hub/models--openbmb--VoxCPM2/snapshots/*')[0],load_denoiser=False,optimize=False);sr=m.tts_model.sample_rate
def g(o,x,s,**k):
    o=f'../voz/f/{o}_{s}.wav'
    if os.path.exists(o):return
    t=time.time();torch.manual_seed(s);w=m.generate(text=x,cfg_value=2.0,inference_timesteps=10,**k);sf.write(o,w,sr);print(o,round(len(w)/sr,1),'s em',round(time.time()-t),flush=True)
B='Brazilian Portuguese from São Paulo, '
O={'teo':(B+'male voice, young man, 24, bright and playful, excited, talking to friends','E aí, gente, onde vai ser hoje? Fechou, tô dentro!'),
'bia':(B+'female voice, woman, 27, soft low voice, laid-back and ironic, talking to friends','Ah, pra mim tanto faz. Já tô me arrumando! Você de novo, Duda!'),
'caju':(B+'male voice, man, 32, deep low-pitched voice, cheerful, laughing tone, talking to friends','Escolhe você, Duda! E semana que vem, quem escolhe?')}
for s in (1,2):
    for q,(d,x) in O.items(): g(q,f'({d}){x}',s)
D={'a0':'Sexta-feira, sete da noite, e ninguém decide nada!','a4':'Ó, da última vez eu escolhi, e o lugar tava vazio.','a5':'Peraí, vou olhar no Vingou.','a6':'Nota nove, e subindo! Tem samba às nove!','a7':'E quem foi, falou que a casa cumpre.'}
N={'d0':'Tem noite que o bar enche. E tem noite que não aparece ninguém.','d1':'A ideia do Vingou é simples: quem tá escolhendo o rolê encontra o seu bar.','d2':'Você conta o que vai ter hoje: samba às nove da noite, entrada trinta reais.','d3':'Aí quem foi, confirma que você cumpriu. E isso vira confiança.','d4':'A nota caiu? Você vê o motivo, conserta, e responde o cliente.','d5':'O perfil é grátis. E pagar nunca muda a nota.','d6':'O Vingou tá em teste. Monta o seu perfil, e mostra que a sua casa continua boa.','a12':'Vingou. Qual vai ser o rolê?'}
for k,x in D.items(): g(k,x,1,reference_wav_path='../voz/n/vox_duda_1.wav')
for k,x in N.items(): g(k,x,1,reference_wav_path='../voz/n/vox_narra_2.wav')
