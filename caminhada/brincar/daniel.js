/* =========================================================
   WORLD BIBLE — DANIEL E OS LEÕES (5 cenas)
   Carregado depois do jonas.js e ANTES do brincar.js (só registra a história e as
   imagens; as cenas usam o que o brincar.js define). O jogador é a variável davi
   (aqui, o Daniel, feito por makeDaniel).
   ========================================================= */
'use strict';
window.ARCA_OBJS = (window.ARCA_OBJS || []).concat(['rei', 'oficial1', 'oficial2', 'guarda', 'leao1', 'leao2', 'leao1manso', 'leao2manso', 'anjo', 'pergaminho', 'pedrona', 'tampa']);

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
    rugido: () => { noise(0, .9, .1, 260, .8); tone(95, 0, .9, 'sawtooth', .035, 55); },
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
// em duas partes (22/12/2026): a cena pode deixar o herói AJOELHADO enquanto outra coisa acontece (os oficiais chegando); oracao() continua igual
async function ajoelha(tk) {
  davi.walk = null; davi.walkKey = null; davi.walkSprite(false); davi.setPose('orar');
  for (const q of [0, 1, 2]) { davi.poseFrame(q); await wait(230); if (!alive(tk)) return; }
}
async function levanta(tk) {
  for (const q of [1, 0]) { davi.poseFrame(q); await wait(200); if (!alive(tk)) return; }
  davi.setPose(null);
}
async function oracao(ms, tk) {
  await ajoelha(tk); if (!alive(tk)) return;
  await wait(ms); if (!alive(tk)) return;
  await levanta(tk);
}
// janela (fechada / aberta para Jerusalém)
const JAN_F = 'img/obj_janela_fechada.webp?v=1'; // janela fechada do Gemini (13/12/2026), mesma moldura da aberta
const JAN_A = 'img/obj_janela_aberta.webp?v=1'; // vista de Jerusalém do Gemini (brincar_imgtool/janela_jerusalem.js), no lugar das caixinhas em SVG (10/12/2026)
const BORDA = svgUrl(`viewBox="0 0 360 200"><path fill="#d9c28c" d="M0,40 Q180,70 360,40 L360,200 L0,200Z"/><path fill="#7d6a58" stroke="#3b2616" stroke-width="6" d="M6,30 Q180,64 354,30 L346,58 Q180,92 14,58Z"/><path fill="#9c8a76" d="M26,40 Q180,70 334,40 L332,48 Q180,78 28,48Z"/>`); // borda da frente da cova + chão por baixo (esconde o corpo do Daniel subindo)
const CORDA = svgUrl(`viewBox="0 0 30 300"><path fill="none" stroke="#3b2616" stroke-width="14" d="M15,0 L15,300"/><path fill="none" stroke="#d8b06a" stroke-width="8" stroke-dasharray="10 6" d="M15,0 L15,300"/>`);
// CORDA do Gemini (13/12/2026): img/obj_corda.webp (emendável) + daniel.corda (2 quadros: mãos alternando, a corda passa na mão)
function cordaItem(pup, x, yBase) { const C = POSES.daniel.corda, s = pup.s; const c = new Item(IMG + 'obj_corda.webp?v=' + C.v, { x, y: yBase, w: C.cordaW * s, h: C.cordaH * s, drag: false, z: -400 }); c.el.style.pointerEvents = 'none'; return c; }
const pesCorda = pup => Math.round(76 * pup.s); // do pé até o fim do quadro (a ponta da corda abaixo do pé)
// desce (ou sobe, se yIni > yFim) pela corda, trocando as mãos; termina em pé no chão (yFim)
async function desceCorda(pup, x, yIni, yFim, ms, tk) {
  const C = POSES.daniel && POSES.daniel.corda; if (!C) { pup.y = yFim; pup.place(); return; }
  pup.walk = null; pup.flip = 1; pup.x = x; pup.setPose('corda', true); const off = pesCorda(pup);
  const corda = cordaItem(pup, x, yFim + 40), t0 = performance.now(); let q = -1;
  while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / ms); pup.y = lerp(yIni, yFim + off, ease(k)); pup.place(); const nq = Math.floor(k * ms / 260) % 2; if (nq !== q) { q = nq; pup.poseFrame(q); } if (k >= 1) break; await new Promise(requestAnimationFrame); }
  if (!alive(tk)) return; pup.setPose(null); pup.y = yFim; pup.place(); SFX.play('drop'); dust(pup.x, pup.y, 4);
  // os soldados puxam a corda de volta lá para cima
  corda.flyTo(x, -60, 1300, 0).then(() => corda.remove());
}
function tinta(cor) { const e = div('', fxl); Object.assign(e.style, { position: 'absolute', left: 0, top: 0, width: WW + 'px', height: '716px', background: cor, opacity: 0, transition: 'opacity 1.6s, background 1.6s', pointerEvents: 'none', zIndex: 4800 }); CLEANUP.push(() => e.remove()); return e; }

