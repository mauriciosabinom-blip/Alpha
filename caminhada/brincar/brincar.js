/* =========================================================
   BRINCAR — Davi e Golias (modo "boneco articulado", estilo cartoon 2D)
   Mundo LARGO: cada cena é mais comprida que a tela; a câmera acompanha o Davi
   e o cenário vai sendo revelado para o lado (3 camadas com parallax, ver bg.js).
   Personagens montados em peças (cabeça, tronco, braço, antebraço, pernas)
   que giram nas juntas. Objetos soltos para arrastar e tocar.
   Tudo em coordenadas de MUNDO (x de 0 até WW); a tela mostra W=960 de cada vez.
   ========================================================= */
'use strict';
const $ = s => document.querySelector(s);
let W = 960; const H = 716; // W = largura visível: cresce em tela larga (celular deitado) p/ ocupar a tela toda
const stage = $('#stage'), world = $('#world'), layer = $('#layer'), fxl = $('#fx'), hud = $('#hud');
const BGL = { far: $('#bgfar'), mid: $('#bgmid'), near: $('#bgnear') };
const IMG = 'img/';
let SC = 1, OX = 0, OY = 0;

/* ---------- tela: encaixa o palco em QUALQUER tela deitada (celular, tablet/iPad, notebook, monitor largo) ----------
   O palco tem altura fixa H=716; a largura visível W se adapta (760..1500) ao formato da tela:
   - bem largo (celular deitado, >= ~16:9.5): enche a largura, corta até 20% do céu;
   - 16:10 / 3:2 / 4:3 (notebook, iPad deitado): W=960 e corta só um pouco do céu;
   - mais quadrado (iPad em tela dividida, janela estreita): enche a altura e mostra menos dos lados.
   Em pé (retrato) aparece o aviso "gire a tela". */
let VT = 0; // topo visível do palco (corta um pouco do céu quando precisa)
function fit() {
  const iw = innerWidth, ih = innerHeight, asp = iw / ih;
  if (asp >= 960 / (H * .8)) SC = ih / (H * .8);
  else if (asp >= 960 / H) SC = iw / 960;
  else SC = Math.min(ih / H, iw / 760);
  W = Math.round(Math.min(1500, Math.max(760, iw / SC)));
  stage.style.width = hud.style.width = W + 'px';
  stage.style.borderRadius = W * SC >= iw - 2 ? '0' : '';
  OX = (iw - W * SC) / 2;
  OY = ih >= H * SC ? (ih - H * SC) / 2 : ih - H * SC;
  VT = Math.max(0, -OY / SC);
  stage.style.transform = `translate(${OX}px,${OY}px) scale(${SC})`;
  hud.style.height = (H - VT) + 'px';
  hud.style.transform = `translate(${OX}px,${Math.max(0, OY)}px) scale(${SC})`;
  // cartões (entrada, fim, gire a tela): crescem em tela grande, encolhem em tela pequena
  document.documentElement.style.setProperty('--ui', Math.max(.7, Math.min(1.8, iw / 900, ih / 560)).toFixed(3));
}
addEventListener('resize', fit); fit();
// iPad/iPhone: ao girar, o tamanho novo às vezes só chega depois do evento
addEventListener('orientationchange', () => { for (const t of [100, 350, 800]) setTimeout(() => { fit(); dispatchEvent(new Event('fitou')); }, t); });
if (window.visualViewport) visualViewport.addEventListener('resize', fit);

/* ---------- câmera ---------- */
let WW = W, camX = 0, camT = 0, camMode = 'davi';
function camTick(dt) {
  if (camMode === 'davi' && davi) camT = davi.x - W * .42;
  else if (typeof camMode === 'number') camT = camMode;
  camT = clamp(camT, 0, WW - W);
  camX += (camT - camX) * Math.min(1, dt * 4.5);
  if (Math.abs(camT - camX) < .3) camX = camT;
  world.style.transform = `translateX(${-camX}px)`;
  BGL.far.style.transform = `translateX(${-camX * BG.SPEED.far}px)`;
  BGL.mid.style.transform = `translateX(${-camX * BG.SPEED.mid}px)`;
}
const camLook = x => { camMode = x - W / 2; };
const camFollow = () => { camMode = 'davi'; };

const toStage = (cx, cy) => ({ x: (cx - OX) / SC + camX, y: (cy - OY) / SC });
const ptOf = el => { const r = el.getBoundingClientRect(); return toStage(r.left + r.width / 2, r.top + r.height / 2); };
const div = (cls, parent) => { const d = document.createElement('div'); if (cls) d.className = cls; if (parent) parent.appendChild(d); return d; };
const wait = ms => new Promise(r => setTimeout(r, ms));
/* IDIOMAS (15/12/2026, usuário: 'tela de idioma PT/EN/ES no início e gravar todas as falas em inglês e espanhol').
   O jogo continua escrito em português; T(pt) devolve a tradução (i18n/en.json, es.json, montados por i18n/monta.mjs).
   Um observador troca TODO texto que aparece na tela (balões, narração, botões, Minha História) sem mexer em cada cena.
   Frase nova no jogo: rodar i18n/extrai.mjs, traduzir no trad_3.tsv e i18n/monta.mjs. Vozes: audio/<idioma>/falas.json. */
const LANGS = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };
let LANG = LANGS[localStorage.getItem('brincar.lang')] ? localStorage.getItem('brincar.lang') : 'pt';
const DIC = {};
function T(s) {
  if (LANG === 'pt' || s == null) return s; const d = DIC[LANG]; if (!d) return s;
  const raw = String(s), k = raw.trim(); if (!k) return s; if (d[k] != null) return raw.replace(k, d[k]);
  const sem = k.replace(/\s*♪$/, ''); if (sem !== k && d[sem]) return d[sem] + ' ♪';
  const m = k.match(/^(.*?)(: essa história vem em breve!)$/); if (m && d[m[1]]) return d[m[1]] + d[m[2]];
  const nn = k.match(/^(\d+\. |▶ |🔒 )(.+)$/); /* ▶ e 🔒: nomes do mapa ficavam em português nos outros idiomas (22/12/2026) */ if (nn && d[nn[2]]) return nn[1] + d[nn[2]];
  const o = k.match(/^Oi! Eu sou (.+)$/); if (o && d['Oi! Eu sou']) return d['Oi! Eu sou'] + ' ' + o[1];
  return s;
}
const I18N = (() => {
  const ORIG = new WeakMap(), POS = new WeakMap(), ATR = ['aria-label', 'title', 'placeholder'];
  const texto = n => { // n = nó de texto
    const v = n.nodeValue; if (POS.get(n) === v) return; // fomos nós que trocamos
    ORIG.set(n, v); const t = T(v); if (t !== v) { POS.set(n, t); n.nodeValue = t; }
  };
  const atrib = (el, a) => { const v = el.getAttribute(a); if (v == null) return; const k = '__pt_' + a;
    if (el[k + '_pos'] === v) return; el[k] = v; const t = T(v); if (t !== v) { el[k + '_pos'] = t; el.setAttribute(a, t); } };
  const varre = r => { if (r.nodeType === 3) return texto(r); if (r.nodeType !== 1 || r.tagName === 'SCRIPT' || r.tagName === 'STYLE') return;
    for (const a of ATR) if (r.hasAttribute(a)) atrib(r, a);
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) { const p = n.parentNode; if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) continue; texto(n); } else for (const a of ATR) if (n.hasAttribute(a)) atrib(n, a); } };
  const obs = new MutationObserver(ms => { for (const m of ms) {
    if (m.type === 'characterData') texto(m.target);
    else if (m.type === 'attributes') atrib(m.target, m.attributeName);
    else for (const n of m.addedNodes) varre(n);
  } });
  // troca de idioma: devolve o português guardado e traduz de novo
  function refaz() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { if (ORIG.has(n)) { const pt = ORIG.get(n); POS.delete(n); n.nodeValue = pt; } }
      else for (const a of ATR) if (n['__pt_' + a] != null) { delete n['__pt_' + a + '_pos']; n.setAttribute(a, n['__pt_' + a]); }
    }
    varre(document.body); if (document.title.startsWith('World Bible: ')) document.title = 'World Bible: ' + T(document.title.slice(13));
    document.documentElement.lang = LANGS[LANG];
  }
  const carrega = l => DIC[l] ? Promise.resolve() : fetch(`i18n/${l}.json?v=7`).then(r => r.json()).then(j => { DIC[l] = j; }).catch(() => { DIC[l] = {}; });
  async function set(l) { if (!LANGS[l]) return; LANG = l; localStorage.setItem('brincar.lang', l); if (l !== 'pt') await carrega(l); if (LANG !== l) return; refaz(); try { VOICE.setLang(l); } catch { } marca(); }
  const marca = () => document.querySelectorAll('#langs button, .langs button').forEach(b => b.classList.toggle('on', b.dataset.l === LANG));
  function inicia() {
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATR });
    document.querySelectorAll('#langs button, .langs button').forEach(b => b.onclick = e => { e.stopPropagation(); try { SFX.play('pop'); } catch { } set(b.dataset.l); });
    marca(); if (LANG !== 'pt') carrega(LANG).then(refaz);
  }
  if (document.body) inicia(); else document.addEventListener('DOMContentLoaded', inicia);
  return { set, get lang() { return LANG; } };
})();
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- som (gerado na hora) ---------- */
const SFX = (() => {
  let c = null;
  /* VOLUME GERAL (22/12/2026, pesquisa nº 4: trovão, onda e vento disputavam com a narração, que é a única instrução de quem não lê).
     Todo som sai por um de dois canais: 'fundo' (chuva, vento, cliques) baixa para 40% enquanto alguém fala; 'cena' (rugido, trovão, bichos,
     porta...) é parte da história e só baixa para 75%. Quem avisa é a fila do VOICE (SFX.fala). Som novo: SEMPRE ligar em saida(), nunca em x.destination. */
  const NIVEL = { fundo: .4, cena: .75 }, canais = {}; let bus = 'fundo', falando = false;
  const DA_CENA = new Set(['rugido', 'roar', 'roarLeoa', 'trovao', 'thunder', 'trumpet', 'neigh', 'cavalos', 'zurro', 'mu', 'splash', 'gulp', 'knock', 'toc', 'bate', 'coro', 'anjo', 'boom', 'stomp']);
  function ac() {
    if (!c || c.state === 'closed') { c = new (window.AudioContext || window.webkitAudioContext)(); for (const k in NIVEL) { const g = canais[k] = c.createGain(); g.gain.value = falando ? NIVEL[k] : 1; g.connect(c.destination); } }
    acorda(); return c;
  }
  // iPhone: trocar de app ou apagar a tela deixa o áudio 'interrupted' (não só 'suspended') e os efeitos voltavam mudos
  const acorda = () => { if (c && c.state !== 'running' && c.state !== 'closed' && !document.hidden) { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } };
  document.addEventListener('visibilitychange', acorda); document.addEventListener('pointerdown', acorda, true);
  const saida = () => canais[bus];
  function fala(on) { falando = on; if (!c) return; for (const k in canais) { const g = canais[k].gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(on ? NIVEL[k] : 1, on ? t : t + .35, on ? .08 : .3); } } // volta devagar, depois do respiro entre uma fala e outra
  function tone(f, t0, d, type = 'sine', g = .18, f2) {
    const x = ac(), o = x.createOscillator(), v = x.createGain(), t = x.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(v).connect(saida()); o.start(t); o.stop(t + d + .05);
  }
  function noise(t0, d, g = .2, freq = 1200, q = .8) {
    const x = ac(), b = x.createBuffer(1, x.sampleRate * d, x.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const s = x.createBufferSource(), f = x.createBiquadFilter(), v = x.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = g;
    s.connect(f).connect(v).connect(saida()); s.start(x.currentTime + t0);
  }
  function bleat(p = 1) { // "béé" com tremido
    const x = ac(), o = x.createOscillator(), lfo = x.createOscillator(), lg = x.createGain(), v = x.createGain(), f = x.createBiquadFilter(), t = x.currentTime;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(420 * p, t); o.frequency.linearRampToValueAtTime(380 * p, t + .55);
    lfo.frequency.value = 11; lg.gain.value = 28 * p; lfo.connect(lg).connect(o.frequency);
    f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.4;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.22, t + .05); v.gain.setValueAtTime(.2, t + .4); v.gain.exponentialRampToValueAtTime(.0001, t + .6);
    o.connect(f).connect(v).connect(saida()); o.start(t); lfo.start(t); o.stop(t + .65); lfo.stop(t + .65);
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
  // SONS GRAVADOS DE VERDADE (11/12/2026): animais, natureza e objetos vêm de gravações livres (Freesound, domínio público CC0),
  // em audio/sfx_*.mp3 (lista em audio/sfx_creditos.json). Se o arquivo ainda não carregou, cai no som sintetizado acima.
  const GRAV = { mu: 'mu', roar: 'leao', rugido: 'leao', roarLeoa: 'leoa', ronrom: 'ronrom', trumpet: 'elefante', neigh: 'cavalo', cavalos: 'cavalos', squeak: 'rato', coo: 'pomba', bird: 'passaro',
    thunder: 'trovao', trovao: 'trovao', onda: 'onda', splash: 'splash', vento: 'vento', bolha: 'bolha', gulp: 'gulp', knock: 'martelo', toc: 'porta', bate: 'porta', pedra: 'pedra',
    tamborim: 'tamborim', coro: 'doce', anjo: 'doce', zurro: 'burro', bleat: 'ovelha' }; // coro/anjo (14/12/2026): a gravação de coral assustava as crianças; agora é um arpejo doce de caixinha de música (brincar_imgtool/som_doce.js)
  const VOL = { rugido: .22 }; // rugido dos leões do Daniel bem mais baixo (13/12/2026: assustava as crianças)
  const brutos = {}, bufs = {};
  for (const a of new Set(Object.values(GRAV))) fetch('audio/sfx_' + a + '.mp3?v=6').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) brutos[a] = b; }).catch(() => { });
  function gravado(n, rate = 1, vol = .8) {
    const a = GRAV[n]; if (!a) return false;
    const x = ac(); if (!bufs[a]) { if (brutos[a]) { const b = brutos[a]; delete brutos[a]; bufs[a] = 'carregando'; x.decodeAudioData(b, d => bufs[a] = d, () => delete bufs[a]); } return false; }
    if (bufs[a] === 'carregando') return false;
    const src = x.createBufferSource(), g = x.createGain(); src.buffer = bufs[a]; src.playbackRate.value = rate; g.gain.value = vol; src.connect(g).connect(saida()); src.start(); return true;
  }
  const preparaTodos = () => { const x = ac(); for (const a of Object.keys(brutos)) { const b = brutos[a]; delete brutos[a]; bufs[a] = 'carregando'; x.decodeAudioData(b, d => bufs[a] = d, () => delete bufs[a]); } };
  const noBus = (b, f) => { bus = b; try { f(); } catch { } bus = 'fundo'; };
  return { tone, noise, fx, fala, get estado() { return c && { ctx: c.state, fundo: canais.fundo.gain.value, cena: canais.cena.gain.value }; }, play: n => noBus(DA_CENA.has(n) ? 'cena' : 'fundo', () => { if (!gravado(n, 1, VOL[n] ?? .8)) fx[n](); }), bleat: p => noBus('cena', () => { if (!gravado('bleat', p || 1)) bleat(p); }), prepara: () => { try { preparaTodos(); } catch { } }, unlock: () => { try { ac(); preparaTodos(); } catch { } } };
})();

