# retícula de impressão a partir da foto real; e máscara de falha de tinta
import numpy as np;from PIL import Image,ImageOps,ImageFilter
def ret(src,out,crop,w,h,tinta,papel,cel=11,gam=1.0,cut=1):
    i=ImageOps.fit(Image.open('f/'+src).convert('L').crop(crop),(w,h),Image.LANCZOS);i=ImageOps.autocontrast(i.filter(ImageFilter.GaussianBlur(1.5)),cutoff=cut);a=(np.asarray(i)/255.)**gam
    y,x=np.mgrid[0:h,0:w];t=np.pi/4;u=(x*np.cos(t)+y*np.sin(t))/cel;v=(-x*np.sin(t)+y*np.cos(t))/cel
    s=(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))/4+.5
    m=np.clip((s-a)*cel*.9+.5,0,1)[...,None]
    Image.fromarray((np.array(papel)*(1-m)+np.array(tinta)*m).astype('uint8')).save('f/'+out,quality=90)
K=(29,18,19);R=(211,42,24);Y=(255,201,53);P=(244,240,232)
ret('rua.jpg','r_rua.jpg',(330,290,1024,680),1080,760,K,Y,10,.75)
ret('fechando.jpg','r_fechando.jpg',(230,40,1024,768),1080,1920,K,(150,30,17),13,.8)
ret('show.jpg','r_show.jpg',(0,330,400,610),1080,720,K,R,10,.5)
ret('croquete.jpg','r_croquete.jpg',(40,90,690,640),1080,900,K,Y,10,.8)
rng=np.random.default_rng(4)
def ru(w,h,s):
    return np.asarray(Image.fromarray((rng.random((h//s+2,w//s+2))*255).astype('uint8')).resize((w,h),Image.BICUBIC))/255.
n=.5*ru(1080,1920,3)+.3*ru(1080,1920,9)+.2*ru(1080,1920,60);f=rng.random((1920,1080))
al=np.clip((n-.2)*11,0,1);al=np.where((f>.9985),0.2,al);Image.fromarray(np.dstack([np.zeros((1920,1080,3),'uint8'),(al*255).astype('uint8')])).save('f/falha.png')

i=Image.open('f/show.jpg').convert('RGB').crop((20,330,270,683));i=ImageOps.autocontrast(i,cutoff=.5).point(lambda v:int(255*(v/255)**.6));i.resize((1000,1412),Image.LANCZOS).save('f/maos.jpg',quality=90)
ret('antena.jpg','r_antena.jpg',(560,250,1023,685),1080,1080,K,Y,14,.8,1);ret('croquete.jpg','d_croquete.jpg',(330,90,690,450),1080,1080,K,Y,14,.8);ret('show.jpg','d_show.jpg',(60,330,330,600),1080,1080,K,R,14,.5);ret('rua.jpg','d_rua.jpg',(330,340,670,680),1080,1080,K,P,14,.7);ret('augusta.jpg','d_augusta.jpg',(170,120,560,510),1080,1080,K,R,14,.6)
