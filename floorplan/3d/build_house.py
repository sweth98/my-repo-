"""Builds the 3D house + garden from the floor plan (plan metres: x east, y south -> Blender X, -Y)."""
import bpy, bmesh, math, sys, os
from mathutils import Vector
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, col, rough=0.6, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    return m
def hx(h):
    h = h.lstrip('#'); return tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))
M = {k: mat(k, hx(v), r, a) for k,(v,r,a) in {
 'wall':('f4efe6',.8,1),'wallint':('faf7f0',.8,1),'floor':('d9c3a0',.5,1),'roof':('55585c',.7,1),
 'grass':('7fae52',.95,1),'soil':('6b4a2e',1,1),'wood':('b98d5f',.6,1),'dark':('2b2b2b',.5,1),
 'glass':('b9e3f5',.05,.25),'leaf':('4f9a3a',.8,1),'leaf2':('e0a33d',.8,1),'leaf3':('d9544f',.8,1),
 'trunk':('5b3b1e',.9,1),'gravel':('cfc9bd',1,1),'road':('55575a',.9,1),'water':('5fb7e0',.05,.8),
 'bed':('cdd9e8',.8,1),'sofa':('8fa3b8',.9,1),'white':('f2f2f2',.4,1),'counter':('c9c9c9',.4,1),
 'hedge':('2f6b2a',1,1),'pink':('e56b8f',.8,1),'shed':('d4c4a8',.8,1),'carA':('7f93b5',.3,1),'carB':('b59a9a',.3,1),
 'tile':('e6e2da',.3,1),'brown':('8a6a40',.7,1),'frame':('2a7ea8',.4,1)}.items()}

def mk(obj, m, coll=None):
    obj.data.materials.append(M[m]) if m else None
    if coll: 
        for c in obj.users_collection: c.objects.unlink(obj)
        coll.objects.link(obj)
    return obj
colls = {n: bpy.data.collections.new(n) for n in ('House','Garden','Roof','Furniture')}
for c in colls.values(): sc.collection.children.link(c)

def box(x1,y1,x2,y2,z1,z2,m,coll='Garden',name='box'):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object; o.name = name
    o.scale = (abs(x2-x1), abs(y2-y1), abs(z2-z1))
    o.location = ((x1+x2)/2, -(y1+y2)/2, (z1+z2)/2)
    bpy.ops.object.transform_apply(scale=True)
    return mk(o, m, colls[coll])
def cyl(x,y,r,z1,z2,m,coll='Garden',sx=1,sy=1,v=32,name='cyl'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=z2-z1)
    o = bpy.context.active_object; o.name=name; o.location=(x,-y,(z1+z2)/2); o.scale=(sx,sy,1)
    bpy.ops.object.transform_apply(scale=True)
    return mk(o,m,colls[coll])
def ball(x,y,z,r,m,coll='Garden',sz=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r)
    o=bpy.context.active_object; o.location=(x,-y,z); o.scale=(1,1,sz)
    return mk(o,m,colls[coll])
def smooth(o):
    for p in o.data.polygons: p.use_smooth=True

