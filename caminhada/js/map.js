/* =========================================================
   MAPA — a caminhada cronológica de Gênesis a Apocalipse
   ========================================================= */
const MAP = (() => {
  const { person: P, tree, palm, bush, flower, house, cloud, sparkle, A: An, mix, lin, rng } = ART;
  const W = 400, eraOf = id => ERAS.find(e => e.id === id);
  let nodes = [], segs = [], H = 0, svg, avatar, onPick, state;

  /* ---------- decorações por era ---------- */
  const tent = (x, y, s, c = '#e8c38a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40,0 L0,-46 L40,0Z" fill="${c}"/><path d="M0,-46 L40,0 L18,0Z" fill="${mix(c, -.18)}"/><path d="M0,-46 L-8,0 L8,0Z" fill="#6d4630"/></g>`;
  const pyramid = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-50,0 L0,-60 L50,0Z" fill="#e8b96a"/><path d="M0,-60 L50,0 L20,0Z" fill="#c99547"/></g>`;
  const tower = (x, y, s, c = '#c9b8e8') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-80" width="44" height="80" fill="${c}"/>${[-22, -8, 6].map(i => `<rect x="${i}" y="-92" width="10" height="12" fill="${c}"/>`).join('')}<path d="M-8,0 L-8,-20 Q0,-30 8,-20 L8,0Z" fill="#5a4a7a"/><rect x="-5" y="-60" width="10" height="14" rx="5" fill="#5a4a7a"/></g>`;
  const zig = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-48" y="-18" width="96" height="18" fill="#d9a05b"/><rect x="-34" y="-36" width="68" height="18" fill="#e5b06b"/><rect x="-20" y="-54" width="40" height="18" fill="#d9a05b"/></g>`;
  const boat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-36,0 L36,0 Q30,16 16,18 L-16,18 Q-30,16 -36,0Z" fill="#9c6537"/><path d="M0,0 L0,-46" stroke="#7a4a28" stroke-width="3"/><path d="M2,-44 L28,-6 L2,-6Z" fill="#f5efe2"/></g>`;
  const wheat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[-10, 0, 10].map(d => `<path d="M${d * .4},0 Q${d},-24 ${d * 1.6},-44" stroke="#c9952a" stroke-width="3" fill="none"/><ellipse cx="${d * 1.6}" cy="-46" rx="4" ry="9" fill="#f2c14e"/>`).join('')}</g>`;
  const pond = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="44" ry="14" fill="#6fc3ec"/><path d="M-24,-2 q8,-5 16,0 M6,4 q8,-5 16,0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>`;
  const DECO = {
    principio: [(x, y) => tree(x, y, .42, '#4caf50', '#ff4b4b'), (x, y) => flower(x - 8, y, '#ff6f91', .9) + flower(x + 8, y + 4, '#ffd23f', .8), (x, y) => bush(x, y, .5, '#5cb85c'), (x, y) => tree(x, y, .38, '#43a047')],
    patriarcas: [(x, y) => palm(x, y, .38), (x, y) => tent(x, y, .55), (x, y) => palm(x, y, .32) + tent(x + 22, y + 4, .3, '#d9a05b')],
    exodo: [(x, y) => pyramid(x, y, .6), (x, y) => palm(x, y, .34), (x, y) => pond(x, y, .7)],
    terra: [(x, y) => tree(x, y, .4, '#7a9a4a'), (x, y) => wheat(x, y, .7), (x, y) => house(x, y, .34)],
    reis: [(x, y) => tower(x, y, .5), (x, y) => `<g transform="translate(${x} ${y}) scale(.45)">${An.sheep()}</g>`, (x, y) => tree(x, y, .38, '#6a8f4a')],
    profetas: [(x, y) => zig(x, y, .6), (x, y) => palm(x, y, .36), (x, y) => pond(x, y, .7)],
    jesus: [(x, y) => house(x, y, .36), (x, y) => palm(x, y, .36), (x, y) => boat(x, y + 4, .6) , (x, y) => `<g transform="translate(${x} ${y}) scale(.45)">${An.sheep()}</g>`],
    igreja: [(x, y) => cloud(x, y - 10, .38), (x, y) => boat(x, y, .6), (x, y) => sparkle(x, y - 10, 1.4, '#ffd23f') + sparkle(x + 18, y - 26, .9, '#ffd23f')],
  };

  /* ---------- layout ---------- */
  function layout() {
    nodes = []; let y = 110, prevEra = null;
    STORIES.forEach((s, i) => {
      if (s.era !== prevEra) { y += prevEra ? 120 : 70; nodes.push({ banner: s.era, y: y - 92 }); prevEra = s.era; }
      const x = 200 + 108 * Math.sin(i * 1.12 + .4);
      nodes.push({ i, s, x, y }); y += 128;
    });
    H = y + 60;
    const pts = nodes.filter(n => !n.banner);
    segs = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(pts.length - 1, k + 2)], t = .5;
      const c1x = p1.x + (p2.x - p0.x) * t / 3 * 1.2, c1y = p1.y + (p2.y - p0.y) * t / 3 * 1.2, c2x = p2.x - (p3.x - p1.x) * t / 3 * 1.2, c2y = p2.y - (p3.y - p1.y) * t / 3 * 1.2;
      segs.push(`M${p1.x.toFixed(1)},${p1.y.toFixed(1)} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`);
    }
    return pts;
  }

  const wrap = (t, n = 15) => { const w = t.split(' '), out = []; let l = ''; w.forEach(x => { if ((l + ' ' + x).trim().length > n && l) { out.push(l); l = x; } else l = (l + ' ' + x).trim(); }); out.push(l); return out.slice(0, 2); };

  function nodeSVG(n) {
    const e = eraOf(n.s.era), done = state.done[n.s.id], built = !!STORY_DATA[n.s.id], curr = state.pos === n.i;
    const lines = wrap(n.s.title), lw = Math.max(...lines.map(l => l.length)) * 6.9 + 22, lh = lines.length * 15 + 9;
    return `<g class="node${done ? ' done' : ''}${curr ? ' current' : ''}" data-i="${n.i}" transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})" tabindex="0" role="button" aria-label="${n.s.title}${done ? ', concluída' : ''}">
      <ellipse cx="0" cy="40" rx="34" ry="8" fill="#000" opacity=".14"/>
      ${curr ? `<circle class="ring" r="48" fill="none" stroke="#fff" stroke-width="4"/>` : ''}
      <circle r="40" fill="#fff"/><circle r="40" fill="none" stroke="${done ? '#f2b51e' : e.ring}" stroke-width="5"/>
      <circle r="33" fill="${e.c1}"/><circle r="33" fill="url(#nodeShine)"/>
      <g class="ic" transform="translate(-27 -27) scale(.54)">${ICONS(n.s.id)}</g>
      ${done ? `<g transform="translate(29 -29)"><circle r="13" fill="#f2b51e" stroke="#fff" stroke-width="3"/><path d="M0,-7 L2,-2 L7.5,-2 L3,1.4 L4.6,7 L0,3.6 L-4.6,7 L-3,1.4 L-7.5,-2 L-2,-2Z" fill="#fff"/></g>` : built ? `<g transform="translate(29 29)"><circle r="12" fill="${e.ring}" stroke="#fff" stroke-width="3"/><path d="M-3.5,-5.5 L6,0 L-3.5,5.5Z" fill="#fff"/></g>` : ''}
      <g transform="translate(0 ${52})"><rect x="${-lw / 2}" y="0" width="${lw}" height="${lh}" rx="${lh / 2 > 14 ? 14 : lh / 2}" fill="#fff" opacity=".94"/>
      ${lines.map((l, k) => `<text x="0" y="${16 + k * 15}" text-anchor="middle" class="nlabel" fill="${e.ink}">${l}</text>`).join('')}</g></g>`;
  }

  function build(el, st, pick) {
    state = st; onPick = pick;
    const pts = layout();
    // fundo contínuo, cor de cada era
    const stops = []; nodes.filter(n => n.banner).forEach((b, k, arr) => { const e = eraOf(b.banner); const y0 = b.y / H, y1 = (arr[k + 1]?.y ?? H) / H; stops.push([Math.max(0, y0), e.c1], [(y0 + y1) / 2, e.c2]); });
    let bgStops = stops.map(([o, c]) => `<stop offset="${o.toFixed(4)}" stop-color="${c}"/>`).join('');
    let deco = '';
    const r = rng(7);
    pts.forEach((n, k) => {
      const side = n.x > 200 ? -1 : 1, list = DECO[n.s.era];
      const dx = side < 0 ? 48 + r() * 30 : 352 - r() * 30;
      deco += list[k % list.length](dx, n.y + 30 + r() * 20);
      if (k % 2 === 0) { const f = list[(k + 1) % list.length]; deco += f(side < 0 ? 330 + r() * 40 : 30 + r() * 40, n.y - 34); }
    });
    const banners = nodes.filter(n => n.banner).map(b => {
      const e = eraOf(b.banner), first = ERAS.findIndex(x => x.id === b.banner), testament = first === 0 ? 'Antigo Testamento' : b.banner === 'jesus' ? 'Novo Testamento' : '';
      return `<g class="banner" id="era-${b.banner}" transform="translate(200 ${b.y})">
        ${testament ? `<text y="-30" text-anchor="middle" class="testament" fill="${e.ink}">${testament}</text>` : ''}
        <path d="M-150,-4 L-168,14 L-150,32 Z M150,-4 L168,14 L150,32Z" fill="${mix(e.ring, -.25)}"/>
        <rect x="-150" y="-16" width="300" height="50" rx="14" fill="${e.ring}"/><rect x="-150" y="-16" width="300" height="25" rx="14" fill="#fff" opacity=".12"/>
        <text y="9" text-anchor="middle" class="bname">${e.name}</text><text y="26" text-anchor="middle" class="bbooks">${e.books}</text></g>`;
    }).join('');
    const road = segs.join(' ');
    el.innerHTML = `<svg id="mapsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Mapa da caminhada bíblica">
      <defs><linearGradient id="mapbg" x1="0" y1="0" x2="0" y2="1">${bgStops}</linearGradient>
      <radialGradient id="nodeShine" cx=".35" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></radialGradient></defs>
      ${ART.DEFS}<rect width="${W}" height="${H}" fill="url(#mapbg)"/>
      <g class="deco">${deco}</g>
      <path d="${road}" stroke="#000" stroke-opacity=".08" stroke-width="30" fill="none" stroke-linecap="round" transform="translate(0 5)"/>
      <path d="${road}" stroke="#fff" stroke-opacity=".85" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="${road}" stroke="#f3e2bf" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="${road}" stroke="#d6b886" stroke-width="3.5" fill="none" stroke-dasharray="1 11" stroke-linecap="round"/>
      ${segs.map((d, k) => `<path id="seg${k}" d="${d}" fill="none" stroke="none"/>`).join('')}
      ${banners}
      <g id="nodes">${pts.map(nodeSVG).join('')}</g>
      <g id="avatar"><g class="av-in">${ART.place(AVATAR.person(), 0, 0, AVATAR.mapScale(), { sw: 26 })}</g></g>
      <text x="200" y="${H - 22}" text-anchor="middle" class="fim">E Deus fará novas todas as coisas</text>
    </svg>`;
    svg = el.querySelector('svg'); avatar = svg.querySelector('#avatar');
    placeAvatar(state.pos);
    svg.querySelectorAll('.node').forEach(g => {
      g.addEventListener('click', () => onPick(+g.dataset.i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(+g.dataset.i); } });
    });
  }
  const pt = i => nodes.find(n => n.i === i);
  const OFF = { x: -42, y: 30 };
  function placeAvatar(i, flip) { const n = pt(Math.min(i, STORIES.length - 1)); avatar.setAttribute('transform', `translate(${(n.x + OFF.x).toFixed(1)} ${(n.y + OFF.y).toFixed(1)})`); if (flip != null) avatar.querySelector('.av-in').setAttribute('transform', flip ? 'scale(-1 1)' : ''); }
  function avatarY() { const n = pt(Math.min(state.pos, STORIES.length - 1)); return n.y; }

  // anda pela trilha de uma parada até outra (para frente ou para trás)
  function walkTo(from, to, done) {
    if (to === from || to < 0 || to >= STORIES.length) { placeAvatar(Math.max(0, Math.min(to, STORIES.length - 1))); done && done(); return; }
    const back = to < from, k0 = back ? from - 1 : from, nxt = back ? from - 1 : from + 1;
    const path = svg.querySelector('#seg' + k0), L = path.getTotalLength(), dur = 1500, t0 = performance.now(), hop = avatar.querySelector('.hop');
    hop?.classList.add('walking');
    const a = pt(from), b = pt(nxt);
    avatar.querySelector('.av-in').setAttribute('transform', b.x < a.x ? 'scale(-1 1)' : '');
    let lastStep = 0;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, p = path.getPointAtLength(L * (back ? 1 - e : e));
      avatar.setAttribute('transform', `translate(${(p.x + OFF.x).toFixed(1)} ${(p.y + OFF.y).toFixed(1)})`);
      if (now - lastStep > 260) { SOUND.play('step'); lastStep = now; }
      follow(p.y);
      if (k < 1) requestAnimationFrame(step);
      else { hop?.classList.remove('walking'); if (nxt !== to) walkTo(nxt, to, done); else done && done(); }
    };
    requestAnimationFrame(step);
  }
  // leva o peregrino até a parada i: perto = caminha; longe = some num brilho e reaparece lá
  function moveTo(from, to, done) {
    if (from === to) { placeAvatar(to); done && done(); return; }
    if (Math.abs(to - from) === 1) { walkTo(from, to, done); return; }
    const g = avatar.querySelector('.av-in'), n = pt(to);
    const out = avatar.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-60px) scale(.6)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
    out.onfinish = () => {
      avatar.querySelector('.av-in').setAttribute('transform', '');
      placeAvatar(to); scrollToY(n.y);
      setTimeout(() => {
        out.cancel();
        avatar.animate([{ opacity: 0, transform: 'translateY(-60px) scale(.6)' }, { opacity: 1, transform: 'translateY(8px) scale(1.05)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'ease-out' });
        SOUND.play('step'); done && done();
      }, 420);
    };
    void g;
  }
  function follow(y) { const sc = document.getElementById('map-scroll'); const px = y / H * svg.getBoundingClientRect().height; const target = px - sc.clientHeight * .45; if (Math.abs(sc.scrollTop - target) > 4) sc.scrollTop += (target - sc.scrollTop) * .12; }
  function scrollToY(y, smooth = true) { const sc = document.getElementById('map-scroll'); const px = y / H * svg.getBoundingClientRect().height; sc.scrollTo({ top: px - sc.clientHeight * .45, behavior: smooth ? 'smooth' : 'auto' }); }
  function scrollToEra(id) { const b = nodes.find(n => n.banner === id); if (b) scrollToY(b.y + 200); }
  function eraAt(scrollTop) { const sc = document.getElementById('map-scroll'); const y = (scrollTop + sc.clientHeight * .5) / svg.getBoundingClientRect().height * H; let cur = ERAS[0].id; nodes.filter(n => n.banner).forEach(b => { if (b.y - 40 <= y) cur = b.banner; }); return cur; }
  function refreshNode(i) { const g = svg.querySelector(`.node[data-i="${i}"]`); if (!g) return; const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g'); tmp.innerHTML = nodeSVG(pt(i)); const n = tmp.firstElementChild; g.replaceWith(n); n.addEventListener('click', () => onPick(i)); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(i); } }); return n; }
  function celebrate(i) { const n = refreshNode(i); if (n) { n.classList.add('justdone'); setTimeout(() => n.classList.remove('justdone'), 1400); } }
  function setAvatar() { const g = avatar.querySelector('.av-in'); const t = g.getAttribute('transform'); g.innerHTML = ART.place(AVATAR.person(), 0, 0, AVATAR.mapScale(), { sw: 26 }); if (t) g.setAttribute('transform', t); g.querySelector('.hop')?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-30px)' }, { transform: 'none' }], { duration: 600, easing: 'ease-out' }); }
  return { setAvatar, build, walkTo, moveTo, placeAvatar, scrollToY, scrollToEra, eraAt, avatarY, refreshNode, celebrate, get H() { return H; } };
})();
