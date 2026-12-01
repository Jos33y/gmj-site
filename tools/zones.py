"""Time zone > [lat, lon, country] for the morning map, from the IANA tz database (zone.tab and links).
Run: python3 tools/zones.py   (writes public/map/zones.json)
A visitor's time zone places them on the map: no location permission, nothing precise stored."""
import json, re

def coord(s):
    m = re.match(r'([+-])(\d{2})(\d{2})(\d{2})?([+-])(\d{3})(\d{2})(\d{2})?$', s)
    sa, d1, m1, s1, so, d2, m2, s2 = m.groups()
    lat = (int(d1) + int(m1) / 60 + int(s1 or 0) / 3600) * (1 if sa == '+' else -1)
    lon = (int(d2) + int(m2) / 60 + int(s2 or 0) / 3600) * (1 if so == '+' else -1)
    return round(lat, 2), round(lon, 2)

zones = {}
for line in open('/usr/share/zoneinfo/zone.tab'):
    if line.startswith('#') or not line.strip():
        continue
    cc, c, tz = line.split('\t')[:3]
    lat, lon = coord(c)
    zones[tz.strip()] = [lat, lon, cc]
for line in open('/usr/share/zoneinfo/tzdata.zi'):
    if line.startswith('L '):
        _, target, alias = line.split()
        if target in zones and alias not in zones:
            zones[alias] = zones[target]
json.dump(dict(sorted(zones.items())), open('public/map/zones.json', 'w'), separators=(',', ':'))
print(len(zones), 'zones')
