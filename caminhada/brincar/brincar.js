/* =========================================================
   BRINCAR — Davi e Golias (teste do modo "boneco articulado")
   Personagens montados em peças (cabeça, tronco, braço, antebraço, pernas)
   que giram nas juntas. Objetos soltos para arrastar e tocar.
   ========================================================= */
'use strict';
const $ = s => document.querySelector(s);
const W = 960, H = 716;
const stage = $('#stage'), layer = $('#layer'), fxl = $('#fx'), hud = $('#hud');
const IMG = 'img/', CH = '../img/chars/', BG = '../img/bg/';
let SC = 1, OX = 0, OY = 0;

/* ---------- tela: encaixa o palco 960x716 em qualquer tela ---------- */
let VT = 0; // topo visível do palco (celular deitado: corta um pouco do céu para a cena ficar maior)
function fit() {
  SC = Math.min(innerWidth / W, innerHeight / (H * .8));
  OX = (innerWidth - W * SC) / 2;
  OY = innerHeight >= H * SC ? (innerHeight - H * SC) / 2 : innerHeight - H * SC;
  VT = Math.max(0, -OY / SC);
  stage.style.transform = `translate(${OX}px,${OY}px) scale(${SC})`;
  hud.style.height = (H - VT) + 'px';
  hud.style.transform = `translate(${OX}px,${Math.max(0, OY)}px) scale(${SC})`;
}
addEventListener('resize', fit); fit();
const toStage = (cx, cy) => ({ x: (cx - OX) / SC, y: (cy - OY) / SC });
const ptOf = el => { const r = el.getBoundingClientRect(); return toStage(r.left + r.width / 2, r.top + r.height / 2); };
const div = (cls, parent) => { const d = document.createElement('div'); if (cls) d.className = cls; if (parent) parent.appendChild(d); return d; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- som (gerado na hora) ---------- */
const SFX = (() => {
  let c = null;
  const ac = () => { if (!c) c = new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); return c; };
  function tone(f, t0, d, type = 'sine', g = .18, f2) {
    const x = ac(), o = x.createOscillator(), v = x.createGain(), t = x.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(v).connect(x.destination); o.start(t); o.stop(t + d + .05);
  }
  function noise(t0, d, g = .2, freq = 1200, q = .8) {
    const x = ac(), b = x.createBuffer(1, x.sampleRate * d, x.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const s = x.createBufferSource(), f = x.createBiquadFilter(), v = x.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = g;
    s.connect(f).connect(v).connect(x.destination); s.start(x.currentTime + t0);
  }
  function bleat(p = 1) { // "béé" com tremido
    const x = ac(), o = x.createOscillator(), lfo = x.createOscillator(), lg = x.createGain(), v = x.createGain(), f = x.createBiquadFilter(), t = x.currentTime;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(420 * p, t); o.frequency.linearRampToValueAtTime(380 * p, t + .55);
    lfo.frequency.value = 11; lg.gain.value = 28 * p; lfo.connect(lg).connect(o.frequency);
    f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.4;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.22, t + .05); v.gain.setValueAtTime(.2, t + .4); v.gain.exponentialRampToValueAtTime(.0001, t + .6);
    o.connect(f).connect(v).connect(x.destination); o.start(t); lfo.start(t); o.stop(t + .65); lfo.stop(t + .65);
  }
  const fx = {
    pop: () => tone(520, 0, .12, 'sine', .16, 900),
    drop: () => { tone(260, 0, .1, 'triangle', .14, 160); noise(0, .06, .1, 900); },
    clank: () => { [1180, 1690, 2410].forEach((f, i) => tone(f, i * .01, .5, 'triangle', .07)); noise(0, .12, .18, 3000); },
    harp: () => [392, 494, 587, 784, 988, 784, 587, 494, 392, 494, 587, 784].forEach((f, i) => tone(f, i * .19, 1.1, 'triangle', .1)),
    whoosh: () => noise(0, .5, .28, 1500, 1.4),
    swirl: () => { for (let i = 0; i < 5; i++) noise(i * .3, .25, .12, 900 + i * 250, 2); },
    boom: () => { tone(90, 0, .7, 'sine', .45, 35); noise(0, .45, .3, 260); },
    stomp: () => { tone(70, 0, .35, 'sine', .4, 40); noise(0, .2, .2, 200); },
    cheer: () => { noise(0, 1.6, .12, 1800, .5); [523, 659, 784, 1047].forEach((f, i) => tone(f, .2 + i * .12, .6, 'triangle', .07)); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .9, 'triangle', .09)),
    bird: () => [2400, 2900, 2500, 3100].forEach((f, i) => tone(f, i * .07, .08, 'sine', .06, f * 1.2)),
    step: () => tone(300, 0, .05, 'triangle', .04, 220),
  };
  return { play: n => { try { fx[n](); } catch { } }, bleat: p => { try { bleat(p); } catch { } }, unlock: () => { try { ac(); } catch { } } };
})();

/* ---------- narração (voz do aparelho, pt-BR) ---------- */
const VOICE = (() => {
  let v = null;
  const pick = () => { const vs = speechSynthesis.getVoices(); v = vs.find(x => /pt-BR/i.test(x.lang) && /Google|Francisca|Luciana|Natural/i.test(x.name)) || vs.find(x => /pt-BR/i.test(x.lang)) || vs.find(x => /^pt/i.test(x.lang)) || null; };
  if ('speechSynthesis' in window) { pick(); speechSynthesis.onvoiceschanged = pick; }
  function say(text, { rate = 1, pitch = 1 } = {}) {
    return new Promise(res => {
      if (!('speechSynthesis' in window)) return setTimeout(res, 1200 + text.length * 55);
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'pt-BR'; if (v) u.voice = v; u.rate = rate; u.pitch = pitch;
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 2500 + text.length * 90);
      speechSynthesis.speak(u);
    });
  }
  return { say, stop: () => { try { speechSynthesis.cancel(); } catch { } } };
})();

/* =========================================================
   BONECO ARTICULADO
   rig.json: cada peça tem posição na imagem original, pivô (junta) e pai.
   Hierarquia: corpo > [pernaE, pernaD, tronco > [cabeça, braçoE > antebraçoE, braçoD > antebraçoD]]
   ========================================================= */
