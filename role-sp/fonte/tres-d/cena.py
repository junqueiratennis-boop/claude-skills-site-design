# python cena.py saida w h amostras  t0 t1 ...   (rua em miniatura, 4 bonecos andando)
import bpy,sys,math,random,os,time
from math import sin,cos,pi
from mathutils import Vector as V
out,W,H,SP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);TS=[float(x) for x in sys.argv[5:]]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;col=S.collection
def cor(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
M={}
def mat(h,tipo='massa',listra=None):
    k=(h,tipo,listra)
    if k in M:return M[k]
    m=bpy.data.materials.new(tipo);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=cor(h)
    P=dict(massa=(.52,.12,9,.016),pano=(.95,0,90,.012),cabelo=(.6,0,26,.09),liso=(.12,0,0,0),plast=(.35,0,14,.01),cartao=(.9,0,40,.02))[tipo]
    b.inputs['Roughness'].default_value=P[0]
    if P[1]:b.inputs['Subsurface Weight'].default_value=P[1];b.inputs['Subsurface Radius'].default_value=(.12,.05,.03);b.inputs['Subsurface Scale'].default_value=.5
    if tipo=='pano':b.inputs['Sheen Weight'].default_value=.55;b.inputs['Sheen Roughness'].default_value=.4
    if P[2]:
        tc=n.new('ShaderNodeTexCoord');z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=P[2];z.inputs['Detail'].default_value=4;l.new(tc.outputs['Object'],z.inputs['Vector']);bp=n.new('ShaderNodeBump');bp.inputs['Distance'].default_value=P[3];bp.inputs['Strength'].default_value=.55;h0=z.outputs[0]
        if tipo in('pano','cabelo'):
            w=n.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=17 if tipo=='pano' else 7;w.inputs['Distortion'].default_value=1.2 if tipo=='pano' else 5;w.bands_direction='Z' if tipo=='pano' else 'X';l.new(tc.outputs['Object'],w.inputs['Vector']);a=n.new('ShaderNodeMath');a.operation='ADD';l.new(h0,a.inputs[0]);l.new(w.outputs[1],a.inputs[1]);h0=a.outputs[0]
        l.new(h0,bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
        # leve variação de cor, como material de verdade
        if not listra:
            z2=n.new('ShaderNodeTexNoise');z2.inputs['Scale'].default_value=3;hs=n.new('ShaderNodeHueSaturation');hs.inputs['Color'].default_value=cor(h);mr=n.new('ShaderNodeMapRange');mr.inputs[3].default_value=.86;mr.inputs[4].default_value=1.12;l.new(z2.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],hs.inputs['Value']);l.new(hs.outputs[0],b.inputs['Base Color'])
    if listra:
        tc=n.new('ShaderNodeTexCoord');sx=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sx.inputs[0]);a=n.new('ShaderNodeMath');a.operation='MULTIPLY';a.inputs[1].default_value=4;l.new(sx.outputs[2],a.inputs[0]);f=n.new('ShaderNodeMath');f.operation='FRACT';l.new(a.outputs[0],f.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';r.color_ramp.elements[0].color=cor(h);r.color_ramp.elements[1].position=.5;r.color_ramp.elements[1].color=cor(listra);l.new(f.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    M[k]=m;return m
def luzmat(h,f):
    m=bpy.data.materials.new('luz');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=cor(h);b.inputs['Emission Color'].default_value=cor(h);b.inputs['Emission Strength'].default_value=f;return m
def fim(o,m,pai=None):
    o.data.materials.append(m)
    if pai:o.parent=pai
    return o
def bola(p,r,m,pai=None,seg=32):
    r=(r,)*3 if not hasattr(r,'__len__') else r;bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=p);o=bpy.context.object;o.scale=r;bpy.ops.object.shade_smooth();return fim(o,m,pai)
def caixa(p,d,m,pai=None,bv=.04):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False);b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=3;return fim(o,m,pai)
def tubo(pts,r,m,pai=None,suave=True):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=10;c.use_fill_caps=True;s=c.splines.new('NURBS' if suave else 'POLY');s.points.add(len(pts)-1)
    if suave:s.order_u=3;s.use_endpoint_u=True
    o=bpy.data.objects.new('t',c);col.objects.link(o);molda(o,pts);return fim(o,m,pai)
def molda(o,pts):
    for q,p in zip(o.data.splines[0].points,pts):q.co=(*p,1)
