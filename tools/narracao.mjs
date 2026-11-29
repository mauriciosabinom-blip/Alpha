// Gera a narração de todas as histórias com a voz do Gemini e grava em caminhada/audio/<id>/N.mp3 e fim.mp3
// Uso: GEMINI_API_KEY=... node tools/narracao.mjs   (o GitHub Actions roda isso sozinho todo dia)
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';

const ROOT = process.env.APP_DIR || 'caminhada';
const KEY = process.env.GEMINI_API_KEY;
const BASE = process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com';
const VOZ = process.env.VOZ || 'Sulafat';
const MAX = +(process.env.MAX_AUDIOS || 9999);
const SO = (process.env.SO_HISTORIAS || '').split(',').filter(Boolean);
// MODO=historia: 1 pedido por história inteira (cabe na cota grátis, ~10 pedidos/dia) e o áudio é cortado nos silêncios
const MODO = process.env.MODO || 'historia';
const MODELOS = (process.env.MODELOS || 'gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts').split(',');
const ESTILO = process.env.ESTILO || 'Leia em português do Brasil como uma mãe carinhosa contando uma história bíblica para o filho pequeno antes de dormir. Voz doce, calma e acolhedora, com um sorriso na voz. Ritmo tranquilo, pausas naturais entre as frases, emoção verdadeira nos momentos especiais e encantamento quando algo bonito acontece. Nada robótico. Leia somente o texto abaixo, sem acrescentar nada:';

// carrega as histórias do próprio app
const ctx = { console };
ctx.window = ctx; ctx.document = { querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {} }), addEventListener: () => {} };
vm.createContext(ctx);
for (const f of ['art', 'char', 'sprites', 'icons', 'data', 'stories', 'stories2']) vm.runInContext(fs.readFileSync(`${ROOT}/js/${f}.js`, 'utf8'), ctx, { filename: f });
const { STORIES, STORY_DATA } = vm.runInContext('({ STORIES, STORY_DATA })', ctx);

const dorme = ms => new Promise(r => setTimeout(r, ms));
let modelo = 0, TAXA = '24000';
class Cota extends Error { }

async function falar(texto, extra = '') {
  for (let tent = 0; tent < 4; tent++) {
    const m = MODELOS[modelo];
    const r = await fetch(`${BASE}/v1beta/models/${m}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `## Style:\n${ESTILO}${extra}\n\n## Transcript:\n${texto}` }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOZ } } } },
      }),
    });
    if (r.status === 404 && modelo < MODELOS.length - 1) { console.log(`modelo ${m} indisponível, trocando`); modelo++; continue; }
    if (r.status === 429) {
      const t = await r.text();
      if (/per ?day|PerDay|daily/i.test(t) || tent === 3) throw new Cota(t.slice(0, 300));
      console.log('limite por minuto, esperando 65s'); await dorme(65000); continue;
    }
    if (!r.ok) { const t = await r.text(); console.log(`erro ${r.status}: ${t.slice(0, 300)}`); await dorme(5000); continue; }
    const j = await r.json();
    const inl = j.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData;
    if (inl?.data) { const m = /rate=(\d+)/.exec(inl.mimeType || ''); TAXA = m ? m[1] : '24000'; let b = Buffer.from(inl.data, 'base64'); if (b.slice(0, 4).toString() === 'RIFF') b = b.slice(44); return b; }
    console.log('resposta sem áudio, tentando de novo'); await dorme(3000);
  }
  throw new Error('não consegui gerar este áudio');
}

function salvarMp3(pcm, destino) {
  fs.writeFileSync('/tmp/voz.pcm', pcm);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', TAXA, '-ac', '1', '-i', '/tmp/voz.pcm',
    '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
    '-codec:a', 'libmp3lame', '-b:a', '64k', destino]);
}

