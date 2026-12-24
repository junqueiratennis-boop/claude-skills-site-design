import sys,glob,torch,librosa,numpy as np
from pathlib import Path
from chatterbox.models.voice_encoder import VoiceEncoder
ve=VoiceEncoder();ve.load_state_dict(torch.load(glob.glob('/root/.cache/huggingface/hub/models--ResembleAI--chatterbox/snapshots/*/ve.pt')[0],map_location='cpu',weights_only=True));ve.eval()
e=lambda f:ve.embeds_from_wavs([librosa.load(f,sr=16000)[0]],sample_rate=16000).mean(0)
R={'duda':e('../voz/n/vox_duda_1.wav'),'narra':e('../voz/n/vox_narra_2.wav')}
for f in sys.argv[1:]:
    x=e(f);print(f.split('voz/')[-1],{k:round(float(x@r/np.linalg.norm(x)/np.linalg.norm(r)),2) for k,r in R.items()})