/* ---------- vozes: mp3 gravados (Gemini TTS) e, se faltar, voz do aparelho ---------- */
const VOICE = (() => {
  let v = null, falas = {}; const falasL = {}; // falasL[idioma] = { frase em português: arquivo em audio/<idioma>/ }
  fetch('audio/falas.json?v=23', { cache: 'no-store' }).then(r => r.json()).then(j => falas = j).catch(() => { });
  const carregaL = l => { if (l === 'pt' || falasL[l]) return; falasL[l] = {}; fetch(`audio/${l}/falas.json?v=${Date.now()}`, { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(j => falasL[l] = j).catch(() => { }); };
  carregaL(LANG);
  // gravação da frase NO IDIOMA ESCOLHIDO (nunca toca português no modo inglês/espanhol; sem gravação = voz do aparelho no idioma)
  const arq = text => { const k = key(text); if (LANG === 'pt') return falas[k] ? 'audio/' + falas[k] : null; const f = (falasL[LANG] || {})[k]; return f ? `audio/${LANG}/${f}` : null; };
  const key = t => String(t).replace(/♪/g, '').trim();
  addEventListener('online', () => pick()); addEventListener('offline', () => pick());
  const pick = () => { let vs = speechSynthesis.getVoices(); if (!navigator.onLine && vs.some(x => x.localService)) vs = vs.filter(x => x.localService); /* sem internet só serve a voz que mora no aparelho (23/12/2026) */ const L = LANGS[LANG], re = new RegExp(L, 'i'), base = new RegExp('^' + L.slice(0, 2), 'i'); v = vs.find(x => re.test(x.lang) && /Google|Francisca|Luciana|Natural|Aria|Jenny|Elvira|Helena/i.test(x.name)) || vs.find(x => re.test(x.lang)) || vs.find(x => base.test(x.lang)) || null; };
  if ('speechSynthesis' in window) { pick(); speechSynthesis.onvoiceschanged = pick; }
  /* FILA ÚNICA DE VOZ (22/12/2026, usuário: "nenhuma fala corta a outra, é uma regra de todo o jogo"): narrador, personagens e a voz do
     aparelho passam todos por aqui, um de cada vez. NUNCA tocar voz fora da fila nem dar pause()/cancel() para começar outra; só stop()
     (sair da cena) e o mudo param uma fala no meio.
     - say: narrador. Sempre entra na fila e toca inteiro.
     - line: personagem (balão). Com o narrador falando ou esperando a vez, fica só o balão. Se outro personagem está falando, espera; só UMA
       fala de toque espera por vez (a mais nova), senão tocar 10 vezes no herói deixava 10 falas atrasadas.
     - lineWait: fala que a cena espera. Se já está tocando/na fila, espera essa mesma; senão entra na fila.
     - papo: Minha História (toques, com voz do aparelho), mesma regra do line. */
  const nar = new Audio(), fala = new Audio(), fila = []; let atual = null, fimUltima = -1e9, timer = 0, emissoes = [];
  const estima = t => 900 + String(t).length * 55;
  function tts(text, fin) {
    if (!('speechSynthesis' in window)) { setTimeout(fin, 1200 + text.length * 55); return; }
    // em frases: a voz online do Chrome para sozinha perto dos 15 s num texto comprido
    const partes = (T(text).match(/[^.!?]+[.!?]*["”]?\s*/g) || [T(text)]).filter(p => p.trim());
    speechSynthesis.cancel(); // a fila garante que nada nosso está falando; isto só destrava a voz do navegador
    emissoes = partes.map(p => { const u = new SpeechSynthesisUtterance(p.trim()); u.lang = LANGS[LANG]; if (v) u.voice = v; return u; });
    const ult = emissoes[emissoes.length - 1]; ult.onend = fin; ult.onerror = fin;
    SFX.fala(true); for (const u of emissoes) speechSynthesis.speak(u);
    const t0 = performance.now(); let quieto = t0;
    const vigia = () => { const n = performance.now(); if (speechSynthesis.speaking) quieto = n; if (n - quieto > 3000 || n - t0 > 10000 + text.length * 200) return fin(); if (atual && !atual.acabou) setTimeout(vigia, 400); };
    setTimeout(vigia, 400);
  }
  function toca(it) {
    atual = it; const meu = () => atual === it && !it.acabou;
    const fin = it.fin = () => { if (it.acabou) return; it.acabou = true; if (atual === it) { atual = null; fimUltima = performance.now(); SFX.fala(false); } it.res(); anda(); };
    if (mudo) { setTimeout(fin, it.nar ? 1400 + it.text.length * 60 : estima(it.text)); return; }
    const a = it.nar ? nar : fala, f = arq(it.text);
    const robo = () => { if (!meu() || it.robo) return; it.robo = true; if (f) a.pause(); /* 22/12/2026: a gravação que falhou não pode acordar depois e falar por cima da próxima */ it.nar || it.papo ? tts(it.text, fin) : setTimeout(fin, estima(it.text)); };
    if (!f) return robo();
    a.onended = () => { if (meu()) fin(); }; a.onerror = robo; a.src = f; SFX.fala(true); a.play().catch(() => { if (!pausado) robo(); });
    // sem limite de tempo fixo (cortava narração comprida): só desiste se o áudio ficar parado (internet caiu, ligação no celular)
    let pos = -1, desde = performance.now();
    const vigia = () => { if (!meu() || a.error || it.robo) return; const n = performance.now(); if (pausado || a.currentTime !== pos) { pos = a.currentTime; desde = n; } if (n - desde > (pos > 0 ? 5000 : 10000)) { a.pause(); return fin(); } setTimeout(vigia, 400); };
    setTimeout(vigia, 400);
  }
  function anda() { // próxima da fila, com um respiro curto entre uma voz e outra
    if (atual || !fila.length || pausado) return; clearTimeout(timer);
    const falta = 220 - (performance.now() - fimUltima); if (falta > 0) { timer = setTimeout(anda, falta); return; }
    toca(fila.shift());
  }
  /* SAIU DO JOGO (22/12/2026, pesquisa nº 4): trocou de app ou apagou a tela, a gravação pausa e, na volta, continua do mesmo ponto; a fila espera.
     Seguro com o vigia: enquanto pausado ele não conta o tempo parado; se na volta o aparelho não deixar tocar sem toque, o próximo toque retoma, e
     se nem isso houver o vigia desiste em 5 s e a história segue. A voz do aparelho (robô) não é pausada: retomar não é confiável no Android.
     Com o vigia de teste (teste_voz.js) ligado não pausa, senão aba escondida parece fala cortada. */
  let pausado = false;
  const retoma = () => { if (atual && !atual.acabou && !mudo) { const a = atual.nar ? nar : fala; if (a.src && a.paused && !a.ended && arq(atual.text)) a.play().catch(() => { }); } };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (window.__cortes) return; pausado = true; nar.pause(); fala.pause(); }
    else if (pausado) { pausado = false; retoma(); anda(); }
  });
  document.addEventListener('pointerdown', () => { if (!pausado) retoma(); }, true);
  const poe = (text, o = {}) => { const it = { text: String(text), ...o }; it.p = new Promise(r => { it.res = r; }); fila.push(it); anda(); return it; };
  const naFila = t => [atual, ...fila].find(i => i && !i.nar && i.text === String(t));
  const narrando = () => !!(atual && atual.nar) || fila.some(i => i.nar);
  // MUDO (botão 🔊 do topo): sem som; a história espera o tempo de leitura e o texto aparece na tela
  let mudo = localStorage.getItem('brincar.mudo') === '1';
  function say(text) { return mudo ? new Promise(r => setTimeout(r, 1400 + String(text).length * 60)) : poe(text, { nar: true }).p; }
  function toque(text, o) { if (mudo || narrando() || naFila(text)) return; const i = fila.findIndex(x => x.solta); if (i >= 0) fila.splice(i, 1)[0].res(); poe(text, { solta: true, ...o }); }
  function line(text) { if (arq(text)) toque(text); }
  const papo = text => toque(text, { papo: true });
  function lineWait(text) { if (mudo) return new Promise(r => setTimeout(r, estima(text))); const it = naFila(text); if (it) { it.solta = false; return it.p; } return poe(text, { papo: true }).p; /* fala da história sem gravação: voz do aparelho, para a criança que não lê (22/12/2026) */ }
  // espera o silêncio (ninguém falando nem na fila): o Seguir só troca de cena depois disso
  const espera = () => new Promise(res => { const chk = () => atual || fila.length ? setTimeout(chk, 80) : res(); chk(); });
  function cala() { try { speechSynthesis.cancel(); } catch { } nar.pause(); fala.pause(); SFX.fala(false); }
  function stop() { const l = fila.splice(0); if (atual) { l.push(atual); atual = null; } clearTimeout(timer); fimUltima = -1e9; for (const i of l) { i.acabou = true; setTimeout(i.res, 0); } cala(); }
  function setMudo(m) { mudo = m; localStorage.setItem('brincar.mudo', m ? '1' : '0'); if (m) { const it = atual; cala(); if (it) setTimeout(() => it.fin(), 600); } }
  return { setLang(l) { carregaL(l); try { pick(); } catch { } }, tem: t => mudo || !!arq(t), say, line, lineWait, papo, espera, get mudo() { return mudo; }, setMudo, stop, get agora() { return atual && atual.text; } };
})();

/* =========================================================
   BONECO ARTICULADO
   rig.json: cada peça tem posição na imagem original, pivô (junta) e pai.
   Hierarquia: corpo > [pernaE, pernaD, tronco > [cabeça, braçoE > antebraçoE, braçoD > antebraçoD]]
   ========================================================= */
/* IMAGENS DE POSE SEMPRE PRONTAS (14/12/2026, "pisca/some"): mesma URL no pré-carregamento e no uso, e a Image fica guardada
   (decodificada). Folha que ainda não chegou não é mostrada: o boneco continua como estava em vez de sumir. */
const IMGS_PRONTAS = new Map();
function preImg(url) { let im = IMGS_PRONTAS.get(url); if (!im) { im = new Image(); im.decoding = 'async'; im.src = url; IMGS_PRONTAS.set(url, im); if (im.decode) im.decode().catch(() => { }); } return im; }
const imgOk = url => { const im = preImg(url); return im.complete && im.naturalWidth > 0; };
const poseUrl = (P, src) => `${IMG}${src || P.src}?v=${P.v || 5}`;
const RIGS = {}; let POSES = {}, BGIMG = {}; // BGIMG: cenários prontos (img/cenarios.json), se houver
async function loadRig(n) { RIGS[n] = await fetch(IMG + n + '.rig.json?v=2').then(r => r.json()); }
// olhos (coordenadas do rig) para a pálpebra que pisca
const EYES = { davi: { pts: [[95, 150], [168, 150]], rx: 22, ry: 23, skin: '#f2af84' }, golias: { pts: [[102.5, 172.5], [165, 172.5]], rx: 18, ry: 15, skin: '#e9a57c' }, noe: { pts: [[100, 140], [164, 140]], rx: 19, ry: 20, skin: '#eeac80' }, jonas: { pts: [[100, 139], [165, 139]], rx: 19, ry: 20, skin: '#e6a77a' }, daniel: { pts: [[100, 139], [165, 139]], rx: 19, ry: 20, skin: '#cb8b63' }, moises: { pts: [[100, 135], [165, 135]], rx: 19, ry: 20, skin: '#e3a882' }, jose: { pts: [[100, 139], [165, 139]], rx: 19, ry: 20, skin: '#e2a47a' } };

// PARADO = desenho inteiro do Gemini (quadro 0 da folha 'gestos'): braços naturais, sem o corte do ombro das peças.
// Olhos (coordenadas do quadro 0) para a piscada continuar no desenho inteiro.
// pose parada (quadro 0 da folha 'gestos', braços caídos, feita a partir do boneco oficial — brincar_imgtool/parado_fit.js); pálpebras na mesma posição
// Noé/Moisés/Golias: parado refeito a partir do boneco (07/12 tarde); os outros quadros da folha ainda fora do padrão -> GESTOS_FORA
// PESSOA ANDANDO sem folha de passos (desenho único): balanço de passada (sobe pouco e inclina de um lado pro outro), não pulinho
// — quando houver quadros de caminhada do Gemini para a figura, trocar por eles
function passoPessoa(it, now, on) { if (!on) { it.el.style.translate = ''; it.el.style.rotate = ''; return; } const ph = now / 150; it.el.style.translate = `0 ${(-Math.abs(Math.sin(ph)) * 3.5).toFixed(1)}px`; it.el.style.rotate = (Math.sin(ph) * 2.4).toFixed(2) + 'deg'; it.el.style.transformOrigin = '50% 100%'; }
// FOLHAS DE PASSOS para figuras inteiras (Item): quadros do Gemini numa fileira, olhando para a DIREITA (brincar_imgtool/folha_grade.js)
const FOLHAS_ANDAR = { mariaburrog: { src: 'obj_mariaburro_andar2.webp', v: 2, n: 8, fw: 813, fh: 942, passo: 26 }, burro: { src: 'obj_burro_andar.webp', n: 8, fw: 270, fh: 302, passo: 26 }, maria: { src: 'obj_maria_andar.webp', v: 2, n: 6, fw: 438, fh: 1026, passo: 20 }, pastor1: { src: 'obj_pastor1_andar3.webp', n: 8, fw: 205, fh: 321, passo: 22 }, pastor2: { src: 'obj_pastor2_andar3.webp', n: 8, fw: 162, fh: 312, passo: 20 }, mago1: { src: 'obj_mago1_andar.webp', n: 8, fw: 198, fh: 330, passo: 20 }, mago3: { src: 'obj_mago3_andar.webp', n: 8, fw: 198, fh: 338, passo: 22 }, mago2b: { src: 'obj_mago2b_andar.webp', n: 8, fw: 188, fh: 341, passo: 20 }, esposanoe: { src: 'obj_esposanoe_andar.webp', n: 8, fw: 152, fh: 329, passo: 18 }, filho1: { src: 'obj_filho1_andar.webp', n: 8, fw: 168, fh: 338, passo: 22 }, filho2: { src: 'obj_filho2_andar.webp', n: 8, fw: 175, fh: 330, passo: 22 }, filho3: { src: 'obj_filho3_andar.webp', n: 8, fw: 172, fh: 334, passo: 22 }, nora1: { src: 'obj_nora1_andar.webp', n: 8, fw: 165, fh: 320, passo: 18 }, nora2: { src: 'obj_nora2_andar.webp', n: 8, fw: 165, fh: 321, passo: 18 }, nora3: { src: 'obj_nora3_andar.webp', n: 8, fw: 165, fh: 321, passo: 18 } };
// ANIMAIS COM PASSOS DE VERDADE (11/12/2026): folhas de 6 quadros do Gemini, perfil virado p/ a DIREITA. O bicho fica SEMPRE na folha
// (parado = quadro 0) para nunca trocar de desenho/tamanho no meio da cena.
Object.assign(FOLHAS_ANDAR, { leao: { src: 'obj_leao_andar.webp', n: 6, fw: 382, fh: 295, passo: 26, bicho: true }, leoa: { src: 'obj_leoa_andar.webp', n: 6, fw: 360, fh: 257, passo: 24, bicho: true }, elefante: { src: 'obj_elefante_andar2.webp', n: 6, fw: 404, fh: 312, passo: 30, bicho: true }, elefanta: { src: 'obj_elefanta_andar2.webp', n: 6, fw: 416, fh: 278, passo: 26, bicho: true }, girafa: { src: 'obj_girafa_andar.webp', n: 6, fw: 310, fh: 449, passo: 30, bicho: true }, girafa2: { src: 'obj_girafa2_andar.webp', n: 6, fw: 281, fh: 413, passo: 30, bicho: true }, zebra: { src: 'obj_zebra_andar.webp', n: 6, fw: 267, fh: 334, passo: 26, bicho: true }, coelho: { src: 'obj_coelho_andar.webp', n: 6, fw: 292, fh: 255, passo: 24, bicho: true }, boi: { src: 'obj_boi_andar.webp', n: 6, fw: 252, fh: 181, passo: 22, bicho: true }, ovelha: { src: 'obj_ovelha_andar.webp', n: 6, fw: 314, fh: 280, passo: 18, bicho: true } });
// põe o bicho na folha mantendo para onde ele olhava (olhaEsq = a figura olha para a esquerda)
function bichoComPatas(it, nome, olhaEsq) { if (!FOLHAS_ANDAR[nome]) return it; usaFolha(it, nome); it.olhaEsq = !!olhaEsq; it.el.style.transform = olhaEsq ? 'scaleX(-1)' : ''; return it; }
function usaFolha(it, nome) { // troca a imagem parada pela folha (quadro 0), mesma altura
  const F = FOLHAS_ANDAR[nome]; if (!F) return it; it.folha = F; it.passoDist = 0; it.olhaEsq = false;
  it.w = Math.round(it.h * F.fw / F.fh); it.el.style.backgroundImage = `url(${IMG}${F.src}?v=${F.v || 1})`; it.el.style.backgroundSize = `${F.n * 100}% 100%`; it.el.style.backgroundPosition = '0% 0'; it.place(); return it;
}
// mostra o andar: com folha, avança o quadro pela distância andada (passo de verdade) e vira para o lado em que anda; sem folha, balanço de passada
function andaVisual(it, dx, now, on) {
  const F = it.folha;
  if (!F) return passoPessoa(it, now, on);
  if (Math.abs(dx) > .3) { const esq = dx < 0; if (esq !== it.olhaEsq) { it.olhaEsq = esq; it.el.style.transform = esq ? 'scaleX(-1)' : ''; } }
  it.passoDist = on ? it.passoDist + Math.abs(dx) : 0;
  const q = on ? Math.floor(it.passoDist / (F.passo * (F.prop ? it.h / 300 : 1))) % F.n : 0;
  it.el.style.backgroundPosition = `${q / (F.n - 1) * 100}% 0`; it.el.style.translate = '';
}
// CAMINHAR (22/12/2026, usuário: 'movimento de passo, de caminhada dos personagens... em todo outro jogo já tem'): função ÚNICA para qualquer figura
// inteira (Item) ir andando a um ponto. Põe a folha de passos, vira para o lado em que anda, contorna os objetos e volta ao desenho parado.
// História nova usa SÓ esta. nome = chave de FOLHAS_ANDAR (padrão: it.kind). v = px por segundo (herói anda a 220).
// fica: true = continua na folha no fim (bichos). livre: true = não contorna (convés, escada). porQuadro(it, k) = ajuste da cena a cada quadro.
Object.assign(FOLHAS_ANDAR, {
  mensageiro: { src: 'obj_mensageiro_andar.webp', n: 6, fw: 202, fh: 318, passo: 30, prop: true },
  marinheiro: { src: 'obj_marinheiro_andar.webp', n: 6, fw: 173, fh: 316, passo: 28, prop: true },
  marinheiro2: { src: 'obj_marinheiro2_andar.webp', n: 6, fw: 170, fh: 319, passo: 28, prop: true },
  oficial1: { src: 'obj_oficial1_andar.webp', n: 6, fw: 172, fh: 337, passo: 28, prop: true },
  oficial2: { src: 'obj_oficial2_andar.webp', n: 6, fw: 171, fh: 326, passo: 28, prop: true },
  rei: { src: 'obj_rei_andar.webp', n: 6, fw: 202, fh: 334, passo: 28, prop: true },
  guarda: { src: 'obj_guarda_andar.webp', n: 6, fw: 186, fh: 337, passo: 30, prop: true }, // a altura inclui a ponta da lança e o elmo
  soldado: { src: 'obj_soldado_andar.webp', v: 2, n: 6, fw: 217, fh: 339, passo: 30, prop: true }, // sem espada, cara de susto: a fuga do Davi 4
});
const FOLHA_PRONTA = {};
function preparaFolha(nome) { const F = FOLHAS_ANDAR[nome]; if (!F) return Promise.resolve(); return FOLHA_PRONTA[nome] ??= (() => { const im = new Image(); im.src = `${IMG}${F.src}?v=${F.v || 1}`; FOLHA_PRONTA['_' + nome] = im; return Promise.race([im.decode().catch(() => { }), new Promise(r => setTimeout(r, 4000))]); })(); } // no máximo 4 s: internet ruim não pode travar a cena (22/12/2026)
async function caminha(it, x, y, { tk = null, nome = it.kind, v = 220, fica = false, livre = false, porQuadro = null } = {}) {
  const F = FOLHAS_ANDAR[nome]; if (!F) console.warn('SEM FOLHA DE PASSOS:', nome || it.src || it);
  const vivo = () => (tk == null || alive(tk)) && it.el.isConnected;
  await preparaFolha(nome); if (!vivo()) return;
  const antes = it.folha === F ? null : { w: it.w, bg: it.el.style.backgroundImage, tr: it.el.style.transform }; // já estava na folha: continua nela
  if (F && antes) usaFolha(it, nome);
  const x0 = it.x, y0 = it.y, ms = Math.max(120, Math.hypot(x - x0, y - y0) / v * 1000), t0 = performance.now(); let px = it.x, py = it.y; AJUDA.mexeu(ms);
  while (true) {
    const now = performance.now(), k = Math.min(1, (now - t0) / ms); let nx = lerp(x0, x, k), ny = lerp(y0, y, k);
    if (!livre && k < 1) [nx, ny] = desvia(px, py, nx, ny, it);
    it.x = nx; it.y = ny; porQuadro && porQuadro(it, k);
    const d = Math.hypot(it.x - px, it.y - py), dx = Math.abs(x - x0) < 8 ? d * (it.olhaEsq ? -1 : 1) : d * Math.sign(x - x0); // conta a distância toda: subir escada ou andar para o fundo também dá passos
    andaVisual(it, dx, now, k < 1); px = it.x; py = it.y; it.place();
    if (k >= 1 || !vivo()) break; await new Promise(requestAnimationFrame);
  }
  if (F && antes && !fica && it.folha === F) { it.folha = null; Object.assign(it.el.style, { backgroundImage: antes.bg, backgroundSize: '', backgroundPosition: '', transform: antes.tr }); it.w = antes.w; it.place(); }
}
const EYES_PARADO = {"jose":{"pts":[[118,140],[183,140]],"rx":19,"ry":20,"skin":"#e6a47d"},"jonas":{"pts":[[116,139],[181,139]],"rx":19,"ry":20,"skin":"#e0a174"},"daniel":{"pts":[[118,139],[183,139]],"rx":19,"ry":20,"skin":"#c5825b"},"davi":{"pts":[[116,151],[189,151]],"rx":22,"ry":23,"skin":"#e59c74"},"noe":{"pts":[[103,142],[167,142]],"rx":19,"ry":20,"skin":"#ebab7d"},"moises":{"pts":[[115,135],[180,135]],"rx":19,"ry":20,"skin":"#e6aa84"},"golias":{"pts":[[123,174],[186,174]],"rx":23,"ry":21,"skin":"#ecaa81"}};
const GESTOS_FORA = new Set(['golias']); // só o quadro 0 (parado) está no padrão; tchau/comemora desses ainda com outro rosto (Golias nem tem) -> pulinho
const POSE_CAPACETE = new Set(['espadaParado', 'couracaParado', 'couracaEspadaParado']); // desenho com o cabelo de fora do capacete apagado (brincar_imgtool/capacete_pose.js)
const SO_CORPO = new Set(['jump', 'bob', 'rootRot']); // ação que não mexe braço/perna: a pose parada pode continuar
/* PASSADA DE CADA FOLHA DE ANDAR (22/12/2026, pesquisa nº 3: 'o pé patina'): distância entre os dois pés no quadro mais aberto, medida nas imagens
   (centro de um pé ao centro do outro) e dividida pela altura do boneco. Um ciclo da folha = 2 passadas, então cada quadro avança 2 × passada ÷ nº de quadros.
   Antes era 10% da altura para todos. A velocidade do herói não muda, só o ritmo das pernas. Folha nova: medir e pôr aqui (ou 'passada' no poses.json);
   sem medida, vale o antigo 10%. */
const PASSADA = {
  davi: { andar: .276, andarOvelha: .276, andarCajado: .285, andarFunda: .278, andarBolsa: .278 },
  noe: { andar: .247, andarTabua: .223, andarViga: .196 }, jonas: { andar: .236 },
  daniel: { andar: .238, andarPergaminhos: .236, andarPergaminhos1: .238, andarPergaminhos2: .238, andarPergaminhos3: .236 },
  moises: { andar: .238, andarCajado: .252 }, jose: { andar: .239 },
};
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
      Object.assign(e.style, { left: (p.x - px) + 'px', top: (p.y - py) + 'px', width: p.w + 'px', height: p.h + 'px', backgroundImage: `url(${IMG}${p.src}?v=5)`, transformOrigin: `${p.pivot[0] - p.x}px ${p.pivot[1] - p.y}px` });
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
    this.forehead.style.left = (rig.root[0] - hd.x) + 'px'; this.forehead.style.top = ((E.pts[0][1] - hd.y) - (name === 'golias' ? 34 : 50)) + 'px';
    this.top.style.left = (rig.root[0] - hd.x) + 'px'; this.top.style.top = '0px';
    // pálpebras (piscar)
    this.lids = E.pts.map(([ex, ey]) => { const l = div('lid', this.parts.head); Object.assign(l.style, { left: (ex - hd.x - E.rx) + 'px', top: (ey - hd.y - E.ry) + 'px', width: 2 * E.rx + 'px', height: 2 * E.ry + 'px', background: E.skin }); return l; });
    this.nextBlink = performance.now() + 1500 + Math.random() * 2500;
    { const G = POSES[name] && POSES[name].gestos; if (G && EYES_PARADO[name]) { const im = preImg(poseUrl(G)); if (im.complete && im.naturalWidth) this.paradoReady = true; else im.addEventListener('load', () => { this.paradoReady = true; }); } } // só troca para a pose parada depois de carregada (senão o boneco some)
    // área de toque
    const T = P.torso; this.hitEl = div('hit', this.el); this.el.insertBefore(this.hitEl, this.body); Object.assign(this.hitEl.style, { left: T.x + 'px', top: '0px', width: T.w + 'px', height: rig.h + 'px' });
    // pose pronta (imagem inteira) para gestos grandes; esconde as peças enquanto aparece
    this.sprite = div('part pose', this.el); this.sprite.style.display = 'none'; this.sprite.style.zIndex = -1; /* desenho inteiro fica atrás dos enfeites (bolsa, capacete) */ this.posing = null;
    this.action = null; this.walk = null; this.mods = {}; this.t0 = performance.now() / 1000 + Math.random() * 5;
    PUPS.push(this); this.place();
  }
  get s() { return this.h / this.rig.h; }
  place() {
    const r = this.rig, s = this.s;
    this.el.style.left = (this.x - r.root[0]) + 'px'; this.el.style.top = (this.y - r.root[1]) + 'px';
    this.el.style.transform = `translateY(${-this.jump - (this.lift || 0)}px) scale(${s * this.flip},${s}) rotate(${(this.posing && this.posing !== this.poseParado ? 0 : this.rootRot) * this.flip}deg)`;
    this.el.style.zIndex = Math.round(this.y) + this.zAdd;
  }
  setPose(name, semPop) {
    const P = POSES[this.name] && POSES[this.name][name];
    if (this.walkOn) this.walkSprite(false);
    this.paradoShow(false);
    if (!P) { this.posing = null; this.sprite.style.display = 'none'; if (this.spriteFrente) this.spriteFrente.style.display = 'none'; this.body.style.visibility = ''; if (this.paradoOk()) this.paradoShow(true); /* volta direto pro desenho parado, sem 1 quadro do boneco recortado */ return; }
    const r = this.rig; this.posing = name;
    Object.assign(this.sprite.style, { display: 'block', backgroundImage: `url(${poseUrl(P, this.capacete && POSE_CAPACETE.has(name) ? P.src.replace('.webp', '_capacete.webp') : P.src)})`, backgroundSize: P.frames ? (P.w * P.frames) + 'px ' + P.h + 'px' : '', backgroundPosition: '0 0', width: P.w + 'px', height: P.h + 'px', left: (r.root[0] - P.ax) + 'px', top: (r.root[1] - P.ay) + 'px', transformOrigin: `${P.ax}px ${P.ay}px` });
    { const url = poseUrl(P, this.capacete && POSE_CAPACETE.has(name) ? P.src.replace('.webp', '_capacete.webp') : P.src), ok = imgOk(url);
      this.sprite.style.visibility = ok ? '' : 'hidden'; this.body.style.visibility = ok ? 'hidden' : '';
      if (!ok) preImg(url).addEventListener('load', () => { if (this.posing === name) { this.sprite.style.visibility = ''; this.body.style.visibility = 'hidden'; } }, { once: true }); }
    this.place();
    // 'frente': pedaço do desenho (ex.: mão fechada no cabo da espada) por cima dos enfeites (couraça), que senão tampavam a mão
    if (P.frente) { const f = this.spriteFrente || (this.spriteFrente = div('part pose', this.el)); Object.assign(f.style, { display: 'block', zIndex: 10, backgroundImage: `url(${poseUrl(P, P.frente)})`, width: P.w + 'px', height: P.h + 'px', left: this.sprite.style.left, top: this.sprite.style.top }); } else if (this.spriteFrente) this.spriteFrente.style.display = 'none';
    this.sprite.classList.remove('popin'); if (!semPop) { void this.sprite.offsetWidth; this.sprite.classList.add('popin'); }
  }
  poseFrame(i) { const P = POSES[this.name] && POSES[this.name][this.posing]; if (P && P.frames) this.sprite.style.backgroundPosition = (-(i % P.frames) * P.w) + 'px 0'; }
  async posePlay(name, ms, fn) { this.setPose(name); await this.play(fn || (() => ({})), ms); if (this.posing === name) this.setPose(null); }
  // ação temporária: fn(k, t) devolve ângulos; dura ms
  play(fn, ms) { return new Promise(res => { if (this.action) this.action.res(); this.action = { fn, ms, t0: performance.now(), res }; }); }
  // GESTOS com desenho pronto do Gemini (poses.json 'gestos': 0 parado, 1-2 tchau, 3 comemora) no lugar de girar o braço recortado
  // (o braço recortado girado ficava "cortado"/sumia atrás do corpo). Sem a folha, segurando algo ou andando: só um pulinho.
  podeGesto() { return POSES[this.name] && POSES[this.name].gestos && !GESTOS_FORA.has(this.name) && !this.capacete && !this.walk && !this.held && !this.walkOn && !ITEMS.some(it => it.home && it.home.pup === this && !it.enfeite); }
  gesto(frameFn, ms, fn) {
    if (!this.podeGesto()) return this.play((k, t) => (fn ? fn(k, t) : { jump: Math.abs(Math.sin(k * Math.PI * 2)) * 14 }), Math.min(ms, 900));
    const tok = this.gestoTok = (this.gestoTok || 0) + 1;
    this.setPose('gestos', true); this.poseFrame(frameFn(0));
    return this.play((k, t) => { if (this.posing === 'gestos') this.poseFrame(frameFn(k)); return fn ? fn(k, t) : {}; }, ms)
      .then(() => { if (this.gestoTok === tok && this.posing === 'gestos') this.setPose(null); });
  }
  tchau(ms = 1600) { return this.gesto(k => k > .88 ? 0 : 1 + (Math.floor(k * ms / 230) % 2), ms); }
  // AGRADECER (mãos juntas no peito, olhando pra cima) != tchau: quadro 4 da folha gestos; sem ele, comemora (nunca o aceno de oi)
  agradece(ms = 1800) { const G = POSES[this.name] && POSES[this.name].gestos; return (G && G.agradece != null) ? this.gesto(k => k > .92 ? 0 : G.agradece, ms) : this.gesto(k => k > .92 ? 0 : 3, ms); }
  // SOCORRO: aceno com cara de assustado (poses.json gestos.socorro = [quadroA, quadroB]); sem ele, tchau normal
  socorro(ms = 1600) { const G = POSES[this.name] && POSES[this.name].gestos, S = G && G.socorro; return S ? this.gesto(k => S[Math.floor(k * ms / 230) % 2], ms) : this.tchau(ms); }
  festa(ms = 1800) { return this.gesto(k => k > .92 ? 0 : 3, ms, k => ({ jump: Math.abs(Math.sin(k * Math.PI * 4)) * 30 })); }
  walkTo(x, y) {
    if (this.walkSpeed === 0) return Promise.resolve();
    if (this.posing === 'orar') return Promise.resolve(); // ajoelhado orando: não sai deslizando de joelhos
    if (this.posing && this.posing === this.poseParado) this.setPose(null, true);
    if (this.posing === 'gestos') { this.gestoTok++; this.setPose(null); if (this.action) { const ac = this.action; this.action = null; ac.res(); } } // tocou no chão no meio do tchau: anda já
    y = y == null ? this.y : y; [x, y] = foraDosObstaculos(x, y, this); this.flip = x < this.x ? -1 : 1;
    if (this.name === 'davi' || this.name === 'noe' || this.name === 'jonas' || this.name === 'daniel' || this.name === 'moises' || this.name === 'jose') this.flip = 1; // Davi de frente: só desliza
    return new Promise(res => { if (this.walk) this.walk.res(); this.walk = { x, y, res }; });
  }
  say(text, ms = 2200) {
    VOICE.line(text);
    if (this.bub) this.bub.remove();
    const b = this.bub = div('bubble', layer); b.textContent = T(text); this.bubUntil = performance.now() + ms;
    this.moveBubble();
  }
  moveBubble() { if (!this.bub) return; const p = ptOf(this.top); const m = Math.max(120, (this.bub.offsetWidth || 240) / 2 + 14); const y = Math.max(VT + 66, p.y - 14); this.bub.style.left = clamp(p.x, camX + m + (y < VT + 135 ? 170 : 0), camX + W - m) + 'px'; /* balão comprido não sai da tela nem fica sob o botão Mapa */ this.bub.style.top = y + 'px'; }
  // ANDAR DE LADO (como no Avatar World): quadros desenhados pelo Gemini (poses.json 'andar'),
  // espelhados quando vai para a esquerda; o que está na mão acompanha a mão da frente de cada quadro
  walkSpriteOk() {
    const Wk = POSES[this.name] && POSES[this.name][this.walkKey || this.andarPadrao || 'andar']; // andarPadrao: caminhada própria de quem anda sempre com algo na mão (ex.: Moisés com o cajado); walkKey: outra folha (ex.: andando com a ovelha no braço)
    if (!Wk || this.posing || this.noWalkSprite || !imgOk(poseUrl(Wk))) return null; // folha ainda carregando: anda com o boneco (não some)
    for (const it of ITEMS) if (it.home && it.home.pup === this && (it.home.part === 'head' || it.home.lw > 150)) return null; // armadura: anda de frente
    return Wk;
  }
  avanco(Wk) { const nome = this.walkKey || this.andarPadrao || 'andar', p = Wk.passada || (PASSADA[this.name] || {})[nome]; return this.h * (p ? 2 * p / Wk.frames : .1); } // px andados por quadro da folha
  walkSprite(on, Wk, frame = 0) {
    if (on && this.walkEl && this.walkWk !== Wk) { this.walkSprite(false); this.walkEl.remove(); this.walkEl = null; } // trocou de folha
    if (on && !this.walkEl) {
      const r = this.rig, e = this.walkEl = div('part walk', this.el); this.walkWk = Wk;
      Object.assign(e.style, { display: 'none', left: (r.root[0] - Wk.ax) + 'px', top: (r.root[1] - Wk.ay) + 'px', width: Wk.w + 'px', height: Wk.h + 'px', backgroundImage: `url(${poseUrl(Wk)})`, backgroundSize: `${Wk.w * Wk.frames}px ${Wk.h}px`, transformOrigin: `${Wk.ax}px ${Wk.ay}px` });
    }
    if (!this.walkEl) return;
    const mine = ITEMS.filter(it => it.home && it.home.pup === this);
    if (on) this.paradoShow(false);
    if (on !== !!this.walkOn) {
      this.walkOn = on; this.body.style.visibility = on ? 'hidden' : ''; this.walkEl.style.display = on ? 'block' : 'none';
      for (const it of mine) {
        if (on) { it.walkCss = it.el.style.cssText; this.walkEl.appendChild(it.el); }
        else if (it.walkCss != null) { this.parts[it.home.part].appendChild(it.el); it.el.style.cssText = it.walkCss; it.walkCss = null; }
      }
    }
    if (!on) return;
    this.walkEl.style.backgroundPosition = `${-frame * Wk.w}px 0`;
    this.walkEl.style.transform = `scaleX(${this.walkDir || 1})`;
    const RG = this.rig, [hx, hy] = Wk.hands ? Wk.hands[frame] : [0, 0];
    for (const it of mine) {
      const h = it.home; if (it.walkCss == null) { it.walkCss = it.el.style.cssText; this.walkEl.appendChild(it.el); }
      let x, y;
      if (!Wk.hands) { it.el.style.visibility = 'hidden'; continue; } // braço ocupado (ovelha): esconde o que estava na mão
      if (h.part === 'foreL' || h.part === 'foreR') { // segura na mão da frente, no mesmo ponto em que segurava
        const f = RG.parts[h.part], hs = RG.hand[h.part === 'foreL' ? 'L' : 'R'];
        x = hx - h.lw / 2 + (h.lx - (hs[0] - f.x)) * .3; y = hy - ((hs[1] - f.y) - h.ly);
      } else { x = Wk.ax - h.lw / 2 - 18; y = Wk.ay * .44; } // no corpo (bolsa)
      Object.assign(it.el.style, { left: x + 'px', top: y + 'px', transform: `rotate(${h.rot || 0}deg)` });
    }
  }
  // piscada controlada pelo relógio do quadro (não por timer, que pode atrasar e deixar o olho fechado)
  blink() { this.blinkUntil = performance.now() + 140; }
  lidsTick(now) { const c = this.eyesShut || now < (this.blinkUntil || 0); if (c !== this.lidState) { this.lidState = c; this.lids.concat(this.paradoLids || []).forEach(l => l.style.transform = c ? 'scaleY(1)' : 'scaleY(0)'); } }
  // parado de verdade? (nada na mão, sem ação, sem pose, sem andar, sem ajuste de braço)
  paradoOk() {
    const G = POSES[this.name] && POSES[this.name].gestos; if (!G || !this.paradoReady || this.noIdle || this.capacete || this.posing || this.walk || this.walkOn || this.held || this.actionArms) return null;
    for (const k in this.mods) if (this.mods[k] != null && !SO_CORPO.has(k)) return null; // balançar o corpo inteiro (rootRot) não tira o desenho parado
    if (ITEMS.some(it => it.home && it.home.pup === this && !it.enfeite)) return null; // enfeite (bolsa na cintura, capacete...) fica por cima do desenho
    return G;
  }
  paradoShow(on) {
    if (on && !this.paradoEl) {
      const G = POSES[this.name].gestos, r = this.rig, E = EYES_PARADO[this.name], e = this.paradoEl = div('part parado', this.el); e.style.zIndex = -1;
      Object.assign(e.style, { display: 'none', left: (r.root[0] - G.ax) + 'px', top: (r.root[1] - G.ay) + 'px', width: G.w + 'px', height: G.h + 'px', backgroundImage: `url(${poseUrl(G)})`, backgroundSize: (G.w * G.frames) + 'px ' + G.h + 'px', backgroundPosition: '0 0', transformOrigin: `${G.ax}px ${G.ay}px` });
      this.paradoLids = E ? E.pts.map(([ex, ey]) => { const l = div('lid', e); Object.assign(l.style, { left: (ex - E.rx) + 'px', top: (ey - E.ry) + 'px', width: 2 * E.rx + 'px', height: 2 * E.ry + 'px', background: E.skin }); return l; }) : [];
      this.lidState = null;
    }
    if (!this.paradoEl || on === !!this.paradoOn) return;
    this.paradoOn = on; this.paradoEl.style.display = on ? 'block' : 'none';
    if (on) this.body.style.visibility = 'hidden'; else if (!this.posing && !this.walkOn) this.body.style.visibility = '';
  }
  remove() { this.el.remove(); this.bub && this.bub.remove(); PUPS.splice(PUPS.indexOf(this), 1); }
  tick(now, dt) {
    const t = now / 1000 + this.t0;
    // pose base: respirando
    const a = { torso: 0, head: Math.sin(t * 1.3) * 2, upperL: REST[this.name][0] + Math.sin(t * 1.7) * 1.5, foreL: REST[this.name][1] + Math.sin(t * 1.9) * 1.5, upperR: -REST[this.name][0] - Math.sin(t * 1.7) * 1.5, foreR: -REST[this.name][1] - Math.sin(t * 1.9) * 1.5, legL: 0, legR: 0, bob: Math.sin(t * 2.2) * 1.6 };
    // andando
    if (this.walk) {
      const w = this.walk, dx = w.x - this.x, dy = w.y - this.y, d = Math.hypot(dx, dy), sp = (this.walkSpeed || 190) * dt;
      if (d <= sp) { this.x = w.x; this.y = w.y; this.walk = null; if (!this.walkKey) this.walkSprite(false); w.res(); }
      else {
        { const [nx, ny] = desvia(this.x, this.y, this.x + dx / d * sp, this.y + dy / d * sp, this, [w.x, w.y]); this.x = nx; this.y = ny; } // contorna objetos no chão
        const Wk = this.walkSpriteOk();
        if (Wk) {
          if (Math.abs(dx) > 2) this.walkDir = dx < 0 ? -1 : 1;
          const f0 = this.walkFrame | 0; this.walkDist = (this.walkDist || 0) + sp;
          this.walkFrame = Math.floor(this.walkDist / this.avanco(Wk)) % Wk.frames;
          this.walkSprite(true, Wk, this.walkFrame);
          if (this.walkFrame !== f0 && this.walkFrame % 3 === 0) SFX.play('step');
        } else if (this.walkOn) this.walkSprite(false);
        const ph = t * 9, sn = Math.sin(ph), fL = Math.max(0, -sn), fR = Math.max(0, sn);
        a.liftL = Math.max(0, sn); a.liftR = Math.max(0, -sn); a.legL = sn * 6; a.legR = sn * 6;
        a.upperL += -fL * 8 + fR * 6; a.foreL += -fL * 20; a.upperR += fR * 8 - fL * 6; a.foreR += fR * 20;
        // inclina levemente para o lado em que anda (dá a ideia de ir para o lado)
        a.torso = sn * 1.5 + Math.sign(dx) * 3; a.bob = -Math.abs(sn) * 6; a.head = -sn * 1.5 + Math.sign(dx) * 2;
        if (!this.walkOn && Math.sin(ph) * Math.sin(ph - 9 * dt) < 0) SFX.play('step');
      }
    }
    if (!this.walk && this.walkOn && !this.walkKey && !this.held) this.walkSprite(false);
    if (!this.walk && this.walkKey && !this.held) { const Wk = this.walkSpriteOk(); if (Wk) this.walkSprite(true, Wk, 0); } // parado carregando: fica de lado no 1º quadro
    // ARRASTADO PELO DEDO = CAMINHANDO (pedido 10/12/2026): fica no chão, de lado, e os passos acompanham a distância arrastada
    if (this.held) {
      const ddx = this.x - (this.heldLX ?? this.x), ddy = this.y - (this.heldLY ?? this.y), passo = Math.hypot(ddx, ddy * .6);
      this.heldLX = this.x; this.heldLY = this.y;
      if (Math.abs(ddx) > .5) this.walkDir = ddx < 0 ? -1 : 1;
      if (passo > .3) this.heldMoveT = now;
      const andando = now - (this.heldMoveT || 0) < 140, Wk = this.walkSpriteOk();
      if (Wk) {
        const f0 = this.walkFrame | 0;
        if (andando) { this.walkDist = (this.walkDist || 0) + passo; this.walkFrame = Math.floor(this.walkDist / this.avanco(Wk)) % Wk.frames; }
        this.walkSprite(true, Wk, this.walkFrame | 0); a.bob = 0;
        if (andando && this.walkFrame !== f0 && this.walkFrame % 3 === 0) SFX.play('step');
      } else {
        if (this.walkOn) this.walkSprite(false);
        if (andando) { // sem folha de lado (ex.: Davi de armadura): anda mexendo as pernas do boneco
          const k = this.h * .05, ph = (this.walkDist = (this.walkDist || 0) + passo) / k, sn = Math.sin(ph), fL = Math.max(0, -sn), fR = Math.max(0, sn);
          a.liftL = Math.max(0, sn); a.liftR = Math.max(0, -sn); a.legL = sn * 6; a.legR = sn * 6;
          a.upperL += -fL * 8 + fR * 6; a.foreL += -fL * 20; a.upperR += fR * 8 - fL * 6; a.foreR += fR * 20;
          a.torso = sn * 1.5 + (this.walkDir || 1) * 3; a.bob = -Math.abs(sn) * 6; a.head = -sn * 1.5 + (this.walkDir || 1) * 2;
          if (Math.sin(ph) * Math.sin(ph - passo / k) < 0) SFX.play('step');
        }
      }
    } else { this.heldLX = this.heldLY = null; }
    for (const k in this.mods) if (this.mods[k] != null) a[k] = typeof this.mods[k] === 'function' ? this.mods[k](t, a[k]) : this.mods[k];
    if (this.action) {
      const ac = this.action, k = Math.min(1, (now - ac.t0) / ac.ms), o = ac.fn(k, t) || {};
      this.actionArms = Object.keys(o).some(q => !SO_CORPO.has(q));
      Object.assign(a, o);
      if (k >= 1) { this.action = null; this.actionArms = false; ac.res(); }
    }
    if (a.rootRot != null) this.rootRot = a.rootRot; else if (!this.lockRoot) this.rootRot = 0;
    if (a.jump != null) this.jump = a.jump; else this.jump = 0;
    const P = this.parts;
    P.torso.style.transform = `translateY(${a.bob}px) rotate(${a.torso}deg)`;
    for (const k of ['head', 'upperL', 'foreL', 'upperR', 'foreR']) P[k].style.transform = `rotate(${a[k]}deg)`;
    P.legL.style.transform = `rotate(${a.legL}deg) scaleY(${1 - .12 * (a.liftL || 0)})`; P.legR.style.transform = `rotate(${a.legR}deg) scaleY(${1 - .12 * (a.liftR || 0)})`;
    // POSE DE PARADO própria (11/12/2026): desenho inteiro do Gemini enquanto está parado segurando algo
    // (ex.: Noé com o martelo: braço livre caído, mão fechada no cabo) no lugar do boneco recortado de braços abertos
    if (this.poseParado) {
      const quieto = !this.walk && !this.held && !this.walkKey && !this.actionArms && !this.walkOn && !this.semPoseParado; // pulinho (só corpo) mantém a pose
      if (quieto && !this.posing) this.setPose(this.poseParado, true);
      else if (!quieto && this.posing === this.poseParado) this.setPose(null, true);
    }
    if (this.paradoOk()) { this.paradoShow(true); this.paradoEl.style.transform = `translateY(${a.bob * .5}px) scaleY(${1 + Math.sin(t * 2.2) * .006})`; }
    else this.paradoShow(false);
    if (now > this.nextBlink) { this.blink(); this.nextBlink = now + 2200 + Math.random() * 3200; }
    this.lidsTick(now);
    this.place();
    if (this.bub) { if (now > this.bubUntil) { this.bub.remove(); this.bub = null; } else this.moveBubble(); }
  }
}
const PUPS = [];
// braços em repouso (graus): [braço, antebraço]; negativo = mais perto do corpo
const REST = { davi: [-16, -6], golias: [-12, -4], noe: [-14, -6], jonas: [-14, -6], daniel: [-14, -6], moises: [-14, -6], jose: [-14, -6] };
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; for (const p of PUPS.slice()) p.tick(now, dt); for (const f of TICKERS.slice()) f(now, dt); camTick(dt); AJUDA.tick(now); if (now > folgaT) { folgaT = now + 250; medeFolga(); } sombrasTick(); requestAnimationFrame(loop); }
const TICKERS = [];

