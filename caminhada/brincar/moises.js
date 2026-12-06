/* =========================================================
   WORLD BIBLE — MOISÉS E O MAR VERMELHO (5 cenas)
   Carregado depois do daniel.js e ANTES do brincar.js (só registra a história e as
   imagens; as cenas usam o que o brincar.js define). O jogador é a variável davi
   (aqui, o Moisés, feito por makeMoises). Usa ajudantes do daniel.js (svgUrl, gente,
   fala, sorteia, tinta) e o povo1..4 da Nínive (jonas.js).
   O mar é desenhado aqui em SVG (abre e fecha); só o Egito é foto do Gemini.
   ========================================================= */
'use strict';
window.ARCA_OBJS = (window.ARCA_OBJS || []).concat(['farao', 'miria', 'colunanuvem', 'colunafogo', 'carro']);

window.EXTRA_STORIES = Object.assign(window.EXTRA_STORIES || {}, {
  moises: {
    titulo: 'Moisés e o Mar Vermelho', scenes: [
      { bg: 'egito', ww: 2400, name: 'Saindo do Egito', run: sceneEgito },
      { bg: 'deserto', ww: 2800, name: 'A nuvem e o fogo', run: sceneDeserto },
      { bg: 'praia', ww: 1800, name: 'O mar se abre', run: scenePraia },
      { bg: 'marmeio', ww: 2800, name: 'No meio do mar', run: sceneTravessia },
      { bg: 'outrolado', ww: 1800, name: 'Do outro lado', run: sceneOutroLado },
    ], fim: { h1: 'Deus abre caminho onde não tem caminho.', verso: '"O Senhor lutará por vocês; fiquem tranquilos."', ref: 'Êxodo 14:14', perguntas: ['O que Deus fez com o mar?', 'Como Deus guiava o povo no deserto?'] },
  },
});

/* ---------- sons ---------- */
function sfxMoises() {
  if (typeof sfxDaniel === 'function') sfxDaniel();
  if (SFX.fx.vento) return; const { tone, noise } = SFX;
  Object.assign(SFX.fx, {
    vento: () => { noise(0, 1.6, .22, 700, 1.4); noise(.3, 1.4, .16, 1200, 1.2); },
    onda: () => { noise(0, 1.1, .3, 420, 1); tone(80, 0, .9, 'sine', .1, 45); },
    cavalos: () => { for (let i = 0; i < 8; i++) { noise(i * .14, .07, .25, 300, .06); } },
    tamborim: () => { for (let i = 0; i < 3; i++) { noise(i * .11, .08, .22, 5200, .07); tone(330, i * .11, .06, 'triangle', .06); } },
  });
}

