/* =========================================================
   WORLD BIBLE — JONAS E O GRANDE PEIXE (8 cenas)
   Carregado depois do arca.js e ANTES do brincar.js (mesmo esquema: só registra
   a história e a lista de imagens; as cenas usam o que o brincar.js define).
   O jogador é a variável davi (aqui, o Jonas, feito por makeJonas).
   ========================================================= */
'use strict';
window.ARCA_OBJS = (window.ARCA_OBJS || []).concat(['barco', 'barco2', 'caixa', 'jarro', 'saco', 'peixe', 'tubarao', 'tubarao_boca', 'peixinho', 'peixinho2', 'marinheiro', 'marinheiro_medo', 'marinheiro2', 'marinheiro2_medo', 'marinheiro3', 'marinheiro4', 'marinheiro5', 'marinheiro3_medo', 'marinheiro4_medo', 'marinheiro5_medo', 'jonas_medo', 'navio', 'cais', 'ondas', 'ondascalmas', 'jonasdorme', 'jonassenta', 'tabua', 'povo1', 'povo2', 'povo3', 'povo4']);

// barco (fração da imagem obj_barco): altura do convés e faixa do convés (x0, x1)
// BARCO MAIOR (16/12/2026, usuário: 'a carga está ficando fora do barco... esse barco pode ser bem maior para caber a carga e os
// marinheiros, para que eles não fiquem um na frente do outro' + 'nem todos respeitam a física, Jonas está voando'): navio novo do
// Gemini (obj_barco2.webp 1148x756, brincar_imgtool raw/barco_longo.png) com o convés RETO de ponta a ponta. Todo mundo pisa no
// mesmo convés: RAIL = topo da amurada da frente (fração x, fração y), medido na imagem; o convés útil vai de x .08 a .92.
// NAVIO GRANDE (22/12/2026, usuário: 'posicionamentos incoerentes no barco. O barco pode ser maior'): navio mercante novo do Gemini
// (obj_navio.webp 1600x869, brincar_imgtool raw/navio1.png), convés largo visto um pouco de cima. RAIL medida coluna a coluna na imagem.
const BARCO = { x0: .08, x1: .92, rail: [[.03, .70], [.05, .705], [.1, .719], [.2, .745], [.3, .755], [.42, .758], [.55, .756], [.68, .747], [.75, .736], [.82, .722], [.9, .692], [.95, .662], [.97, .65]] };
// Tamanho do povo (obj_povo1..4) igual em todas as histórias: topo da cabeça do adulto ~ altura do herói (290); povo3 é o menino.
var POVO_TAM = [['povo1', 330], ['povo2', 305], ['povo3', 215], ['povo4', 320]];
const POVO = POVO_TAM;