const RIGS = {}; let POSES = {};
async function loadRig(n) { RIGS[n] = await fetch(IMG + n + '.rig.json').then(r => r.json()); }
const EYES = { davi: { pts: [[124.5, 76.5], [163, 76.5]], rx: 10.5, ry: 9, skin: '#d9a07a' }, golias: { pts: [[142, 104.5], [167, 104], [0, 0]].slice(0, 2), rx: 9, ry: 7.5, skin: '#c48663' } };

class Puppet {
  constructor(name, { x, y, h, flip = 1, z = 0 }) {
    const rig = this.rig = RIGS[name]; this.name = name;
    this.x = x; this.y = y; this.h = h; this.flip = flip; this.rootRot = 0; this.jump = 0; this.zAdd = z;
    this.el = div('pup', layer); this.el.style.width = rig.w + 'px'; this.el.style.height = rig.h + 'px';
    this.el.style.transformOrigin = `${rig.root[0]}px ${rig.root[1]}px`;
    this.body = div('part', this.el); Object.assign(this.body.style, { left: 0, top: 0, width: rig.w + 'px', height: rig.h + 'px' });
    this.parts = {};
    const P = rig.parts, parentOf = { legL: null, legR: null, torso: null, head: 'torso', upperL: 'torso', upperR: 'torso', foreL: 'upperL', foreR: 'upperR' };
    for (const k of ['legL', 'legR', 'torso', 'head', 'upperL', 'foreL', 'upperR', 'foreR']) {
      const p = P[k], par = parentOf[k], pe = par ? this.parts[par] : this.body, px = par ? P[par].x : 0, py = par ? P[par].y : 0;
      const e = div('part', pe);
      Object.assign(e.style, { left: (p.x - px) + 'px', top: (p.y - py) + 'px', width: p.w + 'px', height: p.h + 'px', backgroundImage: `url(${IMG}${p.src})`, transformOrigin: `${p.pivot[0] - p.x}px ${p.pivot[1] - p.y}px` });
      this.parts[k] = e;
    }
    // braços ficam ATRÁS do tronco (esconde o corte do ombro); cabeça por cima de tudo
    { const t = this.parts.torso, ti = div('part', t); Object.assign(ti.style, { left: 0, top: 0, width: '100%', height: '100%', backgroundImage: t.style.backgroundImage, zIndex: 1 }); t.style.backgroundImage = 'none'; this.parts.head.style.zIndex = 2; }
    // mãos (pontos para segurar objetos)
    this.hand = {};
    for (const s of ['L', 'R']) { const f = P['fore' + s], a = div('anchor', this.parts['fore' + s]); a.style.left = (rig.hand[s][0] - f.x) + 'px'; a.style.top = (rig.hand[s][1] - f.y) + 'px'; this.hand[s] = a; }
    // testa (alvo da pedra) e topo da cabeça (balão)
    const hd = P.head; this.forehead = div('anchor', this.parts.head); this.top = div('anchor', this.parts.head);
    const E = EYES[name];
    this.forehead.style.left = (rig.root[0] - hd.x) + 'px'; this.forehead.style.top = ((E.pts[0][1] - hd.y) - (name === 'golias' ? 26 : 30)) + 'px';
    this.top.style.left = (rig.root[0] - hd.x) + 'px'; this.top.style.top = '0px';
    // pálpebras (piscar)
    this.lids = E.pts.map(([ex, ey]) => { const l = div('lid', this.parts.head); Object.assign(l.style, { left: (ex - hd.x - E.rx) + 'px', top: (ey - hd.y - E.ry) + 'px', width: 2 * E.rx + 'px', height: 2 * E.ry + 'px', background: E.skin }); return l; });
    this.nextBlink = performance.now() + 1500 + Math.random() * 2500;
    // área de toque
    const T = P.torso; this.hitEl = div('hit', this.el); this.el.insertBefore(this.hitEl, this.body); Object.assign(this.hitEl.style, { left: T.x + 'px', top: '0px', width: T.w + 'px', height: rig.h + 'px' });
    // pose pronta (imagem inteira) para gestos grandes; esconde as peças enquanto aparece
    this.sprite = div('part pose', this.el); this.sprite.style.display = 'none'; this.posing = null;
    this.action = null; this.walk = null; this.mods = {}; this.t0 = performance.now() / 1000 + Math.random() * 5;
    PUPS.push(this); this.place();
  }
  get s() { return this.h / this.rig.h; }
  place() {
    const r = this.rig, s = this.s;
    this.el.style.left = (this.x - r.root[0]) + 'px'; this.el.style.top = (this.y - r.root[1]) + 'px';
    this.el.style.transform = `translateY(${-this.jump}px) scale(${s * this.flip},${s}) rotate(${(this.posing ? 0 : this.rootRot) * this.flip}deg)`;
    this.el.style.zIndex = Math.round(this.y) + this.zAdd;
  }
  setPose(name) {
    const P = POSES[this.name] && POSES[this.name][name];
    if (!P) { this.posing = null; this.sprite.style.display = 'none'; this.body.style.visibility = ''; return; }
    const r = this.rig; this.posing = name;
    Object.assign(this.sprite.style, { display: 'block', backgroundImage: `url(${IMG}${P.src})`, width: P.w + 'px', height: P.h + 'px', left: (r.root[0] - P.ax) + 'px', top: (r.root[1] - P.ay) + 'px', transformOrigin: `${P.ax}px ${P.ay}px` });
    this.body.style.visibility = 'hidden'; this.place();
    this.sprite.classList.remove('popin'); void this.sprite.offsetWidth; this.sprite.classList.add('popin');
  }
  async posePlay(name, ms, fn) { this.setPose(name); await this.play(fn || (() => ({})), ms); if (this.posing === name) this.setPose(null); }
  // ação temporária: fn(k, t) devolve ângulos; dura ms
  play(fn, ms) { return new Promise(res => { this.action = { fn, ms, t0: performance.now(), res }; }); }
  walkTo(x, y) {
    if (this.walkSpeed === 0) return;
    y = y == null ? this.y : y; this.flip = x < this.x ? -1 : 1;
    if (this.name === 'davi') this.flip = 1; // Davi de frente: só desliza
    return new Promise(res => { this.walk = { x, y, res }; });
  }
  say(text, ms = 2200) {
    if (this.bub) this.bub.remove();
    const b = this.bub = div('bubble', layer); b.textContent = text; this.bubUntil = performance.now() + ms;
    this.moveBubble();
  }
  moveBubble() { if (!this.bub) return; const p = ptOf(this.top); this.bub.style.left = clamp(p.x, 110, W - 110) + 'px'; this.bub.style.top = Math.max(VT + 120, p.y - 14) + 'px'; }
  blink() { this.lids.forEach(l => { l.style.transition = 'transform .07s'; l.style.transform = 'scaleY(1)'; }); setTimeout(() => this.lids.forEach(l => l.style.transform = 'scaleY(0)'), 140); }
  remove() { this.el.remove(); this.bub && this.bub.remove(); PUPS.splice(PUPS.indexOf(this), 1); }
  tick(now, dt) {
    const t = now / 1000 + this.t0;
    // pose base: respirando
    const a = { torso: 0, head: Math.sin(t * 1.3) * 2, upperL: REST[this.name][0] + Math.sin(t * 1.7) * 1.5, foreL: REST[this.name][1] + Math.sin(t * 1.9) * 1.5, upperR: -REST[this.name][0] - Math.sin(t * 1.7) * 1.5, foreR: -REST[this.name][1] - Math.sin(t * 1.9) * 1.5, legL: 0, legR: 0, bob: Math.sin(t * 2.2) * 1.6 };
    // andando
    if (this.walk) {
      const w = this.walk, dx = w.x - this.x, dy = w.y - this.y, d = Math.hypot(dx, dy), sp = (this.walkSpeed || 190) * dt;
      if (d <= sp) { this.x = w.x; this.y = w.y; this.walk = null; w.res(); }
      else {
        this.x += dx / d * sp; this.y += dy / d * sp;
        const ph = t * 9, sn = Math.sin(ph), fL = Math.max(0, -sn), fR = Math.max(0, sn);
        // pernas: a que dá o passo sobe um pouco (vista de frente), quase sem abrir
        a.liftL = Math.max(0, sn); a.liftR = Math.max(0, -sn); a.legL = sn * 2; a.legR = sn * 2;
        // braços: o que vai pra frente dobra o cotovelo pra dentro (oposto à perna); balanço pequeno, colado ao corpo
        a.upperL += -fL * 3 + fR * 2; a.foreL += -fL * 16; a.upperR += fR * 3 - fL * 2; a.foreR += fR * 16;
        a.torso = sn * 1.5; a.bob = -Math.abs(sn) * 5; a.head = -sn * 1.5;
        if (Math.sin(ph) * Math.sin(ph - 9 * dt) < 0) SFX.play('step');
      }
    }
    // segurado no ar: pernas balançando
    if (this.held) { a.legL = Math.sin(t * 7) * 7; a.legR = -Math.sin(t * 7 + 1) * 7; a.liftL = Math.max(0, Math.sin(t * 7)) * .6; a.liftR = Math.max(0, -Math.sin(t * 7 + 1)) * .6; a.upperL += 4 + Math.sin(t * 5) * 3; a.upperR -= 4 + Math.sin(t * 5) * 3; a.foreL += Math.sin(t * 5 + 1) * 4; a.foreR -= Math.sin(t * 5 + 1) * 4; a.bob = 0; }
    for (const k in this.mods) if (this.mods[k] != null) a[k] = typeof this.mods[k] === 'function' ? this.mods[k](t, a[k]) : this.mods[k];
    if (this.action) {
      const ac = this.action, k = Math.min(1, (now - ac.t0) / ac.ms), o = ac.fn(k, t) || {};
      Object.assign(a, o);
      if (k >= 1) { this.action = null; ac.res(); }
    }
    if (a.rootRot != null) this.rootRot = a.rootRot; else if (!this.lockRoot) this.rootRot = 0;
    if (a.jump != null) this.jump = a.jump; else this.jump = 0;
    const P = this.parts;
    P.torso.style.transform = `translateY(${a.bob}px) rotate(${a.torso}deg)`;
    for (const k of ['head', 'upperL', 'foreL', 'upperR', 'foreR']) P[k].style.transform = `rotate(${a[k]}deg)`;
    P.legL.style.transform = `rotate(${a.legL}deg) scaleY(${1 - .12 * (a.liftL || 0)})`; P.legR.style.transform = `rotate(${a.legR}deg) scaleY(${1 - .12 * (a.liftR || 0)})`;
    if (now > this.nextBlink) { this.blink(); this.nextBlink = now + 2200 + Math.random() * 3200; }
    this.place();
    if (this.bub) { if (now > this.bubUntil) { this.bub.remove(); this.bub = null; } else this.moveBubble(); }
  }
}
const PUPS = [];
// braços em repouso (graus): [braço, antebraço]; negativo = mais perto do corpo
const REST = { davi: [-12, -6], golias: [-8, -4] };
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; for (const p of PUPS.slice()) p.tick(now, dt); for (const f of TICKERS.slice()) f(now, dt); requestAnimationFrame(loop); }
const TICKERS = [];

