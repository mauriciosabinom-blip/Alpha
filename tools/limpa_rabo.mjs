// Tira o "estalo"/ruído que o Gemini TTS deixa no FIM de muitas falas (um trechinho de ~0,1–0,3 s depois de uma pausa).
// Uso: node tools/limpa_rabo.mjs [arquivo.mp3 ...]   (sem argumentos: todos de caminhada/brincar/audio)
// Também exportado (limpaRabo) para o vozes_brincar.mjs usar logo depois de gravar.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const FF = process.env.FFMPEG || 'ffmpeg';

// trechos de som (complemento dos silêncios) de um arquivo
function trechos(f) {
  const t = String(spawnSync(FF, ['-hide_banner', '-i', f, '-af', 'silencedetect=noise=-40dB:d=0.15', '-f', 'null', '-']).stderr || '');
  const tm = [...t.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].pop(); if (!tm) return null;
  const dur = +tm[1] * 3600 + +tm[2] * 60 + +tm[3];
  const sil = []; let s = null;
  for (const l of t.split('\n')) { const a = l.match(/silence_start: ([\d.]+)/); if (a) s = +a[1]; const b = l.match(/silence_end: ([\d.]+)/); if (b) { sil.push([s ?? 0, +b[1]]); s = null; } }
  if (s !== null) sil.push([s, dur]);
  const som = []; let p = 0; for (const [a, b] of sil) { if (a > p + .01) som.push([p, a]); p = b; } if (dur > p + .01) som.push([p, dur]);
  return { dur, som };
}

// devolve true se cortou. Regra: o ÚLTIMO trecho de som é curto (< 0,32 s) e vem depois de uma pausa (> 0,15 s) → é ruído, não palavra.
export function limpaRabo(f) {
  const r = trechos(f); if (!r || r.som.length < 2) return false;
  const ult = r.som[r.som.length - 1], pen = r.som[r.som.length - 2];
  if (ult[1] - ult[0] >= .32 || ult[0] - pen[1] <= .15) return false;
  const fim = Math.min(pen[1] + .12, ult[0]); // um respiro depois da última palavra
  const tmp = f.replace(/\.mp3$/, '.tmp.mp3');
  execFileSync(FF, ['-y', '-loglevel', 'error', '-i', f, '-t', fim.toFixed(3), '-af', `afade=t=out:st=${Math.max(0, fim - .06).toFixed(3)}:d=0.06`, '-codec:a', 'libmp3lame', '-b:a', '64k', tmp]);
  fs.renameSync(tmp, f); return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let fs_ = process.argv.slice(2);
  if (!fs_.length) { const D = 'caminhada/brincar/audio'; fs_ = fs.readdirSync(D).filter(x => x.endsWith('.mp3')).map(x => path.join(D, x)); }
  let n = 0; for (const f of fs_) if (limpaRabo(f)) { n++; console.log('cortado:', f); }
  console.log(`${n} de ${fs_.length} arquivos tinham ruído no fim`);
}
