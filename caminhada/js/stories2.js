/* =========================================================
   HISTÓRIAS EM QUADRINHOS — as demais 48 histórias
   Cada quadro: [cenário, elenco, narração, falas, extras]
   elenco: nomes separados por espaço; sinais: ^ braços pra cima, ! surpreso,
   ~ triste, * feliz, > apontando, _ sentado, # orando
   extras: 'i' mostra o símbolo da história em destaque
   ========================================================= */
(() => {
  const { person: P0, A: An, place: pl, enter: E, sky, sun, moon, stars, cloud, drift, hill, ground, tree, palm, bush, flower, grass, water, rock, house, rain, rays, bigStar, city, glow, mix, lin, linN, sparkle, rng } = ART;
  const P = o => ART.person(o);
  const day = s => sky('#7cc8f5', '#bfe6fb', '#e8f7ff') + drift(cloud(140, 90, .9), 46, s) + drift(cloud(560, 130, .7), 60, s * 2);
  const night = s => sky('#0e1838', '#1f2d5c', '#34407a') + stars(48, s, 0, 330);
  const dunes = s => hill(420, 22, '#f0cf8a', s, '#e6bd70') + hill(480, 14, '#e2b86a', s + 1, '#d4a556');
  const pyramid = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90,0 L0,-110 L90,0Z" fill="#e8b96a"/><path d="M0,-110 L90,0 L36,0Z" fill="#c99547"/></g>`;
  const column = (x, c = '#e8d6a8') => `<rect x="${x - 22}" y="60" width="44" height="440" fill="${c}"/><rect x="${x - 14}" y="60" width="10" height="440" fill="#fff" opacity=".25"/><rect x="${x - 30}" y="44" width="60" height="20" fill="${mix(c, -.12)}"/><rect x="${x - 30}" y="494" width="60" height="16" fill="${mix(c, -.12)}"/>`;
  const boat = (x, y, s, sail = true) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-170,-40 L170,-40 Q150,20 110,30 L-110,30 Q-150,20 -170,-40Z" fill="#9c6537"/><path d="M-170,-40 L170,-40" stroke="#c48a52" stroke-width="6"/>${[0, 1, 2].map(i => `<path d="M-160,${-26 + i * 16} Q0,${-20 + i * 16} 160,${-26 + i * 16}" stroke="#5a351b" stroke-width="2" fill="none" opacity=".4"/>`).join('')}${sail ? `<path d="M0,-40 L0,-250" stroke="#7a4a28" stroke-width="7"/><path d="M6,-240 Q90,-150 6,-60Z" fill="#f5efe2"/>` : ''}</g>`;

  /* ---------- cenários ---------- */
  const SC = {
    campo: s => day(s) + hill(400, 24, '#a6e07e', s) + hill(460, 14, '#74c75e', s + 1, '#58ad4a') + grass(480, s, '#4f9a3a', 24) + tree(70, 440, .8, '#4caf50') + tree(660, 430, .7, '#43a047'),
    jardim: s => day(s) + hill(400, 20, '#a6e07e', s) + hill(470, 10, '#74c75e', s + 1) + grass(480, s, '#4f9a3a') + tree(80, 440, .9, '#4caf50', '#ff4b4b') + palm(650, 450, .9) + flower(140, 560, '#ff6f91') + flower(600, 570, '#ffd23f'),
    deserto: s => sky('#8fd3ff', '#ffe9c4') + sun(600, 110, 40) + dunes(s) + ground(500, '#e2b86a') + palm(70, 470, .9),
    egito: s => sky('#8fd3ff', '#ffe9c4') + sun(620, 100, 36) + pyramid(150, 420, 1.3) + pyramid(330, 430, .9) + dunes(s) + ground(500, '#e2b86a') + palm(660, 480, .9),
    noite: s => night(s) + moon(600, 90, 26) + hill(430, 22, '#2f3f5a', s, '#253248') + ground(500, '#26324a'),
    praia: s => day(s) + water(300, '#5fc0ef', '#2273b8') + `<path d="M0,470 C200,450 520,480 720,455 L720,600 L0,600Z" fill="#ecd29a"/><path d="M0,470 C200,450 520,480 720,455" stroke="#fff" stroke-width="5" opacity=".6" fill="none"/>`,
    mar: s => day(s) + water(330, '#5fc0ef', '#1d63a8'),
    rio: s => day(s) + hill(390, 20, '#a6e07e', s) + `<path d="M0,450 C200,420 420,500 720,450 L720,520 C420,570 200,500 0,530Z" fill="#5fc0ef"/><path d="M60,480 q20,-6 40,0 M380,505 q20,-6 40,0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>` + ground(530, '#8fc06a') + grass(532, s, '#5a8f42', 18),
    cidade: s => day(s) + `<g opacity=".95">${city(450, '#d9b98a', s)}</g>` + house(110, 500, 1.1) + house(620, 505, 1, '#e3c08e') + ground(500, '#c9a77a'),
    cidadeNoite: s => night(s) + `<g opacity=".9">${city(470, '#6a5a7a', s)}</g>` + ground(470, '#5a4a52'),
    templo: s => `<rect width="720" height="600" fill="#f0e2bf"/>` + column(90) + column(270) + column(450) + column(630) + `<rect y="510" width="720" height="90" fill="#c9a26e"/>` + glow(360, 260, 220, '#fff3c0', .5),
    casa: s => `<rect width="720" height="600" fill="#f0dcb4"/><rect y="490" width="720" height="110" fill="#c9a26e"/><path d="M0,490 L720,490" stroke="#a9814f" stroke-width="5"/><path d="M500,120 L500,300 L640,300 L640,120 Q570,60 500,120Z" fill="#9fd0ee" stroke="#a9814f" stroke-width="10"/>`,
    monte: s => sky('#9fc7e8', '#e9f3ff') + `<path d="M120,600 L360,90 L600,600Z" fill="#9a8f84"/><path d="M360,90 L600,600 L430,600Z" fill="#7d7268"/><path d="M300,220 L360,90 L420,220 Q390,200 360,230 Q330,200 300,220Z" fill="#fff"/>` + drift(cloud(360, 120, 1.3, '#ffffff', .85), 30, s) + ground(520, '#a9b56a'),
    ceu: s => sky('#ffd98a', '#fff1c8', '#ffffff') + rays(360, -40, '#fff6c8', 11, 700, 140) + cloud(120, 520, 1.6) + cloud(600, 540, 1.8) + cloud(360, 600, 2.4),
    prisao: s => `<rect width="720" height="600" fill="#5a5560"/>${Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${c * 130 + (r % 2) * 65 - 30}" y="${r * 90}" width="124" height="84" rx="6" fill="${(r + c) % 3 ? '#66616d' : '#6f6a76'}"/>`).join('')).join('')}<rect x="290" y="80" width="140" height="120" fill="#1e2538"/>${[310, 345, 380, 415].map(x => `<rect x="${x - 4}" y="80" width="8" height="120" fill="#3a3a44"/>`).join('')}` + stars(6, s, 90, 190) + `<rect y="500" width="720" height="100" fill="#4a4550"/>`,
    tempestade: s => sky('#2b3550', '#47526e', '#5d6a86') + drift(cloud(160, 80, 1.5, '#58627c'), 30, s) + drift(cloud(540, 100, 1.7, '#4c5670'), 34, s + 3) + rain(80, s) + `<g class="rock" style="transform-origin:360px 470px">${boat(360, 470, 1.15)}</g>` + water(480, '#3a6fa8', '#18375e'),
    barco: s => day(s) + water(330, '#5fc0ef', '#1d63a8') + `<g class="bob" style="transform-origin:360px 560px">${boat(360, 580, 1.6, false)}</g>`,
    fogo: s => `<rect width="720" height="600" fill="#3a1a10"/>` + glow(360, 380, 380, '#ff8a1a', .7, 'pulse') + `<path d="M120,600 L120,240 Q360,40 600,240 L600,600Z" fill="#7a2f14" opacity=".6"/>` + [140, 260, 380, 500, 600].map((x, i) => `<g class="flicker" style="transform-origin:${x}px 560px;animation-delay:-${i * .3}s"><path d="M${x},560 C${x - 50},556 ${x - 54},500 ${x - 26},470 C${x - 20},500 ${x},500 ${x},484 C${x + 6},450 ${x + 34},430 ${x + 34},430 C${x + 30},460 ${x + 56},490 ${x + 46},530 C${x + 40},552 ${x + 22},560 ${x},560Z" fill="#ff8a1a" opacity=".85"/></g>`).join(''),
    cova: s => `<rect width="720" height="600" fill="#2a2430"/><path d="M0,0 L720,0 L720,600 L0,600Z M220,0 Q360,120 500,0Z" fill="#3a3240"/>` + rays(360, -10, '#fff3c0', 5, 600, 40) + `<rect y="500" width="720" height="100" fill="#4a3f42"/>`,
    vale: s => day(s) + hill(360, 30, '#c9b77e', s, '#b29d62') + `<path d="M0,600 L0,420 C120,400 220,460 360,470 C500,480 600,420 720,410 L720,600Z" fill="#a9b56a"/>` + grass(560, s, '#7a8f3e', 18),
    trigal: s => day(s) + sun(600, 110, 40) + hill(420, 16, '#e8cf74', s, '#d9b85a') + `<rect y="470" width="720" height="130" fill="#d9b85a"/>` + Array.from({ length: 30 }, (_, i) => { const x = (i * 37) % 720 + 10, y = 480 + (i * 53) % 110; return `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${i % 4}s"><path d="M${x},${y} Q${x - 2},${y - 26} ${x + 2},${y - 44}" stroke="#c9952a" stroke-width="2.4" fill="none"/><ellipse cx="${x + 2}" cy="${y - 48}" rx="3.4" ry="8" fill="#f2c14e"/></g>`; }).join(''),
    muralha: s => day(s) + `<rect x="80" y="200" width="560" height="300" fill="#c9a26e"/>${Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<rect x="${86 + c * 70 + (r % 2) * 35 - (r % 2 ? 35 : 0)}" y="${206 + r * 58}" width="64" height="52" rx="4" fill="${(r + c) % 2 ? '#d9b27a' : '#c9a26e'}" stroke="#a9814f" stroke-width="2"/>`).join('')).join('')}${[80, 220, 360, 500, 600].map(x => `<rect x="${x}" y="176" width="40" height="30" fill="#c9a26e"/>`).join('')}` + ground(500, '#b8a06a'),
  };
  SC.palacio = s => `<defs>${(() => '')()}</defs><rect width="720" height="600" fill="#4b2d6a"/><rect width="720" height="600" fill="#6a3f94" opacity=".5"/><path d="M0,0 Q130,200 70,520 L0,520Z M720,0 Q590,200 650,520 L720,520Z" fill="#b8322a"/><path d="M0,0 Q130,200 70,520 L40,520 Q90,220 0,40Z M720,0 Q590,200 650,520 L680,520 Q630,220 720,40Z" fill="#8e1f2f"/>` + column(200, '#f2d48e') + column(520, '#f2d48e') + `<rect x="300" y="300" width="120" height="200" rx="10" fill="#d9a22a"/><rect x="290" y="290" width="140" height="22" rx="8" fill="#f2c14e"/><rect y="500" width="720" height="100" fill="#d9b26a"/><rect y="500" width="720" height="8" fill="#a87f3a"/>`;

  /* ---------- elenco ---------- */
  const SKIN = ['#d9a27c', '#c98f63', '#e3b48e', '#b97d57', '#d2996f'];
  const ROBE = ['#5f86b8', '#a0703f', '#7a6a52', '#8a4a3a', '#5a7a3a', '#6a5a8a', '#b8862f', '#4a6a7a'];
  const HAIR = ['#2a1a10', '#3a2418', '#4a2e1c', '#5a3a22'];
  /* personagens ilustrados: papel genérico → personagem certo de cada história */
  const ALIAS = { pescador: 'pedro', anjo: 'gabriel', jovem: 'joao', moca: 'mulher', anciao: 'pastor', profeta: 'elias', rainha: 'ester', herodes: 'saul', soldado: 'soldadoisrael' };
  const STORY_ALIAS = {
    cruz: { soldado: 'soldado' },
    sarca: { jovem: 'moises', pastor: 'moises' }, pragas: { profeta: 'moises' }, mar: { profeta: 'moises' }, mana: { profeta: 'moises' }, mandamentos: { profeta: 'moises' },
    jerico: { jovem: 'josepai' }, gideao: { jovem: 'josepai' }, sansao: { jovem: 'sansao', moca: 'mulher' }, rute: { moca: 'rute' }, samuel: { menino: 'samuel' },
    jonas: { profeta: 'jonas', peixe: 'peixegrande' }, daniel: { profeta: 'daniel' }, fornalha: { jovem: 'daniel' }, ester: { moca: 'ester', rainha: 'ester', anciao: 'mago' },
    magos: { homem: 'mago', jovem: 'mago', mulher: 'maria' }, batismo: { profeta: 'batista' }, zaqueu: { jovem: 'zaqueu' },
    paulo: { jovem: 'paulo', soldado: 'soldado' }, prisao: { jovem: 'paulo', soldado: 'soldado' }, naufragio: { jovem: 'paulo', soldado: 'soldado' }, templo: { mulher: 'maria', homem: 'josepai' },
  };
  const VARIANTS = { pescador: ['joao', 'homem', 'paulo'], homem: ['josepai', 'pastor', 'jonas'], mulher: ['rute', 'maria'], jovem: ['paulo', 'homem'], moca: ['rute'], menino: ['samuel'] };
  function cast(tok, k, seed, sid, occ = 1) {
    const r = rng(seed);
    const m = tok.match(/^([a-zçãéí]+)(.*)$/i), raw = m[1], mods = m[2] || '';
    const vr = occ > 1 && VARIANTS[raw] ? VARIANTS[raw][(occ - 2) % VARIANTS[raw].length] : null;
    const al = vr || (STORY_ALIAS[sid] || {})[raw] || ALIAS[raw];
    const base = (typeof SPRITES !== 'undefined' && al && SPRITES[al]) ? al : raw;
    const sk = SKIN[Math.floor(r() * SKIN.length)], rb = ROBE[Math.floor(r() * ROBE.length)], hc = HAIR[Math.floor(r() * HAIR.length)];
    let o = null, an = null, kid = false;
    if (typeof SPRITES !== 'undefined' && SPRITES[base] && base !== 'jesus') return { svg: P({ sprite: base }), kind: SPRITES[base].h < 130 ? 'kid' : 'adult', flip: false };
    switch (base) {
      case 'jesusmenino': kid = true; o = { sprite: 'jesus12' }; break;
      case 'jesus': o = { sprite: 'jesus', male: true, gentle: true, skin: '#e0ab84', hair: '#4a2c1a', hairStyle: 'wavy', beard: '#4a2c1a', iris: '#5a3420', robe: '#f7f3ea', outfit: 'manto', detail: '#b8322a', sash: '#d9a22a' }; break;
      case 'homem': o = { male: true, skin: sk, hair: hc, beard: hc, hairStyle: r() < .5 ? 'wrap' : 'short', wrap: ['#d8c3a5', '#c9a66b', '#e3d2b0'][Math.floor(r() * 3)], robe: rb, sash: mix(rb, .35) }; break;
      case 'jovem': o = { male: true, skin: sk, hair: hc, hairStyle: r() < .5 ? 'short' : 'sidepart', robe: rb, sash: '#d9a22a' }; break;
      case 'mulher': o = { lashes: true, skin: sk, hair: hc, veil: ['#3f73c9', '#b46a8a', '#5a8f6a', '#c98a3a'][Math.floor(r() * 4)], robe: ['#efe6d6', '#d9c3a0', '#e8d0d8'][Math.floor(r() * 3)], sash: '#a0522d' }; break;
      case 'moca': o = { lashes: true, skin: sk, hair: hc, hairStyle: ['long', 'longwavy', 'braids'][Math.floor(r() * 3)], robe: ['#e88fa0', '#8fbfa0', '#b9a0e0', '#f2c56a'][Math.floor(r() * 4)], sash: '#fff3d6', outfit: 'longa' }; break;
      case 'menino': kid = true; o = { kid: true, male: true, skin: sk, hair: hc, hairStyle: ['short', 'curly', 'spiky'][Math.floor(r() * 3)], robe: rb, sash: '#d9a22a' }; break;
      case 'menina': kid = true; o = { kid: true, lashes: true, skin: sk, hair: hc, hairStyle: ['ponytail', 'braids', 'long', 'puffs'][Math.floor(r() * 4)], robe: ['#ff8fa8', '#ffd23f', '#8fd0ff'][Math.floor(r() * 3)], outfit: 'vestido', detail: '#fff' }; break;
      case 'anciao': o = { male: true, skin: sk, hair: '#e8e4dc', beard: '#f3efe8', longBeard: true, hairStyle: 'wrap', wrap: '#c9a66b', robe: rb, outfit: 'longa', sash: '#b8432f', hold: 'staff' }; break;
      case 'profeta': o = { male: true, skin: sk, hair: '#5a3a22', beard: '#5a3a22', longBeard: true, hairStyle: 'wavy', robe: '#8a6a4a', outfit: 'manto', detail: '#6a4a2a', hold: 'staff' }; break;
      case 'rei': o = { male: true, skin: sk, hair: hc, beard: hc, robe: '#6a3fa0', outfit: 'manto', detail: '#d9a22a', crown: true }; break;
      case 'rainha': o = { lashes: true, skin: sk, hair: hc, hairStyle: 'longwavy', robe: '#8a3fa0', outfit: 'capa', detail: '#d9a22a', crown: true }; break;
      case 'farao': o = { male: true, skin: '#c98f63', hair: '#1a110b', hairStyle: 'wrap', wrap: '#f2c14e', band: '#2f5fb0', robe: '#f5efe2', outfit: 'capa', detail: '#2f5fb0', sash: '#d9a22a', crown: false }; break;
      case 'soldado': o = { skin: sk, hair: hc, beard: hc, robe: '#8a4a3a', armor: true, helmet: true, hold: 'spear', aR: 10 }; break;
      case 'anjo': o = { male: true, skin: '#f0c8a6', hair: '#e8c46a', hairStyle: 'short', robe: '#ffffff', sash: '#f2c14e', wings: true, glow: '#fff3b0' }; break;
      case 'pastor': o = { male: true, skin: sk, hair: hc, beard: hc, hairStyle: 'wrap', wrap: '#e3d2b0', robe: '#7a6a52', outfit: 'pastor', sash: '#a0522d', hold: 'staff' }; break;
      case 'pescador': o = { male: true, skin: sk, hair: hc, beard: hc, hairStyle: 'short', headband: '#c0392b', robe: ['#4a6a7a', '#7a6a52', '#5f86b8'][Math.floor(r() * 3)], sash: '#d9a22a' }; break;
      case 'ovelha': an = An.sheep(); break;
      case 'leao': an = An.lion(); break;
      case 'burro': an = An.donkey(); break;
      case 'boi': an = An.ox(); break;
      case 'pomba': an = An.dove({}); break;
      case 'peixe': an = An.fish('#ff8a3d'); break;
      case 'elefante': an = An.elephant(); break;
      default: o = { male: true, skin: sk, hair: hc, robe: rb };
    }
    if (o) {
      if (mods.includes('^')) Object.assign(o, { aL: 125, aR: 125, mouth: 'open' });
      if (mods.includes('!')) Object.assign(o, { mouth: 'o', brow: 'up' });
      if (mods.includes('~')) Object.assign(o, { mouth: 'sad', brow: 'worried' });
      if (mods.includes('*')) Object.assign(o, { eyes: 'happy', mouth: 'grin' });
      if (mods.includes('>')) Object.assign(o, { aR: 75 });
      if (mods.includes('_')) Object.assign(o, { sit: true });
      if (mods.includes('#')) Object.assign(o, { eyes: 'closed', aL: 24, aR: 24, mouth: 'flat' });
      if (mods.includes('&')) Object.assign(o, { brow: 'angry', mouth: 'open' });
      return { svg: P(o), kind: kid ? 'kid' : 'adult', flip: false };
    }
    return { svg: an, kind: base === 'peixe' || base === 'pomba' ? 'float' : 'animal', flip: mods.includes('<') };
  }

  const DEFAULT_TALK = ['O que você mais gostou nesta história?', 'O que esta história ensina sobre Deus?'];
  function build(id, lesson, verse, ref, panels, talk) {
    const ground = { barco: 560, tempestade: 560, praia: 545, mar: 560 };
    return {
      lesson, verse: { t: verse, ref }, talk: talk || DEFAULT_TALK,
      panels: panels.map(([scene, castStr, text, says = [], flags = ''], pi) => ({
        scene: () => {
          const seed = id.length * 31 + pi * 7;
          let s = ART.bgImage(scene) || (SC[scene] ? SC[scene](seed % 17 + 1) : SC.campo(3));
          if (flags.includes('i')) s += ART.bgImage(scene) ? E('grow', 300, glow(360, 170, 170, '#fff3b0', .5, 'pulse') + `<g class="bob" style="transform-origin:360px 170px" data-tap="✨"><circle cx="360" cy="172" r="96" fill="#000" opacity=".18"/><circle cx="360" cy="166" r="96" fill="#fffaf0" stroke="#e2b54a" stroke-width="7"/><circle cx="360" cy="166" r="84" fill="none" stroke="#f3d58a" stroke-width="2"/><g transform="translate(286 92) scale(1.48)">${ICONS(id)}</g></g>` + [[240, 110], [480, 100], [470, 250], [250, 240]].map(([x, y]) => ART.sparkle(x, y, 1.2, '#fff8d8')).join(''), 900) : E('grow', 200, glow(360, 190, 150, '#fff3b0', .7) + `<g data-tap="✨"><g transform="translate(250 80) scale(2.2)">${ICONS(id)}</g></g>`, 900);
          const toks = castStr ? castStr.split(' ').filter(Boolean) : [];
          const n = toks.length, gy = ground[scene] ?? 548, sp = Math.min(170, 600 / Math.max(n, 1)), x0 = 360 - sp * (n - 1) / 2;
          const seen = {};
          toks.forEach((t, i) => {
            const bn = t.replace(/[^a-zçãéí]/gi, ''); seen[bn] = (seen[bn] || 0) + 1;
            const c = cast(t, i, seed + i * 13, id, seen[bn]), x = x0 + i * sp;
            if (seen[bn] > 1 && c.kind === 'animal') c.flip = !c.flip;
            const sc = c.kind === 'kid' ? 1.45 : c.kind === 'adult' ? 1.32 : c.kind === 'float' ? 1.6 : 1.05;
            const y = c.kind === 'float' ? 300 : gy + (i % 2) * 6;
            const shown = pl(c.svg, x, y, sc, { id: `c${i}`, flip: c.flip, tap: TAPS[t.replace(/[^a-zçãéí]/gi, '')] || 'Olá!', noShadow: c.kind === 'float', sw: c.kind === 'animal' ? 36 : 34 });
            s += E(c.kind === 'float' ? 'fade' : 'pop', 300 + i * 160, c.kind === 'float' ? `<g class="hover">${shown}</g>` : shown);
          });
          return s;
        },
        text, dim: ['noite', 'cidadeNoite', 'cova', 'prisao', 'tempestade', 'pastores', 'estabulo'].includes(scene),
        says: says.map(([i, t], k) => [`#c${i}`, t, 1300 + k * 3200]),
      })),
    };
  }
  const TAPS = { jesus: 'Eu te amo!', jesusmenino: 'Preciso estar na casa do meu Pai!', homem: 'Shalom!', jovem: 'Olá!', mulher: 'Shalom!', moca: 'Oi!', menino: 'Oi!', menina: 'Oi!', anciao: 'Deus é fiel!', profeta: 'Ouçam a Palavra!', rei: 'Eu sou o rei!', rainha: 'Olá!', farao: 'Eu mando aqui!', herodes: 'Hmm...', miria: 'Esse é meu irmãozinho!', princesa: 'Que bebê lindo!', cestinho: 'Gu-gu!', soldado: 'Alto lá!', anjo: 'Não tenha medo!', pastor: 'Minhas ovelhas!', pescador: 'Bora pescar!', construtores: 'Vamos subir até o céu!', abraao: 'Deus é fiel!', sara: 'Hihihi!', isaque: 'Oi!', jaco: 'Deus está aqui!', jose: 'Olha minha túnica!', josegov: 'Eu perdoo vocês!', irmaos: 'Hmpf!', ovelha: 'Mééé!', leao: 'Roar!', burro: 'Ióóó!', boi: 'Muuu!', pomba: 'Pruu!', peixe: 'Blub!', elefante: 'Fuuun!' };

  const S = {};
  const add = (id, ...a) => { S[id] = build(id, ...a); };

  /* ================= ANTIGO TESTAMENTO ================= */
  add('babel', 'Deus resiste ao orgulho e ajuda quem é humilde.', 'Ali Deus confundiu a língua de toda a terra e espalhou as pessoas.', 'Gênesis 11:9', [
    ['campo', 'homem mulher menino menina', 'Depois do dilúvio, a família de Noé cresceu, cresceu... e virou um povo enorme! E todo mundo falava a mesma língua.'],
    ['deserto', 'construtores mulher', 'Eles andaram até chegar a uma planície grande, numa terra chamada Sinar. Ali resolveram parar e morar.', [[0, 'Que lugar bom para uma cidade!']]],
    ['deserto', 'construtores', 'Alguém teve uma ideia: "Vamos fazer tijolos e queimar no fogo!" Logo, havia tijolos para todo lado.', [[0, 'Mais tijolos, pessoal!']]],
    ['deserto', 'construtores menino>', 'Mas o coração deles ficou cheio de orgulho. Eles disseram: "Vamos construir uma torre que chegue até o céu, para ficarmos famosos!"', [[1, 'Até o céu? Uau!']], 'i'],
    ['deserto', 'construtores mulher', 'A torre foi subindo, subindo... Eles queriam mostrar que eram grandes e que não precisavam de Deus.'],
    ['deserto', 'construtores! mulher!', 'Deus viu o que estavam fazendo. Então, de repente, cada um começou a falar uma língua diferente!', [[0, 'Blá-blá-blá?'], [1, 'Glub-glub?']]],
    ['deserto', 'construtores~ menino!', 'Um pedia tijolo e o outro entregava água. Ninguém entendia mais ninguém! A obra parou.', [[1, 'O que ele disse?']]],
    ['campo', 'homem mulher menino menina', 'As famílias se espalharam pelo mundo inteiro, cada uma com a sua língua. Aquele lugar ficou conhecido como Babel, que quer dizer "confusão".'],
  ], ['Por que as pessoas quiseram construir a torre?', 'O que é ser humilde?']);
  add('abraao', 'Confiar em Deus é seguir em frente mesmo sem ver o caminho inteiro.', 'Abraão creu em Deus, e isso foi considerado como justiça.', 'Gênesis 15:6', [
    ['campo', 'abraao sara', 'Há muito tempo, morava em Harã um homem chamado Abrão, com sua esposa Sarai. Eles eram ricos, mas não tinham filhos.'],
    ['campo', 'abraao', 'Um dia, Deus falou com Abrão: "Saia da sua terra e vá para o lugar que eu vou mostrar. Vou abençoar você e, por meio de você, o mundo inteiro!"', [[0, 'Senhor, estou ouvindo!']]],
    ['campo', 'abraao sara', 'Abrão nem sabia para onde ia! Mas confiou em Deus. Ele e Sarai arrumaram tudo: tendas, ovelhas, camelos...', [[1, 'Para onde vamos, Abrão?'], [0, 'Para onde Deus mandar!']]],
    ['deserto', 'abraao sara burro', 'Foi uma viagem longa pelo deserto, dia após dia. O sol era quente e o caminho, difícil.'],
    ['campo', 'abraao#', 'Quando chegaram à terra de Canaã, Deus disse: "Esta terra eu vou dar à sua família." Abrão construiu um altar e agradeceu a Deus.'],
    ['noite', 'abraao', 'Mas Abrão ficou pensando: "Como vou ter uma família, se não tenho nem um filho?" Numa noite, Deus o chamou para fora da tenda.'],
    ['noite', 'abraao!', 'Deus disse: "Olhe para o céu e conte as estrelas, se puder. Assim será a sua família!"', [[0, 'São tantas!']], 'i'],
    ['noite', 'abraao sara', 'Abrão creu na promessa. E Deus mudou o nome dele para Abraão, que quer dizer "pai de muitas nações", e o de Sarai para Sara.'],
  ], ['Você confiaria em Deus mesmo sem saber o caminho?', 'Quantas estrelas você acha que existem?']);
  add('isaque', 'Deus sempre cumpre suas promessas, no tempo certo dele.', 'Existe alguma coisa difícil demais para o Senhor?', 'Gênesis 18:14', [
    ['deserto', 'abraao sara', 'Os anos passaram. Abraão já tinha quase cem anos, e Sara, noventa. E nada do filho prometido...'],
    ['deserto', 'abraao anjo anjo', 'Num dia bem quente, Abraão viu três visitantes chegando. Correu para recebê-los com água, pão fresquinho e comida gostosa.', [[0, 'Fiquem, descansem aqui!']]],
    ['deserto', 'anjo> abraao', 'Um dos visitantes era o próprio Senhor. Ele disse: "Daqui a um ano, Sara terá um filho!"'],
    ['casa', 'sara!', 'Sara estava escutando atrás da porta da tenda e riu baixinho: "Eu, tão velhinha, vou ter um bebê?"', [[0, 'Hihihi... será?']]],
    ['deserto', 'anjo> abraao', 'Mas Deus perguntou: "Por que Sara riu? Existe alguma coisa difícil demais para o Senhor?"', [], 'i'],
    ['casa', 'abraao sara isaque', 'E no tempo certinho, aconteceu! Nasceu um menino, e eles o chamaram de Isaque, que quer dizer "riso".', [[1, 'Deus me fez sorrir!']]],
    ['campo', 'abraao isaque ovelha', 'Isaque cresceu cheio de alegria, brincando entre as ovelhas, e Abraão o ensinava a amar a Deus.', [[1, 'Pai, conta de novo das estrelas!']]],
    ['monte', 'abraao isaque', 'Abraão aprendeu que Deus cuida de tudo e providencia o que precisamos. Ele chamou um monte de "O Senhor proverá".'],
  ], ['Por que Sara riu?', 'Qual promessa de Deus você está esperando?']);
  add('jaco', 'Deus está com você em todo lugar, até quando você nem percebe.', 'Estou com você e vou cuidar de você aonde quer que você vá.', 'Gênesis 28:15', [
    ['casa', 'jaco homem&', 'Jacó, filho de Isaque, tinha um irmão gêmeo chamado Esaú. Os dois brigaram, e Esaú ficou muito bravo.'],
    ['deserto', 'jaco~ mulher', 'A mãe deles disse: "Jacó, vá para a casa do seu tio, bem longe, até seu irmão se acalmar."', [[1, 'Vá com Deus, meu filho.']]],
    ['deserto', 'jaco~', 'Jacó saiu sozinho pela estrada. Andou o dia inteiro. Quando o sol se pôs, não havia casa nem cama em lugar nenhum.'],
    ['noite', 'jaco', 'Ele pegou uma pedra, usou como travesseiro e deitou no chão, olhando as estrelas. Estava cansado e com medo.'],
    ['noite', 'anjo anjo', 'Então Jacó sonhou: uma escada enorme ia da terra até o céu, toda brilhante, e anjos subiam e desciam por ela!', [], 'i'],
    ['noite', 'jaco!', 'No alto da escada estava o Senhor, que disse: "Eu sou o Deus de Abraão e de Isaque. Estou com você e vou cuidar de você aonde você for!"', [[0, 'Deus está comigo!']]],
    ['deserto', 'jaco', 'Jacó acordou assustado e feliz: "Deus estava aqui, e eu nem sabia!"', [[0, 'Este lugar é a casa de Deus!']]],
    ['deserto', 'jaco#', 'Ele colocou a pedra em pé como lembrança e chamou o lugar de Betel, "Casa de Deus". Depois seguiu viagem, sem medo.'],
  ], ['Onde você se sente perto de Deus?', 'Deus está com você até quando você está com medo?']);
  add('jose-tunica', 'A inveja machuca, mas Deus continua cuidando de quem é fiel.', 'Onde há inveja, há confusão e todo tipo de maldade.', 'Tiago 3:16', [
    ['campo', 'anciao irmaos', 'Jacó cresceu e teve doze filhos! Eles cuidavam de muitas ovelhas no campo.'],
    ['campo', 'anciao jose', 'Mas Jacó amava de um jeito especial o filho José. E deu a ele um presente lindo: uma túnica de muitas cores!', [[1, 'Obrigado, pai! É linda!']], 'i'],
    ['campo', 'jose irmaos', 'Os irmãos olharam aquela túnica e sentiram inveja. Eles nem conseguiam falar com José de um jeito gentil.', [[1, 'Hmpf! Olha ele todo bonito...']]],
    ['campo', 'jose> irmaos', 'Um dia, José contou um sonho: "Sonhei que os feixes de trigo de vocês se curvavam diante do meu!"', [[1, 'Quem ele pensa que é?']]],
    ['campo', 'anciao jose', 'Jacó mandou José levar comida para os irmãos, que estavam longe, cuidando das ovelhas.', [[0, 'Vá ver se seus irmãos estão bem.']]],
    ['deserto', 'irmaos jose', 'Quando os irmãos o viram chegando, combinaram uma maldade. Tiraram a túnica dele e o jogaram num poço vazio!', [[1, 'Socorro! Me tirem daqui!']]],
    ['deserto', 'irmaos homem burro', 'Passaram comerciantes indo para o Egito. Os irmãos venderam José por vinte moedas de prata.'],
    ['egito', 'jose', 'José foi levado para muito longe de casa, para um país estranho. Mas ele não estava sozinho: Deus estava com José.', [[0, 'Deus, eu confio em ti.']]],
  ], ['O que é inveja?', 'Como podemos ficar felizes quando alguém ganha um presente?']);
  add('jose-egito', 'Perdoar é mais forte do que se vingar.', 'Vocês planejaram o mal contra mim, mas Deus o transformou em bem.', 'Gênesis 50:20', [
    ['prisao', 'jose', 'No Egito, José trabalhou muito e sempre foi honesto. Mesmo quando foi preso injustamente, continuou confiando em Deus.'],
    ['palacio', 'farao~', 'Um dia, o faraó teve sonhos estranhos: sete vacas magrinhas comiam sete vacas gordas! Ninguém sabia explicar.', [[0, 'O que isso quer dizer?']]],
    ['palacio', 'farao josegov>', 'Chamaram José. Ele disse: "Deus está avisando: vão vir sete anos de muita comida e depois sete anos de fome."', [[1, 'Guardem comida agora!']]],
    ['palacio', 'farao* josegov', 'O faraó ficou impressionado e colocou José como governador de todo o Egito!', [[0, 'Ninguém é sábio como você!']], 'i'],
    ['trigal', 'josegov', 'Nos anos bons, José guardou trigo em celeiros enormes. Quando a fome chegou, o Egito tinha comida para todos.'],
    ['palacio', 'josegov irmaos', 'Lá longe, a família de José também passava fome. Os irmãos foram ao Egito comprar comida. Eles se curvaram diante do governador... sem saber que era José!'],
    ['palacio', 'josegov irmaos', 'José reconheceu os irmãos. Viu que estavam arrependidos. Então chorou muito e disse: "Eu sou José, o irmão de vocês!"', [[0, 'Eu sou José!']]],
    ['palacio', 'josegov irmaos', 'Os irmãos ficaram com medo. Mas José disse: "Eu perdoo vocês. Deus transformou o mal em bem!" E abraçou cada um.', [[0, 'Eu perdoo vocês.']]],
    ['egito', 'anciao josegov', 'José mandou buscar o pai, Jacó, e toda a família foi morar no Egito, onde havia comida. Que reencontro feliz!'],
  ], ['Por que José perdoou os irmãos?', 'Tem alguém que você precisa perdoar?']);
  add('moises-cesto', 'Deus protege os pequenos e tem planos para cada vida.', 'Ela o chamou de Moisés, porque disse: "Eu o tirei das águas".', 'Êxodo 2:10', [
    ['egito', 'homem~ mulher~', 'Muitos anos depois, a família de Jacó tinha virado um povo enorme no Egito: o povo de Israel. Mas um novo faraó os fez escravos.'],
    ['palacio', 'farao& soldado', 'O faraó tinha medo daquele povo crescer demais. Então deu uma ordem muito má contra os bebês meninos.', [[0, 'Eu mando aqui!']]],
    ['casa', 'mulher# miria', 'Uma mãe israelita teve um menino lindo. Ela o escondeu em casa por três meses, sem deixar ninguém descobrir.'],
    ['casa', 'mulher miria cestinho', 'Quando não dava mais para esconder, ela fez um cesto de junco, passou piche para não entrar água e colocou o bebê dentro.', [[1, 'Ele vai ficar bem, mamãe?']]],
    ['rio', 'miria cestinho', 'Ela deixou o cesto boiando no rio Nilo, entre os juncos. A irmã dele, Miriã, ficou escondida olhando.', [[0, 'Deus, cuida dele!']], 'i'],
    ['rio', 'princesa cestinho', 'Então a princesa do Egito desceu ao rio para tomar banho e viu o cesto. Quando abriu, o bebê começou a chorar.', [[0, 'Que bebê lindo!']]],
    ['rio', 'princesa cestinho miria', 'Miriã correu e perguntou: "Quer que eu chame uma mulher para cuidar dele?" E chamou a própria mãe do bebê!', [[2, 'Conheço alguém para cuidar dele!']]],
    ['palacio', 'princesa cestinho', 'A princesa adotou o menino e deu a ele o nome de Moisés, que quer dizer "tirado das águas". Deus tinha um grande plano para ele.'],
  ], ['Como Deus protegeu o bebê Moisés?', 'Como Miriã foi corajosa?']);
  add('sarca', 'Quando Deus chama, Ele também capacita.', 'Eu serei com você.', 'Êxodo 3:12', [
    ['palacio', 'jovem princesa', 'Moisés cresceu no palácio do faraó, mas nunca esqueceu que era do povo de Israel.'],
    ['deserto', 'jovem~', 'Um dia ele teve que fugir do Egito e foi morar bem longe, no deserto de Midiã.'],
    ['deserto', 'pastor ovelha ovelha', 'Lá, Moisés casou e virou pastor. Durante quarenta anos cuidou das ovelhas do sogro.'],
    ['monte', 'pastor! ovelha', 'Um dia, perto do monte de Deus, ele viu algo estranho: um arbusto pegando fogo, mas que não queimava!', [[0, 'Que coisa estranha!']], 'i'],
    ['monte', 'pastor#', 'Do meio do fogo, Deus chamou: "Moisés! Moisés! Tire as sandálias, porque este lugar é santo."', [[0, 'Aqui estou!']]],
    ['monte', 'pastor', 'Deus disse: "Eu vi o sofrimento do meu povo no Egito. Vá ao faraó e tire o meu povo de lá!"'],
    ['monte', 'pastor~', 'Moisés ficou com medo: "Quem sou eu para fazer isso? E eu nem falo direito!"', [[0, 'Eu não consigo, Senhor...']]],
    ['monte', 'pastor^', 'Mas Deus prometeu: "Eu estarei com você! E seu irmão Arão vai ajudar." Moisés pegou seu cajado e partiu para o Egito.', [[0, 'Eu irei, Senhor!']]],
  ], ['Por que Moisés ficou com medo?', 'Quando você sente medo, o que Deus diz?']);
  add('pragas', 'Ninguém é mais forte do que Deus.', 'Deixe o meu povo ir para que me adore.', 'Êxodo 8:1', [
    ['palacio', 'profeta> farao&', 'Moisés e seu irmão Arão entraram no palácio e disseram: "Assim diz o Senhor: deixe o meu povo ir!"', [[1, 'Não vou deixar!']]],
    ['palacio', 'farao&', 'O faraó ficou bravo e fez o povo trabalhar ainda mais. Ele achava que era mais forte que Deus.', [[0, 'Quem é esse Deus?']]],
    ['rio', 'farao! soldado!', 'Então Deus mostrou o seu poder. Primeiro, a água do rio Nilo virou vermelha como sangue!'],
    ['rio', 'farao! soldado', 'Depois vieram sapos! Sapos na cozinha, sapos na cama, sapos no trono do faraó!', [[0, 'Sapos na minha cama?!']], 'i'],
    ['egito', 'homem~ mulher~', 'Vieram piolhos, moscas, doenças nos animais, feridas, granizo e uma nuvem de gafanhotos que comeu tudo.'],
    ['noite', 'farao~', 'Depois, três dias de escuridão total no Egito! Mas onde o povo de Deus morava, havia luz.'],
    ['noite', 'farao~ profeta', 'Depois da décima praga, a mais triste de todas, o faraó finalmente chamou Moisés: "Vão embora! Saiam do Egito!"', [[0, 'Podem ir!']]],
    ['deserto', 'homem* mulher* menino* ovelha', 'E o povo de Israel saiu do Egito, livre, cantando e levando suas famílias e seus animais.'],
  ], ['Por que o faraó não queria obedecer?', 'O que essa história mostra sobre o poder de Deus?']);
  add('mar', 'Quando não há saída, Deus abre um caminho.', 'O Senhor lutará por vocês; fiquem tranquilos.', 'Êxodo 14:14', [
    ['deserto', 'homem* mulher* menino*', 'O povo de Deus saiu do Egito! De dia, uma nuvem mostrava o caminho; de noite, uma coluna de fogo iluminava tudo.'],
    ['palacio', 'farao&', 'Mas o faraó se arrependeu: "Quem vai trabalhar para nós agora?" E mandou seu exército com carros de guerra atrás deles.', [[0, 'Tragam eles de volta!']]],
    ['praia', 'homem~ mulher~ menino!', 'O povo chegou à beira do Mar Vermelho. Na frente, só água. Atrás, o exército chegando!', [[2, 'Estamos presos!']]],
    ['praia', 'profeta>', 'Moisés disse: "Não tenham medo! Fiquem firmes e vejam o que Deus vai fazer. O Senhor vai lutar por vocês!"'],
    ['praia', 'profeta^', 'Moisés levantou o cajado sobre o mar. Deus mandou um vento forte a noite inteira, e as águas se abriram como duas paredes!', [[0, 'Vejam o poder de Deus!']], 'i'],
    ['praia', 'homem* mulher* menina* ovelha', 'O povo atravessou pelo meio do mar, pisando em chão seco. Peixinhos nadavam nas paredes de água ao lado!'],
    ['praia', 'profeta', 'Quando todos chegaram do outro lado, as águas voltaram ao lugar. O exército do faraó não conseguiu passar.'],
    ['praia', 'profeta^ miria mulher^', 'Miriã pegou um tamborim, e todos cantaram e dançaram: "Cantem ao Senhor, pois Ele é maravilhoso!"', [[1, 'Cantem ao Senhor!']]],
  ], ['Como o povo se sentiu na beira do mar?', 'Que problema difícil você pode entregar para Deus?']);
  add('mana', 'Deus cuida de nós um dia de cada vez.', 'O pão nosso de cada dia dá-nos hoje.', 'Mateus 6:11', [
    ['deserto', 'homem mulher menino', 'Depois de atravessar o mar, o povo caminhou pelo deserto. Era muito quente e não havia plantações.'],
    ['deserto', 'homem~ mulher~', 'Logo a comida acabou, e o povo começou a reclamar: "No Egito tínhamos comida! Aqui vamos morrer de fome!"', [[0, 'Não tem comida aqui!']]],
    ['deserto', 'profeta#', 'Moisés orou, e Deus respondeu: "Vou fazer chover pão do céu para vocês!"', [], 'i'],
    ['deserto', 'menina! menino!', 'Na manhã seguinte, o chão estava coberto de flocos brancos, pequenininhos, com gosto de bolacha de mel!', [[0, 'O que é isso?']]],
    ['deserto', 'menina* menino* mulher*', 'Eles chamaram de maná. Cada família recolhia o suficiente para o dia. Ninguém ficava com fome!', [[0, 'Que gostoso!']]],
    ['deserto', 'homem~', 'Alguns tentaram guardar maná para o dia seguinte, mas estragou! Deus queria ensinar a confiar nele todos os dias.'],
    ['deserto', 'homem mulher menino', 'Na sexta-feira, Deus mandava em dobro, para o povo descansar no sábado. E durante quarenta anos, o maná nunca faltou.'],
  ], ['Por que o maná estragava quando guardavam?', 'Pelo que você quer agradecer a Deus hoje?']);
  add('mandamentos', 'As regras de Deus são presentes de amor para vivermos bem.', 'Ame o Senhor seu Deus de todo o coração e ame o próximo como a si mesmo.', 'Mateus 22:37–39', [
    ['monte', 'homem mulher menina', 'Três meses depois de sair do Egito, o povo acampou ao pé do monte Sinai.'],
    ['monte', 'homem! mulher!', 'De repente, o monte começou a tremer! Havia trovões, relâmpagos, uma nuvem bem grossa e um som forte de trombeta.'],
    ['monte', 'profeta#', 'Moisés subiu sozinho e ficou com Deus no alto do monte por quarenta dias e quarenta noites.', [], 'i'],
    ['monte', 'profeta', 'Deus escreveu suas leis em duas tábuas de pedra. Eram os Dez Mandamentos, para o povo saber como viver bem.'],
    ['monte', 'profeta>', 'Os primeiros falam de amar a Deus: só adorar a Ele, respeitar o seu nome e separar um dia para descansar.', [[0, 'Amem a Deus acima de tudo!']]],
    ['campo', 'profeta> menino menina', 'Os outros falam de amar as pessoas: honrar pai e mãe, não matar, não roubar, não mentir e não ter inveja.', [[1, 'Honrar pai e mãe!']]],
    ['campo', 'homem* mulher* menino*', 'O povo prometeu: "Tudo o que o Senhor falou, nós vamos fazer!" As regras de Deus eram um presente de amor.'],
  ], ['Qual mandamento você acha mais difícil?', 'Como você pode honrar seu pai e sua mãe hoje?']);
  add('jerico', 'Quando obedecemos a Deus, até as muralhas caem.', 'Pela fé caíram as muralhas de Jericó.', 'Hebreus 11:30', [
    ['deserto', 'jovem homem mulher', 'Depois de quarenta anos no deserto, o povo de Deus finalmente chegou perto da Terra Prometida. Agora quem liderava era Josué.'],
    ['muralha', 'soldado homem', 'Mas no caminho havia Jericó, uma cidade com muralhas altíssimas e portões trancados. Parecia impossível entrar!', [[1, 'Como vamos passar por isso?']]],
    ['muralha', 'jovem#', 'Josué orou, e Deus deu um plano muito diferente: "Marchem em volta da cidade uma vez por dia, durante seis dias, sem falar nada."'],
    ['muralha', 'soldado soldado homem', 'Lá foram eles: soldados na frente, sacerdotes com trombetas e a arca de Deus, e o povo atrás. Uma volta, em silêncio.', [], 'i'],
    ['muralha', 'soldado', 'Os soldados de Jericó olhavam lá de cima e não entendiam nada. "O que esse povo está fazendo?"', [[0, 'Que coisa estranha!']]],
    ['muralha', 'jovem> soldado soldado', 'No sétimo dia, eles deram sete voltas. Então Josué disse: "Agora gritem, porque o Senhor entregou a cidade!"', [[0, 'Gritem!']]],
    ['muralha', 'soldado^ homem^ soldado^', 'As trombetas tocaram, e todo o povo gritou bem alto! E as muralhas... caíram!', [[1, 'Aaaaah!']]],
    ['deserto', 'jovem* homem* mulher*', 'O povo entrou na cidade. Eles aprenderam que obedecer a Deus, mesmo quando o plano parece estranho, é o melhor caminho.'],
  ], ['Por que o plano de Deus parecia estranho?', 'Você obedece mesmo quando não entende o porquê?']);
  add('gideao', 'Com Deus, poucos podem vencer muitos.', 'Vá com a força que você tem; não sou eu quem está enviando você?', 'Juízes 6:14', [
    ['campo', 'homem~ mulher~', 'Os midianitas atacavam Israel todo ano e roubavam as plantações. O povo vivia com medo e escondido nas cavernas.'],
    ['campo', 'jovem~', 'Gideão estava escondido, batendo trigo bem quietinho para ninguém ver.'],
    ['campo', 'anjo jovem!', 'De repente, um anjo apareceu: "O Senhor está com você, guerreiro valente!"', [[1, 'Eu? Guerreiro? Sou o menor da minha família!']]],
    ['campo', 'jovem> homem homem', 'Mesmo com medo, Gideão obedeceu e chamou um exército: trinta e dois mil homens!'],
    ['rio', 'jovem homem homem', 'Mas Deus disse: "São gente demais. Senão vão achar que venceram sozinhos." No fim, ficaram só trezentos!', [[0, 'Só trezentos, Senhor?']]],
    ['noite', 'jovem^ homem^ soldado', 'À noite, cada um levou uma trombeta e um jarro com uma tocha escondida dentro. Eles cercaram o acampamento inimigo.', [], 'i'],
    ['noite', 'jovem* homem*', 'Ao sinal, quebraram os jarros, levantaram as tochas, tocaram as trombetas e gritaram: "Pelo Senhor e por Gideão!"', [[0, 'Pelo Senhor!']]],
    ['campo', 'jovem* homem* mulher*', 'Os inimigos levaram um susto e fugiram todos! Deus deu a vitória com apenas trezentos homens.'],
  ], ['Por que Deus quis só trezentos homens?', 'Você já se sentiu pequeno demais para fazer algo?']);
  add('sansao', 'A nossa força verdadeira vem de Deus.', 'Lembra-te de mim, Senhor, e fortalece-me só mais uma vez.', 'Juízes 16:28', [
    ['casa', 'homem mulher*', 'Um anjo avisou a um casal: "Vocês terão um filho especial. Ele nunca deve cortar o cabelo, porque será separado para Deus."'],
    ['campo', 'jovem*', 'O menino se chamou Sansão e cresceu muito, muito forte! O Espírito de Deus estava sobre ele.'],
    ['campo', 'jovem* leao', 'Um dia, um leão rugiu e pulou na direção dele. Com a força que Deus deu, Sansão venceu o leão com as próprias mãos!', [[0, 'A força vem de Deus!']]],
    ['casa', 'jovem_ moca', 'Mas Sansão foi descuidado. Ele gostava de Dalila, que queria descobrir o segredo da força dele para contar aos inimigos.', [[1, 'Qual é o seu segredo?']]],
    ['casa', 'jovem moca', 'Depois de muita insistência, Sansão contou. Enquanto ele dormia, cortaram o seu cabelo. E a força foi embora.'],
    ['prisao', 'jovem~ soldado', 'Os filisteus prenderam Sansão. Mas, na prisão, o cabelo dele começou a crescer de novo...'],
    ['templo', 'jovem#', 'Numa festa no templo do falso deus deles, Sansão orou: "Senhor, lembra de mim e me dá força só mais uma vez!"', [], 'i'],
    ['templo', 'jovem^', 'Ele empurrou as duas colunas com toda a força, e o templo inteiro desabou! Deus ouviu a oração de Sansão.'],
  ], ['De onde vinha a força de Sansão?', 'Por que é importante guardar os segredos certos?']);
  add('rute', 'Ser fiel e bondoso abre caminho para as bênçãos de Deus.', 'Aonde você for, eu irei. O seu povo será o meu povo, e o seu Deus será o meu Deus.', 'Rute 1:16', [
    ['campo', 'mulher moca moca', 'Noemi morava em Moabe com o marido e os dois filhos, que se casaram com duas moças de lá: Rute e Orfa.'],
    ['casa', 'mulher~ moca~ moca~', 'Mas o marido e os filhos de Noemi morreram. As três ficaram sozinhas e muito tristes.'],
    ['deserto', 'mulher~ moca moca', 'Noemi decidiu voltar para Belém e disse: "Voltem para a casa das suas mães, minhas filhas."', [[0, 'Vão, eu fico bem...']]],
    ['deserto', 'moca# mulher', 'Orfa voltou, mas Rute abraçou a sogra: "Aonde você for, eu irei. O seu Deus será o meu Deus!"', [[0, 'Não vou te deixar!']]],
    ['trigal', 'moca', 'Em Belém, era tempo de colheita. Rute foi aos campos pegar as espigas que caíam no chão, para ter o que comer.', [], 'i'],
    ['trigal', 'moca homem*', 'O dono do campo, Boaz, viu como ela trabalhava e cuidava da sogra. Ele disse aos trabalhadores: "Deixem cair mais espigas para ela!"', [[1, 'Deixem cair espigas para ela!']]],
    ['casa', 'mulher* moca*', 'Rute voltou para casa com muito trigo. Noemi sorriu: "Deus não se esqueceu de nós!"'],
    ['campo', 'homem* moca* mulher*', 'Boaz e Rute se casaram e tiveram um filho, Obede. Ele foi avô do rei Davi! E dessa família, muitos anos depois, nasceu Jesus.'],
  ], ['Como Rute mostrou amor pela sogra?', 'Como você pode ser bondoso com alguém da sua família?']);
  add('samuel', 'Deus fala com crianças também. É só estar pronto para ouvir.', 'Fala, Senhor, pois o teu servo está ouvindo.', '1 Samuel 3:10', [
    ['templo', 'mulher#', 'Ana queria muito ter um filho. Ela orou no templo com todo o coração e prometeu: "Se me deres um filho, ele vai servir a ti."'],
    ['casa', 'mulher* menino', 'Deus ouviu! Nasceu Samuel. Quando ele cresceu um pouquinho, Ana o levou para morar no templo e ajudar o sacerdote Eli.'],
    ['templo', 'menino anciao', 'Samuel ajudava em tudo: acendia as lâmpadas, abria as portas e aprendia sobre Deus.', [], 'i'],
    ['templo', 'menino!', 'Uma noite, Samuel estava deitado quando ouviu: "Samuel!" Ele correu até Eli.', [[0, 'Aqui estou! O senhor me chamou?']]],
    ['templo', 'anciao menino', 'Eli disse: "Eu não chamei. Volte a dormir." Isso aconteceu de novo... e de novo!'],
    ['templo', 'anciao> menino', 'Na terceira vez, Eli entendeu: "É Deus quem está chamando você! Responda: Fala, Senhor, que o teu servo escuta."'],
    ['templo', 'menino#', 'Deus chamou de novo: "Samuel! Samuel!" E o menino respondeu bem baixinho e com o coração aberto.', [[0, 'Fala, Senhor, eu escuto!']]],
    ['templo', 'menino*', 'Samuel cresceu ouvindo a voz de Deus e se tornou um grande profeta, que ajudou todo o povo de Israel.'],
  ], ['Como Samuel respondeu a Deus?', 'Como você pode ouvir a Deus hoje?']);
  add('salomao', 'Sabedoria vale mais do que todo o ouro do mundo.', 'Se algum de vocês tem falta de sabedoria, peça a Deus, e Ele dará.', 'Tiago 1:5', [
    ['palacio', 'rei', 'Quando o rei Davi ficou velhinho, seu filho Salomão se tornou rei de Israel, ainda bem jovem.'],
    ['palacio', 'rei~', 'Salomão sentia que governar um povo tão grande era uma tarefa enorme demais para ele.'],
    ['noite', 'rei#', 'Uma noite, Deus apareceu num sonho e disse: "Peça o que você quiser, e eu darei."', [], 'i'],
    ['noite', 'rei#', 'Salomão podia pedir riqueza, fama ou vida longa. Mas pediu: "Dá-me sabedoria para governar bem o teu povo."', [[0, 'Dá-me sabedoria, Senhor.']]],
    ['noite', 'rei*', 'Deus gostou tanto do pedido que deu sabedoria... e também riqueza e honra!'],
    ['palacio', 'rei mulher~ mulher&', 'Um dia, duas mulheres chegaram brigando por causa de um bebê. Cada uma dizia: "O bebê é meu!"', [[2, 'É meu!'], [1, 'Não, é meu!']]],
    ['palacio', 'rei> mulher~ mulher&', 'Salomão pensou com sabedoria e encontrou um jeito de descobrir quem amava de verdade o bebê. A mãe verdadeira preferia perder a briga a ver o filho sofrer.'],
    ['palacio', 'rei* mulher*', 'O rei entregou o bebê à mãe verdadeira. Todos ficaram admirados: Deus tinha dado sabedoria a Salomão!'],
  ], ['O que você pediria a Deus?', 'Por que a sabedoria é tão importante?']);
  add('elias', 'Só existe um Deus verdadeiro, e Ele ouve a oração.', 'O Senhor é Deus! O Senhor é Deus!', '1 Reis 18:39', [
    ['palacio', 'rei& profeta', 'O rei Acabe e o povo de Israel tinham esquecido de Deus e adoravam um ídolo chamado Baal. Por isso, ficou três anos sem chover.'],
    ['monte', 'profeta> homem homem', 'O profeta Elias propôs um desafio no monte Carmelo: "Vamos ver quem é o Deus verdadeiro! O que responder com fogo é Deus."'],
    ['monte', 'homem^ homem^', 'Os 450 profetas de Baal fizeram um altar e gritaram de manhã até de tarde: "Baal, responde!" Mas nada aconteceu.', [[0, 'Responde, Baal!']]],
    ['monte', 'profeta>', 'Elias até brincou: "Gritem mais alto! Vai ver que o deus de vocês está dormindo!"', [[0, 'Gritem mais alto!']]],
    ['monte', 'profeta homem', 'Então Elias arrumou o altar de Deus com doze pedras e mandou jogar água em tudo. Três vezes! Ficou tudo encharcado.'],
    ['monte', 'profeta#', 'Elias orou com calma: "Senhor, mostra hoje que só Tu és Deus, para que o povo volte para ti!"', [], 'i'],
    ['fogo', 'profeta^ homem! mulher!', 'Na mesma hora, caiu fogo do céu e queimou tudo: o sacrifício, as pedras e até a água!', [[1, 'O Senhor é Deus!']]],
    ['campo', 'profeta^ homem* mulher*', 'O povo se ajoelhou e voltou para Deus. Logo depois, o céu escureceu e veio uma chuva enorme!'],
  ], ['Por que Elias mandou molhar o altar?', 'Deus ouve as suas orações também?']);
  add('naama', 'Obedecer a Deus, mesmo nas coisas simples, traz cura.', 'Vá e mergulhe sete vezes no rio Jordão, e você ficará curado.', '2 Reis 5:10', [
    ['palacio', 'soldado', 'Naamã era o comandante do exército da Síria: forte, corajoso e muito importante.'],
    ['palacio', 'soldado~', 'Mas ele tinha uma doença de pele chamada lepra, e nenhum médico conseguia curar.'],
    ['casa', 'menina> mulher', 'Na casa dele trabalhava uma menina israelita. Ela disse: "Se o meu senhor fosse ver o profeta de Deus em Israel, ficaria curado!"', [[0, 'O profeta de Deus pode curar!']]],
    ['cidade', 'soldado burro', 'Naamã viajou com cavalos, presentes e muito ouro até a casa do profeta Eliseu.'],
    ['cidade', 'profeta homem>', 'Eliseu nem saiu para falar com ele. Mandou um recado: "Vá mergulhar sete vezes no rio Jordão."', [[1, 'Sete vezes no Jordão!']]],
    ['rio', 'soldado&', 'Naamã ficou bravo: "Só isso? Eu esperava algo grandioso! Os rios da minha terra são melhores!"', [[0, 'Só isso?']]],
    ['rio', 'soldado homem>', 'Mas os servos disseram: "Se ele mandasse algo difícil, o senhor faria. Por que não fazer algo tão simples?"'],
    ['rio', 'soldado*', 'Naamã mergulhou: uma, duas, três... sete vezes! E a pele dele ficou limpinha, como a de uma criança!', [[0, 'Agora sei que só há um Deus!']], 'i'],
  ], ['Por que Naamã não queria obedecer no começo?', 'Como a menina ajudou alguém mesmo longe de casa?']);
  add('jonas', 'Não dá para fugir de Deus, mas sempre dá para voltar para Ele.', 'Na minha angústia clamei ao Senhor, e Ele me respondeu.', 'Jonas 2:2', [
    ['cidade', 'profeta', 'Deus falou com o profeta Jonas: "Vá à grande cidade de Nínive e avise que eles precisam parar de fazer o mal."'],
    ['praia', 'profeta~', 'Mas Jonas não quis ir! Ele foi até o porto e entrou num navio que ia para o lado contrário.', [[0, 'Não vou para Nínive!']]],
    ['tempestade', '', 'No meio do mar, veio uma tempestade terrível! As ondas jogavam o navio de um lado para o outro.'],
    ['tempestade', 'profeta~ homem!', 'Os marinheiros estavam desesperados. Jonas confessou: "É por minha causa. Joguem-me no mar, e a tempestade vai parar."', [[0, 'É por minha causa...']]],
    ['mar', 'peixe', 'Eles jogaram Jonas no mar, e tudo ficou calmo. Então Deus mandou um peixe enorme que engoliu Jonas!', [], 'i'],
    ['mar', 'profeta#', 'Durante três dias e três noites, lá dentro do peixe, Jonas orou e pediu perdão a Deus.', [[0, 'Senhor, me perdoa!']]],
    ['praia', 'profeta*', 'Deus mandou o peixe colocar Jonas na praia. E deu uma segunda chance: "Agora vá a Nínive!" E dessa vez Jonas foi.'],
    ['cidade', 'profeta> homem! mulher!', 'Jonas avisou a cidade. O povo se arrependeu, do rei até as crianças, e Deus teve compaixão de Nínive.', [[0, 'Voltem para Deus!']]],
  ], ['Por que Jonas fugiu?', 'Deus dá uma segunda chance para nós também?']);
  add('fornalha', 'Vale a pena ser fiel a Deus, aconteça o que acontecer.', 'O nosso Deus pode nos livrar.', 'Daniel 3:17', [
    ['palacio', 'jovem jovem jovem', 'Três amigos, Sadraque, Mesaque e Abede-Nego, foram levados para a Babilônia. Lá trabalhavam para o rei, mas continuavam amando a Deus.'],
    ['palacio', 'rei&', 'O rei Nabucodonosor mandou fazer uma estátua de ouro gigante e deu uma ordem: "Quando a música tocar, todos se curvem diante dela!"', [[0, 'Todos se curvem!']]],
    ['palacio', 'homem homem jovem jovem jovem', 'A música tocou, e todo mundo se curvou. Menos três rapazes, que ficaram de pé.', [[2, 'Só adoramos ao Senhor!']]],
    ['palacio', 'rei& jovem jovem jovem', 'O rei ficou furioso: "Se não se curvarem, vão para a fornalha de fogo!" Eles responderam: "O nosso Deus pode nos livrar. E, mesmo que não livre, não vamos adorar a estátua."'],
    ['fogo', 'soldado', 'A fornalha foi aquecida sete vezes mais que o normal! E os três amigos foram jogados lá dentro, amarrados.'],
    ['fogo', 'jovem* anjo jovem* jovem*', 'O rei olhou e levou um susto: "Eu vejo quatro homens andando soltos no fogo! E o quarto parece um ser divino!"', [], 'i'],
    ['palacio', 'rei! jovem* jovem* jovem*', 'Os amigos saíram sem nenhuma queimadura, nem cheiro de fumaça! O rei disse: "Não existe outro Deus que salve assim!"', [[0, 'Que Deus maravilhoso!']]],
  ], ['Por que os três amigos não se curvaram?', 'Como você pode ser fiel a Deus na escola?']);
  add('daniel', 'Continue orando: Deus cuida de quem confia nele.', 'O meu Deus enviou o seu anjo e fechou a boca dos leões.', 'Daniel 6:22', [
    ['palacio', 'rei profeta', 'Daniel trabalhava para o rei Dario e era tão honesto e sábio que o rei queria colocá-lo como chefe de todo o reino.'],
    ['palacio', 'homem& homem&', 'Outros chefes ficaram com inveja e procuraram algum erro em Daniel. Mas não acharam nada!', [[0, 'Ele não erra nunca!']]],
    ['palacio', 'rei homem&', 'Então convenceram o rei a fazer uma lei: durante trinta dias, ninguém podia orar a nenhum deus, só ao rei. Quem desobedecesse iria para a cova dos leões.'],
    ['casa', 'profeta#', 'Daniel ficou sabendo da lei. Mesmo assim, foi para casa, abriu a janela e orou a Deus três vezes por dia, como sempre fazia.'],
    ['palacio', 'rei~ homem&', 'Os invejosos correram contar ao rei. Dario ficou muito triste, porque gostava de Daniel, mas a lei não podia ser mudada.', [[1, 'Pegamos o Daniel!']]],
    ['cova', 'leao profeta# leao<', 'Daniel foi jogado na cova dos leões. Mas Deus mandou um anjo, e os leões ficaram mansinhos como gatinhos!', [], 'i'],
    ['palacio', 'rei~', 'O rei não conseguiu dormir a noite toda, preocupado.'],
    ['cova', 'rei* profeta*', 'Bem cedinho, o rei correu até a cova: "Daniel! O seu Deus te salvou?" E Daniel respondeu: "Sim! Ele fechou a boca dos leões!"', [[1, 'Meu Deus me protegeu!']]],
  ], ['Por que Daniel continuou orando?', 'Quando você costuma orar?']);
  add('ester', 'Deus coloca você no lugar certo para fazer o bem.', 'Quem sabe se não foi para um momento como este que você chegou a ser rainha?', 'Ester 4:14', [
    ['casa', 'moca anciao', 'Ester era uma moça judia que não tinha pai nem mãe. Ela foi criada com muito amor pelo primo, Mardoqueu.'],
    ['palacio', 'rainha* rei', 'O rei da Pérsia procurava uma nova rainha. Quando conheceu Ester, ficou encantado e a escolheu!', [[1, 'Você será a rainha!']]],
    ['palacio', 'homem& rei', 'Mas no palácio havia um homem orgulhoso e mau chamado Hamã. Ele odiava o povo judeu.'],
    ['palacio', 'homem& rei', 'Hamã enganou o rei e conseguiu uma lei para destruir todos os judeus do reino!'],
    ['casa', 'anciao~ rainha', 'Mardoqueu mandou um recado: "Ester, você precisa falar com o rei! Quem sabe Deus te colocou aí para um momento como este?"'],
    ['palacio', 'rainha#', 'Mas entrar sem ser chamada podia custar a vida! Ester jejuou e orou três dias, e decidiu: "Eu vou. Se eu morrer, morri."', [[0, 'Eu vou falar com o rei.']], 'i'],
    ['palacio', 'rei> rainha', 'Quando o rei viu Ester, estendeu o cetro de ouro: "O que você deseja, rainha? Eu darei!"', [[0, 'O que você quiser, rainha!']]],
    ['palacio', 'rei* rainha* anciao*', 'Ester contou tudo. O plano de Hamã foi desfeito, e o povo de Deus foi salvo! Até hoje eles comemoram com uma festa.'],
  ], ['Por que Ester teve tanta coragem?', 'Onde Deus colocou você para fazer o bem?']);
  add('neemias', 'Juntos e com Deus, conseguimos reconstruir o que estava quebrado.', 'O Deus dos céus nos dará sucesso.', 'Neemias 2:20', [
    ['palacio', 'jovem rei', 'Neemias servia o vinho do rei da Pérsia. Era um trabalho de muita confiança.'],
    ['palacio', 'jovem~ homem>', 'Um dia ele recebeu uma notícia triste: os muros de Jerusalém estavam derrubados e os portões, queimados.', [[0, 'Que tristeza...']]],
    ['palacio', 'jovem#', 'Neemias chorou e orou a Deus por vários dias, pedindo ajuda.'],
    ['palacio', 'jovem# rei>', 'O rei percebeu sua tristeza. Neemias orou baixinho e pediu: "Deixa eu ir reconstruir a cidade!" E o rei deixou, e ainda deu madeira!', [[1, 'Pode ir, Neemias.']]],
    ['muralha', 'jovem> homem mulher menino', 'Em Jerusalém, Neemias reuniu o povo: "Vamos reconstruir!" Cada família ficou com um pedaço do muro.', [], 'i'],
    ['muralha', 'homem& homem&', 'Alguns inimigos riram e ameaçaram atacar: "Esse muro vai cair se uma raposa subir nele!"', [[0, 'Que muro fraquinho!']]],
    ['muralha', 'jovem^ homem soldado', 'Neemias não desistiu: metade do povo construía, e a outra metade vigiava. E todos oravam.'],
    ['muralha', 'jovem* homem* mulher* menina*', 'Em apenas 52 dias, o muro ficou pronto! Até os inimigos perceberam que Deus tinha ajudado.', [[0, 'Glória a Deus!']]],
  ], ['O que o povo fez quando os inimigos zombaram?', 'O que vocês podem construir juntos em família?']);

  /* ================= NOVO TESTAMENTO ================= */
  add('magos', 'Quem procura Jesus de verdade, encontra.', 'Viram o menino com Maria, sua mãe, e o adoraram.', 'Mateus 2:11', [
    ['noite', 'homem! rei! jovem!', 'Bem longe, no Oriente, uns sábios que estudavam as estrelas viram uma estrela diferente, muito brilhante.', [[0, 'Que estrela é essa?']], 'i'],
    ['casa', 'homem rei jovem>', 'Eles entenderam: "Nasceu um rei muito especial! Vamos levar presentes e adorá-lo!"', [[2, 'Vamos seguir a estrela!']]],
    ['deserto', 'homem rei jovem', 'Viajaram muitos e muitos dias, atravessando desertos e montanhas, sempre seguindo a estrela.'],
    ['palacio', 'herodes& homem jovem', 'Chegaram a Jerusalém e perguntaram ao rei Herodes onde estava o rei que tinha nascido. Herodes ficou com ciúme, mas fingiu que queria adorar também.', [[0, 'Avisem-me quando o acharem...']]],
    ['noite', 'homem* rei* jovem*', 'Os sábios saíram, e a estrela apareceu de novo na frente deles! Que alegria!'],
    ['casa', 'mulher_ homem# rei# jovem#', 'A estrela parou em cima da casa onde estava o menino Jesus com Maria. Eles se ajoelharam e o adoraram.'],
    ['casa', 'mulher* homem* rei*', 'Deram presentes: ouro, para um Rei; incenso, para Deus; e mirra, um perfume precioso.', [[1, 'Ele é o Rei dos reis!']]],
    ['deserto', 'homem rei jovem', 'Deus avisou num sonho para não voltarem a Herodes. Então eles voltaram para casa por outro caminho.'],
  ], ['Por que os magos viajaram tão longe?', 'Que presente você daria a Jesus?']);
  add('templo', 'Desde criança podemos aprender e amar as coisas de Deus.', 'Jesus crescia em sabedoria, em tamanho e em graça diante de Deus e das pessoas.', 'Lucas 2:52', [
    ['casa', 'homem mulher jesusmenino', 'Jesus cresceu em Nazaré, com Maria e José. Ele ajudava em casa e aprendia a profissão de carpinteiro.'],
    ['deserto', 'homem mulher jesusmenino', 'Quando tinha 12 anos, foi com a família e muitos amigos a Jerusalém, para a grande festa da Páscoa.'],
    ['templo', 'jesusmenino', 'Jesus amou estar no templo, a casa de Deus. Era tudo grande e bonito!'],
    ['deserto', 'homem~ mulher~', 'Quando a festa acabou, a família voltou. Depois de um dia de viagem, Maria e José perceberam: Jesus não estava no grupo!', [[1, 'Onde ele está?']]],
    ['cidade', 'homem~ mulher~', 'Eles voltaram correndo a Jerusalém e procuraram por toda parte, durante três dias!'],
    ['templo', 'anciao! jesusmenino anciao!', 'Finalmente encontraram Jesus no templo, sentado com os mestres, ouvindo e fazendo perguntas. Todos estavam admirados!', [], 'i'],
    ['templo', 'mulher jesusmenino homem', 'Maria disse: "Filho, estávamos aflitos procurando você!" E Jesus respondeu: "Eu precisava estar na casa do meu Pai."', [[1, 'Eu estava na casa do meu Pai.']]],
    ['casa', 'homem mulher jesusmenino', 'Jesus voltou com eles e obedecia em tudo. E crescia em sabedoria, em tamanho e no amor de Deus e das pessoas.'],
  ], ['O que Jesus fazia no templo?', 'Como você pode aprender mais sobre Deus?']);
  add('batismo', 'Jesus é o Filho amado de Deus.', 'Este é o meu Filho amado, em quem me alegro.', 'Mateus 3:17', [
    ['deserto', 'profeta', 'João Batista morava no deserto. Usava roupa de pelo de camelo e comia gafanhotos com mel silvestre!'],
    ['rio', 'profeta> homem mulher', 'No rio Jordão, ele dizia ao povo: "Mudem de vida e voltem para Deus! Alguém muito maior que eu está chegando!"', [[0, 'Preparem o caminho do Senhor!']]],
    ['rio', 'profeta homem*', 'Muita gente se arrependia, e João batizava cada um nas águas do rio.'],
    ['rio', 'jesus profeta!', 'Um dia, Jesus chegou e pediu para ser batizado. João disse: "Eu é que preciso ser batizado por você!"', [[1, 'Eu é que preciso de você!']]],
    ['rio', 'jesus profeta', 'Jesus respondeu: "Deixe assim, é o certo a fazer." E João o batizou no rio.'],
    ['rio', 'jesus# pomba profeta', 'Quando Jesus saiu da água, o céu se abriu, e o Espírito de Deus desceu sobre Ele como uma pomba.', [], 'i'],
    ['rio', 'jesus* profeta^', 'E uma voz falou do céu: "Este é o meu Filho amado, em quem me alegro!"'],
  ], ['O que Deus falou sobre Jesus?', 'Você sabe que Deus também te ama?']);
  add('pescadores', 'Seguir Jesus é a melhor aventura da vida.', 'Sigam-me, e eu farei de vocês pescadores de gente.', 'Mateus 4:19', [
    ['praia', 'jesus homem mulher menino', 'Jesus ensinava à beira do mar da Galileia, e tanta gente veio ouvir que quase o empurraram para dentro da água!'],
    ['praia', 'pescador~ pescador~', 'Ali perto, Pedro e seus amigos lavavam as redes. Tinham pescado a noite inteira e não pegaram nada.', [[0, 'Nenhum peixinho...']]],
    ['barco', 'jesus> pescador', 'Jesus subiu no barco de Pedro e ensinou o povo dali. Depois disse: "Vá para o fundo e jogue as redes."'],
    ['barco', 'pescador jesus', 'Pedro respondeu: "Mestre, trabalhamos a noite toda e não pegamos nada. Mas, porque tu dizes, vou jogar as redes."', [[0, 'Porque tu dizes, eu vou!']]],
    ['barco', 'pescador! pescador^ peixe', 'De repente, as redes ficaram tão cheias de peixes que começaram a rasgar! Tiveram que chamar outro barco.', [[1, 'Que pescaria!']], 'i'],
    ['barco', 'pescador# jesus', 'Pedro caiu de joelhos: "Senhor, eu não mereço estar perto de ti!"'],
    ['praia', 'jesus pescador# pescador# pescador#', 'Jesus sorriu: "Não tenha medo. De agora em diante, você vai pescar pessoas." E eles deixaram tudo e seguiram Jesus.'],
  ], ['Por que Pedro obedeceu mesmo cansado?', 'O que quer dizer pescar pessoas?']);
  add('cana', 'Jesus se importa até com os pequenos problemas.', 'Façam tudo o que Ele mandar.', 'João 2:5', [
    ['cidade', 'jovem* moca* homem mulher', 'Em Caná, havia uma grande festa de casamento! Jesus, sua mãe Maria e os discípulos foram convidados.'],
    ['casa', 'homem* mulher* menino*', 'Tinha música, dança e muita comida. Todos estavam felizes!'],
    ['casa', 'homem~', 'Mas, no meio da festa, um problema: o vinho acabou! Os noivos iam passar vergonha.'],
    ['casa', 'mulher> jesus', 'Maria foi até Jesus e contou. Depois disse aos servos: "Façam tudo o que Ele mandar."', [[0, 'Eles não têm mais vinho.']]],
    ['casa', 'jesus> homem homem', 'Ali havia seis potes grandes de pedra. Jesus disse: "Encham os potes de água." E eles encheram até a boca!', [], 'i'],
    ['casa', 'homem homem!', '"Agora levem um pouco para o chefe da festa." Quando ele provou, a água tinha virado vinho!'],
    ['casa', 'homem! jovem* moca*', 'O chefe da festa disse ao noivo: "Você guardou o melhor vinho para o final!" Foi o primeiro milagre de Jesus.', [[0, 'Este é o melhor vinho!']]],
  ], ['O que Maria disse aos servos?', 'Você pode contar a Jesus até os pequenos problemas?']);
  add('tempestade', 'Com Jesus no barco, não precisamos ter medo.', 'Quem é este, que até o vento e o mar lhe obedecem?', 'Marcos 4:41', [
    ['praia', 'jesus> homem mulher', 'Jesus passou o dia inteiro ensinando a multidão perto do mar. Quando chegou a noite, disse: "Vamos para o outro lado do lago."'],
    ['barco', 'jesus_ pescador pescador', 'Eles entraram no barco. Jesus estava tão cansado que deitou num travesseiro e dormiu.'],
    ['tempestade', '', 'De repente, veio uma tempestade terrível! O vento uivava, e as ondas entravam no barco.'],
    ['tempestade', 'pescador~ pescador!', 'Os discípulos ficaram apavorados. Eles eram pescadores, mas nunca tinham visto uma tempestade assim!', [[0, 'Vamos afundar!']]],
    ['tempestade', 'pescador~ jesus_', 'Correram e acordaram Jesus: "Mestre, não se importa que vamos morrer?"', [[0, 'Mestre, acorda!']]],
    ['tempestade', 'pescador! jesus^ pescador!', 'Jesus se levantou, olhou para o vento e para o mar e disse: "Silêncio! Acalme-se!"', [[1, 'Acalme-se!']], 'i'],
    ['barco', 'pescador! jesus pescador!', 'Na mesma hora, o vento parou e o mar ficou liso como um espelho.'],
    ['barco', 'jesus pescador~ pescador!', 'Jesus perguntou: "Por que tiveram tanto medo? Ainda não confiam em mim?" E eles diziam: "Até o vento e o mar obedecem a Ele!"'],
  ], ['Por que Jesus conseguia dormir na tempestade?', 'O que você faz quando sente medo?']);
  add('paes', 'O pouco que entregamos a Jesus vira muito.', 'Aqui está um menino com cinco pães e dois peixinhos.', 'João 6:9', [
    ['campo', 'jesus homem mulher menina homem', 'Uma multidão enorme seguiu Jesus até um lugar afastado. Ele ensinava e curava os doentes o dia inteiro.'],
    ['campo', 'pescador> jesus', 'Ficou tarde, e todos estavam com fome. Os discípulos disseram: "Manda o povo embora para comprar comida!"'],
    ['campo', 'jesus> pescador!', 'Jesus respondeu: "Deem vocês mesmos de comer a eles." Felipe calculou: "Nem com muito dinheiro daria para todos!"', [[1, 'É muita gente!']]],
    ['campo', 'pescador> menino*', 'Então André achou um menino com um lanche: cinco pães e dois peixinhos. O menino ofereceu tudo para Jesus!', [[1, 'Pode ficar com o meu lanche!']], 'i'],
    ['campo', 'jesus# menino', 'Jesus mandou todos se sentarem na grama. Pegou os pães e os peixes, olhou para o céu e agradeceu a Deus.'],
    ['campo', 'pescador homem* mulher*', 'Os discípulos começaram a distribuir... e a comida não acabava! Pão para todo lado, peixe para todo lado!'],
    ['campo', 'homem* menina* mulher* menino*', 'Mais de cinco mil pessoas comeram até ficar satisfeitas! E ainda sobraram doze cestos cheios.', [[3, 'Sobrou um montão!']]],
  ], ['O que o menino fez com o lanche?', 'O que você pode oferecer para Jesus usar?']);
  add('aguas', 'Quando olhamos para Jesus, não afundamos.', 'Coragem! Sou eu. Não tenham medo!', 'Mateus 14:27', [
    ['monte', 'jesus#', 'Depois de alimentar a multidão, Jesus mandou os discípulos irem de barco na frente. Ele subiu sozinho a um monte para orar.'],
    ['noite', 'pescador~ pescador~', 'No meio da noite, o vento soprava contra o barco, e as ondas eram fortes. Os discípulos remavam com dificuldade.'],
    ['noite', 'pescador! pescador!', 'De madrugada, eles viram alguém andando sobre as águas! Gritaram de medo: "É um fantasma!"', [[0, 'Um fantasma!']]],
    ['mar', 'jesus>', 'Mas era Jesus! Ele disse: "Coragem! Sou eu. Não tenham medo!"', [], 'i'],
    ['mar', 'pescador* jesus', 'Pedro disse: "Senhor, se és tu, manda eu ir até aí." Jesus disse: "Venha!" E Pedro saiu do barco e andou sobre a água!', [[0, 'Estou andando na água!']]],
    ['mar', 'pescador~ jesus', 'Mas quando Pedro olhou para o vento forte, ficou com medo e começou a afundar.', [[0, 'Senhor, me salva!']]],
    ['mar', 'jesus pescador', 'Na hora, Jesus estendeu a mão e o segurou: "Por que você duvidou?"'],
    ['barco', 'jesus pescador# pescador#', 'Os dois subiram no barco, e o vento parou. Todos adoraram Jesus: "Verdadeiramente tu és o Filho de Deus!"'],
  ], ['Por que Pedro começou a afundar?', 'Como podemos manter os olhos em Jesus?']);
  add('samaritano', 'Amar o próximo é ajudar quem precisa, seja quem for.', 'Ame o seu próximo como a si mesmo.', 'Lucas 10:27', [
    ['cidade', 'jesus homem>', 'Um professor da lei perguntou a Jesus: "Quem é o meu próximo?" E Jesus respondeu contando uma história.', [[1, 'Quem é o meu próximo?']]],
    ['deserto', 'homem', 'Um homem viajava de Jerusalém para Jericó por uma estrada perigosa, cheia de pedras.'],
    ['deserto', 'homem~', 'De repente, ladrões o atacaram, levaram tudo e o deixaram machucado na beira da estrada.'],
    ['deserto', 'anciao homem~', 'Passou um sacerdote, viu o homem... e atravessou para o outro lado da estrada.'],
    ['deserto', 'jovem homem~', 'Depois passou outro religioso, olhou... e também foi embora sem ajudar.'],
    ['deserto', 'jovem> homem~ burro', 'Então passou um samaritano, de um povo que não se dava bem com os judeus. Ele sentiu compaixão, limpou e enfaixou as feridas.', [[0, 'Eu vou te ajudar.']], 'i'],
    ['cidade', 'jovem homem burro', 'Colocou o homem no seu burrinho, levou até uma hospedaria e pagou para cuidarem dele até ficar bom.'],
    ['campo', 'jesus> menino menina', 'Jesus perguntou: "Qual dos três foi o próximo do homem ferido?" "O que teve compaixão." "Então vá e faça o mesmo!"'],
  ], ['Quem foi o próximo do homem ferido?', 'Como você pode ajudar alguém esta semana?']);
  add('ovelha', 'Você é muito precioso para Deus.', 'Alegrem-se comigo, pois encontrei a minha ovelha perdida.', 'Lucas 15:6', [
    ['campo', 'pastor ovelha ovelha ovelha', 'Jesus contou: um pastor tinha cem ovelhas. Ele conhecia cada uma pelo nome e cuidava de todas.'],
    ['campo', 'pastor ovelha ovelha', 'Uma noite, ao contar as ovelhas, ele percebeu: faltava uma!', [[0, '...97, 98, 99. Falta uma!']]],
    ['campo', 'pastor', 'Ele deixou as noventa e nove em segurança e saiu procurando a ovelhinha perdida.'],
    ['monte', 'pastor>', 'Subiu montes, procurou atrás das pedras, chamou e chamou...', [[0, 'Ovelhinha, onde você está?']]],
    ['monte', 'pastor* ovelha', 'Até que ouviu um "mééé" bem fraquinho! Lá estava ela, presa entre os espinhos.', [], 'i'],
    ['monte', 'pastor*', 'Todo feliz, o pastor colocou a ovelhinha nos ombros e voltou para casa.'],
    ['campo', 'pastor^ homem* mulher*', 'Chamou os amigos: "Alegrem-se comigo!" Jesus disse: "Assim há festa no céu por cada pessoa que volta para Deus!"'],
  ], ['Como o pastor se sentiu ao achar a ovelha?', 'Você sabia que é precioso para Deus?']);
  add('prodigo', 'O amor do Pai sempre espera por nós.', 'Este meu filho estava perdido e foi achado!', 'Lucas 15:24', [
    ['casa', 'anciao jovem homem', 'Jesus contou: um pai tinha dois filhos. Moravam numa fazenda bonita, com tudo o que precisavam.'],
    ['casa', 'anciao~ jovem>', 'O filho mais novo pediu: "Pai, me dê agora a minha parte da herança!" O pai ficou triste, mas deu.', [[1, 'Quero minha parte agora!']]],
    ['cidade', 'jovem* moca homem', 'O filho foi para um país distante e gastou tudo em festas e coisas sem valor.'],
    ['campo', 'jovem~', 'Quando o dinheiro acabou, veio uma grande fome. Os "amigos" sumiram, e ele ficou sozinho.'],
    ['campo', 'jovem~ boi', 'Ele arrumou trabalho cuidando de porcos e tinha tanta fome que queria comer a comida deles.'],
    ['campo', 'jovem#', 'Então pensou: "Na casa do meu pai, até os empregados têm comida. Vou voltar e pedir perdão."', [[0, 'Vou voltar para casa.']]],
    ['campo', 'anciao^ jovem#', 'O pai, que esperava todos os dias, viu o filho de longe! Correu, abraçou e beijou.', [[0, 'Meu filho voltou!']], 'i'],
    ['casa', 'anciao* jovem* homem* mulher*', 'O pai mandou trazer roupa nova, anel e sandálias, e fez uma grande festa: "Meu filho estava perdido e foi achado!"'],
  ], ['Como o pai recebeu o filho?', 'Deus nos perdoa quando voltamos para Ele?']);
  add('criancas', 'Jesus ama as crianças e tem tempo para elas.', 'Deixem as crianças virem a mim.', 'Marcos 10:14', [
    ['campo', 'jesus homem mulher', 'Jesus estava ensinando e curando muita gente. Todo mundo queria estar perto dele.'],
    ['campo', 'mulher menino menina mulher', 'Algumas mães levaram seus filhos, pequenos e grandes, para Jesus abençoar.', [[1, 'Vamos ver Jesus!']]],
    ['campo', 'pescador& menino~ menina~', 'Mas os discípulos tentaram mandar as crianças embora: "O Mestre está ocupado com coisas importantes!"', [[0, 'O Mestre está ocupado!']]],
    ['campo', 'jesus^ menina* menino*', 'Jesus não gostou nada disso e disse: "Deixem as crianças virem a mim! Não as impeçam!"', [[0, 'Venham, crianças!']], 'i'],
    ['campo', 'jesus menino* menina*', '"O Reino de Deus é de quem é como elas: quem confia como uma criança."'],
    ['campo', 'menino* jesus* menina*', 'Jesus pegou as crianças no colo, colocou as mãos sobre elas e as abençoou com carinho.'],
  ], ['Como Jesus tratou as crianças?', 'Você sabia que Jesus sempre tem tempo para você?']);
  add('zaqueu', 'Ninguém é pequeno demais para Jesus, e qualquer um pode mudar.', 'O Filho do Homem veio buscar e salvar o que estava perdido.', 'Lucas 19:10', [
    ['cidade', 'jovem', 'Em Jericó morava Zaqueu, chefe dos cobradores de impostos. Ele era rico... mas cobrava mais do que devia e enganava as pessoas.'],
    ['cidade', 'homem& mulher&', 'Por isso, ninguém gostava dele. Quando passava, as pessoas cochichavam.', [[0, 'Lá vem o Zaqueu...']]],
    ['cidade', 'jovem~ homem mulher homem', 'Um dia, Jesus passou pela cidade. Zaqueu queria muito vê-lo, mas era baixinho e a multidão estava na frente.'],
    ['jardim', 'jovem!', 'Então ele teve uma ideia: correu na frente e subiu numa árvore, um sicômoro, para ver Jesus passar.', [], 'i'],
    ['jardim', 'jesus> jovem*', 'Jesus parou bem embaixo da árvore, olhou para cima e disse: "Zaqueu, desça depressa! Hoje vou ficar na sua casa."', [[0, 'Zaqueu, desça!']]],
    ['cidade', 'homem& mulher&', 'O povo reclamou: "Ele vai à casa de um pecador!"'],
    ['casa', 'jovem^ jesus*', 'Mas Zaqueu ficou tão feliz que mudou de vida: "Vou dar metade do que tenho aos pobres e devolver quatro vezes o que tirei!"', [[0, 'Vou devolver tudo!']]],
    ['casa', 'jesus* jovem*', 'Jesus disse: "Hoje a salvação entrou nesta casa! Eu vim buscar e salvar quem estava perdido."'],
  ], ['O que Zaqueu fez para ver Jesus?', 'O que mudou na vida de Zaqueu?']);
  add('entrada', 'Jesus é o Rei que vem com humildade e paz.', 'Hosana! Bendito é o que vem em nome do Senhor!', 'Mateus 21:9', [
    ['monte', 'jesus> pescador pescador', 'Chegando perto de Jerusalém, Jesus mandou dois discípulos: "Vão à vila e tragam um jumentinho que está amarrado lá."'],
    ['cidade', 'pescador burro', 'Eles encontraram tudo do jeitinho que Jesus disse!', [[0, 'O Mestre precisa dele.']]],
    ['deserto', 'jesus burro', 'Jesus entrou em Jerusalém montado no jumentinho, como o profeta tinha anunciado séculos antes.'],
    ['cidade', 'homem^ menina^ mulher^ menino^', 'Uma multidão estendia mantos e ramos de palmeira no caminho e gritava: "Hosana! Bendito o que vem em nome do Senhor!"', [[1, 'Hosana!']], 'i'],
    ['cidade', 'homem! mulher!', 'A cidade inteira se agitou: "Quem é este?" E o povo respondia: "É Jesus, o profeta de Nazaré!"'],
    ['templo', 'jesus>', 'Jesus foi ao templo e disse: "A casa do meu Pai é casa de oração."'],
    ['templo', 'jesus* menino* menina*', 'Ali, Ele curou cegos e doentes, e até as crianças cantavam: "Hosana ao Filho de Davi!"'],
  ], ['Por que Jesus escolheu um jumentinho?', 'Como você pode louvar a Jesus hoje?']);
  add('ceia', 'Jesus nos ensinou a amar servindo uns aos outros.', 'Façam isto em memória de mim.', 'Lucas 22:19', [
    ['cidade', 'pescador jovem', 'Era a festa da Páscoa. Jesus mandou Pedro e João prepararem a ceia numa sala no andar de cima de uma casa.'],
    ['casa', 'pescador_ jesus_ jovem_', 'À noite, Jesus se sentou à mesa com seus doze discípulos. Ele sabia que aquela era uma noite muito especial.'],
    ['casa', 'jesus# pescador!', 'Jesus se levantou, pegou uma bacia com água e uma toalha e começou a lavar os pés dos discípulos, como um servo.', [[1, 'Mestre, os meus pés?']]],
    ['casa', 'jesus> pescador jovem', '"Eu dei o exemplo. Assim como eu servi vocês, sirvam uns aos outros com amor."'],
    ['casa', 'jesus> pescador jovem', 'Depois, Jesus pegou o pão, agradeceu, partiu e deu a eles: "Isto é o meu corpo, dado por vocês."', [], 'i'],
    ['casa', 'jesus pescador jovem', 'Pegou também o cálice: "Este é o meu sangue, derramado por vocês. Façam isto para lembrar de mim."'],
    ['casa', 'jesus pescador# jovem#', 'Depois cantaram um hino juntos e saíram para o monte das Oliveiras.'],
  ], ['O que Jesus fez com os pés dos discípulos?', 'Como você pode servir alguém em casa?']);
  add('cruz', 'Jesus deu a vida por amor a você.', 'Deus amou o mundo de tal maneira que deu o seu Filho único.', 'João 3:16', [
    ['noite', 'jesus#', 'Depois da ceia, Jesus foi orar num jardim chamado Getsêmani. Ele sabia que ia sofrer, mas disse ao Pai: "Seja feita a tua vontade."'],
    ['noite', 'soldado jesus soldado', 'Soldados chegaram com tochas e prenderam Jesus, mesmo Ele nunca tendo feito nada de errado.'],
    ['palacio', 'rei jesus', 'Jesus foi levado aos líderes e ao governador Pilatos. Pilatos não achou culpa nenhuma nele, mas a multidão gritava contra Jesus.'],
    ['cidade', 'soldado jesus', 'Jesus carregou a cruz pelas ruas. Ele não reagiu, porque tinha vindo justamente para nos salvar.'],
    ['monte', 'mulher~ jovem~', 'Jesus foi pregado numa cruz. Mesmo sofrendo, Ele pediu: "Pai, perdoa essas pessoas." E deu a sua vida por amor a nós.', [], 'i'],
    ['monte', 'soldado!', 'Quando Jesus morreu, o céu escureceu e a terra tremeu. Um soldado disse: "Este era mesmo o Filho de Deus!"'],
    ['noite', 'mulher# jovem#', 'Os amigos de Jesus colocaram seu corpo num túmulo e rolaram uma pedra grande na entrada. Estavam muito tristes... mas a história não termina aqui.'],
  ], ['Como você se sente sabendo que Jesus te ama tanto?', 'Para quem você pode mostrar esse amor hoje?']);
  add('ressurreicao', 'Jesus está vivo e venceu a morte para sempre!', 'Ele não está aqui; ressuscitou, como tinha dito!', 'Mateus 28:6', [
    ['deserto', 'mulher~ mulher~', 'No domingo bem cedinho, ainda escuro, algumas mulheres foram ao túmulo levar perfumes para o corpo de Jesus.', [[0, 'Quem vai tirar a pedra para nós?']]],
    ['deserto', 'mulher! mulher!', 'Mas, quando chegaram, levaram um susto: a pedra enorme estava rolada para o lado!'],
    ['deserto', 'anjo mulher! mulher!', 'Um anjo brilhante estava sentado na pedra: "Não tenham medo! Jesus não está aqui. Ele ressuscitou, como tinha dito!"', [[0, 'Ele está vivo!']], 'i'],
    ['deserto', 'mulher* mulher*', 'As mulheres saíram correndo, com medo e muita alegria, para contar aos discípulos.'],
    ['jardim', 'jesus* mulher^', 'No caminho, Jesus mesmo apareceu para elas! Elas se ajoelharam e o abraçaram pelos pés.', [[0, 'Alegrem-se!']]],
    ['casa', 'pescador~ jovem~', 'Os discípulos estavam trancados numa sala, com medo e tristes.'],
    ['casa', 'jesus^ pescador* jovem*', 'De repente, Jesus apareceu no meio deles: "A paz esteja com vocês!" Ele mostrou as mãos. Era Ele mesmo! Jesus está vivo para sempre!', [[0, 'A paz esteja com vocês!']]],
  ], ['Como as mulheres se sentiram?', 'O que muda saber que Jesus está vivo?']);
  add('ascensao', 'Jesus voltou para o céu e vai voltar um dia.', 'Este mesmo Jesus voltará do mesmo modo como vocês o viram subir.', 'Atos 1:11', [
    ['praia', 'jesus pescador jovem', 'Depois de ressuscitar, Jesus ficou quarenta dias com os discípulos. Comeu com eles, ensinou e mostrou que estava vivo.'],
    ['monte', 'jesus> pescador jovem', 'Um dia, num monte perto de Jerusalém, Jesus disse: "Vocês vão receber o Espírito Santo e contar de mim para o mundo inteiro!"', [[0, 'Contem a todos!']]],
    ['ceu', 'jesus^', 'Enquanto falava, Jesus começou a subir ao céu, e uma nuvem o escondeu.', [], 'i'],
    ['monte', 'pescador! jovem!', 'Os discípulos ficaram olhando para o céu, de boca aberta.'],
    ['monte', 'anjo pescador! jovem!', 'Dois anjos vestidos de branco apareceram: "Por que estão olhando para o céu? Este mesmo Jesus vai voltar!"', [[0, 'Ele vai voltar!']]],
    ['cidade', 'pescador* jovem* mulher*', 'Os discípulos voltaram para Jerusalém cheios de alegria e ficaram orando juntos, esperando o Espírito Santo prometido.'],
  ], ['O que Jesus prometeu antes de subir ao céu?', 'O que você quer contar sobre Jesus para alguém?']);
  add('pentecostes', 'O Espírito Santo nos dá coragem para falar de Jesus.', 'Vocês receberão poder quando o Espírito Santo descer sobre vocês.', 'Atos 1:8', [
    ['cidade', 'homem mulher menino', 'Era a festa de Pentecostes, e Jerusalém estava cheia de gente de muitos países, falando muitas línguas.'],
    ['casa', 'pescador# jovem# mulher#', 'Os discípulos estavam reunidos numa casa, orando juntos, como Jesus tinha pedido.'],
    ['casa', 'pescador! jovem! mulher!', 'De repente, veio do céu um barulho como de um vento muito forte, que encheu a casa toda!'],
    ['casa', 'pescador* jovem* mulher*', 'Então apareceram línguas como de fogo, que pousaram sobre cada um. Eles ficaram cheios do Espírito Santo!', [], 'i'],
    ['cidade', 'pescador^ homem! mulher!', 'Eles saíram falando em outras línguas! E cada estrangeiro ouvia na sua própria língua as maravilhas de Deus.', [[0, 'Jesus está vivo!']]],
    ['cidade', 'pescador> homem! mulher!', 'Pedro, que antes tinha medo, levantou-se com coragem e pregou sobre Jesus para a multidão.', [[0, 'Arrependam-se e creiam em Jesus!']]],
    ['cidade', 'pescador* homem* mulher* menino*', 'Naquele dia, cerca de três mil pessoas creram e foram batizadas. A igreja tinha começado!'],
  ], ['O que o Espírito Santo deu aos discípulos?', 'Como você pode ter coragem para falar de Jesus?']);
  add('paulo', 'Ninguém está longe demais para o amor de Jesus.', 'Se alguém está em Cristo, é nova criação.', '2 Coríntios 5:17', [
    ['cidade', 'jovem& soldado', 'Saulo era um homem muito religioso, mas perseguia os cristãos e mandava prendê-los.'],
    ['deserto', 'jovem& soldado', 'Um dia, ele seguia pela estrada para Damasco, com cartas para prender mais seguidores de Jesus.'],
    ['deserto', 'jovem!', 'De repente, uma luz fortíssima brilhou do céu, e Saulo caiu no chão!', [], 'i'],
    ['deserto', 'jovem!', 'Uma voz disse: "Saulo, Saulo, por que você me persegue?" "Quem és tu, Senhor?" "Eu sou Jesus."', [[0, 'Quem és tu, Senhor?']]],
    ['deserto', 'jovem~ soldado', 'Quando se levantou, Saulo não enxergava nada! Os companheiros o levaram pela mão até Damasco.'],
    ['casa', 'jovem# homem>', 'Deus mandou um cristão chamado Ananias orar por ele. "Irmão Saulo, Jesus me mandou." E caíram escamas dos olhos de Saulo: ele voltou a enxergar!', [[1, 'Irmão Saulo, Jesus me mandou.']]],
    ['cidade', 'jovem^ homem mulher', 'Saulo foi batizado e passou a ser chamado Paulo. Agora ele contava a todos que Jesus é o Filho de Deus!', [[0, 'Jesus mudou a minha vida!']]],
  ], ['Como Jesus mudou a vida de Saulo?', 'Existe alguém que você acha que nunca vai mudar? Ore por essa pessoa!']);
  add('prisao', 'Louvar a Deus nos momentos difíceis abre portas.', 'Por volta da meia-noite, Paulo e Silas oravam e cantavam hinos a Deus.', 'Atos 16:25', [
    ['cidade', 'jovem homem', 'Paulo e seu amigo Silas viajavam contando sobre Jesus. Na cidade de Filipos, muita gente creu.'],
    ['cidade', 'soldado jovem~ homem~', 'Mas alguns homens ficaram bravos, e Paulo e Silas foram presos e apanharam, mesmo sem ter feito nada de errado.'],
    ['prisao', 'jovem~ homem~ soldado', 'O carcereiro os colocou na parte mais escura da prisão e prendeu os pés deles em correntes.'],
    ['prisao', 'jovem^ homem^', 'À meia-noite, em vez de reclamar, Paulo e Silas oravam e cantavam louvores a Deus! Os outros presos escutavam.', [[0, 'Aleluia!']], 'i'],
    ['prisao', 'soldado! jovem homem', 'De repente, um terremoto sacudiu a prisão! Todas as portas se abriram, e as correntes caíram!'],
    ['prisao', 'soldado~ jovem>', 'O carcereiro achou que todos tinham fugido e ficou desesperado. Mas Paulo gritou: "Calma! Estamos todos aqui!"', [[1, 'Estamos todos aqui!']]],
    ['casa', 'soldado* jovem* homem*', 'O carcereiro perguntou: "O que devo fazer para ser salvo?" "Creia no Senhor Jesus!" Naquela noite, ele e toda a família foram batizados.', [[0, 'O que devo fazer para ser salvo?']]],
  ], ['O que Paulo e Silas fizeram na prisão?', 'Você consegue louvar a Deus mesmo num dia difícil?']);
  add('naufragio', 'Mesmo na tempestade, Deus está no controle.', 'Tenham coragem, pois ninguém vai se perder.', 'Atos 27:22', [
    ['praia', 'jovem soldado', 'Paulo foi levado preso de navio para Roma, onde ia ser julgado pelo imperador. Com ele viajavam 276 pessoas.'],
    ['praia', 'jovem> homem', 'Paulo avisou: "Esta viagem vai ser perigosa!" Mas o capitão não quis ouvir.', [[0, 'Esperem o inverno passar!']]],
    ['tempestade', '', 'No meio do mar, veio uma tempestade tão forte que durou catorze dias! Ninguém via o sol nem as estrelas.'],
    ['barco', 'homem~ soldado~', 'Todos perderam a esperança e pararam até de comer.'],
    ['barco', 'jovem> soldado! homem!', 'Mas Paulo se levantou: "Coragem! Um anjo de Deus me disse que ninguém vai morrer. Eu confio em Deus!"', [[0, 'Deus vai nos salvar!']], 'i'],
    ['barco', 'jovem# homem soldado', 'Paulo pegou um pão, agradeceu a Deus na frente de todos e comeu. Todos se animaram e comeram também.'],
    ['praia', 'jovem* soldado* homem*', 'O navio bateu num banco de areia e quebrou. Mas todos chegaram à praia, nadando ou agarrados em pedaços de madeira. Ninguém se perdeu!'],
  ], ['O que Paulo disse no meio da tempestade?', 'Que tempestade você pode entregar para Deus?']);
  add('novoceu', 'O melhor ainda está por vir: Deus vai fazer tudo novo!', 'Eis que faço novas todas as coisas.', 'Apocalipse 21:5', [
    ['praia', 'anciao', 'O apóstolo João, já bem velhinho, estava numa ilha chamada Patmos, por causa de sua fé em Jesus.'],
    ['ceu', 'anciao!', 'Um dia, Jesus lhe mostrou uma visão maravilhosa do futuro, e João escreveu tudo para nós.'],
    ['ceu', 'jesus^', 'Ele viu um novo céu e uma nova terra! E a cidade de Deus, brilhando como ouro e pedras preciosas.', [[0, 'Eu faço novas todas as coisas!']], 'i'],
    ['jardim', 'menino* menina* mulher* homem*', 'Lá não vai ter choro, nem dor, nem tristeza, nem morte. Deus vai enxugar todas as lágrimas.'],
    ['jardim', 'leao ovelha menino*', 'Um rio de água limpinha vai correr ali, com a árvore da vida dando frutos o ano inteiro. E o leão vai brincar com a ovelha!'],
    ['ceu', 'jesus* menino* menina* leao ovelha', 'E Deus vai morar com o seu povo para sempre. A grande caminhada termina com uma festa que nunca acaba!'],
  ], ['O que você imagina que vai ter no céu?', 'Quem você quer encontrar lá?']);

  Object.assign(STORY_DATA, S);
})();
