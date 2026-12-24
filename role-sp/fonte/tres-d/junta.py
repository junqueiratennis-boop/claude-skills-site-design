# põe a cena 3D na moldura de cartaz do vídeo 2 e emenda com o fechamento
import glob,subprocess as S,json,io
from PIL import Image
c=json.load(open('../duo/tl.json'))['A']['cortes'];Q=[Image.open(f).convert('RGB').resize((1080,900),Image.LANCZOS) for f in sorted(glob.glob('w/q*.png'))]
seg0=c[6]-.4-(c[2]+.45)   # trecho 1 do p2
ini=c[5]-(c[2]+.45);dur=len(Q)*.12
S.run(f'ffmpeg -y -v error -ss {ini+.45} -t {min(dur,seg0-ini-.45)} -i ../duo/p2.mp4 -r 25 m_%03d.png',shell=True,check=True)
F=sorted(glob.glob('m_*.png'));N=int(dur*25)
fim=seg0+(c[7]-.4-(c[6]+.4))
f=S.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','25','-i','-','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','a.mp4'],stdin=S.PIPE)
for n in range(N):
    im=Image.open(F[min(n,len(F)-1)]).convert('RGB');im.paste(Q[min(len(Q)-1,n//3)],(0,490));f.stdin.write(im.tobytes())
f.stdin.close();f.wait()
A='../duo/altoA.wav';e=S.run
e(f'ffmpeg -y -v error -ss {fim} -i ../duo/sp2.mp4 -an -r 25 -c:v libx264 -crf 19 -pix_fmt yuv420p b.mp4',shell=True,check=True)
db=float(S.check_output('ffprobe -v error -show_entries format=duration -of csv=p=0 b.mp4',shell=True));T0=c[7]+.35
e(['ffmpeg','-y','-v','error','-i','a.mp4','-i','b.mp4','-i',A,'-filter_complex',f'[0:v][1:v]concat=n=2:v=1:a=0[v];[2:a]atrim={c[5]}:{c[5]+N/25},asetpts=PTS-STARTPTS,afade=t=in:d=0.1,afade=t=out:st={N/25-.15}:d=0.15[x];[2:a]atrim={T0}:{T0+db},asetpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=0:a=1[a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','teste-3d.mp4'],check=True)
