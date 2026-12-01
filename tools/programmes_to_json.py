"""Convert the programme sheet export (data/programmes-YYYY.csv) into src/content/programmes.json,
which the schedule engine reads for themes. Run after exporting the Drive sheet as CSV.

Usage: python3 tools/programmes_to_json.py data/programmes-2026.csv src/content/programmes.json
"""
import csv, json, re, sys

KIND = {
    'Thursday': 'thursday', '3-Day Programme': 'three-day', 'Cross Over': 'cross-over',
    'Prophetic Hour': 'prophetic-hour', 'Covenant of His Mercy': 'covenant', 'Anniversary': 'anniversary',
    'Annual fast': 'shiloh', 'Special event': 'special', 'Outreach': 'outreach',
}
src, out = sys.argv[1], sys.argv[2]
themes, months, year = [], [], None
for row in csv.DictReader(open(src, encoding='utf-8')):
    t = row['type'].strip()
    if t == 'Year theme':
        year = {'year': int(row['start'][:4]), 'theme': row['title_theme'].strip(), 'tagline': row['tagline_or_series'].strip(), 'scripture': row['scripture'].strip()}
        continue
    if t == 'New month':
        prophecy = row['notes'].strip()
        prophecy = prophecy[len('Prophecy:'):].strip() if prophecy.lower().startswith('prophecy:') else ''
        months.append({'month': row['start'][:7], 'theme': row['title_theme'].strip(), 'scripture': row['scripture'].strip(), 'prophecy': prophecy})
        continue
    kind = KIND.get(t)
    if not kind:
        continue
    entry = {'kind': kind, 'date': row['start'].strip(), 'theme': row['title_theme'].strip()}
    if row['tagline_or_series'].strip():
        entry['tagline'] = row['tagline_or_series'].strip()
    if kind == 'three-day' and row['day_breakdown'].strip():
        parts = [re.sub(r'^\w{3} \d{1,2}:\s*', '', p.strip()) for p in row['day_breakdown'].split('|')]
        entry['days'] = parts
    if row['guests'].strip():
        entry['guests'] = row['guests'].strip()
    if row['scripture'].strip():
        entry['scripture'] = row['scripture'].strip()
    themes.append(entry)
json.dump({'year': year, 'months': months, 'themes': themes}, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(themes), 'themes,', len(months), 'months')
