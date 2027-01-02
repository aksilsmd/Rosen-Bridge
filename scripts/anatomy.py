"""Generate head and hand LODs from the CC0 MakeHuman mesh.
Usage: python3 scripts/anatomy.py base.obj (see docs/FIELD.md).
"""
import collections, json, math, sys, pathlib
vertices, faces = [], []
with open(sys.argv[1]) as source:
    for line in source:
        a = line.split()
        if not a:
            continue
        if a[0]=='v':
            vertices.append(tuple(map(float,a[1:4])))
        if a[0]=='g':
            body=a[1]=='body'
        if a[0]=='f' and body:
            faces.append([int(k.split('/')[0])-1 for k in a[1:]])

def extract(kind, cell):
    buckets=collections.defaultdict(list)
    remap={}
    for i,(x,y,z) in enumerate(vertices):
        if kind=='head':
            if y<5.72 or abs(x)>1.12: continue
            p=(z-.35, y-5.8, x)
        else:
            if x<3.48 or y>2.9 or z<1.38: continue
            # Rotate forearm axis downwards. Palm faces inwards.
            dx,dy,dz=x-4.19,y-2.57,z-1.6
            p=(.62*dz+.78*dy, .47*dy-.60*dz-.65*dx, .76*dx+.39*dy-.50*dz)
        key=tuple(round(k/cell) for k in p)
        buckets[key].append(p)
        remap[i]=key
    ids={k:j for j,k in enumerate(buckets)}
    xyz=[[sum(c)/len(c) for c in zip(*pts)] for pts in buckets.values()]
    tris=[]
    normals=[[0.,0.,0.] for p in xyz]
    for f in faces:
        if not all(i in remap for i in f): continue
        seq=[ids[remap[i]] for i in f]
        for j in range(1,len(seq)-1):
            t=seq[0],seq[j],seq[j+1]
            if len(set(t))<3:continue
            a,b,c=[xyz[i] for i in t]
            u=[q-p for p,q in zip(a,b)]
            v=[q-p for p,q in zip(a,c)]
            for k in range(3):
                d=u[k-2]*v[k-1]-u[k-1]*v[k-2]
                for i in t:normals[i][k]+=d
            tris.extend(t)
    data=[]
    for p,n in zip(xyz,normals):
        length=math.sqrt(sum(i*i for i in n)) or 1
        data.extend(round(i*1000) for i in p)
        data.extend(round(i*127/length) for i in n)
    print(kind,len(xyz),len(tris)//3)
    return [data,tris]

models={'heads':[extract('head',x) for x in [.005,.102,.24]],'hands':[extract('hand',x) for x in [.02,.115]]}
path=pathlib.Path(__file__).resolve().parents[1]/'data'/'anatomy.json'
path.write_text(json.dumps({'anatomy':models},separators=(',',':'))+'\n')