window.EXTRA_STORIES = Object.assign(window.EXTRA_STORIES || {}, {
  jonas: {
    titulo: 'Jonas e o Grande Peixe', scenes: [
      { bg: 'porto', ww: 3800, name: 'O barco', run: scenePorto },
      { bg: 'tempestade', ww: 2500, name: 'A tempestade', run: sceneTempestade },
      { bg: 'porao', ww: 1500, name: 'Jonas dormindo', run: scenePorao },
      { bg: 'tempestade', ww: 2500, name: 'Jonas no mar', run: sceneJogado },
      { bg: 'barriga', ww: 1500, name: 'Dentro do peixe', run: sceneBarriga },
      { bg: 'fundomar', ww: 2540, name: 'O grande peixe', run: scenePeixe },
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
  const h = Math.round(w * SIZES.navio[1] / SIZES.navio[0]);
  const it = new Item(IMG + 'obj_navio.webp', { x, y, w, h, drag: false, z }); it.el.style.pointerEvents = 'none'; return it;
}
// y do topo da amurada da frente no x (mundo) dado; deckY = onde ficam os pés (um pouco atrás da amurada = dentro do barco)
function railY(b, x) { const f = clamp((x - (b.x - b.w / 2)) / b.w, BARCO.rail[0][0], BARCO.rail[BARCO.rail.length - 1][0]), R = BARCO.rail;
  let i = 0; while (i < R.length - 2 && f > R[i + 1][0]) i++; const k = (f - R[i][0]) / (R[i + 1][0] - R[i][0]); return b.y - b.h + b.h * lerp(R[i][1], R[i + 1][1], k); }
const deckY = (b, x = b.x, fundo = 0) => railY(b, x) + fundo * b.w / 1148;
// piso = tábuas do convés (no navio grande o piso acompanha a curva da amurada)
const pisoY = (b, x = b.x, fundo = 0) => railY(b, x) + fundo * b.w / 1148;
// amurada da frente (cópia do barco por cima das pessoas, recortada do topo da amurada para baixo): cobre os pés
const clipFrente = () => 'polygon(' + BARCO.rail.map(([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`).join(', ') + ', 100% 60%, 100% 100%, 0 100%, 0 66%)';
const deckX = (b, f) => b.x - b.w / 2 + b.w * (BARCO.x0 + (BARCO.x1 - BARCO.x0) * f);
function splashAt(x, y) { SFX.play('splash'); for (let i = 0; i < 9; i++) { const e = div('gota', fxl); e.style.left = x + (i - 4) * 14 + 'px'; e.style.top = y + 'px'; e.style.setProperty('--dx', (i - 4) * 22 + 'px'); setTimeout(() => e.remove(), 900); } }
function pessoa(img, h, x, y, opts = {}) { const it = new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h), drag: false, ...opts }); return it; }

/* ---------- corte entre dois lugares da mesma história: escurece, troca a cena, clareia ---------- */
async function corte(fn) {
  const tk = token, e = div('', stage); Object.assign(e.style, { position: 'absolute', inset: '0', background: '#0b1420', opacity: '0', transition: 'opacity .4s', zIndex: 9000, pointerEvents: 'none' });
  void e.offsetWidth; e.style.opacity = '1'; await wait(450); if (!alive(tk)) { e.remove(); return; } /* a criança saiu para o mapa */ fn(); await wait(150); e.style.opacity = '0'; setTimeout(() => e.remove(), 600);
}
/* faixa de ondas pintada na frente do navio (cobre a base do casco): o navio fica DENTRO da água, não pousado em cima dela */
function ondasNaFrente(img, topo, z, x0 = 0) {
  const [iw, ih] = SIZES[img] && SIZES[img][0] > 1 ? SIZES[img] : [2150, 314], m = div('', layer);
  Object.assign(m.style, { position: 'absolute', left: x0 + 'px', top: topo + 'px', width: (WW - x0) + 'px', height: ih + 'px', background: `url(${IMG}obj_${img}.webp) 0 0 / ${iw}px ${ih}px repeat-x`, zIndex: z, pointerEvents: 'none' });
  m.animate([{ backgroundPositionX: '0px' }, { backgroundPositionX: -iw + 'px' }], { duration: iw * 28, iterations: Infinity });
  CLEANUP.push(() => m.remove()); return m;
}

/* ---------- 1. O BARCO (Jonas 1:1-3. Jonas foge: carregar o barco e embarcar) ---------- */
async function scenePorto(tk) {
  sfxJonas(); ground = { top: 600, bottom: 655 }; // chão de pedra + cais (mais embaixo é mar)
  // NAVIO GRANDE (22/12/2026): 1500 px para gente de 285 (antes 950: três pessoas já enchiam o convés). A proa começa logo depois do cais.
  const SHIP = { x: 2440, y: 712 }, CAIS = 1660, FUNDO = -16;
  const barco = barcoAt(SHIP.x, SHIP.y, 1500, -150);
  const frente = barcoAt(SHIP.x, SHIP.y, 1500, -60); frente.el.style.clipPath = clipFrente(); // amurada da frente, por cima de quem está no convés
  const noDeck = x => pisoY(barco, x, FUNDO), fx = f => barco.x - barco.w / 2 + barco.w * f;
  // cais PINTADO (22/12/2026; antes era um desenho reto de código, diferente do resto): o piso fica entre y 598 e 655, onde a gente pisa
  const cais = div('', layer); Object.assign(cais.style, { position: 'absolute', left: (CAIS - 430) + 'px', top: '592px', width: '490px', height: Math.round(490 * SIZES.cais[1] / SIZES.cais[0]) + 'px', zIndex: 500, pointerEvents: 'none', background: `url(${IMG}obj_cais.webp) 0 0 / 100% 100% no-repeat` }); CLEANUP.push(() => cais.remove());
  ondasNaFrente('ondascalmas', 668, 660, CAIS + 30).style.maskImage = 'linear-gradient(90deg, transparent, #000 90px)';
  TICKERS.push(now => { for (const b of [barco, frente]) b.el.style.translate = `0 ${(Math.sin(now / 700) * 4).toFixed(1)}px`; });
  // LUGARES (22/12/2026): cada um tem o seu no convés, ninguém na frente de ninguém. Os três do convés já estão a bordo; o ruivo e o velho
  // ajudam no cais e SOBEM a prancha andando antes do Jonas (antes, três marinheiros apareciam na tempestade sem ter embarcado).
  const aBordo = [['marinheiro3', 285, .72], ['marinheiro4', 292, .81], ['marinheiro5', 255, .895]].map(([img, h, f]) => pessoa(img, h, fx(f), noDeck(fx(f)), { z: 95 }));
  const mar1 = pessoa('marinheiro', 285, CAIS - 305, 612), mar2 = pessoa('marinheiro2', 300, 960, 625);
  mar1.kind = 'marinheiro'; mar2.kind = 'marinheiro2'; preparaFolha('marinheiro'); preparaFolha('marinheiro2');
  for (const m of [mar1, mar2, ...aBordo]) m.onTap = it => { SFX.play('pop'); hop(it); bubbleAt(it, ['Ôô, marujo!', 'Vamos zarpar!', 'Carga no barco!'][Math.floor(Math.random() * 3)]); };
  makeJonas(300, 650);
  walkMax = () => CAIS - 190;
  davi.onTap = () => { SFX.play('pop'); davi.say(['Eu sou o Jonas!', 'Eu não quero ir para Nínive!', 'Vou para bem longe!'][Math.floor(Math.random() * 3)]); };
  const CARGA = [['caixa', 80, 1090, 652], ['jarro', 95, 1180, 618], ['saco', 75, 1262, 655], ['caixa', 80, 1446, 650]], VAGAS = [.41, .468, .575, .64]; // vagas dos dois lados do mastro (.515)
  let carregadas = 0, vagaC = 0, fase = 'carga'; const noBarco = [];
  CARGA.forEach(([img, h, x, y]) => {
    const c = solido(new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h) })); c.el.classList.add('glow');
    c.onTap = it => { SFX.play('pop'); hop(it); };
    c.onDrop = async (it, pt) => {
      if (it.got) return;
      if (pt.x > CAIS - 60) {
        it.got = true; it.drag = false; it.el.classList.remove('glow');
        const cx = fx(VAGAS[vagaC++]); await it.flyTo(cx, noDeck(cx), 600, 90); it.z = 90; it.place(); noBarco.push([it, it.x - barco.x]);
        SFX.play('knock'); carregadas++; count(`${carregadas}/4`); hop(mar1); hop(aBordo[0]);
        bubbleAt(mar1, ['Obrigado!', 'Mais uma!', 'Isso!', 'Pronto!'][carregadas - 1]);
        if (carregadas === 4 && alive(tk)) embarcar();
      } else { it.y = clamp(it.y, 605, 655); it.place(); }
    };
  });
  // prancha (tábua pintada) do cais até a proa, na frente do casco
  const PR = { x0: CAIS - 150, y0: 646, x1: fx(.1), y1: noDeck(fx(.1)) }, PW = PR.x1 - PR.x0 + 70, PH = Math.round(PW * SIZES.tabua[1] / SIZES.tabua[0]);
  const prancha = new Item(IMG + 'obj_tabua.webp', { x: (PR.x0 + PR.x1) / 2, y: (PR.y0 + PR.y1) / 2 + PH / 2 + 8, w: PW, h: PH, drag: false, z: 0 }); // o desenho já sobe ~19° para a direita: gira só o que falta
  prancha.el.style.pointerEvents = 'none'; prancha.el.style.rotate = (Math.atan2(PR.y1 - PR.y0, PR.x1 - PR.x0) * 180 / Math.PI + 19).toFixed(1) + 'deg'; prancha.el.style.zIndex = 662;
  const sobe = async (m, f) => { // marinheiro anda até a prancha, sobe e vai para o lugar dele, sempre com passos
    await caminha(m, PR.x0, PR.y0, { tk, fica: true }); if (!alive(tk)) return; m.z = 230;
    await caminha(m, PR.x1, PR.y1, { tk, fica: true, livre: true }); if (!alive(tk)) return; m.z = 95;
    const w = m.nat, x = fx(f); await caminha(m, x, noDeck(x), { tk, livre: true, porQuadro: it => { it.y = noDeck(it.x); } }); if (!alive(tk)) return;
    Object.assign(m.el.style, { backgroundImage: w.bg, backgroundSize: '', backgroundPosition: '', transform: '' }); m.folha = null; m.w = w.w; m.place();
  };
  for (const m of [mar1, mar2]) m.nat = { bg: m.el.style.backgroundImage, w: m.w };
  async function embarcar() {
    fase = 'embarcar'; count(''); await wait(500); if (!alive(tk)) return;
    walkMax = () => CAIS - 40; const vao = [sobe(mar1, .335), wait(700).then(() => sobe(mar2, .23))];
    camMode = clamp(PR.x0 + 60 - W * .45, 0, WW - W); await Promise.all(vao); if (!alive(tk)) return; camFollow();
    arrowTo = () => CAIS - 160; fase = 'jonas';
    await mission('O barco está pronto! Leve o Jonas até o fim do cais.');
  }
  TICKERS.push(() => {
    if (fase !== 'jonas' || !davi || davi.held || davi.x < CAIS - 190) return;
    fase = 'zarpar'; arrowTo = null; zarpar();
  });
  async function zarpar() {
    davi.walk = null; davi.preso = true; /* 22/12/2026: embarcou, não sai mais (um toque no cais tirava ele do navio e ele ia em pé sobre a água) */ const z0 = davi.zAdd; davi.zAdd = 230;
    const vaiAte = (x, y) => new Promise(res => { davi.walk = { x, y, res }; });
    await vaiAte(PR.x0, PR.y0); if (!alive(tk)) return;
    await vaiAte(PR.x1, PR.y1); if (!alive(tk)) return; davi.zAdd = 95;
    await vaiAte(fx(.115), noDeck(fx(.115))); if (!alive(tk)) return;
    davi.walkSprite && davi.walkSprite(false); davi.flip = 1; SFX.play('drop'); walkMax = () => davi.x; davi.zAdd = Math.max(z0 || 0, 95);
    some(prancha, 300); hop(mar1); bubbleAt(mar1, 'Vamos zarpar!'); VOICE.line('Vamos zarpar!');
    await VOICE.lineWait('Vamos zarpar!'); if (!alive(tk)) return; davi.say('Vou para bem longe!', 1500); await VOICE.lineWait('Vou para bem longe!'); if (!alive(tk)) return; SFX.play('buzina'); await wait(600); if (!alive(tk)) return;
    // a CÂMERA vai junto com o navio (22/12/2026: antes ele saía da tela e a cena acabava com o mar vazio)
    const x0 = barco.x, t0 = performance.now(), dx = davi.x - barco.x, gente = [mar1, mar2, ...aBordo].map(m => [m, m.x - barco.x]);
    TICKERS.push(now => { const k = Math.min(1, (now - t0) / 6500); barco.x = frente.x = x0 + k * k * (3 - 2 * k) * (WW - 760 - x0); barco.place(); frente.place(); davi.x = barco.x + dx; for (const [c, d] of [...noBarco, ...gente]) { c.x = barco.x + d; c.place(); } camMode = clamp(davi.x - 210, 0, WW - W); });
    await mission('Jonas fugiu num barco para bem longe de Nínive. Mas ninguém consegue se esconder de Deus!');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate('Deus falou com Jonas: vá até a grande cidade de Nínive e diga ao povo que pare de fazer coisas más. Mas Jonas não quis ir! Ele foi para o porto, para fugir num barco para o outro lado.');
  if (!alive(tk) || fase !== 'carga') return; count(carregadas + '/4'); arrowTo = () => fase === 'carga' ? 1300 : null;
  await mission('Ajude os marinheiros a carregar o barco: arraste a carga até o barco.');
}

/* ---------- convés na tempestade: o MESMO navio e a mesma tripulação nas duas cenas de fora (cena 2 e cena 4) ----------
   22/12/2026: o navio e as pessoas crescem com a tela (K) e os lugares são repartidos pela largura VISÍVEL (u de -1 a 1), para caber no tablet. */
function conves(tk, lugares) {
  sfxJonas(); davi = null; camMode = Math.max(0, (WW - W) / 2);
  const CX = WW / 2, NY = 652, BW = clamp(W * 1.15, 1000, 1350), K = BW / 1300, HP = 225 * K, FUNDO = -16;
  const c = { CX, NY, K, HP, barco: barcoAt(CX, NY, BW, 0), forca: 1, raios: true, tripul: [], extras: [] };
  const { barco } = c, meia = Math.min(BW * .4, W / 2 - 78); c.bx = u => CX + u * meia; c.pe = (x, fu = FUNDO) => pisoY(barco, x, fu);
  c.mar = ondasNaFrente('ondas', 588, 930);
  c.chuva = div('chuva', fxl); c.chuva.style.width = WW + 'px'; c.rs = chuvaSom(); c.ts = tempestadeSom(); CLEANUP.push(() => { c.rs.stop(); c.ts.stop(); });
  c.frente = barcoAt(CX, NY, BW, 220); c.frente.el.style.clipPath = clipFrente(); // amurada da frente
  const ALT = { marinheiro: 1, marinheiro2: 1.02, marinheiro3: 1, marinheiro4: 1.02, marinheiro5: .89 };
  for (const [nome, u] of lugares) { const x = c.bx(u), m = pessoa(nome + '_medo', HP * ALT[nome], x, c.pe(x), { z: 250 }); m.kind = nome; c[nome] = m; c.tripul.push(m); preparaFolha(nome);
    m.onTap = it => { SFX.play('pop'); hop(it); bubbleAt(it, sorteia(['Socorro!', 'Que tempestade!', 'Segura firme!'])); }; }
  let raio = performance.now() + 2000;
  TICKERS.push(now => {
    const t = now / 1000, bob = Math.sin(t * 1.7) * 12 * c.forca, ang = Math.sin(t * 1.2) * 3.2 * c.forca, rad = ang * Math.PI / 180;
    for (const b of [barco, c.frente]) { b.el.style.translate = `0 ${bob.toFixed(1)}px`; b.el.style.rotate = ang.toFixed(2) + 'deg'; }
    c.dy = x => (x - barco.x) * Math.sin(rad) + bob;
    for (const m of [...c.tripul, ...c.extras]) if (!m.got && !m.dragging && m.el.isConnected) { if (m.casa != null) m.x = m.casa; m.y = c.pe(m.x, m.fu ?? FUNDO) + c.dy(m.x); m.place(); }
    if (c.raios && now > raio) { raio = now + 4000 + Math.random() * 4500; flash(); SFX.play('trovao'); }
  });
  c.dy = () => 0; return c;
}

/* ---------- 2. A TEMPESTADE (Jonas 1:4-5): jogar a carga no mar. O JONAS NÃO APARECE: ele está lá embaixo, dormindo ----------
   22/12/2026, usuário: 'a cena que tem a tempestade e precisa jogar a bagagem fora, não pode aparecer o Jonas. E a última fala deve ser
   um dos personagens dizendo: vou falar com o Jonas, que está dormindo. Aí corta para um outro cenário, dentro do barco'. */
async function sceneTempestade(tk) {
  const c = conves(tk, [['marinheiro', -.9], ['marinheiro5', -.48], ['marinheiro3', -.13], ['marinheiro2', .36], ['marinheiro4', .78]]);
  const { barco, K, NY } = c; let jogadas = 0;
  const CARGA = [['caixa', 78, -.69], ['jarro', 92, -.3], ['saco', 72, .12], ['caixa', 78, .57], ['jarro', 92, .98]]; // entre as pessoas, nunca atrás delas
  const cargas = CARGA.map(([img, h, u]) => { const x = c.bx(u), it = new Item(IMG + 'obj_' + img + '.webp', { x, y: c.pe(x, -8), ...sized(img, h * K), z: 320 }); it.casa = x; it.fu = -8; it.el.classList.add('glow'); return it; });
  c.extras.push(...cargas);
  for (const it of cargas) {
    it.onTap = o => { SFX.play('knock'); hop(o); };
    it.onDrop = async (o, pt) => {
      if (o.got) return;
      const fora = Math.abs(pt.x - barco.x) > barco.w * .47 || pt.y > pisoY(barco, clamp(pt.x, barco.x - barco.w * .45, barco.x + barco.w * .45)) + 50; // passou da amurada = água
      if (!fora) return; // solta de volta no convés (volta sozinha para o lugar)
      o.got = true; o.drag = false; o.el.classList.remove('glow'); o.z = 500;
      const x = clamp(o.x, camX + 60, camX + W - 60); await o.flyTo(x, NY + 60, 380, 50); splashAt(x, NY - 10); o.remove();
      jogadas++; count(`${jogadas}/5`); SFX.play('c' + (1 + jogadas));
      if (jogadas === 5 && alive(tk)) capitao();
    };
  }
  async function capitao() { // Jonas 1:5-6: o capitão vai procurar o Jonas
    count(''); await wait(600); if (!alive(tk)) return;
    await narrate('O barco ficou mais leve, mas a tempestade não parava!'); if (!alive(tk)) return;
    const velho = c.marinheiro2; troca(velho, 'marinheiro2', HP2()); hop(velho);
    fala(velho, 'Vou falar com o Jonas, que está dormindo!'); await VOICE.lineWait('Vou falar com o Jonas, que está dormindo!'); if (!alive(tk)) return;
    await wait(500); if (alive(tk)) corte(() => goScene(2));
  }
  const HP2 = () => c.marinheiro2.h;
  prontas(['marinheiro2']); await wait(500); if (!alive(tk)) return;
  await narrate('Mas Deus mandou um vento muito forte, e veio uma grande tempestade! O barco balançava, e os marinheiros ficaram com medo.');
  if (!alive(tk) || jogadas >= 5) return; count(jogadas + '/5');
  await mission('Jogue a carga no mar para o barco ficar mais leve: arraste para fora do barco!');
}

/* ---------- 3. DENTRO DO BARCO (Jonas 1:5-12): Jonas dorme; o capitão o acorda; ele conta que a culpa é dele ---------- (22/12/2026, pedido do usuário) */
async function scenePorao(tk) {
  sfxJonas(); davi = null; ground = { top: 600, bottom: 695 };
  camMode = camX = camT = clamp(800 - W / 2, 0, WW - W);
  const rs = chuvaSom(), ts = tempestadeSom(); CLEANUP.push(() => { rs.stop(); ts.stop(); });
  prontas(['jonassenta', 'marinheiro2', 'marinheiro2_medo']); preparaFolha('marinheiro2');
  // o porão balança com as ondas (a cena inteira, de leve)
  world.style.transformOrigin = '50% 60%'; CLEANUP.push(() => { world.style.rotate = world.style.scale = world.style.transformOrigin = ''; });
  const relampago = () => BGL.near.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)' }, { filter: 'brightness(1.05)' }, { filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], 700); // aqui dentro o raio só clareia as tábuas
  let raio = performance.now() + 2600;
  TICKERS.push(now => { world.style.scale = '1.035'; world.style.rotate = (Math.sin(now / 900) * .75).toFixed(3) + 'deg'; if (now > raio) { raio = now + 6000 + Math.random() * 4000; relampago(); SFX.play('trovao'); } });
  const jonas = pessoa('jonasdorme', 222, 610, 672); let dormindo = true, fase = 'intro', toques = 0;
  // respira dormindo e solta "z z z"
  TICKERS.push(now => { if (dormindo) { jonas.el.style.transformOrigin = '50% 100%'; jonas.el.style.scale = `1 ${(1 + Math.sin(now / 800) * .012).toFixed(4)}`; } });
  const ronca = setInterval(() => { if (!dormindo) return; const z = div('', fxl); z.textContent = 'z'; z.className = 'zzz'; Object.assign(z.style, { position: 'absolute', left: (jonas.x - 60) + 'px', top: (jonas.y - 225) + 'px', font: '700 40px "Baloo 2", sans-serif', color: '#fff', textShadow: '0 2px 0 #4a2c14, 0 0 6px #4a2c14', pointerEvents: 'none' });
    z.animate([{ translate: '0 0', opacity: 0, scale: .6 }, { translate: '20px -40px', opacity: 1, offset: .4 }, { translate: '50px -110px', opacity: 0, scale: 1.3 }], { duration: 2300 }).onfinish = () => z.remove(); }, 1100); CLEANUP.push(() => clearInterval(ronca));
  // o capitão desce a escada (degraus: passo por passo) e chega perto do Jonas
  const cap = pessoa('marinheiro2', 300, 1128, 58, { z: 400 }); cap.kind = 'marinheiro2'; cap.onTap = it => { SFX.play('pop'); hop(it); };
  const capDiz = async t => { fala(cap, t); await VOICE.lineWait(t); };
  jonas.onTap = async it => {
    SFX.play('pop'); hop(it); if (fase !== 'acordar') return;
    toques++; count(`${toques}/3`); SFX.play('c' + (1 + toques)); if (toques < 3) return;
    fase = 'fala'; dormindo = false; fxl.querySelectorAll('.zzz').forEach(z => z.remove()); apaga(it); it.el.style.scale = ''; count(''); relampago(); SFX.play('trovao');
    await prontas(['jonassenta']); if (!alive(tk)) return; troca(jonas, 'jonassenta', 262); jonas.x = 640; jonas.place(); hop(jonas); sparkle(jonas.x, jonas.y - 230, 6);
    await wait(700); if (!alive(tk)) return;
    troca(cap, 'marinheiro2_medo', 300); await capDiz('Levante e clame ao seu Deus! O barco está afundando!'); if (!alive(tk)) return;
    fala(jonas, 'A culpa é minha!'); await VOICE.lineWait('A culpa é minha!'); if (!alive(tk)) return;
    fala(jonas, 'Eu fugi de Deus.'); await VOICE.lineWait('Eu fugi de Deus.'); if (!alive(tk)) return;
    fala(jonas, 'Joguem-me no mar, e vocês ficarão a salvo!'); await VOICE.lineWait('Joguem-me no mar, e vocês ficarão a salvo!'); if (!alive(tk)) return;
    await narrate('Jonas contou a verdade. Ele queria salvar todos no barco.'); if (!alive(tk)) return;
    corte(() => goScene(3));
  };
  await wait(400); if (!alive(tk)) return;
  await narrate('Lá embaixo, dentro do barco, Jonas dormia um sono pesado. Ele nem ouvia a tempestade!'); if (!alive(tk)) return;
  await caminha(cap, 1190, 640, { tk, v: 190, livre: true, fica: true }); if (!alive(tk)) return; cap.z = 0;
  await caminha(cap, 900, 662, { tk }); if (!alive(tk)) return; troca(cap, 'marinheiro2', 300);
  await capDiz('Jonas, acorda! Como você consegue dormir?'); if (!alive(tk)) return;
  fase = 'acordar'; brilha(jonas); count('0/3');
  await mission('Toque no Jonas para acordar ele!');
}

/* ---------- 4. JONAS NO MAR (Jonas 1:15-17): os marinheiros o jogam, o mar se acalma e o grande peixe o engole ---------- */
async function sceneJogado(tk) {
  const c = conves(tk, [['marinheiro5', -.9], ['marinheiro3', -.52], ['marinheiro4', -.16], ['marinheiro', .46], ['marinheiro2', .99]]);
  const { barco, HP } = c, mari = c.marinheiro, velho = c.marinheiro2, MAR = 606, LX = Math.min(WW - 330, barco.x + barco.w / 2 + 130), HJ = HP * .98; // LX = onde ele cai; MAR = linha d'água
  const jonasD = pessoa('jonas_medo', HJ, c.bx(.76), c.pe(c.bx(.76)), { z: 251 }); jonasD.onTap = it => { SFX.play('pop'); hop(it); }; c.tripul.push(jonasD);
  // o boneco articulado só aparece quando ele voa para o mar
  const jonas = new Puppet('jonas', { x: jonasD.x, y: jonasD.y, h: HJ, z: 250 }); jonas.el.style.opacity = '0'; jonas.el.style.pointerEvents = 'none'; jonas.noIdle = true;
  jonas.parts.head.style.backgroundImage = `url(${IMG}jonas_head_medo.webp?v=1)`;
  let jogam = null; TICKERS.push(() => { if (jogam && jogam.el.isConnected) { jogam.y = c.pe(jogam.x) + c.dy(jogam.x); jogam.place(); } });
  { const im = new Image(); im.src = BGIMG.porto[0].src; } // o mar calmo do fim da cena
  prontas(['jonas_jogam', 'tubarao', 'tubarao_boca', 'marinheiro', 'marinheiro2', 'marinheiro3', 'marinheiro4', 'marinheiro5']);
  await wait(500); if (!alive(tk)) return;
  await narrate(gravada('Jonas subiu com o capitão. Os marinheiros pediram perdão a Deus e jogaram Jonas no mar.', 'Mas a tempestade não parava. Então Jonas disse: a culpa é minha, eu fugi de Deus! Joguem-me no mar, e o mar vai se acalmar.')); if (!alive(tk)) return;
  // OS MARINHEIROS JOGAM O JONAS JUNTOS (15/12/2026): folha do Gemini obj_jonas_jogam (0 levantam, 1 para trás, 2 para frente, 3 soltam, 4 = 3 sem o Jonas)
  const JJ = { n: 5, fw: 397, fh: 374, k: HJ / 277, jx: 301, jy: 100, cx: 150 }, JW = Math.round(JJ.fw * JJ.k), JH = Math.round(JJ.fh * JJ.k), jx0 = jonasD.x + (JW / 2 - JJ.cx * JJ.k);
  // os dois já estão ao lado do Jonas e dão poucos passos até ele, com folha de passos (antes o ruivo atravessava o barco deslizando)
  await Promise.all([caminha(mari, jx0 - JW * .28, 0, { tk, v: 150, livre: true, porQuadro: m => { m.y = c.pe(m.x) + c.dy(m.x); } }), caminha(velho, jx0 + JW * .2, 0, { tk, v: 150, livre: true, porQuadro: m => { m.y = c.pe(m.x) + c.dy(m.x); } })]); if (!alive(tk)) return;
  camMode = clamp((jx0 - JW * .5 + LX + 90) / 2 - W / 2, 0, WW - W); // os marinheiros E o lugar da queda, juntos na tela
  jogam = new Item(IMG + 'obj_jonas_jogam.webp', { x: jx0, y: jonasD.y, w: JW, h: JH, drag: false, z: 252 });
  Object.assign(jogam.el.style, { backgroundSize: `${JJ.n * 100}% 100%`, backgroundPosition: '0% 0', pointerEvents: 'none' });
  const quadro = i => { jogam.el.style.backgroundPosition = `${(i / (JJ.n - 1) * 100).toFixed(2)}% 0`; };
  for (const m of [mari, velho, jonasD]) m.el.style.visibility = 'hidden';
  for (const [q, ms] of [[0, 450], [1, 300], [2, 220], [1, 300], [2, 200]]) { quadro(q); if (q === 2) SFX.play('vento'); await wait(ms); if (!alive(tk)) return; }
  quadro(3); await wait(90); if (!alive(tk)) return;
  jonas.x = jogam.x - JW / 2 + JJ.jx * JJ.k; jonas.y = jogam.y - JH + JJ.jy * JJ.k + HJ * .41; jonas.rootRot = 30; jonas.place(); jonas.el.style.opacity = '1';
  quadro(4); c.tripul.splice(c.tripul.indexOf(jonasD), 1); jonasD.remove();
  jonas.say('Aaaah!', 1100); VOICE.lineWait('Aaaah!');
  setTimeout(() => { if (!alive(tk) || !jogam) return; mari.x = jogam.x - JW * .3; velho.x = jogam.x + JW * .17; for (const m of [mari, velho]) m.el.style.visibility = ''; jogam.remove(); jogam = null; }, 1300);
  { const x0 = jonas.x, y0 = jonas.y, h0 = jonas.h, t0 = performance.now();
    while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 1100), e = k * k * (3 - 2 * k);
      jonas.x = x0 + (LX - x0) * k; jonas.y = y0 + (MAR + 72 - y0) * e - Math.sin(k * Math.PI) * 70; jonas.h = h0 - 25 * e; jonas.rootRot = 30 + Math.sin(k * Math.PI) * 40 - 30 * k;
      if (k >= 1) break; await new Promise(requestAnimationFrame); } }
  if (!alive(tk)) return;
  // Jonas no mar: só a cabeça e os ombros de fora, balançando nas ondas
  camMode = clamp(LX + 330 - W / 2, 0, WW - W); jonas.rootRot = 0; jonas.zAdd = 60; splashAt(LX, MAR + 5); splashAt(LX + 30, MAR - 5);
  const JY = MAR + jonas.h * .48; let boiando = true;
  TICKERS.push(now => { if (boiando) { jonas.y = JY + Math.sin(now / 380) * 6 * c.forca; jonas.rootRot = Math.sin(now / 520) * 6; } });
  const socorro = setInterval(() => { if (boiando) jonas.socorro(1200); }, 2600); CLEANUP.push(() => clearInterval(socorro));
  await wait(500); jonas.say('Socorro!', 1600); jonas.socorro(1200); await Promise.all([VOICE.lineWait('Socorro!'), wait(1200)]); if (!alive(tk)) return;
  // a sombra do grande peixe (tubarão-baleia) chega por baixo d'água
  const SW = 640, SH = Math.round(SW * SIZES.tubarao[1] / SIZES.tubarao[0]);
  const sombra = new Item(IMG + 'obj_tubarao.webp', { x: WW + SW, y: MAR + 75 + SH / 2, w: SW, h: SH, drag: false, z: 0 });
  Object.assign(sombra.el.style, { filter: 'brightness(0) blur(2px)', opacity: .45, zIndex: 940 });
  let sombraNada = true, piscaS = false;
  TICKERS.push(now => { if (!sombraNada) return; sombra.el.style.zIndex = 940; sombra.el.style.translate = `0 ${(Math.sin(now / 600) * 8).toFixed(1)}px`; if (piscaS) sombra.el.style.opacity = (.5 + Math.sin(now / 260) * .12).toFixed(2); });
  const conta = narrate('Mas Deus não abandonou Jonas: ele mandou um peixe enorme!');
  await sombra.flyTo(Math.min(WW - 200, LX + (W >= 1100 ? 420 : 260)), sombra.y, 2600, 0); if (!alive(tk)) return;
  await conta; if (!alive(tk)) return; piscaS = true;
  let foi = false;
  sombra.onTap = async it => {
    if (foi) return; foi = true; count(''); sombraNada = false;
    it.el.style.transition = 'opacity .6s, translate .6s'; it.el.style.opacity = 0; it.el.style.translate = '0 60px'; SFX.play('bolha');
    await wait(650); if (!alive(tk)) return; it.remove();
    await salto(); if (!alive(tk)) return;
    // o mar se acalma
    c.raios = false; c.rs.stop(); c.ts.stop(); c.chuva.style.transition = 'opacity 2s'; c.chuva.style.opacity = '0';
    const t1 = performance.now(); TICKERS.push(now => { c.forca = Math.max(.15, 1 - (now - t1) / 2500); });
    for (const k of ['far', 'mid', 'near']) { BGL[k].style.transition = 'filter 2.5s'; BGL[k].style.filter = 'brightness(1.45) saturate(1.25)'; }
    CLEANUP.push(() => { for (const k of ['far', 'mid', 'near']) BGL[k].style.filter = BGL[k].style.transition = ''; });
    // as ondas grandes dão lugar às pequenas (22/12/2026: 'o mar se acalmou' com onda de tempestade na tela)
    const manso = ondasNaFrente('ondascalmas', 640, 929); manso.style.opacity = '0'; void manso.offsetWidth; manso.style.transition = 'opacity 1.6s'; manso.style.opacity = '1';
    // o céu abre: o mar calmo e azul do porto aparece aos poucos no lugar da pintura da tempestade, com o horizonte na mesma altura (+120)
    const bom = div('', layer); Object.assign(bom.style, { position: 'absolute', left: (WW - 2100) + 'px', top: 0, width: '2100px', height: '720px', zIndex: 0, opacity: 0, transition: 'opacity 2.5s', pointerEvents: 'none', background: `rgb(133,219,249) url(${BGIMG.porto[0].src}) -1700px 120px no-repeat` });
    bom.style.maskImage = bom.style.webkitMaskImage = 'linear-gradient(90deg, transparent, #000 200px)'; layer.prepend(bom); void bom.offsetWidth; bom.style.opacity = 1; CLEANUP.push(() => bom.remove());
    c.mar.style.transition = 'filter 2.5s, opacity 2.5s, translate 2.5s'; c.mar.style.filter = 'brightness(1.4) saturate(1.2)'; c.mar.style.translate = '0 70px'; c.mar.style.opacity = '0';
    for (const m of c.tripul) if (m.el.isConnected) troca(m, m.kind, m.h); // os marinheiros se acalmam também
    await narrate('Os marinheiros jogaram Jonas no mar, e o grande peixe engoliu ele! Na mesma hora, o mar se acalmou.');
    if (!alive(tk)) return;
    await mission('O grande peixe engoliu o Jonas! Lá dentro, Jonas estava vivo e seguro.');
    if (alive(tk)) showNext(() => goScene(4));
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
  await mission('Toque no grande peixe!', sombra);
}

/* ---------- 3. DENTRO DO PEIXE (escuro; Jonas ora e a barriga do peixe vai clareando) ---------- */
async function sceneBarriga(tk) {
  sfxJonas(); ground = { top: 600, bottom: 660 }; camMode = 0;
  makeJonas(W / 2, 640); walkMax = () => W - 200;
  const escuro = div('escuro', fxl); escuro.style.width = WW + 'px'; escuro.style.zIndex = 3500; /* 22/12/2026: abaixo dos balões, para a oração poder ser lida */ CLEANUP.push(() => escuro.remove());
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
    if (orou >= 3) { davi.say('Obrigado por cuidar de mim!', 1600); return; } // já está claro
    if (!davi.podeOrar) { if (!orou && !davi.pose) davi.say('Está escuro aqui!', 1200); return; }
    davi.podeOrar = false; orou++; SFX.play('c' + (orou + 1)); escuro.style.opacity = (1 - orou / 3 * .85).toFixed(2);
    davi.say(['Senhor, me perdoa!', 'Eu vou obedecer!', 'Obrigado por cuidar de mim!'][orou - 1], 1700);
    sparkle(davi.x, davi.y - 260, 6); count(orou + '/3');
    davi.walk = null; davi.setPose('orar'); for (const q of [0, 1, 2]) { davi.poseFrame(q); await wait(230); if (!alive(tk)) return; } // pose pronta (de joelhos, mãos juntas), igual à do Daniel
    await wait(1100); if (!alive(tk)) return; for (const q of [1, 0]) { davi.poseFrame(q); await wait(200); if (!alive(tk)) return; } davi.setPose(null);
    if (!alive(tk)) return; davi.podeOrar = true; ultimoToque = performance.now();
    if (orou === 3) {
      await narrate('Deus ouviu a oração de Jonas!'); if (!alive(tk)) return;
      await mission('Jonas orou e pediu perdão, e Deus ouviu. Agora o peixe vai nadar até a praia!');
      if (alive(tk)) showNext(() => goScene(5));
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
  let antesP = performance.now();
  TICKERS.push(now => {
    const dt = Math.min(.05, Math.max(0, (now - antesP) / 1000)); antesP = now; // velocidade pelo TEMPO (22/12/2026): em tela de 120 Hz o peixe nadava duas vezes mais rápido
    const d = Math.hypot(alvo.x - peixe.x, alvo.y - peixe.y), v = 300 * dt;
    if (nadando && d > 4) { peixe.x += (alvo.x - peixe.x) / d * Math.min(v, d); peixe.y += (alvo.y - peixe.y) / d * Math.min(v, d); }
    peixe.el.style.translate = `0 ${(Math.sin(now / 420) * 9).toFixed(1)}px`; peixe.el.style.scale = `${(1 + Math.sin(now / 210) * .018).toFixed(4)} 1`; peixe.el.style.rotate = ((nadando && d > 4 ? clamp((alvo.y - peixe.y) / 14, -14, 14) : 0) * .5 + Math.sin(now / 420) * 1.6).toFixed(2) + 'deg'; peixe.place();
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
  let antesV = performance.now(); TICKERS.push(now => { const q = Math.min(3, (now - antesV) / 16.7); antesV = now; for (const f of vivos) { f.x += f.vx * q; if (Math.abs(f.vx) > 1.4) f.vx *= .97; if ((f.x < 200 && f.vx < 0) || (f.x > PRAIA - 100 && f.vx > 0)) { f.vx = -f.vx; f.el.style.transform = f.vx > 0 ? 'scaleX(-1)' : ''; } /* só vira se estiver indo para fora (antes travava tremendo na borda) */ f.place(); } });
  function bolhas(x, y, n = 5) { for (let i = 0; i < n; i++) { const e = div('bolha', fxl); e.style.left = x + (Math.random() - .5) * 60 + 'px'; e.style.top = y + 'px'; e.style.animationDelay = (i * .12) + 's'; setTimeout(() => e.remove(), 2200); } }
  const bolhaId = setInterval(() => bolhas(peixe.x + PX.w * .4, peixe.y - PX.h * .7, 2), 1600); CLEANUP.push(() => clearInterval(bolhaId));
  peixe.onTap = () => { SFX.play('bolha'); bolhas(peixe.x, peixe.y - 80, 4); };
  function toque(e) { if (!nadando || chegou) return; const it = e.target.closest('.item'); if (it && it !== peixe.el) return; const p = toStage(e.clientX, e.clientY); alvo.x = clamp(p.x, 200, PRAIA + 40); alvo.y = clamp(p.y, 230, 600); }
  const segueDedo = e => { if (e.buttons) toque(e); }; // arrastar o dedo também leva o peixe (23/12/2026)
  stage.addEventListener('pointerdown', toque); stage.addEventListener('pointermove', segueDedo); CLEANUP.push(() => { stage.removeEventListener('pointerdown', toque); stage.removeEventListener('pointermove', segueDedo); });
  async function praia() { // no fim do fundo do mar o peixe vai subindo, subindo... até a superfície (próxima cena: a praia vista de cima d'água)
    arrowTo = null; count(''); segue = true; alvo.x = peixe.x + 260; alvo.y = -320; bolhas(peixe.x, peixe.y - 60, 8); SFX.play('bolha');
    await wait(1700); if (!alive(tk)) return;
    goScene(6);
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
  const AGUA = 505, SW = 900, SH = Math.round(SW * SIZES.tubarao[1] / SIZES.tubarao[0]), FX = 20; // 22/12/2026: do tamanho em que o Jonas cabe dentro (antes 520 px); o rabo fica fora da tela
  const aq = div('', layer); Object.assign(aq.style, { position: 'absolute', left: 0, top: 0, width: WW + 'px', height: AGUA + 'px', overflow: 'hidden', zIndex: 600, pointerEvents: 'none' });
  const pe = div('', aq); Object.assign(pe.style, { position: 'absolute', width: SW + 'px', height: SH + 'px', left: (FX - SW / 2) + 'px', backgroundImage: `url(${IMG}obj_tubarao.webp)`, backgroundSize: '100% 100%', transform: 'scaleX(-1)', transformOrigin: '50% 60%', transition: 'rotate .35s' });
  // espuma/ondinha na linha d'água, por cima do corte do peixe (para não parecer um recorte reto)
  // (22/12/2026: ondinha pintada que some para baixo e para os lados; antes era uma faixa azul reta atravessada na areia)
  const esp = div('', layer), EW = FX + SW / 2 + 70; Object.assign(esp.style, { position: 'absolute', left: '0px', top: (AGUA - 12) + 'px', width: EW + 'px', height: '70px', zIndex: 601, pointerEvents: 'none', background: `url(${IMG}obj_ondascalmas.webp) 0 0 / 1400px auto repeat-x`, transition: 'opacity .8s' });
  esp.style.maskImage = esp.style.webkitMaskImage = 'linear-gradient(90deg, #000 78%, transparent), linear-gradient(180deg, #000 30%, transparent)'; esp.style.maskComposite = 'intersect'; esp.style.webkitMaskComposite = 'source-in';
  esp.animate([{ backgroundPositionX: '0px' }, { backgroundPositionX: '-1400px' }], { duration: 45000, iterations: Infinity });
  CLEANUP.push(() => { aq.remove(); esp.remove(); });
  let py = AGUA + 40, boia = true; const PY = AGUA - SH * .8; // a cabeça e a boca ficam fora d'água
  TICKERS.push(now => { if (boia) pe.style.top = (py + Math.sin(now / 500) * 5).toFixed(1) + 'px'; });
  // alvo de toque (o div do peixe está num recorte sem clique)
  const alvo = div('', layer); Object.assign(alvo.style, { position: 'absolute', left: (FX - SW / 2) + 'px', top: (AGUA - SH * .8) + 'px', width: SW + 'px', height: (SH * .8) + 'px', zIndex: 4000, cursor: 'pointer' });
  CLEANUP.push(() => alvo.remove());
  // o peixe chega à superfície
  { const t0 = performance.now(), y0 = py; while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 1200), e = 1 - (1 - k) * (1 - k); py = y0 + (PY - y0) * e; if (k >= 1) break; await new Promise(requestAnimationFrame); } }
  if (!alive(tk)) return; splashAt(FX + 200, AGUA); splashAt(FX + 340, AGUA + 6); pe.style.animation = 'glow 1.4s infinite';
  let cuspiu = false;
  alvo.onclick = alvo.onpointerdown = async () => {
    if (cuspiu) return; cuspiu = true; pe.style.animation = ''; count('');
    // abre a boca virando para cima e PTUI! o Jonas voa e cai na areia
    pe.style.rotate = '-18deg'; pe.style.backgroundImage = `url(${IMG}obj_tubarao_boca.webp)`; SFX.play('bolha'); await wait(380); if (!alive(tk)) return;
    // BOCA: no desenho fica em (9%, 71%); com o peixe espelhado e girado -18° em torno de (50%, 60%) ela vai para (bx, by)
    const ang = -18 * Math.PI / 180, vx = SW * (.91 - .5), vy = SH * (.71 - .6);
    const bx = FX + vx * Math.cos(ang) - vy * Math.sin(ang), by = (PY + SH * .6) + vx * Math.sin(ang) + vy * Math.cos(ang);
    // o Jonas aparece PEQUENININHO dentro da boca (na frente do peixe), espera um instante e é arremessado, crescendo até o tamanho normal
    const H0 = 80, Y0 = by + H0 * .45 + 73;
    const jonas = new Puppet('jonas', { x: bx, y: Y0, h: 1, z: 700 }); jonas.zAdd = 700;
    { const t0 = performance.now(); while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 260); jonas.h = Math.max(1, H0 * k); if (k >= 1) break; await new Promise(requestAnimationFrame); } }
    if (!alive(tk)) return; await wait(450); if (!alive(tk)) return; SFX.play('gulp');
    const LX = Math.min(900, W - 330), LY = 655, t0 = performance.now();
    while (alive(tk)) {
      const k = Math.min(1, (performance.now() - t0) / 1500), g = 1 - (1 - k) * (1 - k); // sai rápido da boca e vai perdendo força
      jonas.x = bx + (LX - bx) * k; jonas.y = Y0 + (LY - Y0) * k - Math.sin(k * Math.PI) * Math.max(110, Math.min(300, 290 - VT)); jonas.h = H0 + (290 - H0) * g; jonas.rootRot = k < .85 ? k * 360 / .85 : 360;
      if (k >= 1) break; await new Promise(requestAnimationFrame);
    }
    if (!alive(tk)) return;
    jonas.rootRot = 0; SFX.play('drop'); dust(jonas.x, jonas.y, 5); sparkle(jonas.x, jonas.y - 220, 8);
    pe.style.backgroundImage = `url(${IMG}obj_tubarao.webp)`; pe.style.rotate = '0deg';
    await wait(400); jonas.say('Obrigado, meu Deus!', 1800); await Promise.all([VOICE.lineWait('Obrigado, meu Deus!'), jonas.agradece(1600)]); if (!alive(tk)) return; jonas.tchau(1800); // feliz, acenando (o aceno de alegria, não o de socorro)
    // o peixe volta para o fundo do mar
    { const t1 = performance.now(), y1 = py; while (alive(tk)) { const k = Math.min(1, (performance.now() - t1) / 1300); py = y1 + (AGUA + 40 - y1) * k * k; if (k >= 1) break; await new Promise(requestAnimationFrame); } }
    if (!alive(tk)) return; splashAt(FX + 200, AGUA); boia = false; esp.style.opacity = '0';
    davi = jonas; davi.onTap = () => { SFX.play('pop'); davi.say(sorteia(['Oi! Estou salvo!', 'Obrigado, meu Deus!', 'Deus me deu uma nova chance!'])); davi.tchau(1600); }; walkMax = () => Math.min(WW - 120, camX + W - 100);
    await mission('O peixe colocou o Jonas na praia, sãozinho! Deus deu a Jonas uma nova chance.');
    if (alive(tk)) showNext(() => goScene(7));
  };
  await mission('Toque no grande peixe para ele levar o Jonas até a praia!', { el: pe, x: 300, y: 370, h: 0 });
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
  for (const p of povo) p.onTap = it => { if (Math.abs(it.x - davi.x) < 260) fala(it); else if (!it.ouviu) vaiPerto(it, 110); else { SFX.play("pop"); hop(it); } };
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
