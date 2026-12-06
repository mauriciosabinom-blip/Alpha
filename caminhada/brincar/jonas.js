/* =========================================================
   WORLD BIBLE — JONAS E O GRANDE PEIXE (4 cenas)
   Carregado depois do arca.js e ANTES do brincar.js (mesmo esquema: só registra
   a história e a lista de imagens; as cenas usam o que o brincar.js define).
   O jogador é a variável davi (aqui, o Jonas, feito por makeJonas).
   ========================================================= */
'use strict';
window.ARCA_OBJS = (window.ARCA_OBJS || []).concat(['barco', 'caixa', 'jarro', 'saco', 'peixe', 'tubarao', 'tubarao_boca', 'peixinho', 'peixinho2', 'marinheiro', 'marinheiro_medo', 'marinheiro2', 'povo1', 'povo2', 'povo3', 'povo4']);

// barco (fração da imagem obj_barco): altura do convés e faixa do convés (x0, x1)
const BARCO = { deck: .70, x0: .28, x1: .72 }; // obj_barco.webp 921x618: convés em y≈470, livre de x≈250 a 670
// Tamanho do povo (obj_povo1..4) igual em todas as histórias: topo da cabeça do adulto ~ altura do herói (290); povo3 é o menino.
var POVO_TAM = [['povo1', 330], ['povo2', 305], ['povo3', 215], ['povo4', 320]];
const POVO = POVO_TAM;

