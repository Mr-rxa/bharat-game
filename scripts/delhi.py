"""Rebuild the game map from an OSM API 0.6 XML extract. Requires Shapely 2."""
import json,sys,math,xml.etree.ElementTree as ET
from shapely.geometry import LineString,Polygon,box
from shapely.ops import unary_union,polygonize
from shapely.geometry.polygon import orient
root=ET.parse(sys.argv[1]).getroot()
nodes={n.get('id'):(round((float(n.get('lon'))-77.21949)*97700),round((28.63286-float(n.get('lat')))*110800)) for n in root.findall('node')}
bounds=box(-980,-980,980,980)
roads=[]; buildings=[]; parks=[]; names=[]
widths=dict(primary=13,secondary=12,tertiary=11,residential=8,unclassified=8,service=6,living_street=6,trunk=13)
def parts(g):
    if g.is_empty:return []
    return list(g.geoms) if hasattr(g,'geoms') else [g]
def flat(pts):
    return [round(k) for pt in pts for k in pt]
def metadata(t):
    name=t.get('name:en',t.get('name','')).strip()
    try: h=float(t.get('height','0').replace('m','').strip())
    except ValueError: h=0
    return (name if not name.isnumeric() else '',h if 3<=h<=150 else 0)
for way in root.findall('way'):
    t={s.get('k'):s.get('v') for s in way.findall('tag')}
    pts=[nodes[n.get('ref')] for n in way.findall('nd') if n.get('ref') in nodes]
    if len(pts)<2: continue
    road=t.get('highway','')
    if road.replace('_link','') in widths and t.get('tunnel','no')=='no' and t.get('area')!='yes' and t.get('access')!='private' and t.get('service') not in ['driveway','parking_aisle']:
        name=t.get('name:en',t.get('name',''))
        if name not in names:names.append(name)
        w=widths.get(road,7)
        if name=='Inner Circle':w=15
        if name=='Outer Circle':w=16
        if name=='Middle Circle':w=10
        one=t.get('oneway') in ['yes','1','-1'] or t.get('junction')=='roundabout'
        if t.get('oneway')=='-1':pts.reverse()
        for line in parts(LineString(pts).intersection(box(-880,-910,880,910))):
            if line.length<2:continue
            roads.append([names.index(name),w,int(one),*flat(line.coords)])
    elif len(pts)>3 and pts[0]==pts[-1]:
        park=t.get('leisure') in ['garden','park'] or t.get('landuse') in ['grass','forest','recreation_ground'] or t.get('natural') in ['wood','scrub']
        if not park and ('building' not in t or t['building'] in ['roof','no'] or t.get('location')=='underground' or t.get('layer','').startswith('-') or t.get('building:levels')=='0'):continue
        g=Polygon(pts).buffer(0).intersection(bounds)
        if park:
            for a in parts(g.simplify(2)):
                if a.area>60:parks.append(flat(list(a.exterior.coords)[:-1]))
            continue
        try:levels=round(float(t.get('building:levels','0')))
        except ValueError:levels=0
        if levels<1:levels=2 if g.distance(box(-210,-210,210,210))<100 else 2+int(way.get('id'))%4
        buildings.append((g,min(17,levels),metadata(t)))
# A number of Connaught Place arcades are multipolygons made from several ways.
ways={w.get('id'):[nodes[e.get('ref')] for e in w.findall('nd') if e.get('ref') in nodes] for w in root.findall('way')}
for rel in root.findall('relation'):
    t={s.get('k'):s.get('v') for s in rel.findall('tag')}
    if 'building' not in t or t.get('type')!='multipolygon' or t.get('layer','').startswith('-'):continue
    try: levels=min(17,max(1,int(t.get('building:levels','3'))))
    except ValueError: levels=3
    rings=[ways[m.get('ref')] for m in rel.findall('member') if m.get('role')=='outer' and len(ways.get(m.get('ref'),[]))>2]
    for area in polygonize(rings):
        buildings.append((area.buffer(0).intersection(bounds),levels,metadata(t)))
# Use road buffers to keep scaled traffic lanes clear of buildings near the centreline.
clear=unary_union([LineString(list(zip(r[3::2],r[4::2]))).buffer(r[1]*0.45,quad_segs=2) for r in roads])
blocks=[]; buildings_meta={}
for g,levels,meta in buildings:
    if g.area<42:continue
    for a in parts(g.difference(clear).simplify(1.25)):
        if a.area<42: continue
        if any(meta): buildings_meta[len(blocks)]=meta
        blocks.append([levels,*flat(list(orient(a,sign=1).exterior.coords)[:-1])])
print(len(roads),len(blocks),len(parks),len(names))
with open('src/delhi/streets.json','w') as out:json.dump(dict(names=names,roads=roads,blocks=blocks,parks=parks),out,separators=(',',':'),ensure_ascii=False)
for r in roads:
    if names[r[0]]=='Inner Circle': print(r)
print(names[:70])

gates={}; shops=[]; flag=None
for n in root.findall('node'):
    x,z=nodes[n.get('id')]
    if abs(x)>360 or abs(z)>360:continue
    t={a.get('k'):a.get('v') for a in n.findall('tag')}
    name,height=metadata(t)
    if t.get('railway')=='subway_entrance' and t.get('ref','').isdigit() and math.hypot(x-19,z-9)<158:
        gates.setdefault(t['ref'],[x,z])
    if t.get('man_made')=='flagpole' and height>40:flag=[x,z,height]
    if name and len(name)<=38 and (t.get('shop') or t.get('amenity') in ('restaurant','cafe','cinema','bank','post_office')):
        shops.append([x,z,name])
with open('src/delhi/places.json','w') as f:
    json.dump(dict(buildings=buildings_meta,gates=gates,flag=flag,shops=shops),f,separators=(',',':'),ensure_ascii=False)
