/* =========================================================
   WORLD BIBLE — A ARCA DE NOÉ (4 cenas)
   Carregado ANTES do brincar.js: só registra a história (window.EXTRA_STORIES)
   e a lista de imagens a medir (window.ARCA_OBJS). As funções das cenas usam
   o que o brincar.js define (Item, Puppet, narrate, mission, TICKERS...) na hora em que rodam.
   O "jogador" continua na variável davi (aqui é o Noé, feito por makeNoe).
   ========================================================= */
'use strict';
window.ARCA_OBJS = ['arca', 'tabua', 'viga', 'martelo', 'escada', 'pomba', 'pomba_ramo', 'nuvem', 'leao', 'leoa', 'elefante', 'elefanta', 'girafa', 'girafa2', 'zebra', 'coelho', 'esposanoe', 'filho1', 'filho2', 'filho3', 'nora1', 'nora2', 'nora3'];

// porta da arca (fração da imagem obj_arca): x0, x1, y0, y1; folha da porta aberta: x0, x1
const ARK = { door: [.43, .567, .442, .86], leaf: [.569, .64] };
// animais (face: para que lado a figura olha: -1 esquerda, 1 direita)
// PROPORÇÃO (15/12/2026, usuário: "o tamanho dos humanos com relação à arca e aos animais está desproporcional, em toda a história de Noé"):
// nesta história as PESSOAS ficam menores (HUM) e os animais seguem a vida real em relação ao Noé (elefante ~1,7x, leão ~0,7x, coelho bem
// pequeno). Os bichos não podem crescer mais (a girafa já encosta no topo da tela no celular deitado), então quem diminui é a gente;
// a arca, do mesmo tamanho, fica proporcionalmente bem maior.
const HUM = .78, NOE_H = Math.round(290 * HUM);
const BICHOS = {
  leao: { h: 160, face: -1, som: 'roar', nome: 'Leão' }, leoa: { h: 140, face: -1, som: 'roarLeoa', nome: 'Leoa' },
  elefante: { h: 385, face: -1, som: 'trumpet', nome: 'Elefante' }, elefanta: { h: 345, face: -1, som: 'trumpet', nome: 'Elefanta' },
  girafa: { h: 460, face: -1, som: 'hum', nome: 'Girafa' }, girafa2: { h: 440, face: -1, som: 'hum', nome: 'Girafa' },
  zebra: { h: 215, face: 1, som: 'neigh', nome: 'Zebra' }, coelho: { h: 48, face: -1, som: 'squeak', nome: 'Coelho' },
};
// família de Noé (Gênesis 7:13): a esposa, os 3 filhos (Sem, Cam e Jafé) e as 3 noras
const FAMILIA = [['esposanoe', 272, 'Esposa de Noé'], ['filho1', 286, 'Sem'], ['filho2', 286, 'Cam'], ['filho3', 280, 'Jafé'], ['nora1', 262, 'Esposa de Sem'], ['nora2', 262, 'Esposa de Cam'], ['nora3', 262, 'Esposa de Jafé']];
const PARES = [['leao', 'leoa'], ['elefante', 'elefanta'], ['girafa', 'girafa2'], ['zebra', 'zebra'], ['coelho', 'coelho']];

window.EXTRA_STORIES = {
  noe: {
    titulo: 'A Arca de Noé', scenes: [
      { bg: 'obra', ww: 3000, name: 'Construindo a arca', run: sceneObra },
      { bg: 'obra', ww: 3000, name: 'Os animais', run: sceneBichos },
      { bg: 'diluvio', ww: 1500, name: 'O dilúvio', run: sceneDiluvio },
      { bg: 'monte', ww: 2000, name: 'O arco-íris', run: sceneArcoiris },
    ], fim: { h1: 'Deus cuida de nós e cumpre o que promete.', verso: '"Coloquei o meu arco-íris nas nuvens como sinal da minha promessa."', ref: 'Gênesis 9:13', perguntas: ['Que promessa de Deus você conhece?', 'Como você pode cuidar dos animais que Deus criou?'] },
  },
};

/* ---------- sons da arca (somados ao SFX do brincar.js na primeira cena) ---------- */
function sfxArca() {
  if (SFX.fx.roar) return; const { tone, noise } = SFX;
  Object.assign(SFX.fx, {
    roar: () => { noise(0, .9, .35, 260, .9); tone(120, 0, .9, 'sawtooth', .1, 70); },
    roarLeoa: () => { noise(0, .6, .28, 420, .9); tone(170, 0, .6, 'sawtooth', .08, 110); },
    trumpet: () => { tone(330, 0, .7, 'sawtooth', .12, 540); tone(660, .05, .6, 'square', .035, 950); },
    neigh: () => { for (let i = 0; i < 6; i++) tone(950 - i * 70, i * .09, .13, 'sawtooth', .07, 1050 - i * 70); },
    hum: () => { tone(210, 0, .8, 'sine', .22, 170); tone(420, 0, .6, 'sine', .05, 340); },
    squeak: () => { tone(1800, 0, .08, 'sine', .12, 2600); tone(1900, .13, .08, 'sine', .12, 2800); },
    knock: () => { tone(190, 0, .09, 'triangle', .28, 120); noise(0, .05, .25, 1800, 1); },
    thunder: () => { noise(0, 1.8, .35, 140, .6); tone(60, 0, 1.5, 'sine', .3, 30); },
    coo: () => { tone(520, 0, .25, 'sine', .12, 430); tone(500, .3, .3, 'sine', .12, 410); },
  });
  [523, 587, 659, 698, 784, 880, 988].forEach((f, i) => SFX.fx['c' + i] = () => { tone(f, 0, 1.2, 'triangle', .12); tone(f * 2, 0, .8, 'sine', .04); });
}
// chuva: rajadas de chiado que se emendam; nivel 0..1
function chuvaSom() {
  let g = .07; const id = setInterval(() => { try { SFX.noise(0, 1.1, g, 2400, .45); } catch { } }, 850);
  return { nivel: k => g = .07 * k, stop: () => clearInterval(id) };
}

