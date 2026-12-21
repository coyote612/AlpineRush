"""Reproduce v0.3 resort geometry from downloaded USGS GeoTIFF and OSM XML extracts.
Usage: python build_terrain.py /path/to/pcdem.tif /path/to/pcmap*.osm
The distributed parkcity.json already contains the elevation and OSM subset.
"""
import sys,json,math,xml.etree.ElementTree as ET
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.interpolate import PchipInterpolator
tif,*osm=sys.argv[1:]
img=Image.open(tif);dem=np.asarray(img,dtype=float);tie=img.tag_v2[33922];scale=img.tag_v2[33550];west,north=tie[3],tie[4];dlon,dlat=scale[:2]
lat0,lon0=40.64,-111.54; mx=111195*math.cos(math.radians(lat0)); mz=111195
def world(a,b):return [(b-lon0)*mx,(a-lat0)*mz]
def latlon(x,z):return z/mz+lat0,x/mx+lon0
def ele(x,z):
 a,b=latlon(x,z);u=(b-west)/dlon-.5;v=(north-a)/dlat-.5
 return float(map_coordinates(dem,[[v],[u]],order=1,mode='nearest')[0])
nodes={};ways={}
for f in osm:
 root=ET.parse(f).getroot()
 for n in root.findall('node'):nodes[n.get('id')]=(float(n.get('lat')),float(n.get('lon')))
 for w in root.findall('way'):
  tags={p.get('k'):p.get('v') for p in w.findall('tag')}
  if tags.get('piste:type')=='downhill' and tags.get('name') and tags.get('area')!='yes':ways[w.get('id')]=(tags,[n.get('ref') for n in w.findall('nd')])
def raw(id):
 tag,refs=ways[id];return np.array([world(*nodes[n]) for n in refs])
def oriented(id):
 q=raw(id)
 if ele(*q[0])<ele(*q[-1]):q=q[::-1]
 return q
choices=[
 ('main-bowl','Jupiter summit','Main Bowl',['137624975'],'expert',17),
 ('silver-cliff','Jupiter summit','Silver Cliff',['137624982'],'expert',16),
 ('first-bowl','Jupiter Peak','1st Bowl',['137624962'],'expert',18),
 ('east-face','Jupiter Peak','East Face',['137625231'],'expert',18),
 ('pioneer-comstock','Jupiter Peak','Pioneer Ridge → Comstock',['777199440','137625238'],'expert',15),
 ('home-run','Upper Bonanza area','Home Run (upper section)',['1343884062'],'easy',17),
 ('parleys','Upper Bonanza area',"Parley’s Park",['137624957'],'intermediate',18),
 ]
routes=[]
for id,start,name,ids,diff,width in choices:
 parts=[oriented(i) for i in ids];q=parts[0]
 for part in parts[1:]:
  if np.linalg.norm(q[-1]-part[-1])<np.linalg.norm(q[-1]-part[0]):part=part[::-1]
  assert np.linalg.norm(q[-1]-part[0])<25
  q=np.concatenate([q,part[1:] if np.linalg.norm(q[-1]-part[0])<1 else part])
 dist=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; keep=np.r_[True,np.diff(dist)>0.1];q=q[keep];dist=dist[keep]
 sample=np.linspace(0,dist[-1],max(3,math.ceil(dist[-1]/7)+1))
 # smooth source line at a scale comparable with DEM resolution; endpoint coordinates retained
 path=np.column_stack([PchipInterpolator(dist,q[:,i])(sample) for i in (0,1)])
 for i in (0,1):path[:,i]=gaussian_filter(path[:,i],1.0,mode='nearest')
 path[0]=q[0];path[-1]=q[-1]
 hh=[ele(*p) for p in path]
 arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]
 routes.append(dict(id=id,start=start,name=name,ids=ids,difficulty=diff,width=width,length=round(float(arc[-1]),1),startElevation=round(hh[0]),endElevation=round(hh[-1]),drop=round(hh[0]-hh[-1]),points=[[round(float(x),2),round(float(z),2)] for x,z in path]))
 print(id, routes[-1]['length'],routes[-1]['drop'],len(path))
trails=[]
for id,(tags,refs) in ways.items():
 if any(n not in nodes for n in refs) or len(refs)<2:continue
 pts=raw(id)
 if any((abs(x)>4400 or abs(z)>4600) for x,z in pts):continue
 # exclude neighboring Deer Valley from labeled Park City selectable routes; other nearby map lines shown as mapped pistes.
 trails.append(dict(id=id,name=tags['name'],difficulty=tags.get('piste:difficulty','unknown'),points=[[round(float(x),1),round(float(z),1)] for x,z in pts]))
# 401x401 regular grid in local metres; full DEM query spacing ~13-17m.
nx=401;nz=401;xmin=-4100;xmax=4050;zmin=-4200;zmax=5000
xs=np.linspace(xmin,xmax,nx);zs=np.linspace(zmin,zmax,nz)
xx,zz=np.meshgrid(xs,zs);a=zz/mz+lat0;b=xx/mx+lon0
e=map_coordinates(dem,[(north-a)/dlat-.5,(b-west)/dlon-.5],order=1,mode='nearest')
e=np.round(e,1)
assert np.isfinite(e).all()
data=dict(source='USGS 3DEP DEM export 2026-12-21; OpenStreetMap contributors',origin=[lat0,lon0],xmin=xmin,xmax=xmax,zmin=zmin,zmax=zmax,nx=nx,nz=nz,base=1900,values=e.ravel().tolist(),routes=routes,trails=trails)
with open('parkcity.json','w') as f:json.dump(data,f,separators=(',',':'))
print('trails',len(trails),'grid',e.shape,'elev',e.min(),e.max())
