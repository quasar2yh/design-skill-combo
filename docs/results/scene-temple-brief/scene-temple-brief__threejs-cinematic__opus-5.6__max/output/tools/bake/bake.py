# 간접광 굽기 2/4: Cycles로 정점마다 빛을 모은다. 실행: blender -b -P tools/bake/bake.py -- <작업 폴더> <표본 수>
import bpy, sys, json, os, math, numpy as np, time
argv=sys.argv[sys.argv.index('--')+1:]; D=argv[0]; SPP=int(argv[1]) if len(argv)>1 else 512
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX','CUDA'):
    try:
        pr.compute_device_type=t; pr.get_devices(); [setattr(d,'use',d.type==t) for d in pr.devices]; break
    except Exception as e: print('dev',e)
sc.cycles.device='GPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=False; sc.cycles.use_adaptive_sampling=False; sc.cycles.max_bounces=8; sc.cycles.diffuse_bounces=7; sc.cycles.glossy_bounces=2; sc.cycles.sample_clamp_indirect=12.0; sc.cycles.caustics_reflective=False
meta=json.load(open(os.path.join(D,'meta.json'))); L=meta['L']
def mat(n,c):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); b=nt.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs['Color'].default_value=(*c,1); nt.links.new(b.outputs[0],o.inputs[0]); return m
mats=[mat('ext',(.16,.155,.13)),mat('cor',(.27,.225,.165)),mat('cha',(.31,.27,.21)),mat('gold',(.80,.52,.20)),mat('ground',(.06,.06,.04)),mat('water',(.02,.03,.03))]
objs={}
for it in meta['items']:
    P=np.fromfile(os.path.join(D,it['name']+'.pos'),dtype=np.float32).reshape(-1,3); I=np.fromfile(os.path.join(D,it['name']+'.idx'),dtype=np.uint32).astype(np.int32)
    B=np.stack([P[:,0],-P[:,2],P[:,1]],1); me=bpy.data.meshes.new(it['name']); me.vertices.add(len(B)); me.vertices.foreach_set('co',B.ravel()); n=len(I); me.loops.add(n); me.loops.foreach_set('vertex_index',I); me.polygons.add(n//3); me.polygons.foreach_set('loop_start',np.arange(0,n,3,dtype=np.int32)); me.polygons.foreach_set('use_smooth',np.ones(n//3,dtype=bool)); me.update(calc_edges=True)
    if it['baked']: a=me.color_attributes.new('bake','FLOAT_COLOR','POINT'); me.color_attributes.active_color=a
    ob=bpy.data.objects.new(it['name'],me); me.materials.append(mats[it['mat']]); sc.collection.objects.link(ob); objs[it['name']]=(ob,it)
def quad(name,co,m):
    me=bpy.data.meshes.new(name); me.from_pydata([(x,-z,y) for x,y,z in co],[],[tuple(range(len(co)))]); me.materials.append(m); ob=bpy.data.objects.new(name,me); sc.collection.objects.link(ob); return ob
w=L['water']; C=L['cha']; quad('water',[(C['x']+9*math.cos(a),w,C['z']-9*math.sin(a)) for a in np.linspace(0,2*math.pi,48,endpoint=False)],mats[5])
# 바깥에서 벽 틈으로 새는 빛을 막는 덮개 (회랑/돔 바깥은 흙속)
quad('cap1',[(-9,-2.5,-3.3),(-1.9,-2.5,-3.3),(-1.9,14,-3.3),(-9,14,-3.3)],mats[1]); quad('cap2',[(9,-2.5,-3.3),(1.9,-2.5,-3.3),(1.9,14,-3.3),(9,14,-3.3)],mats[1]); quad('cap3',[(-1.9,4.9,-3.3),(1.9,4.9,-3.3),(1.9,14,-3.3),(-1.9,14,-3.3)],mats[1])
quad('soil',[(-60,-.4,60),(60,-.4,60),(60,-.4,-2),(-60,-.4,-2)],mats[4])
def world(fn):
    W,H=512,256; u=(np.arange(W)+.5)/W; v=(np.arange(H)+.5)/H; U,V=np.meshgrid(u,v); az=-(U-.5)*2*math.pi; el=(V-.5)*math.pi; x=np.cos(el)*np.cos(az); y=np.cos(el)*np.sin(az); z=np.sin(el); # blender dir
    val=fn(x,z,-y) # three 좌표 (x, up, z)
    im=bpy.data.images.new('env',W,H,float_buffer=True); px=np.ones((H,W,4),np.float32); px[...,0]=px[...,1]=px[...,2]=val; im.pixels.foreach_set(px.ravel()); wd=sc.world or bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputWorld'); b=nt.nodes.new('ShaderNodeBackground'); t=nt.nodes.new('ShaderNodeTexEnvironment'); t.image=im; nt.links.new(t.outputs[0],b.inputs[0]); nt.links.new(b.outputs[0],o.inputs[0]); return wd
def sky(x,y,z):
    c=np.array([-.42,.80,.43]); c/=np.linalg.norm(c); d=x*c[0]+y*c[1]+z*c[2]; a=np.arccos(np.clip(d,-1,1)); ss=np.clip((y+.05)/.6,0,1); return .30*ss*ss*(3-2*ss)+4.2*np.exp(-(a/.50)**2)+.02
def run(names,typ,**k):
    bpy.ops.object.select_all(action='DESELECT'); obs=[objs[n][0] for n in names]; [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]; t=time.time(); bpy.ops.object.bake(type=typ,target='VERTEX_COLORS',**k); print('BAKED',typ,k,len(names),'%.1fs'%(time.time()-t)); r={}
    for n in names:
        a=objs[n][0].data.color_attributes['bake']; b=np.empty(len(a.data)*4,np.float32); a.data.foreach_get('color',b); r[n]=b.reshape(-1,4)[:,:3].copy()
    return r
names=[i['name'] for i in meta['items'] if i['baked']]; ext=[i['name'] for i in meta['items'] if i['baked'] and i['zone']==0]; cor=[i['name'] for i in meta['items'] if i['baked'] and i['zone']==1]; cha=[i['name'] for i in meta['items'] if i['baked'] and i['zone']==2]
res={n:np.zeros((objs[n][1]['nv'],4),np.float32) for n in names}; lum=lambda a:a@np.array([.2126,.7152,.0722],np.float32)
# 1) 하늘빛
world(sky); r=run(ext+cor,'DIFFUSE',pass_filter={'DIRECT','INDIRECT'}); [res[n].__setitem__((slice(None),0),lum(v)) for n,v in r.items()]
# 2) 회랑 천장 구멍 (간접광만)
world(lambda x,y,z:x*0)
def sun(d,strength,ang):
    l=bpy.data.lights.new('sun','SUN'); l.energy=strength; l.angle=ang; o=bpy.data.objects.new('sun',l); import mathutils; v=mathutils.Vector((d[0],-d[2],d[1])); o.rotation_euler=v.to_track_quat('Z','Y').to_euler(); sc.collection.objects.link(o); return o
ar=bpy.data.lights.new('shaft','AREA'); ar.shape='DISK'; ar.size=.84; ar.energy=3.1416; ar.spread=math.radians(12); ao=bpy.data.objects.new('shaft',ar); ao.location=(.52,10.75,4.6); sc.collection.objects.link(ao)
r=run(cor,'DIFFUSE',pass_filter={'INDIRECT'}); [res[n].__setitem__((slice(None),1),lum(v)) for n,v in r.items()]; ao.hide_render=True
# 3) 보물실 빛기둥 (간접광만)
H=np.array([L['hole'][0],meta['topY']+.2,L['hole'][2]]); A=np.array(L['aim']); d=(H-A)/np.linalg.norm(H-A); s=sun(d,math.pi,math.radians(.6)); r=run(cha,'DIFFUSE',pass_filter={'INDIRECT'}); [res[n].__setitem__((slice(None),2),lum(v)) for n,v in r.items()]; s.hide_render=True
# 금에 한 번 튕긴 빛일수록 누렇다: 청/적 비율을 둘째 채널에 담는다(보물실은 회랑 구멍 빛을 쓰지 않는다)
for n,v in r.items(): res[n][:,1]=np.clip((v[:,2]+.58*6e-4)/(v[:,0]+6e-4),0,1)
# 3-2) 천장 구멍으로 내려오는 하늘빛
al=bpy.data.lights.new('oculus','AREA'); al.shape='DISK'; al.size=2.5; al.energy=100.; ob=bpy.data.objects.new('oculus',al); ob.location=(L['hole'][0],-L['hole'][2],meta['topY']+.28); sc.collection.objects.link(ob)
r=run(cha,'DIFFUSE',pass_filter={'DIRECT','INDIRECT'}); [res[n].__setitem__((slice(None),0),lum(v)) for n,v in r.items()]; ob.hide_render=True
# 4) AO
sc.cycles.samples=max(128,SPP//4); sc.world.light_settings.distance=1.1; r=run(names,'AO'); [res[n].__setitem__((slice(None),3),v[:,0]) for n,v in r.items()]
for n in names: res[n].tofile(os.path.join(D,n+'.lit'))
ch=np.concatenate([res[n] for n in cha]); print('PCT cha oculus',np.percentile(ch[:,0],[10,50,90,99,99.9]),'ratio',np.percentile(ch[:,1],[1,10,50,90,99]),'beam',np.percentile(ch[:,2],[10,50,90,99,99.9]))
al=np.concatenate([res[n] for n in ext+cor]); print('PCT sky',np.percentile(al[:,0],[50,90,99,99.9]),'shaft',np.percentile(al[:,1],[50,90,99,99.9]),'beam',np.percentile(al[:,2],[50,90,99,99.9]),'ao',np.percentile(al[:,3],[1,10,50,90]))