/* ---------- ajudantes ---------- */
function arkAt(x, y, w = 900, z = -300) { // x = centro, y = base
  new Image().src = IMG + 'obj_arca_fechada.webp?v=1'; // pré-carrega a versão fechada
  const h = Math.round(w * SIZES.arca[1] / SIZES.arca[0]);
  const it = new Item(IMG + 'obj_arca.webp?v=1', { x, y, w, h, drag: false, z }); it.el.style.pointerEvents = 'none'; return it;
}
const doorPt = a => ({ x: a.x - a.w / 2 + a.w * (ARK.door[0] + ARK.door[1]) / 2, y: a.y - a.h + a.h * ARK.door[3] });
// rampa (tábua inclinada) da porta até o chão; lado -1 = desce para a esquerda
function rampa(a, lado = -1, esc = 1) {
  const d = doorPt(a), r = new Item(IMG + 'obj_tabua.webp', { x: d.x + lado * 120 * esc, y: a.y + 8 * esc, w: 270 * esc, h: 74 * esc, drag: false, z: -280 });
  r.el.style.pointerEvents = 'none'; if (lado > 0) r.el.style.transform = 'scaleX(-1)'; return r;
}
// fecha a porta da arca: a folha gira e fecha (tábuas tiradas da arca FECHADA, img/obj_arca_fechada.webp — brincar_imgtool/arca_fechada.js);
// no fim troca a arca inteira pela versão fechada (sem remendo nem emenda)
function fechaPorta(ark, anima = true) {
  const ARCA_FECHADA = 'url(' + IMG + 'obj_arca_fechada.webp?v=1)';
  const D = ARK.door, F = ARK.leaf, par = ark.el, ABERTA = ark.el.style.backgroundImage;
  const peca = (l, t, w, h) => ({ left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', backgroundImage: ARCA_FECHADA, backgroundSize: ark.w + 'px ' + ark.h + 'px', backgroundPosition: -l + 'px ' + -t + 'px' });
  const patch = div('', par); Object.assign(patch.style, { position: 'absolute' }, peca(ark.w * F[0], ark.h * D[2] - 8, ark.w * (F[1] - F[0]) + 6, ark.h * (D[3] - D[2]) + 16));
  const porta = div('porta', par); Object.assign(porta.style, peca(ark.w * D[0], ark.h * D[2], ark.w * (D[1] - D[0]), ark.h * (D[3] - D[2])));
  let tFecha = 0;
  const fecha = () => { ark.el.style.backgroundImage = ARCA_FECHADA; porta.style.display = 'none'; patch.style.display = 'none'; };
  if (!anima) { porta.style.transition = 'none'; void porta.offsetWidth; porta.classList.add('fechada'); fecha(); }
  else { void porta.offsetWidth; porta.classList.add('fechada'); tFecha = setTimeout(fecha, 950); }
  return { porta, patch, abre: () => { clearTimeout(tFecha); ark.el.style.backgroundImage = ABERTA; porta.style.display = ''; patch.style.display = ''; porta.style.transition = ''; void porta.offsetWidth; porta.classList.remove('fechada'); setTimeout(() => patch.remove(), 500); } };
}
function bicho(img, x, y, esc = 1) {
  const B = BICHOS[img], it = new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, B.h * esc) });
  it.kind = img; it.B = B; it.dir = B.face;
  bichoComPatas(it, img, B.face < 0); // folha de passos (olha p/ o mesmo lado que a figura antiga)
  it.onTap = o => { somBicho(o); hop(o); bubbleAt(o, o.B.nome + '!'); };
  return it;
}
// uma pessoa da família (figura de frente: não vira de lado)
function parente(k, x, y, esc = 1) {
  const [img, h, nome] = FAMILIA[k], it = new Item(IMG + 'obj_' + img + '.webp', { x, y, ...sized(img, h * HUM * esc) });
  it.kind = img; it.nome = nome; it.onTap = o => { SFX.play('pop'); hop(o); bubbleAt(o, o.nome); };
  return it;
}
async function andaPessoa(it, x, y, ms, tk) {
  // com folha de passos (FOLHAS_ANDAR[it.kind]) troca pela folha enquanto anda e volta à imagem parada no fim; sem folha, balanço
  const F = it.kind && FOLHAS_ANDAR[it.kind], w0 = it.w, tr0 = it.el.style.transform, bg0 = it.el.style.backgroundImage;
  if (F) usaFolha(it, it.kind);
  const x0 = it.x, y0 = it.y, t0 = performance.now(); let px = it.x;
  while (true) { const now = performance.now(), k = Math.min(1, (now - t0) / ms); it.x = lerp(x0, x, k); it.y = lerp(y0, y, k); if (F) andaVisual(it, it.x - px, now, k < 1); else passoPessoa(it, now, k < 1); px = it.x; it.place(); if (k >= 1 || (tk != null && !alive(tk))) break; await new Promise(requestAnimationFrame); }
  if (F) { it.folha = null; Object.assign(it.el.style, { backgroundImage: bg0, backgroundSize: '', backgroundPosition: '', transform: tr0 }); it.w = w0; it.place(); }
  else passoPessoa(it, 0, false);
}
function olha(it, dir) { if (!dir || it.dir === dir) return; it.dir = dir; if (it.folha) { it.olhaEsq = dir < 0; it.el.style.transform = dir < 0 ? 'scaleX(-1)' : ''; return; } it.el.style.transform = dir === it.B.face ? '' : 'scaleX(-1)'; }
const somBicho = it => SFX.play(it.B.som);
const hop = it => { it.el.classList.remove('hop'); void it.el.offsetWidth; it.el.classList.add('hop'); };
const trot = (it, now, on) => { if (it.folha) { const dx = it.x - (it.__lx ?? it.x); it.__lx = it.x; andaVisual(it, dx, now, on); return; } it.el.style.translate = on ? `0 ${(-Math.abs(Math.sin(now / 90 + it.x * .01)) * 7).toFixed(1)}px` : ''; };
// anda até (x,y) em ms, trotando
async function andaBicho(it, x, y, ms, tk) {
  const x0 = it.x, y0 = it.y, t0 = performance.now(); olha(it, x > x0 ? 1 : -1);
  while (true) { const now = performance.now(), k = Math.min(1, (now - t0) / ms); it.x = lerp(x0, x, k); it.y = lerp(y0, y, k); trot(it, now, k < 1); it.place(); if (k >= 1 || (tk != null && !alive(tk))) break; await new Promise(requestAnimationFrame); }
}
const noeCheer = (ms = 1800) => davi.festa(ms);