def ik(a,b,L,dobra):
    a,b=V(a),V(b);d=b-a;D=min(d.length,L*1.98);m=a+d/2;h=math.sqrt(max(0,L*L-D*D/4));u=V(dobra);u-=d.normalized()*u.dot(d.normalized());return m+u.normalized()*h
E_={'duda':dict(pele='#8f5636',cab='#2a1610',top='#f5b51c',calca='#2f5da8',tenis='#f3efe6'),'teo':dict(pele='#e2a57a',cab='#54290f',top='#3f97cc',calca='#33262e',tenis='#d32a18'),'bia':dict(pele='#c07d50',cab='#32140c',top='#f3efe6',calca='#c9281a',tenis='#241a1c'),'caju':dict(pele='#5a3422',cab='#140b08',top='#1f7a50',calca='#bf9a68',tenis='#f3efe6')}
larg=lambda z:{0:.47,1:.50,2:.53,3:.57,4:.56,5:.40,6:.17}[z]
def boneco(q,i):
    e=E_[q];rd=random.Random(i+3);r=bpy.data.objects.new(q,None);col.objects.link(r);corpo=bpy.data.objects.new('corpo',None);col.objects.link(corpo);corpo.parent=r;cab=bpy.data.objects.new('cab',None);col.objects.link(cab);cab.parent=corpo;cab.location=(0,0,3.12)
    pele=mat(e['pele']);pano=mat(e['top'],'pano','#d32a18' if q=='bia' else None);cl=mat(e['cab'],'cabelo')
    # tronco torneado
    Z=[1.62,1.75,2.1,2.6,2.9,3.08,3.16];vs=[];fs=[];N=32
    for k,z in enumerate(Z):
        for j in range(N):
            a=j/N*2*pi;w=larg(k);vs.append((w*math.copysign(abs(cos(a))**.8,cos(a)),w*.68*math.copysign(abs(sin(a))**.9,sin(a)),z))
    for k in range(len(Z)-1):
        for j in range(N):fs.append((k*N+j,k*N+(j+1)%N,(k+1)*N+(j+1)%N,(k+1)*N+j))
    fs+= [tuple(range(N))[::-1],tuple((len(Z)-1)*N+j for j in range(N))]
    me=bpy.data.meshes.new('t');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('tronco',me);col.objects.link(o);[setattr(p,'use_smooth',True) for p in me.polygons];ss=o.modifiers.new('s','SUBSURF');ss.render_levels=2;fim(o,pano,corpo)
    tubo([(.46*cos(a/24*2*pi),.32*sin(a/24*2*pi),1.66) for a in range(25)],.045,pano if q!='bia' else mat('#d32a18','pano'),corpo)
    tubo([(.2*cos(a/24*2*pi),.17*sin(a/24*2*pi),3.13) for a in range(25)],.045,pano if q!='bia' else mat('#d32a18','pano'),corpo)
    if q=='caju':
        for k in range(26):
            a=k*2.4;z=1.85+(k*.37)%1.05;w=.545;bola((w*cos(a),w*.69*sin(a),z),(.06,.06,.06),mat('#ffc935' if k%2 else '#f4ede2'),corpo,16)
    tubo([(0,0,3.0),(0,0,3.35)],.17,pele,corpo)
    # cabeça
    c=(0,0,.62);bola(c,(.52,.49,.56),pele,cab,48)
    for s in(-1,1):
        bola((s*.52,.02,.6),(.09,.07,.13),pele,cab);bola((s*.185,-.445,.66),(.062,.045,.075),mat('#0d0808','liso'),cab)
        bola((s*.185+.018,-.487,.69),.014,luzmat('#ffffff',1.2),cab,12)
        tubo([(s*.29,-.42,.80),(s*.19,-.475,.86),(s*.10,-.49,.835)],.024,mat(e['cab']),cab)
        bola((s*.31,-.385,.49),(.085,.03,.06),mat({'duda':'#a8513a','caju':'#74382a'}.get(q,'#dd7a5c')),cab)
    bola((0,-.51,.585),(.065,.06,.055),pele,cab)
    # boca em D, colada na curva do rosto
    barba=q=='caju'
    def frente(x,z):
        y=.49*math.sqrt(max(0,1-(x/.52)**2-((z-.62)/.56)**2))
        return max(y,.03+.505*math.sqrt(max(0,1-(x/.53)**2-((z-.36)/.36)**2))) if barba else y
    def decal(pts,m,d,n=6):
        cx=sum(p[0] for p in pts)/len(pts);cz=sum(p[1] for p in pts)/len(pts);vs=[(cx,-frente(cx,cz)-d,cz)];K=len(pts)
        for a in range(1,n+1):
            for x,z in pts:X,Zz=cx+(x-cx)*a/n,cz+(z-cz)*a/n;vs.append((X,-frente(X,Zz)-d*(1 if a<n else .2),Zz))
        fs=[(0,1+k,1+(k+1)%K) for k in range(K)]+[(1+(a-1)*K+k,1+a*K+k,1+a*K+(k+1)%K,1+(a-1)*K+(k+1)%K) for a in range(1,n) for k in range(K)]
        me=bpy.data.meshes.new('d');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('d',me);col.objects.link(o);[setattr(p,'use_smooth',True) for p in me.polygons];fim(o,m,cab)
    zb=.45 if not barba else .40;LB=.165;D_=[(-LB+2*LB*k/14,zb+.012*math.cos(k/14*2*pi)) for k in range(15)]+[(LB*cos(k/14*pi),zb-.135*sin(k/14*pi)) for k in range(1,14)]
    decal(D_,mat('#5a1010'),.012);dt=[(-.13+.26*k/10,zb-.006) for k in range(11)]+[(.125*cos(k/10*pi),zb-.05*sin(k/10*pi)**.6) for k in range(1,10)];decal(dt,mat('#f6f1e8','plast'),.022);decal([(.075*cos(k/16*2*pi),zb-.105+.024*sin(k/16*2*pi)) for k in range(16)],mat('#d9594a'),.02)
    if barba:
        bola((0,-.03,.36),(.53,.505,.36),cl,cab,48)
        for s in(-1,1):tubo([(s*.185+.15*cos(a/20*2*pi),-.53+abs(cos(a/20*2*pi)*(1 if s*cos(a/20*2*pi)>0 else 0))*.06,.665+.15*sin(a/20*2*pi)) for a in range(21)],.021,mat('#f3efe6','plast'),cab);tubo([(s*.335,-.47,.68),(s*.5,-.25,.69),(s*.54,.0,.68)],.018,mat('#f3efe6','plast'),cab)
        tubo([(-.035,-.535,.68),(.035,-.535,.68)],.02,mat('#f3efe6','plast'),cab,False)
    if q=='duda':
        for k in range(230):
            f=(k+.5)/230;ph=math.acos(1-2*f);a=k*2.39996;x,y,z=sin(ph)*cos(a),sin(ph)*sin(a),cos(ph)
            if y<-.45+max(0,(z-.35))*-1.2 and z<.55:continue
            if z<-.55:continue
            R=.60+rd.random()*.07;p=(x*R*1.06,y*R+.05,.70+z*R)
            bpy.ops.mesh.primitive_torus_add(major_radius=.075+rd.random()*.02,minor_radius=.042,major_segments=14,minor_segments=8,location=p,rotation=(rd.random()*6,rd.random()*6,rd.random()*6));t=bpy.context.object;bpy.ops.object.shade_smooth();fim(t,cl,cab)
        bola((0,.08,.72),(.57,.53,.55),cl,cab)
    if q=='teo':
        bola((0,.07,.63),(.545,.50,.50),cl,cab,48);tm=mat('#d32a18','pano');bola((0,.03,.80),(.565,.54,.46),tm,cab,48);v=bola((0,-.52,.90),(.36,.34,.035),mat('#a51d10','pano'),cab,48);v.rotation_euler=(.16,0,0);bola((0,.03,1.27),.05,tm,cab)
    if q=='bia':
        bola((0,.10,.66),(.585,.52,.58),cl,cab,48);bola((0,.12,1.34),(.25,.24,.22),cl,cab);
        for s in(-1,1):bola((s*.24,-.27,1.02),(.36,.24,.16),cl,cab,48).rotation_euler=(.5,s*.55,0);bola((s*.50,.02,.44),(.13,.25,.36),cl,cab)
        tubo([(.17*cos(a/20*2*pi),.12+.17*sin(a/20*2*pi),1.17) for a in range(21)],.035,mat('#ffc935','pano'),cab)
    if q=='caju':bola((0,.11,.76),(.545,.49,.48),cl,cab,48)
    L={}
    for s in(-1,1):
        L['p',s]=tubo([(0,0,0)]*3,.185,mat(e['calca'],'pano'),r);L['sola',s]=bola((0,0,0),(.19,.33,.15),mat(e['tenis'],'plast'),r);L['meia',s]=bola((0,0,0),(.2,.34,.055),mat('#efe9dc' if e['tenis']!='#f3efe6' else '#d9d2c2','plast'),r)
        L['b',s]=tubo([(0,0,0)]*3,.105,pele,r);L['m',s]=tubo([(0,0,0)]*3,.175,pano,r);L['mao',s]=bola((0,0,0),(.15,.12,.16),pele,r);L['ded',s]=bola((0,0,0),(.05,.05,.1),pele,r);L['om',s]=bola((0,0,0),.185,pano,r)
    return dict(r=r,corpo=corpo,cab=cab,L=L,i=i)
