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
// CAMINHADA DO POVO (15/12/2026, usuário: 'todas as pessoas devem ter movimento de caminhada natural'): folhas de 8 quadros do Gemini,
// perfil virado para a direita (brincar_imgtool folha_grade.js 4 2). Parado = desenho de frente; andando = folha.
const FOLHAS_POVO = { povo1: { src: 'obj_povo1_andar.webp', n: 8, fw: 175, fh: 343, passo: 20 }, povo2: { src: 'obj_povo2_andar.webp', n: 8, fw: 169, fh: 323, passo: 18 },
  povo3: { src: 'obj_povo3_andar.webp', n: 8, fw: 181, fh: 334, passo: 18 }, povo4: { src: 'obj_povo4_andar.webp', n: 8, fw: 186, fh: 340, passo: 16 },
  miria: { src: 'obj_miria_andar.webp', n: 8, fw: 258, fh: 370, passo: 20 } };
// DANÇA DA ÉPOCA (15/12/2026, usuário: 'movimentos de dança baseados em danças típicas da época'): roda hebraica de alegria (Êxodo 15:20)
// — passo de lado, pé cruzado, pulinho, palmas, mãos para o alto; Miriã com o tamborim. 6 quadros do Gemini (folha_manchas.js).
const DANCAS = { povo1: [273, 389], povo2: [268, 396], povo3: [261, 368], povo4: [266, 399], miria: [271, 387] };
function andaPovo(it, dx, now, on) {
  const F = FOLHAS_POVO[it.kind];
  if (!F || it.dancando) return andaVisual(it, dx, now, on);
  if (on) {
    if (!it.folha) { it.parado = { w: it.w, bg: it.el.style.backgroundImage }; it.h0 = it.h; Object.assign(FOLHAS_ANDAR, { ['p_' + it.kind]: F }); usaFolha(it, 'p_' + it.kind); }
    clearTimeout(it.paraT); it.paraT = null; andaVisual(it, dx, now, true);
  } else if (it.folha && !it.paraT) it.paraT = setTimeout(() => { // parou de verdade: volta ao desenho de frente
    if (!it.el.isConnected || !it.folha) return; it.folha = null; it.paraT = null; it.w = it.parado.w; it.el.style.backgroundImage = it.parado.bg; it.el.style.backgroundSize = ''; it.el.style.backgroundPosition = ''; it.el.style.transform = ''; it.place();
  }, 260);
}
async function danca(it, tk, voltas = 2) {
  const D = DANCAS[it.kind]; if (!D || it.dancando) return; it.dancando = true; clearTimeout(it.paraT);
  const ant = { w: it.w, h: it.h, bg: it.el.style.backgroundImage, sz: it.el.style.backgroundSize, pos: it.el.style.backgroundPosition, tr: it.el.style.transform };
  it.h = Math.round(ant.h * 1.12); it.w = Math.round(it.h * D[0] / D[1]); it.el.style.transform = '';
  Object.assign(it.el.style, { backgroundImage: `url(${IMG}obj_${it.kind}_danca.webp)`, backgroundSize: '600% 100%' }); it.place();
  for (let v = 0; v < voltas && alive(tk) && it.el.isConnected; v++) for (let q = 0; q < 6; q++) { it.el.style.backgroundPosition = `${q * 20}% 0`; if (q === 0 || q === 3) SFX.play(it.kind === 'miria' ? 'tamborim' : 'pop'); await wait(170); if (!alive(tk)) break; }
  if (!it.el.isConnected) return;
  it.w = ant.w; it.h = ant.h; Object.assign(it.el.style, { backgroundImage: ant.bg, backgroundSize: ant.sz, backgroundPosition: ant.pos, transform: ant.tr }); it.place(); it.dancando = false;
}
const comPasso = (img, h, x, y, o) => { const p = gente(img, h, x, y, o); p.kind = img; return p; };

