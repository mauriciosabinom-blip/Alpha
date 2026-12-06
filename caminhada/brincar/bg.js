/* =========================================================
   CENÁRIOS LARGOS (desenhados em SVG, estilo cartoon 2D chapado com contorno grosso)
   Cada cena tem 3 camadas que rolam em velocidades diferentes (parallax):
     far  = céu, sol, nuvens, montanhas distantes  (anda 20% da câmera)
     mid  = morros e árvores do fundo               (anda 55%)
     near = chão do mundo, onde os bonecos pisam     (anda junto, 100%)
   Para trocar por imagem pronta (ex.: panorama do Gemini), basta pôr
   { img: 'img/bg_xxx.webp' } na camada — ver BGS no fim.
   ========================================================= */
'use strict';
const BG = (() => {
  const OL = '#3b2616', SW = 5; // contorno marrom-escuro e espessura
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const r = (a, b) => a + rnd() * (b - a);
  const st = (fill) => `fill="${fill}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;

  // ---------- peças ----------
  const cloud = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path ${st('#ffffff')} d="M-70,20 Q-95,20 -88,0 Q-92,-28 -58,-26 Q-48,-58 -10,-50 Q15,-75 45,-50 Q85,-55 82,-20 Q105,-12 92,12 Q90,22 70,20 Z"/><path fill="#dfeefa" d="M-80,12 Q-30,22 82,12 Q86,18 70,20 L-70,20 Q-82,19 -80,12Z"/></g>`;
  const sun = (x, y) => `<g transform="translate(${x},${y})">${Array.from({ length: 12 }, (_, i) => `<path fill="#ffe9a0" d="M0,-92 L10,-66 L-10,-66Z" transform="rotate(${i * 30})"/>`).join('')}<circle r="56" ${st('#ffd35c')}/><circle r="40" fill="#ffe27f"/></g>`;
  const mountains = (w, y, col, shade, n) => { let d = `M0,716 L0,${y}`, d2 = ''; const step = w / n; for (let i = 0; i < n; i++) { const x0 = i * step, px = x0 + step * r(.35, .65), py = y - r(110, 220); d += ` L${px.toFixed(0)},${py.toFixed(0)} L${(x0 + step).toFixed(0)},${(y - r(0, 40)).toFixed(0)}`; d2 += `<path fill="${shade}" d="M${px},${py} L${px + step * .28},${y} L${px + step * .06},${y}Z" opacity=".7"/>`; } return `<path ${st(col)} d="${d} L${w},716 Z"/>${d2}`; };
  const hills = (w, y, amp, col, top) => { let d = `M-20,716 L-20,${y}`; const n = Math.ceil(w / 380) + 1; for (let i = 0; i < n; i++) { const x0 = i * 380 - 20; d += ` Q${x0 + 190},${y - r(amp * .5, amp)} ${x0 + 380},${y + r(-20, 20)}`; } return `<path ${st(col)} d="${d} L${w + 20},716 Z"/>` + (top ? `<path fill="none" stroke="${top}" stroke-width="10" stroke-linecap="round" opacity=".55" d="${d.replace(/^M-20,716 L/, 'M')}" transform="translate(0,14)"/>` : ''); };
  const tree = (x, y, s, leaf = '#6fb34d', dark = '#4f8f37') => `<g transform="translate(${x},${y}) scale(${s})"><path ${st('#9a6a3d')} d="M-14,0 L-10,-110 Q-30,-130 -34,-150 L-24,-152 Q-14,-132 -4,-128 L2,-160 L12,-160 L12,-128 Q24,-140 34,-158 L44,-150 Q30,-126 12,-110 L16,0 Z"/><g ${st(leaf)}><circle cx="-62" cy="-170" r="52"/><circle cx="62" cy="-172" r="54"/><circle cx="0" cy="-230" r="70"/><circle cx="-28" cy="-160" r="50"/><circle cx="30" cy="-158" r="50"/></g><g fill="${dark}"><circle cx="-40" cy="-150" r="22"/><circle cx="46" cy="-146" r="20"/><circle cx="8" cy="-196" r="18"/></g><g fill="#9bd16f"><circle cx="-22" cy="-262" r="16"/><circle cx="-80" cy="-196" r="12"/><circle cx="48" cy="-206" r="12"/></g></g>`;
  const pine = (x, y, s, c = '#4f9a54') => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-8" y="-30" width="16" height="30" ${st('#8a5a32')}/><path ${st(c)} d="M0,-170 L42,-90 L22,-92 L56,-30 L-56,-30 L-22,-92 L-42,-90 Z"/></g>`;
  const bush = (x, y, s, c = '#5fa646') => `<g transform="translate(${x},${y}) scale(${s})" ${st(c)}><path d="M-60,0 Q-75,-30 -45,-40 Q-40,-70 -5,-62 Q20,-85 45,-55 Q78,-50 66,-18 Q80,0 60,0 Z"/></g>`;
  const rock = (x, y, s, c = '#a9a29a') => `<g transform="translate(${x},${y}) scale(${s})"><path ${st(c)} d="M-50,0 Q-56,-30 -30,-44 Q0,-60 30,-46 Q56,-34 52,0 Z"/><path fill="#c9c3bb" d="M-30,-38 Q-6,-52 18,-44 Q-4,-40 -26,-30Z"/></g>`;
  const flower = (x, y, c) => `<g transform="translate(${x},${y})"><path stroke="#4f8f37" stroke-width="4" d="M0,0 L0,-18"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-7" r="6" fill="${c}" stroke="${OL}" stroke-width="2" transform="translate(0,-20) rotate(${a})"/>`).join('')}<circle cx="0" cy="-20" r="4.5" fill="#ffd35c" stroke="${OL}" stroke-width="2"/></g>`;
  const tuft = (x, y, c = '#4f8f37') => `<path fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" d="M${x - 10},${y} Q${x - 12},${y - 14} ${x - 18},${y - 22} M${x},${y} L${x},${y - 26} M${x + 10},${y} Q${x + 12},${y - 14} ${x + 18},${y - 20}"/>`;
  const tent = (x, y, s, c = '#e9dcc0', stripe = '#c96a3a', flag) => `<g transform="translate(${x},${y}) scale(${s})"><path ${st(c)} d="M-120,0 L-90,-120 L0,-150 L90,-120 L120,0 Z"/><path ${st(stripe)} d="M-100,-80 L-90,-120 L0,-150 L90,-120 L100,-80 Q0,-60 -100,-80Z"/><path ${st('#5a3a22')} d="M-26,0 L0,-96 L26,0 Z"/><path fill="none" stroke="${OL}" stroke-width="4" d="M0,-150 L0,-190"/>${flag ? `<path ${st(flag)} d="M0,-190 L46,-178 L0,-164Z"/>` : ''}</g>`;
  const fence = (x0, x1, y) => { let s = `<path fill="none" stroke="${OL}" stroke-width="16" stroke-linecap="round" d="M${x0},${y - 40} L${x1},${y - 40} M${x0},${y - 14} L${x1},${y - 14}"/><path fill="none" stroke="#b07a46" stroke-width="8" stroke-linecap="round" d="M${x0},${y - 40} L${x1},${y - 40} M${x0},${y - 14} L${x1},${y - 14}"/>`; for (let x = x0; x <= x1; x += 70) s += `<rect x="${x - 7}" y="${y - 58}" width="14" height="60" rx="4" ${st('#9a6a3d')}/>`; return s; };
  const path = (w, y, col) => { const pts = []; for (let x = -20; x <= w + 200; x += 200) pts.push([x, y + r(-22, 22)]); return `<path ${st(col)} d="M${pts.map(p => p.join(',')).join(' L')} L${pts.slice().reverse().map(([x, yy]) => `${x},${yy + 60}`).join(' L')} Z"/>`; };
  const stream = (w, y) => { let top = `M-20,${y}`, bot = ''; const pts = []; for (let x = -20; x <= w + 40; x += 160) pts.push([x, y + r(-18, 18)]); top = 'M' + pts.map(p => p.join(',')).join(' L'); bot = pts.slice().reverse().map(([x, yy]) => `${x},${yy + 70}`).join(' L'); let s = `<path ${st('#7cc6ea')} d="${top} L${bot} Z"/>`; for (let x = 40; x < w; x += r(90, 160)) s += `<path fill="none" stroke="#e6f6ff" stroke-width="5" stroke-linecap="round" d="M${x},${y + 30 + r(-8, 8)} q20,-8 40,0"/>`; return s; };
  const ground = (w, y, col, shade) => `<path ${st(col)} d="M-20,${y} Q${w * .25},${y - 18} ${w * .5},${y} T${w + 20},${y} L${w + 20},740 L-20,740 Z"/><rect x="-20" y="${y + 120}" width="${w + 40}" height="200" fill="${shade}" opacity=".35"/>`;

  // ---------- cenas ----------
  function pasto(WW) {
    seed = 11;
    const far = (w) => `<rect width="${w}" height="716" fill="#9fd6f2"/>${sun(w * .75, 110)}${cloud(160, 120, 1)}${cloud(620, 80, .8)}${cloud(1050, 140, 1.1)}${cloud(w - 200, 90, .9)}${mountains(w, 420, '#a5b8d8', '#8fa2c4', Math.ceil(w / 420))}`;
    const mid = (w) => { let s = hills(w, 470, 120, '#8cc965', '#a6d97f'); for (let x = 120; x < w; x += r(230, 420)) s += rnd() < .5 ? tree(x, 500 + r(-10, 20), r(.45, .6)) : pine(x, 505, r(.6, .8)); return s; };
    const near = (w) => { let s = ground(w, 520, '#9fd46f', '#78b052') + path(w, 610, '#e7cf98'); for (let x = 40; x < w; x += r(60, 140)) s += tuft(x, r(540, 700)); for (let x = 80; x < w; x += r(120, 260)) s += flower(x, r(560, 705), ['#ff8fb0', '#fff1a8', '#ffffff', '#c9a2ff'][Math.floor(rnd() * 4)]); s += tree(170, 545, .95) + bush(560, 545, .9) + bush(1180, 540, 1) + rock(1460, 555, .8) + bush(1700, 548, .8) + tree(2280, 545, .85); return s; };
    return { far, mid, near };
  }
  function acampamento(WW) {
    seed = 29;
    const far = (w) => `<rect width="${w}" height="716" fill="#a9d8f0"/>${sun(260, 120)}${cloud(520, 110, .9)}${cloud(900, 160, .7)}${cloud(w - 260, 100, 1)}${mountains(w, 430, '#c9b79a', '#b3a183', Math.ceil(w / 380))}`;
    const mid = (w) => { let s = hills(w, 480, 80, '#c8c07a', '#ddd59a'); for (let x = 80; x < w; x += r(170, 260)) s += tent(x, 505 + r(-12, 8), r(.45, .6), '#efe2c6', ['#c96a3a', '#4f7fb8', '#c9a23a'][Math.floor(rnd() * 3)], rnd() < .5 ? '#4f7fb8' : null); return s; };
    const near = (w) => { let s = ground(w, 530, '#d9c48e', '#b9a26c'); for (let x = 30; x < w; x += r(70, 150)) s += tuft(x, r(560, 705), '#8a9a4a'); s += tent(300, 560, 1.15, '#efe2c6', '#4f7fb8', '#4f7fb8') + rock(780, 575, .7) + tent(w - 330, 560, 1.7, '#f4e6c8', '#b8332e', '#e2b13c') + `<rect x="${w - 380}" y="500" width="100" height="60" rx="8" ${st('#9a6a3d')}/>` + bush(1080, 560, .8, '#8aa64a'); return s; };
    return { far, mid, near };
  }
  function riacho(WW) {
    seed = 7;
    const far = (w) => `<rect width="${w}" height="716" fill="#9fd6f2"/>${sun(w * .3, 100)}${cloud(300, 150, .9)}${cloud(780, 90, 1)}${cloud(w - 300, 130, .8)}${mountains(w, 410, '#a5c0d8', '#8eaac4', Math.ceil(w / 400))}`;
    const mid = (w) => { let s = hills(w, 465, 100, '#86c46a', '#a2d683'); for (let x = 60; x < w; x += r(160, 300)) s += rnd() < .6 ? pine(x, 495, r(.55, .75), '#3f8a4c') : tree(x, 495, r(.4, .55)); return s; };
    const near = (w) => { let s = ground(w, 515, '#a3d572', '#7cb455') + stream(w, 530) + `<path fill="none" stroke="#7cb455" stroke-width="10" d="M-20,606 Q${w / 2},596 ${w + 20},606"/>`; for (let x = 30; x < w; x += r(60, 120)) s += tuft(x, r(620, 705)); for (let x = 60; x < w; x += r(140, 260)) s += rock(x, 528 + r(-6, 6), r(.3, .5)); for (let x = 200; x < w; x += r(200, 400)) s += flower(x, r(640, 705), ['#ff8fb0', '#fff1a8', '#c9a2ff'][Math.floor(rnd() * 3)]); s += bush(120, 600, .8) + bush(w - 160, 600, .9); return s; };
    return { far, mid, near };
  }
  function vale(WW) {
    seed = 43;
    const far = (w) => `<rect width="${w}" height="716" fill="#f6d9a8"/><rect width="${w}" height="300" fill="#f9c98c" opacity=".5"/>${sun(w * .5, 150)}${cloud(220, 110, .8)}${cloud(w - 240, 130, .9)}${mountains(w, 420, '#d0a98a', '#b98f70', Math.ceil(w / 380))}`;
    const mid = (w) => { let s = `<path ${st('#b9c06c')} d="M-20,716 L-20,380 Q${w * .18},360 ${w * .32},470 L${w * .32},716Z"/><path ${st('#c7a873')} d="M${w + 20},716 L${w + 20},370 Q${w * .8},350 ${w * .66},470 L${w * .66},716Z"/>`; for (let x = 20; x < w * .26; x += 120) s += tent(x, 420 + x * .12, .45, '#efe2c6', '#4f7fb8', '#4f7fb8'); for (let x = w - 30; x > w * .72; x -= 120) s += tent(x, 410 + (w - x) * .12, .45, '#e8d4b0', '#b8332e', '#b8332e'); return s; };
    const near = (w) => { let s = ground(w, 540, '#dcc38c', '#bfa36c'); for (let x = 30; x < w; x += r(80, 170)) s += tuft(x, r(570, 705), '#9a9a4a'); s += rock(60, 600, 1.1) + rock(w - 90, 600, 1.2) + rock(980, 560, .5) + bush(420, 565, .7, '#9aa64a') + bush(w - 520, 565, .7, '#9aa64a'); return s; };
    return { far, mid, near };
  }

  // ---------- Arca de Noé ----------
  const house = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-90" y="-120" width="180" height="120" ${st('#e9d3a8')}/><path ${st('#c98a4a')} d="M-108,-118 L0,-180 L108,-118 Z"/><rect x="-22" y="-70" width="44" height="70" rx="6" ${st('#8a5a32')}/><rect x="-70" y="-92" width="32" height="28" ${st('#5a3a22')}/><rect x="40" y="-92" width="32" height="28" ${st('#5a3a22')}/></g>`;
  const pile = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">${[0, 1, 2, 3].map(i => `<rect x="${-80 + i * 8}" y="${-18 - i * 16}" width="${170 - i * 16}" height="16" rx="5" ${st(['#c98f52', '#d9a466', '#bf8448', '#d39c5c'][i])}/>`).join('')}</g>`;
  function obra(WW) {
    seed = 61;
    const far = (w) => `<rect width="${w}" height="716" fill="#a6dcf4"/>${sun(w * .2, 110)}${cloud(420, 120, .9)}${cloud(900, 80, .7)}${cloud(w - 300, 130, 1)}${mountains(w, 420, '#b3c7de', '#9db2cb', Math.ceil(w / 420))}`;
    const mid = (w) => { let s = hills(w, 470, 110, '#93cc6a', '#aedc86'); for (let x = 90; x < w; x += r(220, 400)) s += rnd() < .6 ? tree(x, 500 + r(-10, 15), r(.4, .55), '#79b955', '#5a9a40') : pine(x, 505, r(.55, .75)); return s; };
    const near = (w) => { let s = ground(w, 525, '#a9d877', '#80b75a') + path(w, 615, '#e8d3a0'); for (let x = 40; x < w; x += r(60, 140)) s += tuft(x, r(545, 700)); for (let x = 90; x < w; x += r(140, 280)) s += flower(x, r(565, 705), ['#ff8fb0', '#fff1a8', '#ffffff', '#c9a2ff'][Math.floor(rnd() * 4)]); s += house(170, 560, 1) + tree(420, 548, .8) + pile(700, 556, .9) + bush(w - 140, 548, .9) + tree(w - 60, 548, .7); return s; };
    return { far, mid, near };
  }
  function diluvio(WW) {
    seed = 5;
    const dark = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path fill="#6f7f93" stroke="#3a4656" stroke-width="5" d="M-70,20 Q-95,20 -88,0 Q-92,-28 -58,-26 Q-48,-58 -10,-50 Q15,-75 45,-50 Q85,-55 82,-20 Q105,-12 92,12 Q90,22 70,20 Z"/></g>`;
    const far = (w) => `<defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55667e"/><stop offset="1" stop-color="#8fa3ba"/></linearGradient></defs><rect width="${w}" height="716" fill="url(#gd)"/>${Array.from({ length: Math.ceil(w / 260) }, (_, i) => dark(80 + i * 260 + r(-40, 40), r(70, 170), r(.9, 1.4))).join('')}`;
    const mid = (w) => { let d = 'M-20,716 L-20,430'; for (let x = -20; x < w + 40; x += 120) d += ` Q${x + 60},${430 - r(10, 30)} ${x + 120},430`; return `<path fill="#4f7fa8" stroke="#2f5272" stroke-width="5" d="${d} L${w + 40},716 Z"/>`; };
    const near = (w) => { let s = `<rect x="-20" y="500" width="${w + 40}" height="240" fill="#3f6f9a"/>`; for (let x = -40; x < w; x += 90) s += `<path fill="none" stroke="#a9d3f0" stroke-width="6" stroke-linecap="round" d="M${x},${520 + (x % 3) * 50} q22,-14 44,0 q22,14 44,0"/>`; return s; };
    return { far, mid, near };
  }
  function monte(WW) {
    seed = 17;
    const far = (w) => `<rect width="${w}" height="716" fill="#a9dcf6"/>${sun(w * .82, 110)}${cloud(300, 130, .8)}${cloud(w * .55, 90, .7)}${mountains(w, 430, '#b8cbe0', '#a2b6cd', Math.ceil(w / 420))}`;
    const mid = (w) => { let s = `<path ${st('#88c463')} d="M-20,716 L-20,330 Q120,240 300,250 Q470,262 560,380 Q640,470 780,480 L${w + 20},470 L${w + 20},716 Z"/><path fill="#a6d97f" d="M40,300 Q160,250 300,262 Q440,276 520,360 Q380,300 40,320Z" opacity=".7"/>`; for (let x = 900; x < w; x += r(240, 380)) s += tree(x, 500, r(.4, .5), '#79b955', '#5a9a40'); for (let x = 80; x < w; x += r(260, 400)) s += `<ellipse cx="${x}" cy="${r(500, 520)}" rx="${r(60, 110)}" ry="12" fill="#9fd0ea" stroke="#6aa8d0" stroke-width="3"/>`; return s; };
    const near = (w) => { let s = ground(w, 530, '#a3d872', '#7db658'); for (let x = 40; x < w; x += r(60, 130)) s += tuft(x, r(550, 700)); for (let x = 70; x < w; x += r(120, 240)) s += flower(x, r(560, 705), ['#ff8fb0', '#fff1a8', '#ffffff', '#c9a2ff'][Math.floor(rnd() * 4)]); for (let x = 200; x < w; x += r(300, 500)) s += `<ellipse cx="${x}" cy="${r(640, 690)}" rx="${r(50, 90)}" ry="10" fill="#a9d8f0" stroke="#6aa8d0" stroke-width="3" opacity=".85"/>`; s += rock(w - 200, 560, .7) + bush(w - 420, 550, .8); return s; };
    return { far, mid, near };
  }

  // ----- Jonas -----
  const waves = (w, y, fill, line, amp = 22, step = 160, ph = 0) => { let d = `M-40,716 L-40,${y}`; for (let x = -40; x < w + 80; x += step) d += ` Q${x + step / 2},${y - amp - r(0, amp * .6)} ${x + step},${y}`; return `<path fill="${fill}" stroke="${line}" stroke-width="5" d="${d} L${w + 80},716 Z"/>`; };
  function tempestade(WW) {
    seed = 9;
    const dark = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path fill="#5d6b7e" stroke="#323d4b" stroke-width="5" d="M-70,20 Q-95,20 -88,0 Q-92,-28 -58,-26 Q-48,-58 -10,-50 Q15,-75 45,-50 Q85,-55 82,-20 Q105,-12 92,12 Q90,22 70,20 Z"/></g>`;
    const far = (w) => `<defs><linearGradient id="gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f4b5e"/><stop offset="1" stop-color="#7f93aa"/></linearGradient></defs><rect width="${w}" height="716" fill="url(#gt)"/>${Array.from({ length: Math.ceil(w / 200) }, (_, i) => dark(60 + i * 200 + r(-40, 40), r(60, 190), r(1, 1.6))).join('')}`;
    const mid = (w) => waves(w, 440, '#40698f', '#27486a', 40, 220);
    const near = (w) => { let s = waves(w, 520, '#35628c', '#203f60', 34, 180); for (let x = -40; x < w; x += 110) s += `<path fill="none" stroke="#cfe6f7" stroke-width="7" stroke-linecap="round" d="M${x},${545 + (x % 4) * 38} q26,-18 52,0 q26,18 52,0"/>`; return s; };
    return { far, mid, near };
  }
  function barriga(WW) {
    seed = 13;
    const far = (w) => `<defs><radialGradient id="gb" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#d98a8f"/><stop offset=".6" stop-color="#a5545f"/><stop offset="1" stop-color="#5a2430"/></radialGradient></defs><rect width="${w}" height="716" fill="url(#gb)"/>${Array.from({ length: Math.ceil(w / 170) }, (_, i) => `<path fill="none" stroke="#7d3441" stroke-width="22" stroke-linecap="round" opacity=".55" d="M${i * 170 + 40},-20 Q${i * 170 + 120},300 ${i * 170 + 40},560"/>`).join('')}`;
    const mid = (w) => `<path fill="#c46a74" stroke="#5a2430" stroke-width="5" d="M-20,716 L-20,560 Q${w * .25},520 ${w * .5},555 T${w + 20},545 L${w + 20},716 Z"/>`;
    const near = (w) => { let s = `<path fill="#3f7fae" opacity=".85" d="M-20,716 L-20,672 Q${w * .3},655 ${w * .55},672 T${w + 20},668 L${w + 20},716 Z"/>`; for (let x = 60; x < w; x += r(120, 220)) s += `<ellipse cx="${x}" cy="${r(600, 650)}" rx="${r(14, 30)}" ry="${r(8, 14)}" fill="#e7a2a8" stroke="#5a2430" stroke-width="3"/>`; return s; };
    return { far, mid, near };
  }
  function fundomar(WW) {
    seed = 21;
    const alga = (x, y, h, c = '#4f9a6a') => `<path fill="none" stroke="#2f5d46" stroke-width="16" stroke-linecap="round" d="M${x},${y} q-22,${-h * .25} 0,${-h * .5} t0,${-h * .5}"/><path fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" d="M${x},${y} q-22,${-h * .25} 0,${-h * .5} t0,${-h * .5}"/>`;
    const coral = (x, y, s, c) => `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke-linecap="round"><path stroke="#3b2616" stroke-width="22" d="M0,0 L0,-60 M0,-35 L-30,-75 M0,-50 L28,-90"/><path stroke="${c}" stroke-width="13" d="M0,0 L0,-60 M0,-35 L-30,-75 M0,-50 L28,-90"/></g>`;
    const far = (w) => `<defs><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ee"/><stop offset=".25" stop-color="#3f9fcf"/><stop offset="1" stop-color="#1d5d8f"/></linearGradient></defs><rect width="${w}" height="716" fill="url(#gm)"/>${Array.from({ length: Math.ceil(w / 300) }, (_, i) => `<path fill="#ffffff" opacity=".09" d="M${i * 300 + 80},0 L${i * 300 + 150},0 L${i * 300 + 60},716 L${i * 300 - 30},716 Z"/>`).join('')}<path fill="#bfe9f8" opacity=".6" d="M0,0 L${w},0 L${w},24 Q${w / 2},40 0,24 Z"/>`;
    const mid = (w) => { let s = `<path fill="#2e6f8f" stroke="#1d4d68" stroke-width="5" d="M-20,716 L-20,560 Q${w * .2},500 ${w * .4},540 T${w * .8},520 L${w + 20},500 L${w + 20},716 Z"/>`; for (let x = 60; x < w; x += r(160, 300)) s += alga(x, 600, r(120, 220), '#3f8a6a'); return s; };
    const near = (w) => { const B = w - 520; let s = `<path fill="#e9d29a" stroke="#3b2616" stroke-width="5" d="M-20,716 L-20,660 Q${w * .3},640 ${B},660 Q${B + 260},610 ${B + 380},380 L${w + 20},360 L${w + 20},716 Z"/>`;
      s += `<path fill="#f2dfa8" d="M${B + 380},380 L${w + 20},360 L${w + 20},400 L${B + 360},420 Z"/><path fill="#9ed0e8" opacity=".55" d="M${B + 300},300 L${w + 20},300 L${w + 20},362 L${B + 382},380 Z"/>`;
      s += tree(w - 90, 365, .55, '#79b955', '#5a9a40') + bush(w - 260, 372, .7);
      for (let x = 80; x < B; x += r(140, 260)) s += rnd() < .5 ? alga(x, 690, r(140, 260)) : coral(x, 680, r(.8, 1.2), ['#ff8fa3', '#ffb35c', '#c9a2ff'][Math.floor(rnd() * 3)]);
      for (let x = 120; x < B; x += r(200, 380)) s += rock(x, 700, r(.5, .8), '#8b98a6');
      return s; };
    return { far, mid, near };
  }
  function porto(WW) {
    seed = 33; const C = 1660;
    const far = (w) => `<rect width="${w}" height="716" fill="#a6dcf4"/>${sun(w * .8, 110)}${cloud(380, 120, .9)}${cloud(w * .5, 80, .7)}${mountains(w, 430, '#b3c7de', '#9db2cb', Math.ceil(w / 480))}`;
    const mid = (w) => { let s = hills(w, 480, 80, '#93cc6a', '#aedc86'); for (let x = 90; x < w * .55; x += r(180, 300)) s += `<g transform="translate(${x},${r(480, 500)}) scale(${r(.7, 1)})"><rect x="-60" y="-90" width="120" height="90" ${st('#ead7b0')}/><rect x="-66" y="-102" width="132" height="16" ${st('#c9a77a')}/><rect x="-14" y="-50" width="28" height="50" ${st('#8a5a32')}/></g>`; return s; };
    const near = (w) => { let s = ground(w, 540, '#e4cf9b', '#c9b07a') + `<rect x="${C}" y="560" width="${w - C + 40}" height="200" fill="#3f8fc4"/>`; for (let x = C - 20; x < w; x += 90) s += `<path fill="none" stroke="#bfe3f7" stroke-width="6" stroke-linecap="round" d="M${x},${600 + (x % 3) * 35} q22,-12 44,0 q22,12 44,0"/>`;
      s += `<rect x="${C - 340}" y="600" width="360" height="26" ${st('#b07a46')}/>` + [C - 330, C - 220, C - 110, C].map(x => `<rect x="${x - 9}" y="600" width="18" height="110" ${st('#8a5a32')}/>`).join('');
      for (let x = 40; x < C - 360; x += r(70, 150)) s += tuft(x, r(560, 700), '#9a8a4f'); s += pile(C - 560, 590, .8) + house(260, 575, 1.1); return s; };
    // por cima da foto do Gemini: o cais de madeira entrando no mar (o barco encosta no fim dele)
    const over = (w) => { const x0 = C - 420, x1 = C + 50; let s = [x0 + 20, x0 + 150, x0 + 290, C - 20, x1 - 24].map(x => `<rect x="${x}" y="640" width="18" height="90" ${st('#7a4a26')}/>`).join('');
      s += `<rect x="${x0}" y="598" width="${x1 - x0}" height="50" ${st('#c8955c')}/><rect x="${x0}" y="646" width="${x1 - x0}" height="14" ${st('#8a5a32')}/>`;
      for (let x = x0 + 34; x < x1; x += 34) s += `<path stroke="#8a5a32" stroke-width="3" d="M${x},602 v42"/>`; return s; };
    return { far, mid, near, over };
  }
  function ninive(WW) {
    seed = 41;
    const far = (w) => `<rect width="${w}" height="716" fill="#f4d9a6"/>${sun(w * .15, 110)}${cloud(600, 110, .8)}${cloud(w - 400, 90, .7)}`;
    const mid = (w) => { let s = ''; for (let x = 0; x < w; x += r(150, 230)) { const h = r(140, 260); s += `<g transform="translate(${x},500)"><rect x="0" y="${-h}" width="${r(120, 180)}" height="${h}" ${st(['#e2c08a', '#d9b27a', '#ecd2a0'][Math.floor(rnd() * 3)])}/>${Array.from({ length: 3 }, (_, k) => `<rect x="${20 + k * 38}" y="${-h + 30}" width="20" height="26" fill="#7a5234"/>`).join('')}</g>`; } return s; };
    const near = (w) => { let s = ground(w, 540, '#e9d3a0', '#cdb57d') + path(w, 610, '#d8bf8a'); for (let x = 200; x < w; x += r(380, 560)) s += `<g transform="translate(${x},560)"><path ${st('#8a5a32')} d="M-6,0 L-6,-120 L6,-120 L6,0Z"/><g ${st('#5fa646')}><path d="M0,-120 Q-60,-150 -90,-120 Q-50,-140 0,-120Z"/><path d="M0,-120 Q60,-160 96,-128 Q50,-146 0,-120Z"/><path d="M0,-122 Q-20,-180 -56,-186 Q-24,-160 0,-122Z"/><path d="M0,-122 Q30,-176 66,-176 Q30,-156 0,-122Z"/></g></g>`; return s; };
    return { far, mid, near };
  }

  // ---------- Daniel ----------
  const coluna = (x, y, h, c = '#efe2c4') => `<g transform="translate(${x},${y})"><rect x="-26" y="${-h}" width="52" height="${h}" ${st(c)}/><rect x="-40" y="${-h - 22}" width="80" height="24" ${st('#d9b765')}/><rect x="-36" y="-16" width="72" height="16" ${st('#d9b765')}/>${[-12, 0, 12].map(dx => `<path stroke="#c9b48e" stroke-width="4" d="M${dx},${-h + 10} v${h - 34}"/>`).join('')}</g>`;
  function palacio(WW) {
    seed = 51;
    const far = (w) => `<rect width="${w}" height="716" fill="#f6dca8"/>${sun(w * .2, 110)}${cloud(w * .55, 90, .7)}`;
    const mid = (w) => { let s = `<rect x="0" y="150" width="${w}" height="400" ${st('#e7cf9e')}/>`; for (let x = 60; x < w; x += 260) s += `<path ${st('#5aa3c9')} d="M${x},250 L${x + 120},250 L${x + 120},420 L${x},420Z"/><path fill="#ffd35c" stroke="${OL}" stroke-width="4" d="M${x - 10},250 Q${x + 60},170 ${x + 130},250Z"/>`; for (let x = 0; x < w; x += 120) s += `<rect x="${x}" y="130" width="70" height="30" ${st('#d9b765')}/>`; return s; };
    const near = (w) => { let s = ground(w, 540, '#e6c98f', '#cfae72') + `<rect x="-10" y="560" width="${w + 20}" height="20" fill="#b4523f" opacity=".85"/>`; for (let x = 120; x < w; x += 330) s += coluna(x, 560, 380); s += `<g transform="translate(${w - 420},560)"><rect x="-130" y="-30" width="260" height="30" ${st('#b4523f')}/><rect x="-90" y="-210" width="180" height="180" rx="20" ${st('#d9b765')}/><rect x="-70" y="-150" width="140" height="70" rx="10" ${st('#8f3b5e')}/></g>`; return s; };
    return { far, mid, near };
  }
  function quarto(WW) {
    seed = 57;
    const far = (w) => `<rect width="${w}" height="716" fill="#ecd3a6"/>${Array.from({ length: Math.ceil(w / 90) }, (_, i) => `<rect x="${i * 90}" y="${(i % 2) * 40}" width="88" height="40" fill="none" stroke="#d6b984" stroke-width="3"/>`).join('')}`;
    const mid = (w) => { let s = `<rect x="0" y="0" width="${w}" height="560" fill="#ecd3a6"/>`; for (let y = 40; y < 560; y += 60) for (let x = (y / 60 % 2) * 60; x < w; x += 120) s += `<rect x="${x}" y="${y}" width="118" height="58" fill="none" stroke="#d6b984" stroke-width="3"/>`; s += `<rect x="${w * .15}" y="300" width="160" height="200" rx="10" ${st('#a8744a')}/><rect x="${w * .15 + 20}" y="320" width="120" height="70" ${st('#7a4a26')}/><g transform="translate(${w * .8},420)"><path ${st('#c96a3a')} d="M-50,0 Q-60,-90 0,-110 Q60,-90 50,0Z"/><circle cy="-120" r="12" fill="#ffd35c" stroke="${OL}" stroke-width="3"/></g>`; return s; };
    const near = (w) => { let s = `<rect x="-10" y="540" width="${w + 20}" height="200" ${st('#c49a64')}/>`; for (let x = 0; x < w; x += 140) s += `<path stroke="#a8804e" stroke-width="4" d="M${x},545 v180"/>`; s += `<rect x="${w / 2 - 330}" y="610" width="660" height="70" rx="12" ${st('#3f7fae')}/><path stroke="#ffd35c" stroke-width="6" fill="none" d="M${w / 2 - 300},645 h600"/>`; return s; };
    return { far, mid, near };
  }
  function cova(WW) {
    seed = 61;
    const far = (w) => `<defs><radialGradient id="gc" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#e8d6a8"/><stop offset=".35" stop-color="#8a7258"/><stop offset="1" stop-color="#3a2c22"/></radialGradient></defs><rect width="${w}" height="716" fill="url(#gc)"/><ellipse cx="${w / 2}" cy="-10" rx="200" ry="70" fill="#bfe6f7" stroke="${OL}" stroke-width="6"/>`;
    const mid = (w) => { let s = ''; for (let x = -40; x < w; x += r(160, 260)) s += `<path ${st(['#6e5a48', '#7d6a58', '#5e4c3e'][Math.floor(rnd() * 3)])} d="M${x},716 L${x + r(-30, 30)},${r(200, 420)} Q${x + 90},${r(120, 300)} ${x + r(170, 240)},${r(220, 440)} L${x + 260},716Z"/>`; return s; };
    const near = (w) => { let s = `<path ${st('#a48d72')} d="M-20,716 L-20,600 Q${w * .25},570 ${w * .5},590 T${w + 20},585 L${w + 20},716Z"/>`; for (let x = 80; x < w; x += r(160, 300)) s += rock(x, r(640, 700), r(.4, .8), '#8b7a66'); for (let x = 120; x < w; x += r(260, 420)) s += `<path fill="none" stroke="#efe2c4" stroke-width="7" stroke-linecap="round" d="M${x},${r(650, 690)} l30,-6 m-12,-8 l6,22"/>`; return s; };
    return { far, mid, near };
  }
  function covafora(WW) {
    seed = 67; const HX = 1150, HY = 600;
    const far = (w) => `<defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3ea"/><stop offset=".7" stop-color="#ffd9a8"/><stop offset="1" stop-color="#ffb889"/></linearGradient></defs><rect width="${w}" height="716" fill="url(#gd)"/>${sun(w * .75, 420)}${cloud(300, 120, .7)}${mountains(w, 470, '#c7b9d6', '#b2a3c4', Math.ceil(w / 500))}`;
    const mid = (w) => { let s = hills(w, 500, 70, '#b9c97a', '#cfdc94'); for (let x = 140; x < w; x += r(420, 620)) s += `<g transform="translate(${x},500) scale(.8)"><rect x="-70" y="-120" width="140" height="120" ${st('#e7cf9e')}/><rect x="-80" y="-136" width="160" height="20" ${st('#d9b765')}/></g>`; return s; };
    const near = (w) => { let s = ground(w, 545, '#d9c28c', '#c2a874'); s += `<ellipse cx="${HX}" cy="${HY}" rx="160" ry="44" fill="#2a1d14" stroke="${OL}" stroke-width="6"/>`; for (let x = 60; x < w; x += r(120, 260)) if (Math.abs(x - HX) > 240) s += tuft(x, r(590, 700), '#8a9a4f'); s += rock(HX - 260, 640, .7) + rock(HX + 250, 655, .6); return s; };
    return { far, mid, near };
  }

  // ---------- Moisés ----------
  const palm = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path ${st('#9a6a3d')} d="M-8,0 Q-14,-80 4,-170 L16,-168 Q4,-80 10,0Z"/><g ${st('#5fa646')}><path d="M10,-170 Q-60,-200 -100,-150 Q-50,-180 10,-170Z"/><path d="M10,-170 Q80,-210 116,-152 Q60,-186 10,-170Z"/><path d="M10,-172 Q-20,-240 -70,-240 Q-30,-214 10,-172Z"/><path d="M10,-172 Q40,-240 94,-232 Q50,-212 10,-172Z"/></g></g>`;
  const dunes = (w, y, col, line) => { let d = `M-20,716 L-20,${y}`; for (let x = -20; x < w + 400; x += 400) d += ` Q${x + 200},${y - r(40, 90)} ${x + 400},${y + r(-10, 10)}`; return `<path ${st(col)} d="${d} L${w + 400},716 Z"/>` + (line ? `<path fill="none" stroke="${line}" stroke-width="8" opacity=".5" d="${d.replace(/^M-20,716 L/, 'M')}" transform="translate(0,18)"/>` : ''); };
  const pyramid = (x, y, s, c = '#e7c27a') => `<g transform="translate(${x},${y}) scale(${s})"><path ${st(c)} d="M-160,0 L0,-170 L160,0Z"/><path fill="#c9a25e" d="M0,-170 L160,0 L50,0Z"/></g>`;
  function egito(WW) {
    seed = 71;
    const far = (w) => `<rect width="${w}" height="716" fill="#f7dfa8"/>${sun(w * .8, 110)}${cloud(400, 110, .7)}${pyramid(w * .3, 470, 1.3)}${pyramid(w * .45, 480, .9)}${pyramid(w * .7, 470, 1.1)}`;
    const mid = (w) => { let s = ''; for (let x = 0; x < w; x += r(160, 240)) { const h = r(120, 220); s += `<g transform="translate(${x},520)"><rect x="0" y="${-h}" width="${r(120, 170)}" height="${h}" ${st(['#e2c08a', '#d9b27a', '#ecd2a0'][Math.floor(rnd() * 3)])}/><rect x="30" y="${-h + 30}" width="22" height="30" fill="#7a5234"/></g>`; } for (let x = 120; x < w; x += r(400, 600)) s += palm(x, 530, r(.7, .9)); return s; };
    const near = (w) => { let s = ground(w, 545, '#e9cf96', '#cdb07a'); for (let x = 80; x < w; x += r(260, 420)) s += `<g transform="translate(${x},${r(600, 690)})">${[0, 1, 2].map(k => `<rect x="${k * 34 - 50}" y="-24" width="32" height="20" ${st('#c46a3a')}/>`).join('')}<rect x="-34" y="-44" width="32" height="20" ${st('#c46a3a')}/></g>`; return s; };
    return { far, mid, near };
  }
  function deserto(WW) {
    seed = 73;
    const far = (w) => `<rect width="${w}" height="716" fill="#a9d8f0"/><rect y="300" width="${w}" height="416" fill="#f7d9a0" opacity=".6"/>${sun(w * .3, 120)}${cloud(900, 100, .7)}${cloud(w - 500, 140, .8)}${mountains(w, 440, '#d4a97e', '#bf9268', Math.ceil(w / 450))}`;
    const mid = (w) => { let s = dunes(w, 500, '#ecc98a', '#f6dca8'); for (let x = 200; x < w; x += r(500, 800)) s += palm(x, 515, r(.5, .7)); return s; };
    const near = (w) => { let s = ground(w, 545, '#f0d398', '#d6b678'); for (let x = 60; x < w; x += r(160, 300)) s += rock(x, r(600, 700), r(.3, .6), '#c9a77a'); for (let x = 30; x < w; x += r(200, 380)) s += tuft(x, r(590, 700), '#a0a050'); return s; };
    return { far, mid, near };
  }
  const seabed = (x0, x1, y) => { let s = `<path ${st('#cdb98a')} d="M${x0},${y} Q${(x0 + x1) / 2},${y - 14} ${x1},${y} L${x1},740 L${x0},740Z"/>`; for (let x = x0 + 60; x < x1; x += r(110, 220)) s += `<g transform="translate(${x},${r(y + 40, y + 120)})"><path fill="#f5c6c0" stroke="${OL}" stroke-width="3" d="M-12,0 Q0,-22 12,0Z"/></g>` + (rnd() < .4 ? rock(x + 50, r(y + 30, y + 110), r(.25, .4), '#9aa6a8') : ''); return s; };
  function praia(WW) {
    seed = 79; const B = 900;
    const far = (w) => `<rect width="${w}" height="716" fill="#9fd2ee"/>${sun(w * .85, 120)}${cloud(300, 110, .8)}${cloud(w * .6, 150, .7)}${mountains(w, 450, '#c8b5a0', '#b09c86', Math.ceil(w / 450))}`;
    const mid = (w) => { let s = dunes(w, 520, '#e4c48c'); for (let x = 60; x < w * .35; x += r(160, 260)) s += palm(x, 530, r(.5, .7)); return s; };
    const near = (w) => { let s = seabed(B - 40, w + 20, 575) + `<path ${st('#ecd29c')} d="M-20,545 L${B - 60},545 Q${B + 20},560 ${B + 40},600 Q${B + 30},660 ${B - 10},740 L-20,740Z"/>`; for (let x = 40; x < B - 100; x += r(90, 180)) s += tuft(x, r(580, 700), '#a0a050'); return s; };
    return { far, mid, near };
  }
  function marmeio(WW) {
    seed = 83;
    const far = (w) => `<rect width="${w}" height="716" fill="#a6dcf4"/>${sun(w * .6, 90)}${cloud(300, 80, .7)}${cloud(w - 400, 70, .8)}`;
    const mid = (w) => '';
    const near = (w) => { let s = `<path fill="#5aa8d8" stroke="#1f4f7a" stroke-width="6" d="M-20,600 L-20,170 Q100,130 220,160 T460,160 T700,160 T940,160 T1180,160 T1420,160 T1660,160 T1900,160 T2140,160 T2380,160 T2620,160 T2860,160 L${w + 20},170 L${w + 20},600Z"/><rect x="-20" y="260" width="${w + 40}" height="340" fill="#2f6fa6" opacity=".45"/>`;
      for (let x = 60; x < w; x += r(140, 260)) s += `<path fill="none" stroke="#bfe6f8" stroke-width="6" stroke-linecap="round" opacity=".7" d="M${x},${r(200, 260)} v${r(60, 160)}"/>`;
      for (let x = 160; x < w; x += r(300, 520)) s += `<g transform="translate(${x},${r(420, 540)})"><path fill="none" stroke="#2f5d46" stroke-width="14" stroke-linecap="round" d="M0,60 q-18,-30 0,-60 t0,-60"/><path fill="none" stroke="#4f9a6a" stroke-width="8" stroke-linecap="round" d="M0,60 q-18,-30 0,-60 t0,-60"/></g>`;
      s += seabed(-20, w + 20, 585) + `<path fill="#3f8fc4" stroke="#1f4f7a" stroke-width="6" d="M-20,740 L-20,700 Q60,676 140,694 T300,694 T460,694 T620,694 T780,694 T940,694 T1100,694 T1260,694 T1420,694 T1580,694 T1740,694 T1900,694 T2060,694 T2220,694 T2380,694 T2540,694 T2700,694 T2860,694 L${w + 20},700 L${w + 20},740Z"/>`;
      return s; };
    return { far, mid, near };
  }
  function outrolado(WW) {
    seed = 89; const B = 760;
    const far = (w) => `<rect width="${w}" height="716" fill="#ffd9a8"/><rect width="${w}" height="320" fill="#a9d8f0" opacity=".7"/>${sun(w * .2, 150)}${cloud(w * .6, 110, .8)}${mountains(w, 450, '#d4b49a', '#bf9c80', Math.ceil(w / 450))}`;
    const mid = (w) => { let s = dunes(w, 520, '#e8c88e'); for (let x = w * .55; x < w; x += r(200, 320)) s += palm(x, 530, r(.5, .7)); return s; };
    const near = (w) => { let s = seabed(-20, B + 40, 575) + `<path ${st('#ecd29c')} d="M${w + 20},545 L${B + 60},545 Q${B - 20},560 ${B - 40},600 Q${B - 30},660 ${B + 10},740 L${w + 20},740Z"/>`; for (let x = B + 100; x < w; x += r(90, 180)) s += tuft(x, r(580, 700), '#a0a050'); return s; };
    return { far, mid, near };
  }

  const MAKERS = { egito, deserto, praia, marmeio, outrolado, pasto, acampamento, riacho, vale, obra, diluvio, monte, tempestade, barriga, fundomar, porto, ninive, palacio, quarto, cova, covafora };
  const SPEED = { far: .2, mid: .55, near: 1 };
  // monta as 3 camadas dentro dos elementos dados; devolve as larguras
  // imgs: lista de imagens prontas (ex.: panoramas do Gemini) que viram o cenário inteiro, emendadas lado a lado
  function build(name, WW, VW, els, imgs) {
    if (imgs && imgs.length) {
      els.far.innerHTML = ''; els.mid.innerHTML = ''; els.far.style.width = els.mid.style.width = '0px';
      const tot = imgs.reduce((s, i) => s + i.w / i.h, 0);
      els.near.style.width = WW + 'px';
      els.near.innerHTML = imgs.map(i => `<img src="${i.src}" draggable="false" style="display:block;float:left;height:716px;width:${(WW * (i.w / i.h) / tot).toFixed(1)}px">`).join('');
      const ov = MAKERS[name] && MAKERS[name](WW).over; // detalhe desenhado por cima da foto (ex.: cais do porto)
      if (ov) els.near.insertAdjacentHTML('beforeend', `<svg xmlns="http://www.w3.org/2000/svg" width="${WW}" height="716" style="position:absolute;left:0;top:0;z-index:2;pointer-events:none">${ov(WW)}</svg>`);
      return;
    }
    const m = MAKERS[name](WW);
    for (const k of ['far', 'mid', 'near']) {
      const w = Math.round(VW + (WW - VW) * SPEED[k]);
      els[k].style.width = w + 'px';
      els[k].innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="716" viewBox="0 0 ${w} 716" preserveAspectRatio="none">${m[k](w)}</svg>`;
    }
  }
  // miniatura para os botões de cena
  function thumb(name, WW, imgs) { if (imgs && imgs.length) return imgs[0].src; const m = MAKERS[name](WW); return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 716">${m.far(960)}${m.mid(960)}${m.near(960)}</svg>`); }
  return { build, thumb, SPEED };
})();