/* =========================================================
   OBJETOS SOLTOS (arrastar / tocar)
   posição = ponto do meio-de-baixo do objeto (onde ele "pisa"), em coordenadas de mundo
   ========================================================= */
const ITEMS = [];
/* OBSTÁCULOS NO CHÃO (pedido 11/12/2026): ninguém fica em cima de um objeto (lamparina, manjedoura, harpa, carga...).
   Quem anda contorna pela FRENTE ou por TRÁS, seguindo a "pegada" do objeto (elipse no chão). Marcar com solido(item).
   Ficam de fora de propósito: o que se pega passando por cima (tábuas do Noé, pergaminhos do Daniel, ovelhas, pedrinhas). */
function solido(it, larg) { it.solido = true; if (larg) it.solidoW = larg; return it; }
function obstaculos(quem) {
  return ITEMS.filter(o => o.solido && o !== quem && !o.home && !o.dragging && !o.got && o.el.isConnected &&
    o.el.style.visibility !== 'hidden' && o.el.style.display !== 'none' && o.el.style.opacity !== '0');
}
const pegada = o => ({ x: o.x, y: o.y - 4, rx: (o.solidoW || o.w) * .45 + 32, ry: 22 });
const chaoTopo = x => ground.topAt ? ground.topAt(x) : ground.top;
// próximo passo (nx, ny) vindo de (px, py): se cair dentro de uma pegada, vai para a borda dela (frente ou trás)
function desvia(px, py, nx, ny, quem, alvo) {
  let mexeu = false; const passo = Math.hypot(nx - px, ny - py);
  for (const o of obstaculos(quem)) {
    const e = pegada(o), u = (nx - e.x) / e.rx; if (Math.abs(u) >= 1) continue;
    const h = e.ry * Math.sqrt(1 - u * u); if (Math.abs(ny - e.y) >= h) continue;
    let lado = py >= e.y ? 1 : -1; // continua do lado em que estava
    if (e.y + lado * h > ground.bottom || e.y + lado * h < chaoTopo(nx)) lado = -lado; // não cabe: passa pelo outro
    ny = e.y + lado * (h + .5); mexeu = true;
    // quer atravessar para o outro lado bem na frente do objeto: anda de lado até a ponta e só então cruza
    if (alvo && Math.sign(alvo[1] - e.y) === -lado && Math.abs(alvo[0] - e.x) < e.rx) nx += (nx >= e.x ? 1 : -1) * Math.max(2, passo * 1.6);
  }
  return [nx, ny, mexeu];
}
// um ponto de chegada fora de qualquer objeto (o mais perto possível, de preferência na frente)
function foraDosObstaculos(x, y, quem) {
  for (const o of obstaculos(quem)) {
    const e = pegada(o), u = (x - e.x) / e.rx; if (Math.abs(u) >= 1) continue;
    const h = e.ry * Math.sqrt(1 - u * u); if (Math.abs(y - e.y) >= h) continue;
    const fr = e.y + h + 2, tr = e.y - h - 2;
    y = (y >= e.y && fr <= ground.bottom) || tr < chaoTopo(x) ? Math.min(fr, ground.bottom) : tr;
    if (Math.abs(y - e.y) < h) x = x >= e.x ? e.x + e.rx + 2 : e.x - e.rx - 2; // nem frente nem trás cabem: ao lado
  }
  return [x, y];
}
/* FOLGA DE TOQUE (22/12/2026, pesquisa nº 2): dedo de criança pequena pede alvo de uns 1,4 cm (celular) a 1,8 cm (tablet). Quem tem drag ou onTap e é menor
   que isso aceita o toque um pouco fora do desenho (.item.folga::before no CSS), no máximo 35 px por lado. Vizinho tocável perto (ou o herói):
   cada um fica só com metade do vão, então um nunca cobre o outro; encostados = sem folga. it.folga = false desliga num objeto. */
