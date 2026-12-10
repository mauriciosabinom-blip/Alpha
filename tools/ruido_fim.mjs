// Detecta e corta o "rádio desligando" que o Gemini TTS deixa no FIM das falas.
// Assinatura medida (10/12/2026, ex.: danielnarra_6): depois da última palavra vem um vale de silêncio
// (< -40 dB) e então uma rajada de CHIADO (planura espectral alta, > ~0.4) — às vezes mais alta que a própria voz.
// Voz (vogais) tem planura baixa (< ~0.3). Um "s" no fim da palavra também chia, mas vem colado na vogal, SEM vale antes.
// Regra: acha o último vale; se depois dele não há voz (2+ quadros seguidos de som com planura baixa) e há chiado
// audível, corta no vale com um fade curto.
// Uso: node tools/ruido_fim.mjs [--cortar] [arquivo.mp3 ...]   (sem arquivos: todos de caminhada/brincar/audio)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const FF = process.env.FFMPEG || 'ffmpeg';

export function quadros(f) {
  const r = spawnSync(FF, ['-hide_banner', '-i', f, '-af', 'aresample=24000,asetnsamples=600,aspectralstats=measure=flatness,astats=metadata=1:reset=1:measure_overall=none:measure_perchannel=RMS_level,ametadata=print:file=-', '-f', 'null', '-'], { maxBuffer: 1 << 26 });
  const out = String(r.stdout || ''), q = []; let cur = null;
  for (const l of out.split('\n')) {
    const t = l.match(/pts_time:([\d.]+)/); if (t) { cur = { t: +t[1], db: -120, fl: 0 }; q.push(cur); continue; }
    if (!cur) continue;
    const fl = l.match(/flatness=([\d.na-]+)/); if (fl) cur.fl = isNaN(+fl[1]) ? 0 : +fl[1];
    const db = l.match(/RMS_level=([-\d.inf]+)/); if (db) cur.db = /inf/.test(db[1]) ? -120 : +db[1];
  }
  return q;
}

// devolve { corte: segundos } se achou ruído no fim, ou null
export function achaRuido(f) {
  const q = quadros(f); if (q.length < 10) return null;
  // Regra 2 (chiado COLADO na fala, sem vale): no fim há uma sequência de quadros MUITO altos (> -18 dB) e muito chiados
  // (planura >= 0.45). Um "s" de fim de palavra fica em -20..-35 dB; o chiado do TTS fica em -4..-13 dB.
  { let j = q.length - 1; while (j > 0 && q[j].db < -40) j--; let k = j; while (k > 0 && q[k].db > -18 && q[k].fl >= 0.45) k--;
    if (j - k >= 3) return { corte: q[k + 1].t, dur: q[q.length - 1].t, pico: Math.max(...q.slice(k + 1, j + 1).map(x => x.db)), quadros: j - k }; }
  const voz = (i) => q[i].db > -38 && q[i].fl < 0.3;
  // último quadro de voz "de verdade" (2 seguidos)
  let ultVoz = -1; for (let i = q.length - 2; i >= 0; i--) if (voz(i) && voz(i + 1)) { ultVoz = i + 1; break; }
  if (ultVoz < 0) return null;
  // primeiro vale depois da última voz
  let vale = -1; for (let i = ultVoz + 1; i < q.length; i++) if (q[i].db < -40) { vale = i; break; }
  if (vale < 0) return null;
  // depois do vale: tem chiado audível?
  const resto = q.slice(vale + 1).filter(x => x.db > -36);
  if (!resto.length) return null;
  const chiado = resto.filter(x => x.fl >= 0.45).length; // 0.45: o "i" depois do "k" de "aqui" chega a 0.44 (daniel_15) e não é ruído
  if (chiado < Math.max(1, resto.length * 0.5)) return null;
  return { corte: q[vale].t, dur: q[q.length - 1].t, pico: Math.max(...resto.map(x => x.db)), quadros: resto.length };
}

export function cortaRuido(f) {
  const r = achaRuido(f); if (!r) return null;
  // corta EXATAMENTE onde o chiado começa (fade curto antes), sem sobra — assim rodar de novo não acha nada e não come palavra.
  // (10/12/2026: a versão antiga deixava 0,03 s de chiado; a 2ª passada cortava de novo e comeu o "aqui" do daniel_15.)
  const fim = r.corte, tmp = f.replace(/\.mp3$/, '.tmp.mp3');
  execFileSync(FF, ['-y', '-loglevel', 'error', '-i', f, '-t', fim.toFixed(3), '-af', `afade=t=out:st=${Math.max(0, fim - .04).toFixed(3)}:d=0.04`, '-codec:a', 'libmp3lame', '-b:a', '64k', tmp]);
  fs.renameSync(tmp, f); return r;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), cortar = args.includes('--cortar');
  let fs_ = args.filter(a => a !== '--cortar');
  if (!fs_.length) { const D = 'caminhada/brincar/audio'; fs_ = fs.readdirSync(D).filter(x => x.endsWith('.mp3')).sort().map(x => path.join(D, x)); }
  let n = 0;
  for (const f of fs_) {
    const r = cortar ? cortaRuido(f) : achaRuido(f);
    if (r) { n++; console.log(`${cortar ? 'cortado' : 'RUÍDO '} ${path.basename(f).padEnd(18)} corte em ${r.corte.toFixed(2)}s de ${r.dur.toFixed(2)}s  pico ${r.pico.toFixed(0)} dB  ${r.quadros} quadros`); }
  }
  console.log(`${n} de ${fs_.length} arquivos com ruído no fim${cortar ? ' (cortados)' : ''}`);
}
