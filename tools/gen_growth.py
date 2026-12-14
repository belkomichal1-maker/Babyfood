"""Generuje www/js/data/growth-who.js z WHO LMS tabuliek (balík pygrowup, ktorý ich preberá z WHO Child Growth Standards 2006)."""
import json, sys
src, out = sys.argv[1], sys.argv[2]
def load(name, key):
    d = json.load(open(f"{src}/{name}"))
    rows = []
    for r in d:
        x = float(r[key])
        rows.append([x, float(r['L']), float(r['M']), float(r['S'])])
    return rows
res = {}
for sex in ('boys', 'girls'):
    s = 'M' if sex == 'boys' else 'F'
    res[s] = {
        'wfa': [r for r in load(f'wfa_{sex}_0_5_zscores.json', 'Month') if r[0] <= 36],
        'lfa': [r for r in load(f'lhfa_{sex}_0_2_zscores.json', 'Month') if r[0] <= 24],
        'hcfa': [r for r in load(f'hcfa_{sex}_0_5_zscores.json', 'Month') if r[0] <= 36],
        'wfl': load(f'wfl_{sex}_0_2_zscores.json', 'Length'),
    }
with open(out, 'w') as f:
    f.write('// WHO Child Growth Standards (2006) – LMS parametre. Zdroj: WHO MGRS, tabuľky prevzaté z balíka pygrowup 0.8.2.\n')
    f.write('// Formát: [vek v mesiacoch alebo dĺžka v cm, L, M, S]\n')
    f.write('export const WHO_LMS = ' + json.dumps(res, separators=(',', ':')) + ';\n')
print('ok', {k: {kk: len(v) for kk, v in res[k].items()} for k in res})
