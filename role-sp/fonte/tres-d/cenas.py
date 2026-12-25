# python cenas.py cena W H amostras ini fim [passo]   cenas: sala trio vazio app fechou samba
exec(open('bonecos.py').read());import json
from bpy_extras.object_utils import world_to_camera_view
CENA,W,H,SP,A0,A1=sys.argv[1],*map(int,sys.argv[2:7]);PASSO=int(sys.argv[7]) if len(sys.argv)>7 else 1
TL=json.load(open('../duo/tl.json'))['A'];FA=TL['falas'];CO=TL['cortes'];E1=lambda k:FA[k]['a'];Fi=lambda k:FA[k]['b']
INI=dict(sala=CO[0],trio=CO[1],vazio=CO[2]+.45,app=CO[3],fechou=CO[4],samba=CO[6]+.4)[CENA]
sm=lambda x:(lambda x:x*x*(3-2*x))(max(0,min(1,x)));mix=lambda a,b,k:a+(b-a)*k;pop=lambda x:0 if x<=0 else 1 if x>=1 else 1+2.2*(x-1)**3+1.2*(x-1)**2
def fala(k,t):
    f=FA[k]
    if t<f['a'] or t>f['b']:return 0
    i=int((t-f['a'])*12.5)*2;return max(f['env'][i:i+2] or [0])
def boca(ks,t,bom=True,calmo=None):
    v=max(fala(k,t) for k in ks) if ks else 0;L=('f','d','D') if bom else ('t','o','q');return (calmo or L[0]) if v<.18 else L[1] if v<.6 else L[2]
FONT={k:bpy.data.fonts.load(os.path.abspath(k+'.ttf')) for k in('sansita','asap')}
def letra(t,p,s,m,f='sansita',ex=.03,pai=None):
    c=bpy.data.curves.new('x','FONT');c.body=t;c.font=FONT[f];c.size=s;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ex;c.bevel_depth=.006 if f=='sansita' else 0;o=bpy.data.objects.new('x',c);col.objects.link(o);o.location=p;o.rotation_euler=(pi/2,0,0);return fim(o,m,pai)
def tinta(h):
    k=('tinta',h)
    if k not in M:
        m=mat(h,'cartao').copy();q=m.node_tree.nodes['Principled BSDF'];q.inputs['Roughness'].default_value=.85;q.inputs['Coat Weight'].default_value=0;q.inputs['Specular IOR Level'].default_value=.1;M[k]=m
    return M[k]
def parede(h,f=.12):
    m=tinta(h).copy();q=m.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=cor(h);q.inputs['Emission Strength'].default_value=f;return m
def balao(t,p,s=.42,h='#ffffff',tc='#1d1213',bico=-1):
    r=bpy.data.objects.new('bal',None);col.objects.link(r);r.location=p;o=letra(t,(0,-.095,0),s,tinta(tc),'asap',.008,r);bpy.context.view_layer.update();w=o.dimensions.x+s*1.2;hh=s*1.75;caixa((0,0,0),(w,.18,hh),tinta(h),r,min(.085,hh*.2))
    if bico:
        x=bico*w*.18;vs=[(x-.16,-.07,-hh*.42),(x+.16,-.07,-hh*.42),(x+bico*.12,-.03,-hh*.5-s*.6),(x-.16,.07,-hh*.42),(x+.16,.07,-hh*.42),(x+bico*.12,.03,-hh*.5-s*.6)];me=bpy.data.meshes.new('b');me.from_pydata(vs,[],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]);fim(o:=bpy.data.objects.new('b',me),tinta(h),r);col.objects.link(o)
    r.scale=(0,0,0);return r
def esc(o,k):
    k=max(k,.0001);o.scale=(k,)*3
def mostra(o,v):
    o.hide_render=not v
    for c in o.children_recursive:c.hide_render=not v
