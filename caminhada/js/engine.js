/* =========================================================
   SOM — efeitos gerados na hora (sem arquivos) + narração por voz
   ========================================================= */
const SOUND = (() => {
  let ctx = null, on = true, voice = null;
  const pref = (() => { try { return JSON.parse(localStorage.getItem('caminhada.som') || 'true'); } catch { return true; } })();
  on = pref;
  const ac = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
  function tone(f, t0, d, type = 'sine', g = .18, f2) {
    const c = ac(); if (!c) return; const o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, c.currentTime + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t0 + d);
    v.gain.setValueAtTime(0, c.currentTime + t0); v.gain.linearRampToValueAtTime(g, c.currentTime + t0 + .015); v.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + d);
    o.connect(v).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + d + .05);
  }
  function noise(t0, d, g = .2, freq = 1200, q = .8) {
    const c = ac(); if (!c) return; const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = g;
    s.connect(f).connect(v).connect(c.destination); s.start(c.currentTime + t0);
  }
  const fx = {
    pop: () => tone(520, 0, .12, 'sine', .16, 900),
    tap: () => { tone(180, 0, .07, 'triangle', .14, 120); noise(0, .05, .12, 2400); },
    shine: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .09, .7, 'sine', .07)),
    chime: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .9, 'triangle', .08)),
    splash: () => noise(0, .5, .22, 900, .6),
    boom: () => { tone(90, 0, .5, 'sine', .35, 40); noise(0, .3, .2, 300); },
    whoosh: () => noise(0, .45, .25, 1600, 1.6),
    cheer: () => { noise(0, 1.2, .1, 1800, .5); [523, 659, 784].forEach((f, i) => tone(f, .2 + i * .1, .5, 'triangle', .06)); },
    choir: () => [392, 494, 587, 784].forEach(f => tone(f, 0, 2.4, 'sine', .045)),
    step: () => tone(300, 0, .06, 'triangle', .05, 220),
  };
  function play(n) { if (on && fx[n]) try { fx[n](); } catch { } }
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    return vs.find(v => /pt-BR/i.test(v.lang) && /Google|Luciana|Francisca|Natural|Neural/i.test(v.name)) || vs.find(v => /pt-BR/i.test(v.lang)) || vs.find(v => /^pt/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { try { speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }; voice = pickVoice(); } catch { } }
  let audio = null;
  // narração gravada (arquivo de voz) quando existir; senão, voz do aparelho
  function speak(text, onend, src) {
    stop();
    if (on && src) {
      try {
        audio = new Audio(src); let done = false; const fin = () => { if (!done) { done = true; onend && onend(); } };
        audio.onended = fin; audio.onerror = () => { if (!done) { done = true; audio = null; speak(text, onend); } };
        audio.play().catch(() => { if (!done) { done = true; audio = null; speak(text, onend); } });
        return;
      } catch { }
    }
    if (!on || !('speechSynthesis' in window)) { onend && setTimeout(onend, Math.max(3500, text.split(' ').length * 380)); return; }
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/["“”]/g, ''));
      u.lang = 'pt-BR'; if (voice) u.voice = voice; u.rate = .93; u.pitch = 1.08;
      let done = false; const fin = () => { if (!done) { done = true; onend && onend(); } };
      u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
      setTimeout(fin, text.split(' ').length * 650 + 4000);
    } catch { onend && onend(); }
  }
  /* vozes engraçadas dos bichos quando a criança toca neles (gravadas com o Gemini) */
  const FALAS = { 'Mé!': 'me', 'Mééé!': 'meee', 'Méééé!': 'meeee', 'Zzz...': 'zzz', 'Roar!': 'roar', 'Rooooar!': 'rooooar', 'Ióóó!': 'iooo', 'Muuu!': 'muuu', 'Fuuun!': 'fuuun',
    'Blub!': 'blub', 'Blub blub!': 'blubblub', 'Que água fresquinha!': 'aguafresquinha', 'Pula, pula!': 'pulapula', 'Eu sou o coelho!': 'eusouocoelho', 'Piu piu!': 'piupiu', 'Pruu!': 'pruu',
    'Que cores!': 'quecores', 'Daqui eu vejo tudo!': 'daquieuvejotudo', 'Cabe a gente?': 'cabeagente', 'Girafa! Gostei do nome.': 'girafagosteidonome', 'Ssssss...': 'ssss' };
  function fala(txt) {
    const n = FALAS[txt]; if (!on || !n) return false;
    try {
      const a = new Audio(`audio/falas/${n}.mp3`), nar = audio;
      if (nar) nar.volume = .3;
      a.onended = a.onerror = () => { if (nar) nar.volume = 1; };
      a.play().catch(() => { if (nar) nar.volume = 1; });
      return true;
    } catch { return false; }
  }
  function stop() { try { if (audio) { audio.pause(); audio = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { } }
  function toggle() { on = !on; try { localStorage.setItem('caminhada.som', JSON.stringify(on)); } catch { } if (!on) stop(); return on; }
  return { play, speak, stop, toggle, fala, get on() { return on; }, unlock: ac };
})();

