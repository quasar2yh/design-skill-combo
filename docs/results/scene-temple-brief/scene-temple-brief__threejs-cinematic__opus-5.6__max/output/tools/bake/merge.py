# 간접광 굽기 3/4: 정점별 값(float)을 sqrt 부호화한 8비트 RGBA로 모은다. 실행: python tools/bake/merge.py <작업 폴더> <출력 bake.raw>
import sys, json, os, numpy as np
D,out=sys.argv[1],sys.argv[2]; meta=json.load(open(os.path.join(D,'meta.json'))); S0=np.array([1.20,0.0100,0.200,1.0],np.float32); S2=np.array([0.60,1.0,0.320,1.0],np.float32); parts=[]
for it in meta['items']:
    if not it['baked']: continue
    a=np.fromfile(os.path.join(D,it['name']+'.lit'),dtype=np.float32).reshape(-1,4); assert len(a)==it['nv'],it['name']; S=S2 if it['zone']==2 else S0; b=np.clip(a/S,0,1); b[:,:3]=np.sqrt(b[:,:3]); parts.append(np.round(b*255).astype(np.uint8))
o=np.concatenate(parts); o.tofile(out); print(out,o.shape,o.mean(0))
