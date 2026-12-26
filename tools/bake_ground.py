"""Build the mobile ground crew meshes. See docs/handoff/16_AUDIO_AND_CREW.md.
Input is NVIDIA SimReady visual layers, CC BY 4.0. Physics and materials are
intentionally omitted. Supply a directory of asset folders as the first arg.
Dependencies: usd-core, scipy, fast-simplification, numpy.
"""
from pathlib import Path
from pxr import Usd, UsdGeom
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import numpy as np
import fast_simplification as simplify
import re, sys, json, struct, hashlib
ROOT = Path(__file__).resolve().parents[1]
SRC = Path(sys.argv[1])
REV = 'c87614185fef57102b9c9dc1d44b5fa7a2a5d844'
NAMES = dict(pip='vehicle_forklift_red_c01',scoot='vehicle_forklift_orange_a01',
 pallet='pallet_a01',crate='crate_plywood_b01', cart='cart_luggage_platform_a01',
 jack='palletJack_heavyDuty_a01',cone='construction_trafficCone_doubleBand_b01',
 chock='automotive_wheelChock_b01', handcart='handTruck_convertible_steel_red_a01',
 bag='warehouse_cargoBag_strapped_a01')
# meters, balanced for silhouette, not collider accuracy
base='243950';metal='8099a9'; tyre='182434'; red='f44728'; yellow='ffb516'; aqua='04b5a8'
def part(k,n):
    if k=='pip':
        if 'wheel' in n and 'steering' not in n:return (315,tyre)
        return dict(body=(3000,red),lightglass=(110,'fffacd'),mast_stage1=(430,base),
                    mast_stage2=(550,metal),mast_stage3=(350,base),mast_stage4=(460,yellow),
                    fork1=(110,metal),fork2=(110,metal)).get(n)
    if k=='scoot':
        if 'wheel' in n:return (70,tyre)
        return dict(body=(1450,aqua),fork=(435,base),rudder=(170,base),ruddebase=(80,yellow)).get(n)
    if k=='cart':return (120,tyre) if 'tire' in n else (85,metal) if 'wheel' in n else (675,'31a3df')
    if k=='jack':return (75,tyre) if 'wheel' in n else (710,yellow) if 'mainbody' in n else (160,base)
    if k=='handcart':return (82,tyre) if 'wheel' in n else (275,red) if n in ['body','handle'] else (60,metal)
    return {'pallet':(365,'d69a58'),'crate':(760,'e7b470'),'bag':(1020,'4294d8'),
            'cone':(290,'ff5c13'),'chock':(138,'ffc019')}[k]
def fetch(name):
    # Fetch only the referenced visual data, never execute downloaded content.
    from urllib.request import urlopen
    u='https://huggingface.co/api/datasets/nvidia/simready-assets/tree/'+REV+'/'+name+'?recursive=true'
    for item in json.load(urlopen(u)):
        p=item['path']
        if p not in [name+'/com.nvidia.simready.packaging.json']+[name+'/simready_usd/payloads/'+q for q in ('geometries.usd','base.usda','instances.usda')]:continue
        path=SRC/p
        path.parent.mkdir(exist_ok=True,parents=True)
        if not path.exists():path.write_bytes(urlopen('https://huggingface.co/datasets/nvidia/simready-assets/resolve/'+REV+'/'+p).read())
        assert path.stat().st_size==item['size']
        if 'lfs' in item:assert hashlib.sha256(path.read_bytes()).hexdigest()==item['lfs']['oid']
def triangles(mesh):
    counts=np.asarray(mesh.GetFaceVertexCountsAttr().Get())
    indices=np.asarray(mesh.GetFaceVertexIndicesAttr().Get())
    offsets=counts.cumsum()-counts
    return np.concatenate([indices[offsets[counts>j+1,None]+[0,j,j+1]] for j in range(1,int(counts.max())-1)])