def corpo(b,loc,rz,cab=(0,0,0),tr=(.03,0,0),mE=(-.72,-.1,1.85),mD=(.72,-.1,1.85),pernas='pe',cot=None):
    L=b['L'];b['r'].location=loc;b['r'].rotation_euler=(0,0,rz);b['corpo'].rotation_euler=tr;b['cab'].rotation_euler=cab
    for s,m in((-1,mE),(1,mD)):
        o=V((s*.53,0,2.90));m=V(m);d=m-o
        if d.length>1.22:m=o+d.normalized()*1.22
        c=ik(o,m,.62,cot or (s*.8,.5,-.5));molda(L['b',s],[o,c,m]);molda(L['m',s],[o,o.lerp(c,.5),o.lerp(c,.92)]);L['om',s].location=o;e=(m-c).normalized();q=m+e*.07;L['mao',s].location=q;L['mao',s].rotation_euler=(-e).to_track_quat('Z','Y').to_euler();L['ded',s].location=q+V((-s*.1,-.08,.03))
        for k in('p','sola','meia'):L[k,s].hide_render=pernas is None
        if pernas=='senta':
            molda(L['p',s],[(s*.23,0,1.74),(s*.30,-1.05,1.86),(s*.29,-.92,1.0)]);z=(s*.29,-1.0,.95)
        elif pernas=='pe':molda(L['p',s],[(s*.23,0,1.72),(s*.27,-.06,1.0),(s*.27,.05,.25)]);z=(s*.28,-.09,.17)
        if pernas:L['sola',s].location=z;L['sola',s].rotation_euler=(0,0,s*.15);L['meia',s].location=(z[0],z[1],z[2]-.10);L['meia',s].rotation_euler=(0,0,s*.15)
def fone(b,h='#ffc935'):
    r=bpy.data.objects.new('fone',None);col.objects.link(r);r.parent=b['r'];caixa((0,0,0),(.40,.07,.74),mat(h,'plast'),r,.05);caixa((0,-.04,0),(.35,.012,.68),luzmat('#f6f1e8',.9),r,.01);caixa((0,-.047,.22),(.35,.008,.24),luzmat('#ffc01e',.9),r,.004);caixa((0,-.047,-.10),(.27,.008,.09),luzmat('#d32a18',.9),r,.004);caixa((-.03,-.047,.03),(.21,.008,.04),luzmat('#3a2a2c',.5),r,.004);bola((.11,.042,.27),(.045,.02,.045),mat('#1d1213','liso'),r,16);b['fone']=r;return r
def segura(b,p,rot=(-.25,0,.25)):b['fone'].location=(p[0]-.02,p[1]-.13,p[2]+.20);b['fone'].rotation_euler=rot
def liso(h,r=.25):
    m=mat(h,'cartao').copy();q=m.node_tree.nodes['Principled BSDF'];q.inputs['Roughness'].default_value=r;q.inputs['Coat Weight'].default_value=.4;return m