/* ---------- 1. O PALÁCIO (Daniel trabalha bem; leva os pergaminhos ao rei) ---------- */
async function scenePalacio(tk) {
  sfxDaniel(); ground = { top: 590, bottom: 690 };
  const REI = { x: 1950, y: 645 };
  const rei = gente('rei', 340, REI.x, REI.y); rei.onTap = reiDiz;
  const of1 = gente('oficial1', 325, 2190, 625), of2 = gente('oficial2', 320, 2290, 668);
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
    levando++; count(`${levando}/3`); SFX.play('c' + (levando + 1));
    // a folha mostra quantos ele leva de verdade: 1, 2 ou 3 pergaminhos no braço
    const fk = ['andarPergaminhos1', 'andarPergaminhos2', 'andarPergaminhos3'][levando - 1]; davi.walkKey = POSES.daniel && POSES.daniel[fk] ? fk : 'andarPergaminhos';
    const t = ['Eu levo!', 'Mais um pergaminho!', 'Peguei todos!'][levando - 1]; davi.say(t, 1300);
    if (levando === 3) VOICE.lineWait(t).then(() => { if (alive(tk) && !entregando) mission('Agora leve todos os pergaminhos até o rei!'); });
  }
  TICKERS.push(() => {
    if (!davi || fase !== 'levar') return;
    for (const p of pergs) if (!p.got && !p.dragging && Math.abs(p.x - davi.x) < 90 && Math.abs(p.y - davi.y) < 90) pega(p);
    if (levando === 3 && !entregando && davi.x >= walkMax() - 40) entrega();
  });
  async function entrega() {
    entregando = true; davi.walk = null; await wait(250); if (!alive(tk)) return;
    davi.walkKey = null; davi.walkSprite(false); $('#mission').classList.add('off');
    // diálogo em ordem: o Daniel fala, entrega um pergaminho, o rei responde e só então vem o próximo
    // ENTREGA (13/12/2026): desenho parado com os 3 no braço; estende um de cada vez e ele sai da mão (folha davi... daniel.entrega)
    const E = POSES.daniel && POSES.daniel.entrega; if (E) { davi.flip = 1; davi.setPose('entrega'); davi.poseFrame(0); }
    const maoPt = k => { const r = davi.sprite.getBoundingClientRect(), p = E.pts[k]; return toStage(r.left + r.width * p[0] / E.w, r.top + r.height * p[1] / E.h); };
    davi.say('Aqui estão, meu rei!', 2000); await VOICE.lineWait('Aqui estão, meu rei!'); if (!alive(tk)) return;
    for (let k = 0; k < 3; k++) {
      let x0 = davi.x + 40, y0 = davi.y - 120;
      if (E) { davi.poseFrame(k + 1); await wait(650); if (!alive(tk)) return; const h = maoPt(k + 1); x0 = h.x; y0 = h.y + 30; if (k < 2) davi.poseFrame(k + 2); else davi.setPose(null); }
      const it = new Item(IMG + 'obj_pergaminho.webp', { x: x0, y: y0, ...sized('pergaminho', 58), drag: false }); it.z = 4000; it.place();
      await it.flyTo(rei.x - 70, rei.y - 150, 700, 50); it.remove(); if (!alive(tk)) return;
      entregues++; count(`${entregues}/3`); hop(rei); SFX.play('c' + (entregues + 1));
      const t = ['Obrigado, Daniel!', 'Muito bem!', 'Excelente trabalho!'][entregues - 1];
      bubbleAt(rei, t, 2200); await VOICE.lineWait(t); if (!alive(tk)) return; await wait(350); if (!alive(tk)) return;
    }
    fim();
  }
  arrowTo = () => { const p = pergs.find(p => !p.got); return p ? p.x : (fase === 'levar' && !entregando ? REI.x - 160 : null); };
  async function fim() {
    fase = 'fim'; arrowTo = null; count(''); await wait(900); if (!alive(tk)) return;
    sparkle(rei.x, rei.y - 240, 8); bubbleAt(rei, 'Você vai cuidar do meu reino!', 2400); await VOICE.lineWait('Você vai cuidar do meu reino!'); if (!alive(tk)) return;
    /* Daniel 6:1-3: 120 governadores (sátrapas), três chefes sobre eles, Daniel um dos três; o rei PENSAVA em pôr ele sobre todo o reino */
    await narrate(gravada('O rei Dario tinha cento e vinte governadores, e três chefes cuidavam deles. Daniel era um dos três, e trabalhava melhor do que todos! O rei até pensou em colocar o Daniel para cuidar do reino inteiro. Por isso, os outros ficaram com inveja!', 'O rei gostou tanto do Daniel que quis colocar ele como chefe de todo o reino. Mas os outros chefes ficaram com inveja!'));
    if (!alive(tk)) return; hop(of1); hop(of2); fala(of1, 'Esse Daniel...');
    // 22/12/2026: a trama era contada com todos imóveis; agora os oficiais vão andando até o rei, que escuta (pulinho) a ideia da lei
    caminha(of1, REI.x + 170, 640, { tk, nome: 'oficial1', v: 90 }); caminha(of2, REI.x + 320, 668, { tk, nome: 'oficial2', v: 60 }).then(() => { if (alive(tk)) hop(rei); });
    await narrate('Eles inventaram um plano: convenceram o rei a fazer uma lei. Durante trinta dias, ninguém podia orar a nenhum deus, só ao rei! Quem desobedecesse ia para a cova dos leões.');
    if (!alive(tk)) return;
    await mission('Daniel ficou sabendo da lei. O que será que ele vai fazer?');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate(gravada('Daniel amava a Deus. Ele morava na Babilônia e trabalhava no palácio do rei Dario. Daniel fazia tudo com capricho e honestidade.', 'Daniel era um jovem que amava a Deus. Ele morava na Babilônia e trabalhava no palácio do rei Dario. Daniel fazia tudo com capricho e honestidade.'));
  if (!alive(tk) || fase !== 'intro') return; fase = 'levar'; count('0/3');
  await mission('Passe com o Daniel pelos pergaminhos para ele pegar todos, e depois leve tudo até o rei!');
}