# ---------- ground ----------
box(-6,-4,36,33,-0.3,0,'grass',name='ground')
box(-6,27.6,36,33,-0.28,0.03,'road',name='street')
box(-6,27.2,36,27.6,-0.28,0.08,'gravel',name='kerb')
# hedges
box(0,0,0.4,27.2,0,1.8,'hedge',name='hedgeW'); box(29.6,0,30,27.2,0,1.8,'hedge',name='hedgeE'); box(0,0,30,0.4,0,1.8,'hedge',name='hedgeN')
# ---------- house ----------
HX1,HX2,HY1,HY2 = 2,24,10,23
H=2.7; TE,TI=0.3,0.12
box(HX1-.2,HY1-.2,HX2+.2,HY2+.2,-0.25,0.12,'wall',name='slab')
walls=[]  # (x1,y1,x2,y2)
def wh(y,x1,x2,t): walls.append((x1-t/2,y-t/2,x2+t/2,y+t/2))
def wv(x,y1,y2,t): walls.append((x-t/2,y1-t/2,x+t/2,y2+t/2))
wh(HY1,HX1,HX2,TE); wh(HY2,HX1,HX2,TE); wv(HX1,HY1,HY2,TE); wv(HX2,HY1,HY2,TE)
wh(16.5,HX1,HX2,TI); wh(18.5,HX1,HX2,TI); wh(13.5,7.5,10,TI)
for x in (7.5,10,16.5): wv(x,HY1,16.5,TI)
for x in (7,12,14.5,18.5,21.5): wv(x,18.5,HY2,TI)
wobjs=[box(*w,0,H,'wall',name='wall') for w in walls]
# openings: (x1,y1,x2,y2,sill,top,kind)  kind: door/glass/win/gap
op=[]
def dh(x,y,w,k='door',s=0,t=2.1): op.append((x,y-.4,x+w,y+.4,s,t,k))
def dv(x,y,w,k='door',s=0,t=2.1): op.append((x-.4,y,x+.4,y+w,s,t,k))
dv(7.5,11,.9); dv(7.5,14.5,.9); dh(3.2,16.5,1); dh(15,16.5,1.4); dh(19,16.5,1.4)
for x in (4,9,12.5,15.6,22.2): dh(x,18.5,.9)
dv(18.5,19.3,2,'gap'); dv(16.5,11.5,3.5,'gap'); dh(19.2,23,1.4,'front')
dh(11,10,4.5,'glass',0,2.4); dh(18,10,4.5,'glass',0,2.4)
for x1,x2,y in [(3,6.5,10),(3,6,23),(8,11,23),(15.2,17.8,23),(13,13.8,23)]: dh(x1,y,x2-x1,'win',.9,2.2)
for y1,y2,x in [(12,15,2),(11,15,24)]: dv(x,y1,y2-y1,'win',.9,2.2)
bpy.context.view_layer.update()
def ov(a,b): return a[0]<b[2] and a[2]>b[0] and a[1]<b[3] and a[3]>b[1]
for w,o in zip(walls,wobjs):
    mods=0
    for c in op:
        if ov(w,c):
            cu=box(c[0],c[1],c[2],c[3],c[4]-0.0,c[5],'dark',name='cut')
            cu.location.x+=0
            m=o.modifiers.new('b','BOOLEAN'); m.object=cu; m.operation='DIFFERENCE'; m.solver='EXACT'
            bpy.context.view_layer.objects.active=o
            bpy.ops.object.modifier_apply(modifier=m.name)
            bpy.data.objects.remove(cu,do_unlink=True)
for c in op:  # fills
    cx1,cy1,cx2,cy2=c[:4]
    if c[6] in('glass','win'):
        horiz=(cy2-cy1)<1
        if horiz: box(cx1,(cy1+cy2)/2-.03,cx2,(cy1+cy2)/2+.03,c[4],c[5],'glass',name='glass')
        else: box((cx1+cx2)/2-.03,cy1,(cx1+cx2)/2+.03,cy2,c[4],c[5],'glass',name='glass')
        if c[6]=='glass':
            for i in range(0,5): 
                x=cx1+i*(cx2-cx1)/4; box(x-.03,cy1+.35,x+.03,cy1+.45,0,2.4,'frame',name='mullion')
    if c[6]=='front': box(cx1,(cy1+cy2)/2-.05,cx2,(cy1+cy2)/2+.05,0,2.1,'wood',name='frontdoor')
# floor finishes
FL={'wood':[(2,10,7.5,16.5),(10,10,16.5,16.5),(2,18.5,7,23),(7,18.5,12,23),(14.5,18.5,18.5,23)],
    'tile':[(7.5,10,10,16.5),(12,18.5,14.5,23),(16.5,10,24,16.5),(21.5,18.5,24,23)],
    'floor':[(2,16.5,24,18.5),(18.5,18.5,21.5,23)]}