def normals(p,f):
    # Rejoin coplanar triangles and split only hard creases after reduction.
    v=p[f]; n=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
    key=np.floor(n*1.45+.5).astype(int)
    k=np.column_stack((f.ravel(),key.repeat(3,axis=0)))
    i,inv=np.unique(k,axis=0,return_inverse=True)
    nr=np.zeros((len(i),3))
    np.add.at(nr,inv.ravel(),n.repeat(3,axis=0))
    nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-12)
    return p[i[:,0]],inv.reshape((-1,3)),nr
def reduce(p,f,budget):
    p,inv=np.unique(p.round(5),axis=0,return_inverse=True)
    f=inv.ravel()[f].astype(np.int32)
    edges=np.concatenate([f[:,[0,1]],f[:,[1,2]]])
    g=coo_matrix((np.ones(len(edges)),edges.T),shape=(len(p),)*2)
    t,ids=connected_components(g,directed=False)
    low=np.full((t,3),np.inf);hi=-low.copy()
    np.minimum.at(low,ids,p);np.maximum.at(hi,ids,p)
    use=np.linalg.norm(hi-low,axis=1)>max(.015,np.ptp(p,axis=0).max()*.033)
    f=f[use[ids[f[:,0]]]]
    assert len(f)>0
    if len(f)>budget:
        # Merge dense seam duplicates on a grid smaller than a screen pixel.
        # Average within cells, remove collapsed triangles, then simplify again.
        saved=(p,f)
        for step in (.0015,.0035,.006,.009,.014,.02,.027,.036,.048,.06):
            p,f=saved
            cell=np.ptp(p,axis=0).max()*step
            coords,key=np.unique(np.rint(p/cell).astype(int),axis=0,return_inverse=True)
            key=key.ravel()
            p=np.column_stack([np.bincount(key,weights=a)/np.bincount(key) for a in p.T])
            f=key[f]; order=np.sort(f,axis=1)
            f=f[(order[:,0]!=order[:,1])&(order[:,1]!=order[:,2])]
            f=f[np.unique(np.sort(f,axis=1),axis=0,return_index=True)[1]]
            if len(f)>budget:p,f=simplify.simplify(p,f.astype(np.int32),target_count=budget,agg=8)
            if len(f)<=1.10*budget:break
    v=p[f]
    keep=np.linalg.norm(np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]),axis=1)>1e-9
    return normals(p,f[keep])
def paint(k,n,p,orig,clr):
    colors=np.full(len(p),clr,'U6')
    x,y,z=p.T
    if k=='pip':
        if n=='body':
            colors[y<.28]=base
    if k=='scoot' and n=='body':
        colors[x>.45]=base
    if k=='cone':
        colors[y<.024]=base
    if k=='pallet':colors[y<.11]='af713a'
    if k=='cart' and 'tire' in n:colors[y<.015]='101825'
    rgb=np.array([bytes.fromhex(c) for c in colors],dtype='S3').view('u1').reshape(-1,3)/255
    return np.where(rgb>.04045,((rgb+.055)/1.055)**2.4,rgb/12.92)