let folgaT = 0;
function medeFolga() {
  const alvo = Math.min(innerWidth, innerHeight) < 600 ? 88 : 96, L = []; // px de tela
  for (const it of ITEMS) { const st = it.el.style;
    const vale = !it.home && it.el.isConnected && (it.drag || it.onTap) && st.pointerEvents !== 'none' && st.visibility !== 'hidden' && st.display !== 'none';
    if (vale) L.push({ it, a: it.x - it.w / 2, b: it.x + it.w / 2, c: it.y - it.h, d: it.y }); else if (it.folgaXY) { it.folgaXY = null; it.el.classList.remove('folga'); } }
  const V = L.slice(); if (davi) { const m = davi.h * .2; V.push({ a: davi.x - m, b: davi.x + m, c: davi.y - davi.h, d: davi.y }); }
  for (const o of L) {
    let fx = o.it.folga === false ? 0 : clamp((alvo / SC - (o.b - o.a)) / 2, 0, 35), fy = o.it.folga === false ? 0 : clamp((alvo / SC - (o.d - o.c)) / 2, 0, 35);
    if (fx || fy) for (const v of V) { if (v === o) continue;
      const gx = Math.max(v.a - o.b, o.a - v.b), gy = Math.max(v.c - o.d, o.c - v.d); // vão entre os dois (negativo = cruzam nesse eixo)
      if (gx >= 70 || gy >= 70) continue; if (gx <= 0 && gy <= 0) { // já se cruzam
        if (o.it.drag && v.it && !v.it.drag) { fx = Math.min(fx, 14); fy = Math.min(fy, 14); continue; } // o que se arrasta na frente de gente que só responde ao toque (carga do Jonas): folga pequena
        fx = fy = 0; break; }
      if (gx >= gy) fx = Math.min(fx, gx / 2); else fy = Math.min(fy, gy / 2); }
    const xy = Math.round(fx) + ',' + Math.round(fy); if (xy === o.it.folgaXY) continue; o.it.folgaXY = xy;
    o.it.el.classList.toggle('folga', xy !== '0,0'); o.it.el.style.setProperty('--fx', Math.round(fx) + 'px'); o.it.el.style.setProperty('--fy', Math.round(fy) + 'px');
  }
}
/* SOMBRA NO PÉ (22/12/2026, pesquisa nº 5): mancha oval macia no chão de quem está pisando nele. DESLIGADA por padrão: barco, água, escada, cama, céu e
   porta não podem ter sombra, e isso só a cena sabe. Ligar: `sombra: true` na linha da cena (STORIES/scenes). Dentro dela, it.sombra = false tira de um
   objeto; ficam sem sombra sozinhos: o que está na mão, escondido, sem toque (pointerEvents none), fora da faixa do chão ou com z abaixo de -100. */
const SOMBRA = { on: false }, SOMBRAS = new Map();
function sombrasTick() {
  if (!SOMBRA.on && !SOMBRAS.size) return; const vivos = new Set();
  if (SOMBRA.on) for (const q of [...ITEMS, ...PUPS]) {
    const boneco = q instanceof Puppet, st = q.el.style;
    if (q.sombra === false || !q.el.isConnected || st.visibility === 'hidden' || st.display === 'none' || st.opacity === '0') continue;
    if (boneco ? Math.abs(q.rootRot) > 30 || q.posing === 'caido' : q.home || (q.sombra !== true && (st.pointerEvents === 'none' || q.z < -100 || q.y < chaoTopo(q.x) - 30))) continue;
    const alto = boneco ? q.jump + (q.lift || 0) : 0, k = clamp(1 - alto / 220, .45, 1), w = (q.sombraW || (boneco ? q.h * .42 : q.w * (q.h > q.w * 1.5 ? .8 : .85))) * k, h = clamp(w * .2, 7, 34);
    let e = SOMBRAS.get(q); if (!e || !e.isConnected) { e = div('sombra', layer); SOMBRAS.set(q, e); } vivos.add(q);
    const css = `left:${(q.x - w / 2).toFixed(1)}px;top:${(q.y - h * .62).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;opacity:${(k * (q.dragging ? .5 : 1)).toFixed(2)};z-index:${Math.max(1, Math.round(q.y) + (boneco ? q.zAdd : q.z) - 1)}`;
    if (e.css !== css) { e.css = css; e.style.cssText = css; }
  }
  for (const [q, e] of SOMBRAS) if (!vivos.has(q)) { e.remove(); SOMBRAS.delete(q); }
}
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
      if (moved) { this.x = clamp(p.x + ox, 20, WW - 20); this.y = clamp(p.y + oy, this.h * .6, H - 4); this.place(); }
    });
    const up = e => {
      if (id !== e.pointerId) return; id = null;
      if (moved) { this.dragging = false; this.el.classList.remove('drag'); this.place(); const p = toStage(e.clientX, e.clientY); SFX.play('drop'); this.onDrop && this.onDrop(this, p); this.assenta(); }
      else this.onTap && this.onTap(this);
    };
    this.el.addEventListener('pointerup', up); this.el.addEventListener('pointercancel', up);
  }
  /* PESO AO SOLTAR (22/12/2026, pesquisa nº 8): o objeto amassa de leve e volta, com a base parada no chão. Usa só scale/translate por 220 ms, por isso não
     mexe no espelho (transform). Não entra em quem já usa scale/translate, está na mão, voando ou no céu. duro: true = pedra, madeira (quase não amassa);
     peso: false = desliga. Só no desenho inteiro, nunca em braço recortado. */
  assenta() {
    const st = this.el.style; if (this.peso === false || this.home || this.voa || this.dragging || !this.el.isConnected || !this.el.animate || st.scale || st.translate || st.visibility === 'hidden' || this.y < chaoTopo(this.x) - 30) return;
    const q = (sx, sy) => ({ scale: `${sx} ${sy}`, translate: `0 ${(this.h * (1 - sy) / 2).toFixed(1)}px` }), f = this.duro ? .3 : 1;
    this.el.animate([q(1, 1), { ...q(1 + .06 * f, 1 - .09 * f), offset: .35 }, { ...q(1 - .02 * f, 1 + .03 * f), offset: .7 }, q(1, 1)], { duration: 220, easing: 'ease-out' });
  }
  // prende o objeto numa peça do boneco (coordenadas da peça, em pixels do rig)
  attach(pup, part, lx, ly, lw, lh, rot = 0, origin = '50% 0') {
    this.home = { pup, part, lx, ly, lw, lh, rot }; const pe = pup.parts[part];
    pe.appendChild(this.el);
    Object.assign(this.el.style, { left: (lx - lw / 2) + 'px', top: ly + 'px', width: lw + 'px', height: lh + 'px', zIndex: 5, transformOrigin: origin, transform: `rotate(${rot}deg)`, visibility: this.enfeite ? 'visible' : '' });
  }
  // volta pro palco no mesmo lugar onde está na tela
  detach() {
    const r = this.el.getBoundingClientRect(), b = toStage(r.left + r.width / 2, r.bottom);
    this.home = null; this.el.style.transform = ''; this.el.style.visibility = ''; layer.appendChild(this.el);
    this.x = b.x; this.y = Math.min(H - 4, b.y); this.place();
  }
  async fallTo(y, ms = 450) {
    const y0 = this.y; const t0 = performance.now(); AJUDA.mexeu(ms);
    while (true) { const k = Math.min(1, (performance.now() - t0) / ms); this.y = lerp(y0, y, k * k); this.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); }
    this.assenta();
  }
  async flyTo(x, y, ms = 500, arc = 80) {
    const x0 = this.x, y0 = this.y, t0 = performance.now(); this.voa = (this.voa || 0) + 1; AJUDA.mexeu(ms);
    while (true) { const k = Math.min(1, (performance.now() - t0) / ms), e = ease(k); this.x = lerp(x0, x, e); this.y = lerp(y0, y, e) - Math.sin(Math.PI * k) * arc; this.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); }
    this.voa--;
  }
  remove() { this.el.remove(); ITEMS.splice(ITEMS.indexOf(this), 1); }
}
const overPup = (p, pt, pad = 30) => { const r = p.el.getBoundingClientRect(), a = toStage(r.left, r.top), b = toStage(r.right, r.bottom); return pt.x > a.x - pad && pt.x < b.x + pad && pt.y > a.y - pad && pt.y < b.y + pad; };
// objeto com proporção da imagem: dá a altura, calcula a largura
const SIZES = {}; // preenchido no início (obj -> [w,h])
const sized = (n, h) => ({ w: Math.round(h * SIZES[n][0] / SIZES[n][1]), h });