/* =========================================================
   OBJETOS SOLTOS (arrastar / tocar)
   posição = ponto do meio-de-baixo do objeto (onde ele "pisa")
   ========================================================= */
const ITEMS = [];
class Item {
  constructor(src, { x, y, w, h, z = 0, cls = '', drag = true, onTap, onDrop, onPick }) {
    this.el = div('item ' + cls, layer); this.el.style.backgroundImage = `url(${src})`;
    this.x = x; this.y = y; this.w = w; this.h = h; this.z = z; this.drag = drag; this.onTap = onTap; this.onDrop = onDrop; this.onPick = onPick; this.home = null;
    this.place(); this.bind(); ITEMS.push(this);
  }
  place() {
    if (this.home) return;
    Object.assign(this.el.style, { left: (this.x - this.w / 2) + 'px', top: (this.y - this.h) + 'px', width: this.w + 'px', height: this.h + 'px', zIndex: this.dragging ? 4500 : Math.round(this.y) + this.z });
  }
  bind() {
    let sx, sy, ox, oy, moved, id = null;
    this.el.addEventListener('pointerdown', e => {
      e.stopPropagation(); SFX.unlock(); id = e.pointerId; this.el.setPointerCapture(id);
      const p = toStage(e.clientX, e.clientY); sx = p.x; sy = p.y; moved = false;
      if (this.home) { // estava preso num boneco: solta pro palco antes de arrastar
        if (!this.drag) return;
        this.detach();
      }
      ox = this.x - p.x; oy = this.y - p.y;
    });
    this.el.addEventListener('pointermove', e => {
      if (id !== e.pointerId || !this.drag || this.home) return;
      const p = toStage(e.clientX, e.clientY);
      if (!moved && Math.hypot(p.x - sx, p.y - sy) > 8) { moved = true; this.dragging = true; this.el.classList.add('drag'); this.onPick && this.onPick(this); }
      if (moved) { this.x = clamp(p.x + ox, 20, W - 20); this.y = clamp(p.y + oy, this.h * .6, H - 4); this.place(); }
    });
    const up = e => {
      if (id !== e.pointerId) return; id = null;
      if (moved) { this.dragging = false; this.el.classList.remove('drag'); this.place(); const p = toStage(e.clientX, e.clientY); SFX.play('drop'); this.onDrop && this.onDrop(this, p); }
      else this.onTap && this.onTap(this);
    };
    this.el.addEventListener('pointerup', up); this.el.addEventListener('pointercancel', up);
  }
  // prende o objeto numa peça do boneco (coordenadas da peça, em pixels do rig)
  attach(pup, part, lx, ly, lw, lh, rot = 0, origin = '50% 0') {
    this.home = { pup, part }; const pe = pup.parts[part];
    pe.appendChild(this.el);
    Object.assign(this.el.style, { left: (lx - lw / 2) + 'px', top: ly + 'px', width: lw + 'px', height: lh + 'px', zIndex: 5, transformOrigin: origin, transform: `rotate(${rot}deg)` });
  }
  // recorta o objeto no formato de uma peça do boneco (roupa vestida)
  maskTo(pup, part) {
    const p = pup.rig.parts[part], st = this.el.style, x = -parseFloat(st.left), y = -parseFloat(st.top);
    const m = { maskImage: `url(${IMG}${p.src})`, maskSize: `${p.w}px ${p.h}px`, maskPosition: `${x}px ${y}px`, maskRepeat: 'no-repeat' };
    for (const [k, v] of Object.entries(m)) { st[k] = v; st['webkit' + k[0].toUpperCase() + k.slice(1)] = v; }
  }
  // volta pro palco no mesmo lugar onde está na tela
  detach() {
    for (const k of ['maskImage', 'webkitMaskImage']) this.el.style[k] = '';
    const r = this.el.getBoundingClientRect(), b = toStage(r.left + r.width / 2, r.bottom);
    this.home = null; this.el.style.transform = ''; layer.appendChild(this.el);
    this.x = b.x; this.y = Math.min(H - 4, b.y); this.place();
  }
  async fallTo(y, ms = 450) {
    const y0 = this.y; const t0 = performance.now();
    while (true) { const k = Math.min(1, (performance.now() - t0) / ms); this.y = lerp(y0, y, k * k); this.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); }
  }
  async flyTo(x, y, ms = 500, arc = 80) {
    const x0 = this.x, y0 = this.y, t0 = performance.now();
    while (true) { const k = Math.min(1, (performance.now() - t0) / ms), e = ease(k); this.x = lerp(x0, x, e); this.y = lerp(y0, y, e) - Math.sin(Math.PI * k) * arc; this.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); }
  }
  remove() { this.el.remove(); ITEMS.splice(ITEMS.indexOf(this), 1); }
}
const overPup = (p, pt, pad = 30) => { const r = p.el.getBoundingClientRect(), a = toStage(r.left, r.top), b = toStage(r.right, r.bottom); return pt.x > a.x - pad && pt.x < b.x + pad && pt.y > a.y - pad && pt.y < b.y + pad; };

