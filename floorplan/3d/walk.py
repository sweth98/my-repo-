"""First-person walkthrough. Usage: python3 walk.py START END   (renders frames START..END-1 into frames/)"""
import bpy, math, os, sys
OUT=os.path.dirname(os.path.abspath(__file__))
FPS=12; SPEED=1.7; EYE=1.6
# waypoints in plan metres: (x, y, pause_frames, look_at(x,y) or None)
W=[(17.2,27.0,0,None),(19.9,24.6,0,None),(19.9,21.0,8,(19.9,17.0)),(19.9,17.5,0,None),
   (19.7,15.6,0,None),(19.5,13.6,22,(22.5,11.5)),(19.3,13.4,0,None),(17.5,13.0,0,None),(13.5,13.6,28,(11.5,12.0)),
   (15.7,14.8,0,None),(15.7,17.5,0,None),(5.0,17.5,0,None),(3.7,17.5,0,None),(3.7,15.5,0,None),(4.6,13.5,26,(4.6,11.2)),
   (6.6,11.45,0,None),(8.8,11.5,14,(8.8,10.3)),(6.6,11.45,0,None),(4.6,14.0,0,None),(3.7,15.8,0,None),(3.7,17.5,0,None),
   (4.45,17.5,0,None),(4.45,20.6,24,(4.5,22.8)),(4.45,17.5,0,None),(9.45,17.5,0,None),(9.45,20.6,24,(9.5,22.8)),(9.45,17.5,0,None),
   (13.0,17.5,0,None),(13.0,20.2,14,(13.2,22.6)),(13.0,17.5,0,None),(16.0,17.5,0,None),(16.05,20.4,20,(17.5,22.4)),(16.05,17.6,0,None),
   (19.9,17.5,0,None),(19.9,21.5,10,(19.9,23.5))]
pos=[];yaw=[];roof=[];look=[]
def hd(a,b): return math.atan2(-(b[1]-a[1]),b[0]-a[0])   # blender y = -plan y
cur=W[0][:2]; h=hd(W[0][:2],W[1][:2])
def addf(p,y,r): pos.append(p); yaw.append(y); roof.append(r)
for i in range(1,len(W)):
    a=W[i-1]; b=W[i]; d=math.dist(a[:2],b[:2]); n=max(1,int(d/SPEED*FPS)); th=hd(a,b)
    for k in range(n):
        t=(k+1)/n; p=(a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
        addf(p,th,not(p[1]<23.2 and 2<p[0]<24 and i>2) )
    if b[2]:
        tgt=hd(b[:2],b[3]) if b[3] else th
        for k in range(b[2]): addf(b[:2],tgt,roof[-1])
# unwrap yaw, then gaussian smooth
for i in range(1,len(yaw)):
    while yaw[i]-yaw[i-1]>math.pi: yaw[i]-=2*math.pi
    while yaw[i]-yaw[i-1]<-math.pi: yaw[i]+=2*math.pi
def smooth(v,s):
    r=int(s*3); k=[math.exp(-(i*i)/(2*s*s)) for i in range(-r,r+1)]; n=len(v); o=[]
    for i in range(n):
        acc=0;w=0
        for j,kk in zip(range(-r,r+1),k):
            q=min(max(i+j,0),n-1); acc+=kk*v[q]; w+=kk
        o.append(acc/w)
    return o
px=smooth([p[0] for p in pos],5); py=smooth([p[1] for p in pos],5); yw=smooth(yaw,7)
N=len(px)
if len(sys.argv)<3: print('frames',N,'seconds',N/FPS); sys.exit(0)
a,b=int(sys.argv[-2]),min(int(sys.argv[-1]),N)
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT,'house.blend'))
sc=bpy.context.scene; cam=sc.camera; cam.data.type='PERSP'; cam.data.lens=20; cam.data.clip_start=0.05
for c in list(cam.constraints): cam.constraints.remove(c)
sc.render.resolution_x,sc.render.resolution_y=854,480; sc.cycles.samples=10; sc.render.threads_mode="FIXED"; sc.render.threads=1; sc.render.fps=FPS
sc.cycles.use_denoising=(os.environ.get("NODN")!="1"); sc.view_settings.exposure=-0.7
os.makedirs(os.path.join(OUT,'frames'),exist_ok=True)
R=bpy.data.collections['Roof']
for f in range(a,b):
    cam.location=(px[f],-py[f],EYE); cam.rotation_euler=(math.radians(90),0,yw[f]-math.radians(90))
    R.hide_render=not roof[f]
    sc.render.filepath=os.path.join(OUT,'frames','f%04d.png'%f); bpy.ops.render.render(write_still=True)