/* ---------- 1. CONSTRUINDO A ARCA em 2 fases: ESTRUTURA (vigas grossas) e depois ACABAMENTO (tábuas por fora) ---------- */
async function sceneObra(tk) {
  sfxArca(); ground = { top: 585, bottom: 695 };
  // arca ENORME (bem maior que o Noé): ocupa quase a tela inteira
  const AW = 1600, AX = 2150, AY = 690, A0 = AX - AW / 2;
  const ghost = arkAt(AX, AY, AW); ghost.el.style.filter = 'grayscale(1) brightness(1.6)'; ghost.el.style.opacity = '.28';
  // esqueleto (vigas) aparece de baixo pra cima na fase 1; o casco de tábuas cobre por cima na fase 2
  const AH = Math.round(AW * SIZES.arca[1] / SIZES.arca[0]);
  const est = new Item(IMG + 'obj_arca_estrutura.webp?v=1', { x: AX, y: AY, w: AW, h: AH, drag: false, z: -299 }); est.el.style.pointerEvents = 'none';
  const ark = arkAt(AX, AY, AW, -298);
  for (const e of [est, ark]) { e.el.style.clipPath = 'inset(100% 0 0 0)'; e.el.style.transition = 'clip-path .7s ease-out'; }
  const ladder = new Item(IMG + 'obj_escada.webp', { x: A0 + 150, y: AY + 2, ...sized('escada', 420), drag: false, z: -250 }); ladder.el.style.pointerEvents = 'none';
  makeNoe(470, 650, NOE_H); walkMin = () => 450; // à esquerda é a horta do cenário: não pisar nas cenouras/couves
  // FÍSICA (pedido 11/12/2026): o casco desce até o chão, então o Noé NÃO anda na frente dele (parecia flutuar em cima da madeira).
  // O chão dele vai só até o pé da escada; para pregar cada peça ele SOBE A ESCADA — um degrau a mais a cada peça — martela e desce.
  const PE = A0 - 10; // onde ele para, ao pé da escada
  walkMax = () => PE;
  // degraus medidos na imagem da escada (203x326, escala 420/326): altura do degrau acima do chão e o x do meio do degrau
  const DEGRAUS = [[95, A0 + 115], [161, A0 + 134], [223, A0 + 152], [289, A0 + 175], [350, A0 + 193]];
  // SUBIR/DESCER A ESCADA (15/12/2026, usuário: "movimento de subir a escada para o Noé... subir e descer, de forma correta"):
  // folhas de 6 quadros do Gemini (poses.json noe.subir = com a madeira no ombro, joelho alto, mão no degrau; noe.descer = mãos livres
  // agarrando os degraus, descendo de ré). Cada degrau = meio ciclo (3 quadros): levanta a perna, apoia, empurra — e o corpo só sobe
  // quando a perna empurra (antes ele subia deslizando com um pulinho).
  let qd = 0;
  const passo = async (x1, l1, ms, pose) => { const x0 = davi.x, l0 = davi.lift || 0, t0 = performance.now(), q0 = qd;
    if (pose && POSES.noe && POSES.noe[pose] && davi.posing !== pose) { davi.semPoseParado = true; davi.setPose(pose, true); }
    SFX.play('step'); while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / ms);
      if (pose && davi.posing === pose) davi.poseFrame(q0 + Math.min(2, Math.floor(k * 3)));
      const e = k < .35 ? 0 : ease((k - .35) / .65); // 1º levanta o pé (parado), depois o corpo sobe/desce
      davi.x = lerp(x0, x1, e); davi.lift = lerp(l0, l1, e); davi.place(); if (k >= 1) break; await wait(16); }
    qd = (q0 + 3) % 6; };
  const largaPose = () => { if (davi.posing === 'subir' || davi.posing === 'subirViga' || davi.posing === 'descer') davi.setPose(davi.poseParado || null, true); davi.semPoseParado = false; };
  // 15/12/2026 (usuário: 'subia com a viga e na escada virava tábua'): na fase da ESTRUTURA sobe com a folha da viga marrom (noe.subirViga)
  async function sobe(ate, pose = 'subir') { qd = 0; for (let r = 0; r < ate && alive(tk); r++) await passo(DEGRAUS[r][1], DEGRAUS[r][0], 420, pose); largaPose(); }
  async function desce(de) { qd = 0; for (let r = de - 2; r >= -1 && alive(tk); r--) await passo(r < 0 ? PE : DEGRAUS[r][1], r < 0 ? 0 : DEGRAUS[r][0], 330, 'descer'); largaPose(); davi.lift = 0; davi.place(); }
  // martelo SEGURO na mão direita: a mão aberta do boneco some e entra a mão FECHADA no cabo (Gemini: raw/noe_mao_martelo.png),
  // com o punho da manga no mesmo lugar do antebraço (alinhado offline: brincar_imgtool, escala 134 / punho em (24,21) / 14°)
  davi.parts.foreR.style.backgroundImage = 'none';
  const ham = new Item(IMG + 'obj_noe_mao_martelo.webp?v=1', { x: 0, y: 0, w: 10, h: 10, drag: false });
  ham.attach(davi, 'foreR', 46.4, -71.4, 134, 154, 14, '33.3% 60.1%');
  // parado com o martelo = desenho inteiro do Gemini (braço livre caído, mão fechada no cabo: poses.json noe.martelo)
  if (POSES.noe && POSES.noe.martelo) davi.poseParado = 'martelo';
  // MARTELAR (11/12/2026): 6 quadros do Gemini, de lado virado para a arca (poses.json noe.martelar:
  // 0 baixo, 1 subindo, 2 lá em cima, 3 descendo, 4 bate na madeira, 5 voltando) — nada de girar o braço recortado
  let martelando = false;
  async function hammer(n = 2) {
    if (martelando) return; if (!(POSES.noe && POSES.noe.martelar)) return;
    martelando = true; davi.semPoseParado = true; davi.setPose('martelar', true);
    const SEQ = [[0, 70], [1, 90]];
    for (let i = 0; i < n; i++) SEQ.push([2, 130], [3, 65], [4, 170, 1], ...(i < n - 1 ? [[3, 90]] : []));
    SEQ.push([5, 110], [0, 80]);
    for (const [f, ms, toc] of SEQ) { if (davi.walk || davi.held || davi.posing !== 'martelar') break; davi.poseFrame(f); if (toc) SFX.play('knock'); await wait(ms); }
    if (davi.posing === 'martelar') davi.setPose(davi.walk || davi.held ? null : davi.poseParado || null, true); // volta direto à pose parada (sem piscar o boneco)
    davi.semPoseParado = false; martelando = false;
  }
  // as 2 fases: cada uma com seu tipo de madeira, sua folha de caminhada e o que ela revela
  const FASES = [
    { nome: 'Estrutura', img: 'viga', h: 74, walk: 'andarViga', reveal: est, spots: [[560, 690], [760, 640], [940, 700], [1100, 632], [1240, 690]],
      pega: ['Upa! Que pesada!', 'Essa viga é forte!', 'Vou levar para a arca!'],
      falas: ['Uma viga!', 'Que viga pesada!', 'A estrutura está subindo!', 'Mais uma viga!', 'A última viga!'] },
    { nome: 'Acabamento', img: 'tabua', h: 58, walk: 'andarTabua', reveal: ark, spots: [[520, 690], [650, 630], [780, 682], [900, 612], [1010, 664], [1130, 700], [1235, 628], [960, 705]],
      pega: ['Vou levar para a arca!', 'Upa!', 'Essa é boa!'],
      falas: ['Uma tábua!', 'Mais uma!', 'Toc, toc, toc!', 'Que arca grande!', 'Vai ficando forte!', 'Toc, toc!', 'Só mais uma!', 'A última!'] },
  ];
  let fase = null, built = 0, done = false, carrying = null, putting = false, planks = [];
  function poeMadeira(F) {
    const N = F.spots.length; built = 0; fase = F;
    planks = F.spots.map(([x, y], i) => {
      const p = new Item(IMG + 'obj_' + F.img + '.webp', { x, y, ...sized(F.img, F.h) }); p.el.style.rotate = (i % 2 ? 6 : -5) + 'deg'; p.el.classList.add('glow');
      p.onTap = it => { if (Math.abs(it.x - davi.x) < 220) pick(it); else { SFX.play('pop'); hop(it); } };
      p.onDrop = (it, pt) => { if (it.got) return; if (overPup(davi, pt, 30)) pick(it); else if (pt.x > A0 - 60 && pt.y > AY - AH && !carrying && !putting) { it.x = clamp(it.x, 400, PE - 40); it.y = 690; it.place(); pick(it); davi.walkTo(PE, 690); } else { it.y = clamp(it.y, 595, 705); it.place(); } };
      sparkle(x, y - 20, 4); return p;
    });
    count(`${F.nome} 0/${N}`);
  }
  // PEGAR NO OMBRO (como o Davi pega a ovelha): o Noé anda de lado com a madeira (folhas "andarViga"/"andarTabua" do Gemini)
  function pick(it) {
    if (it.got || done || !fase) return;
    if (carrying || putting) { davi.say('Uma de cada vez!', 1100); return; }
    carrying = it; it.got = true; it.drag = false; it.el.classList.remove('glow'); it.el.style.visibility = 'hidden';
    if (POSES.noe && POSES.noe[fase.walk]) davi.walkKey = fase.walk;
    SFX.play('pop'); davi.say(fase.pega[planks.filter(p => p.got).length % 3], 1200);
  }
  // chegou na arca com a madeira: põe no lugar e martela
  // chegou ao pé da escada com a madeira: sobe até o degrau da vez (um a mais a cada peça), prega virado para a arca e desce
  async function deliver() {
    const it = carrying; if (!it || putting) return; putting = true; davi.walk = null; davi.preso = true;
    const F = fase, N = F.spots.length, deg = Math.min(DEGRAUS.length, Math.ceil((built + 1) * DEGRAUS.length / N));
    davi.x = Math.min(davi.x, PE); davi.y = 690; davi.flip = 1; davi.place();
    await wait(150); if (!alive(tk)) return;
    await sobe(deg, F.img === 'viga' && POSES.noe && POSES.noe.subirViga ? 'subirViga' : 'subir'); if (!alive(tk)) return; // sobe com a madeira no ombro (viga ou tábua)
    davi.walkKey = null; davi.walkSprite(false); carrying = null;
    const pe = 690 - davi.lift; // altura dos pés dele agora
    it.el.style.rotate = '0deg'; it.x = davi.x + 50; it.y = pe - 200; it.el.style.visibility = ''; it.place();
    await fix(it, davi.x + 200, pe - 120); if (!alive(tk)) return;
    await wait(250); await desce(deg); if (!alive(tk)) return;
    davi.preso = false; putting = false;
    if (built === N) { if (F === FASES[0]) proxFase(); else if (!done) { done = true; arrowTo = null; finish(); } }
  }
  async function fix(it, tx, ty) {
    const F = fase, N = F.spots.length;
    await it.flyTo(tx, ty, 500, 60); if (!alive(tk)) return; it.remove();
    built++; F.reveal.el.style.clipPath = `inset(${(100 - built / N * 100).toFixed(1)}% 0 0 0)`;
    davi.say(F.falas[built - 1], 1300); dust(tx, ty + 30, 3); sparkle(tx, ty - 20, 5); count(`${F.nome} ${built}/${N}`);
    await hammer(2);
  }
  async function proxFase() {
    fase = null; await wait(900); if (!alive(tk)) return;
    est.el.style.clipPath = ''; SFX.play('win'); sparkle(AX - 300, AY - 300, 10); noeCheer(1400);
    await narrate('A estrutura da arca ficou pronta! Agora vem o acabamento: cobrir a arca por fora com tábuas, bem firmes.');
    if (!alive(tk)) return; poeMadeira(FASES[1]);
    await mission('Agora o acabamento: leve as tábuas até a arca para cobrir a parte de fora.');
  }
  TICKERS.push(() => {
    if (!davi || davi.held || done || !fase) return;
    if (carrying) { if (!putting && davi.x >= A0 - 40) deliver(); return; }
    if (putting) return;
    const p = planks.find(p => !p.got && !p.dragging && Math.abs(p.x - davi.x) < 85 && Math.abs(p.y - davi.y) < 75); if (p) pick(p);
  });
  arrowTo = () => { if (!fase) return null; if (carrying) return A0 + 60; const p = planks.filter(p => !p.got).sort((a, b) => Math.abs(a.x - davi.x) - Math.abs(b.x - davi.x))[0]; return p ? p.x : null; };
  davi.onTap = () => { SFX.play('pop'); if (carrying) { davi.say('Vou levar para a arca!'); return; } davi.say(['Eu sou o Noé!', 'Deus mandou construir uma arca!', 'Toc, toc, toc!'][Math.floor(Math.random() * 3)]); hammer(1); };
  async function finish() {
    await wait(800); if (!alive(tk)) return;
    ghost.remove(); est.remove(); ark.el.style.clipPath = ''; ladder.el.style.transition = 'opacity .8s'; ladder.el.style.opacity = '0';
    camLook(A0 + W / 2 - 120); SFX.play('win'); sparkle(davi.x + 300, AY - 300, 12); davi.say('Pronta!', 1500); noeCheer();
    await mission('A arca ficou pronta! Grande e forte, do jeito que Deus mandou.');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate('Noé amava a Deus e fazia o que é certo. Um dia, Deus falou: Noé, construa uma arca bem grande, porque vai chover muito! E Noé obedeceu.');
  if (!alive(tk) || done) return;
  poeMadeira(FASES[0]);
  await mission('Primeiro, a estrutura: leve o Noé até uma viga grossa, ele põe no ombro e carrega até a arca.');
}

