/* =========================================================
   ART — biblioteca de ilustração vetorial
   Personagens, animais, cenários e objetos reutilizáveis.
   Tudo é SVG gerado em código: leve, nítido em qualquer tela.
   ========================================================= */
const ART = (() => {
  let uid = 0;
  const nid = p => `${p || 'g'}${(++uid).toString(36)}`;

  /* ---------- cores ---------- */
  function mix(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  const lin = (c1, c2, dir) => {
    const id = nid('l');
    const [x2, y2] = dir === 'h' ? [1, 0] : [0, 1];
    return { d: `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`, u: `url(#${id})` };
  };
  const linN = (stops, dir) => {
    const id = nid('l');
    const [x2, y2] = dir === 'h' ? [1, 0] : [0, 1];
    return { d: `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a ?? 1}"/>`).join('')}</linearGradient>`, u: `url(#${id})` };
  };
  const rad = (c1, c2, c3, cx = .38, cy = .32) => {
    const id = nid('r');
    return { d: `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".78"><stop offset="0" stop-color="${c1}"/><stop offset=".62" stop-color="${c2}"/><stop offset="1" stop-color="${c3 || c2}"/></radialGradient>`, u: `url(#${id})` };
  };
  const glowG = (c, a = .85) => {
    const id = nid('w');
    return { d: `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".45" stop-color="${c}" stop-opacity="${a * .35}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`, u: `url(#${id})` };
  };

  /* ---------- aleatório com semente (cenas sempre iguais) ---------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- invólucros de animação ----------
     fx: animação contínua (CSS)     in: entrada sincronizada (motor) */
  const fx = (cls, inner, style = '') => `<g class="${cls}"${style ? ` style="${style}"` : ''}>${inner}</g>`;
  const enter = (type, delay, inner, dur) => `<g data-in="${type}" data-d="${delay || 0}"${dur ? ` data-t="${dur}"` : ''}>${inner}</g>`;
  const delayStyle = (r, max = 3) => `animation-delay:-${(r() * max).toFixed(2)}s`;

  /* =========================================================
     PESSOAS
     pés no (0,0), altura ~150 (criança ~110). Opções:
     skin, robe, sleeve, sash, stripe, hair, hairStyle(short|long|curly|wrap|veil|bald),
     wrap, band, veil, beard(true|cor), longBeard, aL, aR (graus p/ fora),
     mouth(smile|open|o|sad|flat|grin), eyes(open|closed|happy), brow(angry|worried|up),
     hold(staff|spear|hammer|sling|branch), wings, armor, helmet, kid, glow, crown
     ========================================================= */
  function person(o = {}) {
    const k = !!o.kid;
    const sh = k ? -60 : -92, hr = k ? 25 : 26, hy = sh - hr + (k ? 3 : 4);
    const skin = o.skin || '#d9a27c', robe = o.robe || '#5b7fc7', hair = o.hair || '#3a2418';
    const sleeve = o.sleeve || mix(robe, -.08);
    const male = o.male ?? (!!o.beard && !k);
    const hemW = k ? 26 : male ? 29 : 35, shW = k ? (male ? 16 : 15) : male ? 23 : 18, armLen = k ? 31 : 42;
    const gS = rad(mix(skin, .2), skin, mix(skin, -.1));
    const gR = lin(mix(robe, .14), mix(robe, -.18), 'h');
    const gSl = lin(mix(sleeve, .1), mix(sleeve, -.15), 'h');
    let defs = gS.d + gR.d + gSl.d, back = '', body = '';
    const style = o.hairStyle || (o.veil ? 'veil' : o.wrap ? 'wrap' : 'short');

    if (o.glow) { const g = glowG(o.glow, .7); defs += g.d; back += `<g class="pulse"><circle cx="0" cy="${hy + 20}" r="${o.glowR || 110}" fill="${g.u}"/></g>`; }
    if (o.wings) {
      const w = s => `<path d="M${s * 6},${sh + 8} C${s * 44},${sh - 52} ${s * 92},${sh - 30} ${s * 84},${sh + 18} C${s * 74},${sh + 46} ${s * 36},${sh + 62} ${s * 8},${sh + 38}Z" fill="#fff" opacity=".96"/>
        <path d="M${s * 20},${sh + 30} C${s * 44},${sh + 22} ${s * 62},${sh + 8} ${s * 74},${sh - 8} M${s * 18},${sh + 42} C${s * 42},${sh + 40} ${s * 60},${sh + 30} ${s * 72},${sh + 16}" stroke="#d9e2ff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      back += `<g class="flap" style="transform-origin:0px ${sh + 14}px">${w(-1)}${w(1)}</g>`;
    }
    // cabelo/véu por trás
    if (style === 'long') back += `<path d="M${-hr - 3},${hy - 2} Q${-hr - 6},${hy + hr + 26} ${-hr + 4},${hy + hr + 34} L${hr - 4},${hy + hr + 34} Q${hr + 6},${hy + hr + 26} ${hr + 3},${hy - 2}Z" fill="${hair}"/>`;
    if (style === 'ponytail') back += `<g class="sway" style="transform-origin:${hr * .6}px ${hy - hr * .6}px"><path d="M${hr * .4},${hy - hr * .8} C${hr + 22},${hy - hr * .7} ${hr + 18},${hy + hr * .9} ${hr + 4},${hy + hr + 18} C${hr - 4},${hy + hr * .8} ${hr + 4},${hy - hr * .1} ${hr * .2},${hy - hr * .45}Z" fill="${hair}"/></g>`;
    if (style === 'puffs') back += `<circle cx="${-hr * .82}" cy="${hy - hr * .78}" r="${hr * .56}" fill="${hair}"/><circle cx="${hr * .82}" cy="${hy - hr * .78}" r="${hr * .56}" fill="${hair}"/>`;
    if (style === 'bun') back += `<circle cx="0" cy="${hy - hr - 4}" r="${hr * .5}" fill="${hair}"/>`;
    if (style === 'afro') back += `<circle cx="0" cy="${hy - 6}" r="${hr * 1.38}" fill="${hair}"/>`;
    if (style === 'bob') back += `<path d="M${-hr - 4},${hy - 4} Q${-hr - 6},${hy + hr * .9} ${-hr + 6},${hy + hr * .95} L${hr - 6},${hy + hr * .95} Q${hr + 6},${hy + hr * .9} ${hr + 4},${hy - 4}Z" fill="${hair}"/>`;
    if (style === 'veil') back += `<path d="M${-hr - 7},${hy - 6} Q${-hr - 13},${hy + hr + 28} ${-shW - 12},${sh + 40} L${shW + 12},${sh + 40} Q${hr + 13},${hy + hr + 28} ${hr + 7},${hy - 6}Z" fill="${mix(o.veil, -.12)}"/>`;
    if (style === 'wrap') back += `<path d="M${-hr - 5},${hy - 4} Q${-hr - 9},${hy + hr + 14} ${-shW - 6},${sh + 12} L${shW + 6},${sh + 12} Q${hr + 9},${hy + hr + 14} ${hr + 5},${hy - 4}Z" fill="${mix(o.wrap, -.14)}"/>`;

    // pés
    const shoe = o.shoe || '#5b3b26';
    const hem = o.sit ? sh + (k ? 40 : 54) : (male && !k && !o.armor ? -30 : -6), hw = o.sit ? hemW + 10 : hemW;
    if (male && !k && !o.sit) body += `<rect x="-15" y="-36" width="10" height="32" rx="4" fill="${mix(skin, -.08)}"/><rect x="5" y="-36" width="10" height="32" rx="4" fill="${mix(skin, -.08)}"/><path d="M-15,-12 L-5,-16 M-15,-20 L-5,-24 M5,-16 L15,-12 M5,-24 L15,-20" stroke="#6b4426" stroke-width="2"/>`;
    if (o.sit) body += `<ellipse cx="-12" cy="${hem + 2}" rx="${k ? 7 : 9}" ry="5" fill="${shoe}"/><ellipse cx="12" cy="${hem + 2}" rx="${k ? 7 : 9}" ry="5" fill="${shoe}"/>`;
    if (!o.sit) body += `<ellipse cx="-9" cy="-3" rx="${k ? 7 : 8.5}" ry="4.6" fill="${shoe}"/><ellipse cx="9" cy="-3" rx="${k ? 7 : 8.5}" ry="4.6" fill="${shoe}"/>`;
    // túnica
    body += `<path d="M${-shW},${sh} C${-shW - 3},${sh + 24} ${-hw + 2},${hem - 24} ${-hw},${hem} Q0,${hem + 7} ${hw},${hem} C${hw - 2},${hem - 24} ${shW + 3},${sh + 24} ${shW},${sh} Q0,${sh - 7} ${-shW},${sh}Z" fill="${gR.u}"/>`;
    body += `<path d="M-6,${sh + 34} Q-9,-30 -13,-8 M9,${sh + 38} Q11,-30 15,-9" stroke="${mix(robe, -.3)}" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>`;
    if (o.stripe) body += `<path d="M-4,${sh - 2} L4,${sh - 2} L7,-4 L-7,-4Z" fill="${o.stripe}" opacity=".9"/>`;
    if (o.armor) {
      const a = '#b9893f';
      body += `<path d="M${-shW - 3},${sh - 2} L${shW + 3},${sh - 2} L${shW + 1},${sh + 46} Q0,${sh + 56} ${-shW - 1},${sh + 46}Z" fill="${a}"/>`;
      for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) body += `<path d="M${c * 8 - 4},${sh + 8 + r * 10} q4,6 8,0" stroke="${mix(a, -.3)}" stroke-width="1.6" fill="none"/>`;
      for (let i = -3; i <= 3; i++) body += `<rect x="${i * 8 - 3.5}" y="${sh + 50}" width="7" height="22" rx="2" fill="${mix(a, -.12)}"/>`;
    }
    if (o.sash) { const y = sh + (k ? 26 : 36); body += `<path d="M${-shW - 3},${y} Q0,${y + 5} ${shW + 3},${y} l0,7 Q0,${y + 12} ${-shW - 3},${y + 7}Z" fill="${o.sash}"/>`; }
    if (o.bag) body += `<path d="M${-shW + 2},${sh + 1} L${shW + 1},${sh + (k ? 34 : 46)}" stroke="${mix(o.bag, -.2)}" stroke-width="4.5"/><rect x="${shW - 9}" y="${sh + (k ? 30 : 42)}" width="18" height="15" rx="4" fill="${o.bag}"/><rect x="${shW - 9}" y="${sh + (k ? 30 : 42)}" width="18" height="6" rx="3" fill="${mix(o.bag, -.15)}"/>`;
    if (o.mantle) body += `<path d="M${-shW - 1},${sh - 1} Q${-shW + 4},${sh - 5} ${-shW + 14},${sh - 4} L${shW + 3},${sh + 48} L${shW - 4},${sh + 60} Q${-4},${sh + 30} ${-shW - 1},${sh - 1}Z" fill="${o.mantle}"/>`;

    // braços
    const item = side => {
      if (side < 0 || !o.hold) return '';
      const px = side * (shW - 3), hyH = sh + 5 + armLen;
      switch (o.hold) {
        case 'staff': return `<path d="M${px},${hyH + 34} L${px},${hyH - 62} q0,-16 -13,-16 q-11,0 -11,11" stroke="#8a5a34" stroke-width="5" fill="none" stroke-linecap="round"/>`;
        case 'spear': return `<path d="M${px},${hyH + 46} L${px},${hyH - 120}" stroke="#7a5230" stroke-width="7" stroke-linecap="round"/><path d="M${px - 8},${hyH - 116} L${px},${hyH - 150} L${px + 8},${hyH - 116}Z" fill="#cfd6de"/>`;
        case 'hammer': return `<path d="M${px},${hyH + 2} L${px + 2},${hyH + 30}" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><rect x="${px - 9}" y="${hyH + 26}" width="20" height="10" rx="2" fill="#7d8792"/>`;
        case 'sling': return `<path d="M${px},${hyH} q-6,18 0,28 q9,6 8,-6 q-1,-14 -8,-22" stroke="#8b6a45" stroke-width="2.4" fill="none"/><circle cx="${px + 2}" cy="${hyH + 24}" r="4.5" fill="#9aa1a8"/>`;
        case 'branch': return `<path d="M${px},${hyH} l14,-22" stroke="#6b8f3a" stroke-width="3"/><ellipse cx="${px + 10}" cy="${hyH - 16}" rx="7" ry="3" fill="#7fb24a" transform="rotate(-50 ${px + 10} ${hyH - 16})"/>`;
        default: return '';
      }
    };
    const arm = (side, a) => {
      const px = side * (shW - 3), py = sh + 5, ang = side < 0 ? a : -a;
      return `<g class="arm arm${side < 0 ? 'L' : 'R'}" transform="rotate(${ang})" style="transform-origin:${px}px ${py}px">
        ${item(side)}<rect x="${px - 6.5}" y="${py - 6}" width="13" height="${armLen + 2}" rx="6.5" fill="${gSl.u}"/>
        <circle cx="${px}" cy="${py + armLen}" r="${k ? 5 : 5.8}" fill="${skin}"/></g>`;
    };
    const aL = o.aL ?? 7, aR = o.aR ?? 7;

    // cabeça
    let head = `<rect x="${male ? -8 : -6}" y="${hy + hr - 8}" width="${male ? 16 : 12}" height="${sh - hy - hr + 12}" fill="${mix(skin, -.12)}"/>`;
    head += `<circle cx="${-hr + 1}" cy="${hy + 3}" r="5" fill="${mix(skin, -.05)}"/><circle cx="${hr - 1}" cy="${hy + 3}" r="5" fill="${mix(skin, -.05)}"/>`;
    const jw = male && !k ? .72 : .46, jy = male && !k ? 1.02 : 1.04;
    head += `<path d="M0,${hy - hr} C${hr * .58},${hy - hr} ${hr},${hy - hr * .56} ${hr},${hy - 1} C${hr},${hy + hr * .55} ${hr * jw},${hy + hr * jy} 0,${hy + hr * jy} C${-hr * jw},${hy + hr * jy} ${-hr},${hy + hr * .55} ${-hr},${hy - 1} C${-hr},${hy - hr * .56} ${-hr * .58},${hy - hr} 0,${hy - hr}Z" fill="${gS.u}"/><path d="M${hr * .55},${hy - hr * .7} Q${hr * 1.02},${hy - hr * .1} ${hr * .7},${hy + hr * .62}" stroke="#fff" stroke-width="2.4" fill="none" opacity=".28" stroke-linecap="round"/>`;
    // barba
    const bc = o.beard === true ? hair : o.beard;
    if (bc) {
      const L = o.longBeard ? 18 : 0;
      head += `<path d="M${-hr + 1},${hy + 1} C${-hr + 1},${hy + hr + 10 + L} ${-9},${hy + hr + 18 + L} 0,${hy + hr + 20 + L} C9,${hy + hr + 18 + L} ${hr - 1},${hy + hr + 10 + L} ${hr - 1},${hy + 1} C${hr - 5},${hy + 8} 9,${hy + 14} 0,${hy + 13} C-9,${hy + 14} ${-hr + 5},${hy + 8} ${-hr + 1},${hy + 1}Z" fill="${bc}"/>`;
      head += `<path d="M-9,${hy + 10} Q-4,${hy + 6} 0,${hy + 9} Q4,${hy + 6} 9,${hy + 10} Q4,${hy + 12} 0,${hy + 11} Q-4,${hy + 12} -9,${hy + 10}Z" fill="${mix(bc, -.1)}"/>`;
    }
    // olhos
    const eyes = o.eyes || 'open';
    const ed = (Math.random() * 4).toFixed(2);
    if (eyes === 'closed') head += `<path d="M-11,${hy + 1} q3,3 6,0 M5,${hy + 1} q3,3 6,0" stroke="#2b1a12" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    else if (eyes === 'happy') head += `<path d="M-11,${hy + 2} q3,-4 6,0 M5,${hy + 2} q3,-4 6,0" stroke="#2b1a12" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    else {
      const ir = o.iris || (o.wings ? '#4a8fd6' : '#6b3e1f'), k2 = k ? 1.12 : 1;
      const male1 = sd => { const cx = sd * 9.6, cy = hy + 2, cid = nid('e');
        return `<clipPath id="${cid}"><path d="M${cx - sd * 5.8},${cy + .4} Q${cx},${cy - 6.6} ${cx + sd * 6},${cy - 1.2} Q${cx + sd * .6},${cy + 5.4} ${cx - sd * 5.8},${cy + .4}Z"/></clipPath>
          <path d="M${cx - sd * 5.8},${cy + .4} Q${cx},${cy - 6.6} ${cx + sd * 6},${cy - 1.2} Q${cx + sd * .6},${cy + 5.4} ${cx - sd * 5.8},${cy + .4}Z" fill="#fff"/>
          <g clip-path="url(#${cid})"><circle cx="${cx}" cy="${cy + .2}" r="3.6" fill="${ir}"/><circle cx="${cx}" cy="${cy + .2}" r="3.6" fill="url(#irisShade)"/><circle cx="${cx}" cy="${cy + .4}" r="1.9" fill="#140b07"/><circle cx="${cx + 1.2}" cy="${cy - 1.3}" r="1.1" fill="#fff"/></g>
          <path d="M${cx - sd * 6.2},${cy + .2} Q${cx},${cy - 7.2} ${cx + sd * 6.6},${cy - 1.6}" stroke="#20140c" stroke-width="2.8" fill="none" stroke-linecap="round"/>`; };
      const one = sd => { if (male && !k) return male1(sd); const cx = sd * 9.6, cy = hy + 2;
        return `<ellipse cx="${cx}" cy="${cy}" rx="${5.1 * k2}" ry="${6.3 * k2}" fill="#fff"/>
          <circle cx="${cx + sd * -.4}" cy="${cy + .9}" r="${3.9 * k2}" fill="${ir}"/><circle cx="${cx + sd * -.4}" cy="${cy + .9}" r="${3.9 * k2}" fill="url(#irisShade)"/>
          <circle cx="${cx + sd * -.4}" cy="${cy + 1.1}" r="${2 * k2}" fill="#140b07"/>
          <circle cx="${cx + 1.3 - sd * .3}" cy="${cy - 1.3}" r="${1.45 * k2}" fill="#fff"/><circle cx="${cx - 1.3}" cy="${cy + 2.6}" r=".7" fill="#fff" opacity=".85"/>
          <path d="M${cx - 5.4 * k2},${cy - 2.6} Q${cx},${cy - 8.4 * k2} ${cx + 5.4 * k2},${cy - 2.6}" stroke="#2b1a12" stroke-width="${o.lashes ? 2 : 1.7}" fill="none" stroke-linecap="round"/>
          ${o.lashes ? `<path d="M${cx + sd * 3.6 * k2},${cy - 6.6 * k2} l${sd * 1.6},-2.4 M${cx + sd * 5.2 * k2},${cy - 4 * k2} l${sd * 2.4},-1.6" stroke="#2b1a12" stroke-width="1.5" fill="none" stroke-linecap="round"/>` : ''}`; };
      head += `<g class="blink" style="animation-delay:${ed}s;transform-origin:0px ${hy + 1}px">${one(-1)}${one(1)}</g>`;
    }
    // sobrancelhas
    const bcol = mix(o.browC || hair, .05);
    const brows = { angry: `M-16,${hy - 13} L-5,${hy - 8} M16,${hy - 13} L5,${hy - 8}`, worried: `M-15,${hy - 9} L-5,${hy - 13} M15,${hy - 9} L5,${hy - 13}`, up: `M-15,${hy - 14} q5,-4 10,-1 M15,${hy - 14} q-5,-4 -10,-1` };
    const browSvg = `<path d="${brows[o.brow] || (male ? `M-17,${hy - 9} Q-11,${hy - 13} -4,${hy - 10} M17,${hy - 9} Q11,${hy - 13} 4,${hy - 10}` : `M-15,${hy - 14} q5,-4.5 10,-1.6 M15,${hy - 14} q-5,-4.5 -10,-1.6`)}" stroke="${bcol}" stroke-width="${male ? (k ? 3 : 3.8) : 1.9}" fill="none" stroke-linecap="round" opacity=".85"/>`;
    // bochechas, nariz, boca
    head += `${male && !k ? '' : `<ellipse cx="-16" cy="${hy + 11}" rx="4.6" ry="3.2" fill="#ff7a6a" opacity="${male ? .16 : .32}"/><ellipse cx="16" cy="${hy + 11}" rx="4.6" ry="3.2" fill="#ff7a6a" opacity="${male ? .16 : .32}"/>`}`;
    head += `<path d="M-1.8,${hy + 8} q1.8,2.4 3.6,0" stroke="${mix(skin, -.32)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    const my = hy + 13, mc = '#7a3326';
    const mouths = {
      smile: `<path d="M-5.5,${my} Q0,${my + 4.8} 5.5,${my}" stroke="${mc}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
      open: `<path d="M-5.5,${my - .5} Q0,${my + 9} 5.5,${my - .5}Z" fill="${mc}"/><path d="M-3,${my + 3.4} Q0,${my + 1.6} 3,${my + 3.4} Q0,${my + 5.6} -3,${my + 3.4}Z" fill="#e56b5d"/>`,
      grin: `<path d="M-8,${my - 1} Q0,${my + 11} 8,${my - 1}Z" fill="${mc}"/><path d="M-6,${my} L6,${my} L5,${my + 2} L-5,${my + 2}Z" fill="#fff"/>`,
      o: `<ellipse cx="0" cy="${my + 2}" rx="2.8" ry="3.4" fill="${mc}"/>`,
      sad: `<path d="M-5,${my + 3.5} Q0,${my - 1} 5,${my + 3.5}" stroke="${mc}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
      flat: `<path d="M-5,${my + 1.5} L5,${my + 1.5}" stroke="${mc}" stroke-width="2.2" stroke-linecap="round"/>`,
    };
    head += mouths[o.mouth || 'smile'];
    // cabelo/véu/turbante na frente
    const cap = `M${-hr - 1},${hy + 1} C${-hr - 2},${hy - hr - 9} ${hr + 2},${hy - hr - 9} ${hr + 1},${hy + 1} C${hr - 3},${hy - hr + 6} ${hr - 13},${hy - hr + 12} -2,${hy - hr + 9} C-11,${hy - hr + 15} ${-hr + 4},${hy - hr + 9} ${-hr - 1},${hy + 1}Z`;
    if (['short', 'long', 'veil', 'ponytail', 'puffs', 'bun', 'braids', 'bob'].includes(style)) head += `<path d="${cap}" fill="${hair}"/><path d="M${-hr * .55},${hy - hr * .62} Q${-hr * .1},${hy - hr * 1.02} ${hr * .45},${hy - hr * .78}" stroke="#fff" stroke-width="2.6" fill="none" opacity=".22" stroke-linecap="round"/>`;
    if (style === 'long') head += `<path d="M${-hr},${hy - 4} Q${-hr - 3},${hy + 14} ${-hr + 2},${hy + 24} L${-hr + 6},${hy + 6}Z M${hr},${hy - 4} Q${hr + 3},${hy + 14} ${hr - 2},${hy + 24} L${hr - 6},${hy + 6}Z" fill="${hair}"/>`;
    if (style === 'bob') head += `<path d="M${-hr - 2},${hy - 6} Q${-hr - 3},${hy + 10} ${-hr + 3},${hy + hr * .8} L${-hr + 8},${hy - 2}Z M${hr + 2},${hy - 6} Q${hr + 3},${hy + 10} ${hr - 3},${hy + hr * .8} L${hr - 8},${hy - 2}Z" fill="${hair}"/>`;
    if (style === 'braids') [-1, 1].forEach(sd => { let b = ''; for (let i = 0; i < 4; i++) b += `<ellipse cx="${sd * (hr - 1)}" cy="${hy + 6 + i * 9}" rx="${5.4 - i * .5}" ry="6" fill="${hair}"/><path d="M${sd * (hr - 1) - 4},${hy + 4 + i * 9} q4,3 8,0" stroke="${mix(hair, -.3)}" stroke-width="1.2" fill="none"/>`; head += b + `<rect x="${sd * (hr - 1) - 4}" y="${hy + 40}" width="8" height="4" rx="2" fill="${o.accent || '#ff6f91'}"/>`; });
    if (style === 'ponytail') head += `<circle cx="${hr * .72}" cy="${hy - hr * .74}" r="4.4" fill="${o.accent || '#ff6f91'}"/>`;
    if (style === 'spiky') head += `<path d="M${-hr - 1},${hy + 1} C${-hr - 3},${hy - hr * .5} ${-hr * .7},${hy - hr - 2} ${-hr * .5},${hy - hr - 2} L${-hr * .45},${hy - hr - 12} L${-hr * .1},${hy - hr - 4} L${hr * .15},${hy - hr - 15} L${hr * .35},${hy - hr - 4} L${hr * .7},${hy - hr - 10} L${hr * .7},${hy - hr * .7} C${hr + 2},${hy - hr * .5} ${hr + 2},${hy - 4} ${hr + 1},${hy + 1} C${hr - 4},${hy - hr + 8} ${-hr + 4},${hy - hr + 8} ${-hr - 1},${hy + 1}Z" fill="${hair}"/>`;
    if (style === 'afro') { let c = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * .1); c += `<circle cx="${(Math.cos(a) * hr * .95).toFixed(1)}" cy="${(hy - 2 + Math.sin(a) * hr * .95).toFixed(1)}" r="7" fill="${hair}"/>`; } head += c; }
    if (o.headband) head += `<path d="M${-hr + 1},${hy - hr * .55} Q0,${hy - hr - 6} ${hr - 1},${hy - hr * .55}" stroke="${o.headband}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    if (o.flower) { let f = ''; for (let i = 0; i < 5; i++) f += `<ellipse cx="0" cy="-4.5" rx="3.2" ry="4.6" fill="${o.flower}" transform="rotate(${i * 72})"/>`; head += `<g transform="translate(${hr * .72} ${hy - hr * .62})">${f}<circle r="2.8" fill="#ffd54a"/></g>`; }
    if (o.glasses) head += `<g fill="none" stroke="${o.glasses}" stroke-width="2.2"><circle cx="-9.6" cy="${hy + 2}" r="8"/><circle cx="9.6" cy="${hy + 2}" r="8"/><path d="M-1.6,${hy + 1} Q0,${hy - 1} 1.6,${hy + 1}"/></g>`;
    if (style === 'curly') { let c = ''; [[-16, -6], [-8, -14], [2, -16], [12, -12], [18, -4], [-19, 4], [20, 5]].forEach(([x, y]) => c += `<circle cx="${x}" cy="${hy + y}" r="8.5" fill="${hair}"/>`); head += c; }
    if (style === 'veil') head += `<path d="M${-hr - 6},${hy + 10} C${-hr - 7},${hy - hr - 11} ${hr + 7},${hy - hr - 11} ${hr + 6},${hy + 10} L${hr},${hy + 2} C${hr - 1},${hy - hr + 1} ${-hr + 1},${hy - hr + 1} ${-hr},${hy + 2}Z" fill="${o.veil}"/>`;
    if (style === 'wrap') head += `<path d="M${-hr - 5},${hy + 6} C${-hr - 7},${hy - hr - 12} ${hr + 7},${hy - hr - 12} ${hr + 5},${hy + 6} L${hr - 1},${hy - 5} Q0,${hy - hr + 3} ${-hr + 1},${hy - 5}Z" fill="${o.wrap}"/><path d="M${-hr},${hy - 7} Q0,${hy - hr - 2} ${hr},${hy - 7}" stroke="${o.band || mix(o.wrap, -.3)}" stroke-width="4.5" fill="none"/>`;
    if (o.helmet) head += `<path d="M${-hr - 3},${hy - 2} C${-hr - 3},${hy - hr - 14} ${hr + 3},${hy - hr - 14} ${hr + 3},${hy - 2}Z" fill="#b9893f"/><path d="M${-hr - 3},${hy - 2} L${hr + 3},${hy - 2}" stroke="#8d6428" stroke-width="4"/><path d="M-4,${hy - hr - 8} Q0,${hy - hr - 30} 16,${hy - hr - 26} Q6,${hy - hr - 16} 4,${hy - hr - 6}Z" fill="#c0392b"/>`;
    if (o.crown) head += `<path d="M-15,${hy - hr + 4} L-15,${hy - hr - 10} L-8,${hy - hr - 3} L0,${hy - hr - 14} L8,${hy - hr - 3} L15,${hy - hr - 10} L15,${hy - hr + 4}Z" fill="#f2c14e" stroke="#c99520" stroke-width="1.5"/>`;
    head += browSvg;
    if (o.halo) head += `<ellipse cx="0" cy="${hy - hr - 8}" rx="16" ry="4.5" fill="none" stroke="#ffe08a" stroke-width="3.5" opacity=".9"/>`;

    const inner = `${back}<g class="breathe">${body}${arm(-1, aL)}${arm(1, aR)}${head}</g>`;
    return `<g class="person ${o.cls || ''}">${defs ? `<defs>${defs}</defs>` : ''}${o.sit ? `<g transform="translate(0 ${-hem - 6})">${inner}</g>` : inner}</g>`;
  }

  /* bebê enrolado em panos */
  function baby(o = {}) {
    const g = rad('#ffe7cf', '#f3c9a3', '#e6b48a');
    return `<defs>${g.d}</defs><path d="M-26,-6 Q-30,-20 -14,-24 L18,-24 Q30,-18 26,-6 Q0,4 -26,-6Z" fill="#f5efe2"/><path d="M-20,-14 Q0,-6 20,-16 M-12,-22 Q4,-12 18,-22" stroke="#e0d6c2" stroke-width="2" fill="none"/>
      <circle cx="-22" cy="-18" r="11" fill="${g.u}"/><path d="M-27,-18 q2.5,2.5 5,0 M-20,-18 q2.5,2.5 5,0" stroke="#5a3a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="-29" cy="-14" r="2.6" fill="#ff8a7a" opacity=".35"/><path d="M-24,-13 q2,1.5 4,0" stroke="#a0533c" stroke-width="1.3" fill="none"/>
      <path d="M-32,-23 Q-26,-32 -14,-26" stroke="#7a4a30" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }

  /* =========================================================
     ANIMAIS (olhando para a direita, pés em y=0)
     ========================================================= */
  const eye = (x, y, r = 2.6) => { r *= 1.3; return `<g class="blink" style="animation-delay:${(Math.random() * 4).toFixed(2)}s;transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${r * 1.05}" ry="${r * 1.25}" fill="#fff"/><circle cx="${x + r * .15}" cy="${y + r * .15}" r="${r * .78}" fill="#21160f"/><circle cx="${x + r * .45}" cy="${y - r * .3}" r="${r * .34}" fill="#fff"/></g>`; };
  const A = {
    sheep(o = {}) {
      const w = rad('#ffffff', o.wool || '#f1ece2', '#d9d1c2');
      let s = `<defs>${w.d}</defs>`;
      [-14, -5, 7, 16].forEach(x => s += `<rect x="${x - 2.5}" y="-16" width="5" height="16" rx="2" fill="#3e3431"/>`);
      [[-18, -30, 13], [-7, -39, 14], [7, -38, 14], [18, -30, 12], [-10, -23, 13], [6, -22, 14], [16, -21, 10]].forEach(([x, y, r]) => s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${w.u}"/>`);
      s += `<g class="nod" style="transform-origin:22px -36px"><ellipse cx="30" cy="-36" rx="9" ry="11.5" fill="#3e3431" transform="rotate(22 30 -36)"/><ellipse cx="23" cy="-43" rx="7" ry="3.5" fill="#3e3431" transform="rotate(-25 23 -43)"/><circle cx="27" cy="-46" r="6" fill="${w.u}"/>${eye(32, -38, 2)}</g>`;
      return s;
    },
    lion() {
      const b = rad('#f6c46a', '#e2a24a', '#c9852e');
      let s = `<defs>${b.d}</defs><path d="M-30,-30 C-48,-34 -52,-52 -44,-58" stroke="#c9852e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-44" cy="-60" r="6" fill="#9a4f16"/>`;
      [-22, -10, 10, 22].forEach(x => s += `<rect x="${x - 5}" y="-22" width="10" height="22" rx="5" fill="#d49440"/>`);
      s += `<ellipse cx="0" cy="-28" rx="32" ry="17" fill="${b.u}"/>`;
      let mane = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mane += `<circle cx="${(28 + Math.cos(a) * 20).toFixed(1)}" cy="${(-44 + Math.sin(a) * 20).toFixed(1)}" r="9" fill="${i % 2 ? '#b25f1c' : '#9f5216'}"/>`; }
      s += `<g class="nod" style="transform-origin:20px -40px">${mane}<circle cx="28" cy="-44" r="20" fill="#a95818"/><circle cx="28" cy="-43" r="14.5" fill="#efb65e"/>${eye(23, -47)}${eye(34, -47)}<ellipse cx="25" cy="-37" rx="5" ry="4" fill="#fff3dc"/><ellipse cx="31" cy="-37" rx="5" ry="4" fill="#fff3dc"/><path d="M25.5,-41 L30.5,-41 L28,-38Z" fill="#5a2d14"/><path d="M24,-34 q4,3 8,0" stroke="#5a2d14" stroke-width="1.5" fill="none"/></g>`;
      return s;
    },
    elephant() {
      const b = rad('#bcc4cc', '#9aa3ad', '#7f8893');
      let s = `<defs>${b.d}</defs>`;
      [-26, -10, 8, 22].forEach(x => s += `<rect x="${x - 7}" y="-26" width="14" height="26" rx="5" fill="#8b949e"/>`);
      s += `<ellipse cx="-4" cy="-40" rx="38" ry="26" fill="${b.u}"/><path d="M-40,-44 q-10,6 -8,18" stroke="#8b949e" stroke-width="3" fill="none"/>`;
      s += `<g class="sway" style="transform-origin:40px -40px"><path d="M44,-40 C58,-32 54,-12 62,-8" stroke="#959ea8" stroke-width="11" fill="none" stroke-linecap="round"/></g>`;
      s += `<circle cx="32" cy="-50" r="19" fill="${b.u}"/><g class="flapEar" style="transform-origin:24px -50px"><ellipse cx="18" cy="-48" rx="15" ry="20" fill="#8b949e"/><ellipse cx="18" cy="-47" rx="9" ry="13" fill="#e7b3b0"/></g>${eye(38, -54)}<path d="M40,-38 q6,4 10,2" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
      return s;
    },
    giraffe() {
      const b = lin('#f7c661', '#e29d34', 'h');
      let s = `<defs>${b.d}</defs><path d="M-24,-60 q-12,8 -10,22" stroke="#d08a2a" stroke-width="3" fill="none"/>`;
      [-18, -8, 10, 20].forEach(x => s += `<rect x="${x - 3.5}" y="-56" width="7" height="56" rx="3" fill="#e6a540"/>`);
      s += `<ellipse cx="0" cy="-62" rx="28" ry="15" fill="${b.u}"/>`;
      s += `<g class="nod" style="transform-origin:16px -66px"><path d="M10,-70 L30,-144 L44,-140 L26,-60Z" fill="${b.u}"/>`;
      [[18, -92, 4], [26, -116, 3.5], [32, -132, 3], [22, -76, 4]].forEach(([x, y, r]) => s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8692a"/>`);
      s += `<path d="M34,-150 l-2,-10 M42,-148 l2,-10" stroke="#b8692a" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="-161" r="3" fill="#8a4c1c"/><circle cx="44" cy="-159" r="3" fill="#8a4c1c"/>`;
      s += `<ellipse cx="44" cy="-146" rx="14" ry="9" fill="#f3b851" transform="rotate(18 44 -146)"/><ellipse cx="54" cy="-142" rx="5" ry="4" fill="#d79a4c"/>${eye(42, -150, 2.3)}<ellipse cx="30" cy="-150" rx="5" ry="2.5" fill="#e6a540" transform="rotate(-30 30 -150)"/></g>`;
      [[-12, -64, 5], [4, -58, 4.5], [-2, -70, 3.5], [16, -64, 4]].forEach(([x, y, r]) => s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8692a"/>`);
      return s;
    },
    rabbit() {
      return `<ellipse cx="0" cy="-13" rx="15" ry="12" fill="#d8c3a9"/><circle cx="-15" cy="-14" r="5" fill="#fff"/><circle cx="13" cy="-25" r="10" fill="#e1cdb4"/>
        <g class="sway" style="transform-origin:12px -32px"><ellipse cx="9" cy="-44" rx="4" ry="12" fill="#e1cdb4"/><ellipse cx="17" cy="-43" rx="4" ry="12" fill="#e1cdb4" transform="rotate(12 17 -43)"/><ellipse cx="9" cy="-44" rx="2" ry="8" fill="#efb1ae"/></g>${eye(17, -27, 2)}<circle cx="22" cy="-23" r="1.8" fill="#d1817c"/>`;
    },
    dove(o = {}) {
      return `<path d="M-14,0 L-28,-6 L-26,6Z" fill="#e5ebf3"/><ellipse cx="0" cy="0" rx="17" ry="9.5" fill="#fff"/><circle cx="15" cy="-6" r="7" fill="#fff"/><path d="M21,-7 L28,-5 L21,-3Z" fill="#f1a93b"/>${eye(17, -8, 1.6)}
        <g class="flapW" style="transform-origin:-2px -4px"><path d="M-2,-4 C-8,-26 -24,-30 -30,-24 C-20,-18 -14,-10 -6,2Z" fill="#f3f6fb"/></g>
        ${o.olive ? `<path d="M26,-4 q6,4 12,2" stroke="#6b8f3a" stroke-width="1.8" fill="none"/><ellipse cx="34" cy="-3" rx="5" ry="2.4" fill="#7fb24a" transform="rotate(-20 34 -3)"/><ellipse cx="38" cy="2" rx="5" ry="2.4" fill="#6aa23d" transform="rotate(30 38 2)"/>` : ''}`;
    },
    bird(c = '#f08a4b') {
      return `<g class="flapW" style="transform-origin:0px 0px"><path d="M0,0 C-8,-14 -20,-14 -26,-8 M0,0 C8,-14 20,-14 26,-8" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
    },
    fish(c = '#ff8a3d') {
      const g = lin(mix(c, .25), mix(c, -.15));
      return `<defs>${g.d}</defs><path d="M-20,0 L-34,-12 L-32,12Z" fill="${mix(c, -.1)}"/><ellipse cx="0" cy="0" rx="22" ry="13" fill="${g.u}"/><path d="M-4,-12 q6,-8 12,-2" fill="${mix(c, -.1)}"/><path d="M-6,-10 q3,10 0,20 M2,-12 q3,12 0,24" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>${eye(12, -3, 2.4)}`;
    },
    donkey(o = {}) {
      const c = o.c || '#9a8d80', g = rad(mix(c, .15), c, mix(c, -.15));
      let s = `<defs>${g.d}</defs><path d="M-28,-40 q-10,10 -6,24" stroke="${mix(c, -.2)}" stroke-width="3" fill="none"/>`;
      [-20, -8, 10, 21].forEach(x => s += `<rect x="${x - 4}" y="-30" width="8" height="30" rx="3" fill="${mix(c, -.12)}"/>`);
      s += `<ellipse cx="0" cy="-38" rx="30" ry="16" fill="${g.u}"/>`;
      s += `<g class="nod" style="transform-origin:20px -46px"><path d="M14,-46 L30,-66 L42,-58 L26,-36Z" fill="${g.u}"/><ellipse cx="40" cy="-62" rx="15" ry="9.5" fill="${c}" transform="rotate(32 40 -62)"/><ellipse cx="48" cy="-54" rx="7" ry="6" fill="${mix(c, .35)}"/>
        <ellipse cx="30" cy="-80" rx="4" ry="13" fill="${mix(c, -.1)}" transform="rotate(-14 30 -80)"/><ellipse cx="38" cy="-80" rx="4" ry="13" fill="${mix(c, -.1)}" transform="rotate(10 38 -80)"/>${eye(38, -66, 2.4)}<path d="M18,-58 l10,-14" stroke="#4b3f35" stroke-width="4" stroke-linecap="round"/></g>`;
      return s;
    },
    ox() {
      const g = rad('#a77352', '#8a5a3c', '#6f462d');
      let s = `<defs>${g.d}</defs>`;
      [-22, -9, 10, 22].forEach(x => s += `<rect x="${x - 5}" y="-26" width="10" height="26" rx="3" fill="#734a31"/>`);
      s += `<ellipse cx="0" cy="-36" rx="34" ry="18" fill="${g.u}"/><g class="nod" style="transform-origin:24px -44px"><path d="M26,-54 q-8,-14 4,-16 M44,-54 q8,-14 -4,-16" stroke="#efe3c6" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="35" cy="-44" r="14" fill="#9a6848"/><ellipse cx="37" cy="-34" rx="10" ry="7" fill="#e6b0a0"/>${eye(30, -48, 2.3)}${eye(41, -48, 2.3)}</g>`;
      return s;
    },
    serpent() {
      const g = lin('#8fd35a', '#4f9a35');
      return `<defs>${g.d}</defs><g class="sway" style="transform-origin:-40px 0px"><path d="M-60,0 C-40,-24 -20,22 0,-2 C14,-18 24,-10 26,-34 C27,-48 18,-58 28,-66" stroke="${g.u}" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M-60,0 C-40,-24 -20,22 0,-2" stroke="#d9f0a8" stroke-width="3" fill="none" stroke-dasharray="3 6" opacity=".7"/>
        <ellipse cx="34" cy="-70" rx="12" ry="8.5" fill="#6bb444"/><path d="M28,-74 q4,-2 7,0 M37,-74 q4,-2 7,0" stroke="#1f2d16" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M45,-68 l8,1 l3,-3 M53,-67 l3,3" stroke="#d6404e" stroke-width="1.6" fill="none"/><path d="M30,-66 q6,3 12,0" stroke="#2f5a1f" stroke-width="1.5" fill="none"/></g>`;
    },
  };

  /* =========================================================
     CENÁRIOS
     ========================================================= */
  const W = 720, H = 600;
  const sky = (c1, c2, c3) => { const g = c3 ? linN([[0, c1], [.55, c2], [1, c3]]) : lin(c1, c2); return `<defs>${g.d}</defs><rect width="${W}" height="${H}" fill="${g.u}"/>`; };
  const glow = (x, y, r, c, a = .85, cls = '') => { const g = glowG(c, a); return `<defs>${g.d}</defs><circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="${g.u}"/>`; };
  function sun(x, y, r = 44) {
    const g = rad('#fff8d6', '#ffd659', '#ffb33b', .4, .4);
    let rays = ''; for (let i = 0; i < 12; i++) rays += `<rect x="-4" y="${-r - 30}" width="8" height="20" rx="4" fill="#ffd96b" transform="rotate(${i * 30})"/>`;
    return glow(x, y, r * 3, '#ffe08a', .7) + `<defs>${g.d}</defs><g transform="translate(${x} ${y})"><g class="spin">${rays}</g><circle r="${r}" fill="${g.u}"/></g>`;
  }
  const moon = (x, y, r = 30) => glow(x, y, r * 3.2, '#fff3c4', .45) + `<path d="M${x + r * .2},${y - r} A${r},${r} 0 1 0 ${x + r * .2},${y + r} A${r * .78},${r * .9} 0 1 1 ${x + r * .2},${y - r}Z" fill="#fff4cf"/>`;
  function stars(n, seed, y0 = 0, y1 = 360, big = false) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = y0 + r() * (y1 - y0), z = (big ? 3 : 1.6) + r() * 2.6;
      s += `<g class="twinkle" style="${delayStyle(r, 3)};transform-origin:${x.toFixed(0)}px ${y.toFixed(0)}px"><path d="M${x},${y - z * 2} Q${x},${y} ${x + z * 2},${y} Q${x},${y} ${x},${y + z * 2} Q${x},${y} ${x - z * 2},${y} Q${x},${y} ${x},${y - z * 2}Z" fill="#fff8dc"/></g>`;
    }
    return s;
  }
  const cloud = (x, y, s = 1, c = '#ffffff', o = .95) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="0" rx="62" ry="22" fill="${c}"/><circle cx="-24" cy="-12" r="22" fill="${c}"/><circle cx="10" cy="-22" r="28" fill="${c}"/><circle cx="36" cy="-8" r="18" fill="${c}"/><ellipse cx="0" cy="8" rx="58" ry="10" fill="${mix(c, -.06)}" opacity=".6"/></g>`;
  const drift = (inner, dur = 40, d = 0) => `<g class="drift" style="animation-duration:${dur}s;animation-delay:-${d}s">${inner}</g>`;
  function hill(y, amp, c, seed, c2) {
    const r = rng(seed); let d = `M0,${H} L0,${y}`; let px = 0, py = y;
    const n = 4; for (let i = 1; i <= n; i++) { const x = W * i / n, ny = y + (r() - .5) * amp * 2; d += ` C${px + W / n / 2},${py} ${x - W / n / 2},${ny} ${x},${ny}`; px = x; py = ny; }
    d += ` L${W},${H}Z`;
    const g = lin(c, c2 || mix(c, -.12)); return `<defs>${g.d}</defs><path d="${d}" fill="${g.u}"/>`;
  }
  const ground = (y, c) => { const g = lin(c, mix(c, -.15)); return `<defs>${g.d}</defs><rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${g.u}"/>`; };
  function tree(x, y, s = 1, c = '#4caf50', fruit) {
    const g = rad(mix(c, .3), c, mix(c, -.25), .35, .3);
    let f = `<defs>${g.d}</defs><path d="M-8,0 Q-4,-40 -6,-70 L6,-70 Q4,-40 8,0Z" fill="#7a4e2d"/><path d="M-2,-46 Q-16,-58 -22,-70 M2,-52 Q14,-62 20,-74" stroke="#7a4e2d" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    [[-26, -84, 26], [24, -88, 26], [0, -110, 32], [-6, -78, 24], [14, -72, 20]].forEach(([cx, cy, r]) => f += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${g.u}"/>`);
    if (fruit) [[-24, -80], [20, -96], [2, -118], [-8, -100], [26, -78], [-30, -96]].forEach(([fx2, fy]) => f += `<circle cx="${fx2}" cy="${fy}" r="5.5" fill="${fruit}"/><circle cx="${fx2 - 1.6}" cy="${fy - 1.8}" r="1.6" fill="#fff" opacity=".6"/>`);
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="34" ry="6" fill="#000" opacity=".12"/><g class="sway" style="transform-origin:0px 0px;animation-delay:-${(x % 5).toFixed(1)}s">${f}</g></g>`;
  }
  function palm(x, y, s = 1) {
    let f = `<path d="M-6,0 C-4,-40 6,-80 10,-118 L18,-116 C12,-80 6,-40 8,0Z" fill="#9a6a3c"/>`;
    for (let i = 0; i < 7; i++) f += `<path d="M${-4 + i * 1.6},${-14 - i * 15} l12,-2" stroke="#7d5330" stroke-width="2"/>`;
    const fr = [[-60, 10], [-30, -18], [0, -28], [30, -16], [58, 12], [-46, 34], [46, 34]];
    let fronds = fr.map(([dx, dy]) => `<path d="M14,-118 Q${14 + dx * .5},${-138 + dy * .3} ${14 + dx},${-118 + dy} Q${14 + dx * .45},${-124 + dy * .4} 14,-114Z" fill="${dy > 20 ? '#3f8f3a' : '#4fa847'}"/>`).join('');
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="5" fill="#000" opacity=".12"/>${f}<g class="sway" style="transform-origin:14px -118px">${fronds}<circle cx="10" cy="-112" r="5" fill="#6d4a2a"/><circle cx="18" cy="-110" r="5" fill="#6d4a2a"/></g></g>`;
  }
  const bush = (x, y, s = 1, c = '#5cb85c') => { const g = rad(mix(c, .25), c, mix(c, -.2)); return `<defs>${g.d}</defs><g transform="translate(${x} ${y}) scale(${s})"><circle cx="-18" cy="-14" r="18" fill="${g.u}"/><circle cx="16" cy="-14" r="18" fill="${g.u}"/><circle cx="0" cy="-26" r="22" fill="${g.u}"/><rect x="-36" y="-14" width="72" height="14" rx="7" fill="${g.u}"/></g>`; };
  function flower(x, y, c = '#ff6f91', s = 1) {
    let p = ''; for (let i = 0; i < 5; i++) p += `<ellipse cx="0" cy="-7" rx="4.5" ry="7" fill="${c}" transform="rotate(${i * 72})"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="transform-origin:0px 0px;animation-delay:-${(x % 4).toFixed(1)}s"><path d="M0,0 Q-3,-14 0,-28" stroke="#4f9a3a" stroke-width="2.5" fill="none"/><ellipse cx="-5" cy="-12" rx="5" ry="2.4" fill="#5fb246" transform="rotate(-30 -5 -12)"/><g transform="translate(0 -30)">${p}<circle r="4" fill="#ffd54a"/></g></g></g>`;
  }
  function grass(y, seed, c = '#3f9a45', n = 26) { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const x = r() * W, h = 8 + r() * 10; s += `<path d="M${x - 5},${y} Q${x - 4},${y - h} ${x - 1},${y - h - 4} Q${x},${y - h / 2} ${x + 1},${y} M${x + 1},${y} Q${x + 3},${y - h} ${x + 7},${y - h - 2} Q${x + 4},${y - h / 2} ${x + 5},${y}" fill="${c}"/>`; } return s; }
  function water(y, c1 = '#4fb3e8', c2 = '#1f6fb2', waves = true) {
    const g = lin(c1, c2); let s = `<defs>${g.d}</defs><rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${g.u}"/>`;
    if (waves) for (let i = 0; i < 4; i++) { const yy = y + 14 + i * 34; let d = `M-80,${yy}`; for (let x = -80; x < W + 80; x += 40) d += ` q10,-8 20,0 t20,0`; s += `<g class="wave" style="animation-duration:${5 + i * 1.6}s;animation-direction:${i % 2 ? 'reverse' : 'normal'}"><path d="${d}" stroke="#fff" stroke-width="2.4" fill="none" opacity="${.42 - i * .07}" stroke-linecap="round"/></g>`; }
    return s;
  }
  const rock = (x, y, s = 1, c = '#9b8f84') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30,0 Q-32,-20 -14,-28 Q4,-38 20,-24 Q34,-14 30,0Z" fill="${c}"/><path d="M-14,-28 Q4,-38 20,-24 Q4,-26 -8,-18Z" fill="${mix(c, .18)}"/></g>`;
  function house(x, y, s = 1, c = '#e8c99a') {
    const g = lin(mix(c, .1), mix(c, -.12), 'h');
    return `<defs>${g.d}</defs><g transform="translate(${x} ${y}) scale(${s})"><rect x="-50" y="-80" width="100" height="80" fill="${g.u}"/><rect x="-56" y="-88" width="112" height="10" rx="3" fill="${mix(c, -.25)}"/><path d="M-12,0 L-12,-34 Q0,-48 12,-34 L12,0Z" fill="#6d4630"/><path d="M-36,-58 L-36,-44 L-22,-44 L-22,-58 Q-29,-66 -36,-58Z" fill="#4a3424"/><path d="M22,-58 L22,-44 L36,-44 L36,-58 Q29,-66 22,-58Z" fill="#4a3424"/></g>`;
  }
  function ark(x, y, s = 1, o = {}) {
    const g = lin('#a86f3d', '#6b4022');
    let a = `<defs>${g.d}</defs>`;
    if (o.frame) {
      a += `<path d="M-170,-60 Q-160,10 -120,22 L120,22 Q160,10 170,-60" stroke="#8a5a34" stroke-width="8" fill="none"/>`;
      for (let i = -150; i <= 150; i += 30) a += `<path d="M${i},-62 L${i * .8},20" stroke="#9a6a3e" stroke-width="7" stroke-linecap="round"/>`;
      a += `<path d="M-160,-30 Q0,-20 160,-30 M-140,0 Q0,8 140,0" stroke="#8a5a34" stroke-width="6" fill="none"/>`;
      a += `<path d="M-170,-60 Q-160,10 -120,22 L-20,22 L-30,-60Z" fill="${g.u}"/>`;
      for (let i = 0; i < 4; i++) a += `<path d="M-166,${-44 + i * 18} L-28,${-44 + i * 18}" stroke="#5a351b" stroke-width="2" opacity=".5"/>`;
    } else {
      a += `<rect x="-118" y="-136" width="236" height="80" rx="4" fill="#9c6537"/><path d="M-134,-132 L0,-182 L134,-132Z" fill="#7a4a28"/><path d="M-134,-132 L0,-182 L134,-132" stroke="#5a351b" stroke-width="4" fill="none"/>`;
      for (let i = -90; i <= 90; i += 45) a += `<rect x="${i - 12}" y="-118" width="24" height="22" rx="3" fill="#3e2716"/>`;
      a += `<path d="M-180,-62 L180,-62 Q168,12 124,26 L-124,26 Q-168,12 -180,-62Z" fill="${g.u}"/>`;
      for (let i = 0; i < 4; i++) a += `<path d="M${-176 + i * 4},${-44 + i * 18} Q0,${-38 + i * 18} ${176 - i * 4},${-44 + i * 18}" stroke="#4e2e17" stroke-width="2" fill="none" opacity=".45"/>`;
      a += `<path d="M-180,-62 L180,-62" stroke="#c48a52" stroke-width="5"/>`;
      if (o.door) a += `<rect x="-26" y="-56" width="52" height="64" rx="4" fill="#3e2716"/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`;
  }
  function rainbow(x, y, r, w = 13) {
    const cs = ['#ff5a5f', '#ff9f43', '#ffd93b', '#5ccb5f', '#3ea8ff', '#8a6cff'];
    return `<g class="drawIn">${cs.map((c, i) => `<path d="M${x - r + i * w},${y} A${r - i * w},${r - i * w} 0 0 1 ${x + r - i * w},${y}" stroke="${c}" stroke-width="${w + .6}" fill="none" pathLength="1" opacity=".92"/>`).join('')}</g>`;
  }
  function rain(n = 80, seed = 3) { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, o = (.35 + r() * .45).toFixed(2); s += `<path d="M${x.toFixed(0)},${y.toFixed(0)} l-4,24 M${x.toFixed(0)},${(y - H).toFixed(0)} l-4,24" stroke="#d6e9ff" stroke-width="2.2" stroke-linecap="round" opacity="${o}"/>`; } return `<g class="rainfall">${s}</g>`; }
  function rays(x, y, c = '#fff3c0', n = 7, len = 560, spread = 70) {
    const g = linN([[0, c, .75], [1, c, 0]]);
    let s = `<defs>${g.d}</defs>`; for (let i = 0; i < n; i++) { const a = -spread / 2 + spread * i / (n - 1); s += `<path d="M-10,0 L10,0 L40,${len} L-40,${len}Z" fill="${g.u}" transform="rotate(${a})"/>`; }
    return `<g transform="translate(${x} ${y})"><g class="pulse">${s}</g></g>`;
  }
  function bigStar(x, y, r = 22) {
    return glow(x, y, r * 5, '#fff3b0', .8, 'pulse') + `<g transform="translate(${x} ${y})"><g class="twinkleSlow"><path d="M0,${-r * 2.2} Q${r * .22},${-r * .22} ${r * 2.2},0 Q${r * .22},${r * .22} 0,${r * 2.2} Q${-r * .22},${r * .22} ${-r * 2.2},0 Q${-r * .22},${-r * .22} 0,${-r * 2.2}Z" fill="#fffbe6"/><path d="M0,${-r} L0,${r * 9}" stroke="#fff5c8" stroke-width="3" opacity=".35"/></g></g>`;
  }
  function stable(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-170" width="300" height="170" fill="#5b3a24"/><rect x="-150" y="-170" width="300" height="170" fill="#000" opacity=".25"/>
      ${[-120, -60, 0, 60, 120].map(i => `<rect x="${i - 3}" y="-170" width="6" height="170" fill="#4a2e1c" opacity=".6"/>`).join('')}
      <rect x="-162" y="-176" width="14" height="176" fill="#7a5032"/><rect x="148" y="-176" width="14" height="176" fill="#7a5032"/>
      <path d="M-190,-160 L0,-228 L190,-160 L180,-150 L0,-212 L-180,-150Z" fill="#8a5d38"/><path d="M-180,-150 L0,-212 L180,-150" stroke="#d9b26a" stroke-width="6" fill="none" opacity=".7"/>
      <ellipse cx="0" cy="-4" rx="170" ry="10" fill="#d9b26a" opacity=".55"/></g>`;
  }
  function manger(x, y, s = 1, withBaby = true) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44,0 L-34,-30 M44,0 L34,-30" stroke="#7a5032" stroke-width="6" stroke-linecap="round"/><path d="M-50,-30 L50,-30 L38,-8 L-38,-8Z" fill="#8a5d38"/><path d="M-50,-30 Q-30,-44 -10,-34 Q10,-46 30,-36 Q44,-42 50,-30Z" fill="#e8c46a"/>${withBaby ? `<g transform="translate(8 -30)">${baby()}</g>` : ''}</g>`;
  }
  function city(y, c = '#c9a77a', seed = 5) {
    const r = rng(seed); let s = '';
    for (let x = -10; x < W; x += 54 + r() * 30) { const h = 40 + r() * 70, w = 44 + r() * 30; s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${mix(c, (r() - .5) * .16)}"/><rect x="${x + w * .38}" y="${y - h + 14}" width="10" height="12" rx="5" fill="#3e2b1c" opacity=".6"/>`; if (r() > .6) s += `<path d="M${x + w / 2 - 14},${y - h} A14,14 0 0 1 ${x + w / 2 + 14},${y - h}Z" fill="${mix(c, -.08)}"/>`; }
    return s;
  }
  const stone = (x, y, r = 8) => `<g transform="translate(${x} ${y})"><ellipse rx="${r}" ry="${r * .78}" fill="#a3a9b0"/><ellipse cx="${-r * .3}" cy="${-r * .3}" rx="${r * .35}" ry="${r * .22}" fill="#fff" opacity=".55"/></g>`;
  const sparkle = (x, y, s = 1, c = '#fff6c2') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="twinkle" style="animation-delay:-${(x % 3).toFixed(1)}s"><path d="M0,-10 Q1,-1 10,0 Q1,1 0,10 Q-1,1 -10,0 Q-1,-1 0,-10Z" fill="${c}"/></g></g>`;

  /* posiciona um personagem com camadas para mover (mv), pular (hop) e espelhar */
  function place(inner, x, y, s = 1, o = {}) {
    const flip = o.flip ? `<g transform="scale(-1 1)">${inner}</g>` : inner;
    const tap = o.tap ? ` data-tap="${String(o.tap).replace(/"/g, '&quot;')}"` : '';
    const shadow = o.noShadow ? '' : `<ellipse cx="0" cy="0" rx="${o.sw || 34}" ry="6" fill="#000" opacity=".16"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="mv"${o.id ? ` id="${o.id}"` : ''}>${shadow}<g class="hop"${tap}${o.noToon ? '' : ' filter="url(#toon)"'}>${flip}</g></g></g>`;
  }

  const DEFS = `<defs><filter id="toon" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.3" result="d"/><feFlood flood-color="#2a1a24" flood-opacity=".62"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="irisShade" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>`;
  return { DEFS, W, H, mix, lin, linN, rad, glowG, rng, fx, enter, person, baby, A, sky, glow, sun, moon, stars, cloud, drift, hill, ground, tree, palm, bush, flower, grass, water, rock, house, ark, rainbow, rain, rays, bigStar, stable, manger, city, stone, sparkle, place, nid };
})();