for m,rs in FL.items():
    for r in rs: box(*r,0.12,0.14,m if m!='wood' else 'wood',name='floorfin')
# roof (flat, overhang)
box(HX1-.6,HY1-.6,HX2+.6,HY2+.6,H,H+.25,'roof','Roof',name='roof')
# ---------- furniture ----------
F=lambda *a,**k: box(*a,coll='Furniture',**k)
F(3.2,11.2,5.8,13.4,0,.5,'bed'); F(3.2,11.2,5.8,11.45,0,.9,'wood'); F(2.4,11.2,3,11.8,0,.5,'wood'); F(6,11.2,6.6,11.8,0,.5,'wood')
F(8,10.4,9.8,11.1,0,.5,'white'); F(8,11.6,8.9,13.2,0,.4,'white'); F(9,12,9.8,12.8,0,.8,'white')
F(7.8,13.7,9.7,13.95,1.6,1.65,'wood'); F(7.8,16,9.7,16.25,1.6,1.65,'wood')
F(10.6,13.8,14.6,15.2,0,.8,'sofa'); F(10.6,11.2,11.8,13.6,0,.8,'sofa'); F(12.4,12,14.4,13.3,0,.4,'brown'); F(14.8,10.6,16.1,11.1,0,.5,'dark'); F(14.9,10.6,16,10.65,.5,1.4,'dark')
F(17,10.2,23.8,10.85,0,.9,'counter'); F(23.2,10.2,23.85,13.4,0,.9,'counter'); F(17,10.2,23.8,10.3,1.4,2.2,'counter')
F(20.6,12.2,23.1,13.2,0,.95,'counter'); F(17.8,13.6,21,14.9,.7,.75,'brown'); F(18.1,13.7,18.3,14.8,0,.7,'wood'); F(20.5,13.7,20.7,14.8,0,.7,'wood')
for i in range(3):
    for yy in (13.15,15.05): F(17.9+i*1.3,yy-.2,18.3+i*1.3,yy+.2,0,.45,'brown')
for bx in (3.2,8.2): F(bx,19,bx+2.6,21,0,.5,'bed'); F(bx,19,bx+2.6,19.25,0,.9,'wood')
F(12.3,18.8,14.2,19.6,0,.5,'white'); F(12.2,19.8,12.9,21.1,0,.4,'white'); F(12.3,21.8,14.2,22.3,0,.85,'white')
F(14.8,21.9,18.2,22.5,.7,.75,'brown'); F(14.8,19,15.2,21.6,0,1.8,'wood'); F(16.3,21,16.9,21.6,0,.45,'dark')
F(22,21.7,22.9,22.6,0,.9,'white'); F(23,21.7,23.9,22.6,0,.9,'white')
# ---------- garden ----------
def terrace():
    box(9,7.7,23.3,9.85,0,.15,'wood',name='terrace')
    for (x,y) in [(12.4,7.8),(17.6,7.8),(12.4,9.7),(17.6,9.7)]: box(x-.07,y-.07,x+.07,y+.07,.15,2.5,'wood',name='post')
    for i in range(12): box(12.3,7.75+i*.2,17.8,7.85+i*.2,2.5,2.58,'wood',name='slat')
    box(12.3,7.7,12.5,9.8,2.4,2.5,'wood'); box(17.5,7.7,17.7,9.8,2.4,2.5,'wood')
    box(13.5,8.3,16.5,9.5,.7,.78,'brown'); box(13.8,8.4,14,9.4,0,.7,'wood'); box(16,8.4,16.2,9.4,0,.7,'wood')
    for k in range(4):
        for yy in (8.0,9.6): box(13.8+k*.7,yy,14.3+k*.7,yy+.35,0,.5,'wood')
    box(19.5,8.2,22,9.5,0,.5,'sofa'); box(19.5,8.2,22,8.45,0,.9,'sofa')
