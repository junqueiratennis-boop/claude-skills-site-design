from PIL import Image
P='posts/post-';g=['09-data','08-votacao','07-cidade','06-teve','05-vazio','04-donos','03-comofunciona-1','02-tantofaz','01-abertura','03-comofunciona-2','03-comofunciona-3','03-comofunciona-4']
o=Image.new('RGB',(6*408,1020+720),'#888')
for k,n in enumerate(g):o.paste(Image.open(f'o/{P}{n}.png').convert('RGB').resize((400,500)),((k%6)*408,(k//6)*510))
r=['capas-videos/capa-02-tantofaz','capas-videos/capa-04-donos','capas-videos/capa-05-vazio','modelos/story-1-hoje-tem-exemplo','modelos/story-2-cumpriu-exemplo','modelos/post-circuito-exemplo']
for k,n in enumerate(r):
    i=Image.open(f'o/{n}.png').convert('RGB');o.paste(i.resize((400,int(i.height*400/1080))),(k*408,1022))
o.save('v.png')
D=Image.new('RGB',(5*300,300),'white')
import glob
for k,f in enumerate(sorted(glob.glob('o/perfil/d*.png'))):D.paste(Image.open(f).convert('RGB').crop((0,420,1080,1500)).resize((290,290)),(k*300,5))
D.save('d.png')