window.EXTRA_STORIES = Object.assign(window.EXTRA_STORIES || {}, {
  jonas: {
    titulo: 'Jonas e o Grande Peixe', scenes: [
      { bg: 'porto', ww: 2400, name: 'O barco', run: scenePorto },
      { bg: 'tempestade', ww: 2300, name: 'A tempestade', run: sceneTempestade },
      { bg: 'barriga', ww: 1800, name: 'Dentro do peixe', run: sceneBarriga },
      { bg: 'fundomar', ww: 2600, name: 'O grande peixe', run: scenePeixe },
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

const TUBARAO_BOCA = [.06, .56]; // ponto da boca (fração do desenho obj_tubarao, que olha p/ a esquerda)
// boca do peixe (obj_peixe 1312x522, virado p/ esquerda): a mandíbula de baixo é a mesma imagem recortada, girando na dobradiça
function bocaPeixe(it) {
  const P = pts => 'polygon(' + pts.map(([x, y]) => `${(x / 13.12).toFixed(2)}% ${(y / 5.22).toFixed(2)}%`).join(',') + ')';
  const LAB = [[0, 324], [25, 347], [75, 357], [150, 367], [225, 367], [300, 352], [350, 332], [400, 307]]; // lábio (um pouco abaixo do contorno)
  const src = it.el.style.backgroundImage; it.el.style.backgroundImage = 'none';
  const cam = cls => { const d = div('', it.el); Object.assign(d.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', backgroundImage: src, backgroundSize: '100% 100%' }); return d; };
  const dentro = div('', it.el); Object.assign(dentro.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: 'radial-gradient(ellipse at 22% 72%, #e0707f 0 9%, #8e2a3c 10% 30%, #5a1624 31%)', clipPath: P([[20, 335], [400, 312], [410, 385], [220, 412], [80, 393], [40, 370]]) });
  const cima = cam(); cima.style.clipPath = P([[0, 0], [1312, 0], [1312, 522], [430, 522], ...LAB.slice().reverse()]);
  const baixo = cam(); baixo.style.clipPath = P([...LAB, [430, 522], [0, 522]]); baixo.style.transformOrigin = `${400 / 13.12}% ${307 / 5.22}%`;
  let ang = 0;
  return { abre: async (k, ms) => { const a0 = ang, t0 = performance.now(); while (true) { const q = Math.min(1, (performance.now() - t0) / ms); ang = a0 + (k - a0) * q; baixo.style.rotate = (-34 * ang).toFixed(2) + 'deg'; if (q >= 1) break; await new Promise(requestAnimationFrame); } } };
}

/* ---------- ajudantes ---------- */
function barcoAt(x, y, w = 700, z = -200) { // x = centro, y = linha d'água (base do casco)
  const h = Math.round(w * SIZES.barco[1] / SIZES.barco[0]);
  const it = new Item(IMG + 'obj_barco.webp', { x, y, w, h, drag: false, z }); it.el.style.pointerEvents = 'none'; return it;
}
const deckY = b => b.y - b.h + b.h * BARCO.deck;
const deckX = (b, f) => b.x - b.w / 2 + b.w * (BARCO.x0 + (BARCO.x1 - BARCO.x0) * f);
function splashAt(x, y) { SFX.play('splash'); for (let i = 0; i < 9; i++) { const e = div('gota', fxl); e.style.left = x + (i - 4) * 14 + 'px'; e.style.top = y + 'px'; e.style.setProperty('--dx', (i - 4) * 22 + 'px'); setTimeout(() => e.remove(), 900); } }
function pessoa(img, h, x, y, opts = {}) { const it = new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h), drag: false, ...opts }); return it; }

/* ---------- 1. O BARCO (Jonas foge: carregar o barco e embarcar) ---------- */
async function scenePorto(tk) {
  sfxJonas(); ground = { top: 600, bottom: 655 }; // chão de pedra + cais de madeira (mais embaixo é mar)
  const SHIP = { x: 2020, y: 655 }, CAIS = 1660; // cais de madeira até ~CAIS; depois é mar
  const barco = barcoAt(SHIP.x, SHIP.y, 760, -150);
  TICKERS.push(now => { barco.el.style.translate = `0 ${(Math.sin(now / 700) * 4).toFixed(1)}px`; });
  const mar1 = pessoa('marinheiro', 285, deckX(barco, .55), deckY(barco) + 4, { z: 5 });
  const mar2 = pessoa('marinheiro2', 300, CAIS - 80, 640);
  for (const m of [mar1, mar2]) m.onTap = it => { SFX.play('pop'); hop(it); bubbleAt(it, ['Ôô, marujo!', 'Vamos zarpar!', 'Carga no barco!'][Math.floor(Math.random() * 3)]); };
  makeJonas(300, 650);
  walkMax = () => CAIS - 30;
  davi.onTap = () => { SFX.play('pop'); davi.say(['Eu sou o Jonas!', 'Eu não quero ir para Nínive!', 'Vou para bem longe!'][Math.floor(Math.random() * 3)]); };
  // carga: arrastar até o barco
  const CARGA = [['caixa', 80, 1150, 650], ['jarro', 95, 1260, 615], ['saco', 75, 1370, 655], ['caixa', 80, 1480, 625]];
  let carregadas = 0, fase = 'carga'; const noBarco = [];
  CARGA.forEach(([img, h, x, y], i) => {
    const c = new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h) }); c.el.classList.add('glow');
    c.onTap = it => { SFX.play('pop'); hop(it); };
    c.onDrop = async (it, pt) => {
      if (it.got) return;
      if (pt.x > CAIS - 60) {
        it.got = true; it.drag = false; it.el.classList.remove('glow');
        await it.flyTo(deckX(barco, .15 + carregadas * .12), deckY(barco) + 6, 500, 90); it.z = 5; it.place(); noBarco.push([it, it.x - barco.x]);
        SFX.play('knock'); carregadas++; count(`${carregadas}/4`); hop(mar1);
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
  async function zarpar() {
    davi.walk = null; await davi.hopTo ? davi.hopTo(deckX(barco, .45), deckY(barco) + 8) : null;
    davi.x = deckX(barco, .45); davi.y = deckY(barco) + 8; SFX.play('drop'); walkMax = () => davi.x;
    davi.say('Vou para bem longe!', 1500); SFX.play('buzina'); await wait(900); if (!alive(tk)) return;
    camLook(SHIP.x); const x0 = barco.x, t0 = performance.now(), dx = davi.x - barco.x, dm = mar1.x - barco.x;
    const anda = now => { const k = Math.min(1, (now - t0) / 4500); barco.x = x0 + k * k * 900; barco.place(); davi.x = barco.x + dx; mar1.x = barco.x + dm; mar1.place(); for (const [c, d] of noBarco) { c.x = barco.x + d; c.place(); } };
    TICKERS.push(anda);
    await mission('Jonas fugiu num barco para bem longe de Nínive. Mas ninguém consegue se esconder de Deus!');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  davi.play(waveR, 1600);
  await narrate('Deus falou com Jonas: vá até a grande cidade de Nínive e diga ao povo que pare de fazer coisas más. Mas Jonas não quis ir! Ele foi para o porto, para fugir num barco para o outro lado.');
  if (!alive(tk) || fase !== 'carga') return; count(carregadas + '/4'); arrowTo = () => fase === 'carga' ? 1300 : null;
  await mission('Ajude os marinheiros a carregar o barco: arraste a carga até o barco.');
}

/* ---------- 2. A TEMPESTADE (jogar a carga no mar; Jonas no mar; o grande peixe) ---------- */
async function sceneTempestade(tk) {
  sfxJonas(); camMode = Math.max(0, (WW - W) / 2); const CX = WW / 2, NY = 600;
  const barco = barcoAt(CX, NY, 900, 0);
  const mar = div('mar', layer); mar.style.width = WW + 'px'; mar.style.zIndex = 700;
  const chuva = div('chuva', fxl); chuva.style.width = WW + 'px';
  const rs = chuvaSom(), ts = tempestadeSom(); CLEANUP.push(() => { rs.stop(); ts.stop(); });
  const frente = barcoAt(CX, NY, 900, 220); frente.el.style.clipPath = 'polygon(0 77.4%, 100% 77.4%, 100% 90%, 0 90%)'; // amurada da frente: cobre as pernas
  const FUNDO = barco.h * .115, FUNDOC = barco.h * .095; // pés no meio do convés (não na amurada de trás)
  const jonas = new Puppet('jonas', { x: deckX(barco, .78), y: deckY(barco) + FUNDO, h: 170, z: 250 }); jonas.flip = -1;
  jonas.parts.head.style.backgroundImage = `url(${IMG}jonas_head_medo.webp?v=1)`; // na tempestade todo mundo está com medo
  const mari = pessoa('marinheiro_medo', 172, deckX(barco, .3), deckY(barco) + FUNDO, { z: 250 });
  let ang = 0, bob = 0, forca = 1, raio = performance.now() + 2000, raios = true;
  // carga no convés: balança junto com o barco
  const CARGA = [['caixa', 62, .04], ['jarro', 74, .15], ['saco', 58, .45], ['caixa', 62, .57], ['jarro', 74, .67]]; // nenhuma atrás das pessoas (o saco ficava preso atrás do marinheiro)
  const cargas = CARGA.map(([img, h, f]) => { const c = new Item(IMG + 'obj_' + img + '.webp', { x: deckX(barco, f), y: deckY(barco) + FUNDOC, ...sized(img, h), z: 320 }); c.f = f; c.el.classList.add('glow'); return c; });
  TICKERS.push(now => {
    const t = now / 1000; bob = Math.sin(t * 1.7) * 14 * forca; ang = Math.sin(t * 1.2) * 4.5 * forca;
    for (const b of [barco, frente]) { b.el.style.translate = `0 ${bob.toFixed(1)}px`; b.el.style.rotate = ang.toFixed(2) + 'deg'; }
    const rad = ang * Math.PI / 180, dy = x => (x - barco.x) * Math.sin(rad) + bob;
    for (const c of cargas) if (!c.got && !c.dragging) { c.x = deckX(barco, c.f); c.y = deckY(barco) + FUNDOC + dy(c.x); c.place(); }
    mari.y = deckY(barco) + FUNDO + dy(mari.x); mari.place();
    if (!jonas.gone) { jonas.y = deckY(barco) + FUNDO + dy(jonas.x); }
    if (raios && now > raio) { raio = now + 4000 + Math.random() * 4500; flash(); SFX.play('trovao'); }
  });
  let jogadas = 0;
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
    jonas.say('A culpa é minha!', 1500);
    await narrate('Mas a tempestade não parava. Então Jonas disse: a culpa é minha, eu fugi de Deus! Joguem-me no mar, e o mar vai se acalmar.');
    if (!alive(tk)) return;
    // 1) os marinheiros jogam o Jonas no mar (para a direita do barco)
    const LX = barco.x + barco.w / 2 + 130, MAR = 570; // onde ele cai / linha d'água
    camMode = clamp(LX + 170 - W / 2, 0, WW - W);
    hop(mari); await wait(350); if (!alive(tk)) return;
    jonas.gone = true; jonas.say('Aaaah!', 1100);
    { const x0 = jonas.x, y0 = jonas.y, h0 = jonas.h, t0 = performance.now();
      while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 1100), e = k * k * (3 - 2 * k);
        jonas.x = x0 + (LX - x0) * k; jonas.y = y0 + (MAR + 72 - y0) * e - Math.sin(k * Math.PI) * 190; jonas.h = h0 - 25 * e; jonas.rootRot = Math.sin(k * Math.PI) * 50;
        if (k >= 1) break; await new Promise(requestAnimationFrame); } }
    if (!alive(tk)) return;
    // 2) Jonas no mar: só a cabeça e os ombros de fora, balançando nas ondas
    jonas.rootRot = 0; jonas.zAdd = -120; splashAt(LX, MAR + 5); splashAt(LX + 30, MAR - 5);
    const JY = MAR + 72; let boiando = true;
    TICKERS.push(now => { if (boiando) { jonas.y = JY + Math.sin(now / 380) * 6 * forca; jonas.rootRot = Math.sin(now / 520) * 6; } });
    const socorro = setInterval(() => { if (boiando) { jonas.play(waveR, 1200); } }, 2600); CLEANUP.push(() => clearInterval(socorro));
    await wait(500); jonas.say('Socorro!', 1600); jonas.play(waveR, 1200); await wait(1200); if (!alive(tk)) return;
    // 3) a sombra do grande peixe (tubarão-baleia) chega por baixo d'água
    const SW = 660, SH = Math.round(SW * SIZES.tubarao[1] / SIZES.tubarao[0]);
    const sombra = new Item(IMG + 'obj_tubarao.webp', { x: WW + SW, y: MAR + 95 + SH / 2, w: SW, h: SH, drag: false, z: 0 });
    Object.assign(sombra.el.style, { filter: 'brightness(0) blur(2px)', opacity: .32, zIndex: 710 });
    let sombraNada = true;
    TICKERS.push(now => { if (!sombraNada) return; sombra.el.style.zIndex = 710; sombra.el.style.translate = `0 ${(Math.sin(now / 600) * 8).toFixed(1)}px`; });
    const fala = narrate('Mas Deus não abandonou Jonas: ele mandou um peixe enorme!');
    await sombra.flyTo(LX + 260, sombra.y, 2600, 0); if (!alive(tk)) return;
    await fala; if (!alive(tk)) return;
    let piscaS = true; TICKERS.push(now => { if (piscaS) sombra.el.style.opacity = (.34 + Math.sin(now / 260) * .12).toFixed(2); }); // pulsa: dá pra tocar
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
      mari.el.style.backgroundImage = `url(${IMG}obj_marinheiro.webp)`; // o marinheiro se acalma também
      await narrate('Os marinheiros jogaram Jonas no mar, e o grande peixe engoliu ele! Na mesma hora, o mar se acalmou.');
      if (!alive(tk)) return;
      await mission('O grande peixe engoliu o Jonas! Lá dentro, Jonas estava vivo e seguro.');
      if (alive(tk)) showNext(() => goScene(2));
    };
    async function salto() {
      // o desenho olha para a esquerda; aqui ele salta para a direita (espelhado). BOCA = ponto da boca no desenho.
      const BOCA = TUBARAO_BOCA, ox = (.5 - BOCA[0]) * SW, oy = (BOCA[1] - .5) * SH;
      const tb = div('', layer); Object.assign(tb.style, { position: 'absolute', width: SW + 'px', height: SH + 'px', backgroundImage: `url(${IMG}obj_tubarao_boca.webp)`, backgroundSize: '100% 100%', zIndex: 690, pointerEvents: 'none' });
      CLEANUP.push(() => tb.remove());
      // caminho da boca (curva): sai da água ao lado do Jonas, passa por ele subindo, faz o arco e mergulha
      const P = [[LX - 140, MAR + 300], [LX + 5, MAR - 270], [LX + 330, MAR - 290], [LX + 500, MAR + 300]];
      const bez = (t, i) => { const u = 1 - t; return u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]; };
      const JH = () => [jonas.x, jonas.y - jonas.h * .78]; // cabeça do Jonas
      let comeu = false, fora = false; const t0 = performance.now(), MS = 2300;
      SFX.play('onda');
      while (alive(tk)) {
        const k = Math.min(1, (performance.now() - t0) / MS), t = k < .5 ? .5 * Math.pow(k / .5, .8) : k; // sobe rápido, depois o arco
        const mx = bez(t, 0), my = bez(t, 1), dx = bez(Math.min(1, t + .01), 0) - bez(Math.max(0, t - .01), 0), dy = bez(Math.min(1, t + .01), 1) - bez(Math.max(0, t - .01), 1);
        const th = Math.atan2(dy, dx), c = Math.cos(th), s = Math.sin(th);
        const cx = mx - (ox * c - oy * s), cy = my - (ox * s + oy * c);
        tb.style.left = (cx - SW / 2) + 'px'; tb.style.top = (cy - SH / 2) + 'px'; tb.style.transform = `rotate(${th}rad) scaleX(-1)`;
        if (!fora && my < MAR) { fora = true; splashAt(mx, MAR); splashAt(mx + 60, MAR + 10); }
        const [jx, jy] = JH();
        if (!comeu && Math.hypot(mx - jx, my - jy) < 70 + jonas.h * .3) { // nhoc!
          comeu = true; boiando = false; jonas.remove(); SFX.play('gulp'); sparkle(mx, my - 20, 10);
          setTimeout(() => { tb.style.backgroundImage = `url(${IMG}obj_tubarao.webp)`; }, 120);
        }
        if (fora && t > .6 && my > MAR + 10 && !tb.mergulhou) { tb.mergulhou = true; splashAt(mx, MAR); splashAt(mx - 70, MAR + 10); splashAt(mx + 50, MAR - 5); }
        if (k >= 1) break; await new Promise(requestAnimationFrame);
      }
      if (!comeu) { boiando = false; jonas.remove(); } // segurança
      tb.remove(); await wait(500);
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
  davi.onTap = async () => {
    if (orou >= 3 || !davi.podeOrar) { davi.say('Está escuro aqui!', 1200); return; }
    davi.podeOrar = false; orou++; SFX.play('c' + (orou + 1)); escuro.style.opacity = (1 - orou / 3 * .85).toFixed(2);
    davi.say(['Senhor, me perdoa!', 'Eu vou obedecer!', 'Obrigado por cuidar de mim!'][orou - 1], 1700);
    sparkle(davi.x, davi.y - 260, 6); count(orou + '/3');
    await davi.play(k => ({ upperL: 150, upperR: -150, foreL: 35, foreR: -35, head: 6 * Math.sin(k * Math.PI) }), 1600);
    if (!alive(tk)) return; davi.podeOrar = true;
    if (orou === 3) {
      await narrate('Deus ouviu a oração de Jonas!'); if (!alive(tk)) return;
      await mission('Jonas orou e pediu perdão, e Deus ouviu. Agora o peixe vai nadar até a praia!');
      if (alive(tk)) showNext(() => goScene(3));
    }
  };
  await wait(400); if (!alive(tk)) return;
  await narrate('Jonas ficou dentro do grande peixe três dias e três noites. Lá dentro, Jonas orou a Deus e pediu perdão.');
  if (!alive(tk)) return; davi.podeOrar = true; count('0/3');
  await mission('Toque no Jonas para ele orar a Deus.');
}

/* ---------- 4. O GRANDE PEIXE (nada até a praia e põe o Jonas na areia) ---------- */
async function scenePeixe(tk) {
  sfxJonas(); davi = null; const PRAIA = WW - 420;
  const PX = sized('peixe', 260), peixe = new Item(IMG + 'obj_peixe.webp', { x: 380, y: 470, ...PX, drag: false, z: 600 });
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
  async function praia() {
    arrowTo = null; alvo.x = PRAIA - 220; alvo.y = 430; await wait(900); if (!alive(tk)) return;
    SFX.play('gulp'); hop(peixe);
    const jonas = new Puppet('jonas', { x: peixe.x + PX.w * .3, y: 420, h: 230 }); const x0 = jonas.x, t0 = performance.now();
    while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / 900); jonas.x = x0 + k * 60; jonas.y = 420 - Math.sin(k * Math.PI) * 160 + k * 180; if (k >= 1) break; await new Promise(requestAnimationFrame); }
    if (!alive(tk)) return;
    segue = false; camMode = clamp(jonas.x - W * .62, 0, WW - W); SFX.play('drop'); dust(jonas.x, jonas.y, 4); sparkle(jonas.x, jonas.y - 160, 8); jonas.say('Obrigado, meu Deus!', 1800);
    await wait(600); nadando = false; alvo.x = peixe.x - 700; alvo.y = 640; nadando = true; chegou = true;
    await mission('O peixe colocou o Jonas na praia, sãozinho! Deus deu a Jonas uma nova chance.');
    if (alive(tk)) showNext(() => goScene(4));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Deus mandou o peixe nadar até a praia.'); if (!alive(tk)) return;
  nadando = true; arrowTo = () => PRAIA;
  await mission('Leve o grande peixe até a praia: toque na água para onde ele deve nadar.');
}

