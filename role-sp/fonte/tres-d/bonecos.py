# python cena.py saida w h amostras  t0 t1 ...   (rua em miniatura, 4 bonecos andando)
import bpy,sys,math,random,os,time
from math import sin,cos,pi
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;col=S.collection
def cor(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
M={}
def mat(h,tipo='massa',listra=None):
    k=(h,tipo,listra)
    if k in M:return M[k]
    m=bpy.data.materials.new(tipo);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=cor(h)
    P=dict(massa=(.30,.18,0,0),pano=(.46,0,0,0),cabelo=(.26,0,10,.02),liso=(.04,0,0,0),plast=(.14,0,0,0),cartao=(.38,0,0,0))[tipo];b.inputs['Coat Weight'].default_value=dict(massa=.35,pano=.12,cabelo=.5,liso=1,plast=.9,cartao=.3)[tipo];b.inputs['Coat Roughness'].default_value=.12
    b.inputs['Roughness'].default_value=P[0]
    if P[1]:b.inputs['Subsurface Weight'].default_value=P[1];b.inputs['Subsurface Radius'].default_value=(.12,.05,.03);b.inputs['Subsurface Scale'].default_value=.5
    if tipo=='pano':b.inputs['Sheen Weight'].default_value=.25;b.inputs['Sheen Roughness'].default_value=.4
    if P[2]:
        tc=n.new('ShaderNodeTexCoord');z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=P[2];z.inputs['Detail'].default_value=4;l.new(tc.outputs['Object'],z.inputs['Vector']);bp=n.new('ShaderNodeBump');bp.inputs['Distance'].default_value=P[3];bp.inputs['Strength'].default_value=.55;h0=z.outputs[0]
        if tipo in('pano','cabelo'):
            w=n.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=17 if tipo=='pano' else 4;w.inputs['Distortion'].default_value=1.2 if tipo=='pano' else 2;w.bands_direction='Z' if tipo=='pano' else 'X';l.new(tc.outputs['Object'],w.inputs['Vector']);a=n.new('ShaderNodeMath');a.operation='ADD';l.new(h0,a.inputs[0]);l.new(w.outputs[1],a.inputs[1]);h0=a.outputs[0]
        l.new(h0,bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
        # leve variação de cor, como material de verdade
        if not listra:
            z2=n.new('ShaderNodeTexNoise');z2.inputs['Scale'].default_value=3;hs=n.new('ShaderNodeHueSaturation');hs.inputs['Color'].default_value=cor(h);mr=n.new('ShaderNodeMapRange');mr.inputs[3].default_value=.96;mr.inputs[4].default_value=1.05;l.new(z2.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],hs.inputs['Value']);l.new(hs.outputs[0],b.inputs['Base Color'])
    if listra:
        tc=n.new('ShaderNodeTexCoord');sx=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sx.inputs[0]);a=n.new('ShaderNodeMath');a.operation='MULTIPLY';a.inputs[1].default_value=4;l.new(sx.outputs[2],a.inputs[0]);f=n.new('ShaderNodeMath');f.operation='FRACT';l.new(a.outputs[0],f.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';r.color_ramp.elements[0].color=cor(h);r.color_ramp.elements[1].position=.5;r.color_ramp.elements[1].color=cor(listra);l.new(f.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    M[k]=m;return m
def luzmat(h,f):
    m=bpy.data.materials.new('luz');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=cor(h);b.inputs['Emission Color'].default_value=cor(h);b.inputs['Emission Strength'].default_value=f;return m
def fim(o,m,pai=None):
    o.data.materials.append(m)
    if pai:o.parent=pai
    return o
import bmesh
BASE={}
def malha(k,f):
    if k not in BASE:
        bm=bmesh.new();f(bm);me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();BASE[k]=me
    return BASE[k].copy()
def poe(me,p,m,pai,liso=True):
    if liso:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new('o',me);o.location=p;col.objects.link(o);return fim(o,m,pai)
def bola(p,r,m,pai=None,seg=32):
    r=(r,)*3 if not hasattr(r,'__len__') else r;o=poe(malha(('s',seg),lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1)),p,m,pai);o.scale=r;return o
def caixa(p,d,m,pai=None,bv=.04):
    me=malha('c',lambda bm:bmesh.ops.create_cube(bm,size=1))
    for v in me.vertices:v.co=[a*b for a,b in zip(v.co,d)]
    o=poe(me,p,m,pai,False)
    if bv>.012:b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=5 if bv>.1 else 2
    if bv>.06:me.polygons.foreach_set('use_smooth',[True]*6)
    return o
def rosca(p,R,r,rot,m,pai=None):
    vs=[];fs=[];A,B=14,8
    for a in range(A):
        for b in range(B):
            u,v=a/A*2*pi,b/B*2*pi;vs.append(((R+r*cos(v))*cos(u),(R+r*cos(v))*sin(u),r*sin(v)));fs.append((a*B+b,((a+1)%A)*B+b,((a+1)%A)*B+(b+1)%B,a*B+(b+1)%B))
    me=bpy.data.meshes.new('r');me.from_pydata(vs,[],fs);o=poe(me,p,m,pai);o.rotation_euler=rot;return o