def pose(b,t,x):
    i=b['i'];f=t*8.2+i*.9;rd=random.Random(int(t*1000)*7+i);j=lambda a:(rd.random()-.5)*a
    bal=abs(sin(f))*-.10+.04;L=b['L'];b['r'].location=(x+j(.03),b.get('y',0)+j(.02),0);b['r'].rotation_euler=(0,0,.82+j(.04));b['corpo'].location=(0,0,bal);b['corpo'].rotation_euler=(.07+j(.02),j(.03),sin(f)*.10);b['cab'].rotation_euler=(j(.05)-.03,sin(f*.5+i)*.07+j(.03),-.58+[.0,.22,-.2,.05][i]+j(.05))
    for s in(-1,1):
        g=f if s>0 else f+pi;h=(s*.23,0,1.72+bal);p=(s*.23,-sin(g)*.62,.17+max(0,cos(g))*.36);k=ik(h,(p[0],p[1]+.05,p[2]+.08),.80,(0,-1,.1));molda(L['p',s],[h,k,(p[0],p[1]+.05,p[2]+.08)])
        tilt=max(0,cos(g+1))*-.45+ (.25 if sin(g)>.75 else 0);L['sola',s].location=(p[0],p[1]-.09,p[2]);L['sola',s].rotation_euler=(tilt,0,0);L['meia',s].location=(p[0],p[1]-.09,p[2]-.10);L['meia',s].rotation_euler=(tilt,0,0)
        o=(s*.53,0,2.90+bal);m=(s*.74,sin(g)*.62-.12,1.86+bal+abs(sin(g))*.12);c=ik(o,m,.62,(s*.25,1,0));molda(L['b',s],[o,c,m]);cm=V(o).lerp(c,.92);molda(L['m',s],[o,V(o).lerp(c,.5),cm]);L['om',s].location=o;L['mao',s].location=(m[0],m[1],m[2]-.07);L['ded',s].location=(m[0]-s*.1,m[1]-.09,m[2]-.03)