pisca=lambda n,i:(n+i*31)%83<4
AM=['duda','teo','bia','caju'];ult=[]
def bar(aceso):
    ZL=6.15 if aceso else 7.0;pa=liso('#7c2218' if aceso else '#39404f',.5);es=mat('#5b2a14' if aceso else '#2c313c','plast');fr=mat('#e0912c' if aceso else '#5d6675','plast')
    caixa((0,4.4,5),(26,.2,11),pa,bv=.01);caixa((0,0,-.1),(26,12,.2),liso('#5a2a1c' if aceso else '#2b303c',.18),bv=.01)
    tj=mat('#8f2c1f' if aceso else '#434b5b','cartao')
    for l in range(16):
        for c in range(24):
            if (l*7+c*5)%4==0:caixa(((c-12)*1.05+(l%2)*.5,4.28,.6+l*.58),(.95,.06,.5),tj,bv=.03)
    cs=['#d32a18','#ffc935','#2f7d5b','#5aa9d6','#f3efe6'] if aceso else ['#4a5262','#566070','#3f4654']
    for z in(3.0,4.25):
        caixa((-3.1,4.0,z),(5.2,.6,.10),es)
        for k in range(12):
            h=cs[k%len(cs)];x=-5.4+k*.42;bola((x,3.95,z+.36),(.13,.13,.34),mat(h,'liso'),seg=20);bola((x,3.95,z+.76),(.05,.05,.22),mat(h,'liso'),seg=12)
    # balcão comprido
    caixa((0,-.75,1.0),(CX[1]-CX[0],.7,2.0),es,bv=.05);caixa((0,-.72,1.62) if 0 else ((CX[0]+CX[1])/2,-.72,1.98),(CX[1]-CX[0]+.3,1.05,.14),fr,bv=.05)
    for k in range(int((CX[1]-CX[0])/.8)):caixa((CX[0]+.5+k*.8,-1.12,.95),(.62,.05,1.5),fr if aceso else mat('#4a5160','plast'),bv=.03)
    tubo([(-12+k*1.2,3.0,ZL-.5*abs(sin(k*pi/3+.2))) for k in range(21)],.02,mat('#120c10'))
    for k in range(41):bola((-12+k*.6,3.0,ZL-.32-.2*(k%2)),.10,luzmat(['#ffd36b','#ff7a4c','#ffe9b8'][k%3],10) if aceso else mat('#6a7282','liso'),seg=12)
