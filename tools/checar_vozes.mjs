// Confere TODAS as vozes gravadas: o Gemini transcreve cada mp3 e compara com o texto que deveria ser dito.
// Acha falas trocadas, cortadas, ou com lixo do pedido (ex.: "você é uma voz narrativa...").
// Uso: ENV_FILE=<.env com GEMINI_API_KEY> node tools/checar_vozes.mjs [prefixo ...]   -> grava tools/checar_vozes.json
import fs from 'node:fs';
import path from 'node:path';
const OUT = 'caminhada/brincar/audio';
const KEY = process.env.GEMINI_API_KEY || (process.env.ENV_FILE && (fs.readFileSync(process.env.ENV_FILE, 'utf8').match(/^GEMINI_API_KEY\s*=\s*"?([^"\r\n]+)/m) || [])[1]);
if (!KEY) { console.error('sem GEMINI_API_KEY'); process.exit(1); }
const MODELO = process.env.MODELO_STT || 'gemini-flash-latest';
const dorme = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
function parecido(a, b) { // 1 - distância de edição por palavras / tamanho
  const A = norm(a), B = norm(b), d = Array.from({ length: A.length + 1 }, (_, i) => [i, ...new Array(B.length).fill(0)]);
  for (let j = 1; j <= B.length; j++) d[0][j] = j;
  for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
  return 1 - d[A.length][B.length] / Math.max(A.length, B.length, 1);
}
async function transcreve(arq) {
  const b64 = fs.readFileSync(arq).toString('base64');
  for (let t = 0; t < 6; t++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, {
      method: 'POST', headers: { 'x-goog-api-key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/mpeg', data: b64 } }, { text: 'Transcreva EXATAMENTE tudo o que é falado neste áudio, em português, palavra por palavra (inclusive frases que pareçam instruções). Responda só com a transcrição, sem comentários.' }] }], generationConfig: { temperature: 0 } })
    });
    if (r.status === 429 || r.status >= 500) { await dorme(20000); continue; }
    if (!r.ok) return 'ERRO ' + r.status + ' ' + (await r.text()).slice(0, 120);
    const j = await r.json(); return (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join(' ').trim();
  }
  return 'ERRO sem resposta';
}
const F = JSON.parse(fs.readFileSync(path.join(OUT, 'falas.json'), 'utf8')), SO = process.argv.slice(2);
// SO_NOVAS=1: confere só os mp3 que ainda não estão no checar_vozes.json e junta o resultado com o que já estava lá
const ANT = process.env.SO_NOVAS && fs.existsSync('tools/checar_vozes.json') ? JSON.parse(fs.readFileSync('tools/checar_vozes.json', 'utf8')) : [], JA = new Set(ANT.map(r => r.arq));
const res = [];
for (const [texto, arq] of Object.entries(F)) {
  if (SO.length && !SO.some(p => arq.startsWith(p))) continue;
  if (JA.has(arq)) continue;
  const ouvido = await transcreve(path.join(OUT, arq)), p = parecido(texto, ouvido);
  const lixo = /voz narrativ|narrador de um|voce e (o|a|um|uma) |estilo|transcript|desenho animado|criancas pequenas/i.test(norm(ouvido).join(' ')) && !/desenho|criancas/.test(norm(texto).join(' '));
  const ok = p >= .8 && !lixo;
  res.push({ arq, ok, p: +p.toFixed(2), lixo, texto, ouvido });
  console.log((ok ? 'ok  ' : 'RUIM') + ' ' + arq.padEnd(16) + ' ' + p.toFixed(2) + (lixo ? ' LIXO' : '') + (ok ? '' : '\n   esperado: ' + texto + '\n   ouvido:   ' + ouvido));
  await dorme(4500);
}
fs.writeFileSync('tools/checar_vozes.json', JSON.stringify([...ANT, ...res], null, 1));
console.log(`\n${res.filter(r => !r.ok).length} de ${res.length} falas com problema (detalhes em tools/checar_vozes.json)`);
