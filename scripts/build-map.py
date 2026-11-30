"""Rebuild the local geographic basemap from Natural Earth (public domain).

Requires Shapely. Downloads verified HTTPS source GeoJSON into a temporary folder;
no network requests or Python dependencies are needed by the running website.
"""
import hashlib
import json
import tempfile
import urllib.request
from pathlib import Path
from shapely import make_valid
from shapely.geometry import box, mapping, shape

ROOT = Path(__file__).resolve().parents[1]
BOUNDS = box(51.2, 22.4, 57.5, 26.7)
BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
NAMES = ['ne_110m_admin_0_countries', 'ne_10m_admin_0_countries', 'ne_10m_roads', 'ne_10m_populated_places', 'ne_10m_urban_areas']

def rounded(value):
    if isinstance(value, float): return round(value, 6)
    if isinstance(value, list): return [rounded(v) for v in value]
    if isinstance(value, dict): return {k: rounded(v) for k, v in value.items()}
    return value

def feature(geom, name='', kind=''):
    return {'type': 'Feature', 'properties': {'name': name, 'type': kind}, 'geometry': mapping(geom)}

def collection(features):
    return {'type': 'FeatureCollection', 'features': features}

if __name__ == '__main__':
    source, evidence = {}, []
    with tempfile.TemporaryDirectory() as folder:
        for name in NAMES:
            url = BASE + name + '.geojson'
            path = Path(folder) / (name + '.geojson')
            urllib.request.urlretrieve(url, path)
            evidence.append({'url': url, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()})
            source[name] = json.loads(path.read_text())['features']
    land = []
    for f in source[NAMES[0]]:
        geom = make_valid(shape(f['geometry'])).difference(BOUNDS).simplify(.035, preserve_topology=True)
        if not geom.is_empty: land.append(feature(geom, f['properties']['NAME']))
    for f in source[NAMES[1]]:
        geom = shape(f['geometry'])
        if geom.intersects(BOUNDS): land.append(feature(make_valid(geom).intersection(BOUNDS).simplify(.00008, preserve_topology=True), f['properties']['NAME']))
    result = {'land': collection(land)}
    for key, name in [('roads', NAMES[2]), ('urban', NAMES[4])]:
        features = []
        for f in source[name]:
            geom = shape(f['geometry'])
            if not geom.intersects(BOUNDS): continue
            geom = make_valid(geom).intersection(BOUNDS).simplify(.00008, preserve_topology=True)
            if not geom.is_empty:
                p = f['properties']
                features.append(feature(geom, p.get('name') or p.get('label') or '', p.get('type', '')))
        result[key] = collection(features)
    result['places'] = [{'name': f['properties']['NAMEASCII'] or f['properties']['NAME'], 'coordinates': f['geometry']['coordinates'], 'rank': f['properties']['SCALERANK']} for f in source[NAMES[3]] if BOUNDS.contains(shape(f['geometry']))]
    result['source'] = {'name': 'Natural Earth 1:10m regional / 1:110m world context', 'license': 'Public domain', 'url': 'https://www.naturalearthdata.com/', 'resolution': 'Regional geography; not a street navigation map'}
    (ROOT / 'src/map-data.json').write_text(json.dumps(rounded(result), separators=(',', ':')))
    (ROOT / 'scripts/map-sources.json').write_text(json.dumps(evidence, indent=2) + '\n')