# --- cenário em miniatura
caixa((0,2,-.1),(60,14,.2),mat('#4a3f52','cartao'),bv=.02);caixa((0,-4.2,-.16),(60,7,.2),mat('#2a2228','cartao'),bv=.02);caixa((0,-.95,-.04),(60,.25,.2),mat('#8a7f92','cartao'),bv=.03)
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
# luz de estúdio
def area(p,alvo,e,c,s):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=c;l.size=s;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(V(alvo)-V(p)).to_track_quat('-Z','Y').to_euler();col.objects.link(o)
area((-5,-9,8.5),(0,0,2),950,(1,.90,.78),4);area((8,-7,4),(0,0,2),260,(.72,.80,1),5);area((3,6,9),(0,0,3),700,(.62,.55,1),3)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=cor('#3a1f4a');w.node_tree.nodes['Background'].inputs[1].default_value=.55
B=[boneco(q,i) for i,q in enumerate(['duda','teo','bia','caju'])]
for b,y in zip(B,(.1,.35,-.1,.25)):b['y']=y
c=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',c);col.objects.link(cam);S.camera=cam;c.lens=52;c.dof.use_dof=True;c.dof.aperture_fstop=.55
S.render.engine='CYCLES';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=5;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.render.resolution_x=W;S.render.resolution_y=H;S.render.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.25;S.render.threads_mode='AUTO'
for n,t in enumerate(TS):
    t0=time.time();x0=-1.3+t*.95
    for b in B:pose(b,t,x0+(b['i']-1.5)*1.62)
    cx=-1.0+t*.75;cam.location=(cx,-12.2,3.1);cam.rotation_euler=(V((cx,0,2.25))-cam.location).to_track_quat('-Z','Y').to_euler();c.dof.focus_distance=12.1
    S.render.filepath=os.path.abspath(f'{out}{int(round(t*1000)):05d}.png');bpy.ops.render.render(write_still=True);print('quadro',t,round(time.time()-t0,1),flush=True)