/* ---------- efeitos ---------- */
function notes(x, y, n = 6) { for (let i = 0; i < n; i++) setTimeout(() => { const e = div('note', fxl); e.textContent = ['♪', '♫', '♬'][i % 3]; e.style.left = x + (Math.random() * 60 - 30) + 'px'; e.style.top = y + 'px'; e.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); setTimeout(() => e.remove(), 1700); }, i * 300); }
function sparkle(x, y, n = 8) { for (let i = 0; i < n; i++) { const e = div('star', fxl); e.textContent = '✨'; e.style.left = x + 'px'; e.style.top = y + 'px'; const a = Math.PI * 2 * i / n; e.style.setProperty('--dx', Math.cos(a) * 90 + 'px'); e.style.setProperty('--dy', Math.sin(a) * 90 + 'px'); setTimeout(() => e.remove(), 1000); } }
function dust(x, y, n = 7) { for (let i = 0; i < n; i++) { const e = div('dust', fxl); e.style.left = x - 30 + (i - n / 2) * 40 + 'px'; e.style.top = y - 40 + 'px'; e.style.setProperty('--dx', (i - n / 2) * 25 + 'px'); setTimeout(() => e.remove(), 1000); } }
function flash() { const e = div('flash', fxl); setTimeout(() => e.remove(), 500); }
function shake() { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }

/* =========================================================
   MISSÕES / HUD
   ========================================================= */
let speaking = '';
async function narrate(text, show = true) { speaking = text; if (show) $('#mtext').textContent = text; await VOICE.say(text); }
function mission(text) { $('#mtext').textContent = text; $('#mission').classList.remove('off'); speaking = text; return VOICE.say(text); }
function count(t) { $('#count').textContent = t || ''; }
$('#say').addEventListener('click', e => { e.stopPropagation(); VOICE.say(speaking || $('#mtext').textContent); });
function showNext(fn) { const b = $('#next'); b.hidden = false; b.onclick = e => { e.stopPropagation(); b.hidden = true; fn(); }; }

/* =========================================================
   CENAS
   ========================================================= */
let scene = 0, davi = null, token = 0;
const SCENES = [
  { bg: BG + 'campo.webp', name: 'Pasto', run: scenePasto },
  { bg: BG + 'tenda.webp', name: 'Tenda do rei', run: sceneTenda },
  { bg: IMG + 'bg_riacho.webp', name: 'Riacho', run: sceneRiacho },
  { bg: BG + 'vale.webp', name: 'Vale', run: sceneVale },
];
function clearScene() {
  token++; VOICE.stop();
  for (const p of PUPS.slice()) p.remove(); for (const i of ITEMS.slice()) i.remove();
  layer.innerHTML = ''; fxl.innerHTML = ''; TICKERS.length = 0; count(''); $('#next').hidden = true;
}
function goScene(i) {
  clearScene(); scene = i; $('#bg').style.backgroundImage = `url(${SCENES[i].bg})`;
  [...$('#dots').children].forEach((b, k) => b.classList.toggle('on', k === i));
  SCENES[i].run(token);
}
function makeDots() { SCENES.forEach((s, i) => { const b = document.createElement('button'); b.style.backgroundImage = `url(${s.bg})`; b.title = s.name; b.onclick = e => { e.stopPropagation(); goScene(i); }; $('#dots').appendChild(b); }); }
const alive = tk => tk === token;