/* =========================================================
   PLAYER — o quadrinho animado
   ========================================================= */
const PLAYER = (() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let story, meta, idx = 0, cur = null, timers = [], bubbles = new Map(), onExit, onDone, auto = false, autoT = null, hinted = false, finished = false;

  const IN = {
    fade: [{ opacity: 0 }, { opacity: 1 }],
    pop: [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.12)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }],
    rise: [{ opacity: 0, transform: 'translateY(70px)' }, { opacity: 1, transform: 'translateY(0)' }],
    drop: [{ opacity: 0, transform: 'translateY(-90px)' }, { opacity: 1, transform: 'translateY(0)' }],
    grow: [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.06)', offset: .75 }, { opacity: 1, transform: 'scale(1)' }],
    slideL: [{ opacity: 0, transform: 'translateX(-140px)' }, { opacity: 1, transform: 'translateX(0)' }],
    slideR: [{ opacity: 0, transform: 'translateX(140px)' }, { opacity: 1, transform: 'translateX(0)' }],
    burst: [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }],
  };
  const ORIGIN = { pop: '50% 100%', grow: '50% 100%', burst: '50% 30%' };

  function clear() { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; clearTimeout(autoT); bubbles.forEach(b => b.remove()); bubbles.clear(); SOUND.stop(); }
  const at = (ms, fn) => { const t = setTimeout(() => { if (cur) fn(); }, ms); timers.push(t); };

  function api(panelEl) {
    const q = s => panelEl.querySelector(s);
    return {
      q, at,
      every: (ms, fn, start = 0, count = Infinity) => { let n = 0; at(start, () => { fn(); n++; const t = setInterval(() => { if (++n > count) return clearInterval(t); fn(); }, ms); timers.push(t); }); },
      anim: (s, kf, o) => { const el = typeof s === 'string' ? q(s) : s; if (!el || reduce && !o?.must) { if (el && kf.at(-1).opacity != null) el.style.opacity = kf.at(-1).opacity; return; } return el.animate(kf, { fill: 'none', ...o }); },
      walk: (s, dx, dur = 3000, delay = 0) => {
        const el = q(s); if (!el) return; const hop = el.querySelector('.hop');
        if (reduce) { el.style.transform = `translateX(${dx}px)`; return; }
        at(delay, () => { hop?.classList.add('walking'); const a = el.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration: dur, easing: 'ease-in-out', fill: 'forwards' }); a.onfinish = () => hop?.classList.remove('walking'); });
      },
      // ponto (em coordenadas da cena) numa fração da caixa de um elemento
      pt: (sel, fx = .5, fy = .5) => { const el = typeof sel === 'string' ? q(sel) : sel, svg = panelEl.querySelector('svg'); if (!el || !svg) return { x: 0, y: 0 }; const r = el.getBoundingClientRect(), m = svg.getScreenCTM().inverse(); const p = new DOMPoint(r.left + r.width * fx, r.top + r.height * fy).matrixTransform(m); return { x: p.x, y: p.y }; },
      sfx: (n, ms = 0) => at(ms, () => SOUND.play(n)),
      flash: (c = '#fff') => { const f = $('#pl-flash'); f.style.background = c; f.animate([{ opacity: .85 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' }); },
      shake: () => !reduce && $('#pl-stage').animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-8px,4px)' }, { transform: 'translate(7px,-3px)' }, { transform: 'translate(-4px,2px)' }, { transform: 'translate(0,0)' }], { duration: 420 }),
    };
  }

  function bubble(target, text, o = {}) {
    const stage = $('#pl-stage'), host = $('#pl-bubbles');
    if (!target) return;
    const key = o.key || target;
    bubbles.get(key)?.remove();
    const sr = stage.getBoundingClientRect(), tr = target.getBoundingClientRect();
    const b = document.createElement('div');
    b.className = 'bubble' + (o.voice ? ' voice' : '');
    b.textContent = text;
    const face = !o.voice && target.closest && (target.querySelector('[data-face]') || target.closest('[data-face]'));
    if (face) { const im = document.createElement('img'); im.className = 'face'; im.src = face.getAttribute('data-face'); im.alt = ''; b.prepend(im); }
    host.appendChild(b);
    const bw = b.offsetWidth, bh = b.offsetHeight;
    let cx = tr.left + tr.width / 2 - sr.left, top = tr.top - sr.top - 12;
    if (o.voice) { top = Math.max(10, tr.top - sr.top); b.style.top = top + 'px'; }
    else {
      let below = false;
      if (top - bh < 6) { top = Math.min(tr.bottom - sr.top + 12, sr.height - bh - 6); below = true; }
      b.style.top = (below ? top : top - bh) + 'px';
      if (below) b.classList.add('below');
    }
    const left = Math.min(Math.max(8, cx - bw / 2), sr.width - bw - 8);
    b.style.left = left + 'px';
    b.style.setProperty('--tx', Math.min(Math.max(18, cx - left), bw - 18) + 'px');
    if (!reduce) b.animate([{ opacity: 0, transform: 'scale(.6) translateY(8px)' }, { opacity: 1, transform: 'scale(1.04)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
    bubbles.set(key, b);
    const hop = target.querySelector && target.querySelector('.hop');
    if (hop && !reduce) hop.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px) scaleY(1.02)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 900, easing: 'ease-in-out' });
    if (o.dur) setTimeout(() => { if (bubbles.get(key) === b) { b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).onfinish = () => b.remove(); bubbles.delete(key); } }, o.dur);
  }

  function render(i, dir = 1) {
    clear();
    idx = i;
    const p = story.panels[i];
    const stage = $('#pl-stage');
    const el = document.createElement('div');
    el.className = 'panel';
    const cams = ['camIn', 'camL', 'camR', 'camUp'];
    el.innerHTML = `<svg viewBox="0 0 720 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${meta.title}, quadro ${i + 1}">${ART.DEFS}<g class="cam ${cams[i % cams.length]}${p.dim ? ' dim' : ''}">${p.scene()}</g></svg>`;
    const old = cur; cur = el;
    stage.insertBefore(el, $('#pl-bubbles'));
    if (old) {
      if (reduce) old.remove();
      else { old.style.zIndex = 1; old.animate([{ transform: 'translateX(0) rotate(0)', opacity: 1 }, { transform: `translateX(${-dir * 40}%) rotate(${-dir * 4}deg)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.5,0,.75,0)' }).onfinish = () => old.remove(); }
      if (!reduce) el.animate([{ transform: `translateX(${dir * 30}%) rotate(${dir * 3}deg) scale(.94)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 160, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    }
    // rótulo de canto (estilo gibi)
    const lab = $('#pl-label'); lab.textContent = p.label || ''; lab.hidden = !p.label;
    // legenda
    const cap = $('#pl-cap'); cap.textContent = p.text;
    if (!reduce) cap.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 250, fill: 'backwards' });
    $('#pl-prev').disabled = i === 0;
    $('#pl-dots').innerHTML = story.panels.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'seen' : ''}"></i>`).join('');
    // coreografia
    const A = api(el);
    const start = old ? 420 : 120;
    el.querySelectorAll('[data-in]').forEach(n => {
      const t = n.dataset.in, d = +n.dataset.d || 0, dur = +n.dataset.t || 760;
      if (reduce) { n.style.opacity = 1; return; }
      n.style.transformOrigin = ORIGIN[t] || '50% 50%';
      n.animate(IN[t] || IN.fade, { duration: dur, delay: start + d, easing: t === 'pop' || t === 'grow' ? 'cubic-bezier(.2,.9,.3,1.25)' : 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
    });
    (p.says || []).forEach(([sel, txt, ms, dur, kind]) => at(start + ms, () => { bubble(el.querySelector(sel), txt, { voice: kind === 'voice', dur, key: sel }); SOUND.play(kind === 'voice' ? 'shine' : 'pop'); }));
    if (p.run) at(start, () => p.run(A));
    at(start + 200, () => SOUND.speak(p.text, () => autoNext(start), (window.NARRATION || {})[meta.id] ? `audio/${meta.id}/${i + 1}.mp3` : null));
    if (!hinted && i === 0) { hinted = true; const h = $('#pl-hint'); h.hidden = false; setTimeout(() => { h.hidden = true; }, 4200); }
  }

  function autoNext() {
    if (!auto) return;
    const p = story.panels[idx]; const last = Math.max(0, ...(p.says || []).map(s => s[2] + 1800));
    const t0 = performance.now();
    autoT = setTimeout(() => { if (auto && cur) next(); }, Math.max(1600, last - (performance.now() - t0)));
  }
  function next() { if (idx < story.panels.length - 1) render(idx + 1, 1); else finish(); }
  function prev() { if (idx > 0) render(idx - 1, -1); }

  function finish() {
    clear(); finished = true;
    const end = $('#pl-end');
    end.querySelector('.end-icon').innerHTML = `<svg viewBox="0 0 100 100">${ICONS(meta.id)}</svg>`;
    end.querySelector('.end-title').textContent = meta.title;
    const nm = (typeof AVATAR !== 'undefined' && AVATAR.get().name) || '';
    end.querySelector('.end-kicker').textContent = nm ? `Muito bem, ${nm}! Você terminou:` : 'Você terminou!';
    end.querySelector('.end-lesson').textContent = story.lesson;
    end.querySelector('.end-verse').textContent = `“${story.verse.t}”`;
    end.querySelector('.end-ref').textContent = story.verse.ref;
    end.querySelector('.end-talk').innerHTML = story.talk.map(t => `<li>${t.replace(/</g, '&lt;')}</li>`).join('');
    end.hidden = false;
    end.scrollTop = 0;
    SOUND.play('chime');
    SOUND.speak(story.lesson, null, (window.NARRATION || {})[meta.id] ? `audio/${meta.id}/fim.mp3` : null);
    const conf = end.querySelector('.confetti'); conf.innerHTML = '';
    if (!reduce) for (let k = 0; k < 26; k++) { const s = document.createElement('i'); s.style.left = (Math.random() * 100) + '%'; s.style.background = ['#ffd23f', '#ff5a6e', '#3ea8ff', '#5ccb5f', '#8a6cff'][k % 5]; s.style.animationDelay = (Math.random() * .8) + 's'; s.style.animationDuration = (1.8 + Math.random() * 1.4) + 's'; conf.appendChild(s); }
    onDone && onDone(meta, false);
  }

  function open(m, data, exit, done) {
    meta = m; story = data; onExit = exit; onDone = done; finished = false;
    $('#pl-title').textContent = m.title;
    $('#pl-ref').textContent = m.ref;
    $('#pl-end').hidden = true;
    const pl = $('#player'); pl.hidden = false; document.body.classList.add('playing');
    cur = null; $('#pl-stage').querySelectorAll('.panel').forEach(n => n.remove());
    SOUND.unlock();
    syncButtons();
    requestAnimationFrame(() => render(0));
  }
  function close() { clear(); cur = null; $('#player').hidden = true; document.body.classList.remove('playing'); onExit && onExit(meta, finished); }
  function syncButtons() { $('#pl-sound').setAttribute('aria-pressed', SOUND.on); $('#pl-sound').classList.toggle('off', !SOUND.on); $('#pl-auto').setAttribute('aria-pressed', auto); $('#pl-auto').classList.toggle('on', auto); }

  function bind() {
    $('#pl-next').onclick = next; $('#pl-prev').onclick = prev; $('#pl-close').onclick = close;
    $('#pl-sound').onclick = () => { SOUND.toggle(); syncButtons(); if (SOUND.on && cur) SOUND.speak(story.panels[idx].text); };
    $('#pl-auto').onclick = () => { auto = !auto; syncButtons(); if (auto) autoNext(); else clearTimeout(autoT); };
    $('#pl-again').onclick = () => { $('#pl-end').hidden = true; finished = false; render(0); };
    $('#pl-continue').onclick = close;
    const stage = $('#pl-stage');
    let sx = null, sy = null, moved = false;
    stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; moved = false; });
    stage.addEventListener('pointerup', e => {
      if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { moved = true; dx < 0 ? next() : prev(); }
    });
    stage.addEventListener('click', e => {
      if (moved) return;
      const t = e.target.closest('[data-tap]'); if (!t || !cur || !cur.contains(t)) return;
      const txt = t.dataset.tap;
      if (!SOUND.fala(txt)) SOUND.play('pop');
      if (!reduce) {
        if (t.classList.contains('hop')) t.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-26px)', offset: .4 }, { transform: 'translateY(0)', offset: .75 }, { transform: 'translateY(-6px)', offset: .87 }, { transform: 'translateY(0)' }], { duration: 620, easing: 'ease-out' });
        else { t.style.transformBox = 'fill-box'; t.style.transformOrigin = '50% 50%'; t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)', offset: .4 }, { transform: 'scale(.95)', offset: .7 }, { transform: 'scale(1)' }], { duration: 520 }); }
      }
      if (txt && txt !== '✨') bubble(t, txt, { dur: 2200, key: 'tap' });
      else sparkleAt(e);
    });
    document.addEventListener('keydown', e => {
      if ($('#player').hidden) return;
      if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === 'Escape') close();
    });
  }
  function sparkleAt(e) {
    const sr = $('#pl-stage').getBoundingClientRect(), s = document.createElement('div'); s.className = 'tapspark';
    s.style.left = (e.clientX - sr.left) + 'px'; s.style.top = (e.clientY - sr.top) + 'px'; $('#pl-bubbles').appendChild(s); setTimeout(() => s.remove(), 900);
  }
  return { open, bind, close };
})();
