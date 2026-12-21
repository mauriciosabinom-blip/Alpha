/* =========================================================
   WORLD BIBLE — JONAS E O GRANDE PEIXE (4 cenas)
   Carregado depois do arca.js e ANTES do brincar.js (mesmo esquema: só registra
   a história e a lista de imagens; as cenas usam o que o brincar.js define).
   O jogador é a variável davi (aqui, o Jonas, feito por makeJonas).
   ========================================================= */
'use strict';
window.ARCA_OBJS = (window.ARCA_OBJS || []).concat(['barco', 'barco2', 'caixa', 'jarro', 'saco', 'peixe', 'tubarao', 'tubarao_boca', 'peixinho', 'peixinho2', 'marinheiro', 'marinheiro_medo', 'marinheiro2', 'marinheiro2_medo', 'marinheiro3', 'marinheiro4', 'marinheiro5', 'marinheiro3_medo', 'marinheiro4_medo', 'marinheiro5_medo', 'jonas_medo', 'povo1', 'povo2', 'povo3', 'povo4']);

// barco (fração da imagem obj_barco): altura do convés e faixa do convés (x0, x1)
// BARCO MAIOR (16/12/2026, usuário: 'a carga está ficando fora do barco... esse barco pode ser bem maior para caber a carga e os
// marinheiros, para que eles não fiquem um na frente do outro' + 'nem todos respeitam a física, Jonas está voando'): navio novo do
// Gemini (obj_barco2.webp 1148x756, brincar_imgtool raw/barco_longo.png) com o convés RETO de ponta a ponta. Todo mundo pisa no
// mesmo convés: RAIL = topo da amurada da frente (fração x, fração y), medido na imagem; o convés útil vai de x .08 a .92.
const BARCO = { x0: .08, x1: .92, rail: [[.035, .725], [.087, .735], [.261, .762], [.436, .772], [.61, .772], [.784, .763], [.871, .755], [.941, .734], [.967, .701]] };
// Tamanho do povo (obj_povo1..4) igual em todas as histórias: topo da cabeça do adulto ~ altura do herói (290); povo3 é o menino.
var POVO_TAM = [['povo1', 330], ['povo2', 305], ['povo3', 215], ['povo4', 320]];
const POVO = POVO_TAM;

window.EXTRA_STORIES = Object.assign(window.EXTRA_STORIES || {}, {
  jonas: {
    titulo: 'Jonas e o Grande Peixe', scenes: [
      { bg: 'porto', ww: 2800, name: 'O barco', run: scenePorto },
      { bg: 'tempestade', ww: 2300, name: 'A tempestade', run: sceneTempestade },
      { bg: 'barriga', ww: 1800, name: 'Dentro do peixe', run: sceneBarriga },
      { bg: 'fundomar', ww: 2600, name: 'O grande peixe', run: scenePeixe },
      { bg: 'praiajonas', ww: 1500, name: 'A praia', run: scenePraiaJonas },
      { bg: 'ninive', ww: 2400, name: 'Nínive', run: sceneNinive },
    ], fim: { h1: 'Deus nos dá uma nova chance.', verso: '"Na minha angústia clamei ao Senhor, e ele me respondeu."', ref: 'Jonas 2:2', perguntas: ['O que o Jonas fez quando estava dentro do peixe?', 'Por que Deus perdoou o povo de Nínive?'] },
  },
});

/* ---------- sons do mar ---------- */
function sfxJonas() {
  if (typeof sfxArca === 'function') sfxArca(); // trovão, batida, etc.
  if (SFX.fx.trovao) return; const { tone, noise } = SFX;
  Object.assign(SFX.fx, {
    splash: () => { noise(0, .5, .35, 900, .7); tone(300, 0, .25, 'sine', .12, 90); },
    gulp: () => { tone(220, 0, .18, 'sine', .3, 90); tone(160, .2, .25, 'sine', .3, 60); },
    bolha: () => { tone(700 + Math.random() * 500, 0, .09, 'sine', .14, 1400); },
    trovao: () => { noise(0, .22, .55, 2600, .5); noise(.05, .5, .5, 700, .6); noise(.15, 2.8, .5, 110, .7); tone(48, .1, 2.4, 'sine', .35, 28); }, // estalo + ronco longo
    onda: () => { noise(0, 1.3, .22, 500, .5); noise(.3, .9, .12, 1400, .6); },
    buzina: () => { tone(110, 0, .9, 'sawtooth', .08, 105); tone(165, 0, .9, 'sine', .1); },
  });
}

function tempestadeSom() { // vento uivando + ondas batendo no casco
  const v = setInterval(() => { try { SFX.noise(0, 2.2, .09 + Math.random() * .06, 320 + Math.random() * 260, 3); } catch { } }, 1400);
  const o = setInterval(() => { try { SFX.play('onda'); } catch { } }, 2600);
  return { stop: () => { clearInterval(v); clearInterval(o); } };
}

const TUBARAO_BOCA = [.10, .70]; // ponto da boca (fração do desenho obj_tubarao, que olha p/ a esquerda)
/* ---------- ajudantes ---------- */
function barcoAt(x, y, w = 700, z = -200) { // x = centro, y = linha d'água (base do casco)
  const h = Math.round(w * SIZES.barco[1] / SIZES.barco[0]);
  const it = new Item(IMG + 'obj_barco2.webp', { x, y, w, h, drag: false, z }); it.el.style.pointerEvents = 'none'; return it;
}
// y do topo da amurada da frente no x (mundo) dado; deckY = onde ficam os pés (um pouco atrás da amurada = dentro do barco)
function railY(b, x) { const f = clamp((x - (b.x - b.w / 2)) / b.w, BARCO.rail[0][0], BARCO.rail[BARCO.rail.length - 1][0]), R = BARCO.rail;
  let i = 0; while (i < R.length - 2 && f > R[i + 1][0]) i++; const k = (f - R[i][0]) / (R[i + 1][0] - R[i][0]); return b.y - b.h + b.h * lerp(R[i][1], R[i + 1][1], k); }