if CENA=='sala':
    par=[liso('#7a2a3c',.5),liso('#8d3448',.5)]
    for k in range(-14,15):caixa((k*.8,1.9,5),(.8,.2,11),par[k%2],bv=.004)
    caixa((0,-1,-.1),(26,8,.2),liso('#4b1f2c',.2),bv=.01);caixa((0,1.75,.2),(26,.1,.4),mat('#f0dcc0','plast'))
    o=bola((0,-1.0,.0),(4.2,1.9,.06),mat('#d9543f','pano'),seg=64);bola((0,-1.0,.012),(3.6,1.55,.06),mat('#f0a08a','pano'),seg=64)
    am=mat('#f2a81a','pano');am2=mat('#e0930f','pano')
    caixa((0,.05,.45),(4.4,1.7,.62),am2,bv=.15);caixa((0,.92,1.35),(4.6,.55,1.9),am,bv=.24)
    for s in(-1,1):caixa((s*2.35,.05,.85),(.62,1.8,1.35),am,bv=.24);caixa((s*1.02,-.05,.70),(1.98,1.5,.22),am,bv=.10);[caixa((s*2.1,y,.08),(.14,.14,.2),mat('#2a1512','plast')) for y in(-.6,.6)]
    al=caixa((-1.45,.30,1.25),(.95,.32,.95),mat('#d32a18','pano'),bv=.13);al.rotation_euler=(-.25,.3,.1);al=caixa((1.5,.35,1.2),(.85,.3,.85),mat('#5aa9d6','pano'),bv=.12);al.rotation_euler=(-.25,-.2,-.1)
    # relógio marcando sete
    r_=(-2.5,1.72,5.0);bola(r_,(.62,.10,.62),mat('#fff4e4','plast'),seg=48);tubo([(r_[0]+.62*cos(a/32*2*pi),1.70,r_[2]+.62*sin(a/32*2*pi)) for a in range(33)],.06,mat('#d32a18','plast'));pt=mat('#1d1213','plast')
    for k in range(12):bola((r_[0]+.48*sin(k*pi/6),1.62,r_[2]+.48*cos(k*pi/6)),.028,pt,seg=12)
    tubo([(r_[0],1.58,r_[2]),(r_[0],1.58,r_[2]+.42)],.024,pt,None,False);tubo([(r_[0],1.58,r_[2]),(r_[0]-.15,1.58,r_[2]-.26)],.03,pt,None,False)
    # janela com a cidade
    caixa((2.75,1.78,4.7),(2.2,.06,2.3),luzmat('#4a2a7a',.8));rd=random.Random(4);jn=luzmat('#ffd36b',3)
    for k in range(6):
        h=rd.uniform(.7,1.6);x=1.85+k*.36;caixa((x,1.73,3.55+h/2),(.34,.04,h),mat('#1c1030'),bv=.004)
        for a in range(int(h/.24)):
            if rd.random()<.6:caixa((x+rd.choice([-.08,.08]),1.70,3.7+a*.24),(.07,.02,.09),jn,bv=.004)
    bola((3.4,1.72,5.4),(.2,.03,.2),luzmat('#fff1c4',3))
    fj=mat('#fff4e4','plast')
    for x,z,w,h in((2.75,5.9,2.5,.16),(2.75,3.5,2.6,.18),(1.6,4.7,.16,2.5),(3.9,4.7,.16,2.5),(2.75,4.7,.08,2.3),(2.75,4.7,2.3,.08)):caixa((x,1.66,z),(w,.16,h),fj,bv=.03)
    # abajur e planta
    tubo([(3.55,.7,0),(3.55,.7,2.7)],.05,mat('#c79a3a','plast'),None,False);bola((3.55,.7,.05),(.4,.4,.07),mat('#c79a3a','plast'));bola((3.55,.7,2.85),(.55,.55,.38),luzmat('#ffcf7a',3.5));l=bpy.data.lights.new('p','POINT');l.energy=160;l.color=(1,.7,.35);l.shadow_soft_size=.4;o=bpy.data.objects.new('p',l);o.location=(3.4,-.1,3.0);col.objects.link(o)
    bola((-3.6,.7,.45),(.45,.45,.5),mat('#5aa9d6','plast'))
    for k in range(9):
        a=k*2.4;f=bola((-3.6+.35*cos(a),.7+.3*sin(a),1.35+.12*(k%4)),(.13,.05,.62),mat('#2f8a55','plast'));f.rotation_euler=(sin(a)*-.5,cos(a)*.6,0)
    area((-5,-9,8),(0,0,2),1300,(1,.92,.82),3.5);area((7,-7,4),(0,0,2),500,(.75,.8,1),4);mundo('#5a2a4a',.5)
    B=[boneco('duda',0)];b=B[0];fone(b);cam=camera(50,1.0);LB=[('e hoje?',1.65,'#ffffff'),('sei lá',2.05,'#ffc935'),('vcs que sabem',1.75,'#ffffff'),('hmm',2.1,'#ffc935')];BL=[balao(t,(x,-.7,3.4),.30,h) for t,x,h in LB]
    def quadro(n,t):
        s=t-INI;l=sm((t-mix(E1('a0'),Fi('a0'),.52))*4);q=sin(s*2.4)
        corpo(b,(0,0,-.78),0,(mix(.20,-.06,l)+q*.015,.03*sin(s*1.7),mix(.22,0,l)+.05*sin(s*5)*l),(.05+q*.012,0,0),(mix(-.5,-1.02,l),mix(-.72,-.62,l),mix(2.0,2.95,l)+sin(s*9)*.05*l),(.42,-.82,2.35+q*.02),'senta');segura(b,(.42,-.82,2.35+q*.02),(-.5,0,-.35))
        rosto(b,boca(['a0'],t,False,'t'),'t',pisca(n,0),mix(.5,0,l),mix(-.8,.1,l))
        for j,o in enumerate(BL):
            u=s-.45-j*.75;esc(o,pop(u*4)*(1-sm((u-1.7)*4)));o.location=(LB[j][1]+.05*sin(s*2+j),-.7,3.05+max(0,u)*.95)
        k=sm(s/5);olhar(cam,(mix(.55,.25,k),mix(-11.2,-9.6,k),mix(3.3,3.2,k)),(mix(.55,.25,k),0,mix(2.75,2.7,k)),(0,-.4,2.9))