/* ---------- efeitos ---------- */
function notes(x, y, n = 6) { for (let i = 0; i < n; i++) setTimeout(() => { const e = div('note', fxl); e.textContent = ['♪', '♫', '♬'][i % 3]; e.style.left = x + (Math.random() * 60 - 30) + 'px'; e.style.top = y + 'px'; e.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); setTimeout(() => e.remove(), 1700); }, i * 300); }
function sparkle(x, y, n = 8) { for (let i = 0; i < n; i++) { const e = div('star', fxl); e.textContent = '✨'; e.style.left = x + 'px'; e.style.top = y + 'px'; const a = Math.PI * 2 * i / n; e.style.setProperty('--dx', Math.cos(a) * 90 + 'px'); e.style.setProperty('--dy', Math.sin(a) * 90 + 'px'); setTimeout(() => e.remove(), 1000); } }
function dust(x, y, n = 7) { for (let i = 0; i < n; i++) { const e = div('dust', fxl); e.style.left = x - 30 + (i - n / 2) * 40 + 'px'; e.style.top = y - 40 + 'px'; e.style.setProperty('--dx', (i - n / 2) * 25 + 'px'); setTimeout(() => e.remove(), 1000); } }
function flash() { const e = div('flash', hud); setTimeout(() => e.remove(), 500); }
function shake() { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }
// setinha "vá para lá" na borda da tela quando o objetivo está fora de vista
const arrow = $('#arrow'); let arrowTo = null;
TICKERS.push(() => { if (arrowTo == null && AJUDA.fora == null) { /* vale também em cena sem herói, como o fundo do mar (23/12/2026) */ arrow.hidden = true; return; } const x = (typeof arrowTo === 'function' ? arrowTo() : arrowTo) ?? AJUDA.fora; /* AJUDA.fora: criança parada e o que brilha está fora da tela */ if (x == null) { arrow.hidden = true; return; } const off = x > camX + W - 60 ? 1 : x < camX + 60 ? -1 : 0; arrow.hidden = !off; arrow.className = off < 0 ? 'left' : 'right'; });

/* =========================================================
   MISSÕES / HUD
   ========================================================= */
let speaking = '';
// frase melhorada que ainda não foi gravada no idioma da criança: usa a antiga (com a voz de sempre) até a gravação chegar
/* TOCOU EM ALGO LONGE, O HERÓI VAI ATÉ LÁ (23/12/2026): antes o objeto só pulava e a criança achava que não funcionava. d = a que distância ele para. */
function vaiPerto(it, d = 100, pula = true) {
  if (pula) { SFX.play('pop'); hop(it); } if (!davi || davi.preso || davi.held || davi.pegando || davi.walkSpeed === 0) return;
  const x = clamp(it.x - Math.sign(it.x - davi.x) * d, walkMin(), walkMax()); davi.walkTo(x, clamp(it.y, ground.topAt ? ground.topAt(x) : ground.top, ground.bottom));
}
const gravada = (nova, antiga) => VOICE.tem(nova) ? nova : antiga;
/* AJUDA QUANDO A CRIANÇA PARA (22/12/2026, defeito A8 e pesquisa nº 1; nasceu na barriga do peixe, jonas.js, 15/12): quem não lê só ouvia a missão uma vez.
   mission() guarda a frase. Depois de 8 s sem toque, sem voz e sem nada andando, uma seta pula sobre o alvo; aos 15 s a missão é repetida pela fila
   do VOICE, no máximo 2 vezes. Qualquer toque zera o relógio. Some em narrate, showNext, no cartão final e na troca de cena.
   Alvo: o 2º argumento de mission(frase, alvo), se houver (item, x ou função); senão o .glow visível mais perto do herói; senão arrowTo; senão o herói, se a missão manda tocar nele; senão o céu ou o que dá para arrastar.
   Missão já cumprida não se repete: vale como cumprida se o contador encheu ou foi apagado, se o arrowTo voltou a null, se o brilho sumiu ou se a cena
   escondeu a caixa (#mission.off). Se nada disso acontecer na cena nova, chame AJUDA.feita(). AJUDA.pausa = true: a cena cuida da própria ajuda
   (volta sozinha a false na próxima cena). AJUDA.alvo troca o alvo no meio da missão. */
const AJUDA = (() => {
  const SETA = 8000, REPETE = 15000; let frase = null, t0 = 0, vezes = 0, dita = -1e9, repetindo = false, vi = {}, ocupado = 0, ultimo = 0, seta = null, guardada = null;
  const A = { pausa: false, alvo: null, fora: null, nova, feita, tick, suspende, volta, mexeu: ms => { ocupado = Math.max(ocupado, performance.now() + ms); }, get frase() { return frase; }, get vezes() { return vezes; }, get seta() { return seta && seta.isConnected && seta.style.display !== 'none' ? seta : null; } };
  const conta = () => $('#count').textContent, partes = c => (c.match(/(\d+)\/(\d+)$/) || []).slice(1).map(Number);
  const parcial = () => { const [n, m] = partes(conta()); return m > 0 && n < m; }, cheia = c => { const [n, m] = partes(c); return m > 0 && n >= m; };
  function nova(t, alvo = null) { frase = t; vezes = 0; repetindo = false; guardada = null; A.alvo = alvo; vi = { cheia: cheia(conta()) }; t0 = performance.now() + (VOICE.mudo ? 1400 + t.length * 60 : 0); some(); }
  function feita() { frase = null; guardada = null; some(); }
  // narrador contando algo no meio da missão ("Daniel orou de manhã..."): se o contador ainda não encheu, a ajuda volta depois
  function suspende() { const g = parcial() ? frase || guardada : null; feita(); guardada = g; }
  function volta() { if (guardada && !frase && parcial()) { frase = guardada; t0 = performance.now(); } guardada = null; }
  function some() { A.fora = null; if (seta) seta.style.display = 'none'; }
  function cumprida(brilho) {
    const c = conta(), par = parcial(); if (c) vi.conta = true; if (arrowTo != null) vi.seta = true; if (brilho) vi.brilho = true;
    if ($('#mission').classList.contains('off') || (cheia(c) && !vi.cheia) || (vi.conta && !c)) return true;
    return !par && !brilho && arrowTo == null && !!(vi.seta || vi.brilho);
  }
  const vis = e => { for (let n = e; n && n !== world; n = n.parentElement) { const s = n.style; if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return false; } return true; };
  function brilhando() {
    const L = []; for (const e of world.querySelectorAll('.glow')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; const a = toStage(r.left, r.top), b = toStage(r.right, r.bottom); L.push({ x: (a.x + b.x) / 2, y: a.y }); }
    const px = davi ? davi.x : camX + W / 2; return L.sort((p, q) => Math.abs(p.x - px) - Math.abs(q.x - px));
  }
  const cabeca = () => ({ x: davi.x, y: davi.y - davi.h - (davi.lift || 0) });
  const naTela = p => p.x > camX + 30 && p.x < camX + W - 30;
  function acha(L) {
    let x = A.alvo != null ? A.alvo : null; if (typeof x === 'function') x = x(); if (x && x.el) return { x: x.x, y: x.y - x.h }; if (typeof x === 'number') return noX(x);
    if (L.length) return L.find(naTela) || L[0];
    x = typeof arrowTo === 'function' ? arrowTo() : arrowTo; if (x != null && !(davi && Math.abs(davi.x - x) < 150 && manda())) return noX(x);
    if (davi && manda()) return cabeca();
    if (onSky && /céu/i.test(frase)) return { x: camX + W / 2, y: VT + 190 };
    if (!/arrast/i.test(frase)) return null; // "Arraste...": o objeto solto mais perto do herói
    const px = davi ? davi.x : camX + W / 2, o = ITEMS.filter(i => i.drag && i.onDrop && !i.home && vis(i.el)).sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px))[0]; return o ? { x: o.x, y: o.y - o.h } : null;
  }
  const manda = () => /\btoque (nele|no (Davi|Noé|Jonas|Daniel|Moisés|José))(?![\wÀ-ú])/i.test(frase);
  function noX(x) { // só o x é conhecido: em cima do que estiver ali; senão, no chão
    const o = ITEMS.filter(i => !i.home && i.h < 420 && i.y > ground.top - 60 && Math.abs(i.x - x) < 40 && vis(i.el) && i.el.style.pointerEvents !== 'none').sort((a, b) => b.h - a.h)[0];
    return o ? { x: o.x, y: o.y - o.h } : davi && Math.abs(davi.x - x) < 60 ? cabeca() : { x, y: (ground.top + ground.bottom) / 2 - 20 };
  }
  function mostra(p) {
    if (!p) return some(); if (!naTela(p)) { some(); A.fora = p.x; return; } A.fora = null;
    if (!seta || !seta.isConnected) seta = div('ajuda', fxl);
    Object.assign(seta.style, { display: 'block', left: p.x.toFixed(0) + 'px', top: Math.max(VT + 92, p.y - 14).toFixed(0) + 'px' });
  }
  function tick(now) {
    if (frase == null) return;
    if (A.pausa || document.hidden && !window.__cortes || !$('#next').hidden || !$('#end').hidden || !$('#mapa').hidden || [...fxl.children].some(e => e.style.animationName === 'setaPula')) { t0 = now; return some(); } // setaPula: ajuda própria da barriga do peixe
    const L = brilhando(); if (cumprida(L.length > 0)) return feita();
    const f = VOICE.agora, dt = Math.min(200, now - (ultimo || now)); ultimo = now;
    if (f && f === frase && !repetindo) { t0 = now; return some(); }
    if (f && f !== frase) t0 = Math.min(now, t0 + dt); // outra pessoa falando (ex.: Golias zombando): o relógio só espera, não recomeça
    if (f) dita = now; else if (now - dita > 600) repetindo = false;
    if (now < ocupado || davi && (davi.walk || davi.held || davi.action) || ITEMS.some(i => i.dragging) || Math.abs(camT - camX) > 3) { if (f !== frase) t0 = now; return some(); }
    if (now - t0 < SETA) return some();
    mostra(acha(L));
    if (now - t0 > REPETE && vezes < 2 && !f && !VOICE.mudo && now - dita > REPETE) { vezes++; repetindo = true; dita = now; VOICE.say(frase); }
  }
  document.addEventListener('pointerdown', () => { t0 = Math.max(t0, performance.now()); some(); }, true);
  return A;
})();
async function narrate(text, show = true) { AJUDA.suspende(); speaking = text; if (show) $('#mtext').textContent = text; const tk = token; await VOICE.say(text); if (tk === token) AJUDA.volta(); }
function mission(text, alvo) { AJUDA.nova(text, alvo); $('#mtext').textContent = text; $('#mission').classList.remove('off'); speaking = text; return VOICE.say(text); }
function count(t) { $('#count').textContent = t || ''; }
// 🔊 pequeno no topo: com som, só o ícone (o texto atrapalhava o jogo); tocando, fica MUDO e aí o texto aparece
function mudoUI() { document.body.classList.toggle('mudo', VOICE.mudo); $('#say').textContent = VOICE.mudo ? '🔇' : '🔊'; $('#say').setAttribute('aria-label', VOICE.mudo ? 'Ligar o som' : 'Deixar mudo'); }
$('#say').addEventListener('click', e => { e.stopPropagation(); VOICE.setMudo(!VOICE.mudo); mudoUI(); SFX.play('pop'); });
mudoUI();
// o Seguir aparece quando a voz termina, e se um personagem estiver falando na hora do toque, a cena só troca depois que ele acabar
function showNext(fn) {
  AJUDA.feita(); // missão final: nada de repetir
  const b = $('#next'), tk = token;
  VOICE.espera().then(() => { if (!alive(tk)) return; b.hidden = false; b.onclick = e => { e.stopPropagation(); b.hidden = true; VOICE.espera().then(() => { if (alive(tk)) fn(); }); }; });
}

/* =========================================================
   CENAS (cada uma com sua largura de mundo WW)
   ========================================================= */
let scene = 0, davi = null, token = 0;
// cada história do mapa tem suas cenas e seu cartão final
const STORIES = {
  davi: { titulo: 'Davi e Golias', scenes: [
    { bg: 'pasto', ww: 2400, name: 'Pasto', sombra: true, run: scenePasto },
    { bg: 'acampamento', ww: 1900, name: 'Acampamento do rei', sombra: true, run: sceneTenda },
    { bg: 'riacho', ww: 2400, name: 'Riacho', sombra: true, run: sceneRiacho },
    { bg: 'vale', ww: 2240, name: 'Vale', sombra: true, run: sceneVale },
  ], fim: { h1: 'Com Deus, a coragem não depende do tamanho.', verso: '"Eu vou contra você em nome do Senhor."', ref: '1 Samuel 17:45', perguntas: ['Qual é um "gigante" (um medo) que você tem?', 'Como Deus pode te ajudar a ter coragem?'] } },
};
Object.assign(STORIES, window.EXTRA_STORIES || {}); // outras histórias vêm de arquivos próprios (arca.js), carregados antes
let story = 'davi', SCENES = STORIES.davi.scenes;
const CLEANUP = []; // coisas que a cena deixou fora do palco (som de chuva, filtro no céu...)
function startStory(k, i = 0) {
  story = k; SCENES = STORIES[k].scenes; document.title = 'World Bible: ' + T(STORIES[k].titulo);
  const F = STORIES[k].fim, c = $('#end .card');
  c.querySelector('h1').textContent = F.h1; c.querySelector('.verse').innerHTML = F.verso + '<br><small>' + F.ref + '</small>';
  c.querySelector('ul').innerHTML = F.perguntas.map(p => '<li>' + p + '</li>').join('');
  makeDots(); goScene(i);
}
function theEnd() { AJUDA.feita(); $('#end').hidden = false; VOICE.say(STORIES[story].fim.h1); }
function clearScene() {
  token++; AJUDA.feita(); AJUDA.pausa = false; SOMBRA.on = false; VOICE.stop(); for (const f of CLEANUP.splice(0)) try { f(); } catch { }
  for (const p of PUPS.slice()) p.remove(); for (const i of ITEMS.slice()) i.remove();
  layer.innerHTML = ''; fxl.innerHTML = ''; TICKERS.length = 1; onSky = null; count(''); $('#next').hidden = true; arrowTo = null; davi = null;
}
function goScene(i) {
  clearScene(); scene = i; WW = SCENES[i].ww; walkMax = () => WW - 110; walkMin = () => 100; /* 22/12/2026: 60 deixava o corpo cortado na borda */ $('#mission').classList.remove('off');
  world.style.width = WW + 'px'; BGL.near.style.width = WW + 'px';
  BG.build(SCENES[i].bg, WW, W, BGL, BGIMG[SCENES[i].bg]);
  camFollow(); camX = camT = 0; SOMBRA.on = !!SCENES[i].sombra;
  marcaDots(i);
  SCENES[i].run(token);
  const px = SCENES[i + 1] && BGIMG[SCENES[i + 1].bg]; if (px) setTimeout(() => { for (const p of px) preImg(p.src); }, 2500); // já busca a pintura da próxima cena: em internet lenta ela abria com o fundo azul liso (22/12/2026)
}
// CENAS NUM CARD SÓ (15/12/2026: "os cards ocupam muito espaço e atrapalham a visão da cena"): no canto fica UM card (a cena de agora, com o número);
// a criança toca e abre a lista de todas as cenas da história, com nome; escolhe uma (ou toca fora) e a lista fecha. Vale para todas as histórias.
function makeDots() {
  const D = $('#dots'); D.innerHTML = ''; D.classList.remove('aberto');
  const tog = document.createElement('button'); tog.className = 'tog'; tog.title = 'Cenas da história';
  tog.onclick = e => { e.stopPropagation(); D.classList.toggle('aberto'); SFX.play('pop'); };
  const lista = document.createElement('div'); lista.className = 'lista';
  SCENES.forEach((s, i) => { const b = document.createElement('button'); b.style.backgroundImage = `url("${BG.thumb(s.bg, s.ww, BGIMG[s.bg])}")`; b.title = s.name;
    const n = document.createElement('span'); n.textContent = `${i + 1}. ${T(s.name)}`; b.appendChild(n);
    b.onclick = e => { e.stopPropagation(); D.classList.remove('aberto'); goScene(i); }; lista.appendChild(b); });
  D.append(tog, lista);
  if (!makeDots.fora) { makeDots.fora = true; document.addEventListener('pointerdown', e => { if (!$('#dots').contains(e.target)) $('#dots').classList.remove('aberto'); }, true); }
}
function marcaDots(i) {
  const D = $('#dots'), bs = [...D.querySelectorAll('.lista button')]; bs.forEach((b, k) => b.classList.toggle('on', k === i));
  const tog = D.querySelector('.tog'); if (tog && bs[i]) { tog.style.backgroundImage = bs[i].style.backgroundImage; tog.dataset.n = `${i + 1}/${bs.length}`; }
}
const alive = tk => tk === token;