def tubo(pts,r,m,pai=None,suave=True):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=10;c.use_fill_caps=True;s=c.splines.new('NURBS' if suave else 'POLY');s.points.add(len(pts)-1)
    if suave:s.order_u=3;s.use_endpoint_u=True
    o=bpy.data.objects.new('t',c);col.objects.link(o);molda(o,pts);return fim(o,m,pai)
def molda(o,pts):
    for q,p in zip(o.data.splines[0].points,pts):q.co=(*p,1)
def ik(a,b,L,dobra):
    a,b=V(a),V(b);d=b-a;D=min(d.length,L*1.98);m=a+d/2;h=math.sqrt(max(0,L*L-D*D/4));u=V(dobra);u-=d.normalized()*u.dot(d.normalized());return m+u.normalized()*h
E_={'duda':dict(pele='#8f5636',cab='#2a1610',top='#f5b51c',calca='#2f5da8',tenis='#f3efe6'),'teo':dict(pele='#e2a57a',cab='#54290f',top='#3f97cc',calca='#33262e',tenis='#d32a18'),'bia':dict(pele='#c07d50',cab='#32140c',top='#f3efe6',calca='#c9281a',tenis='#241a1c'),'m1':dict(pele='#74442b',cab='#170c08',top='#f3efe6',calca='#efe9dc',tenis='#d32a18'),'m2':dict(pele='#b97e55',cab='#241410',top='#c9281a',calca='#efe9dc',tenis='#f3efe6'),'caju':dict(pele='#5a3422',cab='#140b08',top='#1f7a50',calca='#bf9a68',tenis='#f3efe6')}
larg=lambda z:{0:.47,1:.50,2:.53,3:.57,4:.56,5:.40,6:.17}[z]
IRIS=dict(duda='#5b2c12',teo='#2f6b8a',bia='#4a2a14',caju='#3a1d0e',m1='#3a1d0e',m2='#3a1d0e')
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
    X={};c=(0,0,.62);bola(c,(.52,.49,.56),pele,cab,48)
    for s in(-1,1):
        bola((s*.52,.02,.6),(.09,.07,.13),pele,cab);bola((s*.19,-.375,.665),(.122,.118,.132),mat('#f3ece2','liso'),cab,40);X.setdefault('iris',[]).append(bola((s*.178,-.455,.665),(.084,.058,.092),mat(IRIS[q],'liso'),cab,32));X['iris'].append(bola((s*.176,-.484,.665),(.054,.036,.060),mat('#080506','liso'),cab,24))
        X['iris'].append(bola((s*.176+.022,-.512,.695),.015,luzmat('#ffffff',2.5),cab,12))
        for n,(ze,zd) in dict(n=(.80,.835),t=(.76,.885)).items():(X.setdefault('s'+n,[]) if q!='teo' else []).append(tubo([(s*.31,-.41,ze+.05),(s*.20,-.465,(ze+zd)/2+.10),(s*.09,-.485,zd+.05)],.024,mat(e['cab']),cab))
        def meia(bm):bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=24,radius=1);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<.34],context='VERTS')
        lp=poe(malha('lid',meia),(s*.19,-.378,.665),mat(e['pele']),cab);lp.scale=(.134,.132,.143);lp.rotation_euler=(.02,s*.13,0)
        X.setdefault('palp',[]).append(bola((s*.19,-.38,.665),(.147,.137,.162),pele,cab))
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
        me=bpy.data.meshes.new('d');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('d',me);col.objects.link(o);[setattr(p,'use_smooth',True) for p in me.polygons];return fim(o,m,cab)
    zb=.45 if not barba else .40;LB=.165;D_=[(-LB+2*LB*k/14,zb+.012*math.cos(k/14*2*pi)) for k in range(15)]+[(LB*cos(k/14*pi),zb-.135*sin(k/14*pi)) for k in range(1,14)]
    vm=mat('#5a1010');ln=mat('#7a2a20');dt=[(-.13+.26*k/10,zb-.006) for k in range(11)]+[(.125*cos(k/10*pi),zb-.05*sin(k/10*pi)**.6) for k in range(1,10)];elip=lambda a,b,z:[(a*cos(k/20*2*pi),z+b*sin(k/20*2*pi)) for k in range(20)]
    lin=lambda sg:tubo([(x/100,-frente(x/100,zb-.045)-.008,zb-.045-sg*.05*(1-(x/14)**2)+sg*.02) for x in range(-14,15,4)],.02,ln,cab)
    X['D']=[decal(D_,vm,.012),decal(dt,mat('#f6f1e8','plast'),.022),decal(elip(.075,.024,zb-.105),mat('#d9594a'),.02)]
    X['d']=[decal([(x,zb-(zb-z)*.55) for x,z in D_],vm,.012),decal([(x*.95,zb-(zb-z)*.6) for x,z in dt],mat('#f6f1e8','plast'),.02)]
    X['o']=[decal(elip(.075,.055,zb-.05),vm,.012)];X['q']=[decal(elip(.10,.042,zb-.05),vm,.012)];X['f']=[lin(1)];X['t']=[lin(-1)]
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
            rosca(p,.075+rd.random()*.02,.042,(rd.random()*6,rd.random()*6,rd.random()*6),cl,cab)
        bola((0,.08,.72),(.57,.53,.55),cl,cab)
    if q=='teo':
        bola((0,.15,.66),(.545,.46,.48),cl,cab,48);tm=mat('#d32a18','pano');bola((0,.05,.95),(.555,.53,.36),tm,cab,48);v=bola((0,-.50,1.0),(.36,.36,.035),mat('#a51d10','pano'),cab,48);v.rotation_euler=(.16,0,0);bola((0,.05,1.31),.05,tm,cab)
    if q=='bia':
        bola((0,.10,.66),(.585,.52,.58),cl,cab,48);bola((0,.12,1.34),(.25,.24,.22),cl,cab);
        for s in(-1,1):bola((s*.24,-.27,1.02),(.36,.24,.16),cl,cab,48).rotation_euler=(.5,s*.55,0);bola((s*.50,.02,.44),(.13,.25,.36),cl,cab)
        tubo([(.17*cos(a/20*2*pi),.12+.17*sin(a/20*2*pi),1.17) for a in range(21)],.035,mat('#ffc935','pano'),cab)
    if q=='caju':bola((0,.11,.76),(.545,.49,.48),cl,cab,48)
    if q in('m1','m2'):
        bola((0,.07,.63),(.545,.50,.50),cl,cab,48);pl=mat('#f0dcae','pano');bola((0,.02,.94),(.80,.76,.045),pl,cab,48);bola((0,.02,1.02),(.50,.47,.30),pl,cab,48);tubo([(.505*cos(a/24*2*pi),.02+.475*sin(a/24*2*pi),1.0) for a in range(25)],.045,mat('#d32a18','pano'),cab)
    L={}
    for s in(-1,1):
        L['p',s]=tubo([(0,0,0)]*3,.185,mat(e['calca'],'pano'),r);L['sola',s]=bola((0,0,0),(.19,.33,.15),mat(e['tenis'],'plast'),r);L['meia',s]=bola((0,0,0),(.2,.34,.055),mat('#efe9dc' if e['tenis']!='#f3efe6' else '#d9d2c2','plast'),r)
        L['b',s]=tubo([(0,0,0)]*3,.105,pele,r);L['m',s]=tubo([(0,0,0)]*3,.175,pano,r);L['mao',s]=bola((0,0,0),(.15,.12,.16),pele,r);L['ded',s]=bola((0,0,0),(.05,.05,.1),pele,r);L['om',s]=bola((0,0,0),.185,pano,r)
    return dict(r=r,corpo=corpo,cab=cab,L=L,i=i,X=X,q=q)