// toque no chão: Davi anda até lá. Arrastar o Davi: pega ele no colo.
let ground = { top: 520, bottom: 690 };
stage.addEventListener('pointerdown', e => {
  if (!davi || e.target.closest('.item')) return; SFX.unlock();
  const p = toStage(e.clientX, e.clientY);
  if (e.target === davi.hitEl) return grabDavi(e, p);
  if (davi.walkSpeed === 0) { davi.say('Está pesado demais!'); return; }
  const y = clamp(p.y, ground.top, ground.bottom); davi.walkTo(clamp(p.x, 60, W - 60), y);
});
function grabDavi(e, p) {
  let moved = false; const sx = p.x, sy = p.y, ox = davi.x - p.x, oy = davi.y - p.y, id = e.pointerId;
  stage.setPointerCapture(id);
  const mv = ev => { if (ev.pointerId !== id) return; const q = toStage(ev.clientX, ev.clientY); if (!moved && Math.hypot(q.x - sx, q.y - sy) > 10) { moved = true; davi.held = true; davi.walk = null; } if (moved) { davi.x = clamp(q.x + ox, 60, W - 60); davi.y = clamp(q.y + oy, 200, H); } };
  const up = async ev => {
    if (ev.pointerId !== id) return; stage.removeEventListener('pointermove', mv); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up);
    if (!moved) { davi.onTap && davi.onTap(); return; }
    davi.held = false; const gy = clamp(davi.y, ground.top, ground.bottom);
    if (davi.y < gy - 5) { const y0 = davi.y, t0 = performance.now(); while (true) { const k = Math.min(1, (performance.now() - t0) / 380); davi.y = lerp(y0, gy, k * k); if (k >= 1) break; await new Promise(requestAnimationFrame); } SFX.play('drop'); davi.play(k => ({ bob: Math.sin(k * Math.PI) * 14 }), 300); }
    else davi.y = gy;
  };
  stage.addEventListener('pointermove', mv); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
}
function makeDavi(x, y, h = 285) { davi = new Puppet('davi', { x, y, h }); davi.walkSpeed = 200; return davi; }
const waveR = (k, t) => ({ upperR: -lerp(0, 120, Math.min(1, k * 5)) * (k > .85 ? (1 - k) / .15 : 1), foreR: -30 + Math.sin(t * 14) * 25 * (k < .85 ? 1 : 0), head: 4 });
const cheerJump = k => ({ jump: Math.abs(Math.sin(k * Math.PI * 4)) * 34 });
const cheer = (k, t) => { const up = Math.min(1, k * 6) * (k > .9 ? (1 - k) / .1 : 1); return { upperL: 118 * up, upperR: -118 * up, foreL: -8 * up, foreR: 8 * up, jump: Math.abs(Math.sin(k * Math.PI * 4)) * 34, head: Math.sin(t * 8) * 4 }; };