// toque no chão: Davi anda até lá. Arrastar o Davi: pega ele no colo.
let ground = { top: 560, bottom: 690 }, walkMax = () => WW - 60, walkMin = () => 60, onSky = null; // walkMin: até onde o herói anda para a esquerda // onSky(p): toque no céu (cena do arco-íris)
stage.addEventListener('pointerdown', e => {
  if (onSky && !e.target.closest('.item') && !(davi && e.target === davi.hitEl)) { const p = toStage(e.clientX, e.clientY); if (p.y < 470 && onSky(p) !== false) return; }
  if (!davi || e.target.closest('.item')) return; SFX.unlock();
  const p = toStage(e.clientX, e.clientY);
  if (davi.preso) return; // em cima da escada (ou outra ação presa): não sai flutuando
  if (e.target === davi.hitEl) return grabDavi(e, p);
  if (davi.walkSpeed === 0) { davi.say('Está pesado demais!'); return; }
  const gx = clamp(p.x, walkMin(), walkMax()), y = clamp(p.y, ground.topAt ? ground.topAt(gx) : ground.top, ground.bottom); davi.walkTo(gx, y); // topAt: chão mais baixo na frente de algo grande (ex.: casco da arca), senão o herói 'pisa' no desenho
});
function grabDavi(e, p) {
  let moved = false; const sx = p.x, sy = p.y, id = e.pointerId; let ox = davi.x - p.x, oy = davi.y - p.y;
  stage.setPointerCapture(id);
  const mv = ev => { if (ev.pointerId !== id || davi.pegando || davi.preso) return; /* agachado pegando algo: o dedo espera */ const q = toStage(ev.clientX, ev.clientY); if (moved && !davi.held) { davi.held = true; ox = davi.x - q.x; oy = davi.y - q.y; } /* terminou de pegar com o dedo ainda na tela: continua o arraste */ if (!moved && Math.hypot(q.x - sx, q.y - sy) > 10) { moved = true; davi.held = true; davi.walk = null; if (davi.posing === 'gestos') { davi.gestoTok++; davi.setPose(null); if (davi.action) { const ac = davi.action; davi.action = null; ac.res(); } } } if (moved) { const nx = clamp(q.x + ox, walkMin(), walkMax()), tn = performance.now(), dtm = Math.max(8, tn - (davi.heldT || tn - 16)); davi.heldVX = (davi.heldVX || 0) * .7 + ((nx - davi.x) / dtm * 1000) * .3; davi.heldT = tn; const px0 = davi.x, py0 = davi.y; davi.x = nx; davi.y = clamp(q.y + oy, ground.topAt ? ground.topAt(nx) : ground.top, ground.bottom); [davi.x, davi.y] = desvia(px0, py0, davi.x, davi.y, davi); } }; // arrastado anda pelo chão, não voa
  const up = async ev => {
    if (ev.pointerId !== id) return; stage.removeEventListener('pointermove', mv); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up);
    if (!moved) { davi.onTap && davi.onTap(); return; }
    davi.held = false; davi.heldVX = 0; const gy = clamp(davi.y, ground.top, ground.bottom);
    { const [fx, fy] = foraDosObstaculos(davi.x, gy, davi); if (fx !== davi.x || fy !== gy) setTimeout(() => davi && !davi.held && davi.walkTo(fx, fy), 420); } // soltou em cima de algo: sai de cima
    if (davi.y < gy - 5) { const y0 = davi.y, t0 = performance.now(); while (true) { const k = Math.min(1, (performance.now() - t0) / 380); davi.y = lerp(y0, gy, k * k); if (k >= 1) break; await new Promise(requestAnimationFrame); } SFX.play('drop'); davi.play(k => ({ bob: Math.sin(k * Math.PI) * 14 }), 300); }
    else davi.y = gy;
  };
  stage.addEventListener('pointermove', mv); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
}
function makeNoe(x, y, h = 290) { davi = new Puppet('noe', { x, y, h }); davi.walkSpeed = 210; return davi; } // o "jogador" da história da Arca
function makeJonas(x, y, h = 290) { davi = new Puppet('jonas', { x, y, h }); davi.walkSpeed = 220; return davi; } // jogador da história do Jonas
function makeJose(x, y, h = 290) { davi = new Puppet('jose', { x, y, h }); davi.walkSpeed = 220; return davi; } // jogador do Nascimento de Jesus
function makeDavi(x, y, h = 290) { davi = new Puppet('davi', { x, y, h }); davi.walkSpeed = 230; return davi; }
const waveR = (k, t) => ({ upperR: -lerp(0, 120, Math.min(1, k * 5)) * (k > .85 ? (1 - k) / .15 : 1), foreR: -30 + Math.sin(t * 14) * 25 * (k < .85 ? 1 : 0), head: 4 });
const cheerJump = k => ({ jump: Math.abs(Math.sin(k * Math.PI * 4)) * 34 });
const bubbleAt = (it, text, ms = 1300) => { const b = div('bubble', layer); b.textContent = T(text); const m = b.offsetWidth / 2 + 14; const y = Math.max(VT + 60, it.y - it.h - 8); b.style.left = clamp(it.x, camT + m + (y < VT + 135 ? 170 : 0), camT + W - m) + 'px'; b.style.top = y + 'px'; setTimeout(() => b.remove(), ms); }; // dentro da tela (camT = onde a câmera vai parar)

/* ---------- 1. PASTO (mundo de 2400: ovelhas espalhadas, cercado lá no fim) ---------- */
async function scenePasto(tk) {
  ground = { top: 560, bottom: 695 };
  // aprisco de madeira em 2 camadas (brincar_imgtool/aprisco.js): fundo atrás das ovelhas, cerca da frente por cima
  const PEN = { x0: 1860, x1: 2380 }, PW = 520, PH = Math.round(PW * 451 / 1280);
  const penBack = new Item(IMG + 'obj_aprisco_fundo.webp?v=1', { x: 2120, y: 700, w: PW, h: PH, drag: false, z: -200 });
  const penFront = new Item(IMG + 'obj_aprisco_frente.webp?v=1', { x: 2120, y: 700, w: PW, h: PH, drag: false, z: 60 });
  for (const p of [penBack, penFront]) p.el.style.pointerEvents = 'none';
  walkMax = () => PEN.x0 - 70; // o Davi fica do lado de fora; quem entra são as ovelhas
  // perto do cercado a câmera puxa para mostrar o cercado inteiro
  TICKERS.push(() => { if (!davi || (camMode !== 'davi' && typeof camMode !== 'number')) return; const near = carrying && davi.x > PEN.x0 - W * .7; /* só segura o cercado na tela levando ovelha; voltando, a câmera acompanha o Davi (antes ele ficava preso na borda) */ camMode = near ? Math.max(davi.x - W * .42, PEN.x1 + 30 - W) : 'davi'; });
  makeDavi(300, 640);
  let inPen = 0, done = false;
  const spots = [[1965, 628], [2068, 616], [2168, 628]]; // 22/12/2026 (A25): mais juntas, a terceira ficava atrás do botão Seguir no celular
  const sheepAt = [[620, 660], [1150, 690], [1600, 640]];
  const SH = sized('ovelha', 104);
  const sheep = sheepAt.map(([x, y], i) => {
    const s = new Item(IMG + 'obj_ovelha.webp', { x, y, ...SH, cls: 'sheep', onTap: it => { SFX.bleat(1 + i * .08); it.el.classList.remove('hop'); void it.el.offsetWidth; it.el.classList.add('hop'); bubbleAt(it, ['Béééé!', 'Mééé!', 'Bééé!'][i]); if (!it.inPen && !carrying && !putting) vaiPerto(it, 40, false); } });
    bichoComPatas(s, 'ovelha', false); s.el.classList.remove('sheep'); // passos de verdade (sem o balanço de pastar, que girava a folha)
    s.onPick = () => SFX.bleat(1.1 + i * .08);
    s.onDrop = it => {
      if (it.inPen) return;
      if (it.x > PEN.x0 && it.x < PEN.x1 && it.y < 720) { // chegou no cercado (arrastada ou empurrada pelo Davi)
        it.inPen = true; it.drag = false; const [px, py] = spots[inPen]; inPen++;
        if (it.pushed) davi.say(['Pronto, pode entrar!', 'Isso! Pra dentro!', 'Todas guardadas!'][inPen - 1]);
        it.x = px; it.y = py; it.h = SH.h * .85; it.w = it.folha ? Math.round(it.h * it.folha.fw / it.folha.fh) : SH.w * .85; it.z = 0; if (it.folha) andaVisual(it, 0, 0, false); it.place();
        SFX.bleat(1.2); sparkle(px, py - 50, 6); count(`${inPen}/3`);
        if (inPen === 3 && !done) { done = true; finish(); }
      } else if (!carrying && !davi.held && overPup(davi, { x: it.x, y: it.y - it.h / 2 }, 40)) pickUp(it);
      else { it.y = clamp(it.y, 580, 710); it.place(); }
    };
    return s;
  });
  arrowTo = () => (carrying ? PEN.x0 + 200 : null);
  // PEGAR NO BRAÇO: ovelha arrastada até o Davi, ou o Davi passa encostado nela -> ele anda de lado com ela no braço
  // (folha "andarOvelha" do Gemini) e, chegando no cercado, põe ela lá dentro. Uma por vez.
  let carrying = null, putting = false;
  function pickUp(sh) {
    if (carrying || sh.inPen) return; carrying = sh; carried.delete(sh);
    sh.drag = false; sh.el.style.visibility = 'hidden'; SFX.bleat(1.15); davi.walkKey = 'andarOvelha';
    davi.say(Math.random() < .5 ? 'Vem cá, ovelhinha!' : 'Te peguei!');
  }
  async function putInPen() {
    const sh = carrying; if (!sh || putting) return; putting = true; davi.walk = null;
    await wait(150); if (!alive(tk)) return;
    davi.walkKey = null; davi.walkSprite(false); carrying = null;
    sh.el.style.transform = ''; if (sh.folha) { sh.olhaEsq = false; andaVisual(sh, 0, 0, false); } sh.x = davi.x + 70; sh.y = davi.y - 40; sh.el.style.visibility = ''; sh.place(); SFX.bleat(1.25);
    const [px, py] = spots[inPen]; await sh.flyTo(px, py, 650, 130);
    sh.x = PEN.x0 + 40; sh.pushed = true; sh.onDrop(sh); sh.pushed = false; putting = false;
  }
  // com o CAJADO na mão, o Davi vira um rodo: empurra as ovelhas que encosta e arrasta junto as que já pegou
  const carried = new Set(); let lastX = davi.x, lastY = davi.y, nextHint = 0;
  TICKERS.push((now) => {
    if (!davi) return;
    const hasStaff = !!staff.home, mvx = davi.x - lastX, mvy = davi.y - lastY; lastX = davi.x; lastY = davi.y;
    const air = davi.held && davi.y < ground.top - 30;
    if (!hasStaff || davi.held) carried.clear();
    if (air) return;
    if (carrying) { if (!davi.held && davi.x >= PEN.x0 - 160) putInPen(); }
    else if (!davi.held && !putting) { const near = sheep.find(sh => !sh.inPen && !sh.dragging && Math.abs(sh.x - davi.x) < davi.h * .32 && Math.abs(sh.y - davi.y) < 70); if (near) { pickUp(near); return; } }
    const R = davi.h * (hasStaff ? .42 : .3);
    for (const [i, sh] of sheep.entries()) {
      if (sh.inPen || sh.dragging || sh === carrying) { /* a do braço não é empurrada (22/12/2026: contava 2 vezes e parava fora do cercado) */ carried.delete(sh); if (sh.el.style.translate) { sh.el.style.translate = ""; sh.el.style.rotate = ""; } continue; }
      let moved = false;
      if (carried.has(sh)) { sh.x = clamp(sh.x + mvx, 50, WW - 50); sh.y = clamp(sh.y + mvy, ground.top + 10, 705); moved = Math.abs(mvx) > .2; }
      const dx = sh.x - davi.x, dy = (sh.y - davi.y) * 2.2, d = Math.hypot(dx, dy);
      if (d < R && d > .01) {
        if (!hasStaff || !carrying) continue; // sem a ovelha no braço ele pega; com ela, o cajado empurra as outras
        const nx = dx / d, ny = dy / d; sh.x = clamp(davi.x + nx * R, 50, WW - 50); sh.y = clamp(davi.y + ny * R / 2.2, ground.top + 10, 705);
        if (!carried.has(sh)) { carried.add(sh); sh.kick = now; dust(sh.x + 10, sh.y + 6, 2); if (!sh.lastBleat || now - sh.lastBleat > 1800) { sh.lastBleat = now; SFX.bleat(1 + i * .08); } }
        moved = true;
      }
      // empurrada pelo cajado: pulinho no toque e trote saltitante enquanto vai na frente do Davi
      if (carried.has(sh) && moved && sh.folha) { const k = sh.kick ? Math.max(0, 1 - (now - sh.kick) / 380) : 0; andaVisual(sh, mvx, now, true); sh.el.style.translate = '0 ' + (-Math.sin(k * Math.PI) * 18).toFixed(1) + 'px'; } // patinhas andando + pulinho no toque do cajado
      else if (carried.has(sh) && moved) { const k = sh.kick ? Math.max(0, 1 - (now - sh.kick) / 380) : 0, ph = now / 85 + i * 2, dir = mvx < 0 ? -1 : 1;
        sh.el.style.translate = '0 ' + (-(Math.abs(Math.sin(ph)) * 7 + Math.sin(k * Math.PI) * 22)).toFixed(1) + 'px'; sh.el.style.rotate = (Math.sin(ph) * 5 * dir - k * 14 * dir).toFixed(1) + 'deg'; }
      else if (sh.folha && sh.passoDist) andaVisual(sh, 0, now, false);
      else if (sh.el.style.translate) { sh.el.style.translate = ''; sh.el.style.rotate = ''; }
      if (!moved && !carried.has(sh)) continue;
      // a ovelha desenhada olha para a direita: espelha quando vai para a esquerda
      sh.el.style.transition = ''; if (!sh.folha && Math.abs(mvx) > .2) sh.el.style.transform = mvx < 0 ? 'scaleX(-1)' : ''; sh.place();
      if (sh.x > PEN.x0) { sh.pushed = true; sh.onDrop(sh); sh.pushed = false; if (sh.inPen) carried.delete(sh); }
    }
  });
  // anda sozinha de vez em quando
  let nextWander = performance.now() + 2500;
  TICKERS.push(now => { if (now < nextWander || !(davi && (davi.walk || davi.held))) return; /* 21/12/2026: Davi parado = ovelhas paradas */ nextWander = now + 2200 + Math.random() * 2000; const s = sheep[Math.floor(Math.random() * 3)]; if (s.inPen || s.dragging || carried.has(s) || s === carrying) return; const nx = clamp(s.x + (Math.random() * 160 - 80), 60, PEN.x0 - 120);
    if (s.folha) { const x0 = s.x, t0 = performance.now(); s.passeando = true; (async () => { while (true) { const k = Math.min(1, (performance.now() - t0) / 1400), px = s.x; if (s.dragging || carried.has(s) || s === carrying || s.inPen) break; s.x = lerp(x0, nx, k); andaVisual(s, s.x - px, performance.now(), k < 1); s.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); } andaVisual(s, 0, 0, false); s.passeando = false; })(); return; } // anda com passos
    s.el.style.transition = 'left 1.4s linear'; s.el.style.transform = nx < s.x ? 'scaleX(-1)' : ''; s.x = nx; s.place(); setTimeout(() => s.el.style.transition = '', 1500); });
  // harpa e cajado no chão
  const harp = solido(new Item(IMG + 'obj_harpa.webp?v=2', { x: 470, y: 650, ...sized('harpa', 96), onTap: () => playHarp(), onDrop: (it, p) => { if (overPup(davi, p)) playHarp(); } }));
  let playing = false;
  async function playHarp() {
    if (playing) return; playing = true; davi.walk = null;
    harp.el.style.visibility = 'hidden';
    SFX.play('harp'); const quem = davi, ate = performance.now() + 4600; // notas só deste Davi e só enquanto toca (antes seguiam o herói de outra história se a cena mudasse no meio)
    const n = setInterval(() => { if (davi !== quem || !quem.el.isConnected || performance.now() > ate) return clearInterval(n); const p = ptOf(quem.parts.head); notes(p.x + 40, p.y - 40, 1); }, 380);
    davi.say('Eu canto para Deus! ♪', 3000);
    await davi.posePlay('harpa', 4300, (k, t) => ({ jump: Math.abs(Math.sin(t * 2.6)) * 4 }));
    clearInterval(n); harp.el.style.visibility = ''; harp.y = davi.y; harp.x = davi.x + 120; harp.place(); playing = false;
  }
  const staff = solido(new Item(IMG + 'obj_cajado.webp', { x: 150, y: 655, ...sized('cajado', 250), onDrop: (it, p) => { if (overPup(davi, p)) giveStaff(); } }), 60);
  staff.onTap = () => { if (Math.abs(staff.x - davi.x) < 260) giveStaff(); };
  function giveStaff(quiet) { const R = RIGS.davi, f = R.parts.foreL; staff.attach(davi, 'foreL', R.hand.L[0] - f.x, R.hand.L[1] - f.y - 200, 60, 258, 0); davi.mods.upperL = 6; davi.mods.foreL = 0; staff.el.classList.remove('glow'); if (!quiet) davi.say('Agora eu guio as ovelhas!'); }
  staff.onPick = () => { davi.mods.upperL = null; davi.mods.foreL = null; };
  giveStaff(true); staff.drag = false; // pastor já começa com o cajado (ele aparece na folha andando com a ovelha)
  // CAJADO SEGURO DE VERDADE (11/12/2026): nada de cajado solto ao lado da mão aberta. Parado = desenho do Gemini de frente com a mão
  // fechada no cajado (poses.json davi.cajadoParado); andando = folha davi.andarCajado; com a ovelha no braço a folha andarOvelha já tem o cajado
  if (POSES.davi && POSES.davi.cajadoParado && POSES.davi.andarCajado) { davi.poseParado = 'cajadoParado'; davi.andarPadrao = 'andarCajado'; staff.el.style.display = 'none'; }
  // passarinho na árvore (a árvore grande do começo)
  // PASSARINHO (21/12/2026, usuário: 'ele voa sem bater as asas e parado fica no ar'): pousado num galho de verdade do cenário; no toque,
  // bate as asas (folha de 6 quadros do Gemini, brincar_imgtool/pomba_folha.js), dá uma volta pelo céu e pousa em outro lugar
  const POUSOS = [[266, 236], [588, 234], [752, 454]]; let pouso = 1; // galho da esquerda, galho da direita, pilha de pedras
  const PV = { src: IMG + 'obj_passaro_voo.webp', n: 6, w: 80, h: 76 }, PP = sized('passaro', 48); new Image().src = PV.src;
  const bird = new Item(IMG + 'obj_passaro.webp?v=2', { x: POUSOS[1][0], y: POUSOS[1][1], ...PP, drag: false, onTap: async it => {
    if (it.voando) return; it.voando = true; SFX.play('bird');
    let n = pouso; while (n === pouso) n = Math.floor(Math.random() * POUSOS.length); pouso = n;
    const [x1, y1] = POUSOS[n], x0 = it.x, y0 = it.y, alto = Math.min(y0, y1) - 40, lado = x1 > x0 ? 1 : -1, volta = 330 * lado;
    // curva suave: sai do galho subindo, passa do lugar, faz a volta e pousa
    const P = [[x0, y0], [x0 + 150 * lado, alto], [clamp(x1 + volta, 120, WW - 120), Math.max(110, alto)], [x1, y1]];
    const B = k => [0, 1].map(c => { const u = 1 - k; return u * u * u * P[0][c] + 3 * u * u * k * P[1][c] + 3 * u * k * k * P[2][c] + k * k * k * P[3][c]; });
    Object.assign(it, { w: PV.w, h: PV.h }); Object.assign(it.el.style, { backgroundImage: `url(${PV.src})`, backgroundSize: PV.n * 100 + '% 100%' });
    const t0 = performance.now(), ms = 2600, pes = 16; let px = x0;
    while (it.el.isConnected) {
      const k = Math.min(1, (performance.now() - t0) / ms), e = k + .06 * Math.sin(Math.PI * 2 * k), [bx, by] = B(e);
      const q = Math.floor((performance.now() - t0) / (k > .82 ? 48 : 68)) % PV.n; it.el.style.backgroundPosition = (q / (PV.n - 1) * 100).toFixed(2) + '% 0'; // freia batendo mais rápido
      it.x = bx; it.y = by + pes; if (Math.abs(bx - px) > .3) it.el.style.transform = bx < px ? 'scaleX(-1)' : ''; px = bx; it.place(); if (k >= 1) break; await new Promise(requestAnimationFrame);
    }
    if (!it.el.isConnected) return;
    Object.assign(it, { ...PP, x: x1, y: y1, voando: false }); Object.assign(it.el.style, { backgroundImage: `url(${IMG}obj_passaro.webp?v=2)`, backgroundSize: '', backgroundPosition: '' }); it.place();
  } });
  davi.onTap = () => { SFX.play('pop'); davi.say(['Oi! Eu sou o Davi!', 'Eu cuido das ovelhas!', 'Deus cuida de mim!'][Math.floor(Math.random() * 3)]); davi.tchau(1600); };
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate('Davi era um menino pastor. Ele cuidava das ovelhas do pai e cantava para Deus.');
  if (!alive(tk)) return;
  if (done) return; count(inPen + '/3');
  await mission('As ovelhas se espalharam pelo campo! Leve o Davi até uma ovelha, ou arraste a ovelha até ele, e leve as 3 até o cercado.', () => carrying ? null : sheep.filter(s => !s.inPen).sort((a, b) => Math.abs(a.x - davi.x) - Math.abs(b.x - davi.x))[0]);
  async function finish() {
    arrowTo = null; await wait(500); if (!alive(tk)) return;
    SFX.play('win'); davi.posePlay(davi.poseParado === 'cajadoParado' ? 'cajadoParado' : 'comemora', 1800, cheerJump); // comemora pulando COM o cajado na mão (o desenho de braços pra cima não tem cajado)
    await mission('Muito bem! As ovelhas estão seguras. Toque na harpa para o Davi cantar!');
    if (!alive(tk)) return; harp.x = davi.x - 140; harp.y = davi.y; harp.place(); harp.el.classList.add('glow'); showNext(() => goScene(1));
  }
}

