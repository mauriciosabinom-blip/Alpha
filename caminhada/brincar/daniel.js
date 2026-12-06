/* =========================================================
   WORLD BIBLE — DANIEL E OS LEÕES (5 cenas)
   Carregado depois do jonas.js e ANTES do brincar.js (só registra a história e as
   imagens; as cenas usam o que o brincar.js define). O jogador é a variável davi
   (aqui, o Daniel, feito por makeDaniel).
   ========================================================= */
'use strict';
window.ARCA_OBJS = (window.ARCA_OBJS || []).concat(['rei', 'oficial1', 'oficial2', 'guarda', 'leao1', 'leao2', 'leao1manso', 'leao2manso', 'anjo', 'pergaminho', 'pedrona']);

window.EXTRA_STORIES = Object.assign(window.EXTRA_STORIES || {}, {
  daniel: {
    titulo: 'Daniel e os Leões', scenes: [
      { bg: 'palacio', ww: 2400, name: 'O palácio', run: scenePalacio },
      { bg: 'quarto', ww: 1600, name: 'A janela', run: sceneJanela },
      { bg: 'cova', ww: 1300, name: 'A cova dos leões', run: sceneCova },
      { bg: 'covafora', ww: 1800, name: 'De manhã', run: sceneManha },
      { bg: 'palacio', ww: 2400, name: 'O Deus vivo', run: sceneDecreto },
    ], fim: { h1: 'Deus cuida de quem confia nele.', verso: '"O meu Deus enviou o seu anjo e fechou a boca dos leões."', ref: 'Daniel 6:22', perguntas: ['O que o Daniel fazia três vezes por dia?', 'Quem fechou a boca dos leões?'] },
  },
});

/* ---------- sons ---------- */
function sfxDaniel() {
  if (typeof sfxArca === 'function') sfxArca();
  if (SFX.fx.rugido) return; const { tone, noise } = SFX;
  Object.assign(SFX.fx, {
    rugido: () => { noise(0, .9, .32, 260, .8); tone(95, 0, .9, 'sawtooth', .1, 55); },
    ronrom: () => { for (let i = 0; i < 6; i++) tone(58, i * .13, .1, 'sawtooth', .05, 50); },
    anjo: () => { tone(880, 0, .7, 'sine', .1); tone(1320, .15, .7, 'sine', .08); tone(1760, .3, .9, 'sine', .07); },
    pedra: () => { noise(0, .6, .3, 180, .6); tone(70, 0, .5, 'sine', .15, 50); },
  });
}

