import sys,librosa,numpy as np
for f in sys.argv[1:]:
    y,sr=librosa.load(f,sr=16000);f0,v,_=librosa.pyin(y,fmin=65,fmax=400,sr=sr);s=12*np.log2(f0[v]/np.nanmedian(f0[v]));print(f.split('/')[-1],'F0 %.0f Hz'%np.nanmedian(f0[v]),'variação %.1f st'%np.nanstd(s),'faixa %.1f st'%(np.nanpercentile(s,95)-np.nanpercentile(s,5)),'%.1fs'%(len(y)/sr))