/* ---------- 2. ACAMPAMENTO DO REI SAUL (Davi caminha até a tenda do rei) ---------- */
async function sceneTenda(tk) {
  ground = { top: 600, bottom: 700 };
  const saul = new Item(IMG + 'obj_saul.webp', { x: 1330, y: 672, ...sized('saul', 330), drag: false, onTap: () => { SFX.play('pop'); bubbleAt(saul, 'Use a minha armadura!'); VOICE.line('Use a minha armadura!'); } });
  const guard = new Item(IMG + 'obj_soldadoisrael.webp', { x: 640, y: 630, ...sized('soldadoisrael', 300), drag: false, z: -50 });
  makeDavi(260, 680, 270);
  const worn = new Set(); let phase = 'walk';
  const pieces = {
    capacete: solido(new Item(IMG + 'obj_capacete.webp', { x: 1060, y: 690, ...sized('capacete', 130) })),
    couraca: solido(new Item(IMG + 'obj_couraca.webp', { x: 1190, y: 693, ...sized('couraca', 130) })),
    espada: solido(new Item(IMG + 'obj_espada.webp', { x: 1610, y: 696, ...sized('espada', 210) }), 170), // deitada no chão (22/12/2026, A26: em 1480 a lâmina cobria a roupa do Saul)
  };
  pieces.espada.sombra = false; // deitada: a mancha sairia só no cabo
  pieces.espada.el.style.transform = 'rotate(-62deg)'; pieces.espada.el.style.transformOrigin = '50% 100%';
  const R = RIGS.davi, hd = R.parts.head, to = R.parts.torso, fr = R.parts.foreR;
  const wear = {
    capacete: it => { it.enfeite = true; it.el.style.backgroundImage = 'url(' + IMG + 'obj_capacete_vestido.webp?v=3)'; it.attach(davi, 'head', 167 - hd.x, -133, 236, 432, 0); davi.parts.head.style.backgroundImage = 'url(' + IMG + 'davi_head_capacete.webp?v=5)'; davi.capacete = true; if (davi.posing) davi.setPose(davi.posing, true); /* versão aprovada (v=24) */ }, // cabeça sem o cabelo que escapava (brincar_imgtool/cabeca_capacete.js — mesma posição) // capacete inteiro espelhado, rosto aparece pela abertura (brincar_imgtool/capacete_vazado.js)
    couraca: it => { it.enfeite = true; it.el.style.backgroundImage = 'url(' + IMG + 'obj_couraca_vestida.webp?v=1)'; it.attach(davi, 'torso', R.root[0] - to.x, -6, 196, 262, 0); it.el.style.zIndex = 1; davi.mods.upperL = 45; davi.mods.upperR = -45; } /* braços abertos (tipo Cristo Redentor) pra aparecerem por fora da couraça */, // abaixo da cabeça/capacete (z 2) // gola vazada (brincar_imgtool/capacete_vazado.js couraca)
    espada: it => { it.attach(davi, 'torso', 200 - to.x, 405 - to.y - 248 * .86, 46, 248, 166, '50% 86%'); it.el.style.zIndex = 3;
      if (POSES.davi && POSES.davi.espadaParado) { const E = POSES.davi.espadaParado; it.enfeite = true; it.attach(davi, 'torso', R.root[0] - E.ax + 202 - to.x, R.root[1] - E.ay + 225 - to.y, 44, 320, 0); it.el.style.opacity = 0; } },  /* invisível em cima da espada desenhada: tocar nela tira a espada */ // desenho do Gemini: mão FECHADA no cabo, ponta da espada no chão (pesada demais) // na cintura, presa no cinto (antes ficava solta embaixo da mão aberta)
  };
  // ARMADURA DESENHADA (14/12/2026, usuário circulou os braços "cortados" na couraça): com a couraça, parado = desenho do Gemini
  // com a couraça vestida e os braços inteiros (couracaParado / couracaEspadaParado; capacete = versão _capacete). A couraça recortada
  // só aparece quando o boneco recortado está na tela (andando).
  function armaPose() {
    const PD = POSES.davi || {}, c = worn.has('couraca') && PD.couracaParado, e = worn.has('espada');
    const nova = c ? (e && PD.couracaEspadaParado ? 'couracaEspadaParado' : 'couracaParado') : (e && PD.espadaParado ? 'espadaParado' : null);
    if (davi.poseParado !== nova) { if (davi.posing && davi.posing === davi.poseParado) davi.setPose(null, true); davi.poseParado = nova; }
  }
  TICKERS.push(() => { if (!davi || !alive(tk)) return; const desenho = !!davi.posing && davi.posing === davi.poseParado && /couraca/.test(davi.posing); pieces.couraca.el.style.visibility = pieces.couraca.home ? (desenho ? 'hidden' : 'visible') : ''; });
  for (const [n, it] of Object.entries(pieces)) {
    it.drag = false; it.duro = true;
    it.onPick = () => { it.el.style.transform = ''; };
    it.onDrop = (x, p) => {
      if (phase === 'wear' && overPup(davi, p)) {
        it.el.classList.remove('glow'); wear[n](it); it.drag = false; worn.add(n); armaPose(); SFX.play('clank'); davi.say(['Uau, que grande!', 'Ufa... pesado!', 'Ih, arrasta no chão!'][worn.size - 1]);
        count(`${worn.size}/3`); if (worn.size === 3) heavy();
      } else { it.y = clamp(it.y, 620, 708); it.place(); }
    };
    it.onTap = async () => {
      if (phase === 'wear' && !it.home) { SFX.play('clank'); hop(it); return; }
      if (phase !== 'remove' || !it.home) return;
      
      it.detach(); it.el.style.opacity = ''; if (n !== 'espada') it.el.style.backgroundImage = 'url(' + IMG + 'obj_' + n + '.webp)'; if (n === 'capacete') { davi.parts.head.style.backgroundImage = 'url(' + IMG + RIGS.davi.parts.head.src + '?v=4)'; davi.capacete = false; if (davi.posing) davi.setPose(davi.posing, true); } it.el.classList.remove('glow'); SFX.play('clank'); if (n === 'couraca') { davi.mods.upperL = null; davi.mods.upperR = null; } worn.delete(n); armaPose(); const lado = davi.x < 480 ? 1 : -1; /* A26 (22/12/2026): a espada caía em cima do capacete; agora deita para fora, com a ponta longe dele */ it.x = clamp(davi.x + { capacete: -135, couraca: 190, espada: lado < 0 ? -225 : 300 }[n], 60, WW - 60); it.y -= 60; it.place(); await it.fallTo(clamp(davi.y + 12, 640, 708), 420); if (n === 'espada') { it.el.style.transformOrigin = '50% 100%'; it.el.style.transform = `rotate(${62 * lado}deg)`; } it.drag = false; count(`${3 - worn.size}/3`);
      if (worn.size === 0) free();
    };
  }
  davi.onTap = () => { if (phase === 'remove') { if (pieces.couraca.home && pieces.couraca.el.style.visibility === 'hidden') return pieces.couraca.onTap(); /* couraça desenhada (Item escondido): o toque cai no Davi */ if (pieces.espada.home && /spada/.test(davi.poseParado || '')) pieces.espada.onTap(); return; } SFX.play('pop'); davi.say(phase === 'heavy' ? 'Não consigo andar assim!' : 'Eu vou lutar com o gigante!'); if (phase === 'wear' || phase === 'walk') davi.tchau(1500); };
  async function heavy() {
    phase = 'heavy'; davi.walkSpeed = 0; davi.walk = null;
    davi.mods.rootRot = t => Math.sin(t * 2.6) * 5; // cambaleia inteiro (o desenho com mãos naturais continua)
    await wait(600); if (!alive(tk)) return;
    await narrate('Ih! A armadura ficou grande e pesada demais! O Davi nem conseguia andar.');
    if (!alive(tk)) return;
    phase = 'remove'; count('0/3'); Object.values(pieces).forEach(p => p.el.classList.add('glow'));
    await mission('Toque em cada peça para tirar a armadura do Davi.');
  }
  async function free() {
    phase = 'done'; davi.mods = {}; davi.walkSpeed = 230; Object.values(pieces).forEach(p => p.el.classList.remove('glow'));
    SFX.play('win'); davi.posePlay('comemora', 1600, cheerJump); davi.say('Ufa! Assim é melhor!');
    await wait(900); if (!alive(tk)) return;
    await mission('O Davi preferiu ir do jeito dele: com a funda e a confiança em Deus.');
    if (alive(tk)) showNext(() => goScene(2));
  }
  // o Davi atravessa o acampamento até a tenda do rei (o cenário vai aparecendo)
  await wait(400); if (!alive(tk)) return;
  arrowTo = 1010;
  const walkP = davi.walkTo(910, 672);
  await narrate('O gigante Golias desafiava o exército de Israel, e todos tinham medo. Mas o Davi foi até a tenda do rei Saul e disse: eu vou lutar com ele!');
  await walkP; if (!alive(tk)) return; arrowTo = null;
  // A26 (22/12/2026): a espada ficou mais à direita; a câmera enquadra o Davi, o Saul e as três peças em qualquer tela (de W 760 para cima)
  TICKERS.push(() => { if (!davi || !alive(tk)) return; camMode = phase === 'wear' && davi.x > 760 && davi.x < 1500 ? clamp(Math.min(davi.x - 110, 1230 - W / 2), 0, WW - W) : 'davi'; });
  phase = 'wear'; Object.values(pieces).forEach(p => { p.drag = true; if (!p.home) p.el.classList.add('glow'); }); count(worn.size + '/3');
  await mission('O rei quis emprestar a armadura dele. Arraste o capacete, a armadura e a espada até o Davi.', () => Object.values(pieces).find(p => !p.home));
}