/* ---------- 1. PASTO ---------- */
async function scenePasto(tk) {
  ground = { top: 560, bottom: 690 };
  const pen = new Item(IMG + 'obj_cercado.webp', { x: 720, y: 520, w: 380, h: 182, drag: false, z: -300 });
  const penFront = new Item(IMG + 'obj_cercado.webp', { x: 720, y: 520, w: 380, h: 182, drag: false, z: 1 });
  penFront.el.style.clipPath = 'polygon(0 34%, 10% 40%, 22% 50%, 33% 55%, 50% 57%, 66% 55%, 80% 46%, 92% 38%, 100% 34%, 100% 100%, 0 100%)'; penFront.el.style.pointerEvents = 'none';
  pen.el.style.pointerEvents = penFront.el.style.pointerEvents = 'none';
  makeDavi(330, 640);
  let inPen = 0, done = false;
  const spots = [[640, 432], [722, 440], [800, 430]];
  const sheepAt = [[110, 610], [470, 690], [250, 700]];
  const sheep = sheepAt.map(([x, y], i) => {
    const s = new Item(CH + 'ovelha.webp', { x, y, w: 100, h: 98, cls: 'sheep', onTap: it => { SFX.bleat(1 + i * .08); it.el.classList.remove('hop'); void it.el.offsetWidth; it.el.classList.add('hop'); bubbleAt(it, ['Béééé!', 'Mééé!', 'Bééé!'][i]); } });
    s.onPick = () => SFX.bleat(1.1 + i * .08);
    s.onDrop = it => {
      if (it.inPen) return;
      if ((it.x > 540 && it.x < 900 && it.y > 380 && it.y < 600) || (it.pushed && it.x > 560 && it.x < 900)) { // dentro do cercado (arrastada ou empurrada pelo Davi)
        it.inPen = true; it.drag = false; const [px, py] = spots[inPen]; inPen++;
        if (it.pushed) { it.el.style.transition = 'left .7s ease-out, top .7s ease-out'; setTimeout(() => it.el.style.transition = '', 800); davi.say(['Entra, ovelhinha!', 'Isso! Pra dentro!', 'Todas guardadas!'][inPen - 1]); }
        it.x = px; it.y = py; it.w = 78; it.h = 76; it.z = 0; it.el.style.zIndex = 300; it.place(); it.el.style.zIndex = 300 + inPen;
        SFX.bleat(1.2); sparkle(px, py - 50, 6); count(`${inPen}/3`);
        if (inPen === 3 && !done) { done = true; finish(); }
      } else { it.y = clamp(it.y, 560, 710); it.place(); }
    };
    return s;
  });
  // com o CAJADO na mão, o Davi vira um rodo: empurra as ovelhas que encosta e arrasta junto as que já pegou
  // sem cajado ele não consegue guiar (só avisa); arrastar com o dedo continua valendo
  const carried = new Set(); let lastX = davi.x, lastY = davi.y, still = 0, nextHint = 0;
  TICKERS.push((now, dt) => {
    if (!davi) return;
    const hasStaff = !!staff.home, mvx = davi.x - lastX, mvy = davi.y - lastY; lastX = davi.x; lastY = davi.y;
    still = Math.hypot(mvx, mvy) > .3 ? 0 : still + dt;
    const air = davi.held && davi.y < ground.top - 30;
    if (!hasStaff || davi.held) carried.clear(); // solta as ovelhas: tirando o cajado ou levantando o Davi
    if (air) return;
    const R = davi.h * (hasStaff ? .4 : .3);
    for (const [i, sh] of sheep.entries()) {
      if (sh.inPen || sh.dragging) { carried.delete(sh); continue; }
      let moved = false;
      if (carried.has(sh)) { sh.x = clamp(sh.x + mvx, 50, W - 50); sh.y = clamp(sh.y + mvy, ground.top, 705); moved = Math.abs(mvx) > .2; }
      const dx = sh.x - davi.x, dy = (sh.y - davi.y) * 2.2, d = Math.hypot(dx, dy);
      if (d < R && d > .01) {
        if (!hasStaff) { if (now > nextHint) { nextHint = now + 5000; davi.say('Preciso do meu cajado!'); staff.el.classList.add('glow'); } continue; }
        const nx = dx / d, ny = dy / d; sh.x = clamp(davi.x + nx * R, 50, W - 50); sh.y = clamp(davi.y + ny * R / 2.2, ground.top, 705);
        if (!carried.has(sh)) { carried.add(sh); if (!sh.lastBleat || now - sh.lastBleat > 1800) { sh.lastBleat = now; SFX.bleat(1 + i * .08); } }
        moved = true;
      }
      if (!moved && !carried.has(sh)) continue;
      sh.el.style.transition = ''; if (Math.abs(mvx) > .2) sh.el.style.transform = mvx > 0 ? 'scaleX(-1)' : ''; sh.place();
      if (sh.x > 560) { sh.pushed = true; sh.onDrop(sh); sh.pushed = false; if (sh.inPen) carried.delete(sh); }
    }
  });
  // anda sozinha de vez em quando
  let nextWander = performance.now() + 2500;
  TICKERS.push(now => { if (now < nextWander) return; nextWander = now + 2200 + Math.random() * 2000; const s = sheep[Math.floor(Math.random() * 3)]; if (s.inPen || s.dragging || carried.has(s)) return; const nx = clamp(s.x + (Math.random() * 160 - 80), 60, 520); s.el.style.transition = 'left 1.4s linear'; s.el.style.transform = nx < s.x ? '' : 'scaleX(-1)'; s.x = nx; s.place(); setTimeout(() => s.el.style.transition = '', 1500); });
  // harpa e cajado no chão
  const harp = new Item(IMG + 'obj_harpa.webp', { x: 520, y: 600, w: 72, h: 93, onTap: () => playHarp(), onDrop: (it, p) => { if (overPup(davi, p)) playHarp(); } });
  let playing = false;
  async function playHarp() {
    if (playing) return; playing = true; davi.walk = null;
    harp.el.style.visibility = 'hidden';
    SFX.play('harp'); const n = setInterval(() => { const p = ptOf(davi.parts.head); notes(p.x + 40, p.y - 40, 1); }, 380);
    davi.say('Eu canto para Deus! ♪', 3000);
    await davi.posePlay('harpa', 4300, (k, t) => ({ jump: Math.abs(Math.sin(t * 2.6)) * 4 }));
    clearInterval(n); harp.el.style.visibility = ''; harp.y = davi.y; harp.x = davi.x + 110; harp.place(); playing = false;
  }
  const staff = new Item(IMG + 'obj_cajado.webp', { x: 190, y: 560, w: 50, h: 265, onDrop: (it, p) => { if (overPup(davi, p)) { it.attach(davi, 'foreL', 15, -40, 52, 280, 0); davi.mods.upperL = 14; davi.mods.foreL = 0; it.el.classList.remove('glow'); davi.say('Agora eu guio as ovelhas!'); } } });
  staff.onPick = () => { davi.mods.upperL = null; davi.mods.foreL = null; };
  // passarinho na árvore
  const bird = new Item(CH + 'passaro.webp', { x: 92, y: 250, w: 62, h: 43, drag: false, onTap: async it => { SFX.play('bird'); it.el.style.transform = 'scaleX(-1)'; await it.flyTo(it.x > 400 ? 92 : 880, it.x > 400 ? 250 : 300, 1400, 120); it.el.style.transform = it.x > 400 ? 'scaleX(-1)' : ''; } });
  davi.onTap = () => { SFX.play('pop'); davi.say(['Oi! Eu sou o Davi!', 'Eu cuido das ovelhas!', 'Deus cuida de mim!'][Math.floor(Math.random() * 3)]); davi.play(waveR, 1600); };
  await wait(400); if (!alive(tk)) return;
  davi.play(waveR, 1600);
  await narrate('Davi era um menino pastor. Ele cuidava das ovelhas do pai e cantava para Deus.');
  if (!alive(tk)) return;
  if (done) return; count(inPen + '/3'); await mission('Leve as 3 ovelhinhas para o cercado! Dê o cajado ao Davi e guie elas com ele, ou arraste com o dedo.');
  async function finish() {
    await wait(500); if (!alive(tk)) return;
    SFX.play('win'); davi.posePlay('comemora', 1800, cheerJump);
    await mission('Muito bem! As ovelhas estão seguras. Toque na harpa para o Davi cantar!');
    if (!alive(tk)) return; harp.el.classList.add('glow'); showNext(() => goScene(1));
  }
}
function bubbleAt(it, text) { const b = div('bubble', layer); b.textContent = text; b.style.left = it.x + 'px'; b.style.top = (it.y - it.h - 8) + 'px'; setTimeout(() => b.remove(), 1300); }