def bake(k,name):
    if '--download' in sys.argv:fetch(name)
    assert json.loads((SRC/name/'com.nvidia.simready.packaging.json').read_text())['license'].lower()=='cc-by-4.0'
    stage=Usd.Stage.Open(str(SRC/name/'simready_usd/payloads/base.usda'))
    assert UsdGeom.GetStageUpAxis(stage)=='Z' and UsdGeom.GetStageMetersPerUnit(stage)==1
    cache=UsdGeom.XformCache(); raw=0
    for prim in stage.Traverse(Usd.TraverseInstanceProxies()):
        if not prim.IsA(UsdGeom.Mesh):continue
        n=re.sub(r'^sm_|_[abc]\d\d_mesh_\d\d$','',prim.GetName())
        mesh=UsdGeom.Mesh(prim); f=triangles(mesh);raw+=len(f)
        spec=part(k,n)
        if not spec:continue
        mat=np.array(cache.GetLocalToWorldTransform(prim))
        p=np.asarray(mesh.GetPointsAttr().Get())@mat[:3,:3]+mat[3,:3]
        if (np.linalg.det(mat[:3,:3])<0) != (mesh.GetOrientationAttr().Get()=='leftHanded'):f=f[:,::-1]
        # Local forward is +X, ground up +Y, width Z.
        p=p[:,[1,2,0]]*[-1,1,-1]
        # Shorten the exposed guard frame where the new cabin mounts.
        if n=='body' and k in ('pip','scoot'):
            cap=1.025 if k=='pip' else .97
            p[:,1]=np.minimum(p[:,1],cap)+np.maximum(p[:,1]-cap,0)*.064
        q,ix,ns=reduce(p,f,spec[0])
        c=paint(k,n,q,p,spec[1])
        label=k; scale=np.ones(3)
        if k=='pip':
            scale[2]=1.21
            if 'mast' in n:scale[1]=.492
            if n.startswith('fork') or n in ('mast_stage3','mast_stage4'):label='pipLift'
        if k=='scoot':
            scale[2]=1.24
            if n.startswith('fork'):label='scootLift'
        q*=scale;ns/=scale;ns/=np.maximum(np.linalg.norm(ns,axis=1,keepdims=True),1e-10)
        groups.setdefault(label,[]).append((q,ix,ns,c))
        # Grandstands repeat a tiny silhouette. The viewer and hangar keep the
        # detailed mesh. Reuse the full fork geometry to avoid thin lost tines.
        if label=='pip' and 'wheel' not in n and n!='lightglass':
            budget={'body':540,'mast_stage1':118,'mast_stage2':128}.get(n)
            if budget:
                v,fi,norm=reduce(q,ix,budget)
                colors=paint(k,n,v,p,spec[1])
                groups.setdefault('crowdBody',[]).append((v,fi,norm,colors))
    print(k,raw,sum(len(t[1]) for nm,g in groups.items() if nm.startswith(k) for t in g),flush=True)
def export():
    data=bytearray();nodes=[];meshes=[];views=[];attrs=[]
    def attr(q,dtype,ct,tp,norm=False):
        while len(data)%4:data.append(0)
        buf=q.astype(dtype).tobytes()
        views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(buf)))
        a=dict(bufferView=len(views)-1,componentType=ct,count=len(q),type=tp)
        if norm:a['normalized']=True
        if ct==5126:a.update(min=q.astype(dtype).min(0).tolist(),max=q.astype(dtype).max(0).tolist())
        attrs.append(a);data.extend(buf)
        return len(attrs)-1
    for name,parts in groups.items():
        p,f,n,c=zip(*parts); start=np.cumsum([0]+[len(v) for v in p])
        assert start[-1]<65536
        idx=np.concatenate([i+off for i,off in zip(f,start)]).ravel()
        pos=attr(np.concatenate(p),'<f4',5126,'VEC3')
        normal=attr(np.concatenate(n),'<f4',5126,'VEC3')
        rgb=attr(np.c_[np.rint(np.concatenate(c)*255),np.full(start[-1],255)],'u1',5121,'VEC4',True)
        prim=dict(attributes=dict(POSITION=pos,NORMAL=normal,COLOR_0=rgb),indices=attr(idx,'<u2',5123,'SCALAR'),material=0)
        nodes.append(dict(name=name,mesh=len(meshes)));meshes.append(dict(name=name,primitives=[prim]))
    while len(data)%4:data.append(0)
    obj=dict(asset=dict(version='2.0',generator='Hangar ground crew',copyright='Adapted from NVIDIA SimReady assets. CC BY 4.0. See LICENSES/GROUND.md'),
      scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,bufferViews=views,accessors=attrs,
      materials=[dict(pbrMetallicRoughness=dict(metallicFactor=.14,roughnessFactor=.38))],buffers=[dict(byteLength=len(data))])
    txt=json.dumps(obj,separators=(',',':')).encode()
    txt+=b' '*(-len(txt)%4)
    out=struct.pack('<4sIIII',b'glTF',2,28+len(txt)+len(data),len(txt),0x4e4f534a)+txt+struct.pack('<II',len(data),0x004e4942)+data
    (ROOT/'models/ground.glb').write_bytes(out)
    print('bytes',len(out))
groups={}
for k,name in NAMES.items():bake(k,name)
export()