elif CENA in('trio','fechou'):
    for i,h in enumerate(['#d32a18','#ffc01e','#8fd0f0']):
        caixa((i*5.2,1.9,7),(5.2,.2,16),parede(h),bv=.005);caixa((i*5.2,-3,-.1),(5.2,10,.2),liso(h,.2),bv=.005);bola((i*5.2,1.72,3.2),(1.95,.05,1.95),parede(['#ee5a44','#ffd766','#c4eafa'][i],.2),seg=64)
        for s in(-1,1):
            if s*i<(1 if s<0 else 2) or 1:pass
    for i in(-1,3):caixa((i*5.2,1.9,7),(5.2,.2,16),parede('#d32a18' if i<0 else '#8fd0f0'),bv=.005);caixa((i*5.2,-3,-.1),(5.2,10,.2),liso('#d32a18' if i<0 else '#8fd0f0',.35),bv=.005)
    area((-3,-10,10),(5,0,3),1500,(1,.95,.88),5);area((15,-9,6),(5,0,3),900,(.85,.92,1),5);mundo('#ffffff',.42)
    B=[boneco(q,i+1) for i,q in enumerate(AM[1:])];[fone(b,h) for b,h in zip(B,('#ffc935','#d32a18','#ffffff'))];cam=camera(50,1.2);fe=CENA=='fechou'
    ID=['a8','a9',None] if fe else ['a1','a2','a3'];TX=['fechou!','me arrumando!','bora!'] if fe else ['onde vai ser?','tanto faz!','escolhe você!'];Tb=[E1('a8')-.05,E1('a9')-.05,Fi('a9')+.0] if fe else [E1(k)-.05 for k in ID]
    BL=[balao(t,(i*5.2+.1,-.3,5.05),.44) for i,t in enumerate(TX)];rd=random.Random(8);XT=[]
    if not fe:
        XT=[(balao('tanto faz' if j%3 else 'sei lá',(p[0],-.8-.12*j,p[1]),.62+rd.random()*.25,'#ffffff' if j%2 else '#1d1213','#1d1213' if j%2 else '#ffffff',-1 if j%2 else 1),j) for j,p in enumerate([(2.4,6.6),(8.2,7.2),(5.1,8.2),(-.6,7.7),(10.9,6.3),(2.7,3.0),(7.8,2.6),(11.0,8.3)])]
    def quadro(n,t):
        s=t-INI;fimt=(Fi('a9')-.1) if fe else (Fi('a3')+.05);w=sm((t-fimt)*2.6)
        for i,b in enumerate(B):
            v=fala(ID[i],t) if ID[i] else 0;u=t-Tb[i];pu=abs(sin(s*7+i))*.28*sm(u*4) if fe else 0;q=sin(s*2.3+i*2)
            mE=(-1.0,-.45,3.55+sin(s*9+i)*.1) if fe and u>0 else ((-1.05,-.55,2.55+.06*q) if i==1 or i==2 and u>0 else (-.74,-.15,1.86));mE=V((-.74,-.15,1.86)).lerp(V(mE),sm(u*5))
            corpo(b,(i*5.2,0,pu),.10,(-.03+v*.05,(.06*sin(s*5) if v else .02*q)+(.12 if i==1 and not fe and u>0 else 0),-.08+.04*q),(.02+.01*q,0,0),mE,(.62,-.72,2.62+.03*q),'pe',None);segura(b,(.62,-.72,2.62+.03*q),(-.35,0,.95))
            rosto(b,boca([ID[i]] if ID[i] else [],t,True,('D' if fe and u>0 else 'f')),'n',pisca(n,i+1),0 if v or u>0 else .7,0 if v or u>0 else -.4);esc(BL[i],pop(u*4)*(1-w*0))
        for o,j in XT:esc(o,pop((t-fimt-.15-j*.09)*5))
        a=sm((t-Tb[1]+.2)*3.2);c=sm((t-Tb[2]+.2)*3.2) if not fe else 0;x=5.2*a+5.2*c;x=mix(x,5.2,w);d=mix(7.9,20.5,w);z=mix(3.75,4.7,w);olhar(cam,(x,-d,z+.1),(x,0,z),(x,-.4,3.5))
