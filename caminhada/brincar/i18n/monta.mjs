// Junta frases_pt.json + trad_*.tsv -> en.json / es.json ({ pt: tradução }). Avisa o que faltar.
import fs from 'node:fs';
process.chdir(new URL('.', import.meta.url).pathname.slice(1));
const pt = JSON.parse(fs.readFileSync('frases_pt.json', 'utf8'));
const en = {}, es = {};
for (const f of ['trad_1.tsv', 'trad_2.tsv']) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { if (!l.trim()) continue; const [i, e, s] = l.split('\t'); const k = pt[+i]; if (!k) throw new Error('indice ' + i); en[k] = e; es[k] = s; }
for (const l of fs.readFileSync('trad_3.tsv', 'utf8').split(/\r?\n/)) { if (!l.trim()) continue; const [k, e, s] = l.split('\t'); en[k] = e; es[k] = s; }
const falta = pt.filter(k => !(k in en) && !/^M\d/.test(k));
fs.writeFileSync('en.json', JSON.stringify(en, null, 1)); fs.writeFileSync('es.json', JSON.stringify(es, null, 1));
console.log('en', Object.keys(en).length, 'faltam', falta);
