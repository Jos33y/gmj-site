"""Convert an OpenStreetMap export of Abule Egba into the hero's street layer.

Usage: python3 tools/osm_to_streets.py <export.osm> src/content/streets.json
Writes streets (by class) and building footprints projected into the hero's 1200 x 720 space.
Data: (c) OpenStreetMap contributors, ODbL. The site credits it wherever the streets appear.
"""
import json, math, sys
import xml.etree.ElementTree as ET

src, out = sys.argv[1], sys.argv[2]
W, H = 1200, 720
root = ET.parse(src).getroot()
b = root.find('bounds').attrib
minlat, maxlat, minlon, maxlon = (float(b[k]) for k in ('minlat', 'maxlat', 'minlon', 'maxlon'))
c = math.cos(math.radians((minlat + maxlat) / 2))
# Fit the export to cover the hero (like background-size: cover), keeping true proportions
span_x, span_y = (maxlon - minlon) * c, (maxlat - minlat)
s = max(W / span_x, H / span_y)
ox = (W - span_x * s) / 2
oy = (H - span_y * s) / 2

def P(lat, lon):
    return round((lon - minlon) * c * s + ox, 1), round((maxlat - lat) * s + oy, 1)

nodes = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in root.iter('node')}
CLASS = {'trunk': 'major', 'primary': 'major', 'secondary': 'major', 'tertiary': 'main',
         'residential': 'street', 'unclassified': 'street', 'service': 'lane', 'footway': 'lane'}
streets, buildings = [], []
for w in root.iter('way'):
    tags = {t.get('k'): t.get('v') for t in w.iter('tag')}
    pts = [P(*nodes[n.get('ref')]) for n in w.iter('nd') if n.get('ref') in nodes]
    if len(pts) < 2:
        continue
    if 'highway' in tags and tags['highway'] in CLASS:
        d = 'M' + 'L'.join(f'{x} {y}' for x, y in pts)
        name = tags.get('name', '').replace('Adepebga', 'Adepegba')  # OSM spelling slip
        streets.append({'d': d, 'cls': CLASS[tags['highway']], 'name': name})
    elif 'building' in tags and len(pts) > 3:
        buildings.append('M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts[:-1]) + 'Z')

json.dump({'width': W, 'height': H, 'bounds': [minlat, minlon, maxlat, maxlon], 'scale': s, 'offset': [ox, oy], 'cos': c,
           'streets': streets, 'buildings': buildings}, open(out, 'w'), separators=(',', ':'))
print(len(streets), 'streets,', len(buildings), 'buildings')