/* ---------- 2. A JANELA (Daniel continua orando três vezes por dia) ---------- */
async function sceneJanela(tk) {
  sfxDaniel(); ground = { top: 600, bottom: 680 };
  const JX = 880, janela = new Item(JAN_F, { x: JX, y: 470, w: 230, h: 265, drag: false, z: -300 });
  makeDaniel(700, 660); walkMax = () => WW - 260; davi.onTap = danielDiz;
  // ALMOFADAS DO CENÁRIO (14/12/2026, pedido do usuário: "respeitar a física"): pés sobre a almofada pintada = sobe a altura dela; saiu = desce.
  // [centro x, centro y, raio x, raio y, altura] em coordenadas do mundo (bg_quarto 1600x716)
  const ALMOFADAS = [[494, 640, 96, 34, 24], [212, 688, 118, 30, 22]];
  TICKERS.push((now, dt) => {
    if (!alive(tk) || !davi) return;
    let alvo = 0; for (const [cx, cy, rx, ry, h] of ALMOFADAS) { const u = (davi.x - cx) / rx, v = (davi.y - cy) / ry; if (u * u + v * v < 1) alvo = Math.max(alvo, h * Math.min(1, (1 - (u * u + v * v)) * 3)); } // borda arredondada: sobe aos poucos
    davi.lift = (davi.lift || 0) + (alvo - (davi.lift || 0)) * Math.min(1, dt * 12);
  });
  CLEANUP.push(() => { if (davi) davi.lift = 0; });
  const tom = tinta('#ff9a3c'); let aberta = false, orou = 0, fase = 'intro', ocupado = false;
  janela.onTap = async () => {
    if (aberta || fase === 'intro') { SFX.play('knock'); hop(janela); return; }
    aberta = true; janela.el.style.backgroundImage = `url("${JAN_A}")`; janela.el.classList.remove('glow'); SFX.play('c2'); sparkle(JX, 300, 6);
    arrowTo = () => JX; count('0/3');
    await mission('Lá longe fica Jerusalém. Leve o Daniel até a janela e toque nele para ele orar.');
  };
  const reza = ['Senhor, eu confio em ti!', 'Senhor, cuida de mim!', 'Ajuda-me a ser fiel!'];
  const hora = [['#ffd27a', .12], ['#ff8a3c', .22], ['#1d2a66', .5]];
  // 22/12/2026: a vista da janela continuava de dia quando ele "orou de noite"; a imagem escurece junto com a sala (sem desenho novo)
  const vista = ['', 'sepia(.45) saturate(1.35) brightness(.92)', 'brightness(.42) saturate(.75) hue-rotate(14deg)'];
  davi.onTap = async () => {
    if (!aberta || ocupado || orou >= 3) return danielDiz();
    if (Math.abs(davi.x - JX) > 230) { davi.say('Vou até a janela!', 1200); davi.walkTo(JX - 60, 650); return; }
    ocupado = true; davi.preso = true; davi.walk = null; // preso (22/12/2026): ajoelhado, não é arrastado de joelhos pelo dedo
    if (Math.abs(davi.x - (JX - 60)) > (orou === 2 ? 40 : 110)) { await davi.walkTo(JX - 60, 650); if (!alive(tk)) return; } // ora na janela, não ao lado do baú; na última, bem no lugar, para sobrar espaço aos oficiais
    orou++; count(`${orou}/3`); arrowTo = null;
    davi.say(reza[orou - 1], 2200); sparkle(JX, 280, 5); SFX.play('c' + (orou + 1));
    // 22/12/2026: na TERCEIRA oração ele continua ajoelhado: é assim que os oficiais o encontram (Daniel 6:11). Antes diziam "Ele está orando!" com ele em pé
    if (orou === 3) { await ajoelha(tk); if (alive(tk)) await wait(900); } else await oracao(1500, tk);
    if (!alive(tk)) return;
    tom.style.background = hora[orou - 1][0]; tom.style.opacity = hora[orou - 1][1]; janela.el.style.transition = 'filter 1.6s'; janela.el.style.filter = vista[orou - 1];
    await narrate(['Daniel orou de manhã...', '... orou de tarde...', '... e orou de noite, como sempre fazia.'][orou - 1]);
    if (!alive(tk)) return; if (orou === 3) return espioes(); ocupado = false; davi.preso = false;
  };
  // dois guardas entram, ficam um de cada lado e saem com o Daniel no meio, os três no mesmo passo
  async function levado() {
    const g2 = gente('guarda', 325, WW + 130, 700), g1 = gente('guarda', 325, WW + 330, 700), VG = 220;
    await Promise.all([caminha(g2, davi.x - 180, 698, { tk, nome: 'guarda', v: 260 }), caminha(g1, davi.x + 190, 698, { tk, nome: 'guarda', v: 260 }), wait(2200).then(() => alive(tk) && levanta(tk))]); if (!alive(tk)) return;
    await wait(500); if (!alive(tk)) return;
    davi.walkSpeed = VG; const sai = WW + 130; // onde o último guarda some da tela
    caminha(g1, sai + 370, 698, { tk, nome: 'guarda', v: VG }); const some = caminha(g2, sai, 698, { tk, nome: 'guarda', v: VG });
    await davi.walkTo(davi.x + 150, 688); if (!alive(tk)) return; davi.walkTo(sai + 180, 688); // desce até a frente da esteira e segue
    await some;
  }
  async function espioes() {
    count(''); await wait(500); if (!alive(tk)) return;
    // OS OFICIAIS E A PRISÃO (22/12/2026, Daniel 6:11-16): antes os dois deslizavam em arco (flyTo), paravam em cima da esteira e ninguém levava o Daniel.
    // Agora entram e saem ANDANDO pela frente da esteira (y 694), acham o Daniel ajoelhado, correm ao rei, e dois guardas vêm buscá-lo.
    camLook(JX + 170); // Daniel e os dois oficiais na mesma tela (no tablet o segundo falava fora dela)
    const of1 = gente('oficial1', 325, WW + 150, 694), of2 = gente('oficial2', 320, WW + 330, 700); // mesma altura do palácio
    await Promise.all([caminha(of1, JX + 225, 694, { tk, nome: 'oficial1' }), caminha(of2, JX + 400, 700, { tk, nome: 'oficial2' })]); if (!alive(tk)) return;
    hop(of1); bubbleAt(of1, 'Peguei! Ele está orando!', 2400); await VOICE.lineWait('Peguei! Ele está orando!'); if (!alive(tk)) return;
    hop(of2); bubbleAt(of2, 'Vamos contar ao rei!', 2000); await VOICE.lineWait('Vamos contar ao rei!'); if (!alive(tk)) return;
    caminha(of2, WW + 200, 700, { tk, nome: 'oficial2', v: 270 }); caminha(of1, WW + 200, 694, { tk, nome: 'oficial1', v: 250 });
    await narrate('Os chefes invejosos espiaram e viram Daniel orando. Correram contar ao rei! O rei ficou muito triste, porque gostava do Daniel, mas a lei não podia ser mudada.');
    if (!alive(tk)) return; of1.remove(); of2.remove();
    const dito = mission('Os soldados levaram o Daniel para a cova dos leões. Mas Deus estava com ele!');
    await levado(); if (!alive(tk)) return; await dito;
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
  // 22/12/2026: no tablet (tela mais estreita) os leões das pontas saíam cortados; tamanho e afastamento acompanham a largura visível
  const EL = clamp((W / 2 - 10) / 603, .78, 1), LF = Math.min(470, W / 2 - 133 * EL - 10), LP = LF * .56;
  const POS = [[CX - LF, 640, 'leao1', -1], [CX - LP, 672, 'leao2', -1], [CX + LP, 668, 'leao1', 1], [CX + LF, 636, 'leao2', 1]];
  const leoes = POS.map(([x, y, img, dir]) => { const l = gente(img, 190 * EL, x, y); l.dir = dir; l.img = img; if (dir < 0) l.el.style.scale = '-1 1'; l.el.style.backgroundImage = `url(${IMG}obj_${img}_r0.webp)`; return l; });
  // RUGIDO DE VERDADE (14/12/2026): 4 desenhos do Gemini (calmo, abrindo, rugindo de cabeça erguida, fechando) no lugar da tremida
  for (const n of ['leao1', 'leao2']) for (let i = 0; i < 4; i++) { const im = new Image(); im.src = `${IMG}obj_${n}_r${i}.webp`; }
  let mansos = 0, fase = 'intro', ruge = performance.now() + 1500, fezCarinho; const carinho = new Promise(r => { fezCarinho = r; });
  // NOITE E ENTRADA TAPADA (22/12/2026, Daniel 6:17-18): a boca da cova mostrava céu azul de dia a noite inteira. O recorte abaixo segue a borda pintada
  // do buraco: céu de noite com estrelas; durante a narração uma pedra (pedaço da própria pintura da cova, escurecido) desliza e tapa.
  const noite = tinta('#0b1240'); requestAnimationFrame(() => { if (alive(tk)) noite.style.opacity = .34; });
  const boca = div('', layer); Object.assign(boca.style, { position: 'absolute', left: '536px', top: '46px', width: '228px', height: '118px', zIndex: 2, pointerEvents: 'none', overflow: 'hidden',
    background: 'radial-gradient(circle at 24% 45%, #fff 0 1.5px, transparent 2.5px), radial-gradient(circle at 45% 25%, #fff8 0 2px, transparent 3px), radial-gradient(circle at 63% 52%, #fff 0 1.5px, transparent 2.5px), radial-gradient(circle at 82% 34%, #fffc 0 2px, transparent 3px), radial-gradient(circle at 50% 74%, #fffa 0 1.5px, transparent 2.5px), linear-gradient(#16245c, #33489a)',
    clipPath: 'polygon(12% 20%, 41% 4%, 53% 5%, 84% 15%, 98% 44%, 97% 58%, 84% 82%, 72% 91%, 58% 94%, 50% 97%, 40% 92%, 25% 88%, 7% 69%, 2% 47%)' });
  const laje = div('', boca); Object.assign(laje.style, { position: 'absolute', left: '-6px', top: '-6px', width: '250px', height: '132px', transform: 'translateX(262px)', borderRadius: '46% 0 0 44%', background: `url(${IMG}bg_cova.webp) -545px -168px`, boxShadow: 'inset 6px 0 0 #2b211e, inset 0 14px 22px rgba(20,14,14,.55), inset 0 0 0 400px rgba(40,30,28,.28)' });
  const facho = div('', layer); Object.assign(facho.style, { position: 'absolute', left: '380px', top: '110px', width: '540px', height: '500px', zIndex: 1, pointerEvents: 'none', opacity: 0, transition: 'opacity 1.6s', filter: 'blur(16px)' }); // apaga o facho de luz pintado no fundo
  { const f = div('', facho); Object.assign(f.style, { position: 'absolute', inset: 0, background: 'linear-gradient(rgba(58,49,46,.62), rgba(58,49,46,.62) 70%, rgba(58,49,46,.3))', clipPath: 'polygon(28% 0, 72% 0, 93% 100%, 7% 100%)' }); }
  async function tapa() {
    await wait(2600); if (!alive(tk)) return; SFX.play('pedra');
    laje.animate([{ transform: 'translateX(262px)' }, { transform: 'translateX(120px)', offset: .5 }, { transform: 'translateX(12px)' }], { duration: 1900, easing: 'ease-in-out', fill: 'forwards' });
    await wait(1000); if (!alive(tk)) return; SFX.play('pedra'); facho.style.opacity = 1; noite.style.opacity = .5;
    await wait(900); if (alive(tk)) dust(CX, 190, 4);
  }
  for (const l of leoes) l.onTap = it => { if (it.manso) { if (fase === 'carinho') fezCarinho(); SFX.play('ronrom'); hop(it); sparkle(it.x, it.y - it.h, 4); if (davi && fase !== 'seguir') davi.say(sorteia(['Leãozinho bonzinho!', 'Que gatinho grande!']), 1300); } else { SFX.play('rugido'); shakeIt(it); } };
  function shakeIt(it) {
    if (it.rugindo || it.manso) return; it.rugindo = true; const seq = [[1, 140], [2, 160], [2, 700], [3, 160], [0, 0]]; let t = 0;
    for (const [q, d] of seq) { setTimeout(() => { if (!it.el.isConnected || it.manso) return; it.el.style.backgroundImage = `url(${IMG}obj_${it.img}_r${q}.webp)`; if (q === 0) it.rugindo = false; }, t); t += d; }
    it.el.animate([{ translate: '0 0' }, { translate: '0 0', offset: .3 }, { translate: '0 -5px', offset: .45 }, { translate: '0 0', offset: .7 }, { translate: '0 0' }], { duration: 1160 });
  }
  TICKERS.push(now => { if (now < ruge || mansos >= 4) return; ruge = now + 5000 + Math.random() * 4000; const b = leoes.filter(l => !l.manso); if (!b.length) return; const l = sorteia(b); SFX.play('rugido'); shakeIt(l); });
  // Daniel desce pela corda até o chão da cova
  makeDaniel(CX, 250); walkMin = () => camX + 100; walkMax = () => Math.min(WW - 200, camX + W - 100); /* câmera parada: não sai pela borda */ davi.onTap = danielDiz;
  await desceCorda(davi, CX, 0, 650, 2400, tk); if (!alive(tk)) return;
  davi.onTap = async () => {
    if (fase !== 'orar') return danielDiz();
    fase = 'anjo'; davi.preso = true; davi.walk = null; davi.say('Senhor, eu confio em ti!', 2200); SFX.play('c3'); // preso: não é arrastado de joelhos (22/12/2026)
    await oracao(1500, tk); if (!alive(tk)) return; davi.preso = false;
    davi.onTap = danielDiz; anjoVem();
  };
  async function anjoVem() {
    // LUZ DO ANJO (22/12/2026): era uma faixa vertical de 440 px com bordas duras. Agora é um clarão redondo que some aos poucos para todos os lados,
    // clareia a cova escura e acompanha o anjo quando a criança o arrasta.
    const luz = clarao(CX + 150, 370, 1000, 860, 'rgba(255,248,208,.72), rgba(255,244,196,.38) 38%, rgba(255,240,180,.12) 70%, rgba(255,240,180,0)', 4850); luz.style.willChange = 'transform';
    requestAnimationFrame(() => { luz.style.opacity = 1; noite.style.opacity = .22; }); SFX.play('anjo');
    const anjo = gente('anjo', 290, CX + 120, -40, { drag: true, z: 900 }); anjo.el.classList.add('glow');
    TICKERS.push(() => { luz.style.transform = `translate(${(anjo.x - CX - 150).toFixed(1)}px, ${(anjo.y - 520).toFixed(1)}px)`; });
    await anjo.flyTo(CX + 150, 520, 1400, -40); if (!alive(tk)) return; sparkle(anjo.x, anjo.y - 120, 10);
    TICKERS.push(now => { if (!anjo.dragging) anjo.el.style.translate = `0 ${(Math.sin(now / 500) * 8).toFixed(1)}px`; });
    // ENCOSTOU JÁ VALE (14/12/2026, pedido do usuário): arrastando o anjo, basta passar por cima do leão que ele fica manso — não precisa soltar
    TICKERS.push(() => { if (!anjo.dragging || !alive(tk)) return; const ay = anjo.y - anjo.h / 2; for (const l of leoes.slice()) { if (l.manso) continue; if (Math.abs(l.x - anjo.x) < l.w / 2 + 40 && Math.abs((l.y - l.h / 2) - ay) < l.h / 2 + 110) { amansa(l); break; } } });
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
    const i = leoes.indexOf(l), novo = gente(l.img + 'manso', 140 * EL, l.x, l.y); novo.manso = true; novo.onTap = l.onTap; novo.dir = l.dir;
    if (l.dir < 0) novo.el.style.scale = '-1 1'; l.remove(); leoes[i] = novo;
    SFX.play('ronrom'); sparkle(novo.x, novo.y - 100, 8); hop(novo); mansos++; count(`${mansos}/4`);
    if (davi) davi.say(['Graças a Deus!', 'Leãozinho bonzinho!', 'Que gatinho grande!', 'Deus está aqui!'][mansos - 1], 1300);
    if (mansos === 4) fim();
  }
  async function fim() {
    count(''); await wait(800); if (!alive(tk)) return;
    await narrate('Os leões ficaram mansinhos como gatinhos! Daniel passou a noite inteira com eles, em paz, e nada de mal aconteceu.');
    if (!alive(tk)) return;
    fase = 'carinho';
    await mission('Toque nos leões para fazer carinho!');
    await Promise.race([carinho, wait(5000)]); if (!alive(tk)) return; await wait(700); fase = 'seguir'; // daqui em diante o toque no leão só ronrona: o Seguir espera o silêncio e tocar sem parar o segurava. 22/12/2026: o Seguir aparecia na hora, em cima de um leão, antes do carinho
    if (alive(tk)) showNext(() => goScene(3));
  }
  tapa();
  await narrate('Os soldados colocaram o Daniel na cova cheia de leões e taparam a entrada com uma pedra enorme. Os leões rugiam! Mas Daniel não teve medo: ele confiou em Deus.');
  if (!alive(tk)) return; fase = 'orar';
  await mission('Toque no Daniel para ele orar.');
}

/* ---------- 4. DE MANHÃ (o rei tira a pedra; Daniel sai da cova sem nenhum arranhão) ---------- */
async function sceneManha(tk) {
  // cenário do Gemini (13/12/2026, bg_covafora): a boca da cova é desenho do fundo, centro (1160, 588); a frente do buraco
  // (img/obj_covafora_frente.webp, recorte do próprio fundo abaixo da borda) fica POR CIMA do Daniel lá dentro.
  sfxDaniel(); davi = null; ground = { top: 610, bottom: 690 }; const HX = 1160, HY = 588;
  camMode = clamp(HX - W * .55, 0, WW - W);
  const frente = new Item(IMG + 'obj_covafora_frente.webp?v=1', { x: 1155, y: 716, w: 630, h: 216, drag: false, z: 0 }); frente.el.style.pointerEvents = 'none';
  // TAMPA DE PEDRA (14/12/2026, Gemini obj_tampa): do tamanho da boca da cova inteira; ao ser arrastada vai para o pátio ATRÁS da cova (longe do Daniel e do rei)
  const pedra = new Item(IMG + 'obj_tampa.webp?v=1', { x: HX - 5, y: 700, w: 640, h: 229, drag: false, z: 200 });
  const rei = gente('rei', 268, 300, 650); rei.onTap = reiDiz;
  let fase = 'intro', puxou = 0, corda = null;
  // PEDRA DESLIZANDO PELO CHÃO (21/12/2026, usuário: 'parece flutuando na frente da porta... diminuir naturalmente conforme se afasta'):
  // o centro da pedra anda pelo piso em perspectiva (linha do horizonte do piso em y 330): quanto mais longe, menor, mais achatada e mais devagar na tela.
  // Sai com esforço, arrasta, freia pelo atrito e assenta, sempre com a sombra no chão e poeira atrás.
  async function deslizaTampa(it) {
    const HZ = 330, x0 = it.x, c0 = it.y - it.h / 2, w0 = 640, h0 = 229, s0 = 1, s1 = .5, x1 = HX - 40, ms = 1700, t0 = performance.now(); let pd = 0, ps = 0;
    const som = div('sombra-tampa', layer); Object.assign(som.style, { position: 'absolute', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(60,35,15,.55), rgba(60,35,15,.38) 70%, transparent)', pointerEvents: 'none' });
    while (alive(tk)) {
      const t = performance.now() - t0, k = Math.min(1, t / ms), e = k < .18 ? 1.2 * k * k : 1 - Math.pow(1 - k, 2.4) * (1 - 1.2 * .0324) / Math.pow(.82, 2.4); // empurrão e atrito
      const s = 1 / lerp(1 / s0, 1 / s1, e), cy = HZ + (588 - HZ) * s + (c0 - 588) * (1 - e); // distância no chão -> tamanho na tela
      it.w = w0 * s; it.h = h0 * s * lerp(1, .8, e); it.x = lerp(x0, x1, 1 - (s - s1) / (1 - s1)); it.y = cy + it.h / 2; it.z = -300; it.place();
      it.el.style.rotate = (Math.sin(t / 45) * .7 * (1 - k)).toFixed(2) + 'deg'; // treme raspando no piso
      Object.assign(som.style, { left: it.x - it.w * .52 + 'px', width: it.w * 1.04 + 'px', top: it.y - it.h * .5 + 'px', height: it.h * .56 + 'px', zIndex: Math.round(it.y) - 301 });
      if (t > pd && k < .8) { pd = t + 230; dust(it.x, it.y, 3); } if (t > ps && k < .7) { ps = t + 420; SFX.play('pedra'); }
      if (k >= 1) break; await new Promise(requestAnimationFrame);
    }
    it.el.style.rotate = '';
  }
  pedra.onTap = it => { SFX.play('pedra'); shakeP(it); };
  const shakeP = it => it.el.animate([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], { duration: 300 });
  pedra.onDrop = async (it, pt) => {
    if (fase !== 'pedra') return;
    if (Math.abs(it.x - HX) < 200 && it.y > 560) { it.x = HX - 5; it.y = 700; it.place(); SFX.play('pedra'); return; }
    it.drag = false; it.el.classList.remove('glow'); await deslizaTampa(it); if (!alive(tk)) return; /* física: atrás dos personagens = base mais ALTA na tela (mais longe), senão quem está na frente parece flutuar */ /* pedra vai pro canto e fica ATRÁS dos personagens (o Daniel sai da cova pra direita) */ it.place(); SFX.play('pedra'); dust(it.x, it.y, 5); shake();
    fase = 'falando'; arrowTo = null; hop(rei); bubbleAt(rei, 'Daniel! Você está aí?', 2400); await VOICE.lineWait('Daniel! Você está aí?'); if (!alive(tk)) return;
    await wait(250); if (!alive(tk)) return; bubbleAt({ x: HX, y: HY - 10, h: 0 }, 'Estou aqui, rei!', 2200); await VOICE.lineWait('Estou aqui, rei!'); if (!alive(tk)) return; fase = 'puxar';
    // o Daniel aparece lá no fundo agarrado na corda; cada toque ele sobe um pouco, trocando as mãos
    dan = new Puppet('daniel', { x: HX, y: 1060, h: 232, z: -600 }); dan.flip = 1; dan.setPose('corda', true);
    corda = cordaItem(dan, HX, 900); corda.z = -700; corda.place(); corda.el.style.pointerEvents = '';
    const C = POSES.daniel.corda; corda.h = 900 - 528; corda.el.style.backgroundSize = `${corda.w}px ${C.cordaH * dan.s}px`; corda.el.style.backgroundPosition = 'bottom'; corda.place(); corda.el.classList.add('glow');
    corda.onTap = puxa; dan.hitEl.addEventListener('pointerdown', e => { if (fase === 'puxar') { e.stopPropagation(); puxa(); } }); count('0/3');
    await mission('Toque na corda para puxar o Daniel para fora da cova!');
  };
  let dan = null;
  async function puxa() {
    if (fase !== 'puxar' || puxou >= 3) return; puxou++; count(`${puxou}/3`); SFX.play('c' + (puxou + 1)); hop(rei);
    const y0 = dan.y, y1 = 1060 - puxou * 100, t0 = performance.now(); let q = -1;
    while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 700); dan.y = lerp(y0, y1, ease(k)); dan.place(); const nq = Math.floor(k * 2.99) % 2; if (nq !== q) { q = nq; dan.poseFrame(q + puxou); } if (k >= 1) break; await new Promise(requestAnimationFrame); }
    if (puxou === 3 && alive(tk)) saiu();
  }
  async function saiu() {
    fase = 'saiu'; count(''); corda.remove(); const x0 = dan.x, y0 = dan.y - pesCorda(dan), SAI = 300; // sai pro lado DIREITO, longe do rei
    /* a tampa já está atrás da cova (no pátio do fundo), nunca no caminho do Daniel */
    const xF = x0 + SAI;
    dan.setPose(null); dan.y = y0; dan.zAdd = 900; dan.place(); const t0 = performance.now(); // pula por cima da borda (na frente dela)
    while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 750); dan.x = lerp(x0, xF, k); dan.y = lerp(y0, 685, k) - Math.sin(k * Math.PI) * 150; dan.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); }
    if (!alive(tk)) return; dan.zAdd = 0; frente.z = -1000; frente.place(); /* fora da cova: a frente do buraco não corta mais o Daniel */ davi = dan; walkMax = () => Math.min(WW - 200, camX + W - 100); davi.onTap = danielDiz; SFX.play('drop'); dust(davi.x, davi.y, 4);
    davi.flip = -1; davi.place(); camLook((rei.x + davi.x) / 2); /* rei e Daniel na tela juntos */ sparkle(davi.x, davi.y - 250, 10); SFX.play('win'); hop(rei);
    bubbleAt(rei, 'Daniel! Seu Deus salvou você!', 2400); await VOICE.lineWait('Daniel! Seu Deus salvou você!'); if (!alive(tk)) return;
    await wait(250); if (!alive(tk)) return; davi.say('Deus mandou um anjo e fechou a boca dos leões!', 3200); await VOICE.lineWait('Deus mandou um anjo e fechou a boca dos leões!'); if (!alive(tk)) return;
    await narrate('Daniel saiu da cova sem nenhum arranhão, porque confiou em Deus! O rei ficou muito, muito feliz.');
    if (!alive(tk)) return;
    await mission('Deus protegeu o Daniel a noite inteira!');
    if (alive(tk)) showNext(() => goScene(4));
  }
  await wait(400); if (!alive(tk)) return;
  await caminha(rei, HX - 400, 650, { tk, nome: 'rei', v: 300 }); if (!alive(tk)) return;
  // ^ 22/12/2026: o rei vem ANDANDO depressa com a folha de passos (antes deslizava em arco com flyTo)
  bubbleAt(rei, 'Daniel! O seu Deus salvou você?', 2400); await VOICE.lineWait('Daniel! O seu Deus salvou você?'); if (!alive(tk)) return;
  await narrate('Bem cedinho, o rei Dario correu até a cova dos leões. Ele não tinha dormido nada de tanta preocupação!');
  if (!alive(tk)) return; fase = 'pedra'; pedra.drag = true; pedra.el.classList.add('glow');
  await mission('Arraste a pedra para longe da entrada da cova!');
}