/* ---------- 2. OS ANIMAIS (seguem o Noé em fila e entram na arca, de dois em dois) ---------- */
async function sceneBichos(tk) {
  sfxArca(); ground = { top: 592, bottom: 698 };
  const AX = 2150, AY = 690, TOT = PARES.length * 2;
  const ark = arkAt(AX, AY, 1600), door = doorPt(ark); rampa(ark, -1);
  ground.topAt = x => x > ark.x - ark.w / 2 + 30 ? AY - 4 : ground.top; // na frente do casco: pé no chão, não na madeira
  makeNoe(470, 650, NOE_H); walkMin = () => 450; // não pisar na horta do cenário
  walkMax = () => door.x - 290;
  const POS = [[690, 676], [810, 694], [900, 616], [1040, 628], [1450, 640], [1570, 652], [1170, 696], [1290, 704], [990, 708], [1060, 714]]; // cada par começa junto (antes o coelho ficava longe do outro) // leão, leoa, elefantes, girafas (fundo), zebras, coelhos
  const all = [];
  PARES.forEach(([a, b], pi) => [a, b].forEach((img, k) => { const [x, y] = POS[pi * 2 + k]; const it = bicho(img, x, y); it.par = pi; all.push(it); }));
  const fila = []; let dentro = 0, entrando = false, done = false;
  const parDe = it => all.find(o => o !== it && o.par === it.par);
  // DE DOIS EM DOIS (pedido 11/12/2026): chamou um bicho, o par dele vem junto
  function segue(it, soPar) { if (it.in || fila.includes(it)) return; fila.push(it); if (!soPar) { const p = parDe(it); if (p && !p.in && !p.dragging && !fila.includes(p)) segue(p, true); } if (soPar) { hop(it); return; } somBicho(it); hop(it); davi.say(['Venham comigo!', 'Vamos para a arca!', 'Isso, me sigam!'][fila.length % 3], 1300); }
  for (const it of all) {
    it.onPick = () => { somBicho(it); const i = fila.indexOf(it); if (i >= 0) fila.splice(i, 1); it.el.style.translate = ''; };
    it.onDrop = (o, pt) => { if (o.in) return; if (pt.x > AX - 800 && pt.y > AY - 540) entra(o); else { o.y = clamp(o.y, ground.top, 706); o.place(); if (overPup(davi, pt, 40)) segue(o); } };
  }
  // rastro do Noé: a fila vai pisando onde ele pisou
  const trail = [];
  // ponto do rastro que fica a D px (medidos pelo caminho) atrás do Noé
  const atras = D => { let d = 0; for (let i = trail.length - 1; i > 0; i--) { const a = trail[i], b = trail[i - 1], l = Math.hypot(a.x - b.x, a.y - b.y); if (d + l >= D) { const k = (D - d) / l; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } d += l; } return null; };
  TICKERS.push((now, dt) => {
    if (!davi || davi.el.style.opacity === '0') return;
    const gy = clamp(davi.y, ground.top, ground.bottom); // segurado no ar: o rastro fica no chão (bicho não voa)
    const last = trail[trail.length - 1]; if (!last || Math.hypot(davi.x - last.x, gy - last.y) > 6) trail.push({ x: davi.x, y: gy }); if (trail.length > 900) trail.shift();
    // ARRASTANDO O NOÉ (pedido 11/12/2026): passar com ele por cima/perto do bicho também chama (antes só andando com toque)
    if (!entrando) for (const it of all) if (!it.in && !it.dragging && !fila.includes(it) && Math.abs(it.x - davi.x) < (davi.held ? 140 : 115) && Math.abs(it.y - gy) < (davi.held ? 130 : 80)) segue(it);
    // fila em PARES: os dois do mesmo par andam lado a lado (um um pouco mais à frente/atrás no chão), um par atrás do outro
    let acc = 50; const grupos = [];
    for (const it of fila) { const g = grupos.find(g => g.par === it.par); if (g) g.its.push(it); else grupos.push({ par: it.par, its: [it] }); }
    grupos.sort((a, b) => Math.min(...a.its.map(o => Math.abs(o.x - davi.x))) - Math.min(...b.its.map(o => Math.abs(o.x - davi.x)))); // quem está mais perto do Noé vai na frente (ninguém cruza a fila)
    const slot = new Map();
    for (const g of grupos) { const w = Math.max(...g.its.map(o => o.w)); acc += w * .32; g.its.forEach((o, j) => slot.set(o, { dist: acc + j * 30, dy: j ? 16 : -6 })); acc += w * .2; } // pares lado a lado: fila curta
    fila.forEach((it, i) => {
      if (it.dragging || it.going) return;
      const sl = slot.get(it), p = atras(sl.dist); if (!p) { trot(it, now, false); olha(it, Math.sign(davi.x - it.x) || 1); return; } // ainda não tem rastro tão longo: espera no lugar (não anda pra trás)
      if (Math.abs(p.x - davi.x) > Math.abs(it.x - davi.x) + 4) { // nunca se afasta do Noé: espera ele ir na frente…
        const pr = parDe(it), lado = Math.sign(davi.x - it.x) || 1;
        if (pr && !pr.in && !pr.dragging && Math.abs(pr.x - davi.x) < Math.abs(it.x - davi.x) - 80) { // …mas encosta no par que está mais à frente
          const tx = pr.x - lado * 60, ddx = tx - it.x, kk = Math.min(1, dt * 3); it.x += ddx * kk; it.y += (clamp(pr.y + sl.dy, ground.top, 706) - it.y) * kk; olha(it, ddx > 0 ? 1 : -1); trot(it, now, Math.abs(ddx) > 1.2);
        } else { trot(it, now, false); olha(it, lado); } // esperando: olha para o Noé
        it.place(); return; }
      const dx = p.x - it.x, k = Math.min(1, dt * 5); it.x += dx * k; it.y += (clamp(p.y + sl.dy, ground.top, 706) - it.y) * k;
      if (Math.abs(dx) > 1.5) olha(it, dx > 0 ? 1 : -1); trot(it, now, Math.abs(dx) > 1.2); it.place();
    });
    if (!entrando && fila.length && davi.x >= walkMax() - 40 && !davi.held) entraFila();
  });
  // de vez em quando um animal parado dá uns passinhos
  let nextW = performance.now() + 2500;
  TICKERS.push(now => { if (now < nextW || !davi || !(davi.walk || davi.held)) return; /* 21/12/2026: Noé parado = bichos parados; só passeiam enquanto ele anda */ nextW = now + 1800 + Math.random() * 1800; const s0 = all[Math.floor(Math.random() * all.length)], dupla = [s0, parDe(s0)].filter(Boolean); if (dupla.some(s => s.in || s.dragging || fila.includes(s) || s.going)) return; const dx = Math.random() * 140 - 70; dupla.forEach((s, j) => { const nx = clamp(s.x + dx, 120, walkMax() - 60); s.going = true; setTimeout(() => andaBicho(s, nx, s.y, 900).then(() => { s.going = false; s.el.style.translate = ''; }), j * 220); }); }); // o par passeia junto
  async function entraFila() {
    entrando = true; davi.walk = null; davi.say('Para dentro da arca!', 1500);
    for (const it of fila.slice()) { if (!alive(tk)) return; entra(it); await wait(650); }
    entrando = false;
  }
  async function entra(it) {
    if (it.in) return; it.in = true; it.going = true; it.drag = false; const i = fila.indexOf(it); if (i >= 0) fila.splice(i, 1);
    { const p = parDe(it); if (p && !p.in && !p.dragging) setTimeout(() => entra(p), 380); } // o par vai junto
    somBicho(it);
    await andaBicho(it, door.x - 250, AY - 2, clamp(Math.abs(door.x - 250 - it.x) * 2.2, 200, 1400), tk); if (!alive(tk)) return;
    await andaBicho(it, door.x, door.y + 2, 700, tk); if (!alive(tk)) return;
    it.el.style.transition = 'opacity .35s, scale .35s'; it.el.style.opacity = '0'; it.el.style.scale = '.7';
    await wait(360); it.el.style.display = 'none'; sparkle(door.x, door.y - 70, 5);
    dentro++; count(`${dentro}/${TOT}`);
    if (all.filter(o => o.par === it.par).every(o => o.in && o.el.style.display === 'none')) { SFX.play('win'); const b = div('bubble', layer); b.textContent = 'De dois em dois! 💕'; b.style.left = door.x + 'px'; b.style.top = (door.y - 150) + 'px'; setTimeout(() => b.remove(), 1600); }
    if (dentro === TOT && !done) { done = true; finish(); }
  }
  davi.onTap = () => { SFX.play('pop'); davi.say(['Venham, bichinhos!', 'Deus cuida de todos!', 'De dois em dois!'][Math.floor(Math.random() * 3)]); davi.tchau(1400); };
  arrowTo = () => fila.length ? walkMax() : (() => { const s = all.filter(o => !o.in).sort((a, b) => Math.abs(a.x - davi.x) - Math.abs(b.x - davi.x))[0]; return s ? s.x : null; })();
  async function finish() {
    arrowTo = null; await wait(500); if (!alive(tk)) return;
    await narrate('Todos os animais entraram na arca, de dois em dois! Depois, Noé e a família dele também entraram.');
    if (!alive(tk)) return;
    walkMax = () => WW - 60;
    // a família chega por trás do Noé e entra na arca com ele
    const fam = FAMILIA.map((f, k) => { const it = parente(k, davi.x - 150 - k * 95, 640 + (k % 2) * 34); it.drag = false; it.el.style.opacity = '0'; it.el.style.transition = 'opacity .5s'; return it; });
    void document.body.offsetWidth; fam.forEach(it => it.el.style.opacity = '1');
    davi.say('Venham, família! Vamos entrar!', 1800); await wait(900); if (!alive(tk)) return;
    const entraP = async (it, d) => { await wait(d); if (!alive(tk)) return; await andaPessoa(it, door.x - 250, AY - 2, clamp(Math.abs(door.x - 250 - it.x) * 2.6, 300, 2600), tk); if (!alive(tk)) return; await andaPessoa(it, door.x, door.y + 2, 700, tk); it.el.style.transition = 'opacity .35s, scale .35s'; it.el.style.opacity = '0'; it.el.style.scale = '.7'; await wait(360); it.el.style.display = 'none'; sparkle(door.x, door.y - 70, 4); };
    const vao = fam.map((it, k) => entraP(it, 500 + k * 420));
    await davi.walkTo(door.x - 250, AY - 2); if (!alive(tk)) return;
    await davi.walkTo(door.x, door.y + 4); if (!alive(tk)) return;
    davi.el.style.transition = 'opacity .4s'; davi.el.style.opacity = '0';
    await Promise.all(vao); await wait(300); if (!alive(tk)) return;
    fechaPorta(ark); SFX.play('knock'); setTimeout(() => SFX.play('drop'), 700);
    await narrate('E Deus fechou a porta da arca.');
    if (alive(tk)) showNext(() => goScene(2));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Então Deus mandou os animais para a arca: de dois em dois, um macho e uma fêmea de cada tipo.');
  if (!alive(tk) || done) return; count(dentro + '/' + TOT);
  await mission('Leve os animais até a arca: passe com o Noé perto deles e eles vão atrás! Ou arraste cada um até a porta.');
}

// POMBA VOANDO (15/12/2026, usuário: 'essa pomba precisa fazer movimento de voo'): folhas de 6 quadros do Gemini (batida de asa),
// alinhadas pelo bico (brincar_imgtool/pomba_folha.js). Durante o voo os quadros giram; parada, volta ao desenho normal.
const POMBA_VOO = { voo: ['obj_pomba_voo.webp', 6, 285, 305], ramo: ['obj_pomba_ramo_voo.webp', 6, 285, 305] };
function asas(it, k, h = 120) {
  const [src, n, fw, fh] = POMBA_VOO[k]; it.w = Math.round(h * fw / fh); it.h = h; it.place();
  Object.assign(it.el.style, { backgroundImage: `url(${IMG}${src})`, backgroundSize: `${n * 100}% 100%`, backgroundPosition: '0% 0' });
  let f = 0; it.batendo = true; clearInterval(it.asasT);
  it.asasT = setInterval(() => { if (!it.batendo || !it.el.isConnected) { clearInterval(it.asasT); return; } f = (f + 1) % n; it.el.style.backgroundPosition = `${(f / (n - 1) * 100).toFixed(2)}% 0`; if (f === 0) SFX.tone(900, 0, .04, 'sine', .015, 700); }, 70);
  CLEANUP.push(() => clearInterval(it.asasT));
}
function pousa(it, img, h = 90) { it.batendo = false; clearInterval(it.asasT); const P = sized(img, h); it.w = P.w; it.h = P.h; Object.assign(it.el.style, { backgroundImage: `url(${IMG}obj_${img}.webp)`, backgroundSize: '', backgroundPosition: '' }); it.place(); }
// (pré-carga quando a pomba aparece: IMG só existe depois que o brincar.js carrega)

/* ---------- 3. O DILÚVIO (a arca balança na água; espiar, tirar as nuvens, soltar a pomba) ---------- */
async function sceneDiluvio(tk) {
  sfxArca(); camMode = Math.max(0, (WW - W) / 2);
  const CX = WW / 2, AY = 660, ark = arkAt(CX, AY, 1100, 0), roof = AY - ark.h; fechaPorta(ark, false);
  ark.el.style.pointerEvents = 'auto'; ark.el.style.cursor = 'pointer';
  const mar = div('mar', layer); mar.style.width = WW + 'px'; mar.style.zIndex = 700;
  const chuva = div('chuva', fxl); chuva.style.width = WW + 'px';
  const rs = chuvaSom(); CLEANUP.push(() => rs.stop(), () => { BGL.far.style.filter = ''; BGL.mid.style.filter = ''; BGL.near.style.filter = ''; });
  let raios = true, raio = performance.now() + 2500, fase = 'chuva';
  TICKERS.push(now => {
    const t = now / 1000; ark.el.style.translate = `0 ${(Math.sin(t * 1.6) * 8).toFixed(1)}px`; ark.el.style.rotate = (Math.sin(t * 1.1) * 2.2).toFixed(2) + 'deg';
    if (raios && now > raio) { raio = now + 4500 + Math.random() * 5000; flash(); SFX.play('thunder'); }
  });
  // 1) espiar: um bicho aparece por cima do telhado
  const vez = ['girafa', 'elefante', 'leao', 'zebra', 'coelho', 'leoa', 'elefanta', 'girafa2']; let espiadas = 0, espiando = false;
  ark.onTap = async () => {
    if (fase !== 'espiar' || espiando) { SFX.play('knock'); return; } espiando = true;
    const img = vez[espiadas % vez.length], B = BICHOS[img], S = sized(img, B.h * .8), x = CX - 220 + Math.random() * 440;
    const b = new Item(IMG + 'obj_' + img + '.webp', { x, y: roof + S.h + 30, ...S, drag: false, z: 0 }); b.el.style.pointerEvents = 'none'; b.z = 300 - Math.round(b.y); b.place(); b.B = B;
    if (Math.random() < .5) b.el.style.transform = 'scaleX(-1)';
    SFX.play(B.som); const y0 = b.y, y1 = roof + S.h * .45;
    for (let k = 0; k <= 1; k += .08) { b.y = lerp(y0, y1, ease(k)); b.z = 300 - Math.round(b.y); b.place(); await wait(16); }
    bubbleAt(b, B.nome + '!'); espiadas++; count(`${Math.min(espiadas, 5)}/5`);
    await wait(1100);
    for (let k = 0; k <= 1; k += .1) { b.y = lerp(y1, y0, ease(k)); b.z = 300 - Math.round(b.y); b.place(); await wait(16); }
    b.remove(); espiando = false;
    if (espiadas === 5 && alive(tk)) nuvens();
  };
  // 2) arrastar as nuvens para longe
  async function nuvens() {
    fase = 'nuvens'; count('');
    await narrate('Depois de muitos dias, Deus se lembrou de Noé e mandou um vento forte.'); if (!alive(tk)) return;
    const NV = sized('nuvem', 150); let restam = 4;
    // NUVENS SEMPRE NA TELA (21/12/2026, usuário: 'no tablet as nuvens da direita e da esquerda estão muito fora da imagem'): espalhadas
    // pela largura que a tela mostra de verdade (W muda com o aparelho), longe da borda onde já contariam como 'tiradas'
    const BORDA = Math.min(190, W * .16), meio = Math.max(0, (WW - W) / 2) + Math.min(W, WW) / 2, passo = Math.min(NV.w * 1.02, Math.max(110, (Math.min(W, WW) - 2 * BORDA - NV.w) / 3)); // (21/12 noite, usuário: 'mais no meio da tela') juntinhas no centro, quase encostando
    [[-1.5, 370], [-.5, 330], [.5, 345], [1.5, 380]].map(([k, y]) => [meio + k * passo, y]).forEach(([x, y], i) => {
      const n = new Item(IMG + 'obj_nuvem.webp', { x, y, ...NV, z: 2600 }); n.el.classList.add('glow', 'balanca'); n.el.style.animationDelay = (i * .4) + 's';
      n.onTap = it => { SFX.play('pop'); hop(it); };
      n.onDrop = async it => {
        if (it.gone) return; const sx = it.x - camX;
        if (sx < BORDA || sx > W - BORDA || it.y < 230) {
          it.gone = true; it.drag = false; it.el.classList.remove('glow'); SFX.play('whoosh');
          await it.flyTo(sx < W / 2 ? camX - 320 : camX + W + 320, 80, 700, 40); it.remove();
          restam--; count(`${4 - restam}/4`); chuva.style.opacity = (restam / 4).toFixed(2); rs.nivel(restam / 4);
          if (restam === 0 && alive(tk)) parou();
        } else { it.y = clamp(it.y, 290, 430); it.place(); }
      };
    });
    count('0/4'); await mission('Arraste as nuvens de chuva para longe, para fora da tela!');
  }
  // 3) a chuva parou: soltar a pomba
  async function parou() {
    fase = 'pomba'; raios = false; rs.stop(); chuva.remove(); count('');
    for (const k of ['far', 'mid', 'near']) { BGL[k].style.transition = 'filter 2.5s'; BGL[k].style.filter = 'brightness(1.45) saturate(1.35) hue-rotate(-8deg)'; }
    mar.style.transition = 'filter 2.5s'; mar.style.filter = 'brightness(1.35) saturate(1.3)'; const sol = div('sol', layer); sol.style.left = (CX + 430) + 'px'; SFX.play('win');
    await narrate('A chuva parou! Noé abriu a janela da arca e soltou uma pomba.'); if (!alive(tk)) return;
    for (const k in POMBA_VOO) new Image().src = IMG + POMBA_VOO[k][0];
    const PB = sized('pomba', 90), pomba = new Item(IMG + 'obj_pomba.webp', { x: CX + 140, y: roof + 10, ...PB, drag: false, z: 2400 });
    pomba.el.classList.add('glow'); sparkle(pomba.x, pomba.y - 40, 6); SFX.play('coo');
    let voou = false;
    pomba.onTap = async it => {
      if (voou) { SFX.play('coo'); return; } voou = true; it.el.classList.remove('glow'); SFX.play('coo'); $('#mission').classList.add('off');
      asas(it, 'voo'); it.el.style.transform = ''; // abre as asas e sai voando para a direita, subindo
      await it.flyTo(it.x + 160, it.y - 90, 600, 20); if (!alive(tk)) return;
      await it.flyTo(camX + W + 180, 140, 1500, 60); if (!alive(tk)) return;
      await wait(1400); if (!alive(tk)) return;
      asas(it, 'ramo'); it.el.style.transform = 'scaleX(-1)'; // volta da esquerda para a arca com o raminho, batendo as asas
      await it.flyTo(CX + 300, roof - 80, 1500, 50); if (!alive(tk)) return;
      await it.flyTo(CX + 140, roof + 10, 700, 10); if (!alive(tk)) return; // plana e pousa
      pousa(it, 'pomba_ramo'); it.el.style.transform = 'scaleX(-1)';
      SFX.play('coo'); sparkle(it.x, it.y - 40, 8); SFX.play('win');
      await mission('A pomba voltou com um raminho de oliveira no bico! A terra estava secando.');
      if (alive(tk)) showNext(() => goScene(3));
    };
    await mission('Toque na pomba para ela voar!');
  }
  await wait(500); if (!alive(tk)) return;
  await narrate('Então começou a chover. Choveu quarenta dias e quarenta noites, e a água cobriu tudo. Mas dentro da arca, Noé e os animais estavam seguros.');
  if (!alive(tk)) return; fase = 'espiar'; ark.el.classList.add('glow'); count('0/5');
  await mission('Toque na arca para espiar os animais lá dentro!');
  ark.el.classList.remove('glow');
}

/* ---------- 4. O ARCO-ÍRIS (todos saem da arca; tocar no céu pinta o arco-íris) ---------- */
async function sceneArcoiris(tk) {
  sfxArca(); ground = { top: 595, bottom: 698 };
  // tudo em escala menor (E) para sobrar bastante céu para o arco-íris
  const E = .58, AX = 520, AY = 690, ark = arkAt(AX, AY, 1280 * E), door = doorPt(ark); rampa(ark, 1, E);
  const foot = door.x + 170, pt = fechaPorta(ark, false);
  makeNoe(door.x, door.y + 4, NOE_H * E); davi.el.style.opacity = '0'; davi.el.style.transition = 'opacity .5s';
  walkMax = () => WW - 60;
  const all = [];
  davi.onTap = () => { SFX.play('pop'); davi.say(['Obrigado, Senhor!', 'Que dia lindo!', 'Olha o arco-íris!'][Math.floor(Math.random() * 3)]); davi.agradece(1400); };
  await wait(500); if (!alive(tk)) return;
  pt.abre(); SFX.play('knock'); await wait(700); if (!alive(tk)) return;
  davi.el.style.opacity = '1'; await davi.walkTo(foot, AY + 6); if (!alive(tk)) return;
  // PÉS NO CHÃO (16/12/2026, usuário: 'esse personagem está voando... todos precisam estar pisando no chão'): na frente do casco o chão
  // fica ABAIXO da base da arca (AY); por isso ninguém para na frente dela: Noé e a família vão para o capim depois da ponta da arca (FORA)
  const FORA = ark.x + ark.w / 2 + 150;
  davi.walkTo(FORA, 668);
  // a família sai logo depois do Noé
  FAMILIA.forEach((f, k) => setTimeout(async () => { if (!alive(tk)) return; const it = parente(k, door.x, door.y + 2, E); it.el.style.opacity = '0'; it.el.style.transition = 'opacity .3s'; void it.el.offsetWidth; it.el.style.opacity = '1'; all.push(it); it.going = true; await andaPessoa(it, foot, AY + 2, 500, tk); await andaPessoa(it, FORA + 70 + k * 64, 652 + (k % 2) * 26, 1100, tk); it.going = false; }, 300 + k * 330));
  await wait(2600); if (!alive(tk)) return;
  const sai = narrate('A água secou, e a arca parou no alto de um monte. Deus disse: podem sair! E todos saíram felizes da arca.');
  let i = 0;
  for (const [a, b] of PARES) for (const img of [a, b]) {
    if (!alive(tk)) return;
    const it = bicho(img, door.x, door.y + 2, E); it.el.style.opacity = '0'; it.el.style.transition = 'opacity .3s'; all.push(it); void it.el.offsetWidth; it.el.style.opacity = '1';
    const tx = FORA + 520 + (i % 5) * 80 + Math.random() * 20, ty = 640 + (i % 3) * 26 + Math.random() * 10, n = i++;
    it.going = true; somBicho(it);
    (async () => { await andaBicho(it, foot, AY + 2, 700, tk); await andaBicho(it, tx, ty, 900 + n * 60, tk); it.going = false; it.el.style.translate = ''; olha(it, Math.random() < .5 ? -1 : 1); })();
    await wait(520);
  }
  await sai; if (!alive(tk)) return;
  // passeio livre dos animais enquanto pinta
  let nextW = performance.now() + 2000;
  TICKERS.push(now => { if (now < nextW) return; nextW = now + 1500 + Math.random() * 1500; const s = all[Math.floor(Math.random() * all.length)]; if (!s || !s.B || s.dragging || s.going) return; const nx = clamp(s.x + (Math.random() * 180 - 90), FORA + 500, WW - 80); s.going = true; andaBicho(s, nx, s.y, 1000).then(() => { s.going = false; s.el.style.translate = ''; }); });
  for (const s of all) s.onDrop = it => { it.y = clamp(it.y, ground.top, 706); it.place(); };
  // arco-íris: 7 faixas desenhadas uma a cada toque no céu
  const RX = 1400, RY = 600, R0 = 560, BW = 34, CORES = ['#ff5a5a', '#ff9f43', '#ffd93d', '#5ccf6a', '#4aa8ff', '#5b6cff', '#b06bff'];
  const arco = div('arco', layer); arco.style.left = (RX - R0 - 10) + 'px'; arco.style.top = (RY - R0 - 10) + 'px';
  arco.innerHTML = `<svg width="${2 * R0 + 20}" height="${R0 + 10}" viewBox="${RX - R0 - 10} ${RY - R0 - 10} ${2 * R0 + 20} ${R0 + 10}">` + CORES.map((c, k) => { const r = R0 - BW / 2 - k * BW; return `<path d="M${RX - r},${RY} A${r},${r} 0 0 1 ${RX + r},${RY}" stroke="${c}" stroke-width="${BW + 1}" fill="none" pathLength="100"/>`; }).join('') + '</svg>';
  const bands = [...arco.querySelectorAll('path')]; let pintadas = 0, fim = false;
  camMode = clamp(RX - W / 2, 0, WW - W);
  onSky = p => {
    if (fim) return false; if (pintadas >= 7) return;
    bands[pintadas].classList.add('on'); SFX.play('c' + pintadas); sparkle(p.x, p.y, 6); pintadas++; count(`${pintadas}/7`);
    if (pintadas === 7) { fim = true; final(); }
  };
  count('0/7'); await mission('Toque no céu para pintar o arco-íris!');
  async function final() {
    $('#mission').classList.add('off'); await wait(900); if (!alive(tk)) return;
    camFollow(); SFX.play('win'); noeCheer(2200); davi.say('Obrigado, Senhor!', 2200); all.forEach((s, k) => setTimeout(() => { if (alive(tk)) { hop(s); if (k % 3 === 0 && s.B) somBicho(s); } }, k * 120));
    await narrate('Deus colocou o arco-íris no céu e fez uma promessa: nunca mais a água vai cobrir toda a terra. Sempre que você vir um arco-íris, lembre: Deus cumpre o que promete!');
    if (!alive(tk)) return; await wait(500); if (alive(tk)) theEnd();
  }
}
