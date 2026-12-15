// Extrai as frases em português que aparecem para a criança (literais nos .js + falas.json) -> i18n/frases_pt.json
import fs from 'node:fs';
const ARQ = ['brincar.js','arca.js','daniel.js','jesus.js','jonas.js','moises.js','globo.js','minha.js','minha_boneco.js'];
const set = new Set(Object.keys(JSON.parse(fs.readFileSync('audio/falas.json','utf8'))));
const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\$]|\\.)*)`/g;
const ruim = /\.webp|\.mp3|\.json|px|rgba?\(|^#|url\(|=>|\bvar\(|linear-gradient|^[a-z_\-0-9]+$|translate|scale|cubic|ease|^[\d .%,-]+$|^\w+\s\w+$(?<![A-ZÁÉÍÓÚÃÕÇa-z]{2,} [a-záéíóúãõç]{2,})/;
for (const f of ARQ) {
  const src = fs.readFileSync(f, 'utf8'); let m;
  while ((m = re.exec(src))) {
    let s = (m[1] ?? m[2] ?? m[3] ?? '').replace(/\\'/g, "'").replace(/\\"/g, '"').trim();
    if (s.length < 2 || !/[A-Za-zÀ-ú]/.test(s)) continue;
    if (/[{};<>]|\b(const|function|return)\b|\\n/.test(s)) continue;
    if (ruim.test(s) && !/[áéíóúãõçâêô!?]/i.test(s)) continue;
    if (!/[A-ZÀ-Ú]/.test(s[0]) && !/^[¡¿"♪(…]/.test(s) && !/[!?.]$/.test(s)) continue; // frase começa com maiúscula ou termina com pontuação
    set.add(s);
  }
}
const out = [...set].sort();
fs.writeFileSync('i18n/frases_pt.json', JSON.stringify(out, null, 1));
console.log(out.length);