terrace()
cyl(14.5,4.5,6.5,0.001,.05,'grass',v=64,sy=2.7/6.5,name='lawn')
bpy.data.objects['lawn'].data.materials[0]=mat('lawn',hx('9ccc65'),1)
cyl(18.5,6.3,1.5,.05,.07,'water',v=48,sy=.8/1.5,name='pond')
for i in range(4):
    for j in range(2):
        x,y=1+j*3.1,1+i*2.0
        box(x,y,x+2.6,y+1.5,0,.4,'wood',name='bedframe'); box(x+.1,y+.1,x+2.5,y+1.4,.3,.42,'soil',name='soil')
        for a in range(3):
            for b in range(2): ball(x+.5+a*.8,y+.5+b*.5,.55,.18,'leaf',sz=1.3)
# greenhouse
gx1,gy1,gx2,gy2=22,1,27.5,5
box(gx1,gy1,gx2,gy2,0,.15,'white',name='ghbase')
for (a,b,c,d) in [(gx1,gy1,gx2,gy1+.05),(gx1,gy2-.05,gx2,gy2),(gx1,gy1,gx1+.05,gy2),(gx2-.05,gy1,gx2,gy2)]: box(a,b,c,d,.15,2.2,'glass',name='ghglass')
for i in range(6): 
    x=gx1+i*(gx2-gx1)/5
    box(x-.03,gy1-.02,x+.03,gy1+.05,.15,2.2,'frame'); box(x-.03,gy2-.05,x+.03,gy2+.02,.15,2.2,'frame')
mesh=bpy.data.meshes.new('ghroof'); ob=bpy.data.objects.new('ghroof',mesh); colls['Garden'].objects.link(ob)
Y=lambda y:-y
v=[(gx1,Y(gy1),2.2),(gx2,Y(gy1),2.2),(gx2,Y(gy2),2.2),(gx1,Y(gy2),2.2),(gx1,Y((gy1+gy2)/2),3.0),(gx2,Y((gy1+gy2)/2),3.0)]
mesh.from_pydata(v,[],[(0,1,5,4),(4,5,2,3)]); ob.data.materials.append(M['glass'])
for (a,b,c,d) in [(gx1,gy1,gx2,gy1+.05),(gx1,gy2-.05,gx2,gy2)]: pass
box(22.4,1.4,27.1,2.2,.7,.8,'wood'); box(22.4,3.8,27.1,4.6,.7,.8,'wood')
for i in range(8): 
    ball(22.8+i*.55,1.8,1.0,.15,'leaf',sz=1.4); ball(22.8+i*.55,4.2,1.0,.15,'leaf',sz=1.4)
# trees
def tree(x,y,r,m='leaf'):
    cyl(x,y,.12,0,1.8,'trunk',v=12); b=ball(x,y,2.3,r*1.6,m,sz=.85); smooth(b)
for x,m in [(8,'leaf'),(10.5,'leaf2'),(13,'leaf3'),(15.5,'leaf')]: tree(x,1.3,.6,m)
tree(4.5,25.2,1.2); tree(21,25.5,.9)
# herb spiral, compost, shed
cyl(24.3,7.4,.9,0,.3,'gravel',v=24); cyl(24.3,7.4,.55,.3,.55,'leaf',v=24); cyl(24.3,7.4,.25,.55,.8,'leaf',v=24)
box(26.2,6.2,27.8,7.8,0,.9,'brown',name='compost')
box(26.2,8.2,29,9.9,0,2.3,'shed',name='shed'); box(26,8,29.2,10.1,2.3,2.45,'roof',name='shedroof'); box(26.9,9.85,27.7,9.95,0,1.9,'wood')
# carport
box(24.6,17,29.4,27,-.0,.03,'gravel',name='driveway')
for (x,y) in [(24.7,17.1),(29.3,17.1),(24.7,22.4),(29.3,22.4)]: box(x-.08,y-.08,x+.08,y+.08,0,2.6,'dark',name='post')
box(24.5,16.9,29.5,22.6,2.6,2.75,'roof',name='carroof')
for (x1,m) in [(25.4,'carA'),(27.3,'carB')]:
    box(x1,18,x1+1.6,21.2,.2,.8,m,name='car'); box(x1+.1,18.6,x1+1.5,20.3,.8,1.35,m,name='cabin'); box(x1+.12,18.65,x1+1.48,20.25,.85,1.3,'glass')