/* ---------- ajudantes ---------- */
const svgUrl = s => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${s}</svg>`);
function gente(img, h, x, y, opts = {}) { return new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h), drag: false, ...opts }); }
function makeDaniel(x, y, h = 290) { davi = new Puppet('daniel', { x, y, h }); davi.walkSpeed = 220; return davi; }
const fala = (it, t) => { bubbleAt(it, t); VOICE.line(t); };
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const danielDiz = () => { SFX.play('pop'); davi.say(sorteia(['Eu sou o Daniel!', 'Eu amo a Deus!', 'Eu oro todos os dias!'])); };
const reiDiz = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Eu sou o rei Dario!', 'Daniel é meu melhor ajudante!', 'Que bom trabalho!'])); };
// oração com as poses prontas do Gemini (img/daniel_pose_orar.webp): 0 em pé de mãos juntas, 1 um joelho no chão, 2 ajoelhado
async function oracao(ms, tk) {
  davi.walk = null; davi.walkKey = null; davi.walkSprite(false); davi.setPose('orar');
  for (const q of [0, 1, 2]) { davi.poseFrame(q); await wait(230); if (!alive(tk)) return; }
  await wait(ms); if (!alive(tk)) return;
  for (const q of [1, 0]) { davi.poseFrame(q); await wait(200); if (!alive(tk)) return; }
  davi.setPose(null);
}
// janela (fechada / aberta para Jerusalém)
const JAN_F = svgUrl(`viewBox="0 0 260 300"><rect x="8" y="8" width="244" height="284" rx="14" fill="#8a5a32" stroke="#3b2616" stroke-width="8"/><rect x="26" y="26" width="100" height="248" fill="#c8955c" stroke="#3b2616" stroke-width="6"/><rect x="134" y="26" width="100" height="248" fill="#c8955c" stroke="#3b2616" stroke-width="6"/><path stroke="#8a5a32" stroke-width="5" d="M40,70h72M40,120h72M40,170h72M40,220h72M148,70h72M148,120h72M148,170h72M148,220h72"/><circle cx="116" cy="150" r="7" fill="#ffd35c" stroke="#3b2616" stroke-width="3"/><circle cx="144" cy="150" r="7" fill="#ffd35c" stroke="#3b2616" stroke-width="3"/>`);
const JAN_A = svgUrl(`viewBox="0 0 260 300"><rect x="8" y="8" width="244" height="284" rx="14" fill="#8a5a32" stroke="#3b2616" stroke-width="8"/><rect x="26" y="26" width="208" height="248" fill="#a6dcf4"/><path fill="#e9d29a" stroke="#3b2616" stroke-width="4" d="M26,274 L26,200 Q90,180 130,196 T234,190 L234,274Z"/><g fill="#f2e3c0" stroke="#3b2616" stroke-width="4"><rect x="70" y="160" width="40" height="40"/><rect x="112" y="140" width="50" height="60"/><rect x="164" y="166" width="34" height="34"/><path d="M112,140 L137,118 L162,140Z" fill="#ffd35c"/></g><g fill="#fff6c8" opacity=".55"><path d="M130,26 L60,274 L90,274Z"/><path d="M130,26 L170,274 L200,274Z"/></g><rect x="-2" y="18" width="30" height="264" fill="#c8955c" stroke="#3b2616" stroke-width="6"/><rect x="232" y="18" width="30" height="264" fill="#c8955c" stroke="#3b2616" stroke-width="6"/>`);
const BORDA = svgUrl(`viewBox="0 0 360 200"><path fill="#d9c28c" d="M0,40 Q180,70 360,40 L360,200 L0,200Z"/><path fill="#7d6a58" stroke="#3b2616" stroke-width="6" d="M6,30 Q180,64 354,30 L346,58 Q180,92 14,58Z"/><path fill="#9c8a76" d="M26,40 Q180,70 334,40 L332,48 Q180,78 28,48Z"/>`); // borda da frente da cova + chão por baixo (esconde o corpo do Daniel subindo)
const CORDA = svgUrl(`viewBox="0 0 30 300"><path fill="none" stroke="#3b2616" stroke-width="14" d="M15,0 L15,300"/><path fill="none" stroke="#d8b06a" stroke-width="8" stroke-dasharray="10 6" d="M15,0 L15,300"/>`);
function tinta(cor) { const e = div('', fxl); Object.assign(e.style, { position: 'absolute', left: 0, top: 0, width: WW + 'px', height: '716px', background: cor, opacity: 0, transition: 'opacity 1.6s, background 1.6s', pointerEvents: 'none', zIndex: 4800 }); CLEANUP.push(() => e.remove()); return e; }

/* ---------- 1. O PALÁCIO (Daniel trabalha bem; leva os pergaminhos ao rei) ---------- */
async function scenePalacio(tk) {
  sfxDaniel(); ground = { top: 590, bottom: 690 };
  const REI = { x: 1950, y: 645 };
  const rei = gente('rei', 280, REI.x, REI.y); rei.onTap = reiDiz;
  const of1 = gente('oficial1', 245, 2190, 625), of2 = gente('oficial2', 240, 2290, 668);
  for (const o of [of1, of2]) o.onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Hmpf!', 'Esse Daniel...', 'Grrr!'])); };
  makeDaniel(300, 650); walkMax = () => REI.x - 130; davi.onTap = danielDiz;
  let entregues = 0, levando = 0, fase = 'intro', entregando = false;
  // o Daniel PEGA os pergaminhos (passando por eles, tocando neles ou arrastando até ele) e anda com todos no braço
  // (folha "andarPergaminhos" do Gemini); com os 3, leva até o rei de uma vez.
  const pergs = [[1250, 625], [1430, 600], [1610, 640]].map(([x, y]) => {
    const p = new Item(IMG + 'obj_pergaminho.webp', { x, y, ...sized('pergaminho', 64) }); p.el.classList.add('glow');
    p.onTap = it => { if (fase !== 'levar') { SFX.play('pop'); hop(it); return; } davi.walkTo(it.x - 40, clamp(it.y + 20, ground.top, 680)); };
    p.onDrop = (it, pt) => { if (fase === 'levar' && overPup(davi, pt, 60)) pega(it); else { it.y = clamp(it.y, 595, 645); it.place(); } };
    return p;
  });
  function pega(it) {
    if (it.got) return; it.got = true; it.drag = false; it.el.classList.remove('glow'); it.remove();
    levando++; count(`${levando}/3`); SFX.play('c' + (levando + 1)); davi.walkKey = 'andarPergaminhos';
    davi.say(['Eu levo!', 'Mais um pergaminho!', 'Peguei todos!'][levando - 1], 1100);
    if (levando === 3) mission('Agora leve todos os pergaminhos até o rei!');
  }
  TICKERS.push(() => {
    if (!davi || fase !== 'levar') return;
    for (const p of pergs) if (!p.got && !p.dragging && Math.abs(p.x - davi.x) < 90 && Math.abs(p.y - davi.y) < 90) pega(p);
    if (levando === 3 && !entregando && davi.x >= walkMax() - 40) entrega();
  });
  async function entrega() {
    entregando = true; davi.walk = null; await wait(250); if (!alive(tk)) return;
    davi.walkKey = null; davi.walkSprite(false); davi.say('Aqui estão, meu rei!', 1300);
    for (let k = 0; k < 3; k++) {
      const it = new Item(IMG + 'obj_pergaminho.webp', { x: davi.x + 40, y: davi.y - 120, ...sized('pergaminho', 64), drag: false });
      await it.flyTo(rei.x - 70, rei.y - 150, 600, 90); it.remove(); if (!alive(tk)) return;
      entregues++; count(`${entregues}/3`); hop(rei); SFX.play('c' + (entregues + 1));
      fala(rei, ['Obrigado, Daniel!', 'Muito bem!', 'Excelente trabalho!'][entregues - 1]); await wait(700); if (!alive(tk)) return;
    }
    fim();
  }
  arrowTo = () => { const p = pergs.find(p => !p.got); return p ? p.x : (fase === 'levar' && !entregando ? REI.x - 160 : null); };
  async function fim() {
    fase = 'fim'; arrowTo = null; count(''); await wait(900); if (!alive(tk)) return;
    sparkle(rei.x, rei.y - 240, 8); fala(rei, 'Você vai cuidar do meu reino!');
    await narrate('O rei gostou tanto do Daniel que quis colocar ele como chefe de todo o reino. Mas os outros chefes ficaram com inveja!');
    if (!alive(tk)) return; hop(of1); hop(of2); fala(of1, 'Esse Daniel...');
    await narrate('Eles inventaram um plano: convenceram o rei a fazer uma lei. Durante trinta dias, ninguém podia orar a nenhum deus, só ao rei! Quem desobedecesse ia para a cova dos leões.');
    if (!alive(tk)) return;
    await mission('Daniel ficou sabendo da lei. O que será que ele vai fazer?');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  davi.play(waveR, 1600);
  await narrate('Daniel era um jovem que amava a Deus. Ele morava na Babilônia e trabalhava no palácio do rei Dario. Daniel fazia tudo com capricho e honestidade.');
  if (!alive(tk) || fase !== 'intro') return; fase = 'levar'; count('0/3');
  await mission('Passe com o Daniel pelos pergaminhos para ele pegar todos, e depois leve tudo até o rei!');
}

/* ---------- 2. A JANELA (Daniel continua orando três vezes por dia) ---------- */
async function sceneJanela(tk) {
  sfxDaniel(); ground = { top: 600, bottom: 680 };
  const JX = 1000, janela = new Item(JAN_F, { x: JX, y: 470, w: 230, h: 265, drag: false, z: -300 });
  makeDaniel(380, 650); walkMax = () => WW - 260; davi.onTap = danielDiz;
  const tom = tinta('#ff9a3c'); let aberta = false, orou = 0, fase = 'intro', ocupado = false;
  janela.onTap = async () => {
    if (aberta || fase === 'intro') { SFX.play('knock'); hop(janela); return; }
    aberta = true; janela.el.style.backgroundImage = `url("${JAN_A}")`; janela.el.classList.remove('glow'); SFX.play('c2'); sparkle(JX, 300, 6);
    arrowTo = () => JX; count('0/3');
    await mission('Lá longe fica Jerusalém. Leve o Daniel até a janela e toque nele para ele orar.');
  };
  const reza = ['Senhor, eu confio em ti!', 'Senhor, cuida de mim!', 'Ajuda-me a ser fiel!'];
  const hora = [['#ffd27a', .12], ['#ff8a3c', .22], ['#1d2a66', .5]];
  davi.onTap = async () => {
    if (!aberta || ocupado || orou >= 3) return danielDiz();
    if (Math.abs(davi.x - JX) > 230) { davi.say('Vou até a janela!', 1200); davi.walkTo(JX - 60, 650); return; }
    ocupado = true; davi.walk = null; orou++; count(`${orou}/3`); arrowTo = null;
    davi.say(reza[orou - 1], 2200); sparkle(JX, 280, 5); SFX.play('c' + (orou + 1));
    await oracao(1500, tk); if (!alive(tk)) return;
    tom.style.background = hora[orou - 1][0]; tom.style.opacity = hora[orou - 1][1];
    await narrate(['Daniel orou de manhã...', '... orou de tarde...', '... e orou de noite, como sempre fazia.'][orou - 1]);
    ocupado = false; if (orou === 3 && alive(tk)) espioes();
  };
  async function espioes() {
    count(''); await wait(500); if (!alive(tk)) return;
    const of1 = gente('oficial1', 230, WW + 150, 640), of2 = gente('oficial2', 225, WW + 260, 665);
    await Promise.all([of1.flyTo(JX + 330, 640, 900, 20), of2.flyTo(JX + 450, 665, 1000, 20)]); if (!alive(tk)) return;
    hop(of1); fala(of1, 'Peguei! Ele está orando!'); await wait(1300); hop(of2); fala(of2, 'Vamos contar ao rei!');
    await narrate('Os chefes invejosos espiaram e viram Daniel orando. Correram contar ao rei! O rei ficou muito triste, porque gostava do Daniel, mas a lei não podia ser mudada.');
    if (!alive(tk)) return;
    await mission('Os soldados levaram o Daniel para a cova dos leões. Mas Deus estava com ele!');
    if (alive(tk)) showNext(() => goScene(2));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Quando Daniel soube da lei, foi para casa. Mas ele não deixou de orar! Três vezes por dia, ele abria a janela virada para Jerusalém e orava a Deus.');
  if (!alive(tk)) return; fase = 'abrir'; janela.el.classList.add('glow'); arrowTo = () => aberta ? null : JX;
  await mission('Toque na janela para abrir.');
}

/* ---------- 3. A COVA DOS LEÕES (Daniel ora; o anjo fecha a boca dos leões) ---------- */
async function sceneCova(tk) {
  sfxDaniel(); ground = { top: 605, bottom: 680 };
  const CX = WW / 2; camMode = clamp(CX - W / 2, 0, WW - W);
  const POS = [[CX - 470, 640, 'leao1', -1], [CX - 250, 672, 'leao2', -1], [CX + 250, 668, 'leao1', 1], [CX + 470, 636, 'leao2', 1]];
  const leoes = POS.map(([x, y, img, dir]) => { const l = gente(img, 190, x, y); l.dir = dir; l.img = img; if (dir < 0) l.el.style.scale = '-1 1'; return l; });
  let mansos = 0, fase = 'intro', ruge = performance.now() + 1500;
  for (const l of leoes) l.onTap = it => { if (it.manso) { SFX.play('ronrom'); hop(it); sparkle(it.x, it.y - it.h, 4); if (davi) davi.say(sorteia(['Leãozinho bonzinho!', 'Que gatinho grande!']), 1300); } else { SFX.play('rugido'); shakeIt(it); } };
  function shakeIt(it) { it.el.animate([{ translate: '0 0' }, { translate: '-6px -4px' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 380 }); }
  TICKERS.push(now => { if (now < ruge || mansos >= 4) return; ruge = now + 2600 + Math.random() * 2600; const b = leoes.filter(l => !l.manso); if (!b.length) return; const l = sorteia(b); SFX.play('rugido'); shakeIt(l); });
  // Daniel desce pela corda até o chão da cova
  const corda = new Item(CORDA, { x: CX + 40, y: 120, w: 22, h: 300, drag: false, z: -400 }); corda.el.style.pointerEvents = 'none';
  makeDaniel(CX, 250); walkMax = () => WW - 200; davi.onTap = danielDiz;
  { const t0 = performance.now(); while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 1600); davi.y = lerp(250, 650, ease(k)); corda.y = lerp(120, 520, ease(k)); corda.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); } }
  if (!alive(tk)) return; SFX.play('drop'); dust(davi.x, davi.y, 4); corda.fallTo(-40, 600).then(() => corda.remove());
  davi.onTap = async () => {
    if (fase !== 'orar') return danielDiz();
    fase = 'anjo'; davi.walk = null; davi.say('Senhor, eu confio em ti!', 2200); SFX.play('c3');
    await oracao(1500, tk); if (!alive(tk)) return;
    davi.onTap = danielDiz; anjoVem();
  };
  async function anjoVem() {
    const luz = div('', fxl); Object.assign(luz.style, { position: 'absolute', left: (CX - 220) + 'px', top: 0, width: '440px', height: '716px', background: 'linear-gradient(#fff8d0cc, #fff8d000)', opacity: 0, transition: 'opacity 1.2s', pointerEvents: 'none', zIndex: 4700 }); CLEANUP.push(() => luz.remove());
    requestAnimationFrame(() => luz.style.opacity = 1); SFX.play('anjo');
    const anjo = gente('anjo', 250, CX + 120, -40, { drag: true, z: 900 }); anjo.el.classList.add('glow');
    await anjo.flyTo(CX + 150, 520, 1400, -40); if (!alive(tk)) return; sparkle(anjo.x, anjo.y - 120, 10);
    TICKERS.push(now => { if (!anjo.dragging) anjo.el.style.translate = `0 ${(Math.sin(now / 500) * 8).toFixed(1)}px`; });
    anjo.onTap = it => { SFX.play('anjo'); sparkle(it.x, it.y - 120, 6); };
    anjo.onDrop = (it, pt) => {
      let alvo = null, d = 260; for (const l of leoes) { if (l.manso) continue; const dd = Math.hypot(l.x - pt.x, (l.y - l.h / 2) - pt.y); if (dd < d) { d = dd; alvo = l; } }
      if (!alvo) { it.y = clamp(it.y, 420, 600); it.place(); return; }
      amansa(alvo); it.y = clamp(it.y, 420, 600); it.place();
    };
    await narrate('Deus ouviu a oração do Daniel e mandou um anjo!'); if (!alive(tk)) return;
    count('0/4'); await mission('Arraste o anjo até cada leão para fechar a boca dele.');
  }
  function amansa(l) {
    const i = leoes.indexOf(l), novo = gente(l.img + 'manso', 140, l.x, l.y); novo.manso = true; novo.onTap = l.onTap; novo.dir = l.dir;
    if (l.dir < 0) novo.el.style.scale = '-1 1'; l.remove(); leoes[i] = novo;
    SFX.play('ronrom'); sparkle(novo.x, novo.y - 100, 8); hop(novo); mansos++; count(`${mansos}/4`);
    if (davi) davi.say(['Graças a Deus!', 'Leãozinho bonzinho!', 'Que gatinho grande!', 'Deus está aqui!'][mansos - 1], 1300);
    if (mansos === 4) fim();
  }
  async function fim() {
    count(''); await wait(800); if (!alive(tk)) return;
    await narrate('Os leões ficaram mansinhos como gatinhos! Daniel passou a noite inteira com eles, em paz, e nada de mal aconteceu.');
    if (!alive(tk)) return;
    await mission('Toque nos leões para fazer carinho!');
    if (alive(tk)) showNext(() => goScene(3));
  }
  await narrate('Os soldados colocaram o Daniel na cova cheia de leões e taparam a entrada com uma pedra enorme. Os leões rugiam! Mas Daniel não teve medo: ele confiou em Deus.');
  if (!alive(tk)) return; fase = 'orar';
  await mission('Toque no Daniel para ele orar.');
}

/* ---------- 4. DE MANHÃ (o rei tira a pedra; Daniel sai da cova sem nenhum arranhão) ---------- */
async function sceneManha(tk) {
  sfxDaniel(); davi = null; ground = { top: 610, bottom: 690 }; const HX = 1150, HY = 600;
  camMode = clamp(HX - W * .55, 0, WW - W);
  const borda = new Item(BORDA, { x: HX, y: HY + 170, w: 340, h: 200, drag: false, z: 120 }); borda.el.style.pointerEvents = 'none';
  const pedra = gente('pedrona', 230, HX, HY + 12, { drag: false, z: 200 });
  const rei = gente('rei', 270, 300, 650); rei.onTap = reiDiz;
  let fase = 'intro', puxou = 0, corda = null;
  pedra.onTap = it => { SFX.play('pedra'); shakeP(it); };
  const shakeP = it => it.el.animate([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], { duration: 300 });
  pedra.onDrop = async (it, pt) => {
    if (fase !== 'pedra') return;
    if (Math.abs(it.x - HX) < 170) { it.x = HX; it.y = HY + 10; it.place(); SFX.play('pedra'); return; }
    it.drag = false; it.el.classList.remove('glow'); it.y = clamp(it.y, 620, 690); it.z = 0; it.place(); SFX.play('pedra'); dust(it.x, it.y, 5); shake();
    fase = 'puxar'; arrowTo = null; hop(rei); fala(rei, 'Daniel! Você está aí?');
    await wait(1400); if (!alive(tk)) return; bubbleAt({ x: HX, y: HY - 10, h: 0 }, 'Estou aqui, rei!'); VOICE.line('Estou aqui, rei!');
    corda = new Item(CORDA, { x: HX + 30, y: HY + 40, w: 26, h: 300, drag: false, z: 300 }); corda.el.classList.add('glow');
    corda.onTap = puxa; count('0/3');
    await mission('Toque na corda para puxar o Daniel para fora da cova!');
  };
  let dan = null;
  async function puxa() {
    if (fase !== 'puxar' || puxou >= 3) return; puxou++; count(`${puxou}/3`); SFX.play('c' + (puxou + 1)); hop(rei);
    if (!dan) dan = new Puppet('daniel', { x: HX, y: HY + 330, h: 270, z: -500 });
    const y0 = dan.y, y1 = HY + 330 - puxou * 110, t0 = performance.now();
    while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 500); dan.y = lerp(y0, y1, ease(k)); corda.y = HY + 40 - puxou * 30 * k; corda.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); }
    if (puxou === 3 && alive(tk)) saiu();
  }
  async function saiu() {
    count(''); corda.remove(); const t0 = performance.now(), x0 = dan.x;
    while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 700); dan.x = x0 - k * 230; dan.y = lerp(HY, HY + 5, k) - Math.sin(k * Math.PI) * 120; if (k >= 1) break; await new Promise(requestAnimationFrame); }
    if (!alive(tk)) return; dan.zAdd = 0; davi = dan; walkMax = () => WW - 200; davi.onTap = danielDiz; SFX.play('drop'); dust(davi.x, davi.y, 4);
    sparkle(davi.x, davi.y - 250, 10); SFX.play('win'); hop(rei); fala(rei, 'Daniel! Seu Deus salvou você!');
    await wait(1500); if (!alive(tk)) return; davi.say('Deus mandou um anjo e fechou a boca dos leões!', 2400);
    await narrate('Daniel saiu da cova sem nenhum arranhão, porque confiou em Deus! O rei ficou muito, muito feliz.');
    if (!alive(tk)) return;
    await mission('Deus protegeu o Daniel a noite inteira!');
    if (alive(tk)) showNext(() => goScene(4));
  }
  await wait(400); if (!alive(tk)) return;
  await rei.flyTo(HX - 330, 650, 1500, 30); if (!alive(tk)) return;
  fala(rei, 'Daniel! O seu Deus salvou você?');
  await narrate('Bem cedinho, o rei Dario correu até a cova dos leões. Ele não tinha dormido nada de tanta preocupação!');
  if (!alive(tk)) return; fase = 'pedra'; pedra.drag = true; pedra.el.classList.add('glow');
  await mission('Arraste a pedra para longe da entrada da cova!');
}

/* ---------- 5. O DEUS VIVO (Daniel conta a todos o que Deus fez) ---------- */
async function sceneDecreto(tk) {
  sfxDaniel(); ground = { top: 590, bottom: 690 };
  makeDaniel(260, 650); davi.onTap = danielDiz; walkMax = () => 1960; // não encosta no rei (x 2150)
  const rei = gente('rei', 280, 2150, 640); rei.onTap = reiDiz;
  const POS = [[650, 640], [1020, 615], [1400, 662], [1780, 628]], POVO = [['povo1', 268], ['povo2', 255], ['povo3', 200], ['povo4', 262]]; // mesmo tamanho do povo do Moisés: adultos ~ Daniel (290), povo3 é o menino
  let ouviram = 0;
  const povo = POVO.map(([img, h], i) => { const p = gente(img, h, POS[i][0], POS[i][1]); p.ouviu = false; return p; });
  async function conta(p) {
    if (p.ouviu) return; p.ouviu = true; davi.walk = null; davi.flip = p.x > davi.x ? 1 : -1;
    davi.say(['Deus fechou a boca dos leões!', 'Deus mandou um anjo!', 'Deus cuida de nós!', 'Confie em Deus!'][ouviram % 4], 1600);
    await wait(1200); if (!alive(tk)) return;
    hop(p); SFX.play('c' + (2 + ouviram)); sparkle(p.x, p.y - p.h * .8, 6);
    fala(p, ['Que Deus maravilhoso!', 'O Deus de Daniel é o Deus vivo!', 'Eu também vou confiar!', 'Deus é bom!'][ouviram % 4]);
    ouviram++; count(`${ouviram}/4`);
    if (ouviram === 4 && alive(tk)) fim();
  }
  for (const p of povo) p.onTap = it => { if (Math.abs(it.x - davi.x) < 260) conta(it); else { SFX.play('pop'); hop(it); } };
  TICKERS.push(() => { if (!davi || davi.held) return; for (const p of povo) if (!p.ouviu && Math.abs(p.x - davi.x) < 130) conta(p); });
  arrowTo = () => { const p = povo.find(p => !p.ouviu); return p ? p.x : null; };
  async function fim() {
    arrowTo = null; await wait(1200); if (!alive(tk)) return;
    hop(rei); fala(rei, 'Todos devem respeitar o Deus de Daniel!');
    SFX.play('win'); davi.play((k, t) => ({ upperL: 130 + Math.sin(t * 10) * 12, upperR: -130 - Math.sin(t * 10) * 12, foreL: 25, foreR: -25, jump: Math.abs(Math.sin(k * Math.PI * 4)) * 30 }), 1800);
    for (const p of povo) { hop(p); sparkle(p.x, p.y - p.h, 5); }
    await narrate('Então o rei Dario escreveu para todo o reino: respeitem o Deus de Daniel, porque ele é o Deus vivo, que salva e faz maravilhas!');
    if (!alive(tk)) return;
    await mission('Deus cuida de quem confia nele.');
    if (alive(tk)) showNext(() => theEnd());
  }
  await wait(400); if (!alive(tk)) return;
  davi.play(waveR, 1600);
  await narrate('A notícia correu pela cidade inteira: os leões não fizeram nada com o Daniel!');
  if (!alive(tk)) return; count('0/4');
  await mission('Leve o Daniel até as pessoas para ele contar o que Deus fez.');
}