def rosto(b,boca='D',sob='n',pisca=False,ox=0,oz=0):
    X=b['X']
    for k in('D','d','o','q','f','t'):
        for o in X[k]:o.hide_render=k!=boca
    for k in 'nt':
        for o in X.get('s'+k,[]):o.hide_render=k!=sob
    for o in X['palp']:o.hide_render=not pisca
    for o in X['iris']:
        if 'l0' not in o:o['l0']=list(o.location)
        l=o['l0'];o.location=(l[0]+ox*.045,l[1]+abs(ox)*.006,l[2]+oz*.04)
def area(p,alvo,e,c,s):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=c;l.size=s;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(V(alvo)-V(p)).to_track_quat('-Z','Y').to_euler();col.objects.link(o);return o
def mundo(h,f):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=cor(h);w.node_tree.nodes['Background'].inputs[1].default_value=f
def camera(lens,f):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);col.objects.link(o);S.camera=o;c.lens=lens;c.dof.use_dof=True;c.dof.aperture_fstop=f;return o
def olhar(cam,p,alvo,foco=None):
    cam.location=p;cam.rotation_euler=(V(alvo)-V(p)).to_track_quat('-Z','Y').to_euler();cam.data.dof.focus_distance=(V(foco or alvo)-V(p)).length
def ajusta(W,H,SP,exp=.6,vista='AgX'):
    S.render.engine='CYCLES';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=5;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.04;S.cycles.sample_clamp_indirect=4;S.render.resolution_x=W;S.render.resolution_y=H;S.render.use_persistent_data=True;S.view_settings.view_transform=vista;S.view_settings.look='AgX - Punchy' if vista=='AgX' else 'None';S.view_settings.exposure=exp
def grava(n):
    t0=time.time();S.render.filepath=os.path.abspath(n);S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=96;bpy.ops.render.render(write_still=True);print('quadro',n,round(time.time()-t0,1),flush=True)