elif CENA in('vazio','samba'):
    ac=CENA=='samba';CX=(-4.4,2.4) if ac else (-3.6,3.6);bar(ac);B=[boneco(q,i) for i,q in enumerate(AM)]
    XS=[(-3.55+i*1.62) if ac else (-2.5+i*1.66) for i in range(4)]
    if ac:
        letra('BAR EXEMPLO',(2.7,4.05,7.35),1.0,luzmat('#ffd36b',5));tubo([(x,4.1,z) for x,z in((-.7,6.65),(6.1,6.65),(6.1,8.05),(-.7,8.05),(-.7,6.65))],.05,luzmat('#ff5a3c',6),None,False)
        caixa((4.4,2.0,.55),(4.6,2.6,1.1),mat('#a5421e','plast'),bv=.06);caixa((4.4,.72,1.08),(4.7,.2,.12),luzmat('#ffd36b',3))
        m1=boneco('m1',4);m2=boneco('m2',5);md=mat('#b5641f','plast')
        pn=bpy.data.objects.new('pn',None);col.objects.link(pn);pn.parent=m1['r'];tubo([(.40*cos(a/28*2*pi),0,.40*sin(a/28*2*pi)) for a in range(29)],.065,md,pn);bola((0,0,0),(.38,.03,.38),mat('#fbf1da','plast'),pn);[bola((.42*cos(a*pi/4+.2),-.0,.42*sin(a*pi/4+.2)),(.05,.10,.05),mat('#ffe08a','liso'),pn,12) for a in range(8)]
        vi=bpy.data.objects.new('vi',None);col.objects.link(vi);vi.parent=m2['r'];bola((.28,0,0),(.42,.13,.36),md,vi);bola((-.18,0,0),(.32,.125,.28),md,vi);bola((.05,-.10,0),(.12,.04,.12),mat('#2a120a'),vi);caixa((-.85,-.06,0),(1.1,.08,.12),mat('#5c2a12','plast'),vi,.02);caixa((-1.45,-.06,0),(.24,.09,.2),mat('#5c2a12','plast'),vi,.02)
        rd=random.Random(3);CF=[(caixa((0,0,0),(.13,.02,.09),mat(['#ffc935','#5aa9d6','#f3efe6','#2f7d5b','#ff6a4c'][k%5],'plast'),bv=.004),rd.uniform(-5,6.5),rd.uniform(-1.6,1.6),rd.random()*6,rd.uniform(.9,1.6)) for k in range(70)]
        area((-6,-9,9),(-.5,0,2.5),1250,(1,.86,.66),3.5);area((9,-6,6),(2,0,3),650,(1,.6,.55),3);area((4.4,-1,9),(4.4,2,3),700,(1,.8,.45),1.5);mundo('#6a2416',.55);BA=balao('você, Duda!',(-.4,-.9,5.55),.46);cam=camera(50,.9)
    else:
        area((-5,-8,8),(0,0,2),1000,(.74,.83,1),3);area((0,-1.5,8),(0,-.3,2),650,(.92,.95,1),1.4);area((6,3,7),(0,0,3),300,(.5,.65,1),2);mundo('#5a6a8a',.8);BA=balao('da última vez...',(-1.2,-.7,5.0),.44);cam=camera(50,1.0)
        for x in(-5.6,5.4):caixa((x,2.4,1.35),(1.7,1.2,.1),mat('#5d6675','plast'));tubo([(x,2.4,0),(x,2.4,1.3)],.07,mat('#3a404c','plast'),None,False)
    def quadro(n,t):
        s=t-INI
        for i,b in enumerate(B):
            if ac:
                k=sin(s*4.6+i*.8);u10=t>E1('a10')-.15;u11=t>E1('a11')-.15;alvo=[.0,-.75,-.75,-.75] if u11 else [.75,.5,.45,-.35] if u10 else [.35,.2,-.1,-.2];id=['0',None,'a11','a10'][i];v=fala(id,t) if id in FA else 0;yaw=alvo[i]*.8
                up=.5+.5*sin(s*4.6+i*1.7);corpo(b,(XS[i],.05,-.35+abs(k)*.13),.05*k,(-.05,.10*k,yaw),(.03,.05*k,.04*k),(-.95,-.45,mix(3.2,3.95,up)),(.95,-.45,mix(3.95,3.2,up)),None);rosto(b,boca([id],t,True,'D') if id in FA else 'D','n',pisca(n,i),alvo[i]*.8,0)
            else:
                q=sin(s*1.6+i);v=fala('a4',t) if i==0 else 0;g=sm((s-.9)*2)
                corpo(b,(XS[i],0,-.35),0,((.16 if i else .02)+.02*q,(.10 if i%2 else -.08)+(.05*sin(s*4.5) if v else 0),(-.45*g if i else .15)),(.10,0,0),(-.42,-.72,2.52),(.42,-.72,2.52),None);rosto(b,boca(['a4'],t,False,'t') if i==0 else 't','t',pisca(n,i),-.8*g if i else .3,-.35 if i else 0)
        if ac:
            for m,x,p in((m1,3.5,0),(m2,5.35,1)):
                k=sin(s*4.6+p);hz=2.45 if p==0 else 2.35;h=sin(s*(18 if p==0 else 16));corpo(m,(x,2.0,1.1+abs(k)*.1),-.12-.1*p,(0,.08*k,-.15),(0,.05*k,0),(-.50,-.62,2.45) if p==0 else (-1.05,-.62,2.62),(.30,-.66,2.52+h*.14) if p==0 else (.28+h*.1,-.70,2.32),'pe');rosto(m,['f','d','D'][int(s*4+p)%3],'n',pisca(n,5+p))
            pn.location=(-.12,-.72,2.62);pn.rotation_euler=(.1,.0,s);vi.location=(.05,-.60,2.30);vi.rotation_euler=(0,.20,0)
            for o,x,y,f,vv in CF:o.location=(x+.2*sin(s*2+f),y-.6,9.2-((s*vv+f*1.5)%9));o.rotation_euler=(s*4+f,s*3+f,f)
            esc(BA,pop((t-E1('a11'))*4));k=sm(s/3);olhar(cam,(mix(.65,.75,k),mix(-14.9,-15.9,k),4.0),(mix(.65,.75,k),0,mix(3.25,3.55,k)),(-1,0,3))
        else:esc(BA,pop((s-.05)*4));k=sm(s/4.6);olhar(cam,(0,mix(-12.6,-11.0,k),3.5),(0,0,3.0),(0,-.2,3))
