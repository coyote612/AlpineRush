import json, math, urllib.request, concurrent.futures
a=(40.638,-111.525); b=(40.6508,-111.5075)
lat0=a[0]+.25*(b[0]-a[0]); lon0=a[1]+.25*(b[1]-a[1]); lat1=a[0]+.92*(b[0]-a[0]); lon1=a[1]+.92*(b[1]-a[1])
m=111195; ml=m*math.cos(math.radians(lat0)); east=(lon1-lon0)*ml; north=(lat1-lat0)*m; length=math.hypot(east,north); ex,ny=east/length,north/length
width=1200; z0=-180; z1=length+180; nx=17; nz=29
points=[]
for iz in range(nz):
 z=z0+(z1-z0)*iz/(nz-1)
 for ix in range(nx):
  x=-width/2+width*ix/(nx-1)
  points.append((lat0+(ny*z-ex*x)/m,lon0+(ex*z+ny*x)/ml))
def get(p):
 u='https://api.open-meteo.com/v1/elevation?latitude='+','.join(f'{a:.6f}' for a,b in p)+'&longitude='+','.join(f'{b:.6f}' for a,b in p)
 with urllib.request.urlopen(u,timeout=25) as f: return json.load(f)['elevation']
batches=[points[i:i+80] for i in range(0,len(points),80)]
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: values=sum(pool.map(get,batches),[])
data=dict(nx=nx,nz=nz,width=width,z0=z0,z1=z1,length=length,lat0=lat0,lon0=lon0,lat1=lat1,lon1=lon1,values=values)
assert len(values)==nx*nz and all(isinstance(v,(int,float)) for v in values)
open('alpine/terrain.json','w').write(json.dumps(data,separators=(',',':')))
print('length',length,'center elevations',values[8::nx], 'min',min(values))