/* ---------- 3. RIACHO (pedrinhas espalhadas pela margem) ---------- */
async function sceneRiacho(tk) {
  ground = { top: 615, bottom: 700 };
  makeDavi(220, 670, 270);
  // BOLSA TRANSVERSAL desenhada pelo Gemini (13/12/2026): parado (bolsaParado), andando de perfil (andarBolsa) e agachado pegando a pedra (pegar)
  // brincar_imgtool/bolsa_fit.js, walk.js ... andarBolsa (+ ruivo.js), pegar_fit.js
  const P = POSES.davi || {}; if (P.bolsaParado) davi.poseParado = 'bolsaParado'; if (P.andarBolsa) davi.andarPadrao = 'andarBolsa';
  const bagPt = () => { const s = davi.s, lado = davi.walkOn ? 8 : -64; return { x: davi.x + lado * s * (davi.flip < 0 ? -1 : 1), y: davi.y - 150 * s }; }; // boca da bolsa no quadril
  let got = 0, done = false;
  const spots = [[560, 660, 1], [820, 690, 2], [1080, 650, 3], [1330, 680, 4], [1560, 655, 5], [1820, 690, 2], [2080, 660, 4]];
  const stones = spots.map(([x, y, k]) => {
    const st = new Item(IMG + `obj_pedra${k}.webp`, { x, y, w: 38, h: Math.round(38 * SIZES['pedra' + k][1] / SIZES['pedra' + k][0]) }); // pedrinha de funda (50 era grande demais perto do Davi)
    st.el.classList.add('glow'); st.duro = true;
    st.onDrop = async (it, p) => {
      if (done) return;
      if (overPup(davi, p, 40)) collect(it); else { it.y = clamp(it.y, 620, 710); it.place(); }
    };
    st.onTap = it => { if (Math.abs(it.x - davi.x) < 140) return collect(it); vaiPerto(it, 30); };
    return st;
  });
  async function collect(it) {
    if (it.got || done || davi.pegando) return; it.got = true; davi.pegando = true; const ia = davi.walk && { x: davi.walk.x, y: davi.walk.y }; davi.held = false; davi.walkSprite(false);
    it.drag = false; it.el.classList.remove('glow');
    // UMA PEDRA SÓ, NO TAMANHO CERTO (14/12/2026): o desenho 'pegar' já tem a pedrinha na mão (24px, centro x+118 / fundo y-57 da âncora);
    // a pedra do chão encolhe até esse tamanho, chega na mão e some (fica só a desenhada); depois sai pequena da mão para a bolsa
    const peq = () => { it.el.style.transformOrigin = '50% 100%'; it.el.style.transition = 'scale .22s'; it.el.style.scale = String(Math.min(1, 24 * davi.s / it.w)); };
    if (P.pegar) { davi.walk = null; davi.flip = it.x < davi.x ? -1 : 1; davi.place(); davi.setPose('pegar'); peq(); await it.flyTo(davi.x + 118 * davi.s * davi.flip, davi.y - 57 * davi.s, 220, 8); it.el.style.visibility = 'hidden'; await wait(300); davi.setPose(null, true); davi.flip = 1; davi.place(); it.el.style.visibility = ''; } // agacha e pega a pedrinha do chão
    else peq();
    davi.pegando = false; if (ia && got < 4 && Math.abs(ia.x - davi.x) > 90) davi.walkTo(ia.x, ia.y); // estava indo para algum lugar: continua o caminho
    const bp = bagPt(); await it.flyTo(bp.x, bp.y, 300, 30); it.remove();
    got++; count(`${got}/5`); SFX.play('pop'); { const b = bagPt(); sparkle(b.x, b.y, 6); } davi.say(['Uma!', 'Duas!', 'Três!', 'Quatro!', 'Cinco!'][got - 1], 1100);
    if (got === 5) { done = true; ITEMS.forEach(i => i.el.classList.remove('glow')); arrowTo = null; finish(); }
  }
  // PASSOU PERTO, PEGOU (21/12/2026, pedido do usuário): andando ou no dedo da criança, o Davi para e agacha para pegar a pedrinha
  TICKERS.push(() => { if (!alive(tk) || !davi || done || davi.pegando || !(davi.walk || davi.held)) return; const st = stones.find(s => !s.got && !s.dragging && Math.abs(s.x - davi.x) < 80 && Math.abs(s.y - davi.y) < 90); if (st) collect(st); });
  arrowTo = () => { const s = stones.filter(s => !s.got).sort((a, b) => Math.abs(a.x - davi.x) - Math.abs(b.x - davi.x))[0]; return s ? s.x : null; };
  davi.onTap = () => { SFX.play('pop'); davi.say('Preciso de pedrinhas lisas!'); davi.tchau(1400); };
  async function finish() {
    await wait(400); if (!alive(tk)) return; SFX.play('win'); davi.posePlay(davi.poseParado || 'comemora', 1600, cheerJump); /* A21 (22/12/2026): comemora COM a bolsa (o desenho de braços pra cima não tem bolsa) */
    await mission('Cinco pedrinhas na bolsa! Agora o Davi está pronto.');
    if (alive(tk)) showNext(() => goScene(3));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('No caminho, o Davi parou num riacho.');
  if (!alive(tk)) return;
  if (done) return; count(got + '/5'); await mission('Ande pela margem do riacho e pegue 5 pedrinhas lisas: toque nelas perto do Davi ou arraste até ele.');
}

/* ---------- 4. VALE: DAVI E GOLIAS ---------- */
async function sceneVale(tk) {
  ground = { top: 610, bottom: 690 };
  walkMax = () => gol ? gol.x - 520 : WW - 60;
  const isr = [new Item(IMG + 'obj_soldadoisrael.webp', { x: 90, y: 600, ...sized('soldadoisrael', 240), drag: false }), new Item(IMG + 'obj_soldadoisrael.webp', { x: 200, y: 585, ...sized('soldadoisrael', 215), drag: false })];
  const fil = new Item(IMG + 'obj_soldado.webp', { x: 2000, y: 600, ...sized('soldado', 255), drag: false });
  fil.el.style.transform = 'scaleX(-1)';
  makeDavi(330, 670, 250);
  var gol = new Puppet('golias', { x: 1720, y: 655, h: 470 });
  gol.lockRoot = true;
  const sling = new Item(IMG + 'obj_funda.webp', { x: 0, y: 0, w: 10, h: 10, drag: false });
  const R = RIGS.davi, fr = R.parts.foreR;
  sling.attach(davi, 'foreR', R.hand.R[0] - fr.x, R.hand.R[1] - fr.y - 8, 34, 128, 0, '50% 0');
  // FUNDA SEGURA DE VERDADE (11/12/2026): parado = davi.fundaParado (mão fechada nas cordinhas); andando = davi.andarFunda; girar/arremessar já eram desenhos inteiros
  if (POSES.davi && POSES.davi.fundaParado && POSES.davi.andarFunda) { davi.poseParado = 'fundaParado'; davi.andarPadrao = 'andarFunda'; sling.el.style.display = 'none'; }
  let state = 'wait';
  const laugh = async () => { if (state !== 'wait' && state !== 'ready') return; SFX.play('stomp'); gol.say(['Hahaha! Um menino?!', 'Venha lutar comigo!', 'Hahaha!'][Math.floor(Math.random() * 3)], 2000); await gol.posePlay('zomba', 1800, (k, t) => ({ jump: k < .75 ? Math.abs(Math.sin(t * 9)) * 6 : 0 })); if (state === 'wait' || state === 'ready') { shake(); SFX.play('stomp'); } };
  gol.hitEl.addEventListener('pointerdown', e => { e.stopPropagation(); laugh(); });
  let nextTaunt = performance.now() + 9000;
  TICKERS.push(now => { if ((state === 'wait' || state === 'ready') && now > nextTaunt && gol.x - camX < W) { nextTaunt = now + 9000; laugh(); } });
  davi.onTap = () => { if (state !== 'ready') { davi.say('Deus está comigo!'); return; } throwStone(); };
  async function throwStone() {
    state = 'throw'; davi.walk = null; davi.walkSpeed = 0; $('#mission').classList.add('off'); arrowTo = null;
    camLook((davi.x + gol.x) / 2);
    SFX.play('swirl');
    // pose pronta do Gemini: Davi gira a funda sobre a cabeça (o boneco recortado ficava feio nesse giro)
    let hp;
    if (POSES.davi && POSES.davi.girar) {
      // giro de verdade: 12 quadros (posições de relógio), acelerando; solta a pedra às 3h (lado do Golias)
      const G = POSES.davi.girar, TOT = 1900, REL = 3; let fi = 0;
      davi.setPose('girar'); const t0 = performance.now();
      const sp = now => { const k = Math.min(1, (now - t0) / TOT); fi = Math.floor((k * .9 + k * k * 1.6) * 12 * 1.05); davi.poseFrame(fi); };
      TICKERS.push(sp); await davi.play((k, t) => ({ jump: Math.abs(Math.sin(t * 7)) * 3 }), TOT); TICKERS.splice(TICKERS.indexOf(sp), 1);
      // termina a volta até chegar nas 3h
      for (let f = fi + 1; f % G.frames !== REL; f++) { davi.poseFrame(f); await new Promise(r => setTimeout(r, 45)); }
      davi.poseFrame(REL);
      const r = davi.sprite.getBoundingClientRect(), p = G.pts[REL]; hp = toStage(r.left + r.width * p[0] / G.w, r.top + r.height * p[1] / G.h);
      if (POSES.davi.lancar) {
        // LANÇAMENTO (13/12/2026, ref. foto do usuário): braço vem de trás -> estica para a frente e solta -> segura a pose; a pedra sai da mão esticada
        const L = POSES.davi.lancar; davi.setPose('lancar'); davi.poseFrame(0); await new Promise(r => setTimeout(r, 120));
        davi.poseFrame(1); const r2 = davi.sprite.getBoundingClientRect(); hp = toStage(r2.left + r2.width * L.pts[1][0] / L.w, r2.top + r2.height * L.pts[1][1] / L.h);
        (async () => { await new Promise(r => setTimeout(r, 320)); if (davi.posing === 'lancar') davi.poseFrame(2); await new Promise(r => setTimeout(r, 900)); if (davi.posing === 'lancar') davi.setPose(null); })();
      } else
      (async () => { for (let f = REL + 1; f < REL + 6 && davi.posing === 'girar'; f++) { await new Promise(r => setTimeout(r, 70 + (f - REL) * 25)); davi.poseFrame(f); } if (davi.posing === 'girar') davi.setPose(null); })();
      sling.el.style.display = 'none';
    } else {
      const spin = davi.play((k, t) => { const up = Math.min(1, k * 4); return { upperR: lerp(-16, -165, up), foreR: lerp(-6, -20, up) + Math.sin(t * 16) * 18 * up, upperL: lerp(16, 40, up), foreL: 8, jump: Math.abs(Math.sin(t * 7)) * 3, head: -4 }; }, 1900);
      const t0 = performance.now(); const sp = now => { const k = (now - t0) / 1900; if (k > 1 || state !== 'throw') return; sling.el.style.transform = `rotate(${Math.max(0, k - .15) * 360 * 6}deg)`; };
      TICKERS.push(sp); await spin; TICKERS.splice(TICKERS.indexOf(sp), 1);
      hp = ptOf(davi.hand.R);
      davi.play(k => ({ upperR: lerp(-165, -40, Math.min(1, k * 3)), foreR: lerp(-20, 0, Math.min(1, k * 3)), torso: Math.sin(k * Math.PI) * 6 }), 700);
      sling.el.style.transform = 'rotate(200deg)';
    }
    const target = ptOf(gol.forehead);
    SFX.play('whoosh');
    const stone = new Item(IMG + 'obj_pedra2.webp', { x: hp.x, y: hp.y, w: 30, h: 22, drag: false }); stone.z = 4000; stone.place();
    await stone.flyTo(target.x, target.y + 11, 650, 110);
    stone.remove(); flash(); SFX.play('boom'); sparkle(target.x, target.y, 10);
    state = 'hit';
    // Golias balança e cai no chão (sem violência)
    gol.say('Ui!', 900);
    await gol.play((k, t) => ({ rootRot: Math.sin(k * Math.PI * 3) * 6, head: -10, upperL: 40, upperR: -40 }), 900);
    await gol.play(k => { const e = k * k; return { rootRot: lerp(0, -86, e), upperL: lerp(40, -6, k), upperR: lerp(-40, 6, k), head: lerp(-10, 8, k), legL: -6 * k, legR: 6 * k }; }, 1100);
    gol.rootRot = -86; gol.mods = { rootRot: -86, upperL: -6, upperR: 6, foreL: 0, foreR: 0, head: 8 };
    gol.setPose('caido'); shake(); SFX.play('boom'); dust(gol.x - 200, gol.y + 10, 9);
    const sr = gol.sprite.getBoundingClientRect(), hd = toStage(sr.left + sr.width * .17, sr.top + 20); const st = div('stars', fxl); st.innerHTML = '<span>⭐</span><span>⭐</span><span>⭐</span>'; st.style.left = hd.x + 'px'; st.style.top = (hd.y - 60) + 'px';
    gol.eyesShut = true; gol.nextBlink = Infinity;
    await wait(700); if (!alive(tk)) return;
    SFX.play('cheer'); isr.forEach(s => s.el.classList.add('cheer')); fil.el.style.transform = ''; /* A20 (22/12/2026): foge olhando para onde vai (sem o espelho) e com passos */
    if (FOLHAS_ANDAR.soldado) caminha(fil, WW + 200, fil.y, { tk, nome: 'soldado', v: 300, livre: true, fica: true }); else { fil.el.style.transition = 'left 1.6s ease-in'; fil.x = WW + 200; fil.place(); }
    davi.walkSpeed = 230; davi.posePlay(davi.poseParado || 'comemora', 2400, cheerJump); /* A21 (22/12/2026): com a funda e a bolsa */ davi.say('Obrigado, Deus!', 2400);
    await narrate('A pedra acertou bem na testa do gigante, e ele caiu no chão! Deus deu a vitória ao pequeno Davi.');
    if (!alive(tk)) return; await wait(600); if (!alive(tk)) return;
    theEnd();
  }
  // abertura: a câmera mostra o gigante lá longe e volta para o Davi
  await wait(300); if (!alive(tk)) return;
  camLook(gol.x - 150); await wait(900); if (!alive(tk)) return;
  laugh(); await wait(300);
  await narrate('Do outro lado do vale estava o gigante Golias, zombando de todos. Mas o Davi respondeu: eu vou contra você em nome do Senhor!');
  if (!alive(tk) || state !== 'wait') return;
  camFollow(); arrowTo = () => walkMax();
  await mission('Leve o Davi até perto do gigante: toque no chão lá na frente.');
  // quando chega perto, fica pronto para girar a funda
  await new Promise(res => TICKERS.push(function near() { if (!davi || davi.x >= walkMax() - 30) { TICKERS.splice(TICKERS.indexOf(near), 1); res(); } }));
  if (!alive(tk) || state !== 'wait') return;
  state = 'ready'; arrowTo = null; camLook((davi.x + gol.x) / 2); davi.say('Eu confio em Deus!', 1800);
  await mission('Toque no Davi para ele girar a funda!');
}

/* ---------- início ---------- */
(async () => {
  await Promise.all([
    loadRig('davi'), loadRig('golias'), loadRig('noe'), loadRig('jonas').catch(() => { }), loadRig('daniel').catch(() => { }), loadRig('moises').catch(() => { }), loadRig('jose').catch(() => { }),
    fetch(IMG + 'cenarios.json?v=' + Date.now()).then(r => r.ok ? r.json() : {}).then(j => { for (const k in j) BGIMG[k] = j[k].map(i => ({ ...i, src: IMG + i.src })); }).catch(() => { }),
    fetch(IMG + 'poses.json?v=38').then(r => r.json()).then(p => { POSES = p; for (const w in p) for (const k in p[w]) { const P = p[w][k]; if (!P || !P.src) continue; preImg(poseUrl(P)); if (POSE_CAPACETE.has(k)) preImg(poseUrl(P, P.src.replace('.webp', '_capacete.webp'))); if (P.frente) preImg(poseUrl(P, P.frente)); } }),
    // mede as imagens dos objetos (proporção certa)
    ...['cercado', 'ovelha', 'harpa', 'cajado', 'passaro', 'saul', 'soldadoisrael', 'soldado', 'capacete', 'couraca', 'espada', 'bolsa', 'funda', 'pedra1', 'pedra2', 'pedra3', 'pedra4', 'pedra5', ...(window.ARCA_OBJS || [])].map(n => new Promise(res => { const im = new Image(); im.onload = () => { SIZES[n] = [im.naturalWidth, im.naturalHeight]; res(); }; im.onerror = () => { SIZES[n] = [1, 1]; res(); }; im.src = IMG + 'obj_' + n + '.webp'; })),
  ]);
  requestAnimationFrame(loop);
  BG.build('pasto', 2400, W, BGL, BGIMG.pasto); world.style.width = '2400px';
  // MAPA DO MUNDINHO (World Bible): cada lugar é uma história; por enquanto só Davi e Golias está pronta
  const MAPA = { img: 'mapa.webp?v=2', w: 1376, h: 768, lugares: [
    { nome: 'Davi e Golias', x: .5, y: .46, ok: 'davi', w: 24 },
    { nome: 'A Arca de Noé', x: .28, y: .23, ok: 'noe', w: 20 },
    { nome: 'O Nascimento de Jesus', x: .76, y: .27, ok: 'jesus', w: 20 },
    { nome: 'Jonas e o Grande Peixe', x: .18, y: .77, ok: 'jonas', w: 20 },
    { nome: 'Daniel e os Leões', x: .52, y: .76, ok: 'daniel', w: 20 },
    { nome: 'Moisés e o Mar Vermelho', x: .79, y: .68, ok: 'moises', w: 20 } ] };
  const mapa = $('#mapa'), mapimg = $('#mapimg');
  mapimg.style.backgroundImage = 'url(' + IMG + MAPA.img + ')';
  for (const L of MAPA.lugares) { const b = document.createElement('button'); L.ok = STORIES[L.ok] ? L.ok : null; b.className = 'lugar' + (L.ok ? ' ok' : ''); b.style.left = L.x * 100 + '%'; b.style.top = L.y * 100 + '%'; if (L.w) b.style.width = L.w + '%';
    b.innerHTML = '<span>' + (L.ok ? '▶ ' : '🔒 ') + L.nome + '</span>';
    b.onclick = e => { e.stopPropagation(); SFX.unlock();
      if (L.ok && STORIES[L.ok]) { SFX.play('pop'); mapa.hidden = true; startStory(L.ok); return; }
      SFX.play('pop'); b.classList.remove('nao'); void b.offsetWidth; b.classList.add('nao'); VOICE.say(L.nome + ': essa história vem em breve!'); };
    mapimg.appendChild(b); }
  const fitMapa = () => { const a = innerWidth / MAPA.w, c = innerHeight / MAPA.h, s = Math.min(a, c); /* mapa inteiro; as sobras mostram o próprio mapa desfocado (#mapa::before) */ Object.assign(mapimg.style, { width: MAPA.w * s + 'px', height: MAPA.h * s + 'px' }); };
  addEventListener('resize', fitMapa); fitMapa();
  const abreMapa = () => { clearScene(); speaking = ''; /* 21/12/2026: sair pelo cartão final deixava a cena viva por trás do mapa (tamborim e dança sem fim) */ $('#end').hidden = true; mapa.hidden = false; fitMapa(); VOICE.say('Escolha uma história para brincar!'); };
  $('#tomap').onclick = abreMapa;
  // AJUSTES (16/12/2026, usuário: 'botão de configuração na visão do mapa... principalmente a opção de mudar de idioma'):
  // um pergaminho 📜 no canto do mapa abre o painel (idioma, voz ligada/mudo, tela cheia)
  const aj = $('#ajustes'), marcaAj = () => { $('#ajsom').classList.toggle('on', !VOICE.mudo); $('#ajmudo').classList.toggle('on', VOICE.mudo); $('#ajtela').classList.toggle('on', !!document.fullscreenElement); };
  $('#ajustesbt').onclick = e => { e.stopPropagation(); SFX.unlock(); SFX.play('pop'); aj.hidden = false; marcaAj(); try { OFFLINE.estado(); } catch { } };
  $('#ajfecha').onclick = e => { e.stopPropagation(); SFX.play('pop'); aj.hidden = true; };
  aj.onclick = e => { if (e.target === aj) aj.hidden = true; };
  for (const [id, m] of [['#ajsom', false], ['#ajmudo', true]]) $(id).onclick = e => { e.stopPropagation(); VOICE.setMudo(m); mudoUI(); SFX.play('pop'); marcaAj(); };
  $('#ajtela').onclick = e => { e.stopPropagation(); SFX.play('pop'); try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => { }); } catch { } setTimeout(marcaAj, 300); };
  $('#sair').onclick = e => { e.stopPropagation(); SFX.play('pop'); clearScene(); $('#mtext').textContent = ''; speaking = ''; abreMapa(); }; // sai da história no meio e volta ao mapa
  $('#go').onclick = () => { SFX.unlock(); $('#start').hidden = true; try { document.documentElement.requestFullscreen?.().catch(() => { }); screen.orientation?.lock?.('landscape').catch(() => { }); } catch { } abreMapa(); };
  $('#again').onclick = () => { $('#end').hidden = true; startStory(story); };
  const qs = new URLSearchParams(location.search), q = qs.get('cena'), qh = qs.get('historia'); if (q || qh) { $('#start').hidden = true; startStory(STORIES[qh] ? qh : 'davi', +(q || 0)); }
})();
