exec(open('bonecos.py').read())
T_=time.time();out,W,H,SP,A0,A1=sys.argv[1],*map(int,sys.argv[2:7]);passo=int(sys.argv[7]) if len(sys.argv)>7 else 1
def liso(h,r):
    m=mat(h,'cartao').copy();m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=r;m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.6;return m
CHAO=liso('#4d3b63',.22);CHAO2=liso('#2c2238',.14)
def pose(b,t,x):
    i=b['i'];f=t*8.2+i*.9;
    bal=abs(sin(f))*-.10+.04;L=b['L'];b['r'].location=(x,b.get('y',0),0);b['r'].rotation_euler=(0,0,.82);b['corpo'].location=(0,0,bal);b['corpo'].rotation_euler=(.07,0,sin(f)*.10);b['cab'].rotation_euler=(-.03,sin(f*.5+i)*.07,-.58+[.0,.22,-.2,.05][i])
    for s in(-1,1):
        g=f if s>0 else f+pi;h=(s*.23,0,1.72+bal);p=(s*.23,-sin(g)*.62,.17+max(0,cos(g))*.36);k=ik(h,(p[0],p[1]+.05,p[2]+.08),.80,(0,-1,.1));molda(L['p',s],[h,k,(p[0],p[1]+.05,p[2]+.08)])
        tilt=max(0,cos(g+1))*-.45+ (.25 if sin(g)>.75 else 0);L['sola',s].location=(p[0],p[1]-.09,p[2]);L['sola',s].rotation_euler=(tilt,0,0);L['meia',s].location=(p[0],p[1]-.09,p[2]-.10);L['meia',s].rotation_euler=(tilt,0,0)
        o=(s*.53,0,2.90+bal);m=(s*.74,sin(g)*.62-.12,1.86+bal+abs(sin(g))*.12);c=ik(o,m,.62,(s*.25,1,0));molda(L['b',s],[o,c,m]);cm=V(o).lerp(c,.92);molda(L['m',s],[o,V(o).lerp(c,.5),cm]);L['om',s].location=o;L['mao',s].location=(m[0],m[1],m[2]-.07);L['ded',s].location=(m[0]-s*.1,m[1]-.09,m[2]-.03)
# --- cenário em miniatura
caixa((0,2,-.1),(60,14,.2),CHAO,bv=.02);caixa((0,-4.2,-.16),(60,7,.2),CHAO2,bv=.02);caixa((0,-.95,-.04),(60,.25,.2),mat('#8a7f92','cartao'),bv=.03)
for k in range(-9,10):caixa((k*3.1,-2.6,-.055),(1.5,.17,.02),mat('#e2a92a','cartao'),bv=.005)
rd=random.Random(5);jan=luzmat('#ffc566',2.6);ap=mat('#241630','cartao')
x=-17
while x<19:
    w=rd.uniform(2.4,3.8);h=rd.uniform(4.6,9.5);y=rd.uniform(5.2,7.5);c=rd.choice(['#4b2a63','#5b3170','#3c2352','#6a3a6e']);caixa((x+w/2,y+1,h/2),(w-.1,2,h),mat(c,'cartao'));nx=int(w/.62)
    for a in range(nx):
        for b in range(int(h/.85)):
            caixa((x+w/2+(a-(nx-1)/2)*.6,y-.01,.8+b*.82),(.32,.06,.44),jan if rd.random()<.42 else ap,bv=.01)
    x+=w+.05
# boteco ao fundo
caixa((2.6,3.6,1.9),(7.2,1.6,3.8),mat('#a5281a','cartao'))
caixa((2.6,2.78,1.7),(6.2,.06,1.9),luzmat('#ffb84a',1.7),bv=.02)
for k in range(5):caixa((2.6+(k-2)*1.4,2.72,1.7),(.09,.09,2),mat('#5c1613','cartao'),bv=.01)
for k in range(12):
    o=caixa((-1.0+k*.655,2.35,3.05),(.65,1.0,.07),mat('#f3efe6' if k%2 else '#ffc935','pano'),bv=.02);o.rotation_euler=(.42,0,0)
for px in(-4.6,7.4):
    tubo([(px,1.2,0),(px,1.2,5.6),(px+.1,.9,6.1),(px+.3,.2,6.2)],.07,mat('#241c22','plast'));bola((px+.33,.1,6.1),(.3,.3,.14),luzmat('#ffe0a0',14));l=bpy.data.lights.new('p','POINT');l.energy=330;l.color=(1,.72,.38);l.shadow_soft_size=.3;o=bpy.data.objects.new('p',l);o.location=(px+.33,0,5.8);col.objects.link(o)
tubo([(-14+k*1.4,2.0,5.4-.35*abs(sin(k*pi/3+.2))) for k in range(21)],.015,mat('#120c10'))
for k in range(41):bola((-14+k*.7,2.0,5.12-.12*(k%2)),.075,luzmat(['#ffd36b','#ff8a5c','#ffe9b8'][k%3],9),seg=12)

area((-5,-9,8),(0,0,2),1050,(1,.93,.85),3.5);area((9,-6,5),(0,0,2),600,(.75,.85,1),4);area((-3,5,8),(0,0,3),1100,(.85,.6,1),2.5);area((5,4.5,8),(1,0,3),900,(1,.7,.45),2)
mundo('#4a2a6a',.8)
print('cenario',round(time.time()-T_,1));B=[boneco(q,i) for i,q in enumerate(['duda','teo','bia','caju'])]
for b,y in zip(B,(.1,.35,-.1,.25)):b['y']=y
print('bonecos',round(time.time()-T_,1),len(bpy.data.objects),flush=True);cam=camera(52,.8);ajusta(W,H,SP,.5)
for n in range(A0,A1,passo):
    f=f'{out}{n:04d}.jpg'
    if os.path.exists(f):continue
    t=.4+n/25;x0=-1.3+t*.95
    for b in B:pose(b,t,x0+(b['i']-1.5)*1.62);rosto(b,'D','n',(n+b['i']*31)%83<4,-.4)
    cx=-1.0+t*.75;olhar(cam,(cx,-12.2,3.1),(cx,0,2.3),(cx,-.3,3));grava(f)
