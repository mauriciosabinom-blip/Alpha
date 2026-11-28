/* =========================================================
   PERSONAGENS — traço anime, proporções realistas, sombra em bloco (cel shading)
   Substitui ART.person mantendo as mesmas opções usadas nas histórias.
   pés em (0,0). Opções principais:
   kid, male, skin, hair, hairStyle, iris, eyeShape(round|almond|smile), lashes, freckles,
   robe, sleeve, sash, detail, outfit(tunica|longa|vestido|manto|colete|capa|pastor), mantle, stripe,
   beard(true|cor), longBeard, wrap, band, veil, helmet, armor, crown, halo, wings, glow,
   aL, aR, hold(staff|spear|hammer|sling|branch), bag, headband, flower, glasses, scarf,
   mouth(smile|open|grin|o|sad|flat), eyes(open|closed|happy), brow(angry|worried|up), sit, cls
   ========================================================= */
(() => {
  const { mix, nid, glowG } = ART;
  const f = n => +n.toFixed(1);

  /* ---------------- CABELO ---------------- */
  function hairParts(st, hr, hy, hc, o) {
    const hd = mix(hc, -.28), hl = mix(hc, .38);
    let back = '', front = '', bangs = '';
    const crown = `M${f(-hr * 1.08)},${f(hy + hr * .15)} C${f(-hr * 1.16)},${f(hy - hr * 1.3)} ${f(hr * 1.16)},${f(hy - hr * 1.3)} ${f(hr * 1.08)},${f(hy + hr * .15)}`;
    // franja em mechas pontudas: lista de [x, yPonta]
    const fringe = (tips, base = -.62) => {
      let d = `${crown} L${f(hr * 1.02)},${f(hy - hr * .1)}`;
      const pts = tips.slice().sort((a, b) => b[0] - a[0]);
      pts.forEach(([x, y], i) => {
        const nx = pts[i + 1] ? pts[i + 1][0] : -1.02;
        d += ` Q${f(hr * (x + .04))},${f(hy + hr * (y - .18))} ${f(hr * x)},${f(hy + hr * y)} Q${f(hr * ((x + nx) / 2 + .02))},${f(hy + hr * (y - .2))} ${f(hr * ((x + nx) / 2))},${f(hy + hr * base)}`;
      });
      d += ` L${f(-hr * 1.02)},${f(hy - hr * .1)}Z`;
      return d;
    };
    const shine = (y = -.72, w = .62) => `<path d="M${f(-hr * w)},${f(hy + hr * (y + .08))} Q0,${f(hy + hr * (y - .22))} ${f(hr * w)},${f(hy + hr * (y + .04))}" stroke="${hl}" stroke-width="${f(hr * .1)}" fill="none" stroke-linecap="round" stroke-dasharray="${f(hr * .42)} ${f(hr * .16)}" opacity=".75"/>`;
    const lock = (x, y0, len, w, curve = 0) => `<path d="M${f(x - w)},${f(y0)} Q${f(x - w * .6 + curve)},${f(y0 + len * .6)} ${f(x + curve * 1.4)},${f(y0 + len)} Q${f(x + w * .7 + curve)},${f(y0 + len * .55)} ${f(x + w)},${f(y0)}Z" fill="${hc}"/>`;
    const longBack = (len, wavy) => {
      const w = hr * 1.18, y0 = hy - hr * .2, y1 = hy + len;
      let edge = '';
      if (wavy) { for (let i = 0; i <= 6; i++) { const x = w - i * w * 2 / 6; edge += ` Q${f(x + w / 6)},${f(y1 + (i % 2 ? 8 : -2))} ${f(x)},${f(y1 + (i % 2 ? -4 : 6))}`; } }
      else edge = ` Q${f(w * .5)},${f(y1 + 8)} ${f(w * .3)},${f(y1)} L${f(-w * .3)},${f(y1)} Q${f(-w * .5)},${f(y1 + 8)} ${f(-w)},${f(y1 - 6)}`;
      return `<path d="M${f(-w)},${f(y0)} C${f(-w * 1.1)},${f(hy - hr * 1.4)} ${f(w * 1.1)},${f(hy - hr * 1.4)} ${f(w)},${f(y0)} L${f(w * 1.04)},${f(y1 - 6)}${edge} Z" fill="${hd}"/>`;
    };
    switch (st) {
      case 'short':
        bangs = fringe([[.78, -.08], [.42, -.22], [.05, -.16], [-.32, -.24], [-.7, -.1]]);
        back = `<path d="M${f(-hr * 1.02)},${f(hy)} Q${f(-hr * .9)},${f(hy + hr * 1.05)} 0,${f(hy + hr * .95)} Q${f(hr * .9)},${f(hy + hr * 1.05)} ${f(hr * 1.02)},${f(hy)}Z" fill="${hd}"/>`;
        break;
      case 'spiky': {
        let d = `M${f(-hr * 1.08)},${f(hy + hr * .1)}`;
        [[-1.1, -.9], [-.85, -1.05], [-.95, -1.5], [-.45, -1.2], [-.35, -1.75], [.05, -1.25], [.25, -1.8], [.5, -1.2], [.85, -1.55], [.95, -1], [1.18, -1.05], [1.08, .1]].forEach(([x, y]) => d += ` L${f(hr * x)},${f(hy + hr * y)}`);
        d += ` L${f(hr * .9)},${f(hy - hr * .05)} L${f(hr * .55)},${f(hy - hr * .35)} L${f(hr * .3)},${f(hy - hr * .05)} L${f(0)},${f(hy - hr * .42)} L${f(-hr * .3)},${f(hy - hr * .1)} L${f(-hr * .6)},${f(hy - hr * .38)} L${f(-hr * .9)},${f(hy - hr * .02)}Z`;
        bangs = d; back = `<ellipse cx="0" cy="${f(hy + hr * .4)}" rx="${f(hr * 1.02)}" ry="${f(hr * .7)}" fill="${hd}"/>`;
        break;
      }
      case 'sidepart':
        bangs = `${crown} L${f(hr * 1.04)},${f(hy - hr * .05)} Q${f(hr * .7)},${f(hy - hr * .7)} ${f(hr * .2)},${f(hy - hr * .78)} Q${f(-hr * .5)},${f(hy - hr * .65)} ${f(-hr * .95)},${f(hy + hr * .05)} Q${f(-hr * .55)},${f(hy - hr * .35)} ${f(-hr * .1)},${f(hy - hr * .42)} Q${f(-hr * .6)},${f(hy - hr * .2)} ${f(-hr * 1.04)},${f(hy + hr * .25)}Z`;
        back = `<path d="M${f(-hr * 1.02)},${f(hy)} Q0,${f(hy + hr * 1.1)} ${f(hr * 1.02)},${f(hy)}Z" fill="${hd}"/>`;
        break;
      case 'buzz':
        bangs = `${crown} Q${f(hr * .7)},${f(hy - hr * .62)} 0,${f(hy - hr * .66)} Q${f(-hr * .7)},${f(hy - hr * .62)} ${f(-hr * 1.08)},${f(hy + hr * .15)}Z`;
        break;
      case 'curly': case 'afro': {
        const R = st === 'afro' ? 1.5 : 1.12;
        let c = ''; const n = st === 'afro' ? 16 : 12;
        for (let i = 0; i < n; i++) { const a = Math.PI * (1.0 + i / (n - 1)); c += `<circle cx="${f(Math.cos(a) * hr * R * .92)}" cy="${f(hy - hr * .15 + Math.sin(a) * hr * R * .95)}" r="${f(hr * (st === 'afro' ? .42 : .36))}" fill="${hc}"/>`; }
        back = `<circle cx="0" cy="${f(hy - hr * .15)}" r="${f(hr * R)}" fill="${hd}"/>` + (st === 'afro' ? '' : `<ellipse cx="0" cy="${f(hy + hr * .5)}" rx="${f(hr * 1.1)}" ry="${f(hr * .7)}" fill="${hd}"/>`);
        front = c + [[-.55, -.62], [-.15, -.7], [.25, -.68], [.62, -.58]].map(([x, y]) => `<circle cx="${f(hr * x)}" cy="${f(hy + hr * y)}" r="${f(hr * .28)}" fill="${hc}"/>`).join('') + `<path d="M${f(-hr * .5)},${f(hy - hr * 1.02)} q${f(hr * .3)},${f(-hr * .2)} ${f(hr * .6)},0" stroke="${hl}" stroke-width="${f(hr * .12)}" fill="none" stroke-linecap="round" opacity=".7"/>`;
        bangs = `${crown} Q0,${f(hy - hr * .5)} ${f(-hr * 1.08)},${f(hy + hr * .15)}Z`;
        break;
      }
      case 'wavy': // na altura dos ombros (ex.: Jesus)
        back = longBack(hr * 1.55, true);
        bangs = `${crown} L${f(hr * 1.04)},${f(hy + hr * .3)} Q${f(hr * .85)},${f(hy - hr * .45)} ${f(hr * .08)},${f(hy - hr * .8)} L${f(-hr * .08)},${f(hy - hr * .8)} Q${f(-hr * .85)},${f(hy - hr * .45)} ${f(-hr * 1.04)},${f(hy + hr * .3)}Z`;
        front = lock(-hr * .98, hy - hr * .2, hr * 1.35, hr * .2, -2) + lock(hr * .98, hy - hr * .2, hr * 1.35, hr * .2, 2);
        break;
      case 'long': case 'longwavy':
        back = longBack(hr * 3.2, st === 'longwavy');
        bangs = fringe([[.72, -.1], [.36, -.18], [0, -.12], [-.36, -.2], [-.72, -.08]]);
        front = lock(-hr * .98, hy - hr * .1, hr * 2.1, hr * .22, -1) + lock(hr * .98, hy - hr * .1, hr * 2.1, hr * .22, 1);
        break;
      case 'bob':
        back = `<path d="M${f(-hr * 1.2)},${f(hy - hr * .2)} C${f(-hr * 1.3)},${f(hy - hr * 1.4)} ${f(hr * 1.3)},${f(hy - hr * 1.4)} ${f(hr * 1.2)},${f(hy - hr * .2)} L${f(hr * 1.2)},${f(hy + hr * 1.05)} Q0,${f(hy + hr * 1.2)} ${f(-hr * 1.2)},${f(hy + hr * 1.05)}Z" fill="${hd}"/>`;
        bangs = `${crown} L${f(hr * 1.06)},${f(hy - hr * .2)} L${f(-hr * 1.06)},${f(hy - hr * .2)}Z`;
        bangs = fringe([[.7, -.22], [.25, -.24], [-.2, -.22], [-.68, -.24]], -.35);
        front = lock(-hr * 1.04, hy - hr * .3, hr * 1.3, hr * .2, 1) + lock(hr * 1.04, hy - hr * .3, hr * 1.3, hr * .2, -1);
        break;
      case 'ponytail':
        bangs = fringe([[.7, -.12], [.3, -.22], [-.1, -.15], [-.5, -.24], [-.82, -.06]]);
        back = `<g class="sway" style="transform-origin:${f(hr * .5)}px ${f(hy - hr * .9)}px"><path d="M${f(hr * .3)},${f(hy - hr * 1.05)} C${f(hr * 1.6)},${f(hy - hr * 1.2)} ${f(hr * 1.7)},${f(hy + hr * 1.2)} ${f(hr * 1.1)},${f(hy + hr * 2.4)} C${f(hr * .95)},${f(hy + hr * 1.2)} ${f(hr * 1.05)},${f(hy - hr * .2)} ${f(hr * .1)},${f(hy - hr * .6)}Z" fill="${hd}"/></g>`;
        front = `<ellipse cx="${f(hr * .62)}" cy="${f(hy - hr * .98)}" rx="${f(hr * .16)}" ry="${f(hr * .22)}" fill="${o.accent || '#ff6f91'}"/>`;
        break;
      case 'twintails':
        bangs = fringe([[.7, -.12], [.3, -.2], [-.1, -.14], [-.5, -.22], [-.8, -.08]]);
        back = [-1, 1].map(sd => `<g class="sway" style="transform-origin:${f(sd * hr * .95)}px ${f(hy - hr * .7)}px;animation-delay:-${sd > 0 ? 1.2 : 0}s"><path d="M${f(sd * hr * .8)},${f(hy - hr * .85)} C${f(sd * hr * 1.9)},${f(hy - hr * .7)} ${f(sd * hr * 1.9)},${f(hy + hr * 1.4)} ${f(sd * hr * 1.35)},${f(hy + hr * 2.5)} C${f(sd * hr * 1.25)},${f(hy + hr * 1.3)} ${f(sd * hr * 1.2)},${f(hy - hr * .2)} ${f(sd * hr * .9)},${f(hy - hr * .4)}Z" fill="${hd}"/></g>`).join('') + `<ellipse cx="0" cy="${f(hy + hr * .4)}" rx="${f(hr * 1.02)}" ry="${f(hr * .7)}" fill="${hd}"/>`;
        front = [-1, 1].map(sd => `<circle cx="${f(sd * hr * .9)}" cy="${f(hy - hr * .78)}" r="${f(hr * .15)}" fill="${o.accent || '#ff6f91'}"/>`).join('');
        break;
      case 'braids':
        bangs = fringe([[.65, -.14], [.25, -.2], [-.15, -.14], [-.55, -.2], [-.85, -.06]]);
        back = `<ellipse cx="0" cy="${f(hy + hr * .4)}" rx="${f(hr * 1.04)}" ry="${f(hr * .75)}" fill="${hd}"/>`;
        front = [-1, 1].map(sd => { let b = ''; for (let i = 0; i < 6; i++) b += `<ellipse cx="${f(sd * hr * (1 - i * .02))}" cy="${f(hy + hr * (.3 + i * .36))}" rx="${f(hr * (.25 - i * .015))}" ry="${f(hr * .24)}" fill="${i % 2 ? hc : mix(hc, -.08)}"/>`; return b + `<rect x="${f(sd * hr * .9 - hr * .13)}" y="${f(hy + hr * 2.4)}" width="${f(hr * .26)}" height="${f(hr * .14)}" rx="2" fill="${o.accent || '#ff6f91'}"/><path d="M${f(sd * hr * .9)},${f(hy + hr * 2.52)} l${f(sd * -2)},${f(hr * .35)} m${f(sd * 2)},${f(-hr * .35)} l${f(sd * 2)},${f(hr * .35)}" stroke="${hc}" stroke-width="2.4"/>`; }).join('');
        break;
      case 'bun':
        bangs = fringe([[.7, -.18], [.25, -.26], [-.2, -.2], [-.68, -.12]], -.6);
        back = `<circle cx="0" cy="${f(hy - hr * 1.25)}" r="${f(hr * .5)}" fill="${hc}"/><path d="M${f(-hr * .3)},${f(hy - hr * 1.4)} q${f(hr * .3)},${f(-hr * .2)} ${f(hr * .55)},0" stroke="${hl}" stroke-width="2.4" fill="none" opacity=".7"/>`;
        break;
      case 'puffs':
        bangs = `${crown} Q0,${f(hy - hr * .52)} ${f(-hr * 1.08)},${f(hy + hr * .15)}Z`;
        back = [-1, 1].map(sd => `<circle cx="${f(sd * hr * .9)}" cy="${f(hy - hr * .95)}" r="${f(hr * .58)}" fill="${hc}"/><circle cx="${f(sd * hr * .78)}" cy="${f(hy - hr * 1.12)}" r="${f(hr * .2)}" fill="${hl}" opacity=".35"/>`).join('');
        break;
      case 'pixie':
        bangs = `${crown} L${f(hr * 1.04)},${f(hy + hr * .2)} Q${f(hr * .6)},${f(hy - hr * .55)} ${f(-hr * .2)},${f(hy - hr * .7)} Q${f(-hr * .3)},${f(hy - hr * .2)} ${f(-hr * .75)},${f(hy - hr * .05)} Q${f(-hr * .9)},${f(hy - hr * .35)} ${f(-hr * 1.06)},${f(hy + hr * .3)}Z`;
        back = `<path d="M${f(-hr * 1.04)},${f(hy)} Q0,${f(hy + hr * 1.1)} ${f(hr * 1.04)},${f(hy)}Z" fill="${hd}"/>`;
        break;
      case 'bald':
        front = `<path d="M${f(-hr * 1.02)},${f(hy + hr * .2)} Q${f(-hr * 1.08)},${f(hy - hr * .35)} ${f(-hr * .78)},${f(hy - hr * .55)} L${f(-hr * .86)},${f(hy + hr * .3)}Z M${f(hr * 1.02)},${f(hy + hr * .2)} Q${f(hr * 1.08)},${f(hy - hr * .35)} ${f(hr * .78)},${f(hy - hr * .55)} L${f(hr * .86)},${f(hy + hr * .3)}Z" fill="${hc}"/>`;
        break;
      default: // 'none', 'wrap', 'veil', capacete: só a franja curta por baixo
        bangs = fringe([[.6, -.38], [.2, -.45], [-.2, -.4], [-.6, -.45]], -.62);
    }
    const sh = bangs && st !== 'buzz' && st !== 'wavy' ? shine() : '';
    return { back, bangs, front, shine: sh, hd };
  }

  /* ---------------- OLHOS ---------------- */
  function eyesSVG(o, hr, hy, male, k) {
    const mode = o.eyes || 'open', shape = o.eyeShape || (male && !k && !o.gentle ? 'almond' : 'round');
    const ew = hr * (shape === 'almond' ? .29 : .27), eh = shape === 'almond' ? hr * .17 : hr * .3, ey = hy + hr * .24, ir = o.iris || '#6b3e1f';
    const lid = '#1d130e';
    if (mode === 'closed' || shape === 'smile' && mode === 'open' && false) return [-1, 1].map(sd => { const ex = sd * hr * .42; return `<path d="M${f(ex - ew)},${f(ey)} Q${f(ex)},${f(ey + eh * .9)} ${f(ex + ew)},${f(ey)}" stroke="${lid}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }).join('');
    if (mode === 'happy' || shape === 'smile') return [-1, 1].map(sd => { const ex = sd * hr * .42; return `<path d="M${f(ex - ew)},${f(ey + eh * .3)} Q${f(ex)},${f(ey - eh * 1.2)} ${f(ex + ew)},${f(ey + eh * .3)}" stroke="${lid}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; }).join('');
    const one = sd => {
      const ex = sd * hr * .42, cid = nid('k'), gid = nid('i');
      const sclera = shape === 'almond'
        ? `M${f(ex - sd * ew)},${f(ey + eh * .25)} Q${f(ex - sd * ew * .2)},${f(ey - eh * 1.25)} ${f(ex + sd * ew * 1.05)},${f(ey - eh * .25)} Q${f(ex + sd * ew * .3)},${f(ey + eh * 1.15)} ${f(ex - sd * ew)},${f(ey + eh * .25)}Z`
        : `M${f(ex - ew)},${f(ey)} C${f(ex - ew)},${f(ey - eh * 1.35)} ${f(ex + ew)},${f(ey - eh * 1.35)} ${f(ex + ew)},${f(ey)} C${f(ex + ew)},${f(ey + eh * 1.15)} ${f(ex - ew)},${f(ey + eh * 1.15)} ${f(ex - ew)},${f(ey)}Z`;
      const ix = ex - sd * ew * .06, iy = ey + eh * .12, irx = ew * (shape === 'almond' ? .55 : .66), iry = eh * (shape === 'almond' ? 1.15 : 1.05);
      let s = `<defs><clipPath id="${cid}"><path d="${sclera}"/></clipPath><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(ir, -.55)}"/><stop offset=".5" stop-color="${ir}"/><stop offset="1" stop-color="${mix(ir, .4)}"/></linearGradient></defs>`;
      s += `<path d="${sclera}" fill="#fff"/><g clip-path="url(#${cid})"><path d="${sclera}" fill="#d9e2f2" transform="translate(0 ${f(-eh * .55)})" opacity=".0"/><rect x="${f(ex - ew * 1.2)}" y="${f(ey - eh * 1.4)}" width="${f(ew * 2.4)}" height="${f(eh * .55)}" fill="#cfd8ea" opacity=".6"/>
        <ellipse cx="${f(ix)}" cy="${f(iy)}" rx="${f(irx)}" ry="${f(iry)}" fill="url(#${gid})"/><ellipse cx="${f(ix)}" cy="${f(iy + iry * .05)}" rx="${f(irx * .46)}" ry="${f(iry * .5)}" fill="#120a06"/>
        <ellipse cx="${f(ix + irx * .38)}" cy="${f(iy - iry * .42)}" rx="${f(irx * .36)}" ry="${f(iry * .3)}" fill="#fff"/><circle cx="${f(ix - irx * .4)}" cy="${f(iy + iry * .5)}" r="${f(irx * .17)}" fill="#fff" opacity=".9"/></g>`;
      // pálpebra superior (traço grosso de anime)
      if (shape === 'almond') s += `<path d="M${f(ex - sd * ew * 1.1)},${f(ey + eh * .2)} Q${f(ex - sd * ew * .2)},${f(ey - eh * 1.4)} ${f(ex + sd * ew * 1.15)},${f(ey - eh * .35)}" stroke="${lid}" stroke-width="${f(hr * .085)}" fill="none" stroke-linecap="round"/>`;
      else {
        s += `<path d="M${f(ex - ew * 1.08)},${f(ey - eh * .05)} C${f(ex - ew)},${f(ey - eh * 1.5)} ${f(ex + ew)},${f(ey - eh * 1.5)} ${f(ex + ew * 1.1)},${f(ey - eh * .15)}" stroke="${lid}" stroke-width="${f(hr * (o.lashes ? .085 : .065))}" fill="none" stroke-linecap="round"/>`;
        if (o.lashes) s += `<path d="M${f(ex + sd * ew * .95)},${f(ey - eh * .55)} L${f(ex + sd * ew * 1.45)},${f(ey - eh * 1.05)} L${f(ex + sd * ew * 1.12)},${f(ey - eh * .1)}Z" fill="${lid}"/>`;
        s += `<path d="M${f(ex + sd * ew * .2)},${f(ey + eh * 1.08)} Q${f(ex + sd * ew * .75)},${f(ey + eh * .98)} ${f(ex + sd * ew * .98)},${f(ey + eh * .45)}" stroke="${lid}" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>`;
      }
      if (o.gentle) s += `<path d="M${f(ex - ew * 1.35)},${f(ey + eh * 1.5)} Q${f(ex)},${f(ey + eh * .05)} ${f(ex + ew * 1.35)},${f(ey + eh * 1.5)}Z" fill="${o.skin || '#e0ab84'}"/><path d="M${f(ex - ew * .9)},${f(ey + eh * .95)} Q${f(ex)},${f(ey + eh * .3)} ${f(ex + ew * .9)},${f(ey + eh * .95)}" stroke="${mix(o.skin || '#e0ab84', -.35)}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
      return s;
    };
    return `<g class="blink" style="animation-delay:${(Math.random() * 4).toFixed(2)}s;transform-origin:0px ${f(ey)}px">${one(-1)}${one(1)}</g>`;
  }

  /* ---------------- PERSONAGEM ---------------- */
  function person(o = {}) {
    const k = !!o.kid, male = o.male ?? (!!o.beard && !k);
    const S = k ? 1.02 : .96;
    const gentle = !!o.gentle;
    const hr = gentle ? 23.5 : 21;
    const sh = k ? -80 : male ? -124 : -118;
    const hy = sh - (k ? 8 : 11) - hr * 1.15;
    const skin = o.skin || '#d9a27c', sk2 = mix(skin, -.16), sk3 = mix(skin, -.3);
    const robe = o.robe || '#5b7fc7', rb2 = mix(robe, -.2), rb3 = mix(robe, -.34);
    const hair = o.hair || '#3a2418';
    const style = o.hairStyle || (o.veil ? 'veil' : o.wrap ? 'wrap' : 'short');
    const outfit = o.outfit || (o.mantle ? 'manto' : (male || (k && o.male)) ? 'tunica' : 'longa');
    const shW = k ? (male ? 15 : 14) : male ? 23 : 17.5;
    const wy = sh + (k ? 30 : 44), wW = k ? 13 : male ? 18 : 13;
    let hem, hW;
    if (o.sit) { hem = wy + (k ? 22 : 30); hW = (k ? 24 : 32); }
    else if (o.armor) { hem = wy + 36; hW = male ? 22 : 18; }
    else if (outfit === 'tunica' || outfit === 'colete' || outfit === 'pastor') { hem = k ? -28 : -46; hW = k ? 19 : 25; }
    else if (outfit === 'vestido') { hem = k ? -16 : -14; hW = k ? 27 : 34; }
    else { hem = -7; hW = k ? 22 : male ? 27 : 32; }
    const armLen = k ? 36 : male ? 52 : 48, armW = k ? 9.5 : male ? 12 : 10;
    const sleeve = o.sleeve || robe;
    const detail = o.detail || o.mantle || o.sash || mix(robe, -.3);
    const L = `stroke-linejoin="round"`;
    let back = '', body = '', defs = '';

    if (o.glow) { const g = glowG(o.glow, .7); defs += g.d; back += `<g class="pulse"><circle cx="0" cy="${f(hy + 30)}" r="${o.glowR || 120}" fill="${g.u}"/></g>`; }
    if (o.wings) {
      const w = s => `<path d="M${s * 8},${sh + 10} C${s * 50},${sh - 66} ${s * 108},${sh - 44} ${s * 100},${sh + 18} C${s * 92},${sh + 52} ${s * 46},${sh + 74} ${s * 10},${sh + 46}Z" fill="#fff"/>
        ${[0, 1, 2].map(i => `<path d="M${s * (24 + i * 4)},${sh + 38 + i * 6} C${s * (56 + i * 6)},${sh + 26 + i * 8} ${s * (78 + i * 4)},${sh + 8 + i * 10} ${s * (90 - i * 4)},${sh - 10 + i * 14}" stroke="#d9e2ff" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}`;
      back += `<g class="flap" style="transform-origin:0px ${sh + 16}px">${w(-1)}${w(1)}</g>`;
    }
    // capa por trás
    if (outfit === 'capa') back += `<path d="M${-shW + 2},${sh + 2} Q${-shW - 18},${f((sh + hem) / 2)} ${-hW - 10},${hem + 4} L${hW + 10},${hem + 4} Q${shW + 18},${f((sh + hem) / 2)} ${shW - 2},${sh + 2}Z" fill="${mix(detail, -.15)}"/>`;
    const hp = hairParts(style, hr, hy, hair, o);
    back += hp.back;
    if (style === 'veil') back += `<path d="M${f(-hr * 1.3)},${f(hy - hr * .5)} Q${f(-hr * 1.6)},${f(hy + hr * 2)} ${-shW - 14},${sh + 46} L${shW + 14},${sh + 46} Q${f(hr * 1.6)},${f(hy + hr * 2)} ${f(hr * 1.3)},${f(hy - hr * .5)}Z" fill="${mix(o.veil, -.16)}"/>`;
    if (style === 'wrap') back += `<path d="M${f(-hr * 1.28)},${f(hy - hr * .4)} Q${f(-hr * 1.45)},${f(hy + hr * 1.4)} ${-shW - 6},${sh + 16} L${shW + 6},${sh + 16} Q${f(hr * 1.45)},${f(hy + hr * 1.4)} ${f(hr * 1.28)},${f(hy - hr * .4)}Z" fill="${mix(o.wrap, -.16)}"/>`;

    /* pernas e pés */
    const shoe = o.shoe || '#6b4426';
    const legTop = Math.min(hem + 6, -6);
    if (!o.sit) {
      if (hem < -12) {
        [-1, 1].forEach(sd => {
          const lx = sd * (k ? 6.5 : male ? 9 : 7.5), lw = k ? 8 : male ? 10.5 : 9;
          body += `<path d="M${f(lx - lw / 2)},${legTop} L${f(lx - lw / 2 + sd * .5)},-5 L${f(lx + lw / 2 + sd * .5)},-5 L${f(lx + lw / 2)},${legTop}Z" fill="${sd > 0 ? sk2 : skin}"/>`;
          body += `<path d="M${f(lx - lw / 2 - .5)},-14 L${f(lx + lw / 2 + .5)},-18 M${f(lx - lw / 2 - .5)},-22 L${f(lx + lw / 2 + .5)},-26" stroke="${mix(shoe, .1)}" stroke-width="2.2"/>`;
        });
      }
      [-1, 1].forEach(sd => { const fx = sd * (k ? 7 : male ? 10 : 8.5); body += `<path d="M${f(fx - 6 - (sd < 0 ? 3 : 0))},-1 Q${f(fx)},-9 ${f(fx + 6 + (sd > 0 ? 3 : 0))},-1 Q${f(fx)},2 ${f(fx - 6 - (sd < 0 ? 3 : 0))},-1Z" fill="${shoe}"/>`; });
    } else {
      [-1, 1].forEach(sd => body += `<ellipse cx="${sd * 11}" cy="${hem + 3}" rx="${k ? 7 : 9}" ry="4.6" fill="${shoe}"/>`);
    }

    /* roupa (cel shading: base + bloco de sombra + dobras) */
    const garment = `M${-shW},${sh} C${-shW - 3},${sh + 14} ${-wW - 2},${wy - 10} ${-wW},${wy} L${-hW},${hem} Q0,${hem + 5} ${hW},${hem} L${wW},${wy} C${wW + 2},${wy - 10} ${shW + 3},${sh + 14} ${shW},${sh} Q0,${sh - 5} ${-shW},${sh}Z`;
    const gc = nid('g');
    defs += `<clipPath id="${gc}"><path d="${garment}"/></clipPath>`;
    body += `<path d="${garment}" fill="${robe}"/>`;
    body += `<g clip-path="url(#${gc})"><path d="M${f(shW * .3)},${sh - 10} C${f(shW * .1)},${wy - 6} ${f(wW * .5)},${wy + 10} ${f(hW * .25)},${hem + 10} L${hW + 20},${hem + 10} L${hW + 20},${sh - 10}Z" fill="${rb2}" opacity=".85"/>
      <path d="M${-shW},${sh - 2} L${shW},${sh - 2} L${shW},${sh + 4} Q0,${sh + 10} ${-shW},${sh + 4}Z" fill="${rb3}" opacity=".35"/>
      ${outfit === 'vestido' ? `<path d="M${-hW},${hem - 7} Q0,${hem - 2} ${hW},${hem - 7} L${hW + 4},${hem + 6} L${-hW - 4},${hem + 6}Z" fill="${detail}"/>` : ''}
      <path d="M${-wW * .5},${wy + 6} Q${-hW * .45},${f((wy + hem) / 2)} ${-hW * .6},${hem} M${wW * .2},${wy + 8} Q${hW * .15},${f((wy + hem) / 2)} ${hW * .2},${hem}" stroke="${rb3}" stroke-width="1.6" fill="none" opacity=".5"/></g>`;
    // gola
    body += `<path d="M${k ? -5 : -7},${sh - 3} L0,${sh + (k ? 7 : 10)} L${k ? 5 : 7},${sh - 3}Z" fill="${sk2}"/>`;
    if (o.stripe) body += `<g clip-path="url(#${gc})"><rect x="-4" y="${sh}" width="8" height="${-sh}" fill="${o.stripe}" opacity=".9"/></g>`;
    // colete / pastor
    if (outfit === 'colete' || outfit === 'pastor') {
      const vc = outfit === 'pastor' ? '#efe6d2' : detail, vy = wy + (k ? 10 : 16);
      [-1, 1].forEach(sd => {
        body += `<path d="M${sd * shW},${sh} L${sd * 4},${sh + 2} L${sd * 6},${vy} L${sd * (wW + 4)},${vy + 2} L${sd * (shW + 2)},${sh + 8}Z" fill="${vc}"/>`;
        if (outfit === 'pastor') for (let i = 0; i < 4; i++) body += `<circle cx="${sd * (6 + i * 3.5)}" cy="${vy + 1}" r="2.6" fill="${vc}"/>`;
      });
    }
    // armadura
    if (o.armor) {
      const a = '#b9893f';
      body += `<path d="M${-shW - 3},${sh - 2} L${shW + 3},${sh - 2} L${shW},${wy + 8} Q0,${wy + 16} ${-shW},${wy + 8}Z" fill="${a}"/><path d="M${f(shW * .2)},${sh - 2} L${shW + 3},${sh - 2} L${shW},${wy + 8} Q${f(shW * .5)},${wy + 12} ${f(shW * .2)},${wy + 12}Z" fill="${mix(a, -.2)}"/>`;
      for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) body += `<path d="M${c * 8 - 4},${sh + 8 + r * 11} q4,6 8,0" stroke="${mix(a, -.38)}" stroke-width="1.5" fill="none"/>`;
      for (let i = -3; i <= 3; i++) body += `<rect x="${i * 7.5 - 3.4}" y="${wy + 12}" width="6.8" height="26" rx="2" fill="${i > 0 ? mix(a, -.22) : mix(a, -.1)}"/>`;
    }
    // faixa / cinto
    if (o.sash && !o.armor) body += `<path d="M${-wW - 2},${wy - 4} Q0,${wy} ${wW + 2},${wy - 4} L${wW + 2},${wy + 4} Q0,${wy + 8} ${-wW - 2},${wy + 4}Z" fill="${o.sash}"/><path d="M${wW - 4},${wy + 4} l3,14 l5,-1 l-2,-13Z" fill="${mix(o.sash, -.15)}"/>`;
    // manto atravessado
    if (outfit === 'manto') {
      const mc = detail;
      body += `<path d="M${-shW - 2},${sh - 2} Q${-shW + 8},${sh - 6} ${-shW + 18},${sh - 4} L${hW * .7},${f(wy + (hem - wy) * .55)} L${hW * .5},${f(wy + (hem - wy) * .85)} Q${-4},${wy} ${-shW - 2},${sh - 2}Z" fill="${mc}"/>
        <path d="M${-shW + 18},${sh - 4} L${hW * .7},${f(wy + (hem - wy) * .55)} L${hW * .58},${f(wy + (hem - wy) * .7)} Q${0},${wy - 6} ${-shW + 10},${sh}Z" fill="${mix(mc, -.22)}"/>`;
    }
    if (outfit === 'capa') body += `<circle cx="0" cy="${sh + 2}" r="3.6" fill="#f2c14e"/>`;
    if (o.bag) body += `<path d="M${-shW + 3},${sh + 1} L${shW - 1},${wy + 4}" stroke="${mix(o.bag, -.25)}" stroke-width="3.6"/><path d="M${shW - 12},${wy - 2} h20 v14 q-10,5 -20,0Z" fill="${o.bag}"/><path d="M${shW - 12},${wy - 2} h20 v6 q-10,4 -20,0Z" fill="${mix(o.bag, -.18)}"/>`;
    if (o.scarf) body += `<path d="M${-shW + 2},${sh - 2} Q0,${sh + 9} ${shW - 2},${sh - 2} L${shW - 4},${sh + 5} Q0,${sh + 15} ${-shW + 4},${sh + 5}Z" fill="${o.scarf}"/><path d="M${6},${sh + 8} l3,16 l6,-2 l-3,-14Z" fill="${mix(o.scarf, -.15)}"/>`;

    /* braços */
    const handAt = (px, py) => [px, py + armLen];
    const item = side => {
      if (side < 0 || !o.hold) return '';
      const px = side * (shW - 4), [, hY] = handAt(px, sh + 5);
      switch (o.hold) {
        case 'staff': return `<path d="M${px},${hY + 40} L${px},${hY - 74} q0,-18 -15,-18 q-12,0 -12,12" stroke="#8a5a34" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${px + 1.5},${hY + 38} L${px + 1.5},${hY - 70}" stroke="#b07a48" stroke-width="1.6"/>`;
        case 'spear': return `<path d="M${px},${hY + 56} L${px},${hY - 140}" stroke="#7a5230" stroke-width="7" stroke-linecap="round"/><path d="M${px - 8},${hY - 136} L${px},${hY - 174} L${px + 8},${hY - 136}Z" fill="#cfd6de"/><path d="M${px},${hY - 174} L${px + 8},${hY - 136} L${px},${hY - 140}Z" fill="#9aa5b1"/>`;
        case 'hammer': return `<path d="M${px},${hY + 2} L${px + 2},${hY + 32}" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><rect x="${px - 10}" y="${hY + 28}" width="22" height="11" rx="2" fill="#7d8792"/>`;
        case 'sling': return `<path d="M${px},${hY} q-6,20 0,30 q10,6 9,-6 q-1,-15 -9,-24" stroke="#8b6a45" stroke-width="2.4" fill="none"/><circle cx="${px + 2}" cy="${hY + 26}" r="4.6" fill="#9aa1a8"/>`;
        case 'branch': return `<path d="M${px},${hY} l14,-22" stroke="#6b8f3a" stroke-width="3"/><ellipse cx="${px + 10}" cy="${hY - 16}" rx="7" ry="3" fill="#7fb24a" transform="rotate(-50 ${px + 10} ${hY - 16})"/>`;
        default: return '';
      }
    };
    const arm = (side, a) => {
      const px = side * (shW - 4), py = sh + 5, ang = side < 0 ? a : -a;
      const sl = outfit === 'vestido' ? armLen * .3 : armLen * .74, sc = side > 0 ? mix(sleeve, -.16) : sleeve;
      const skinArm = side > 0 ? sk2 : skin;
      const cuff = outfit === 'vestido' ? 0 : 2.2;
      return `<g class="arm arm${side < 0 ? 'L' : 'R'}" transform="rotate(${ang})" style="transform-origin:${px}px ${py}px">
        ${item(side)}
        <rect x="${f(px - armW * .42)}" y="${py}" width="${f(armW * .84)}" height="${armLen - 4}" rx="${f(armW * .42)}" fill="${skinArm}"/>
        <path d="M${f(px - armW / 2)},${py - 7} Q${px},${py - 11} ${f(px + armW / 2)},${py - 7} L${f(px + armW / 2 + cuff)},${f(py + sl)} Q${px},${f(py + sl + 3)} ${f(px - armW / 2 - cuff)},${f(py + sl)}Z" fill="${sc}"/>
        <path d="M${f(px - armW * .5)},${py + armLen - 6} Q${f(px - armW * .62)},${py + armLen + 4} ${px},${py + armLen + 5} Q${f(px + armW * .66)},${py + armLen + 3} ${f(px + armW * .5)},${py + armLen - 6}Z" fill="${skinArm}"/>
        <path d="M${f(px + side * armW * .45)},${py + armLen - 4} q${side * 3},2 ${side * 1},6" stroke="${sk3}" stroke-width="1.2" fill="none" opacity=".6"/></g>`;
    };
    const aL = o.aL ?? 6, aR = o.aR ?? 6;

    /* cabeça */
    const neckW = k ? 9 : male ? 13 : 9.5;
    let head = `<rect x="${f(-neckW / 2)}" y="${f(hy + hr * .8)}" width="${neckW}" height="${f(sh - hy - hr * .8 + 4)}" fill="${skin}"/><path d="M${f(-neckW / 2)},${f(hy + hr * .95)} L${f(neckW / 2)},${f(hy + hr * .95)} L${f(neckW / 2)},${f(hy + hr * 1.35)} Q0,${f(hy + hr * 1.55)} ${f(-neckW / 2)},${f(hy + hr * 1.35)}Z" fill="${sk3}" opacity=".55"/>`;
    // orelhas
    head += [-1, 1].map(sd => `<ellipse cx="${f(sd * hr * .98)}" cy="${f(hy + hr * .22)}" rx="${f(hr * .17)}" ry="${f(hr * .27)}" fill="${sd > 0 ? sk2 : skin}"/><path d="M${f(sd * hr * .98)},${f(hy + hr * .1)} q${f(sd * hr * .08)},${f(hr * .1)} 0,${f(hr * .24)}" stroke="${sk3}" stroke-width="1.2" fill="none"/>`).join('');
    // rosto
    const face = male && !k
      ? `M0,${f(hy - hr)} C${f(hr * .62)},${f(hy - hr)} ${f(hr)},${f(hy - hr * .55)} ${f(hr)},${f(hy + hr * .05)} L${f(hr * .94)},${f(hy + hr * .58)} L${f(hr * .58)},${f(hy + hr * 1.02)} Q${f(hr * .32)},${f(hy + hr * 1.2)} 0,${f(hy + hr * 1.2)} Q${f(-hr * .32)},${f(hy + hr * 1.2)} ${f(-hr * .58)},${f(hy + hr * 1.02)} L${f(-hr * .94)},${f(hy + hr * .58)} L${f(-hr)},${f(hy + hr * .05)} C${f(-hr)},${f(hy - hr * .55)} ${f(-hr * .62)},${f(hy - hr)} 0,${f(hy - hr)}Z`
      : `M0,${f(hy - hr)} C${f(hr * .62)},${f(hy - hr)} ${f(hr)},${f(hy - hr * .55)} ${f(hr)},${f(hy + hr * .05)} C${f(hr)},${f(hy + hr * .55)} ${f(hr * .55)},${f(hy + hr * 1)} 0,${f(hy + hr * 1.15)} C${f(-hr * .55)},${f(hy + hr * 1)} ${f(-hr)},${f(hy + hr * .55)} ${f(-hr)},${f(hy + hr * .05)} C${f(-hr)},${f(hy - hr * .55)} ${f(-hr * .62)},${f(hy - hr)} 0,${f(hy - hr)}Z`;
    const fc = nid('f');
    defs += `<clipPath id="${fc}"><path d="${face}"/></clipPath>`;
    head += `<path d="${face}" fill="${skin}"/>`;
    head += `<g clip-path="url(#${fc})"><path d="M${f(hr * .55)},${f(hy - hr)} C${f(hr * .95)},${f(hy - hr * .3)} ${f(hr * .92)},${f(hy + hr * .6)} ${f(hr * .35)},${f(hy + hr * 1.25)} L${f(hr * 1.4)},${f(hy + hr * 1.3)} L${f(hr * 1.4)},${f(hy - hr)}Z" fill="${sk2}" opacity=".38"/>
      ${hp.bangs ? `<path d="${hp.bangs}" fill="${sk3}" opacity=".45" transform="translate(${f(hr * .05)} ${f(hr * .16)})"/>` : ''}</g>`;
    // barba
    const bc = o.beard === true ? hair : o.beard;
    if (bc) {
      const Lb = o.longBeard ? hr * 1.1 : 0;
      head += `<path d="M${f(-hr * .99)},${f(hy + hr * .05)} L${f(-hr * .94)},${f(hy + hr * .58)} L${f(-hr * .58)},${f(hy + hr * 1.05 + Lb * .5)} Q${f(-hr * .3)},${f(hy + hr * (gentle ? 1.3 : 1.5) + Lb)} 0,${f(hy + hr * (gentle ? 1.34 : 1.55) + Lb)} Q${f(hr * .3)},${f(hy + hr * (gentle ? 1.3 : 1.5) + Lb)} ${f(hr * .58)},${f(hy + hr * 1.05 + Lb * .5)} L${f(hr * .94)},${f(hy + hr * .58)} L${f(hr * .99)},${f(hy + hr * .05)} L${f(hr * .8)},${f(hy + hr * .35)} Q${f(hr * .5)},${f(hy + hr * .62)} ${f(hr * .3)},${f(hy + hr * .62)} Q0,${f(hy + hr * .55)} ${f(-hr * .3)},${f(hy + hr * .62)} Q${f(-hr * .5)},${f(hy + hr * .62)} ${f(-hr * .8)},${f(hy + hr * .35)}Z" fill="${bc}"/>
        <path d="M${f(hr * .2)},${f(hy + hr * .9)} Q${f(hr * .45)},${f(hy + hr * 1.2 + Lb * .8)} ${f(hr * .05)},${f(hy + hr * (gentle ? 1.3 : 1.5) + Lb)} Q${f(hr * .7)},${f(hy + hr * 1.2 + Lb * .6)} ${f(hr * .85)},${f(hy + hr * .55)}Z" fill="${mix(bc, -.22)}"/>
        <path d="M${f(-hr * .45)},${f(hy + hr * .7)} Q${f(-hr * .2)},${f(hy + hr * .52)} 0,${f(hy + hr * .62)} Q${f(hr * .2)},${f(hy + hr * .52)} ${f(hr * .45)},${f(hy + hr * .7)} Q${f(hr * .2)},${f(hy + hr * .72)} 0,${f(hy + hr * .68)} Q${f(-hr * .2)},${f(hy + hr * .72)} ${f(-hr * .45)},${f(hy + hr * .7)}Z" fill="${mix(bc, -.12)}"/>`;
      if (o.longBeard) head += `<path d="M${f(-hr * .2)},${f(hy + hr * 1.3)} q2,${f(hr * .6)} -2,${f(hr * 1.1)} M${f(hr * .15)},${f(hy + hr * 1.2)} q-2,${f(hr * .6)} 2,${f(hr * 1.2)}" stroke="${mix(bc, -.2)}" stroke-width="1.4" fill="none"/>`;
    }
    // olhos, nariz, boca
    head += eyesSVG(o, hr, hy, male, k);
    head += `<path d="M${f(hr * .04)},${f(hy + hr * .42)} L${f(-hr * .07)},${f(hy + hr * .58)} L${f(hr * .06)},${f(hy + hr * .6)}" stroke="${sk3}" stroke-width="${male && !k ? 1.6 : 1.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (!male || k || gentle) head += [-1, 1].map(sd => `<ellipse cx="${f(sd * hr * .56)}" cy="${f(hy + hr * .62)}" rx="${f(hr * .18)}" ry="${f(hr * .09)}" fill="#ff7a6a" opacity="${gentle ? .28 : male ? .18 : .32}"/>${male ? '' : `<path d="M${f(sd * hr * .56 - 3)},${f(hy + hr * .66)} l1.6,-3 M${f(sd * hr * .56)},${f(hy + hr * .66)} l1.6,-3 M${f(sd * hr * .56 + 3)},${f(hy + hr * .66)} l1.6,-3" stroke="#ff7a6a" stroke-width="1" opacity=".55"/>`}`).join('');
    if (o.freckles) head += [[-.62, .45], [-.5, .52], [-.68, .55], [.62, .45], [.5, .52], [.68, .55]].map(([x, y]) => `<circle cx="${f(hr * x)}" cy="${f(hy + hr * y)}" r=".9" fill="${sk3}"/>`).join('');
    const my = hy + hr * .8, mc = '#6e2a20', mw = hr * (male && !k ? .26 : .22);
    const mouths = {
      smile: `<path d="M${f(-mw)},${f(my - 1)} Q0,${f(my + 4)} ${f(mw)},${f(my - 1)}" stroke="${mc}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      open: `<path d="M${f(-mw)},${f(my - 1.5)} Q0,${f(my + 8)} ${f(mw)},${f(my - 1.5)}Z" fill="${mc}"/><path d="M${f(-mw * .5)},${f(my + 2.5)} Q0,${f(my + 1)} ${f(mw * .5)},${f(my + 2.5)} Q0,${f(my + 5)} ${f(-mw * .5)},${f(my + 2.5)}Z" fill="#e56b5d"/>`,
      grin: `<path d="M${f(-mw * 1.4)},${f(my - 2)} Q0,${f(my + 10)} ${f(mw * 1.4)},${f(my - 2)}Z" fill="${mc}"/><path d="M${f(-mw * 1.2)},${f(my - 1.4)} L${f(mw * 1.2)},${f(my - 1.4)} L${f(mw)},${f(my + 1.2)} L${f(-mw)},${f(my + 1.2)}Z" fill="#fff"/>`,
      o: `<ellipse cx="0" cy="${f(my + 1)}" rx="${f(mw * .45)}" ry="${f(mw * .6)}" fill="${mc}"/>`,
      sad: `<path d="M${f(-mw)},${f(my + 2)} Q0,${f(my - 2.5)} ${f(mw)},${f(my + 2)}" stroke="${mc}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      flat: `<path d="M${f(-mw * .8)},${f(my + .5)} L${f(mw * .8)},${f(my + .5)}" stroke="${mc}" stroke-width="1.8" stroke-linecap="round"/>`,
    };
    head += gentle && !o.mouth ? `<path d="M${f(-mw * 1.5)},${f(my - 2.5)} Q0,${f(my + 11)} ${f(mw * 1.5)},${f(my - 2.5)} Q0,${f(my + 1)} ${f(-mw * 1.5)},${f(my - 2.5)}Z" fill="#8e3a2e"/><path d="M${f(-mw * 1.3)},${f(my - 1.6)} Q0,${f(my + 1.2)} ${f(mw * 1.3)},${f(my - 1.6)} L${f(mw * 1.1)},${f(my + 1.6)} Q0,${f(my + 3.4)} ${f(-mw * 1.1)},${f(my + 1.6)}Z" fill="#fff"/><path d="M${f(-mw * .7)},${f(my + 6)} Q0,${f(my + 4)} ${f(mw * .7)},${f(my + 6)} Q0,${f(my + 8.5)} ${f(-mw * .7)},${f(my + 6)}Z" fill="#e56b5d"/>` : mouths[o.mouth || 'smile'];
    // cabelo da frente
    if (hp.bangs && !['wrap', 'helmet'].includes(style) && !o.helmet) head += `<path d="${hp.bangs}" fill="${hair}"/>${hp.shine}`;
    head += hp.front;
    // véu, turbante, capacete, coroa...
    if (style === 'veil') head += `<path d="M${f(-hr * 1.32)},${f(hy + hr * .4)} C${f(-hr * 1.4)},${f(hy - hr * 1.55)} ${f(hr * 1.4)},${f(hy - hr * 1.55)} ${f(hr * 1.32)},${f(hy + hr * .4)} L${f(hr * 1.08)},${f(hy - hr * .05)} C${f(hr * 1.05)},${f(hy - hr * 1.05)} ${f(-hr * 1.05)},${f(hy - hr * 1.05)} ${f(-hr * 1.08)},${f(hy - hr * .05)}Z" fill="${o.veil}"/><path d="M${f(hr * .2)},${f(hy - hr * 1.12)} C${f(hr * 1)},${f(hy - hr * 1.05)} ${f(hr * 1.3)},${f(hy - hr * .4)} ${f(hr * 1.32)},${f(hy + hr * .4)} L${f(hr * 1.12)},${f(hy)} C${f(hr * 1.05)},${f(hy - hr * .8)} ${f(hr * .7)},${f(hy - hr * 1)} ${f(hr * .2)},${f(hy - hr * 1.02)}Z" fill="${mix(o.veil, -.2)}"/>`;
    if (style === 'wrap') head += `<path d="M${f(-hr * 1.25)},${f(hy + hr * .3)} C${f(-hr * 1.35)},${f(hy - hr * 1.6)} ${f(hr * 1.35)},${f(hy - hr * 1.6)} ${f(hr * 1.25)},${f(hy + hr * .3)} L${f(hr * 1.02)},${f(hy - hr * .35)} Q0,${f(hy - hr * .75)} ${f(-hr * 1.02)},${f(hy - hr * .35)}Z" fill="${o.wrap}"/><path d="M${f(hr * .3)},${f(hy - hr * 1.18)} C${f(hr * 1)},${f(hy - hr * 1.1)} ${f(hr * 1.3)},${f(hy - hr * .5)} ${f(hr * 1.25)},${f(hy + hr * .3)} L${f(hr * 1.02)},${f(hy - hr * .35)} Q${f(hr * .7)},${f(hy - hr * .6)} ${f(hr * .3)},${f(hy - hr * .68)}Z" fill="${mix(o.wrap, -.18)}"/><path d="M${f(-hr * 1.08)},${f(hy - hr * .45)} Q0,${f(hy - hr * 1)} ${f(hr * 1.08)},${f(hy - hr * .45)}" stroke="${o.band || mix(o.wrap, -.35)}" stroke-width="${f(hr * .22)}" fill="none"/>`;
    if (o.helmet) head += `<path d="M${f(-hr * 1.14)},${f(hy - hr * .1)} C${f(-hr * 1.2)},${f(hy - hr * 1.5)} ${f(hr * 1.2)},${f(hy - hr * 1.5)} ${f(hr * 1.14)},${f(hy - hr * .1)}Z" fill="#b9893f"/><path d="M${f(hr * .3)},${f(hy - hr * 1.17)} C${f(hr * 1)},${f(hy - hr * 1.05)} ${f(hr * 1.2)},${f(hy - hr * .6)} ${f(hr * 1.14)},${f(hy - hr * .1)} L${f(hr * .5)},${f(hy - hr * .1)}Z" fill="#9a6f2e"/><path d="M${f(-hr * 1.16)},${f(hy - hr * .12)} L${f(hr * 1.16)},${f(hy - hr * .12)}" stroke="#7d5820" stroke-width="${f(hr * .16)}"/><path d="M-3,${f(hy - hr * 1.12)} Q0,${f(hy - hr * 2.1)} ${f(hr * .9)},${f(hy - hr * 1.9)} Q${f(hr * .3)},${f(hy - hr * 1.5)} 4,${f(hy - hr * 1.08)}Z" fill="#c0392b"/>`;
    if (o.crown) head += `<path d="M${f(-hr * .78)},${f(hy - hr * .72)} L${f(-hr * .85)},${f(hy - hr * 1.45)} L${f(-hr * .42)},${f(hy - hr * 1.05)} L0,${f(hy - hr * 1.62)} L${f(hr * .42)},${f(hy - hr * 1.05)} L${f(hr * .85)},${f(hy - hr * 1.45)} L${f(hr * .78)},${f(hy - hr * .72)} Q0,${f(hy - hr * .88)} ${f(-hr * .78)},${f(hy - hr * .72)}Z" fill="#f2c14e"/><path d="M0,${f(hy - hr * 1.62)} L${f(hr * .42)},${f(hy - hr * 1.05)} L${f(hr * .85)},${f(hy - hr * 1.45)} L${f(hr * .78)},${f(hy - hr * .72)} Q${f(hr * .4)},${f(hy - hr * .8)} 0,${f(hy - hr * .82)}Z" fill="#d9a22a"/><circle cx="0" cy="${f(hy - hr * .95)}" r="${f(hr * .12)}" fill="#e5484d"/><circle cx="${f(-hr * .48)}" cy="${f(hy - hr * .88)}" r="${f(hr * .08)}" fill="#3ea8ff"/><circle cx="${f(hr * .48)}" cy="${f(hy - hr * .88)}" r="${f(hr * .08)}" fill="#5ccb5f"/>`;
    if (o.halo) head += `<ellipse cx="0" cy="${f(hy - hr * 1.45)}" rx="${f(hr * .8)}" ry="${f(hr * .22)}" fill="none" stroke="#ffe08a" stroke-width="3.5" opacity=".9"/>`;
    if (o.headband) head += `<path d="M${f(-hr * 1.02)},${f(hy - hr * .5)} Q0,${f(hy - hr * 1.35)} ${f(hr * 1.02)},${f(hy - hr * .5)}" stroke="${o.headband}" stroke-width="${f(hr * .22)}" fill="none" stroke-linecap="round"/>`;
    if (o.flower) { let fl = ''; for (let i = 0; i < 5; i++) fl += `<ellipse cx="0" cy="-4.5" rx="3.2" ry="4.6" fill="${o.flower}" transform="rotate(${i * 72})"/>`; head += `<g transform="translate(${f(hr * .78)} ${f(hy - hr * .72)})">${fl}<circle r="2.8" fill="#ffd54a"/></g>`; }
    if (o.glasses) head += `<g fill="none" stroke="${o.glasses}" stroke-width="2"><circle cx="${f(-hr * .44)}" cy="${f(hy + hr * .22)}" r="${f(hr * .36)}"/><circle cx="${f(hr * .44)}" cy="${f(hy + hr * .22)}" r="${f(hr * .36)}"/><path d="M${f(-hr * .08)},${f(hy + hr * .18)} Q0,${f(hy + hr * .1)} ${f(hr * .08)},${f(hy + hr * .18)}"/></g>`;
    // sobrancelhas por cima de tudo (estilo anime)
    const bcol = mix(o.browC || hair, -.1), by = hy - hr * (gentle ? .34 : male && !k ? .22 : .3);
    const browPath = (sd) => {
      const ex = sd * hr * .42, iw = sd * hr * .14, ow = sd * hr * .72;
      if (o.gentle) return `<path d="M${f(iw)},${f(by - 1)} Q${f(ex)},${f(by - hr * .26)} ${f(ow + sd * 1)},${f(by + 1.5)}" stroke="${bcol}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
      if (male && !k) {
        const t = hr * .085, inY = o.brow === 'angry' ? by + 3 : o.brow === 'worried' ? by - 4 : by - 1.5, outY = o.brow === 'worried' ? by + 1 : by + .5;
        return `<path d="M${f(iw)},${f(inY)} Q${f(ex)},${f(Math.min(inY, outY) - 3)} ${f(ow)},${f(outY)} L${f(ow)},${f(outY + t * .6)} Q${f(ex)},${f(Math.min(inY, outY) - 3 + t * 1.6)} ${f(iw)},${f(inY + t * 1.7)}Z" fill="${bcol}"/>`;
      }
      const inY = o.brow === 'angry' ? by + 3 : o.brow === 'worried' ? by - 3 : by - 1, outY = o.brow === 'worried' ? by + 1 : by;
      return `<path d="M${f(iw)},${f(inY)} Q${f(ex)},${f(by - hr * .2)} ${f(ow)},${f(outY)}" stroke="${bcol}" stroke-width="${k ? 2 : 1.7}" fill="none" stroke-linecap="round"/>`;
    };
    if (!o.helmet || true) head += browPath(-1) + browPath(1);

    let inner = `${back}<g class="breathe">${body}${arm(-1, aL)}${arm(1, aR)}${head}</g>`;
    if (o.sit) inner = `<g transform="translate(0 ${-hem - 6})">${inner}</g>`;
    return `<g class="person ${o.cls || ''}"><defs>${defs}</defs><g transform="scale(${S})">${inner}</g></g>`;
  }

  ART.person = person;
})();