const deckY = (b, x = b.x, fundo = 0) => railY(b, x) + fundo * b.w / 1148;
// piso = tábuas do convés: a amurada sobe nas pontas, o piso sobe só a metade disso
const pisoY = (b, x = b.x, fundo = 0) => (railY(b, x) + railY(b, b.x)) / 2 + fundo * b.w / 1148;
// amurada da frente (cópia do barco por cima das pessoas, recortada do topo da amurada para baixo): cobre os pés
const clipFrente = () => 'polygon(' + BARCO.rail.map(([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`).join(', ') + ', 100% 70%, 100% 100%, 0 100%, 0 72%)';
const deckX = (b, f) => b.x - b.w / 2 + b.w * (BARCO.x0 + (BARCO.x1 - BARCO.x0) * f);
function splashAt(x, y) { SFX.play('splash'); for (let i = 0; i < 9; i++) { const e = div('gota', fxl); e.style.left = x + (i - 4) * 14 + 'px'; e.style.top = y + 'px'; e.style.setProperty('--dx', (i - 4) * 22 + 'px'); setTimeout(() => e.remove(), 900); } }
function pessoa(img, h, x, y, opts = {}) { const it = new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h), drag: false, ...opts }); return it; }

/* ---------- 1. O BARCO (Jonas foge: carregar o barco e embarcar) ---------- */
async function scenePorto(tk) {
  sfxJonas(); ground = { top: 600, bottom: 655 }; // chão de pedra + cais de madeira (mais embaixo é mar)
  const SHIP = { x: 2190, y: 655 }, CAIS = 1660; // cais de madeira até ~CAIS; depois é mar
  const barco = barcoAt(SHIP.x, SHIP.y, 950, -150);
  // AMURADA DA FRENTE (21/12/2026, usuário: 'marinheiros meio que fora do barco'): cópia do barco recortada do topo da amurada para baixo,
  // por cima de quem está no convés; os pés ficam FUNDO px atrás da amurada (dentro do barco), como na tempestade
  const frente = barcoAt(SHIP.x, SHIP.y, 950, -60); frente.el.style.clipPath = clipFrente(); const FUNDO = -16, noDeck = x => pisoY(barco, x, FUNDO); // pés no MEIO das tábuas do convés (faixa de ~35 px entre a amurada de trás e a da frente): nem em cima da amurada, nem escondidos atrás dela
  TICKERS.push(now => { for (const b of [barco, frente]) b.el.style.translate = `0 ${(Math.sin(now / 700) * 4).toFixed(1)}px`; });
  // NO BARCO (15/12/2026, usuário: 'o Jonas ficou atrás do outro homem'): o marinheiro fica no MEIO do convés (atrás de quem sobe),
  // a carga vai para a popa (direita) e o Jonas sobe por uma PRANCHA até a proa (esquerda), sempre na frente de todos
  const mar1 = pessoa('marinheiro', 285, deckX(barco, .45), noDeck(deckX(barco, .45)), { z: 60 });
  const mar2 = pessoa('marinheiro2', 300, CAIS - 80, 640);
  // +3 MARINHEIROS (15/12/2026, usuário: 'precisamos pelo menos mais uns 3 marinheiros no barco em toda a história'): desenhos novos do
  // Gemini (brincar_imgtool raw/marinheiros3_calmos.png). Um no convés (vai junto com o barco) e dois no cais ajudando.
  const mar3 = pessoa('marinheiro3', 285, deckX(barco, .27), noDeck(deckX(barco, .27)), { z: 58 });
  const mar4 = pessoa('marinheiro4', 292, CAIS - 250, 628), mar5 = pessoa('marinheiro5', 255, 990, 648);
  for (const m of [mar1, mar2, mar3, mar4, mar5]) m.onTap = it => { SFX.play('pop'); hop(it); bubbleAt(it, ['Ôô, marujo!', 'Vamos zarpar!', 'Carga no barco!'][Math.floor(Math.random() * 3)]); };
  makeJonas(300, 650);
  walkMax = () => CAIS - 30;
  davi.onTap = () => { SFX.play('pop'); davi.say(['Eu sou o Jonas!', 'Eu não quero ir para Nínive!', 'Vou para bem longe!'][Math.floor(Math.random() * 3)]); };
  // carga: arrastar até o barco
  const CARGA = [['caixa', 80, 1150, 650], ['jarro', 95, 1260, 615], ['saco', 75, 1370, 655], ['caixa', 80, 1480, 625]];
  let carregadas = 0, vagaC = 0, fase = 'carga'; const noBarco = [];
  CARGA.forEach(([img, h, x, y], i) => {
    const c = solido(new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h) })); c.el.classList.add('glow'); // no cais: o Jonas passa em volta, não por cima
    c.onTap = it => { SFX.play('pop'); hop(it); };
    c.onDrop = async (it, pt) => {
      if (it.got) return;
      if (pt.x > CAIS - 60) {
        it.got = true; it.drag = false; it.el.classList.remove('glow');
        const cx = deckX(barco, .62 + (vagaC++) * .1); await it.flyTo(cx, noDeck(cx), 500, 90); it.z = 50; it.place(); noBarco.push([it, it.x - barco.x]); // carga no convés, na popa, uma ao lado da outra, e vai junto com o barco
        SFX.play('knock'); carregadas++; count(`${carregadas}/4`); hop(mar1); hop(mar3);
        bubbleAt(mar1, ['Obrigado!', 'Mais uma!', 'Isso!', 'Pronto!'][carregadas - 1]);
        if (carregadas === 4 && alive(tk)) embarcar();
      } else { it.y = clamp(it.y, 605, 655); it.place(); }
    };
  });
  async function embarcar() {
    fase = 'embarcar'; count(''); await wait(700); if (!alive(tk)) return;
    arrowTo = () => CAIS - 40;
    await mission('O barco está pronto! Leve o Jonas até o fim do cais.');
  }
  TICKERS.push(() => {
    if (fase !== 'embarcar' || !davi || davi.held || davi.x < CAIS - 70) return;
    fase = 'zarpar'; arrowTo = null; zarpar();
  });
  // prancha do cais até a borda do barco (por cima do casco, por baixo do Jonas)
  const PR = { x0: CAIS - 40, y0: 648, x1: deckX(barco, .03), y1: deckY(barco, deckX(barco, .03), -3) };
  const prancha = new Item(svgUrl(`viewBox="0 0 ${PR.x1 - PR.x0} ${PR.y0 - PR.y1 + 20}"><g stroke="#4a2c14" stroke-width="4" stroke-linecap="round"><line x1="4" y1="${PR.y0 - PR.y1 + 12}" x2="${PR.x1 - PR.x0 - 4}" y2="10" stroke="#4a2c14" stroke-width="22"/><line x1="4" y1="${PR.y0 - PR.y1 + 12}" x2="${PR.x1 - PR.x0 - 4}" y2="10" stroke="#b07a45" stroke-width="15"/></g>`), { x: (PR.x0 + PR.x1) / 2, y: PR.y0 + 8, w: PR.x1 - PR.x0, h: PR.y0 - PR.y1 + 20, drag: false, z: -153 });
  prancha.el.style.pointerEvents = 'none';
  async function zarpar() {
    davi.walk = null; const z0 = davi.zAdd; davi.zAdd = 40; // na frente do marinheiro e da carga
    const vaiAte = (x, y) => new Promise(res => { davi.walk = { x, y, res }; });
    await vaiAte(PR.x0 + 10, PR.y0 - 4); if (!alive(tk)) return; // pé da prancha
    await vaiAte(PR.x1, PR.y1); if (!alive(tk)) return; // sobe a prancha
    await vaiAte(deckX(barco, .11), noDeck(deckX(barco, .11))); if (!alive(tk)) return; // anda até a proa
    davi.walkSprite && davi.walkSprite(false); davi.flip = -1; SFX.play('drop'); walkMax = () => davi.x; davi.zAdd = Math.max(z0 || 0, 40);
    some(prancha, 300); hop(mar1); bubbleAt(mar1, 'Vamos zarpar!'); VOICE.line('Vamos zarpar!');
    await VOICE.lineWait('Vamos zarpar!'); if (!alive(tk)) return; davi.say('Vou para bem longe!', 1500); await VOICE.lineWait('Vou para bem longe!'); if (!alive(tk)) return; SFX.play('buzina'); await wait(600); if (!alive(tk)) return;
    camLook(SHIP.x); const x0 = barco.x, t0 = performance.now(), dx = davi.x - barco.x, dm = mar1.x - barco.x, d3 = mar3.x - barco.x;
    const anda = now => { const k = Math.min(1, (now - t0) / 4500); barco.x = frente.x = x0 + k * k * 900; barco.place(); frente.place(); davi.x = barco.x + dx; mar1.x = barco.x + dm; mar1.place(); for (const [c, d] of noBarco) { c.x = barco.x + d; c.place(); } mar3.x = barco.x + d3; mar3.place(); };
    TICKERS.push(anda);
    await mission('Jonas fugiu num barco para bem longe de Nínive. Mas ninguém consegue se esconder de Deus!');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate('Deus falou com Jonas: vá até a grande cidade de Nínive e diga ao povo que pare de fazer coisas más. Mas Jonas não quis ir! Ele foi para o porto, para fugir num barco para o outro lado.');
  if (!alive(tk) || fase !== 'carga') return; count(carregadas + '/4'); arrowTo = () => fase === 'carga' ? 1300 : null;
  await mission('Ajude os marinheiros a carregar o barco: arraste a carga até o barco.');
}

/* ---------- 2. A TEMPESTADE (jogar a carga no mar; Jonas no mar; o grande peixe) ---------- */
async function sceneTempestade(tk) {
  sfxJonas(); camMode = Math.max(0, (WW - W) / 2); const CX = WW / 2, NY = 600;
  const barco = barcoAt(CX, NY, 1100, 0);
  const mar = div('mar', layer); mar.style.width = WW + 'px'; mar.style.zIndex = 700;
  const chuva = div('chuva', fxl); chuva.style.width = WW + 'px';
  const rs = chuvaSom(), ts = tempestadeSom(); CLEANUP.push(() => { rs.stop(); ts.stop(); });
  const frente = barcoAt(CX, NY, 1100, 220); frente.el.style.clipPath = clipFrente(); // amurada da frente: cobre as pernas
  const FUNDO = -16, FUNDOC = -12; // (21/12/2026, usuário: 'flutuando e pernas cortadas') pés em cima das tábuas, no meio do convés, à vista; // quanto os pés/carga ficam atrás da amurada (px da imagem) // pés no meio do convés (não na amurada de trás)
  // JONAS NO CONVÉS (15/12/2026, usuário: 'braços em posição não convencional, não natural e cortados'): desenho inteiro do Gemini
  // (mãos juntas no peito, com medo: obj_jonas_medo). O boneco articulado só aparece quando ele voa para o mar.
  // o convés do meio é curto (x .28-.72 do barco): a proa e a popa são mais altas (PROA/POPA = quanto sobem). Jonas fica na POPA
  // (direita), de onde é jogado ao mar; bx(f) = x pela largura INTEIRA do barco.
  const PROA = 0, POPA = 0, pe = (x, fu = FUNDO) => pisoY(barco, x, fu); // convés reto: ninguém mais em cima da proa/popa
  const jonas = new Puppet('jonas', { x: deckX(barco, .9), y: pe(deckX(barco, .9)), h: 170, z: 250 }); jonas.flip = -1; jonas.el.style.opacity = '0'; jonas.el.style.pointerEvents = 'none';
  const jonasD = pessoa('jonas_medo', 172, deckX(barco, .9), pe(deckX(barco, .9)), { z: 251 }); jonasD.lift = 0;
  jonasD.onTap = it => { SFX.play('pop'); hop(it); };
  jonas.parts.head.style.backgroundImage = `url(${IMG}jonas_head_medo.webp?v=1)`; jonas.noIdle = true; // rosto com medo só existe nas peças // na tempestade todo mundo está com medo
  // TRIPULAÇÃO: o ruivo e o velho (os do porto) + 3 marinheiros novos, todos com medo; cada um com seu lugar (f) no convés
  const gente = (img, h, x, lift, z = 250) => { const m = pessoa(img, h, x, pe(x), { z }); m.lift = 0; return m; };
  const mari = gente('marinheiro_medo', 172, deckX(barco, .03), 0);
  const velho = gente('marinheiro2_medo', 176, deckX(barco, .75), 0);
  const novos = [gente('marinheiro5_medo', 150, deckX(barco, .21), 0, 249), gente('marinheiro3_medo', 172, deckX(barco, .39), 0, 249), gente('marinheiro4_medo', 176, deckX(barco, .57), 0, 249)];
  const tripul = [mari, velho, ...novos, jonasD];
  for (const m of [mari, velho, ...novos]) m.onTap = it => { SFX.play('pop'); hop(it); bubbleAt(it, sorteia(['Socorro!', 'Que tempestade!', 'Segura firme!'])); };
  let ang = 0, bob = 0, forca = 1, raio = performance.now() + 2000, raios = true;
  // carga no convés: balança junto com o barco
  const CARGA = [['caixa', 62, .12], ['jarro', 74, .3], ['saco', 58, .48], ['caixa', 62, .66], ['jarro', 74, .83]]; // entre as pessoas, nunca atrás delas // nenhuma atrás das pessoas (o saco ficava preso atrás do marinheiro)
  const cargas = CARGA.map(([img, h, f]) => { const c = new Item(IMG + 'obj_' + img + '.webp', { x: deckX(barco, f), y: pe(deckX(barco, f), FUNDOC), ...sized(img, h), z: 320 }); c.f = f; c.el.classList.add('glow'); return c; });
  TICKERS.push(now => {
    const t = now / 1000; bob = Math.sin(t * 1.7) * 14 * forca; ang = Math.sin(t * 1.2) * 4.5 * forca;
    for (const b of [barco, frente]) { b.el.style.translate = `0 ${bob.toFixed(1)}px`; b.el.style.rotate = ang.toFixed(2) + 'deg'; }
    const rad = ang * Math.PI / 180, dy = x => (x - barco.x) * Math.sin(rad) + bob;
    for (const c of cargas) if (!c.got && !c.dragging) { c.x = deckX(barco, c.f); c.y = pe(c.x, FUNDOC) + dy(c.x); c.place(); }
    for (const m of tripul) if (!m.solto && m.el.isConnected) { m.y = pe(m.x) - (m.lift || 0) + dy(m.x); m.place(); }
    if (jogam && jogam.el.isConnected) { jogam.y = pe(jogam.x) + dy(jogam.x); jogam.place(); }
    if (!jonas.gone) { jonas.y = pe(jonas.x) + dy(jonas.x); }
    if (raios && now > raio) { raio = now + 4000 + Math.random() * 4500; flash(); SFX.play('trovao'); }
  });
  let jogadas = 0, jogam = null;
  for (const c of cargas) {
    c.onTap = it => { SFX.play('knock'); hop(it); };
    c.onDrop = async (it, pt) => {
      if (it.got) return;
      const fora = pt.x < barco.x - barco.w * .42 || pt.x > barco.x + barco.w * .42 || pt.y > NY + 20;
      if (!fora) return; // solta de volta no convés (o ticker reposiciona)
      it.got = true; it.drag = false; it.el.classList.remove('glow');
      await it.flyTo(it.x + (it.x < barco.x ? -60 : 60), NY + 90, 450, 40); splashAt(it.x, NY + 40); it.remove();
      jogadas++; count(`${jogadas}/5`);
      if (jogadas === 5 && alive(tk)) culpa();
    };
  }
  async function culpa() {
    count(''); await wait(600); if (!alive(tk)) return;
    hop(jonasD); bubbleAt(jonasD, 'A culpa é minha!'); VOICE.line('A culpa é minha!'); await VOICE.lineWait('A culpa é minha!'); if (!alive(tk)) return;
    await narrate('Mas a tempestade não parava. Então Jonas disse: a culpa é minha, eu fugi de Deus! Joguem-me no mar, e o mar vai se acalmar.');
    if (!alive(tk)) return;
    // 1) os marinheiros jogam o Jonas no mar (para a direita do barco)
    const LX = barco.x + barco.w / 2 + 130, MAR = 570; // onde ele cai / linha d'água
    camMode = clamp(LX + 330 - W / 2, 0, WW - W);
    // OS MARINHEIROS JOGAM O JONAS JUNTOS (15/12/2026): o ruivo e o velho vão até ele e entram os quadros do Gemini
    // (obj_jonas_jogam: 0 levantam, 1 balançam para trás, 2 balançam para frente, 3 soltam, 4 = 3 sem o Jonas).
    // No quadro 3 o Jonas sai da folha e continua o voo como boneco, do mesmo ponto, até cair no mar.
    const JJ = { n: 5, fw: 397, fh: 374, k: 172 / 277, jx: 301, jy: 100, cx: 150 };
    const anda = (m, x1, ms, l1 = m.lift || 0) => new Promise(res => { const x0 = m.x, l0 = m.lift || 0, t0 = performance.now(); const tick = () => { if (!alive(tk)) return res(); const k = Math.min(1, (performance.now() - t0) / ms); m.x = lerp(x0, x1, ease(k)); m.lift = lerp(l0, l1, ease(k)); m.el.style.translate = `0 ${(-Math.abs(Math.sin(k * Math.PI * 4)) * 8).toFixed(1)}px`; if (k >= 1) { m.el.style.translate = ''; return res(); } requestAnimationFrame(tick); }; tick(); });
    const JW = Math.round(JJ.fw * JJ.k), JH = Math.round(JJ.fh * JJ.k), jx0 = jonasD.x + (JW / 2 - JJ.cx * JJ.k);
    SFX.play('step'); await Promise.all([anda(mari, jx0 - JW * .3, 1100, POPA), anda(velho, jx0 + JW * .22, 600)]); if (!alive(tk)) return;
    jogam = new Item(IMG + 'obj_jonas_jogam.webp', { x: jx0, y: jonasD.y, w: JW, h: JH, drag: false, z: 252 });
    Object.assign(jogam.el.style, { backgroundSize: `${JJ.n * 100}% 100%`, backgroundPosition: '0% 0', pointerEvents: 'none' });
    const quadro = i => { jogam.el.style.backgroundPosition = `${(i / (JJ.n - 1) * 100).toFixed(2)}% 0`; };
    for (const m of [mari, velho, jonasD]) m.el.style.visibility = 'hidden';
    for (const [q, ms] of [[0, 450], [1, 300], [2, 220], [1, 300], [2, 200]]) { quadro(q); if (q === 2) SFX.play('vento'); await wait(ms); if (!alive(tk)) return; }
    quadro(3); await wait(90); if (!alive(tk)) return;
    // o boneco assume o voo no lugar onde o Jonas está no quadro 3
    jonas.x = jogam.x - JW / 2 + JJ.jx * JJ.k; jonas.y = jogam.y - JH + JJ.jy * JJ.k + 70; jonas.rootRot = 30; jonas.place(); jonas.el.style.opacity = '1';
    quadro(4); jonasD.remove();
    jonas.gone = true; jonas.say('Aaaah!', 1100); VOICE.lineWait('Aaaah!');
    setTimeout(() => { if (!alive(tk) || !jogam) return; mari.x = jogam.x - JW * .26; velho.x = jogam.x + JW * .08; for (const m of [mari, velho]) m.el.style.visibility = ''; jogam.remove(); jogam = null; }, 1300);
    { const x0 = jonas.x, y0 = jonas.y, h0 = jonas.h, t0 = performance.now();
      while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 1100), e = k * k * (3 - 2 * k);
        jonas.x = x0 + (LX - x0) * k; jonas.y = y0 + (MAR + 72 - y0) * e - Math.sin(k * Math.PI) * 60; jonas.h = h0 - 25 * e; jonas.rootRot = 30 + Math.sin(k * Math.PI) * 40 - 30 * k;
        if (k >= 1) break; await new Promise(requestAnimationFrame); } }
    if (!alive(tk)) return;
    // 2) Jonas no mar: só a cabeça e os ombros de fora, balançando nas ondas
    jonas.rootRot = 0; jonas.zAdd = -120; splashAt(LX, MAR + 5); splashAt(LX + 30, MAR - 5);
    const JY = MAR + 72; let boiando = true;
    TICKERS.push(now => { if (boiando) { jonas.y = JY + Math.sin(now / 380) * 6 * forca; jonas.rootRot = Math.sin(now / 520) * 6; } });
    const socorro = setInterval(() => { if (boiando) { jonas.socorro(1200); } }, 2600); CLEANUP.push(() => clearInterval(socorro));
    await wait(500); jonas.say('Socorro!', 1600); jonas.socorro(1200); await Promise.all([VOICE.lineWait('Socorro!'), wait(1200)]); if (!alive(tk)) return;
    // 3) a sombra do grande peixe (tubarão-baleia) chega por baixo d'água
    const SW = 640, SH = Math.round(SW * SIZES.tubarao[1] / SIZES.tubarao[0]);
    const sombra = new Item(IMG + 'obj_tubarao.webp', { x: WW + SW, y: MAR + 75 + SH / 2, w: SW, h: SH, drag: false, z: 0 });
    Object.assign(sombra.el.style, { filter: 'brightness(0) blur(2px)', opacity: .45, zIndex: 710 });
    let sombraNada = true;
    TICKERS.push(now => { if (!sombraNada) return; sombra.el.style.zIndex = 710; sombra.el.style.translate = `0 ${(Math.sin(now / 600) * 8).toFixed(1)}px`; });
    const fala = narrate('Mas Deus não abandonou Jonas: ele mandou um peixe enorme!');
    await sombra.flyTo(LX + (W >= 1100 ? 420 : 260), sombra.y, 2600, 0); if (!alive(tk)) return;
    await fala; if (!alive(tk)) return;
    let piscaS = true; TICKERS.push(now => { if (piscaS) sombra.el.style.opacity = (.5 + Math.sin(now / 260) * .12).toFixed(2); }); // pulsa: dá pra tocar
    let foi = false;
    sombra.onTap = async it => {
      if (foi) return; foi = true; count(''); sombraNada = false; piscaS = false;
      // a sombra afunda para pegar impulso...
      it.el.style.transition = 'opacity .6s, translate .6s'; it.el.style.opacity = 0; it.el.style.translate = '0 60px'; SFX.play('bolha');
      await wait(650); if (!alive(tk)) return; it.remove();
      // 4) ...e o tubarão-baleia salta de boca aberta e engole o Jonas!
      await salto(); if (!alive(tk)) return;
      // 5) o mar se acalma
      raios = false; rs.stop(); ts.stop(); chuva.style.transition = 'opacity 2s'; chuva.style.opacity = '0';
      const t1 = performance.now(); TICKERS.push(now => { forca = Math.max(.15, 1 - (now - t1) / 2500); });
      for (const k of ['far', 'mid', 'near']) { BGL[k].style.transition = 'filter 2.5s'; BGL[k].style.filter = 'brightness(1.4) saturate(1.3)'; }
      CLEANUP.push(() => { for (const k of ['far', 'mid', 'near']) BGL[k].style.filter = ''; });
      mar.style.transition = 'filter 2.5s'; mar.style.filter = 'brightness(1.3) saturate(1.25)';
      for (const [m, img] of [[mari, 'marinheiro'], [velho, 'marinheiro2'], [novos[0], 'marinheiro5'], [novos[1], 'marinheiro3'], [novos[2], 'marinheiro4']]) if (m.el.isConnected) m.el.style.backgroundImage = `url(${IMG}obj_${img}.webp)`; // os marinheiros se acalmam também
      await narrate('Os marinheiros jogaram Jonas no mar, e o grande peixe engoliu ele! Na mesma hora, o mar se acalmou.');
      if (!alive(tk)) return;
      await mission('O grande peixe engoliu o Jonas! Lá dentro, Jonas estava vivo e seguro.');
      if (alive(tk)) showNext(() => goScene(2));
    };
    async function salto() {
      // salto de golfinho: o focinho sai da água ao lado do Jonas (do lado de fora, longe do barco), o corpo sobe na vertical,
      // faz a parábola no ar para a esquerda, abre a boca e desce de cima para baixo engolindo o Jonas, e mergulha inteiro.
      // O desenho olha para a ESQUERDA (sem espelhar). Fica num "aquário" recortado na linha d'água: na frente do barco,
      // e o que está debaixo d'água simplesmente não aparece (nada de peixe atravessando o casco).
      const BOCA = TUBARAO_BOCA, ox = (BOCA[0] - .5) * SW, oy = (BOCA[1] - .5) * SH;
      const aq = div('', layer); Object.assign(aq.style, { position: 'absolute', left: 0, top: 0, width: WW + 'px', height: (MAR - 2) + 'px', overflow: 'hidden', zIndex: 950, pointerEvents: 'none' });
      const tb = div('', aq); Object.assign(tb.style, { position: 'absolute', width: SW + 'px', height: SH + 'px', backgroundImage: `url(${IMG}obj_tubarao.webp)`, backgroundSize: '100% 100%' });
      CLEANUP.push(() => aq.remove());
      const P = W >= 1100 ? [[LX + 420, MAR + 90], [LX + 390, MAR - 310], [LX + 240, MAR - 200], [LX, MAR + 40]] // tela larga (celular deitado): arco largo, cai em ~45° (o rabo não sai por cima)
        : [[LX + 260, MAR + 90], [LX + 250, MAR - 330], [LX + 160, MAR - 230], [LX, MAR + 40]]; // tela mais quadrada (iPad): arco estreito, para o rabo não sair pela direita;
      const bez = (t, i) => { const u = 1 - t; return u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]; };
      const poe = (mx, my, dx, dy) => { // boca em (mx,my), indo na direção (dx,dy)
        const th = Math.atan2(-dy, -dx), c = Math.cos(th), s = Math.sin(th);
        const cx = mx - (ox * c - oy * s), cy = my - (ox * s + oy * c);
        tb.style.left = (cx - SW / 2) + 'px'; tb.style.top = (cy - SH / 2) + 'px'; tb.style.transform = `rotate(${th}rad)`;
      };
      const img = n => { tb.style.backgroundImage = `url(${IMG}obj_${n}.webp)`; };
      const JH = () => [jonas.x, jonas.y - jonas.h * .62]; // cabeça do Jonas (boiando)
      let comeu = false, fora = false, aberta = false, mx = 0, my = 0, dx = 0, dy = -1; const t0 = performance.now(), MS = 2000;
      SFX.play('onda');
      while (alive(tk)) {
        const k = Math.min(1, (performance.now() - t0) / MS), t = k;
        mx = bez(t, 0); my = bez(t, 1);
        dx = bez(Math.min(1, t + .01), 0) - bez(Math.max(0, t - .01), 0); dy = bez(Math.min(1, t + .01), 1) - bez(Math.max(0, t - .01), 1);
        poe(mx, my, dx, dy);
        if (!fora && my < MAR) { fora = true; splashAt(mx, MAR); splashAt(mx + 40, MAR + 8); SFX.play('splash'); }
        if (!aberta && t > .42) { aberta = true; img('tubarao_boca'); SFX.play('bolha'); } // lá no alto abre a boca
        const [jx, jy] = JH();
        if (!comeu && t > .6 && Math.hypot(mx - jx, my - jy) < 60 + jonas.h * .25) { // nhoc! de cima para baixo
          comeu = true; boiando = false; jonas.remove(); SFX.play('gulp'); sparkle(jx, jy - 10, 10); splashAt(jx, MAR);
          setTimeout(() => img('tubarao'), 140);
        }
        if (k >= 1) break; await new Promise(requestAnimationFrame);
      }
      if (!alive(tk)) return;
      if (!comeu) { comeu = true; boiando = false; jonas.remove(); SFX.play('gulp'); img('tubarao'); } // segurança
      // continua mergulhando reto até o rabo sumir na água
      splashAt(mx, MAR); splashAt(mx - 60, MAR + 8); splashAt(mx + 60, MAR + 4);
      const L = Math.hypot(dx, dy), vx = dx / L, vy = dy / L, x1 = mx, y1 = my, t1 = performance.now();
      while (alive(tk)) { const k = Math.min(1, (performance.now() - t1) / 650); poe(x1 + vx * k * (SW + 80), y1 + vy * k * (SW + 80), dx, dy); if (k >= 1) break; await new Promise(requestAnimationFrame); }
      splashAt(LX, MAR); aq.remove(); await wait(500);
    }
    await mission('Toque no grande peixe!');
  }
  await wait(500); if (!alive(tk)) return;
  await narrate('Mas Deus mandou um vento muito forte, e veio uma grande tempestade! O barco balançava, e os marinheiros ficaram com medo.');
  if (!alive(tk) || jogadas >= 5) return; count(jogadas + '/5');
  await mission('Jogue a carga no mar para o barco ficar mais leve: arraste para fora do barco!');
}

/* ---------- 3. DENTRO DO PEIXE (escuro; Jonas ora e a barriga do peixe vai clareando) ---------- */
async function sceneBarriga(tk) {
  sfxJonas(); ground = { top: 600, bottom: 660 }; camMode = 0;
  makeJonas(W / 2, 640); walkMax = () => W - 200;
  const escuro = div('escuro', fxl); escuro.style.width = WW + 'px'; CLEANUP.push(() => escuro.remove());
  let orou = 0;
  const bolhaId = setInterval(() => { const e = div('bolha', fxl); e.style.left = (200 + Math.random() * (W - 400)) + 'px'; e.style.top = '640px'; setTimeout(() => e.remove(), 2200); }, 700); CLEANUP.push(() => clearInterval(bolhaId));
  // SETA DE AJUDA (15/12/2026, usuário: "se a criança demorar para tocar no Jonas de novo, a narração deve ajudar ou ter uma flecha"):
  // depois de ~6 s sem tocar, uma seta pula em cima do Jonas e o narrador repete a missão
  const seta = div('', fxl); seta.textContent = '⬇'; Object.assign(seta.style, { position: 'absolute', fontSize: '64px', color: '#ffd35c', textShadow: '0 0 10px #000, 0 0 18px #ffd35c', pointerEvents: 'none', display: 'none', animation: 'setaPula .7s ease-in-out infinite alternate', zIndex: 6000 }); CLEANUP.push(() => seta.remove());
  if (!document.getElementById('setaPulaCss')) { const st = document.createElement('style'); st.id = 'setaPulaCss'; st.textContent = '@keyframes setaPula{from{translate:0 0}to{translate:0 18px}}'; document.head.appendChild(st); }
  let ultimoToque = performance.now(), lembrou = 0;
  TICKERS.push(now => {
    if (!davi || orou >= 3 || !davi.podeOrar) { seta.style.display = 'none'; return; }
    if (now - ultimoToque > 6000) { seta.style.display = 'block'; seta.style.left = (davi.x - 24) + 'px'; seta.style.top = (davi.y - davi.h - 90) + 'px';
      if (now - ultimoToque > 6000 && lembrou < 2 && now - (seta.lembrou || 0) > 9000) { seta.lembrou = now; lembrou++; mission('Toque no Jonas para ele orar a Deus.'); } }
  });
  davi.onTap = async () => {
    ultimoToque = performance.now(); seta.style.display = 'none';
    if (orou >= 3 || !davi.podeOrar) { davi.say('Está escuro aqui!', 1200); return; }
    davi.podeOrar = false; orou++; SFX.play('c' + (orou + 1)); escuro.style.opacity = (1 - orou / 3 * .85).toFixed(2);
    davi.say(['Senhor, me perdoa!', 'Eu vou obedecer!', 'Obrigado por cuidar de mim!'][orou - 1], 1700);
    sparkle(davi.x, davi.y - 260, 6); count(orou + '/3');
    davi.walk = null; davi.setPose('orar'); for (const q of [0, 1, 2]) { davi.poseFrame(q); await wait(230); if (!alive(tk)) return; } // pose pronta (de joelhos, mãos juntas), igual à do Daniel
    await wait(1100); if (!alive(tk)) return; for (const q of [1, 0]) { davi.poseFrame(q); await wait(200); if (!alive(tk)) return; } davi.setPose(null);
    if (!alive(tk)) return; davi.podeOrar = true; ultimoToque = performance.now();
    if (orou === 3) {
      await narrate('Deus ouviu a oração de Jonas!'); if (!alive(tk)) return;
      await mission('Jonas orou e pediu perdão, e Deus ouviu. Agora o peixe vai nadar até a praia!');
      if (alive(tk)) showNext(() => goScene(3));
    }
  };
  await wait(400); if (!alive(tk)) return;
  await narrate('Jonas ficou dentro do grande peixe três dias e três noites. Lá dentro, Jonas orou a Deus e pediu perdão.');
  if (!alive(tk)) return; davi.podeOrar = true; ultimoToque = performance.now(); count('0/3');
  await mission('Toque no Jonas para ele orar a Deus.');
}

/* ---------- 4. O GRANDE PEIXE (nada até a praia e põe o Jonas na areia) ---------- */
async function scenePeixe(tk) {
  sfxJonas(); davi = null; const PRAIA = WW - 420;
  const PX = sized('tubarao', 250), peixe = new Item(IMG + 'obj_tubarao.webp', { x: 380, y: 470, ...PX, drag: false, z: 600 });
  peixe.el.style.transform = 'scaleX(-1)'; // a imagem olha para a esquerda; aqui nada para a direita
  const alvo = { x: peixe.x, y: peixe.y }; let nadando = false, chegou = false, segue = true;
  TICKERS.push(now => {
    const d = Math.hypot(alvo.x - peixe.x, alvo.y - peixe.y), v = 6.5;
    if (nadando && d > 4) { peixe.x += (alvo.x - peixe.x) / d * Math.min(v, d); peixe.y += (alvo.y - peixe.y) / d * Math.min(v, d); }
    peixe.el.style.translate = `0 ${(Math.sin(now / 420) * 9).toFixed(1)}px`; peixe.place();
    if (segue) camMode = clamp(peixe.x - W * .42, 0, WW - W);
    if (nadando && !chegou && peixe.x > PRAIA - 80) { chegou = true; praia(); }
  });
  // peixinhos e bolhas para brincar
  const vivos = [];
  for (let i = 0; i < 7; i++) {
    const img = i % 2 ? 'peixinho' : 'peixinho2', f = new Item(IMG + 'obj_' + img + '.webp', { x: 700 + i * ((PRAIA - 900) / 6), y: 260 + (i * 97) % 330, ...sized(img, 60), drag: false, z: 500 });
    f.vx = (i % 3 ? 1 : -1) * (.6 + Math.random() * .6); f.el.style.transform = f.vx > 0 ? 'scaleX(-1)' : '';
    f.onTap = it => { SFX.play('bolha'); it.vx *= -3; it.el.style.transform = it.vx > 0 ? 'scaleX(-1)' : ''; bolhas(it.x, it.y - 20, 4); };
    vivos.push(f);
  }
  TICKERS.push(() => { for (const f of vivos) { f.x += f.vx; if (Math.abs(f.vx) > 1.4) f.vx *= .97; if ((f.x < 200 && f.vx < 0) || (f.x > PRAIA - 100 && f.vx > 0)) { f.vx = -f.vx; f.el.style.transform = f.vx > 0 ? 'scaleX(-1)' : ''; } /* só vira se estiver indo para fora (antes travava tremendo na borda) */ f.place(); } });
  function bolhas(x, y, n = 5) { for (let i = 0; i < n; i++) { const e = div('bolha', fxl); e.style.left = x + (Math.random() - .5) * 60 + 'px'; e.style.top = y + 'px'; e.style.animationDelay = (i * .12) + 's'; setTimeout(() => e.remove(), 2200); } }
  const bolhaId = setInterval(() => bolhas(peixe.x + PX.w * .4, peixe.y - PX.h * .7, 2), 1600); CLEANUP.push(() => clearInterval(bolhaId));
  peixe.onTap = () => { SFX.play('bolha'); bolhas(peixe.x, peixe.y - 80, 4); };
  function toque(e) { if (!nadando) return; const it = e.target.closest('.item'); if (it && it !== peixe.el) return; const p = toStage(e.clientX, e.clientY); alvo.x = clamp(p.x, 200, PRAIA + 40); alvo.y = clamp(p.y, 230, 600); }
  stage.addEventListener('pointerdown', toque); CLEANUP.push(() => stage.removeEventListener('pointerdown', toque));
  async function praia() { // no fim do fundo do mar o peixe vai subindo, subindo... até a superfície (próxima cena: a praia vista de cima d'água)
    arrowTo = null; count(''); segue = true; alvo.x = peixe.x + 260; alvo.y = -320; bolhas(peixe.x, peixe.y - 60, 8); SFX.play('bolha');
    await wait(1700); if (!alive(tk)) return;
    goScene(4);
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Deus mandou o peixe nadar até a praia.'); if (!alive(tk)) return;
  nadando = true; arrowTo = () => PRAIA;
  await mission('Leve o grande peixe até a praia: toque na água para onde ele deve nadar.');
}

/* ---------- 5. A PRAIA (o peixe chega na superfície, na beira da praia, e cospe o Jonas na areia) ---------- */
async function scenePraiaJonas(tk) {
  sfxJonas(); davi = null; camMode = 0; ground = { top: 600, bottom: 690 };
  // peixe no mar (lado esquerdo do cenário), um pouco longe: só a parte de cima aparece acima da água
  const AGUA = 478, SW = 520, SH = Math.round(SW * SIZES.tubarao[1] / SIZES.tubarao[0]), FX = 250;
  const aq = div('', layer); Object.assign(aq.style, { position: 'absolute', left: 0, top: 0, width: WW + 'px', height: AGUA + 'px', overflow: 'hidden', zIndex: 600, pointerEvents: 'none' });
  const pe = div('', aq); Object.assign(pe.style, { position: 'absolute', width: SW + 'px', height: SH + 'px', left: (FX - SW / 2) + 'px', backgroundImage: `url(${IMG}obj_tubarao.webp)`, backgroundSize: '100% 100%', transform: 'scaleX(-1)', transformOrigin: '50% 60%', transition: 'rotate .35s' });
  // espuma/ondinha na linha d'água, por cima do corte do peixe (para não parecer um recorte reto)
  const esp = div('', layer); Object.assign(esp.style, { position: 'absolute', left: (FX - SW / 2 - 60) + 'px', top: (AGUA - 16) + 'px', width: (SW + 120) + 'px', height: '40px', zIndex: 601, pointerEvents: 'none', backgroundSize: '100% 100%', backgroundImage: 'url(' + svgUrl('viewBox="0 0 640 40" preserveAspectRatio="none"><path fill="#62b9e0" opacity=".92" d="M0,22 Q40,8 80,18 T160,18 T240,16 T320,18 T400,16 T480,18 T560,16 T640,20 L640,40 L0,40Z"/><path fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" d="M10,20 Q40,8 80,18 T160,18 T240,16 T320,18 T400,16 T480,18 T560,16 T630,20"/>') + ')' });
  esp.style.maskImage = esp.style.webkitMaskImage = 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)';
  CLEANUP.push(() => { aq.remove(); esp.remove(); });
  let py = AGUA + 40, boia = true; const PY = AGUA - SH * .55; // fica com uns 55% do corpo acima d'água
  TICKERS.push(now => { if (boia) pe.style.top = (py + Math.sin(now / 500) * 5).toFixed(1) + 'px'; });
  // alvo de toque (o div do peixe está num recorte sem clique)
  const alvo = div('', layer); Object.assign(alvo.style, { position: 'absolute', left: (FX - SW / 2) + 'px', top: (AGUA - SH * .6) + 'px', width: SW + 'px', height: (SH * .8) + 'px', zIndex: 4000, cursor: 'pointer' });
  CLEANUP.push(() => alvo.remove());
  // o peixe chega à superfície
  { const t0 = performance.now(), y0 = py; while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 1200), e = 1 - (1 - k) * (1 - k); py = y0 + (PY - y0) * e; if (k >= 1) break; await new Promise(requestAnimationFrame); } }
  if (!alive(tk)) return; splashAt(FX, AGUA); splashAt(FX + 120, AGUA + 6); pe.classList.add('glow');
  let cuspiu = false;
  alvo.onclick = alvo.onpointerdown = async () => {
    if (cuspiu) return; cuspiu = true; pe.classList.remove('glow'); count('');
    // abre a boca virando para cima e PTUI! o Jonas voa e cai na areia
    pe.style.rotate = '-18deg'; pe.style.backgroundImage = `url(${IMG}obj_tubarao_boca.webp)`; SFX.play('bolha'); await wait(380); if (!alive(tk)) return;
    // BOCA: no desenho fica em (9%, 71%); com o peixe espelhado e girado -18° em torno de (50%, 60%) ela vai para (bx, by)
    const ang = -18 * Math.PI / 180, vx = SW * (.91 - .5), vy = SH * (.71 - .6);
    const bx = FX + vx * Math.cos(ang) - vy * Math.sin(ang), by = (PY + SH * .6) + vx * Math.sin(ang) + vy * Math.cos(ang);
    // o Jonas aparece PEQUENININHO dentro da boca (na frente do peixe), espera um instante e é arremessado, crescendo até o tamanho normal
    const H0 = 34, Y0 = by + H0 * .45;
    const jonas = new Puppet('jonas', { x: bx, y: Y0, h: 1, z: 700 }); jonas.zAdd = 700;
    { const t0 = performance.now(); while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 260); jonas.h = Math.max(1, H0 * k); if (k >= 1) break; await new Promise(requestAnimationFrame); } }
    if (!alive(tk)) return; await wait(450); if (!alive(tk)) return; SFX.play('gulp');
    const LX = 900, LY = 655, t0 = performance.now();
    while (alive(tk)) {
      const k = Math.min(1, (performance.now() - t0) / 1500), g = 1 - (1 - k) * (1 - k); // sai rápido da boca e vai perdendo força
      jonas.x = bx + (LX - bx) * k; jonas.y = Y0 + (LY - Y0) * k - Math.sin(k * Math.PI) * 300; jonas.h = H0 + (290 - H0) * g; jonas.rootRot = k < .85 ? k * 360 / .85 : 360;
      if (k >= 1) break; await new Promise(requestAnimationFrame);
    }
    if (!alive(tk)) return;
    jonas.rootRot = 0; SFX.play('drop'); dust(jonas.x, jonas.y, 5); sparkle(jonas.x, jonas.y - 220, 8);
    pe.style.backgroundImage = `url(${IMG}obj_tubarao.webp)`; pe.style.rotate = '0deg';
    await wait(400); jonas.say('Obrigado, meu Deus!', 1800); await Promise.all([VOICE.lineWait('Obrigado, meu Deus!'), jonas.agradece(1600)]); if (!alive(tk)) return; jonas.tchau(1800); // feliz, acenando (o aceno de alegria, não o de socorro)
    // o peixe volta para o fundo do mar
    { const t1 = performance.now(), y1 = py; while (alive(tk)) { const k = Math.min(1, (performance.now() - t1) / 1300); py = y1 + (AGUA + 40 - y1) * k * k; if (k >= 1) break; await new Promise(requestAnimationFrame); } }
    if (!alive(tk)) return; splashAt(FX, AGUA); boia = false;
    davi = jonas; davi.onTap = () => { SFX.play('pop'); davi.say(sorteia(['Oi! Estou salvo!', 'Obrigado, meu Deus!', 'Deus me deu uma nova chance!'])); davi.tchau(1600); }; walkMax = () => WW - 120;
    await mission('O peixe colocou o Jonas na praia, sãozinho! Deus deu a Jonas uma nova chance.');
    if (alive(tk)) showNext(() => goScene(5));
  };
  await mission('Toque no grande peixe para ele levar o Jonas até a praia!');
}

/* ---------- 5. NÍNIVE (Jonas fala com o povo; o povo volta para Deus) ---------- */
async function sceneNinive(tk) {
  sfxJonas(); ground = { top: 590, bottom: 695 };
  makeJonas(260, 650);
  const POS = [[700, 640], [1120, 615], [1540, 660], [1960, 625]];
  let ouviram = 0, fila = Promise.resolve(); // uma fala de cada vez, na ordem
  const povo = POVO.map(([img, h], i) => { const p = pessoa(img, h, POS[i][0], POS[i][1]); p.el.style.filter = 'grayscale(.75) brightness(.85)'; p.el.style.transition = 'filter 1s, rotate .4s'; p.ouviu = false; return p; });
  async function fala(p) {
    if (p.ouviu) return; p.ouviu = true; davi.walk = null; davi.flip = p.x > davi.x ? 1 : -1;
    const dJ = ['Deus ama vocês!', 'Voltem para Deus!', 'Deus quer perdoar!', 'Parem de fazer o mal!'][ouviram % 4];
    await (fila = fila.then(async () => { davi.say(dJ, 1600); await VOICE.lineWait(dJ); })); if (!alive(tk)) return;
    p.el.style.filter = ''; hop(p); SFX.play('c' + (2 + ouviram)); sparkle(p.x, p.y - p.h * .8, 6);
    { const t = ['Perdão, Deus!', 'Vou mudar!', 'Obrigado, Jonas!', 'Perdão, Senhor!'][povo.indexOf(p)]; /* cada pessoa com a sua voz */ bubbleAt(p, t + ' 🙏'); fila = fila.then(() => VOICE.lineWait(t)); await fila; if (!alive(tk)) return; }
    ouviram++; count(`${ouviram}/4`);
    if (ouviram === 4 && alive(tk)) fim();
  }
  for (const p of povo) p.onTap = it => { if (Math.abs(it.x - davi.x) < 260) fala(it); else { SFX.play('pop'); hop(it); } };
  TICKERS.push(() => { if (!davi || davi.held) return; for (const p of povo) if (!p.ouviu && Math.abs(p.x - davi.x) < 130) fala(p); });
  arrowTo = () => { const p = povo.find(p => !p.ouviu); return p ? p.x : null; };
  davi.onTap = () => { SFX.play('pop'); davi.say(['Eu sou o Jonas!', 'Deus me mandou aqui!', 'Agora eu obedeço!'][Math.floor(Math.random() * 3)]); };
  async function fim() {
    arrowTo = null; await wait(1200); if (!alive(tk)) return;
    SFX.play('win'); davi.festa(1800);
    for (const p of povo) { hop(p); sparkle(p.x, p.y - p.h, 5); }
    await narrate('O povo de Nínive ouviu Jonas, parou de fazer o mal e voltou para Deus. E Deus perdoou a cidade inteira, porque Deus é bondoso e ama todas as pessoas.');
    if (!alive(tk)) return;
    await mission('Deus nos dá uma nova chance, sempre que voltamos para ele.');
    if (alive(tk)) showNext(() => theEnd());
  }
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate('Então Deus falou de novo com Jonas: vá a Nínive! E dessa vez, Jonas obedeceu.');
  if (!alive(tk)) return; count('0/4');
  await mission('Leve o Jonas até as pessoas de Nínive para ele contar a mensagem de Deus.');
}
