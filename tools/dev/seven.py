from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
import numpy as np, cv2, json, sys
f=TTFont(sys.argv[1]); gs=f.getGlyphSet(); cmap=f.getBestCmap(); g=cmap[ord('7')]
upm=f['head'].unitsPerEm
bp=BoundsPen(gs); gs[g].draw(bp); x0,y0,x1,y1=bp.bounds
# flip y: svg coords, origin at bbox top-left
from fontTools.pens.transformPen import TransformPen
sp=SVGPathPen(gs); tp=TransformPen(sp,(1,0,0,-1,-x0,y1)); gs[g].draw(tp)
d=sp.getCommands(); W,H=x1-x0,y1-y0
# rasterise to find the deepest inside point (zoom origin)
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.basePen import BasePen
s=0.5; img=np.zeros((int(H*s)+4,int(W*s)+4),np.uint8)
class P(BasePen):
  def __init__(s_,gs): super().__init__(gs); s_.polys=[]; s_.cur=[]
  def _moveTo(s_,p): s_.cur=[p]
  def _lineTo(s_,p): s_.cur.append(p)
  def _curveToOne(s_,a,b,c):
    p0=s_.cur[-1]
    for t in np.linspace(0,1,12)[1:]:
      s_.cur.append(tuple((1-t)**3*np.array(p0)+3*(1-t)**2*t*np.array(a)+3*(1-t)*t*t*np.array(b)+t**3*np.array(c)))
  def _qCurveToOne(s_,a,b):
    p0=s_.cur[-1]
    for t in np.linspace(0,1,12)[1:]:
      s_.cur.append(tuple((1-t)**2*np.array(p0)+2*(1-t)*t*np.array(a)+t*t*np.array(b)))
  def _closePath(s_): s_.polys.append(s_.cur); s_.cur=[]
pp=P(gs); gs[g].draw(pp)
polys=[np.array([[(x-x0)*s+2,(y1-y)*s+2] for x,y in pl],np.int32) for pl in pp.polys]
cv2.fillPoly(img,polys,255)
dt=cv2.distanceTransform(img,cv2.DIST_L2,5)
# prefer the lower half of the stem (the diagonal), deepest point there
h=img.shape[0]; dt2=dt.copy(); dt2[:int(h*0.45)]=0
yy,xx=np.unravel_index(dt2.argmax(),dt2.shape)
print(json.dumps({'d':d,'w':round(W),'h':round(H),'ox':round((xx-2)/s),'oy':round((yy-2)/s),'r':round(float(dt2.max())/s)}))