window.EXTRA_STORIES = Object.assign(window.EXTRA_STORIES || {}, {
  moises: {
    titulo: 'Moisés e o Mar Vermelho', scenes: [
      { bg: 'egito', ww: 2400, name: 'Saindo do Egito', run: sceneEgito },
      { bg: 'deserto', ww: 2800, name: 'A nuvem e o fogo', run: sceneDeserto },
      { bg: 'praia2', ww: 1800, name: 'O mar se abre', run: scenePraia },
      { bg: 'marmeio', ww: 2800, name: 'No meio do mar', run: sceneTravessia },
      { bg: 'outrolado2', ww: 1800, name: 'Do outro lado', run: sceneOutroLado },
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
  davi.mods.upperL = 6; davi.mods.foreL = 0;
  // CAJADO SEGURO DE VERDADE (pedido 11/12/2026): o cajado solto ao lado da mão aberta saiu. Agora o Moisés é sempre um desenho
  // inteiro do Gemini com o cajado na mão: parado = poses.json moises.cajado quadro 0; andando = moises.andarCajado (6 quadros)
  if (POSES.moises && POSES.moises.cajado && POSES.moises.andarCajado) { davi.poseParado = 'cajado'; davi.andarPadrao = 'andarCajado'; st.el.style.display = 'none'; }
  return st;
}
// poses prontas do Gemini (img/moises_pose_cajado.webp): 0 em pé, 1 levantando, 2 cajado no alto, 3 comemorando
async function cajadoPose(quadros, ms, tk) { davi.walk = null; davi.setPose('cajado'); for (const q of quadros) { davi.poseFrame(q); await wait(ms); if (!alive(tk)) return; } }
const cajadoSolta = () => { if (davi && davi.posing === 'cajado') davi.setPose(null); };
// o povo segue o Moisés pelo rastro dele (como os animais do Noé)
function filaPovo(tk, povo, opts = {}) {
  const fila = [], trail = [];
  if (davi) for (let x = davi.x - 900; x <= davi.x; x += 6) trail.push({ x, y: davi.y }); // rastro inicial atrás dele: quem já começa na fila fica em fila, não amontoado
  const junta = it => { if (fila.includes(it)) return; fila.push(it); hop(it); SFX.play('pop'); if (opts.onJoin) opts.onJoin(it, fila.length); };
  for (const p of povo) {
    p.drag = true; p.onPick = () => { const i = fila.indexOf(p); if (i >= 0) fila.splice(i, 1); };
    p.onDrop = (o, pt) => { o.y = clamp(o.y, ground.top + 20, 700); o.place(); if (Math.abs(pt.x - davi.x) < 220) junta(o); };
  }
  // ponto do rastro a D px do Moisés, medidos pelo caminho (contar quadros espalhava a fila quando ele era arrastado depressa ou o aparelho era lento)
  const ponto = D => { let d = 0; for (let i = trail.length - 1; i > 0; i--) { const a = trail[i], b = trail[i - 1], l = Math.hypot(a.x - b.x, a.y - b.y); if (d + l >= D) { const k = (D - d) / l; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } d += l; } return trail[0]; };
  TICKERS.push((now, dt) => {
    if (!davi) return;
    const last = trail[trail.length - 1]; if (!last || Math.hypot(davi.x - last.x, davi.y - last.y) > 6) trail.push({ x: davi.x, y: davi.y }); if (trail.length > 900) trail.shift();
    if (!opts.parado || !opts.parado()) for (const it of povo) if (!it.dragging && !fila.includes(it) && Math.abs(it.x - davi.x) < 140 && Math.abs(it.y - davi.y) < 90) junta(it);
    // TODOS PARADOS JUNTOS (21/12/2026, usuário: 'o povo fica andando pra trás... não precisa ficar continuamente andando'): a largura do desenho
    // andando é diferente da do parado, e usar a largura do momento mudava o lugar na fila e fazia todo mundo ir e voltar sem fim. Agora a largura
    // é a do desenho parado, e quem parou só volta a andar quando o Moisés anda de novo.
    const lider = !!davi.walk || (davi.held && now - (davi.heldT || 0) < 160);
    let acc = 80;
    fila.forEach((it, i) => {
      const larg = it.w0 || (it.w0 = it.parado ? it.parado.w : it.w);
      acc += larg * .55; const atras = acc; acc += larg * .3;
      if (it.dragging) return;
      const p = ponto(atras); if (!p) return;
      const dx = p.x - it.x, k = Math.min(1, dt * 5), anda = Math.abs(dx) > (lider ? 1.2 : 14); // Moisés parou: só completa o passo e para
      if (!lider && !anda) { andaPovo(it, 0, now, false); it.place(); return; }
      it.x += dx * k; it.y += (p.y + (i % 2 ? 14 : -6) - it.y) * k; andaPovo(it, dx * k, now + i * 70, anda); it.place(); // passada (folha de passos ou balanço), não pulinho
    });
  });
  return { fila, junta, trail };
}
// O MAR QUE ABRE (refeito 15/12/2026, usuário: 'essa forma de ver o mar está muito esquisita, refaça tudo com o Gemini').
// Duas pinturas do Gemini do MESMO lugar: o fundo da cena é o mar calmo (bg_praia2 / bg_outrolado2 = espelhado) e por cima vem
// o mar aberto (parede de água com peixes + caminho seco). A pintura aberta aparece por uma "frente" que anda do lado da praia
// para o fundo do mar com a borda inclinada: a parede vai subindo e o caminho vai secando ao mesmo tempo, com borrifos na frente.
// k 0..1 (0 = calmo, 1 = aberto); espelho = praia à direita (outro lado). devolve { set(k), anima(k0, k1, ms, tk) }
function marQueAbre(espelho = false, aberto = 0) {
  const W = WW, G = 500, RAMPA = 320, X0 = 480, X1 = W + RAMPA + 40;
  const mar = new Item(IMG + (espelho ? 'obj_mar_aberto_esq.webp' : 'obj_mar_aberto.webp'), { x: W / 2, y: 716, w: W, h: 716, drag: false, z: -696 }); // zIndex 20: atrás de todo mundo
  mar.el.style.pointerEvents = 'none';
  const px = v => (espelho ? W - v : v).toFixed(0) + 'px';
  let frente = X0;
  function set(k) {
    frente = lerp(X0, X1, k); const f0 = Math.max(0, frente - RAMPA);
    mar.el.style.opacity = Math.min(1, k * 8).toFixed(2);
    const B = espelho ? '100%' : '0';
    mar.el.style.clipPath = `polygon(${B} 0, ${px(f0)} 0, ${px(frente)} ${G}px, ${px(frente)} 100%, ${B} 100%)`;
  }
  async function anima(k0, k1, ms, tk) {
    const t0 = performance.now(); let gota = 0;
    while (alive(tk)) {
      const t = performance.now(), k = Math.min(1, (t - t0) / ms); set(lerp(k0, k1, ease(k)));
      const fx = espelho ? W - frente : frente;
      if (t > gota && k < 1 && fx > -50 && fx < W + 50) { gota = t + 140; sparkle(fx + (Math.random() - .5) * 120, 250 + Math.random() * 220, 3); }
      if (k >= 1) break; await new Promise(requestAnimationFrame);
    }
  }
  set(aberto); return { set, anima, mar, frenteX: () => (espelho ? W - frente : frente) }; // frenteX: onde está a frente da água agora (22/12/2026)
}
// CARRO DO FARAÓ ANDANDO (22/12/2026): vinha com flyTo, cavalo e rodas congelados. Agora o cavalo GALOPA (8 quadros do Gemini, brincar_imgtool/carro8.js),
// a roda da frente gira, levanta poeira atrás e freia no fim. A folha é uma camada dentro do carro: o carro não muda de lugar nem de tamanho.
const GALOPE = { src: 'obj_carro_andar.webp?v=1', n: 8, fw: 296, fh: 268, chao: 258, im: null }; // chao: onde a roda toca o chão na folha
async function carroAnda(c, x, y, ms, tk) {
  if (!GALOPE.im) { GALOPE.im = new Image(); GALOPE.im.src = IMG + GALOPE.src; }
  await Promise.race([GALOPE.im.decode().catch(() => { }), wait(4000)]); if (!alive(tk) || !c.el.isConnected) return;
  const G = GALOPE, eg = c.h / G.chao, cav = div('', c.el), fundo = c.el.style.backgroundImage;
  Object.assign(cav.style, { position: 'absolute', left: 0, top: 0, width: G.fw * eg + 'px', height: G.fh * eg + 'px', pointerEvents: 'none', background: `url(${IMG}${G.src}) 0 0 / ${G.n * 100}% 100%` }); c.el.style.backgroundImage = 'none';
  const x0 = c.x, y0 = c.y, esc = c.h / 262, lado = c.h * .266, t0 = performance.now(); let po = 0, som = 0;
  const roda = div('', c.el); Object.assign(roda.style, { position: 'absolute', left: '10.5%', top: '83.3%', width: lado + 'px', height: lado + 'px', margin: `${-lado / 2}px 0 0 ${-lado / 2}px`, borderRadius: '50%', opacity: 0, transition: 'opacity .25s', pointerEvents: 'none',
    background: 'radial-gradient(circle, #c98f63 0 9%, #5b3a1c 10% 12%, transparent 13%), repeating-conic-gradient(#5b3a1c 0 2deg, #dcb78a 3deg 9deg, #5b3a1c 10deg 12deg, rgba(196,164,122,.92) 14deg 43deg, #5b3a1c 45deg)' });
  c.el.style.transformOrigin = '45% 100%'; requestAnimationFrame(() => { roda.style.opacity = 1; });
  while (alive(tk) && c.el.isConnected) {
    const t = performance.now() - t0, k = Math.min(1, t / ms), e = k < .7 ? k * 1.1765 : 1 - Math.pow(1 - k, 2) * 1.961; // corre e freia
    c.x = lerp(x0, x, e); c.y = lerp(y0, y, e); c.place();
    const d = Math.abs(c.x - x0), ph = d / (34 * esc), forca = Math.min(1, (1 - k) * 4);
    cav.style.backgroundPosition = `${(Math.floor(d / (23 * esc)) % G.n) / (G.n - 1) * 100}% 0`;
    c.el.style.translate = `0 ${(-Math.abs(Math.sin(ph)) * 3 * esc * forca).toFixed(1)}px`; c.el.style.rotate = (Math.sin(ph) * .8 * forca).toFixed(2) + 'deg';
    roda.style.transform = `scaleX(.62) rotate(${(d / (lado / 2) * 57.3).toFixed(0)}deg)`;
    if (t > po && k < .9) { po = t + 170; dust(c.x - c.w * .3, c.y + 12, 2); } if (t > som && k < .7) { som = t + 1000; SFX.play('cavalos'); }
    if (k >= 1) break; await new Promise(requestAnimationFrame);
  }
  c.el.style.backgroundImage = fundo; cav.remove(); c.el.style.translate = ''; c.el.style.rotate = ''; roda.style.opacity = 0; setTimeout(() => roda.remove(), 300);
}
const POVO_M = POVO_TAM; // tamanhos únicos no brincar.js
const povoDiz = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Para onde vamos?', 'Deus está com a gente!', 'Estamos livres!'])); };

/* ---------- 1. SAINDO DO EGITO (o povo segue o Moisés para fora) ---------- */
async function sceneEgito(tk) {
  sfxMoises(); ground = { top: 595, bottom: 695 };
  const far = gente('farao', 330, 330, 640); far.onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Hunf! Eu mando aqui!', 'Vão logo!', 'Eu sou o faraó!'])); };
  makeMoises(640, 655); cajadoMoises(); walkMax = () => WW - 200; davi.onTap = moisesDiz;
  const POS = [[1050, 640], [1400, 670], [1760, 630], [2050, 665]];
  const povo = POVO_M.map(([img, h], i) => { const p = comPasso(img, h, POS[i][0], POS[i][1]); p.onTap = povoDiz; return p; });
  for (const p of povo) p.onTap = it => { povoDiz(it); if (fase === 'levar' && !F.fila.includes(it)) vaiPerto(it, 100, false); };
  let fase = 'intro', feito = false;
  const F = filaPovo(tk, povo, { parado: () => fase === 'intro', onJoin: (it, n) => { count(`${n}/4`); if (n === 4) AJUDA.nova('Passe com o Moisés perto das famílias para elas irem atrás dele, e leve todos para fora do Egito!', WW - 220); /* contagem cheia, mas ainda falta sair */ davi.say(['Venham todos comigo!', 'Vamos sair do Egito!', 'Deus vai na frente!', 'Todos juntos!'][n - 1], 1300); } });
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
  davi.tchau(1600);
  await narrate('O povo de Deus vivia no Egito e era escravo do faraó. Deus escolheu Moisés para levar o povo embora, e mandou ele dizer ao faraó: Deixe o meu povo ir!');
  if (!alive(tk)) return;
  hop(far); fala(far, 'Está bem! Vão embora daqui!');
  await narrate('Depois de muitas pragas, o faraó finalmente deixou o povo sair.');
  if (!alive(tk)) return; fase = 'levar'; count('0/4');
  await mission('Passe com o Moisés perto das famílias para elas irem atrás dele, e leve todos para fora do Egito!');
}

/* ---------- 2. A NUVEM E O FOGO (Deus guia o povo no deserto) ---------- */
async function sceneDeserto(tk) {
  sfxMoises(); ground = { top: 600, bottom: 695 }; const PARADAS = [1150, 1850, 2550]; let col = null;
  makeMoises(520, 655); cajadoMoises(); walkMax = () => (col ? col.x : PARADAS[0]) - 185; davi.onTap = moisesDiz; // 22/12/2026: nunca passa da coluna (ficava escondido atrás do fogo); Deus vai na frente
  const povo = POVO_M.map(([img, h], i) => { const p = comPasso(img, h, 380 - i * 90, 640 + (i % 2) * 30); p.onTap = povoDiz; return p; });
  const F = filaPovo(tk, povo); povo.forEach(p => F.fila.push(p));
  let passo = 0, fase = 'intro', andando = false;
  col = gente('colunanuvem', 380, PARADAS[0], 560, { z: -300 }); col.el.classList.add('glow');
  TICKERS.push(now => { col.el.style.translate = `0 ${(Math.sin(now / 600) * 10).toFixed(1)}px`; });
  col.onTap = it => { SFX.play('anjo'); sparkle(it.x, it.y - 200, 5); if (fase === 'seguir' && !andando) vaiPerto(it, 185, false); };
  const noite = tinta('#1d2a66');
  arrowTo = () => fase === 'seguir' && !andando ? col.x : null;
  TICKERS.push(() => { if (fase === 'seguir' && !andando && Math.abs(davi.x - col.x) < 200) chegou(); });
  async function chegou() {
    andando = true; passo++; count(`${passo}/3`); SFX.play('c' + (passo + 1)); sparkle(col.x, col.y - 260, 6);
    if (passo === 1) { davi.say('Deus vai na frente!', 1500); await col.flyTo(PARADAS[1], 560, 1800, 0); }
    else if (passo === 2) {
      davi.say('Já está ficando de noite!', 1500); noite.style.opacity = .45;
      await col.flyTo(PARADAS[2], 560, 1800, 0); if (!alive(tk)) return;
      viraFogo(col, tk); // fogo acima da tinta da noite (brilha no escuro) SFX.play('anjo'); sparkle(col.x, col.y - 200, 10);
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

// COLUNA DE FOGO (15/12/2026, usuário: 'esse fogo precisa melhorar, está muito ruim'): 4 quadros do Gemini em fundo preto
// (brincar_imgtool fogo_folha.js: alpha = brilho), trocando como chama de verdade, misturados em "screen" (só clareia: brilha na noite),
// com um halo laranja pulsando por trás e fagulhas subindo. A nuvem "acende" de baixo para cima e vira fogo.
const FOGO = { src: 'obj_colunafogo_anim2.webp', n: 4, fw: 233, fh: 673 };
function viraFogo(col, tk) {
  const H = 470, Wf = Math.round(H * FOGO.fw / FOGO.fh);
  const halo = div('', layer); Object.assign(halo.style, { position: 'absolute', width: '520px', height: '640px', borderRadius: '50%', pointerEvents: 'none', background: 'radial-gradient(closest-side, rgba(255,190,80,.75), rgba(255,120,30,.35) 45%, rgba(255,90,0,0) 100%)', mixBlendMode: 'screen', zIndex: 4399 });
  const fogo = new Item(IMG + FOGO.src, { x: col.x, y: col.y + 10, w: Wf, h: H, drag: false, z: 4400 });
  Object.assign(fogo.el.style, { backgroundSize: `${FOGO.n * 100}% 100%`, backgroundPosition: '0% 0', filter: 'saturate(1.5) contrast(1.15) drop-shadow(0 0 14px rgba(255,140,30,.95)) drop-shadow(0 0 30px rgba(255,90,0,.6))', clipPath: 'inset(100% 0 0 0)', transition: 'clip-path 1.4s ease-out' });
  requestAnimationFrame(() => { fogo.el.style.clipPath = 'inset(-40% -60% 0 -60%)'; }); setTimeout(() => { fogo.el.style.transition = ''; fogo.el.style.clipPath = 'none'; }, 1500); // sem recorte depois de acender (o brilho em volta não fica quadrado)
  col.el.style.transition = 'opacity 1.2s'; col.el.style.opacity = '0'; fogo.onTap = col.onTap;
  let q = 0, prox = 0, faisca = 0;
  TICKERS.push(now => {
    if (!fogo.el.isConnected) return; fogo.x = col.x; fogo.place();
    halo.style.left = (fogo.x - 260) + 'px'; halo.style.top = (fogo.y - H / 2 - 320) + 'px'; halo.style.opacity = (.75 + Math.sin(now / 170) * .12 + Math.sin(now / 53) * .05).toFixed(2);
    if (now > prox) { q = (q + 1 + (Math.random() < .25 ? 1 : 0)) % FOGO.n; fogo.el.style.backgroundPosition = `${(q / (FOGO.n - 1) * 100).toFixed(2)}% 0`; prox = now + 90 + Math.random() * 60; }
    fogo.el.style.scale = `${(1 + Math.sin(now / 230) * .02).toFixed(3)} ${(1 + Math.sin(now / 310) * .025).toFixed(3)}`;
    if (now > faisca) { faisca = now + 160; const f = div('', layer); const x0 = fogo.x + (Math.random() - .5) * Wf * .6, y0 = fogo.y - H * (.2 + Math.random() * .6);
      Object.assign(f.style, { position: 'absolute', left: x0 + 'px', top: y0 + 'px', width: '7px', height: '7px', borderRadius: '50%', background: '#ffd27a', boxShadow: '0 0 8px #ffae3c', zIndex: 4401, pointerEvents: 'none', mixBlendMode: 'screen' });
      f.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 60}px,-${120 + Math.random() * 120}px)`, opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => f.remove(); }
  });
  CLEANUP.push(() => halo.remove()); SFX.play('anjo'); sparkle(col.x, col.y - 200, 10);
  return fogo;
}

/* ---------- 3. O MAR SE ABRE (os carros do faraó chegam; Moisés levanta o cajado) ---------- */
async function scenePraia(tk) {
  sfxMoises(); ground = { top: 600, bottom: 695 }; const BEIRA = 780; camMode = 0; // câmera parada: carro, povo e mar na mesma tela
  const mar = marQueAbre(false, 0);
  // CENA VISTA DE MAIS LONGE (21/12/2026, usuário: 'os israelitas são gigantes perto da carruagem'): Moisés e povo a 62% do tamanho,
  // e o carro com o faraó na mesma escala deles (cabeça do faraó ~ cabeça do povo)
  const LONGE = .62;
  makeMoises(655, 668, Math.round(290 * LONGE)); davi.walkSpeed = 150; cajadoMoises(); walkMax = () => BEIRA - 90; davi.onTap = moisesDiz;
  const povo = POVO_M.map(([img, h], i) => { const p = comPasso(img, Math.round(h * LONGE), 398 + i * 62, 628 + (i % 2) * 30); p.onTap = povoDiz; return p; });
  let fase = 'intro', ergueu = 0, ocupado = false;
  davi.onTap = async () => {
    if (fase !== 'erguer' || ocupado) return moisesDiz();
    if (davi.x < BEIRA - 260) { davi.say('Vou até a beira do mar!', 1300); davi.walkTo(BEIRA - 140, 655); return; }
    ocupado = true; davi.walk = null; davi.flip = 1; ergueu++; count(`${ergueu}/3`); arrowTo = null;
    SFX.play('vento'); if (ergueu === 1) davi.say('Senhor, abre o caminho!', 1600);
    await cajadoPose(ergueu === 1 ? [0, 1, 2] : [1, 2], 160, tk); if (!alive(tk)) return;
    await mar.anima((ergueu - 1) / 3, ergueu / 3, 1700, tk); if (!alive(tk)) return; davi.poseFrame(1); await wait(160); cajadoSolta();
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
  const carro = gente('carro', 262, -260, 640, { z: -200 });
  await carroAnda(carro, 102, 640, 2300, tk); if (!alive(tk)) return; dust(180, 640, 5);
  for (const p of povo) hop(p); fala(povo[0], 'Socorro! O exército vem aí!');
  await wait(1400); if (!alive(tk)) return;
  davi.say('Não tenham medo! Deus vai lutar por nós!', 2200);
  // 22/12/2026: a nuvem tapava a cabeça do cavalo e encostava no povo; agora cabe no vão entre os dois
  const col = gente('colunanuvem', 290, 290, 120, { z: -150 }); col.el.style.opacity = '.92';
  await col.flyTo(287, 610, 1400, -60); if (!alive(tk)) return; sparkle(287, 400, 6);
  await narrate('A coluna de nuvem foi para trás do povo e ficou entre eles e o exército, para proteger o povo de Deus.');
  if (!alive(tk)) return; fase = 'erguer'; count('0/3'); arrowTo = () => davi.x < BEIRA - 260 ? BEIRA - 140 : null;
  await mission('Deus disse: Moisés, levante o seu cajado sobre o mar! Leve o Moisés até a beira e toque nele 3 vezes.');
}

/* ---------- 4. NO MEIO DO MAR (atravessar pelo chão seco) ---------- */
async function sceneTravessia(tk) {
  sfxMoises(); ground = { top: 605, bottom: 680 };
  makeMoises(520, 650); cajadoMoises(); walkMax = () => WW - 230; davi.onTap = moisesDiz;
  const povo = POVO_M.map(([img, h], i) => { const p = comPasso(img, h, 380 - i * 90, 635 + (i % 2) * 28); p.onTap = povoDiz; return p; });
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
  sfxMoises(); ground = { top: 600, bottom: 695 }; const BEIRA = 900;
  const mar = marQueAbre(true, 1);
  // 22/12/2026: vaga entre o Moisés (1010) e o povo (a partir de 1400) para a Miriã dançar sem ficar espremida; o Moisés fica na beira, sem entrar no mar nem nessa vaga
  ground.topAt = x => clamp(600 + (1290 - x) * .2, 600, 670); // areia molhada: o chão começa mais embaixo perto da água
  makeMoises(BEIRA + 110, 668); cajadoMoises(); walkMin = () => BEIRA + 70; walkMax = () => BEIRA + 140; davi.onTap = moisesDiz; davi.flip = -1; camLook(880);
  const povo = POVO_M.map(([img, h], i) => { const p = comPasso(img, h, 1395 + i * 98, 630 + (i % 2) * 40); p.onTap = povoDiz; return p; });
  let fase = 'intro', dancou = 0;
  davi.onTap = async () => {
    if (fase !== 'fechar') return moisesDiz();
    fase = 'fechando'; davi.walk = null; davi.flip = -1; arrowTo = null; SFX.play('onda');
    await cajadoPose([0, 1, 2], 160, tk); if (!alive(tk)) return; if (carro) engole(); await mar.anima(1, 0, 2000, tk); if (!alive(tk)) return; cajadoSolta();
    SFX.play('onda'); shake();
    await narrate('O mar voltou para o seu lugar, e o exército do faraó nunca mais pôde correr atrás do povo de Deus. Deus salvou o seu povo!');
    if (!alive(tk)) return; festa();
  };
  // O EXÉRCITO NO CAMINHO DO MAR (22/12/2026, Êxodo 14:23-28): a narração falava dos soldados e não aparecia ninguém, então o mar fechava sobre nada.
  // Um carro pequeno, ao longe, entra pelo caminho seco; quando a água chega nele some na espuma, sem mostrar ninguém ferido.
  let carro = null;
  async function perseguem() { await wait(2300); if (!alive(tk)) return; const x0 = Math.max(0, 880 - W / 2) - 90; carro = gente('carro', 150, x0, 556, { z: -300 }); await carroAnda(carro, 740, 560, Math.max(1800, (740 - x0) * 5), tk); }
  async function engole() {
    while (alive(tk) && mar.frenteX() < carro.x - 200) await new Promise(requestAnimationFrame); if (!alive(tk)) return;
    carro.el.style.transition = 'opacity .45s'; carro.el.style.opacity = 0; for (let i = 0; i < 3; i++) { splashAt(carro.x - 60 + i * 60, 500 - (i % 2) * 40); await wait(130); if (!alive(tk)) return; } await wait(400); if (alive(tk)) carro.remove();
  }
  async function festa() {
    // Miriã chega ANDANDO (folha de passos) e depois dança com o tamborim sem parar
    // 22/12/2026: entra pela FRENTE do povo (y 700) e para na vaga; antes cruzava as pessoas e ficava espremida. Usa a caminhada única do jogo
    camLook(1330); Object.assign(FOLHAS_ANDAR, { miria: FOLHAS_POVO.miria });
    const mi = comPasso('miria', 305, WW + 120, 700);
    await caminha(mi, 1212, 694, { tk, v: 250 }); if (!alive(tk)) return; await wait(250); if (!alive(tk)) return;
    mi.onTap = it => { SFX.play('tamborim'); danca(it, tk, 1); };
    (async () => { while (alive(tk) && mi.el.isConnected) { await danca(mi, tk, 1); await wait(250); } })();
    SFX.play('tamborim'); hop(mi); fala(mi, 'Cantem ao Senhor, porque ele é maravilhoso!');
    await narrate('Miriã, a irmã de Moisés, pegou o tamborim, e todo o povo cantou e dançou de alegria!');
    if (!alive(tk)) return; fase = 'dancar'; count('0/4');
    for (const p of povo) p.onTap = it => {
      SFX.play('tamborim'); danca(it, tk, 2).then(() => { if (it.dancou && alive(tk)) (async () => { while (alive(tk) && it.el.isConnected) { await wait(400 + Math.random() * 600); await danca(it, tk, 1); } })(); }); // quem já dançou continua dançando na roda
      sparkle(it.x, it.y - it.h, 5); if (fase !== 'dancar' || it.dancou) return; it.dancou = true; dancou++; count(`${dancou}/4`);
      fala(it, ['Deus é forte!', 'Aleluia!', 'Obrigada, Senhor Deus!', 'Deus nos salvou!'][dancou - 1]);
      if (dancou === 4) fim();
    };
    await mission('Toque nas pessoas para elas dançarem com a Miriã!');
  }
  async function fim() {
    fase = 'fim'; count(''); await wait(900); if (!alive(tk)) return;
    SFX.play('win'); davi.setPose('cajado'); davi.poseFrame(3); davi.play((k) => ({ jump: Math.abs(Math.sin(k * Math.PI * 4)) * 30 }), 1800).then(() => cajadoSolta());
    davi.say('O Senhor lutou por nós!', 2000);
    await narrate('Deus abriu um caminho no meio do mar! Quando a gente tem medo, podemos confiar: Deus luta por nós.');
    if (!alive(tk)) return;
    await mission('Deus abre caminho onde não tem caminho.');
    if (alive(tk)) showNext(() => theEnd());
  }
  await wait(400); if (!alive(tk)) return;
  const vindo = perseguem();
  await narrate('Quando o último do povo chegou do outro lado, os soldados do faraó entraram no caminho do mar, atrás deles.');
  if (!alive(tk)) return; await vindo;
  if (!alive(tk)) return; fase = 'fechar'; arrowTo = () => fase === 'fechar' ? davi.x : null;
  await mission('Deus disse: Moisés, estenda o cajado de novo sobre o mar! Toque no Moisés.');
}
