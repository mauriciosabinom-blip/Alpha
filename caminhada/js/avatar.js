/* =========================================================
   AVATAR — a criança cria o próprio peregrino (estilo Avatar World)
   Tipos: menino, menina ou Jesus.
   ========================================================= */
const AVATAR = (() => {
  const $ = s => document.querySelector(s);
  const KEY = 'caminhada.avatar';
  const OPT = {
    g: [['menino', 'Menino'], ['menina', 'Menina'], ['jesus', 'Jesus']],
    skin: ['#fbe0cc', '#f3cba8', '#e8b58c', '#d9a27c', '#c48a5e', '#a8714a', '#83543a', '#5e3a24'],
    hair: [['short', 'Repicado'], ['spiky', 'Espetado'], ['sidepart', 'De lado'], ['buzz', 'Raspadinho'], ['curly', 'Cacheado'], ['afro', 'Black power'], ['wavy', 'Ondulado médio'], ['long', 'Liso comprido'], ['longwavy', 'Ondulado comprido'], ['ponytail', 'Rabo de cavalo'], ['twintails', 'Maria-chiquinha'], ['braids', 'Tranças'], ['bob', 'Chanel'], ['bun', 'Coque'], ['puffs', 'Pompons'], ['pixie', 'Curtinho de lado']],
    hairC: ['#1a110b', '#3b2416', '#5e3a20', '#8a4a22', '#b5652a', '#d9a04a', '#f0d08a', '#e8e4dc', '#e0608f', '#5a8fe0', '#8a6cff', '#3fae7a'],
    eyes: ['#6b3e1f', '#2b1a12', '#8a6a3a', '#3f8f5a', '#3e7fc9', '#7a8a99', '#8a5ac9'],
    eyeShape: [['round', 'Redondo'], ['almond', 'Amendoado'], ['smile', 'Sorrindo']],
    outfit: [['tunica', 'Túnica curta'], ['longa', 'Túnica longa'], ['vestido', 'Vestido'], ['manto', 'Com manto'], ['colete', 'Com colete'], ['capa', 'Com capa'], ['pastor', 'De pastor']],
    robe: ['#ff8a3d', '#ffd23f', '#e5484d', '#ff6f91', '#8a6cff', '#3ea8ff', '#2fb5a8', '#5ccb5f', '#a0703f', '#f5efe2', '#6b7a8f', '#2f3f6a'],
    detail: ['#3f73c9', '#ffd23f', '#e5484d', '#b8322a', '#ff6f91', '#8a6cff', '#5ccb5f', '#7a4a28', '#f5efe2', '#1d2742'],
    mantle: ['#b8322a', '#8e1f2f', '#6a3fa0', '#2f5fb0', '#d9a22a'],
    acc: [['staff', 'Cajado'], ['bag', 'Bolsinha'], ['scarf', 'Lenço'], ['headband', 'Tiara'], ['flower', 'Flor'], ['glasses', 'Óculos'], ['crown', 'Coroa'], ['wrap', 'Turbante']],
    accJesus: [['crown', 'Coroa de Rei'], ['staff', 'Cajado']],
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function random() {
    const g = Math.random() < .5 ? 'menino' : 'menina';
    const hairs = g === 'menino' ? ['short', 'spiky', 'sidepart', 'curly', 'afro', 'buzz', 'wavy'] : ['long', 'longwavy', 'ponytail', 'twintails', 'braids', 'puffs', 'bob', 'bun', 'pixie', 'curly'];
    const acc = {}; if (Math.random() < .5) acc.staff = 1; if (Math.random() < .3) acc.bag = 1; if (g === 'menina' && Math.random() < .4) acc[pick(['headband', 'flower'])] = 1;
    return { g, skin: pick(OPT.skin), hair: pick(hairs), hairC: pick(OPT.hairC.slice(0, 7)), eyes: pick(OPT.eyes.slice(0, 6)), eyeShape: 'round', freckles: Math.random() < .2, robe: pick(OPT.robe), outfit: g === 'menina' ? pick(['longa', 'vestido', 'capa', 'manto']) : pick(['tunica', 'colete', 'pastor', 'capa']), detail: pick(OPT.detail), mantle: OPT.mantle[0], acc, name: '' };
  }
  let a = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } })();
  let stored = !!a;
  if (a) { a.detail = a.detail || a.sash || '#3f73c9'; a.outfit = a.outfit || (a.g === 'menina' ? 'longa' : 'tunica'); a.mantle = a.mantle || OPT.mantle[0]; a.acc = a.acc || {}; }
  const saved = () => stored;
  const get = () => a || (a = random());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { } };
  const isAdult = x => x.g === 'jesus';

  function opts(x = get(), extra = {}) {
    if (x.g === 'jesus') return { sprite: 'jesus', male: true, gentle: true, aL: 38, aR: 38, skin: '#e0ab84', hair: '#4a2c1a', hairStyle: 'wavy', beard: '#4a2c1a', iris: '#5a3420', robe: '#f7f3ea', outfit: 'manto', detail: x.mantle || OPT.mantle[0], sash: '#d9a22a', crown: !!x.acc.crown, hold: x.acc.staff ? 'staff' : '', ...extra };
    const acc = x.acc || {};
    return { kid: true, male: x.g === 'menino', lashes: x.g === 'menina', skin: x.skin, hair: x.hairC, hairStyle: acc.wrap ? 'wrap' : x.hair, wrap: x.detail, iris: x.eyes, eyeShape: x.eyeShape, freckles: !!x.freckles,
      robe: x.robe, outfit: x.outfit, detail: x.detail, sash: x.outfit === 'manto' ? x.detail : x.detail, accent: x.detail,
      hold: acc.staff ? 'staff' : '', bag: acc.bag ? '#b07a45' : null, scarf: acc.scarf ? x.detail : null, headband: acc.headband ? x.detail : null, flower: acc.flower ? '#ff6f91' : null, glasses: acc.glasses ? '#3a2418' : null, crown: !!acc.crown, ...extra };
  }
  const person = (x, extra) => ART.person(opts(x, extra));
  const VB = { head: ['-38 -150 76 76', '-38 -180 76 76'], body: ['-62 -152 124 164', '-80 -190 160 200'] };
  const vb = (x, kind) => VB[kind][isAdult(x) ? 1 : 0];
  const head = (x = get()) => isAdult(x) ? `<img class="facethumb" src="${ART.spriteHead('jesus')}" alt="">` : `<svg viewBox="${vb(x, 'head')}" aria-hidden="true">${ART.DEFS}<g filter="url(#toon)">${ART.person(opts(x, { hold: '', bag: null }))}</g></svg>`;
  const mapScale = (x = get()) => isAdult(x) ? .4 : .44;

  /* ---------- criador ---------- */
  let tab = 'eu', draft = null, onDone = null;
  const TABS = [['eu', 'Eu'], ['rosto', 'Rosto'], ['cabelo', 'Cabelo'], ['roupa', 'Roupa'], ['enfeites', 'Enfeites']];
  const sw = (key, c, on) => `<button class="sw${on ? ' on' : ''}" data-k="${key}" data-v="${c}" style="--c:${c}" aria-label="${key} ${c}" aria-pressed="${on}"></button>`;
  const thumb = (key, v, label, x, on, kind = 'head') => isAdult(x) && kind === 'head' ? `<button class="th ${kind}${on ? ' on' : ''}" data-k="${key}" data-v="${v}" aria-pressed="${on}"><img class="facethumb" src="${ART.spriteHead('jesus')}" alt="" style="width:${key === 'g' ? 88 : 72}px;height:${key === 'g' ? 88 : 72}px;border-radius:14px"><span>${label}</span></button>` : `<button class="th ${kind}${on ? ' on' : ''}" data-k="${key}" data-v="${v}" aria-pressed="${on}"><svg viewBox="${vb(x, kind)}" aria-hidden="true">${ART.DEFS}<g filter="url(#toon)">${ART.person(opts(x, kind === 'head' ? { hold: '', bag: null } : {}))}</g></svg><span>${label}</span></button>`;

  function panel() {
    const d = draft, J = d.g === 'jesus'; let h = '';
    if (tab === 'eu') {
      h += `<h3>Quem vai caminhar?</h3><div class="ths three">${OPT.g.map(([v, l]) => thumb('g', v, l, v === 'jesus' ? { ...d, g: v } : { ...d, g: v, hair: v === d.g ? d.hair : (v === 'menino' ? 'short' : 'long'), outfit: v === d.g ? d.outfit : (v === 'menino' ? 'tunica' : 'longa') }, d.g === v)).join('')}</div>`;
      if (!J) h += `<h3>Cor da pele</h3><div class="sws">${OPT.skin.map(c => sw('skin', c, d.skin === c)).join('')}</div>`;
      else h += `<p class="cr-note">Jesus caminha com você por toda a Bíblia! Ele já vem prontinho: é só escrever o seu nome e começar.</p>`;
    }
    if (tab === 'rosto') {
      if (J) h += `<p class="cr-note">O rosto de Jesus já vem pronto. Experimente o manto e a coroa nas outras abas.</p>`;
      else {
        h += `<h3>Jeito dos olhos</h3><div class="ths">${OPT.eyeShape.map(([v, l]) => thumb('eyeShape', v, l, { ...d, eyeShape: v }, (d.eyeShape || 'round') === v)).join('')}</div>`;
        h += `<h3>Cor dos olhos</h3><div class="sws eyes">${OPT.eyes.map(c => sw('eyes', c, d.eyes === c)).join('')}</div>`;
        h += `<h3>Sardinhas</h3><div class="ths">${thumb('freckles', '0', 'Sem', { ...d, freckles: false }, !d.freckles)}${thumb('freckles', '1', 'Com sardas', { ...d, freckles: true }, !!d.freckles)}</div>`;
      }
    }
    if (tab === 'cabelo') {
      if (J) h += `<p class="cr-note">O cabelo de Jesus já vem pronto.</p>`;
      else {
        h += `<h3>Penteado</h3><div class="ths">${OPT.hair.map(([v, l]) => thumb('hair', v, l, { ...d, hair: v, acc: { ...d.acc, wrap: 0 } }, d.hair === v)).join('')}</div>`;
        h += `<h3>Cor do cabelo</h3><div class="sws">${OPT.hairC.map(c => sw('hairC', c, d.hairC === c)).join('')}</div>`;
      }
    }
    if (tab === 'roupa') {
      if (J) h += `<p class="cr-note">A roupa de Jesus já vem pronta.</p>`;
      else {
        h += `<h3>Tipo de roupa</h3><div class="ths">${OPT.outfit.map(([v, l]) => thumb('outfit', v, l, { ...d, outfit: v }, d.outfit === v, 'body')).join('')}</div>`;
        h += `<h3>Cor da roupa</h3><div class="sws">${OPT.robe.map(c => sw('robe', c, d.robe === c)).join('')}</div>`;
        h += `<h3>Cor da faixa e dos detalhes</h3><div class="sws">${OPT.detail.map(c => sw('detail', c, d.detail === c)).join('')}</div>`;
      }
    }
    if (tab === 'enfeites' && J) h += `<p class="cr-note">Jesus não precisa de enfeites: Ele já é o Rei!</p>`;
    else if (tab === 'enfeites') {
      const list = J ? OPT.accJesus : OPT.acc;
      h += `<h3>Toque para colocar ou tirar</h3><div class="ths">${list.map(([v, l]) => thumb('acc', v, l, { ...d, acc: { [v]: 1 } }, !!d.acc[v], v === 'staff' || v === 'bag' || v === 'scarf' ? 'body' : 'head')).join('')}</div>`;
    }
    $('#cr-panel').innerHTML = h;
    document.querySelectorAll('.cr-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  }
  function preview(bounce) {
    const svg = $('#cr-svg'), J = isAdult(draft);
    svg.setAttribute('viewBox', J ? '-110 -198 220 210' : '-90 -156 180 168');
    svg.innerHTML = `${ART.DEFS}${J ? ART.glow(0, -100, 130, '#fff3b0', .6) : ''}<ellipse cx="0" cy="4" rx="78" ry="14" fill="#000" opacity=".1"/>${ART.place(person(draft, { cls: 'waving' }), 0, 0, 1, { id: 'cr-me', sw: 30 })}`;
    if (bounce && !matchMedia('(prefers-reduced-motion: reduce)').matches) svg.querySelector('.hop')?.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-14px) scale(1.04,.96)', offset: .4 }, { transform: 'translateY(0) scale(.97,1.03)', offset: .75 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    const nm = draft.name;
    $('#cr-hello').textContent = J ? (nm ? `${nm}, eu caminho com você!` : 'Eu caminho com você!') : nm ? `Oi, ${nm}!` : (draft.g === 'menina' ? 'Oi! Sou sua peregrina.' : 'Oi! Sou seu peregrino.');
  }
  function open(isFirst, done) {
    onDone = done; draft = JSON.parse(JSON.stringify(get())); tab = 'eu';
    $('#cr-name').value = draft.name || '';
    $('#cr-sub').textContent = isFirst ? 'Antes de começar, monte quem vai caminhar com você pela Bíblia!' : 'Mude o que quiser.';
    $('#cr-cancel').hidden = isFirst;
    $('#creator').hidden = false; document.body.classList.add('creating');
    panel(); preview();
  }
  function close(ok) {
    if (ok) { draft.name = $('#cr-name').value.trim().slice(0, 16); a = draft; save(); stored = true; SOUND.play('chime'); }
    $('#creator').hidden = true; document.body.classList.remove('creating');
    ok && onDone && onDone(a);
  }
  function bind() {
    $('#cr-tabs').innerHTML = TABS.map(([t, l]) => `<button role="tab" data-t="${t}">${l}</button>`).join('');
    $('#cr-tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; panel(); SOUND.play('step'); } };
    $('#cr-panel').onclick = e => {
      const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.v;
      if (k === 'acc') { draft.acc[v] ? delete draft.acc[v] : draft.acc[v] = 1; }
      else if (k === 'freckles') draft.freckles = v === '1';
      else if (k === 'g') {
        if (draft.g !== v && v !== 'jesus' && draft.g !== 'jesus') {
          if (v === 'menino' && ['long', 'longwavy', 'ponytail', 'twintails', 'braids', 'puffs', 'bob', 'bun', 'pixie'].includes(draft.hair)) draft.hair = 'short';
          if (v === 'menina' && ['short', 'spiky', 'sidepart', 'buzz'].includes(draft.hair)) draft.hair = 'long';
          if (v === 'menino' && draft.outfit === 'vestido') draft.outfit = 'tunica';
        }
        if (v !== 'jesus' && !draft.skin) Object.assign(draft, random(), { g: v });
        draft.g = v;
      }
      else if (k === 'hair') { draft.hair = v; delete draft.acc.wrap; }
      else draft[k] = v;
      SOUND.unlock(); SOUND.play('pop'); panel(); preview(true);
    };
    $('#cr-rand').onclick = () => { const n = draft.name; draft = random(); draft.name = n; SOUND.unlock(); SOUND.play('shine'); panel(); preview(true); };
    $('#cr-name').oninput = () => { draft.name = $('#cr-name').value.trim().slice(0, 16); preview(); };
    $('#cr-done').onclick = () => close(true);
    $('#cr-cancel').onclick = () => close(false);
    $('#cr-svg').onclick = () => { SOUND.unlock(); SOUND.play('pop'); preview(true); };
  }
  return { saved, get, person, head, open, bind, mapScale };
})();