else:
    caixa((0,3,5),(30,.2,14),parede('#8fd0f0'),bv=.005);caixa((0,-2,-.1),(30,12,.2),liso('#8fd0f0',.2),bv=.005);disco=bola((1.35,2.8,3.2),(1,.05,1),parede('#c4eafa',.2),seg=64)
    area((-5,-9,8),(-.5,0,3),1050,(1,.94,.86),3.5);area((7,-8,5),(0,0,3),380,(.85,.92,1),4);area((-5.5,1.6,7.5),(-1.4,0,4),260,(1,.85,.6),2);mundo('#ffffff',.42)
    B=[boneco('duda',0)];b=B[0];fone(b);cam=camera(50,2.5)
    TFz=bpy.data.objects.new('tf',None);col.objects.link(TFz);caixa((0,0,0),(2.32,.24,4.78),mat('#141014','liso'),TFz,.11);TELA=caixa((0,-.13,0),(2.10,.02,4.545),luzmat('#ffffff',.7),TFz,.01)
    im=bpy.data.images.load(os.path.abspath('logo.png'));me=bpy.data.meshes.new('lg');rr=im.size[1]/im.size[0];me.from_pydata([(-1.6,0,-1.6*rr),(1.6,0,-1.6*rr),(1.6,0,1.6*rr),(-1.6,0,1.6*rr)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[k],'uv',p) for k,p in enumerate([(0,0),(1,0),(1,1),(0,1)])]
    ml=bpy.data.materials.new('lg');ml.use_nodes=True;nn=ml.node_tree.nodes;tx=nn.new('ShaderNodeTexImage');tx.image=im;bs=nn['Principled BSDF'];bs.inputs['Roughness'].default_value=.75;bs.inputs['Specular IOR Level'].default_value=.15;ml.node_tree.links.new(tx.outputs['Alpha'],bs.inputs['Alpha']);ml.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color']);LG=bpy.data.objects.new('lg',me);col.objects.link(LG);LG.location=(1.45,-.3,3.6);fim(LG,ml)
    def selo():
        r=bpy.data.objects.new('selo',None);col.objects.link(r);r.location=(-.18,-1.0,5.05);r.rotation_euler=(0,-.08,0);bola((0,0,0),(.50,.12,.50),mat('#d32a18','plast'),r,48);return r
    s9=selo();letra('9,0',(0,-.14,0),.46,mat('#ffffff','plast'),'sansita',.03,s9);sv=selo();tubo([(-.22,-.15,.02),(-.06,-.15,-.17),(.25,-.15,.2)],.06,mat('#ffffff','plast'),sv,False);RET={}
    def quadro(n,t):
        s=t-INI;z=sm((t-E1('a6')+.4)*2);v=max(fala(k,t) for k in('a5','a6','a7'));bom=t>Fi('a5');q=sin(s*2.3);g=sm((t-E1('a7')+.1)*4);u6=sm((t-E1('a6'))*4)
        corpo(b,(mix(-.9,-1.55,z),0,-.15+.05*abs(sin(s*6))*(1 if v and bom else 0)),.18,(.10*(1-u6)-.04*u6,.05*sin(s*4.7)*(1 if v else .3),mix(-.05,.12,u6)),(.03+.01*q,0,.02*q),V((-.74,-.2,1.95)).lerp(V((-1.0,-.5,3.6+.12*sin(s*8))),g),(.50,-.78,2.42+.02*q),'pe');segura(b,(.50,-.78,2.42+.02*q),(-.45,0,-.3))
        rosto(b,boca(['a5','a6','a7'],t,True,'D' if t>E1('a6') else 'f'),'n',pisca(n,0),mix(.5,.35,u6) if not v or not bom else 0,-.6*(1-u6))
        disco.scale=(mix(1.7,2.6,z),.05,mix(1.7,2.6,z));TFz.location=(1.42,-.4,mix(-4.5,3.12,pop((t-E1('a6')+.45)*1.7)));esc(LG,pop((t-Fi('a5')+.75)*3.5)*(1-sm((t-E1('a6')+.45)*5)))
        esc(s9,pop((t-E1('a6')-.25)*4)*(1-sm((t-E1('a7')+.1)*6)));esc(sv,pop((t-E1('a7')-.35)*4));olhar(cam,(0,-9.4,3.25),(0,0,3.15),(0,-.5,3.2))
        bpy.context.view_layer.update();c=[world_to_camera_view(S,cam,TELA.matrix_world@V((x,-.02,zz))) for x,zz in((-1.05,2.2725),(1.05,-2.2725))];RET[n]=[c[0].x,1-c[0].y,c[1].x,1-c[1].y]
ajusta(W,H,SP,{'sala':.0,'vazio':.1,'samba':-.15}.get(CENA,-.1),'Standard');os.makedirs('c_'+CENA,exist_ok=True)
for n in range(A0,A1,PASSO):
    f=f'c_{CENA}/{n:04d}.jpg';quadro(n,INI+n/25)
    if CENA=='app':json.dump(RET[n],open(f'c_app/{n:04d}.json','w'))
    if not os.path.exists(f):grava(f)
