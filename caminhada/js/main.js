/* =========================================================
   APP — estado, navegação entre mapa, ficha e história
   ========================================================= */
{
  const $ = s => document.querySelector(s);
  const KEY = 'caminhada.v1';
  const state = (() => { try { return { done: {}, pos: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { done: {}, pos: 0 }; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { } };
  const eraOf = id => ERAS.find(e => e.id === id);

  function progress() {
    const n = Object.keys(state.done).length;
    $('#prog-n').textContent = n; $('#prog-t').textContent = STORIES.length;
    $('#prog-bar').style.width = (n / STORIES.length * 100).toFixed(1) + '%';
  }

  // linha do tempo (eras)
  $('#eras').innerHTML = ERAS.map((e, k) => `${k === 6 ? '<span class="tsep" aria-hidden="true"></span>' : ''}<button class="era" data-era="${e.id}" style="--c:${e.ring}"><i></i><span>${e.name}</span></button>`).join('');
  $('#eras').addEventListener('click', e => { const b = e.target.closest('.era'); if (b) MAP.scrollToEra(b.dataset.era); });

  // ficha da história
  let pick = null;
  function openSheet(i) {
    pick = i; const s = STORIES[i], e = eraOf(s.era), built = !!STORY_DATA[s.id], done = !!state.done[s.id];
    const sh = $('#sheet');
    sh.style.setProperty('--c', e.ring); sh.style.setProperty('--c1', e.c1);
    sh.querySelector('.sh-icon').innerHTML = `<svg viewBox="0 0 100 100">${ICONS(s.id)}</svg>`;
    sh.querySelector('.sh-era').textContent = `${e.name} · história ${i + 1} de ${STORIES.length}`;
    sh.querySelector('.sh-title').textContent = s.title;
    sh.querySelector('.sh-ref').textContent = s.ref;
    sh.querySelector('.sh-sum').textContent = s.sum;
    const play = $('#sh-play'), told = $('#sh-told'), note = sh.querySelector('.sh-note');
    play.hidden = !built; told.hidden = built || done; note.hidden = built;
    play.querySelector('span').textContent = done ? 'Assistir de novo' : 'Assistir história';
    $('#sheet-wrap').hidden = false;
    requestAnimationFrame(() => $('#sheet-wrap').classList.add('open'));
    (built ? play : told.hidden ? $('#sh-close') : told).focus({ preventScroll: true });
  }
  function closeSheet() { const w = $('#sheet-wrap'); w.classList.remove('open'); setTimeout(() => { w.hidden = true; }, 260); }
  $('#sh-close').onclick = closeSheet;
  $('#sheet-wrap').addEventListener('click', e => { if (e.target.id === 'sheet-wrap') closeSheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet-wrap').hidden) closeSheet(); });

  function complete(i) {
    const s = STORIES[i]; const first = !state.done[s.id];
    state.done[s.id] = true; save(); progress();
    return first;
  }
  function advanceFrom(i) {
    MAP.celebrate(i);
    const from = state.pos;
    if (from > i) return;
    const to = Math.min(i + 1, STORIES.length - 1);
    const old = from;
    state.pos = to; save();
    MAP.refreshNode(old);
    const after = () => { MAP.refreshNode(to); };
    if (from === i) setTimeout(() => MAP.walkTo(from, to, after), 450);
    else { MAP.placeAvatar(to); after(); setTimeout(() => MAP.scrollToY(MAP.avatarY()), 100); }
  }

  $('#sh-play').onclick = () => {
    const i = pick, s = STORIES[i]; closeSheet();
    PLAYER.open(s, STORY_DATA[s.id], (m, finished) => { $('#app').inert = false; if (finished) { MAP.scrollToY(MAP.avatarY(), false); advanceFrom(i); } }, () => complete(i));
    $('#app').inert = true;
  };
  $('#sh-told').onclick = () => { const i = pick; closeSheet(); complete(i); advanceFrom(i); };

  $('#here').onclick = () => MAP.scrollToY(MAP.avatarY());
  const face = () => { $('#me-face').innerHTML = AVATAR.head(); };
  $('#me').onclick = () => AVATAR.open(false, () => { face(); MAP.setAvatar(); });

  // montar
  MAP.build($('#map'), state, openSheet);
  PLAYER.bind();
  AVATAR.bind();
  face();
  progress();
  if (!AVATAR.saved()) setTimeout(() => AVATAR.open(true, () => { face(); MAP.setAvatar(); MAP.scrollToY(MAP.avatarY()); }), 350);
  const sc = $('#map-scroll');
  requestAnimationFrame(() => MAP.scrollToY(MAP.avatarY(), false));
  let raf = 0;
  sc.addEventListener('scroll', () => {
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const id = MAP.eraAt(sc.scrollTop);
      document.querySelectorAll('.era').forEach(b => { const on = b.dataset.era === id; if (on && !b.classList.contains('on')) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); b.classList.toggle('on', on); });
    });
  }, { passive: true });
  sc.dispatchEvent(new Event('scroll'));
}
