// Lista do que o botão "Baixar o jogo" guarda no aparelho: caminhada/brincar/offline.json { arquivos: { caminho: [bytes, resumo] }, voz: média por idioma }
// Rodar SEMPRE antes de publicar imagem, som ou texto novo: node tools/offline_lista.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '../caminhada/brincar'), arquivos = {}, voz = {};
const poe = p => { let b = fs.readFileSync(path.join(R, p)); if (/json$/.test(p)) b = Buffer.from(b.toString('utf8').replace(/\r/g, '')); arquivos[p] = [b.length, createHash('sha1').update(b).digest('hex').slice(0, 8)]; };
const anda = d => { for (const e of fs.readdirSync(path.join(R, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) { const p = d + '/' + e.name; e.isDirectory() ? anda(p) : /\.(webp|png|jpg|svg|json)$/.test(p) && poe(p); } };
anda('img'); for (const l of ['en', 'es']) poe(`i18n/${l}.json`);
for (const f of fs.readdirSync(path.join(R, 'audio')).sort()) if (/^sfx_.*mp3$/.test(f)) poe('audio/' + f);
for (const [l, d] of [['pt', 'audio'], ['en', 'audio/en'], ['es', 'audio/es']]) { const t = fs.readdirSync(path.join(R, d)).filter(f => /mp3$/.test(f) && !/^sfx_/.test(f)).map(f => fs.statSync(path.join(R, d, f)).size); voz[l] = Math.round(t.reduce((a, b) => a + b, 0) / (t.length || 1)); }
fs.writeFileSync(path.join(R, 'offline.json'), JSON.stringify({ voz, arquivos }));
console.log(Object.keys(arquivos).length, 'arquivos,', (Object.values(arquivos).reduce((a, b) => a + b[0], 0) / 1e6).toFixed(1), 'MB + vozes');