/* ---------- ajudantes ---------- */
function makeMoises(x, y, h = 290) { davi = new Puppet('moises', { x, y, h }); davi.walkSpeed = 210; return davi; }
const moisesDiz = () => { SFX.play('pop'); davi.say(sorteia(['Eu sou o Moisés!', 'Deus vai nos ajudar!', 'Venham todos comigo!'])); };
// cajado na mão esquerda (mesma imagem do cajado do Davi)
function cajadoMoises() {
  const R = RIGS.moises || RIGS.davi, f = R.parts.foreL;
  const st = new Item(IMG + 'obj_cajado.webp', { x: davi.x, y: davi.y, ...sized('cajado', 250), drag: false });
  st.attach(davi, 'foreL', R.hand.L[0] - f.x, R.hand.L[1] - f.y - 200, 60, 258, 0);
  davi.mods.upperL = 6; davi.mods.foreL = 0; return st;
}
const ergue = k => ({ upperL: 160 * Math.min(1, k * 4), foreL: 10, upperR: -30, foreR: -10, head: -4 });
// o povo segue o Moisés pelo rastro dele (como os animais do Noé)
function filaPovo(tk, povo, opts = {}) {
  const fila = [], trail = [];
  const junta = it => { if (fila.includes(it)) return; fila.push(it); hop(it); SFX.play('pop'); if (opts.onJoin) opts.onJoin(it, fila.length); };
  for (const p of povo) {
    p.drag = true; p.onPick = () => { const i = fila.indexOf(p); if (i >= 0) fila.splice(i, 1); };
    p.onDrop = (o, pt) => { o.y = clamp(o.y, ground.top + 20, 700); o.place(); if (Math.abs(pt.x - davi.x) < 220) junta(o); };
  }
  TICKERS.push((now, dt) => {
    if (!davi) return;
    const last = trail[trail.length - 1]; if (!last || Math.hypot(davi.x - last.x, davi.y - last.y) > 6) trail.push({ x: davi.x, y: davi.y }); if (trail.length > 900) trail.shift();
    if (!opts.parado || !opts.parado()) for (const it of povo) if (!it.dragging && !fila.includes(it) && Math.abs(it.x - davi.x) < 140 && Math.abs(it.y - davi.y) < 90) junta(it);
    let acc = 80;
    fila.forEach((it, i) => {
      acc += it.w * .55; const back = Math.round(acc / 6); acc += it.w * .3;
      if (it.dragging) return;
      const p = trail[Math.max(0, trail.length - 1 - back)]; if (!p) return;
      const dx = p.x - it.x, k = Math.min(1, dt * 5); it.x += dx * k; it.y += (p.y + (i % 2 ? 14 : -6) - it.y) * k;
      const anda = Math.abs(dx) > 1.2; it.el.style.translate = anda ? `0 ${(-Math.abs(Math.sin(now / 110 + i)) * 10).toFixed(1)}px` : ''; it.place();
    });
  });
  return { fila, junta, trail };
}
// o mar (SVG): parado / parede de trás / parede da frente
const MAR = svgUrl(`viewBox="0 0 1200 330" preserveAspectRatio="none"><path fill="#3f8fc4" stroke="#1f4f7a" stroke-width="6" d="M0,40 Q75,10 150,40 T300,40 T450,40 T600,40 T750,40 T900,40 T1050,40 T1200,40 L1200,330 L0,330Z"/><path fill="#5aa8d8" d="M0,70 Q300,50 600,70 T1200,70 L1200,110 Q600,90 0,110Z" opacity=".7"/><g fill="none" stroke="#e6f6ff" stroke-width="7" stroke-linecap="round"><path d="M80,150 q30,-16 60,0"/><path d="M330,210 q30,-16 60,0"/><path d="M600,140 q30,-16 60,0"/><path d="M860,230 q30,-16 60,0"/><path d="M1060,160 q30,-16 60,0"/><path d="M200,280 q30,-16 60,0"/><path d="M720,290 q30,-16 60,0"/></g>`);
const PAREDE = svgUrl(`viewBox="0 0 1200 420" preserveAspectRatio="none"><path fill="#5aa8d8" stroke="#1f4f7a" stroke-width="6" d="M0,420 L0,60 Q40,10 90,40 Q140,0 200,36 Q260,4 320,40 Q380,6 440,38 Q500,2 560,36 Q620,6 680,40 Q740,4 800,36 Q860,8 920,40 Q980,6 1040,38 Q1100,10 1160,40 Q1190,30 1200,60 L1200,420Z"/><rect x="0" y="200" width="1200" height="220" fill="#2f6fa6" opacity=".45"/><g fill="#ffffff" opacity=".85"><circle cx="90" cy="42" r="10"/><circle cx="320" cy="42" r="10"/><circle cx="560" cy="38" r="10"/><circle cx="800" cy="38" r="10"/><circle cx="1040" cy="40" r="10"/></g><g fill="none" stroke="#bfe6f8" stroke-width="6" stroke-linecap="round" opacity=".8"><path d="M60,120 v90"/><path d="M250,100 v140"/><path d="M470,130 v70"/><path d="M700,110 v120"/><path d="M930,120 v90"/><path d="M1130,100 v130"/></g><g stroke="#1f4f7a" stroke-width="3"><path fill="#ffb35c" d="M180,260 q30,-22 60,0 q-30,22 -60,0Z M240,260 l18,-12 v24Z"/><path fill="#ff8fa3" d="M620,300 q26,-18 52,0 q-26,18 -52,0Z M672,300 l15,-10 v20Z"/><path fill="#c9a2ff" d="M980,240 q24,-16 48,0 q-24,16 -48,0Z M1028,240 l14,-9 v18Z"/></g>`);
const FRENTE = svgUrl(`viewBox="0 0 1200 120" preserveAspectRatio="none"><path fill="#3f8fc4" stroke="#1f4f7a" stroke-width="6" d="M0,120 L0,40 Q50,0 100,30 Q160,0 220,30 Q280,0 340,30 Q400,0 460,30 Q520,0 580,30 Q640,0 700,30 Q760,0 820,30 Q880,0 940,30 Q1000,0 1060,30 Q1120,0 1170,30 Q1190,20 1200,40 L1200,120Z"/><g fill="#ffffff" opacity=".85"><circle cx="100" cy="30" r="8"/><circle cx="460" cy="30" r="8"/><circle cx="820" cy="30" r="8"/><circle cx="1170" cy="30" r="8"/></g>`);
// mar que abre (k 0..1) e fecha: devolve { set(k) }
function marQueAbre(x0, x1, aberto = 0) {
  const cx = (x0 + x1) / 2, w = x1 - x0;
  const mar = new Item(MAR, { x: cx, y: 760, w, h: 300, drag: false, z: 600 });
  const tras = new Item(PAREDE, { x: cx, y: 585, w, h: 400, drag: false, z: -560 }); // z final positivo (negativo some atrás do cenário)
  const frente = new Item(FRENTE, { x: cx, y: 735, w, h: 70, drag: false, z: 800 });
  for (const it of [mar, tras, frente]) { it.el.style.pointerEvents = 'none'; it.el.style.transformOrigin = '50% 100%'; }
  function set(k) {
    mar.el.style.translate = `0 ${(k * 280).toFixed(0)}px`; mar.el.style.opacity = (1 - k * .9).toFixed(2);
    tras.el.style.scale = `1 ${Math.max(.001, k).toFixed(3)}`; tras.el.style.opacity = Math.min(1, k * 2).toFixed(2);
    frente.el.style.scale = `1 ${Math.max(.001, k).toFixed(3)}`; frente.el.style.opacity = Math.min(1, k * 2).toFixed(2);
  }
  async function anima(k0, k1, ms, tk) { const t0 = performance.now(); while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / ms); set(lerp(k0, k1, ease(k))); if (k >= 1) break; await new Promise(requestAnimationFrame); } }
  set(aberto); return { set, anima, mar, tras, frente };
}
const POVO_M = [['povo1', 230], ['povo2', 215], ['povo3', 190], ['povo4', 225]];
const povoDiz = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Para onde vamos?', 'Deus está com a gente!', 'Estamos livres!'])); };