/* ---------- 5. NÍNIVE (Jonas fala com o povo; o povo volta para Deus) ---------- */
async function sceneNinive(tk) {
  sfxJonas(); ground = { top: 590, bottom: 695 };
  makeJonas(260, 650);
  const POS = [[700, 640], [1120, 615], [1540, 660], [1960, 625]];
  let ouviram = 0;
  const povo = POVO.map(([img, h], i) => { const p = pessoa(img, h, POS[i][0], POS[i][1]); p.el.style.filter = 'grayscale(.75) brightness(.85)'; p.el.style.transition = 'filter 1s, rotate .4s'; p.ouviu = false; return p; });
  async function fala(p) {
    if (p.ouviu) return; p.ouviu = true; davi.walk = null; davi.flip = p.x > davi.x ? 1 : -1;
    davi.say(['Deus ama vocês!', 'Voltem para Deus!', 'Deus quer perdoar!', 'Parem de fazer o mal!'][ouviram % 4], 1600);
    await wait(1200); if (!alive(tk)) return;
    p.el.style.filter = ''; hop(p); SFX.play('c' + (2 + ouviram)); sparkle(p.x, p.y - p.h * .8, 6);
    bubbleAt(p, ['Perdão, Deus!', 'Vou mudar!', 'Obrigado, Jonas!', 'Deus é bom!'][ouviram % 4] + ' 🙏');
    ouviram++; count(`${ouviram}/4`);
    if (ouviram === 4 && alive(tk)) fim();
  }
  for (const p of povo) p.onTap = it => { if (Math.abs(it.x - davi.x) < 260) fala(it); else { SFX.play('pop'); hop(it); } };
  TICKERS.push(() => { if (!davi || davi.held) return; for (const p of povo) if (!p.ouviu && Math.abs(p.x - davi.x) < 130) fala(p); });
  arrowTo = () => { const p = povo.find(p => !p.ouviu); return p ? p.x : null; };
  davi.onTap = () => { SFX.play('pop'); davi.say(['Eu sou o Jonas!', 'Deus me mandou aqui!', 'Agora eu obedeço!'][Math.floor(Math.random() * 3)]); };
  async function fim() {
    arrowTo = null; await wait(1200); if (!alive(tk)) return;
    SFX.play('win'); davi.play((k, t) => ({ upperL: 130 + Math.sin(t * 10) * 12, upperR: -130 - Math.sin(t * 10) * 12, foreL: 25, foreR: -25, jump: Math.abs(Math.sin(k * Math.PI * 4)) * 30 }), 1800);
    for (const p of povo) { hop(p); sparkle(p.x, p.y - p.h, 5); }
    await narrate('O povo de Nínive ouviu Jonas, parou de fazer o mal e voltou para Deus. E Deus perdoou a cidade inteira, porque Deus é bondoso e ama todas as pessoas.');
    if (!alive(tk)) return;
    await mission('Deus nos dá uma nova chance, sempre que voltamos para ele.');
    if (alive(tk)) showNext(() => theEnd());
  }
  await wait(400); if (!alive(tk)) return;
  davi.play(waveR, 1600);
  await narrate('Então Deus falou de novo com Jonas: vá a Nínive! E dessa vez, Jonas obedeceu.');
  if (!alive(tk)) return; count('0/4');
  await mission('Leve o Jonas até as pessoas de Nínive para ele contar a mensagem de Deus.');
}