function atualizarLista() {
  const prontas = STORIES.filter(s => {
    const d = STORY_DATA[s.id]; if (!d) return false;
    const dir = `${ROOT}/audio/${s.id}`;
    return d.panels.every((_, i) => fs.existsSync(`${dir}/${i + 1}.mp3`)) && fs.existsSync(`${dir}/fim.mp3`);
  }).map(s => s.id);
  const f = `${ROOT}/js/data.js`;
  const novo = `window.NARRATION = {${prontas.map(id => ` ${id}: 1`).join(',')} };`;
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/window\.NARRATION = \{[^}]*\};/, novo));
  return prontas.length;
}

function duracao(f) { return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim(); }
function silencios(wav) {
  return String(spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'silencedetect=noise=-40dB:d=0.55', '-f', 'null', '-']).stderr || '');
}
function separar(pcm, destinos) {
  fs.writeFileSync('/tmp/hist.pcm', pcm);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', TAXA, '-ac', '1', '-i', '/tmp/hist.pcm', '/tmp/hist.wav']);
  const r = require_silences('/tmp/hist.wav');
  const precisa = destinos.length - 1;
  if (r.length < precisa) return false;
  const cortes = r.sort((a, b) => b.d - a.d).slice(0, precisa).sort((a, b) => a.ini - b.ini).map(x => x.ini + x.d / 2);
  const total = duracao('/tmp/hist.wav');
  const pontos = [0, ...cortes, total];
  destinos.forEach((dest, i) => {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', '/tmp/hist.wav', '-ss', String(pontos[i]), '-to', String(pontos[i + 1]),
      '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
      '-codec:a', 'libmp3lame', '-b:a', '64k', dest]);
  });
  return true;
}
function require_silences(wav) {
  const txt = silencios(wav); const res = []; let ini = null;
  for (const l of txt.split('\n')) {
    const a = l.match(/silence_start: ([\d.]+)/); if (a) ini = +a[1];
    const b = l.match(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/); if (b && ini !== null) { res.push({ ini, d: +b[2] }); ini = null; }
  }
  return res;
}

let feitos = 0, parou = '';
try {
  for (const s of STORIES) {
    if (SO.length && !SO.includes(s.id)) continue;
    const d = STORY_DATA[s.id]; if (!d) continue;
    const dir = `${ROOT}/audio/${s.id}`; fs.mkdirSync(dir, { recursive: true });
    const itens = d.panels.map((p, i) => [`${dir}/${i + 1}.mp3`, p.text]).concat([[`${dir}/fim.mp3`, d.lesson]]);
    if (MODO === 'historia' && itens.some(([a]) => !fs.existsSync(a))) {
      if (feitos >= MAX) throw new Cota('limite desta rodada');
      const texto = itens.map(([, t]) => t).join('\n\n');
      const pausa = ' Entre um parágrafo e o próximo, faça uma pausa longa de uns três segundos em silêncio.';
      let ok = false;
      for (let t = 0; t < 2 && !ok; t++) { ok = separar(await falar(texto, pausa), itens.map(([a]) => a)); feitos++; if (!ok) console.log(`  pausas não bateram em ${s.id}, tentando de novo`); }
      if (ok) console.log(`✓ ${s.id} (${itens.length} partes)`); else console.log(`✗ ${s.id}: não consegui separar, fica para a próxima`);
      await dorme(+(process.env.PAUSA_MS || 7000));
      continue;
    }
    for (const [arq, txt] of itens) {
      if (fs.existsSync(arq)) continue;
      if (feitos >= MAX) throw new Cota('limite desta rodada');
      salvarMp3(await falar(txt), arq); feitos++;
      console.log(`✓ ${arq}`);
      await dorme(+(process.env.PAUSA_MS || 7000));
    }
  }
} catch (e) {
  if (e instanceof Cota) parou = e.message; else { console.error(e); parou = e.message; }
}
const n = atualizarLista();
const total = STORIES.filter(s => STORY_DATA[s.id]).reduce((a, s) => a + STORY_DATA[s.id].panels.length + 1, 0);
console.log(`\nÁudios novos nesta rodada: ${feitos}. Histórias com narração completa: ${n} de ${Object.keys(STORY_DATA).length} (${total} áudios no total).`);
if (parou) console.log(`Parei por enquanto (${parou}). A próxima rodada continua de onde parou.`);
