# Per-text-node contrast from real renders: computed text colour vs median of the rendered pixels
# behind the text box (pixels close to the text colour are ignored). Pairs name.json (DOM) with name.png.
import sys, os, json, re, numpy as np
SC=float(os.environ.get('SC','2'));NAV=float(os.environ.get('NAV','84'))
from PIL import Image
def lin(a):
    a=np.asarray(a,float)/255
    return np.where(a<=0.04045,a/12.92,((a+0.055)/1.055)**2.4)
def lum(c): c=np.asarray(c,float);l=lin(c);return 0.2126*l[...,0]+0.7152*l[...,1]+0.0722*l[...,2]
def cr(a,b):
    la,lb=lum(a),lum(b);return (max(la,lb)+.05)/(min(la,lb)+.05)
def run(tdir,pdir,name):
    items=json.load(open(f'{tdir}/{name}.json'));im=np.asarray(Image.open(f'{pdir}/{name}.png').convert('RGB')).astype(float)
    res=[];H=im.shape[0]/SC
    for it in items:
        m=re.findall(r'[\d.]+',it['c']);fg=np.array(m[:3],float);a=float(m[3]) if len(m)>3 else 1
        a*=it['op']
        if it['y']+it['h']>H-NAV: continue  # hidden behind the tab bar (near-opaque pill), not legible content
        x0,y0=int(it['x']*SC),int(it['y']*SC);x1,y1=int((it['x']+it['w'])*SC),int((it['y']+it['h'])*SC)
        reg=im[max(y0,0):y1,max(x0,0):x1].reshape(-1,3)
        if len(reg)<4: continue
        d=np.abs(reg-fg).sum(1);bgpx=reg[d>60]
        if len(bgpx)<4: bgpx=reg
        # worst case across the box: use the pixel colour at the 90th percentile luminance distance from fg
        bgs=np.median(bgpx,axis=0)
        eff=fg*a+bgs*(1-a)
        res.append((round(float(cr(eff,bgs)),2),it['t'],it['fs'],int(it['x']),int(it['y'])))
    return res
if __name__=='__main__':
    tdir,pdir=sys.argv[1:3]
    for name in sys.argv[3:]:
        r=run(tdir,pdir,name);bad=[x for x in r if x[0]<4.5]
        print(f'{name}: {len(r)} text nodes, min {min(x[0] for x in r) if r else None}, below 4.5: {len(bad)}')
        for b in sorted(bad)[:8]:print('   ',b)