box(15.8,23,17.6,26.9,0,.04,'gravel',name='path')
box(6.2,23.6,13.8,24.8,0,.15,'soil',name='frontbed')
for i in range(6): ball(7+i*1.1,24.2,.35,.28,'pink',sz=.9)
# room labels (flat text)
labels=[('Primary Bedroom',4.75,14.7),('Living Room',13.2,15.9),('Kitchen / Dining',20.2,11.7),('Bedroom 2',4.5,22.1),('Bedroom 3',9.5,22.1),('Study',16.5,20.2),('Entry',20,20.5),('Utility',22.7,20.4),('Bath',13.2,20.4),('Ensuite',8.75,13.1)]
for s,x,y in labels:
    bpy.ops.object.text_add(location=(x,-y,.2)); t=bpy.context.active_object; t.data.body=s
    t.data.size=.38; t.data.align_x='CENTER'; t.data.align_y='CENTER'; t.data.materials.append(M['dark'])
    for c in t.users_collection: c.objects.unlink(c.objects[t.name]) if False else None
    colls['Furniture'].objects.link(t); sc.collection.objects.unlink(t) if t.name in sc.collection.objects else None
# ---------- light / camera ----------
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
sk=w.node_tree.nodes.new('ShaderNodeTexSky'); sk.sky_type='MULTIPLE_SCATTERING'
sk.sun_elevation=math.radians(48); sk.sun_rotation=math.radians(200); sk.sun_intensity=.4; sk.sun_disc=False
w.node_tree.links.new(sk.outputs['Color'],w.node_tree.nodes['Background'].inputs['Color'])
sun=bpy.data.lights.new('sun','SUN'); sun.energy=1.6; sun.angle=math.radians(2)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so); so.rotation_euler=(math.radians(50),math.radians(8),math.radians(-35))
sc.render.engine='CYCLES'; sc.cycles.samples=48; sc.cycles.use_denoising=True; sc.cycles.device='CPU'
sc.render.resolution_x,sc.render.resolution_y=1600,1000
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=-0.6
cam=bpy.data.cameras.new('cam'); co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
tgt=bpy.data.objects.new('tgt',None); sc.collection.objects.link(tgt); tgt.location=(14,-15,0)
def shot(name,loc,lens,roof,ortho=None):
    colls['Roof'].hide_render=not roof; colls['Roof'].hide_viewport=not roof
    co.location=loc; cam.lens=lens
    for c in list(co.constraints): co.constraints.remove(c)
    if ortho: cam.type='ORTHO'; cam.ortho_scale=ortho; co.rotation_euler=(0,0,0)
    else:
        cam.type='PERSP'; tc=co.constraints.new('TRACK_TO'); tc.target=tgt; tc.track_axis='TRACK_NEGATIVE_Z'; tc.up_axis='UP_Y'
    sc.render.filepath=os.path.join(OUT,name); bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'house.blend'))
try:
    colls['Roof'].hide_render=False
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'house.glb'),export_format='GLB')
except Exception as e: print('gltf export failed',e)
mode=sys.argv[-1] if sys.argv[-1] in('fast','full') else 'full'
if mode=='fast': sc.cycles.samples=12; sc.render.resolution_x,sc.render.resolution_y=800,500
shot('render_cutaway.png',(42,-44,30),32,False)
shot('render_with_roof.png',(40,-42,22),30,True)
shot('render_topdown.png',(14.5,-15,60),50,False,ortho=36)