/* ---------- 5. O DEUS VIVO (Daniel conta a todos o que Deus fez) ---------- */
async function sceneDecreto(tk) {
  sfxDaniel(); ground = { top: 590, bottom: 690 };
  makeDaniel(260, 650); davi.onTap = danielDiz; walkMax = () => 1960; // não encosta no rei (x 2150)
  const rei = gente('rei', 340, 2150, 640); rei.onTap = reiDiz;
  const POS = [[650, 640], [1020, 615], [1400, 662], [1780, 628]], POVO = POVO_TAM; // tamanhos únicos no brincar.js (topo da cabeça do adulto ~ altura do herói)
  let ouviram = 0, conversando = false;
  const povo = POVO.map(([img, h], i) => { const p = gente(img, h, POS[i][0], POS[i][1]); p.ouviu = false; return p; });
  async function conta(p) {
    if (p.ouviu || conversando) return; p.ouviu = true; conversando = true; davi.walk = null; davi.flip = p.x > davi.x ? 1 : -1;
    const t = ['Deus fechou a boca dos leões!', 'Deus mandou um anjo!', 'Deus cuida de nós!', 'Confie em Deus!'][ouviram % 4];
    davi.say(t, 2600); await VOICE.lineWait(t); if (!alive(tk)) return; await wait(200); if (!alive(tk)) return;
    hop(p); SFX.play('c' + (2 + ouviram)); sparkle(p.x, p.y - p.h * .8, 6);
    const r = ['O Deus de Daniel é o Deus vivo!', 'Que Deus maravilhoso!', 'Eu também vou confiar!', 'Deus é muito bom!'][povo.indexOf(p)]; // fala de cada pessoa (povo1 homem, povo2 mulher, povo3 menino, povo4 senhor) = voz certa
    bubbleAt(p, r, 2600); await VOICE.lineWait(r); if (!alive(tk)) return;
    ouviram++; count(`${ouviram}/4`); conversando = false;
    if (ouviram === 4 && alive(tk)) fim();
  }
  for (const p of povo) p.onTap = it => { if (Math.abs(it.x - davi.x) < 260) conta(it); else if (!it.ouviu) vaiPerto(it, 110); else { SFX.play("pop"); hop(it); } };
  TICKERS.push(() => { if (!davi || davi.held || conversando) return; for (const p of povo) if (!p.ouviu && Math.abs(p.x - davi.x) < 130) conta(p); });
  arrowTo = () => { const p = povo.find(p => !p.ouviu); return p ? p.x : null; };
  async function fim() {
    arrowTo = null; await wait(1200); if (!alive(tk)) return;
    hop(rei); bubbleAt(rei, 'Todos devem respeitar o Deus de Daniel!', 3000); SFX.play('win'); davi.festa(1800); await VOICE.lineWait('Todos devem respeitar o Deus de Daniel!'); if (!alive(tk)) return;
    for (const p of povo) { hop(p); sparkle(p.x, p.y - p.h, 5); }
    await narrate('Então o rei Dario escreveu para todo o reino: respeitem o Deus de Daniel, porque ele é o Deus vivo, que salva e faz maravilhas!');
    if (!alive(tk)) return;
    await mission('Deus cuida de quem confia nele.');
    if (alive(tk)) showNext(() => theEnd());
  }
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate('A notícia correu pela cidade inteira: os leões não fizeram nada com o Daniel!');
  if (!alive(tk)) return; count('0/4');
  await mission('Leve o Daniel até as pessoas para ele contar o que Deus fez.');
}