/* ---------- 2. TENDA DO REI SAUL ---------- */
async function sceneTenda(tk) {
  ground = { top: 600, bottom: 700 };
  const saul = new Item(CH + 'saul.webp', { x: 760, y: 680, w: 200, h: 310, drag: false, onTap: () => { SFX.play('pop'); bubbleAt(saul, 'Use a minha armadura!'); } });
  makeDavi(380, 680, 240);
  const worn = new Set(); let phase = 'wear';
  const pieces = {
    capacete: new Item(IMG + 'obj_capacete.webp?v=2', { x: 560, y: 690, w: 86, h: 142 }),
    couraca: new Item(IMG + 'obj_couraca.webp?v=2', { x: 120, y: 690, w: 120, h: 152 }),
    espada: new Item(IMG + 'obj_espada.webp', { x: 640, y: 700, w: 40, h: 230 }),
  };
  pieces.espada.el.style.transform = 'rotate(-62deg)'; pieces.espada.el.style.transformOrigin = '50% 100%';
  const wear = {
    capacete: it => it.attach(davi, 'head', 66, -78, 140, 232, 0), // grande demais (o rei é bem maior), mas com o rosto aparecendo
    // colete grande (é do rei); a parte de trás dentro da gola é vazada, então o pescoço do Davi aparece por dentro
    couraca: it => it.attach(davi, 'torso', 61.5, -8, 200, 254, 0),
    // espada na mão direita, pendurada pelo cabo (ponta arrasta no chão)
    espada: it => { const R = RIGS.davi, f = R.parts.foreR; it.attach(davi, 'foreR', R.hand.R[0] - f.x, R.hand.R[1] - f.y - 47, 52, 300, -8, '50% 16%'); },
  };
  for (const [n, it] of Object.entries(pieces)) {
    it.drag = true;
    it.onPick = () => { it.el.style.transform = ''; };
    it.onDrop = (x, p) => {
      if (phase === 'wear' && overPup(davi, p)) {
        wear[n](it); it.drag = false; worn.add(n); SFX.play('clank'); davi.say(['Uau, que grande!', 'Ufa... pesado!', 'Ih, arrasta no chão!'][worn.size - 1]);
        count(`${worn.size}/3`); if (worn.size === 3) heavy();
      } else { it.y = clamp(it.y, 600, 705); it.place(); }
    };
    it.onTap = async () => {
      if (phase !== 'remove' || !it.home) return;
      it.detach(); it.el.classList.remove('glow'); SFX.play('clank'); worn.delete(n); it.x = clamp(davi.x + { capacete: -130, couraca: 185, espada: -230 }[n], 60, W - 60); it.y -= 60; it.place(); await it.fallTo(clamp(davi.y + 12, 640, 708), 420); if (n === 'espada') { it.el.style.transformOrigin = '50% 100%'; it.el.style.transform = 'rotate(62deg)'; } it.drag = false; count(`${3 - worn.size}/3`);
      if (worn.size === 0) free();
    };
  }
  davi.onTap = () => { if (phase === 'remove') return; SFX.play('pop'); davi.say(phase === 'heavy' ? 'Não consigo andar assim!' : 'Eu vou lutar com o gigante!'); if (phase === 'wear') davi.play(waveR, 1500); };
  async function heavy() {
    phase = 'heavy'; davi.walkSpeed = 0; davi.walk = null;
    davi.mods.rootRot = t => Math.sin(t * 2.6) * 6; davi.mods.legL = t => Math.sin(t * 2.6) * 6; davi.mods.legR = t => Math.sin(t * 2.6) * 6; davi.mods.upperL = 18; davi.mods.upperR = -18;
    await wait(600); if (!alive(tk)) return;
    await narrate('Ih! A armadura ficou grande e pesada demais! O Davi nem conseguia andar.');
    if (!alive(tk)) return;
    phase = 'remove'; count('0/3'); Object.values(pieces).forEach(p => p.el.classList.add('glow'));
    await mission('Toque em cada peça para tirar a armadura do Davi.');
  }
  async function free() {
    phase = 'done'; davi.mods = {}; davi.walkSpeed = 200; Object.values(pieces).forEach(p => p.el.classList.remove('glow'));
    SFX.play('win'); davi.posePlay('comemora', 1600, cheerJump); davi.say('Ufa! Assim é melhor!');
    await wait(900); if (!alive(tk)) return;
    await mission('O Davi preferiu ir do jeito dele: com a funda e a confiança em Deus.');
    if (alive(tk)) showNext(() => goScene(2));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('O gigante Golias desafiava o exército de Israel, e todos tinham medo. Mas o Davi disse ao rei Saul: eu vou lutar com ele!');
  if (!alive(tk)) return;
  if (phase !== 'wear') return; count(worn.size + '/3'); await mission('O rei quis emprestar a armadura dele. Arraste o capacete, a armadura e a espada até o Davi.');
}

/* ---------- 3. RIACHO ---------- */
async function sceneRiacho(tk) {
  ground = { top: 560, bottom: 700 };
  makeDavi(200, 660, 250);
  const bag = new Item(IMG + 'obj_bolsa.webp', { x: 0, y: 0, w: 10, h: 10, drag: false });
  bag.attach(davi, 'torso', 30, 80, 92, 222, 8);
  let got = 0, done = false;
  const spots = [[430, 600, 1], [560, 640, 2], [700, 590, 3], [820, 660, 5], [380, 690, 4], [640, 700, 7], [900, 600, 6]];
  spots.forEach(([x, y, k]) => {
    const st = new Item(IMG + `obj_pedra${k}.webp`, { x, y, w: 46, h: 34 });
    st.el.classList.add('glow');
    st.onDrop = async (it, p) => {
      if (done) return;
      if (overPup(davi, p, 40)) {
        it.drag = false; it.el.classList.remove('glow'); const bp = ptOf(bag.el); await it.flyTo(bp.x, bp.y + 30, 300, 30); it.remove();
        got++; count(`${got}/5`); SFX.play('pop'); sparkle(bp.x, bp.y, 6); davi.say(['Uma!', 'Duas!', 'Três!', 'Quatro!', 'Cinco!'][got - 1], 1100);
        if (got === 5) { done = true; ITEMS.forEach(i => i.el.classList.remove('glow')); finish(); }
      } else { it.y = clamp(it.y, 560, 710); it.place(); }
    };
    st.onTap = it => { SFX.play('pop'); it.el.classList.remove('hop'); void it.el.offsetWidth; it.el.classList.add('hop'); };
  });
  davi.onTap = () => { SFX.play('pop'); davi.say('Preciso de pedrinhas lisas!'); davi.play(waveR, 1400); };
  async function finish() {
    await wait(400); if (!alive(tk)) return; SFX.play('win'); davi.posePlay('comemora', 1600, cheerJump);
    await mission('Cinco pedrinhas na bolsa! Agora o Davi está pronto.');
    if (alive(tk)) showNext(() => goScene(3));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('No caminho, o Davi parou num riacho.');
  if (!alive(tk)) return;
  if (done) return; count(got + '/5'); await mission('Escolha 5 pedrinhas lisas e arraste até o Davi para guardar na bolsa.');
}

/* ---------- 4. VALE: DAVI E GOLIAS ---------- */
async function sceneVale(tk) {
  ground = { top: 600, bottom: 690 };
  const isr = [new Item(CH + 'soldadoisrael.webp', { x: 70, y: 560, w: 84, h: 150, drag: false }), new Item(CH + 'soldadoisrael.webp', { x: 150, y: 545, w: 76, h: 136, drag: false })];
  const fil = new Item(CH + 'soldado.webp', { x: 900, y: 545, w: 86, h: 150, drag: false });
  fil.el.style.transform = 'scaleX(-1)';
  makeDavi(200, 660, 230);
  const gol = new Puppet('golias', { x: 720, y: 640, h: 420 });
  gol.lockRoot = true;
  const sling = new Item(IMG + 'obj_funda.webp', { x: 0, y: 0, w: 10, h: 10, drag: false });
  sling.attach(davi, 'foreR', 271 - davi.rig.parts.foreR.x, 360 - davi.rig.parts.foreR.y - 6, 60, 142, 0, '50% 0');
  let state = 'wait';
  const laugh = async () => { if (state !== 'wait') return; SFX.play('stomp'); gol.say(['Hahaha! Um menino?!', 'Venha lutar comigo!', 'Hahaha!'][Math.floor(Math.random() * 3)], 2000); await gol.posePlay('zomba', 1800, (k, t) => ({ jump: k < .75 ? Math.abs(Math.sin(t * 9)) * 6 : 0 })); if (state === 'wait') { shake(); SFX.play('stomp'); } };
  gol.hitEl.addEventListener('pointerdown', e => { e.stopPropagation(); laugh(); });
  let nextTaunt = performance.now() + 7000;
  TICKERS.push(now => { if (state === 'wait' && now > nextTaunt) { nextTaunt = now + 9000; laugh(); } });
  davi.onTap = () => { if (state !== 'ready') { davi.say('Deus está comigo!'); return; } throwStone(); };
  async function throwStone() {
    state = 'throw'; davi.walk = null; davi.walkSpeed = 0; $('#mission').classList.add('off');
    SFX.play('swirl');
    // levanta o braço e gira a funda sobre a cabeça
    const spin = davi.posePlay('funda', 1900, (k, t) => ({ jump: Math.abs(Math.sin(t * 7)) * 3 }));
    const t0 = performance.now(); const sp = now => { const k = (now - t0) / 1900; if (k > 1 || state !== 'throw') return; sling.el.style.transform = `rotate(${Math.max(0, k - .15) * 360 * 6}deg)`; };
    TICKERS.push(sp); await spin; TICKERS.splice(TICKERS.indexOf(sp), 1);
    // solta!
    const hp = ptOf(davi.hand.R); const target = ptOf(gol.forehead);
    davi.play(k => ({ upperR: lerp(-155, -40, Math.min(1, k * 3)), foreR: lerp(-35, 0, Math.min(1, k * 3)), torso: Math.sin(k * Math.PI) * 6 }), 700);
    sling.el.style.transform = 'rotate(200deg)';
    SFX.play('whoosh');
    const stone = new Item(IMG + 'obj_pedra2.webp', { x: hp.x, y: hp.y, w: 30, h: 22, drag: false }); stone.z = 4000; stone.place();
    await stone.flyTo(target.x, target.y + 11, 650, 110);
    stone.remove(); flash(); SFX.play('boom'); sparkle(target.x, target.y, 10);
    state = 'hit';
    // Golias balança e cai de cara no chão (sem violência)
    gol.say('Ui!', 900);
    await gol.play((k, t) => ({ rootRot: Math.sin(k * Math.PI * 3) * 6, head: -10, upperL: 40, upperR: -40 }), 900);
    await gol.play(k => { const e = k * k; return { rootRot: lerp(0, -86, e), upperL: lerp(40, -6, k), upperR: lerp(-40, 6, k), head: lerp(-10, 8, k), legL: -6 * k, legR: 6 * k }; }, 1100);
    gol.rootRot = -86; gol.mods = { rootRot: -86, upperL: -6, upperR: 6, foreL: 0, foreR: 0, head: 8 };
    gol.setPose('caido'); shake(); SFX.play('boom'); dust(gol.x - 200, gol.y + 10, 9);
    const sr = gol.sprite.getBoundingClientRect(), hd = toStage(sr.left + sr.width * .17, sr.top + 20); const st = div('stars', fxl); st.innerHTML = '<span>⭐</span><span>⭐</span><span>⭐</span>'; st.style.left = hd.x + 'px'; st.style.top = (hd.y - 60) + 'px';
    gol.lids.forEach(l => l.style.transform = 'scaleY(1)'); gol.nextBlink = Infinity;
    await wait(700); if (!alive(tk)) return;
    SFX.play('cheer'); isr.forEach(s => s.el.classList.add('cheer')); fil.el.style.transition = 'left 1.6s ease-in'; fil.x = 1100; fil.place();
    davi.walkSpeed = 200; davi.posePlay('comemora', 2400, cheerJump); davi.say('Obrigado, Deus!', 2400);
    await narrate('A pedra acertou bem na testa do gigante, e ele caiu no chão! Deus deu a vitória ao pequeno Davi.');
    if (!alive(tk)) return; await wait(600); if (!alive(tk)) return;
    $('#end').hidden = false; VOICE.say('Com Deus, a coragem não depende do tamanho.');
  }
  await wait(500); if (!alive(tk)) return;
  laugh(); await wait(300);
  await narrate('O gigante Golias zombou do Davi. Mas o Davi respondeu: eu vou contra você em nome do Senhor!');
  if (!alive(tk) || state !== 'wait') return;
  state = 'ready'; davi.say('Eu confio em Deus!', 1800);
  await mission('Toque no Davi para ele girar a funda!');
}

/* ---------- início ---------- */
(async () => {
  await Promise.all([loadRig('davi'), loadRig('golias'), fetch(IMG + 'poses.json').then(r => r.json()).then(p => { POSES = p; for (const w in p) for (const k in p[w]) new Image().src = IMG + p[w][k].src; })]);
  makeDots(); requestAnimationFrame(loop);
  $('#bg').style.backgroundImage = `url(${SCENES[0].bg})`;
  $('#go').onclick = () => { SFX.unlock(); $('#start').hidden = true; try { document.documentElement.requestFullscreen?.().catch(() => { }); screen.orientation?.lock?.('landscape').catch(() => { }); } catch { } goScene(0); };
  $('#again').onclick = () => { $('#end').hidden = true; goScene(0); };
  const q = new URLSearchParams(location.search).get('cena'); if (q) { $('#start').hidden = true; goScene(+q); }
})();
