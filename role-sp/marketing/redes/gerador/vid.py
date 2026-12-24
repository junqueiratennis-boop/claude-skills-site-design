import json,sys,subprocess as S;from PIL import Image
v=sys.argv[1];folha=len(sys.argv)>2;C=json.load(open('cartelas.json'))[v];A='../duo/'+v+'.mp4';dur=float(S.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',A]));N=int(dur*25)
B=[[Image.open(f'o/cart/{v}-{i:02d}-{q}.png').convert('RGB') for q in(0,1)] for i in range(len(C))];AP={};cache={}
def app(c,s):
    k,a,r=c['app'];L=AP.setdefault(k,json.load(open(f'../demo/{k}.json')));u=L[max(0,min(len(L)-1,int(a+s*r)))]
    if u not in cache:
        i=Image.open('../demo/'+u).convert('RGB');cache[u]=i.resize((500,int(i.height*500/i.width)),Image.LANCZOS)
    return cache[u]
def quadro(n):
    t=n/25;i=max(j for j,c in enumerate(C) if t>=c['t']-1e-6);c=C[i];s=t-c['t'];im=B[i][int(t*6)%2].copy()
    if 'app' in c:
        a=app(c,s).crop((0,0,500,770));im.paste((29,18,19),(278,698,802,1492));im.paste(a,(290,710))
    k=1+.07*max(0,1-s*25/4)+.012*min(s,3)
    w,h=int(1080/k),int(1920/k);return im.resize((1080,1920),Image.BILINEAR,box=((1080-w)/2,(1920-h)/2,(1080+w)/2,(1920+h)/2))
if folha:
    o=Image.new('RGB',(12*200,356))
    for k in range(12):o.paste(quadro(int((k+.6)*N/12)).resize((198,352)),(k*200,0))
    o.save(f'F{v}.png')
else:
    f=S.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','25','-i','-','-i',A,'-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','20','-threads','1','-pix_fmt','yuv420p','-c:a','copy','-shortest','-movflags','+faststart',v+'.mp4'],stdin=S.PIPE)
    for n in range(N):f.stdin.write(quadro(n).tobytes())
    f.stdin.close();f.wait();print(v,dur)