/* ---------- 1. SAINDO DO EGITO (o povo segue o Moisés para fora) ---------- */
async function sceneEgito(tk) {
  sfxMoises(); ground = { top: 595, bottom: 695 };
  const far = gente('farao', 270, 330, 640); far.onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Hunf! Eu mando aqui!', 'Vão logo!', 'Eu sou o faraó!'])); };
  makeMoises(640, 655); cajadoMoises(); walkMax = () => WW - 200; davi.onTap = moisesDiz;
  const POS = [[1050, 640], [1400, 670], [1760, 630], [2050, 665]];
  const povo = POVO_M.map(([img, h], i) => { const p = gente(img, h, POS[i][0], POS[i][1]); p.onTap = povoDiz; return p; });
  let fase = 'intro', feito = false;
  const F = filaPovo(tk, povo, { parado: () => fase === 'intro', onJoin: (it, n) => { count(`${n}/4`); davi.say(['Venham todos comigo!', 'Vamos sair do Egito!', 'Deus vai na frente!', 'Todos juntos!'][n - 1], 1300); } });
  arrowTo = () => { const p = povo.find(p => !F.fila.includes(p)); return p ? p.x : (fase === 'levar' ? WW - 220 : null); };
  TICKERS.push(() => { if (!feito && fase === 'levar' && F.fila.length === 4 && davi.x >= walkMax() - 50) fim(); });
  async function fim() {
    feito = true; fase = 'fim'; arrowTo = null; count(''); davi.walk = null; SFX.play('win'); sparkle(davi.x, davi.y - 260, 8);
    await narrate('E assim o povo de Deus saiu do Egito, livre! Eram muitas e muitas famílias, com seus animais e tudo o que tinham.');
    if (!alive(tk)) return;
    await mission('Para onde o povo vai agora? Deus vai mostrar o caminho!');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  davi.play(waveR, 1600);
  await narrate('O povo de Deus vivia no Egito e era escravo do faraó. Deus escolheu Moisés para levar o povo embora, e mandou ele dizer ao faraó: Deixe o meu povo ir!');
  if (!alive(tk)) return;
  hop(far); fala(far, 'Está bem! Vão embora daqui!');
  await narrate('Depois de muitas pragas, o faraó finalmente deixou o povo sair.');
  if (!alive(tk)) return; fase = 'levar'; count('0/4');
  await mission('Passe com o Moisés perto das famílias para elas irem atrás dele, e leve todos para fora do Egito!');
}

/* ---------- 2. A NUVEM E O FOGO (Deus guia o povo no deserto) ---------- */
async function sceneDeserto(tk) {
  sfxMoises(); ground = { top: 600, bottom: 695 };
  makeMoises(520, 655); cajadoMoises(); walkMax = () => WW - 220; davi.onTap = moisesDiz;
  const povo = POVO_M.map(([img, h], i) => { const p = gente(img, h, 380 - i * 90, 640 + (i % 2) * 30); p.onTap = povoDiz; return p; });
  const F = filaPovo(tk, povo); povo.forEach(p => F.fila.push(p));
  const PARADAS = [1150, 1850, 2550]; let passo = 0, fase = 'intro', andando = false;
  const col = gente('colunanuvem', 380, PARADAS[0], 560, { z: -300 }); col.el.classList.add('glow');
  TICKERS.push(now => { col.el.style.translate = `0 ${(Math.sin(now / 600) * 10).toFixed(1)}px`; });
  col.onTap = it => { SFX.play('anjo'); sparkle(it.x, it.y - 200, 5); };
  const noite = tinta('#1d2a66');
  arrowTo = () => fase === 'seguir' && !andando ? col.x : null;
  TICKERS.push(() => { if (fase === 'seguir' && !andando && Math.abs(davi.x - col.x) < 200) chegou(); });
  async function chegou() {
    andando = true; passo++; count(`${passo}/3`); SFX.play('c' + (passo + 1)); sparkle(col.x, col.y - 260, 6);
    if (passo === 1) { davi.say('Deus vai na frente!', 1500); await col.flyTo(PARADAS[1], 560, 1800, 0); }
    else if (passo === 2) {
      davi.say('Já está ficando de noite!', 1500); noite.style.opacity = .45;
      await col.flyTo(PARADAS[2], 560, 1800, 0); if (!alive(tk)) return;
      col.el.style.backgroundImage = `url(${IMG}obj_colunafogo.webp)`; Object.assign(col, sized('colunafogo', 380)); col.z = 4400; col.place(); // fogo acima da tinta da noite (brilha no escuro) SFX.play('anjo'); sparkle(col.x, col.y - 200, 10);
      await narrate('E quando chegou a noite, a nuvem virou uma coluna de fogo, para iluminar o caminho!');
    } else { return fim(); }
    if (alive(tk)) andando = false;
  }
  async function fim() {
    fase = 'fim'; count(''); davi.walk = null; davi.say('Obrigado, meu Deus!', 1500);
    await narrate('Deus nunca deixou o povo sozinho: de dia, ia na frente numa coluna de nuvem; de noite, numa coluna de fogo.');
    if (!alive(tk)) return;
    await mission('Deus levou o povo até a beira do Mar Vermelho.');
    if (alive(tk)) showNext(() => goScene(2));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('O povo andou pelo deserto. E Deus ia na frente deles, mostrando o caminho, numa coluna de nuvem!');
  if (!alive(tk)) return; fase = 'seguir'; count('0/3');
  await mission('Leve o Moisés e o povo atrás da nuvem!');
}

/* ---------- 3. O MAR SE ABRE (os carros do faraó chegam; Moisés levanta o cajado) ---------- */
async function scenePraia(tk) {
  sfxMoises(); ground = { top: 600, bottom: 695 }; const BEIRA = 900; camMode = 0; // câmera parada: carro, povo e mar na mesma tela
  const mar = marQueAbre(BEIRA - 20, WW + 40, 0);
  makeMoises(700, 655); cajadoMoises(); walkMax = () => BEIRA - 100; davi.onTap = moisesDiz;
  const povo = POVO_M.map(([img, h], i) => { const p = gente(img, h, 420 + i * 75, 625 + (i % 2) * 45); p.onTap = povoDiz; return p; });
  let fase = 'intro', ergueu = 0, ocupado = false;
  davi.onTap = async () => {
    if (fase !== 'erguer' || ocupado) return moisesDiz();
    if (davi.x < BEIRA - 260) { davi.say('Vou até a beira do mar!', 1300); davi.walkTo(BEIRA - 140, 655); return; }
    ocupado = true; davi.walk = null; davi.flip = 1; ergueu++; count(`${ergueu}/3`); arrowTo = null;
    SFX.play('vento'); if (ergueu === 1) davi.say('Senhor, abre o caminho!', 1600);
    davi.play(ergue, 1900); await mar.anima((ergueu - 1) / 3, ergueu / 3, 1700, tk); if (!alive(tk)) return;
    SFX.play('onda'); ocupado = false;
    if (ergueu === 3) aberto();
  };
  async function aberto() {
    fase = 'fim'; count(''); sparkle(BEIRA + 400, 300, 12); SFX.play('win'); walkMax = () => WW - 200; camFollow();
    for (const p of povo) hop(p); fala(povo[1], 'O mar se abriu!');
    await narrate('Deus mandou um vento muito forte a noite inteira, e o mar se abriu em dois! A água ficou em pé, como uma parede, e no meio apareceu um caminho seco!');
    if (!alive(tk)) return;
    await mission('Agora é atravessar!');
    if (alive(tk)) showNext(() => goScene(3));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('O povo chegou na beira do Mar Vermelho. Mas o faraó mudou de ideia e mandou os carros do exército atrás deles!');
  if (!alive(tk)) return;
  const carro = gente('carro', 230, -260, 610, { z: -200 }); SFX.play('cavalos');
  await carro.flyTo(110, 610, 1600, 0); if (!alive(tk)) return; dust(200, 610, 5);
  for (const p of povo) hop(p); fala(povo[0], 'Socorro! O exército vem aí!');
  await wait(1400); if (!alive(tk)) return;
  davi.say('Não tenham medo! Deus vai lutar por nós!', 2200);
  const col = gente('colunanuvem', 360, 300, 120, { z: -150 }); col.el.style.opacity = '.92';
  await col.flyTo(290, 600, 1400, -60); if (!alive(tk)) return; sparkle(290, 360, 6);
  await narrate('A coluna de nuvem foi para trás do povo e ficou entre eles e o exército, para proteger o povo de Deus.');
  if (!alive(tk)) return; fase = 'erguer'; count('0/3'); arrowTo = () => davi.x < BEIRA - 260 ? BEIRA - 140 : null;
  await mission('Deus disse: Moisés, levante o seu cajado sobre o mar! Leve o Moisés até a beira e toque nele 3 vezes.');
}

/* ---------- 4. NO MEIO DO MAR (atravessar pelo chão seco) ---------- */
async function sceneTravessia(tk) {
  sfxMoises(); ground = { top: 605, bottom: 680 };
  makeMoises(520, 650); cajadoMoises(); walkMax = () => WW - 230; davi.onTap = moisesDiz;
  const povo = POVO_M.map(([img, h], i) => { const p = gente(img, h, 380 - i * 90, 635 + (i % 2) * 28); p.onTap = povoDiz; return p; });
  const F = filaPovo(tk, povo); povo.forEach(p => F.fila.push(p));
  // peixinhos espiando dentro da parede de água
  let vistos = 0;
  const peixes = [[700, 400, 'peixinho'], [1250, 360, 'peixinho2'], [1800, 420, 'peixinho'], [2350, 380, 'peixinho2']].map(([x, y, img], i) => {
    const pe = new Item(IMG + 'obj_' + img + '.webp', { x, y, w: 90, h: 60, drag: false, z: -250 }); pe.i = i;
    TICKERS.push(now => { pe.el.style.translate = `${(Math.sin(now / 700 + i) * 30).toFixed(1)}px ${(Math.cos(now / 500 + i) * 8).toFixed(1)}px`; });
    pe.onTap = it => { SFX.play('pop'); sparkle(it.x, it.y - 30, 4); if (!it.visto) { it.visto = true; vistos++; } davi.say(sorteia(['Olha o peixinho!', 'Oi, peixinho!', 'Que lindo!']), 1100); };
    return pe;
  });
  let feito = false;
  TICKERS.push(() => { if (!feito && davi.x >= walkMax() - 50) fim(); });
  arrowTo = () => feito ? null : WW - 240;
  async function fim() {
    feito = true; arrowTo = null; davi.walk = null; SFX.play('win'); sparkle(davi.x, davi.y - 260, 8); for (const p of povo) hop(p);
    await narrate('Todo o povo atravessou o mar pisando no chão seco, sem molhar os pés! Ninguém ficou para trás.');
    if (!alive(tk)) return;
    await mission('Chegaram do outro lado!');
    if (alive(tk)) showNext(() => goScene(4));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('O povo entrou no meio do mar, pelo caminho seco. De um lado e do outro, a água ficava de pé, como um muro!');
  if (!alive(tk)) return;
  await mission('Leve o Moisés e o povo até o outro lado do mar. Toque nos peixinhos na água!');
}

/* ---------- 5. DO OUTRO LADO (o mar fecha; Miriã e o povo cantam) ---------- */
async function sceneOutroLado(tk) {
  sfxMoises(); ground = { top: 600, bottom: 695 }; const BEIRA = 760;
  const mar = marQueAbre(-40, BEIRA + 20, 1);
  makeMoises(BEIRA + 170, 655); cajadoMoises(); walkMax = () => WW - 200; davi.onTap = moisesDiz; davi.flip = -1;
  const povo = POVO_M.map(([img, h], i) => { const p = gente(img, h, 1150 + i * 150, 630 + (i % 2) * 40); p.onTap = povoDiz; return p; });
  let fase = 'intro', dancou = 0;
  davi.onTap = async () => {
    if (fase !== 'fechar') return moisesDiz();
    fase = 'fechando'; davi.walk = null; davi.flip = -1; arrowTo = null; SFX.play('onda');
    davi.play(ergue, 2200); await mar.anima(1, 0, 2000, tk); if (!alive(tk)) return;
    SFX.play('onda'); shake();
    await narrate('O mar voltou para o seu lugar, e o exército do faraó nunca mais pôde correr atrás do povo de Deus. Deus salvou o seu povo!');
    if (!alive(tk)) return; festa();
  };
  async function festa() {
    const mi = gente('miria', 235, WW + 120, 640); await mi.flyTo(1050, 640, 1300, 30); if (!alive(tk)) return;
    mi.onTap = it => { SFX.play('tamborim'); hop(it); };
    SFX.play('tamborim'); hop(mi); fala(mi, 'Cantem ao Senhor, porque ele é maravilhoso!');
    await narrate('Miriã, a irmã de Moisés, pegou o tamborim, e todo o povo cantou e dançou de alegria!');
    if (!alive(tk)) return; fase = 'dancar'; count('0/4');
    for (const p of povo) p.onTap = it => {
      SFX.play('tamborim'); it.el.animate([{ translate: '0 0' }, { translate: '0 -40px' }, { translate: '0 0' }, { translate: '0 -24px' }, { translate: '0 0' }], { duration: 700 });
      sparkle(it.x, it.y - it.h, 5); if (fase !== 'dancar' || it.dancou) return; it.dancou = true; dancou++; count(`${dancou}/4`);
      fala(it, ['Deus é forte!', 'Aleluia!', 'Obrigada, Senhor Deus!', 'Deus nos salvou!'][dancou - 1]);
      if (dancou === 4) fim();
    };
    await mission('Toque nas pessoas para elas dançarem com a Miriã!');
  }
  async function fim() {
    fase = 'fim'; count(''); await wait(900); if (!alive(tk)) return;
    SFX.play('win'); davi.play((k, t) => ({ upperL: 140 + Math.sin(t * 10) * 12, upperR: -130 - Math.sin(t * 10) * 12, foreL: 15, foreR: -25, jump: Math.abs(Math.sin(k * Math.PI * 4)) * 30 }), 1800);
    davi.say('O Senhor lutou por nós!', 2000);
    await narrate('Deus abriu um caminho no meio do mar! Quando a gente tem medo, podemos confiar: Deus luta por nós.');
    if (!alive(tk)) return;
    await mission('Deus abre caminho onde não tem caminho.');
    if (alive(tk)) showNext(() => theEnd());
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Quando o último do povo chegou do outro lado, os soldados do faraó entraram no caminho do mar, atrás deles.');
  if (!alive(tk)) return; fase = 'fechar'; arrowTo = () => fase === 'fechar' ? davi.x : null;
  await mission('Deus disse: Moisés, estenda o cajado de novo sobre o mar! Toque no Moisés.');
}
