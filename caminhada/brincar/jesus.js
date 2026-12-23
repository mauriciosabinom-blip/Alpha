/* =========================================================
   WORLD BIBLE — O NASCIMENTO DE JESUS (9 cenas)
   Carregado depois do moises.js e ANTES do brincar.js (só registra a história e as
   imagens; as cenas usam o que o brincar.js define). O jogador é a variável davi
   (aqui, o José, feito por makeJose). Usa ajudantes do daniel.js (svgUrl, gente, fala,
   sorteia, tinta) e do moises.js (filaPovo: o burrinho segue o José).
   Pastores acham "o bebê deitado na manjedoura" (Lc 2:16): manjedoura com Jesus + Maria no burrinho.
   Magos acham "o menino com Maria, sua mãe" (Mt 2:11): Maria com o bebê no colo.
   ========================================================= */
'use strict';
window.ARCA_OBJS = (window.ARCA_OBJS || []).concat(['mariaburro', 'mariabebe', 'mariacolo', 'portaestabulo', 'boi_andar', 'ovelha_andar', 'burro_andar', 'hospedeiro', 'pastor1j', 'pastor2', 'pastor1olha', 'pastor2olha', 'mago1', 'mago2b', 'mago3', 'manjedoura', 'manjedourajesus', 'palha', 'lamparina', 'lamparinaacesa', 'estrela', 'boi', 'ouro', 'incenso', 'mirra', 'estabulofora', 'portaobelem', 'morador1', 'morador2', 'morador3', 'manjedourapalha', 'mariaburrog', 'burro', 'mariadesce', 'mariagravida', 'mariadeitada', 'mariasentada', 'mariasentada2', 'marianaz', 'marianazjarro', 'marianazsusto', 'marianazpensa', 'marianazora', 'josedorme', 'joseacorda', 'josetriste', 'mensageiro', 'mensageiroaponta', 'cestopao', 'odre', 'cobertor', 'trouxabebe', 'janeladia', 'lampapagada']);

window.EXTRA_STORIES = Object.assign(window.EXTRA_STORIES || {}, {
  jesus: {
    titulo: 'O Nascimento de Jesus', scenes: [
      { bg: 'casamaria', ww: 1600, name: 'O anjo e a Maria', run: sceneAnuncio },
      { bg: 'oficina', ww: 1600, name: 'O sonho do José', run: sceneSonho },
      { bg: 'nazare', ww: 1900, name: 'A ordem do imperador', run: sceneCenso },
      { bg: 'caminhobelem', ww: 3600, name: 'A caminho de Belém', run: sceneBelem },
      { bg: 'belem', ww: 2400, name: 'Não tem lugar', run: scenePortas },
      { bg: 'estabulo', ww: 1900, name: 'O estábulo', run: sceneEstabulo },
      { bg: 'campo', ww: 2400, name: 'Os pastores', run: scenePastores },
      { bg: 'estabulo', ww: 1900, name: 'O presépio', run: scenePresepio },
      { bg: 'estabulo', ww: 1900, name: 'Os magos', run: sceneMagos },
    ], fim: { h1: 'Jesus é o maior presente de Deus para nós.', verso: '"Hoje nasceu para vocês o Salvador, que é Cristo, o Senhor."', ref: 'Lucas 2:11', perguntas: ['O que o anjo contou para a Maria?', 'Por que José e Maria foram para Belém?', 'Onde o bebê Jesus foi deitado?', 'Quem foi visitar o bebê Jesus?'] },
  },
});

/* ---------- sons ---------- */
function sfxJesus() {
  if (typeof sfxMoises === 'function') sfxMoises();
  if (SFX.fx.bate) return; const { tone, noise } = SFX;
  Object.assign(SFX.fx, {
    toc: () => { noise(0, .06, .5, 500, .05); tone(110, 0, .07, 'square', .09, 70); },
    bate: () => { for (let i = 0; i < 3; i++) { noise(i * .18, .06, .45, 500, .05); tone(110, i * .18, .07, 'square', .08, 70); } },
    mu: () => { tone(140, 0, .9, 'sawtooth', .07, 110); tone(120, .3, .6, 'sawtooth', .05, 100); },
    coro: () => { [523, 659, 784, 1047].forEach((f, i) => { tone(f, i * .25, 1.4, 'sine', .06); tone(f / 2, i * .25, 1.4, 'triangle', .03); }); },
    brilho: () => { [1568, 2093, 2637].forEach((f, i) => tone(f, i * .09, .5, 'sine', .05)); },
    range: () => { tone(260, 0, .35, 'sawtooth', .025, 340); tone(330, .3, .5, 'sawtooth', .02, 190); tone(180, .75, .35, 'sawtooth', .02, 240); noise(0, 1.1, .05, 900, .3); }, // porta rangendo
    fecha: () => { noise(0, .12, .5, 260, .06); tone(80, 0, .18, 'sine', .12, 55); },
  });
}

/* ---------- ajudantes ---------- */
const joseDiz = () => { SFX.play('pop'); davi.say(sorteia(['Eu sou o José!', 'Vamos para Belém!', 'Deus cuida de nós!'])); };
const joseEmBelem = () => { SFX.play('pop'); davi.say(sorteia(['Eu sou o José!', 'Glória a Deus!', 'Deus cuida de nós!'])); }; // já chegou: não diz mais 'Vamos para Belém!' (22/12/2026)
const mariaDiz = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Eu sou a Maria!', 'Deus é bom!', 'Obrigada, José!'])); };
const brilha = it => { it.el.classList.add('glow'); };
const apaga = it => { it.el.classList.remove('glow'); };
function troca(it, img, h) { if (it.folha) { it.folha = null; it.el.style.backgroundSize = ""; it.el.style.backgroundPosition = ""; it.el.style.transform = ""; } it.el.style.backgroundImage = `url(${IMG}obj_${img}.webp)`; Object.assign(it, sized(img, h || it.h)); it.place(); }
// anda até um ponto com um trotezinho (sem virar)
// vira um bicho/pessoa para olhar um ponto x (folhas de passos olham p/ a direita)
const olha2 = (it, x) => { const esq = x < it.x; if (it.folha) it.olhaEsq = esq; it.el.style.transform = esq ? 'scaleX(-1)' : ''; };
async function trota(it, x, y, ms, tk) {
  const x0 = it.x, y0 = it.y, t0 = performance.now();
  while (alive(tk)) { const k = Math.min(1, (performance.now() - t0) / ms), px = it.x, py = it.y; it.x = lerp(x0, x, k); it.y = lerp(y0, y, k); if (k < 1) [it.x, it.y] = desvia(px, py, it.x, it.y, it); andaVisual(it, it.x - px, performance.now(), k < 1); it.place(); if (k >= 1) break; await new Promise(requestAnimationFrame); }
  andaVisual(it, 0, 0, false);
}
const vira = (it, esq) => { it.el.style.transform = esq ? 'scaleX(-1)' : ''; };
/* Maria descendo do burrinho quadro a quadro (folha alinhada pelo burro: brincar_imgtool/desce_folha.js escreve esta constante) */
const FOLHA_DESCE = {"src":"obj_mariadesce_folha.webp","n":6,"fw":750,"fh":891,"tail":72,"bot":861,"hgt":705,"mcx":288,"mb":{"tail":72,"bot":924,"hgt":768,"fw":813,"fh":942},"so":{"tail":19,"bot":331,"hgt":253,"fw":235,"fh":336}};
/* pastores olhando para o anjo (obj_pastor1olha/obj_pastor2olha) e andando com folha de passos (FOLHAS_ANDAR pastor1/pastor2 no brincar.js): liga quando as imagens existirem */
const PASTORES_NOVOS = true;
const PASTORES_FOLHA = true; // folhas de caminhada no estilo dos heróis (11/12/2026)
/* TAMANHOS ÚNICOS DO NASCIMENTO (22/12/2026, analista B11/B12: o burrinho e a Maria mudavam de tamanho entre as cenas). O burro sozinho (obj_burro) fica com
   a ponta da orelha na MESMA altura do burro da folha com a Maria em cima (h 340): 322. Antes: 290 em Nazaré, 368 no nascimento (crescia na hora em que ela
   descia) e 250 no presépio. Maria sentada: 288, a altura que ela já tinha no nascimento (no presépio e nos magos era 250, menor que o José). */
const BURRO_H = 322, BURRO_MONTADO_H = 340, MARIA_SENTADA_H = 288;
// pastores: a altura que o dono aprovou ao lado do José (15/12/2026, "todos do mesmo tamanho") vale também no campo; lá eles tinham 320 e 290, maiores que a porta do estábulo
const PASTOR1_H = 278, PASTOR2_H = 256;
// JOSÉ TRISTE ANDANDO (22/12/2026, usuário: "faltam os passos de caminhada nas cenas novas"): é a folha do herói (img/jose_andar.webp, medidas do poses.json);
// registrada aqui porque FOLHAS_ANDAR nasce no brincar.js, que carrega depois
const folhaJose = () => { FOLHAS_ANDAR.josetriste ??= { src: 'jose_andar.webp', v: 5, n: 5, fw: 239, fh: 550, passo: 29, prop: true }; };
// prepara a folha de passos com LIMITE de espera (22/12/2026): com o jogo em segundo plano o navegador pode nunca avisar que a imagem ficou pronta, e a cena parava para sempre.
// Guarda a promessa com limite no FOLHA_PRONTA, que é a mesma que o caminha() espera
function folhaLogo(nome) { const p = preparaFolha(nome); if (!FOLHA_PRONTA[nome] || FOLHA_PRONTA['lim_' + nome]) return p; FOLHA_PRONTA['lim_' + nome] = true; return FOLHA_PRONTA[nome] = Promise.race([p, wait(2500)]); }
// MARIA ANDANDO (22/12/2026): folha 'maria' na escala certa (a figura ocupa 96,8% da folha e 98,6% do desenho em pé) e volta ao desenho grávida sem mudar de tamanho
async function mariaAnda(maria, x, y, tk, v = 150) {
  const hm = maria.h; await folhaLogo('maria'); if (!alive(tk)) return;
  maria.h = Math.round(hm * .986 / .968); usaFolha(maria, 'maria'); maria.olhaEsq = x < maria.x; vira(maria, maria.olhaEsq);
  await caminha(maria, x, y, { tk, nome: 'maria', v, fica: true }); if (!alive(tk)) return; troca(maria, 'mariagravida', hm);
}
// leva o José (jogador) a um ponto com limite de tempo: se algo segurar o caminho, a cena segue mesmo assim
async function joseVai(x, y, ms) { await Promise.race([davi.walkTo(x, y), wait(ms)]); if (davi && davi.walk) { davi.walk.res(); davi.walk = null; davi.walkSprite && davi.walkSprite(false); } }
// altura (pés do desenho) para uma coisa do céu de altura h aparecer inteira: no celular deitado o alto do palco é cortado (VT) (22/12/2026, B6: a estrela parava fora da tela)
const noCeu = (y, h) => Math.max(y, VT + h + 24);
/* BAGAGEM NO BURRINHO (22/12/2026, analista B17: as coisas sumiam e ele viajava sem nada): miniaturas presas no lombo, dentro do desenho do burro, então andam e viram
   com ele. Posições em % do desenho: 'so' = obj_burro (olha p/ a esquerda), 'mb' = folha com a Maria (olha p/ a direita). Quando houver o desenho dos alforjes, trocar aqui. */
const CARGA = { atras: {}, // [x do meio, y da base, altura], tudo em % do desenho
  so: { cobertor: [83, 43, 13], trouxabebe: [64, 43, 17], cestopao: [80, 60, 15], odre: [60, 61, 16] },
  mb: { cobertor: [19, 58, 11], trouxabebe: [22, 70, 14], cestopao: [14, 73, 13], odre: [28, 80, 12] },
};
// a folha de subir/descer tem outro recorte: mesma posição no lombo, medida pela traseira (tail) e pelos cascos (bot)
{ const F = FOLHA_DESCE, M = F.mb, k = (M.hgt / F.hgt) ** -1; CARGA.sobe = Object.fromEntries(Object.entries(CARGA.mb).map(([n, [x, y, a]]) => [n, [((x * M.fw / 100 - M.tail) * k + F.tail) / F.fw * 100, (F.bot - (M.bot - y * M.fh / 100) * k) / F.fh * 100, a * M.fh * k / F.fh]])); }
function poeCarga(burro, nomes, modo) {
  for (const e of burro.carga || []) e.remove(); burro.carga = [];
  for (const n of nomes) {
    const [x, y, a] = CARGA[modo][n], h = burro.h * a / 100, w = h * SIZES[n][0] / SIZES[n][1], e = div('', burro.el);
    Object.assign(e.style, { position: 'absolute', width: (w / burro.w * 100) + '%', height: a + '%', left: (x - w / burro.w * 50) + '%', top: (y - a) + '%', background: `url(${IMG}obj_${n}.webp) 0 0/100% 100% no-repeat`, pointerEvents: 'none' }); burro.carga.push(e);
  }
}
const BAGAGEM = ['cestopao', 'trouxabebe', 'odre', 'cobertor'];
/* MARIA SOBE NO BURRINHO (22/12/2026, analista B18: ela "teletransportava" com um brilho): os mesmos 6 quadros da descida, de trás para a frente. O burro começa
   sozinho (obj_burro virado p/ a direita) e termina na folha de andar com ela em cima, sempre com a traseira e os cascos no mesmo ponto. */
function medeSubida(burro) {
  const F = FOLHA_DESCE, s0 = BURRO_MONTADO_H / F.mb.fh, s1 = F.mb.hgt * s0 / F.hgt, s2 = burro.h / F.so.fh;
  const TX = burro.x - burro.w / 2 + F.so.tail * s2, DY = burro.y - burro.h + F.so.bot * s2;
  return { F, s0, s1, TX, DY, maria: [TX - F.tail * s1 + F.mcx * s1, DY + 15 * s1] }; // maria = onde ela está em pé no último quadro da descida
}
async function sobeNoBurro(burro, maria, tk) {
  const { F, s0, s1, TX, DY } = medeSubida(burro);
  { const im = new Image(); im.src = `${IMG}${F.src}?v=3`; await Promise.race([im.decode().catch(() => { }), wait(2500)]); } await folhaLogo('mariaburrog'); if (!alive(tk)) return;
  burro.solido = false; burro.h = Math.round(F.fh * s1); burro.w = Math.round(F.fw * s1); burro.x = TX + burro.w / 2 - F.tail * s1; burro.y = DY + burro.h - F.bot * s1;
  Object.assign(burro.el.style, { backgroundImage: `url(${IMG}${F.src}?v=3)`, backgroundSize: `${F.n * 100}% 100%`, backgroundPosition: '100% 0', transform: '' }); burro.place(); maria.remove();
  // enquanto ela está em pé na frente do lombo só se vê o que sobra atrás dela (a trouxa e o odre ficam escondidos pelo corpo)
  for (const [n, dx] of [['cobertor', -5], ['cestopao', -2]]) CARGA.atras[n] = [CARGA.sobe[n][0] + dx, CARGA.sobe[n][1], CARGA.sobe[n][2]];
  poeCarga(burro, ['cestopao', 'cobertor'], 'atras');
  for (let q = F.n - 1; q >= 0; q--) { if (q === 2) poeCarga(burro, BAGAGEM, 'sobe'); burro.el.style.backgroundPosition = `${q / (F.n - 1) * 100}% 0`; await wait(q === F.n - 1 ? 350 : 420); if (!alive(tk)) return; }
  burro.h = BURRO_MONTADO_H; usaFolha(burro, 'mariaburrog'); burro.x = TX + burro.w / 2 - F.mb.tail * s0; burro.y = DY + burro.h - F.mb.bot * s0; burro.place(); poeCarga(burro, BAGAGEM, 'mb');
}
async function desceDoBurro(burro, tk) {
  // todas as medidas (tail = borda de trás da anca, bot = cascos, hgt = altura da anca) foram tiradas com o burro olhando p/ a DIREITA
  const F = FOLHA_DESCE, esq = !!burro.olhaEsq;
  const pos = (it, M, s) => { // põe a anca do item (imagem M, escala s) no mesmo ponto da tela
    it.x = esq ? TX - it.w / 2 + M.tail * s : TX + it.w / 2 - M.tail * s; it.y = DY + (it.h - M.bot * s); it.place(); };
  const s0 = burro.h / F.mb.fh, DH = F.mb.hgt * s0, DY = burro.y - burro.h + F.mb.bot * s0;
  const TX = esq ? burro.x + burro.w / 2 - F.mb.tail * s0 : burro.x - burro.w / 2 + F.mb.tail * s0;
  const s1 = DH / F.hgt; burro.folha = null; burro.h = Math.round(F.fh * s1); burro.w = Math.round(F.fw * s1);
  { const im = new Image(); im.src = `${IMG}${F.src}?v=3`; await Promise.race([im.decode().catch(() => { }), wait(2500)]); } // folha pronta antes de trocar (senão o burro some por um instante)
  Object.assign(burro.el.style, { backgroundImage: `url(${IMG}${F.src}?v=3)`, backgroundSize: `${F.n * 100}% 100%`, backgroundPosition: '0% 0', translate: '', rotate: '' });
  vira(burro, esq); pos(burro, F, s1);
  for (let q = 0; q < F.n; q++) { burro.el.style.backgroundPosition = `${q / (F.n - 1) * 100}% 0`; await wait(q ? 560 : 250); if (!alive(tk)) return null; }
  const MX = esq ? burro.x + burro.w / 2 - F.mcx * s1 : burro.x - burro.w / 2 + F.mcx * s1;
  // burro sozinho no mesmo lugar (obj_burro olha p/ a esquerda: aparece virado quando o burro olha p/ a direita)
  // SEM PISCAR (14/12/2026): a Maria em pé é criada ESCONDIDA, espera as duas imagens estarem decodificadas e só então, no MESMO quadro,
  // o burro vira 'burro sozinho' e a Maria aparece (antes havia um instante sem Maria nenhuma na tela).
  const maria = gente('mariagravida', Math.round(244 * 3 * s1 * 365 / 360), MX, DY + 5 * 3 * s1); // 244 e 5 = px da folha antiga; a folha em alta (14/12/2026) é 3x maior
  maria.el.style.visibility = 'hidden'; // (15/12/2026: esta linha estava presa no comentário acima e não valia — a Maria aparecia antes da hora)
  await Promise.all(['obj_burro.webp', 'obj_mariagravida.webp'].map(f => { const im = new Image(); im.src = IMG + f; return Promise.race([im.decode().catch(() => { }), wait(2500)]); }));
  await new Promise(requestAnimationFrame); if (!alive(tk)) return null;
  const s2 = BURRO_H / F.so.fh; /* 22/12/2026: tamanho único do burro (antes ele crescia de 320 para 368 de orelha a casco nesta troca) */ Object.assign(burro.el.style, { backgroundSize: '', backgroundPosition: '' });
  troca(burro, 'burro', Math.round(F.so.fh * s2)); vira(burro, !esq); pos(burro, F.so, s2);
  maria.el.style.visibility = '';
  // Maria em pé com a MESMA altura do último quadro (244 px da folha, do véu à sandália; obj_mariagravida tem 360 px de figura em 365) — sem pular de tamanho
  return maria;
}
// LAMPARINA NO ALTO (14/12/2026): pendurada pela argolinha num gancho da viga do bg_estabulo (ganchos em x 743 e 1205, y ~104),
// longe do chão para ninguém tropeçar; balança de leve. Desenho do Gemini: obj_lamparinapend(acesa).webp, argola a 41% da largura.
function lampada(hx, acesa, tk, hy = 104, h = 150) {
  const w = Math.round(h * 223 / 260), it = new Item(IMG + `obj_lamparinapend${acesa ? 'acesa' : ''}.webp`, { x: hx + (.5 - .41) * w, y: hy + h, w, h, drag: false });
  it.el.style.transformOrigin = '41% 2%'; const f = Math.random() * 6;
  TICKERS.push(now => { if (it.el.isConnected) it.el.style.rotate = (Math.sin(now / 900 + f) * 2.2).toFixed(2) + 'deg'; });
  it.acende = () => { it.el.style.backgroundImage = `url(${IMG}obj_lamparinapendacesa.webp)`; };
  return it;
}
// PORTA DO ESTÁBULO (14/12/2026): bg_estabulo novo do Gemini tem UMA porta na parede da direita; o Gemini também desenhou a mesma cena com a
// porta ENTREABERTA e ABERTA (rua de Belém à noite e a estrela lá fora). Só se troca o recorte da área da porta (obj_porta_meia/aberta,
// x 1545..1815, y 165..625): fechada -> entreaberta -> aberta; quem chega surge no vão e entra crescendo (vinha de longe); depois ela fecha.
// QUEM ENTRA PELA PORTA (15/12/2026, usuário: 'os magos entram tipo de costas'): as folhas de passos olham para a DIREITA (para a rua);
// quem surge no vão já fica virado para DENTRO (esquerda), senão anda para dentro olhando para fora
function viraDentro(m) { m.olhaEsq = true; m.el.style.transform = 'scaleX(-1)'; }
function portaEstabulo(tk) {
  const mk = f => { const p = new Item(IMG + f, { x: 1680, y: 626, w: 271, h: 461, drag: false, z: -600 }); Object.assign(p.el.style, { pointerEvents: 'none', opacity: 0, transition: 'opacity .14s' }); return p; };
  const meia = mk('obj_porta_meia.webp'), aberta = mk('obj_porta_aberta_noite.webp') /* sem a estrela pintada: a dos magos é a obj_porta_aberta (23/12/2026) */, VAO = { x: 1685, y: 560 };
  const abre = async () => { SFX.play('range'); meia.el.style.opacity = 1; await wait(220); aberta.el.style.opacity = 1; await wait(160); meia.el.style.opacity = 0; await wait(200); };
  const fecha = async () => { meia.el.style.opacity = 1; await wait(60); aberta.el.style.opacity = 0; await wait(240); meia.el.style.opacity = 0; await wait(160); SFX.play('fecha'); };
  // pessoa (já com folha de passos) aparece no vão e entra até (x, y)
  async function entra(m, h, x, y) {
    m.x = VAO.x; m.y = VAO.y - 4; m.z = -440; m.h = Math.round(h * .8); m.w = Math.round(m.h * m.folha.fw / m.folha.fh); m.place(); andaVisual(m, 0, 0, false); viraDentro(m); m.el.style.filter = 'brightness(.55)';
    await aparece(m, 450); if (!alive(tk)) return; m.el.style.transition = 'filter .8s'; m.el.style.filter = '';
    const vai = trota(m, VAO.x - 30, 640, 1000, tk), t0 = performance.now();
    while (alive(tk) && performance.now() - t0 < 1000) { const k = (performance.now() - t0) / 1000; m.h = Math.round(h * (.8 + .2 * k)); m.w = Math.round(m.h * m.folha.fw / m.folha.fh); m.z = k < .4 ? -440 : 0; m.place(); await new Promise(requestAnimationFrame); }
    await vai; if (!alive(tk)) return; m.h = h; m.w = Math.round(h * m.folha.fw / m.folha.fh); m.z = 0; m.el.style.transition = ''; m.place();
    if (x != null) await trota(m, x, y, Math.max(500, Math.abs(x - m.x) * 4), tk);
  }
  return { VAO, abre, fecha, entra };
}

/* ---------- 5. O PRESÉPIO (14/12/2026): os pastores chegam no MESMO estábulo onde Jesus nasceu ---------- */
async function scenePresepio(tk) {
  sfxJesus(); ground = { top: 590, bottom: 690 }; walkMax = () => 1640;
  let camVer = false; TICKERS.push(() => { camMode = clamp(camVer ? 1190 - W / 2 : 1840 - W, 0, WW - W); }); // camVer (22/12/2026): os pastores já entraram, a câmera mostra a família e as visitas; antes: a família e a porta na tela juntas
  const noite = tinta('#0b1240'); requestAnimationFrame(() => noite.style.opacity = .12);
  lampada(743, true, tk); lampada(1205, true, tk);
  const MJ = { x: 1230, y: 668 };
  // o presépio: manjedoura no meio, Maria sentada no feno à esquerda, José em pé ao lado dela, os bichos em volta
  const manj = solido(gente('manjedourajesus', 150, MJ.x, MJ.y)); manj.el.classList.add('glow');
  const maria = solido(gente('mariasentada2', MARIA_SENTADA_H, MJ.x - 215, 672)); maria.onTap = mariaDiz;
  makeJose(MJ.x - 70, 640); davi.onTap = joseEmBelem; davi.flip = 1;
  const burro = solido(gente('burro', BURRO_H, MJ.x - 440, 640)); vira(burro, true); burro.onTap = it => { SFX.play('zurro'); hop(it); bubbleAt(it, 'Ió, ió!'); };
  const boi = solido(gente('boi', 150, MJ.x + 230, 652)); boi.onTap = it => { SFX.play('mu'); hop(it); };
  const ov = bichoComPatas(gente('ovelha', 92, MJ.x - 355, 690), 'ovelha'); ov.onTap = it => { SFX.bleat(1.1); hop(it); bubbleAt(it, 'Béééé!'); };
  const luz = div('', fxl); Object.assign(luz.style, { position: 'absolute', left: (MJ.x - 300) + 'px', top: '330px', width: '600px', height: '420px', background: 'radial-gradient(closest-side, #fff4c877, #ffd98a00)', pointerEvents: 'none' }); CLEANUP.push(() => luz.remove());
  const P = portaEstabulo(tk); for (const f of ['pastor1', 'pastor2', 'boi', 'ovelha']) folhaLogo(f);
  let fase = 'intro', tocou = 0;
  manj.onTap = async it => {
    SFX.play('brilho'); sparkle(it.x, it.y - 120, 6); hop(maria);
    if (fase !== 'ver') return; fase = 'fim'; count(''); apaga(it);
    fala(pastores[1], 'Glória a Deus! O Salvador nasceu!'); for (const p of pastores) hop(p);
    await narrate('Os pastores acharam Maria, José e o bebê deitado na manjedoura, do jeitinho que o anjo falou! E voltaram louvando a Deus por tudo o que viram.');
    if (!alive(tk)) return;
    await mission('Os pastores contaram para todo mundo a boa notícia!');
    if (alive(tk)) showNext(() => goScene(8));
  };
  const pastores = [];
  await wait(400); if (!alive(tk)) return;
  await narrate('No estábulo, Maria e José cuidavam do bebê Jesus, deitado na manjedoura. Então alguém chegou na porta...');
  if (!alive(tk)) return;
  SFX.play('bate'); bubbleAt({ x: P.VAO.x, y: P.VAO.y - 40, h: 260 }, 'Toc, toc, toc!'); await wait(900); if (!alive(tk)) return;
  // ABRIR A PORTA (15/12/2026, usuário: "não está funcionando a parte de abrir a porta para os pastores"): o caminho reto até a porta
  // atravessava o boi (sólido) e o José podia ficar preso antes de abrir. Agora é igual aos magos: a porta brilha, a criança toca e o
  // José vai por TRÁS do boi até a porta; cada trecho tem limite de tempo, então a porta sempre abre.
  davi.say('Quem será?', 1200);
  const alvoP = new Item(PORTA_ALVO, { x: 1685, y: 568, w: 130, h: 330, drag: false, z: -300 }); brilha(alvoP); arrowTo = () => alvoP.el.isConnected ? 1685 : null;
  const anda = async (x, y, ms) => { await Promise.race([davi.walkTo(x, y), wait(ms)]); if (davi.walk) { davi.walk.res(); davi.walk = null; davi.walkSprite && davi.walkSprite(false); } };
  await new Promise(res => { alvoP.onTap = () => res(); davi.onTap = () => res(); mission('Alguém bateu na porta! Toque na porta para o José abrir.'); }); if (!alive(tk)) return;
  davi.onTap = joseEmBelem; apaga(alvoP); alvoP.remove(); arrowTo = null;
  await anda(MJ.x + 120, 600, 2500); if (!alive(tk)) return; await anda(P.VAO.x - 170, 600, 3000); if (!alive(tk)) return; davi.flip = 1;
  await P.abre(); if (!alive(tk)) return;
  davi.walkTo(P.VAO.x - 260, 690);
  // 15/12/2026 ("todos do mesmo tamanho"): os desenhos dos pastores enchem a imagem mais que o do José; nesta altura a figura fica do tamanho dele
  const QUEM = [['pastor1j', 'pastor1', PASTOR1_H, MJ.x + 380, 652], ['pastor2', 'pastor2', PASTOR2_H, MJ.x + 525, 664]];
  for (const [img, folha, h, x, y] of QUEM) {
    const p = gente(img, h, P.VAO.x, P.VAO.y, { z: -440 }); p.el.style.opacity = 0; usaFolha(p, folha); pastores.push(p);
    await P.entra(p, h, x, y); if (!alive(tk)) return; troca(p, img, h); vira(p, true);
  }
  const ov2 = bichoComPatas(gente('ovelha', 88, P.VAO.x, 690), 'ovelha', true); await trota(ov2, MJ.x + 440, 692, 900, tk); if (!alive(tk)) return;
  // JOSÉ VOLTA PARA PERTO DA MARIA (15/12/2026: antes ele ia direto para o meio da Maria e da manjedoura, ficava preso entre as duas e a cena travava):
  // passa por TRÁS do boi e da manjedoura e para atrás, entre a Maria e o bebê; se algo segurar o caminho, a cena segue mesmo assim
  P.fecha();
  const ate = async (x, y, ms) => { await Promise.race([davi.walkTo(x, y), wait(ms)]); if (davi.walk) { davi.walk.res(); davi.walk = null; davi.walkSprite && davi.walkSprite(false); } };
  await ate(MJ.x + 270, 614, 3500); if (!alive(tk)) return; await ate(MJ.x - 95, 614, 4500); if (!alive(tk)) return; davi.flip = 1;
  pastores[0].onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Um anjo nos contou!', 'Que bebê lindo!', 'É o Salvador!'])); };
  pastores[1].onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Glória a Deus!', 'Que alegria!', 'Eu vi os anjos!'])); };
  fala(pastores[0], 'Um anjo nos contou que o Salvador nasceu!'); await VOICE.lineWait('Um anjo nos contou que o Salvador nasceu!'); if (!alive(tk)) return;
  davi.say('Entrem! Venham ver o bebê Jesus!', 1800); await VOICE.lineWait('Entrem! Venham ver o bebê Jesus!'); if (!alive(tk)) return;
  // OS PASTORES CHEGAM PERTO DO BEBÊ (22/12/2026, analista B15: o José dizia "Venham ver o bebê" e ninguém saía da porta; Lucas 2:16): o boi levanta e abre espaço
  // indo para o canto da porta, por trás, e os pastores andam pela frente até o lado da manjedoura
  camVer = true;
  const boiSai = async () => { boi.h = Math.round(150 * 1.3); bichoComPatas(boi, 'boi', false); dust(boi.x, boi.y - 10, 2); await caminha(boi, 1700, 622, { tk, nome: 'boi', v: 130, fica: true, livre: true }); if (!alive(tk)) return; troca(boi, 'boi', 150); vira(boi, false); dust(boi.x, boi.y - 10, 2); };
  boi.solido = false; await Promise.all([boiSai(), ...[[1392, 684], [1530, 688]].map(([x, y], i) => wait(300 + i * 350).then(() => { if (alive(tk)) return caminha(pastores[i], x, y, { tk, nome: QUEM[i][1], v: 150 }); })), wait(900).then(() => { if (alive(tk)) return caminha(ov2, 1632, 694, { tk, nome: 'ovelha', v: 90, fica: true }); })]); if (!alive(tk)) return; solido(boi);
  for (const p of pastores) vira(p, true); olha2(ov2, MJ.x);
  fase = 'ver'; brilha(manj); count('0/1'); arrowTo = () => fase === 'ver' ? MJ.x : null;
  await mission('Toque no bebê Jesus na manjedoura!');
}

// ESTRELA DE BELÉM (15/12/2026, "mais parecida com a do mapa e com mais brilho"): estrela radiante do Gemini (8 pontas, raios e faíscas),
// flutua devagar e PULSA: cresce um pouquinho e o halo dourado fica mais forte e mais fraco
function brilhoEstrela(e) {
  e.el.style.transformOrigin = '50% 50%';
  TICKERS.push(now => { const k = (Math.sin(now / 420) + 1) / 2; e.el.style.translate = `0 ${(Math.sin(now / 500) * 8).toFixed(1)}px`; e.el.style.scale = (1 + k * .07).toFixed(3); e.el.style.filter = `brightness(${(1.05 + k * .2).toFixed(2)}) drop-shadow(0 0 ${(14 + k * 16).toFixed(0)}px #ffe08a) drop-shadow(0 0 ${(30 + k * 30).toFixed(0)}px #ffd34d99)`; });
  return e;
}
async function aparece(it, ms = 600) { it.el.style.opacity = 0; it.el.style.transition = `opacity ${ms}ms`; await new Promise(requestAnimationFrame); it.el.style.opacity = 1; await wait(ms); }
async function some(it, ms = 600) { it.el.style.transition = `opacity ${ms}ms`; it.el.style.opacity = 0; await wait(ms); it.remove(); }
// portas: as portas estão PINTADAS no cenário bg_belem; aqui só o contorno de toque e a luz da porta aberta
const PORTA_ALVO = svgUrl(`viewBox="0 0 110 190"><rect x="5" y="5" width="100" height="180" rx="8" fill="#ffd35c" fill-opacity=".15" stroke="#ffd35c" stroke-width="7" stroke-dasharray="16 10"/>`);
const PORTA_LUZ = svgUrl(`viewBox="0 0 110 190"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="1" stop-color="#ffb347"/></linearGradient></defs><rect width="110" height="190" fill="url(#g)"/><path fill="#8a5a32" stroke="#3b2616" stroke-width="5" d="M2,2 L24,14 L24,182 L2,188Z"/>`);
const NOITE = '#14205a';

/* =========================================================
   NAZARÉ (22/12/2026, usuário: "a história do nascimento precisa ser mais extensa... o anjo aparece a Maria, os porquês de José ir para Belém"):
   3 cenas ANTES da viagem. 1 = Lucas 1:26-38 (Gabriel e Maria), 2 = Mateus 1:18-25 (o sonho do José), 3 = Lucas 2:1-5 (o censo) + Miqueias 5:2.
   Imagens do Gemini: raw/maria_naz, jose_sonho, mensageiro, objetos_viagem, bg_casamaria_1, bg_oficina_1, bg_nazare_1.
   ========================================================= */
// brilho redondo no palco (luz do anjo, sonho); devolve o div para ligar/desligar pela opacidade
function clarao(x, y, w, h, cor, z = 4700, pai = fxl) {
  const e = div('', pai); Object.assign(e.style, { position: 'absolute', left: (x - w / 2) + 'px', top: (y - h / 2) + 'px', width: w + 'px', height: h + 'px', background: `radial-gradient(closest-side, ${cor})`, opacity: 0, transition: 'opacity 1.2s', pointerEvents: 'none', zIndex: z });
  CLEANUP.push(() => e.remove()); return e;
}
const flutua = it => { const f = Math.random() * 6; TICKERS.push(now => { if (it.el.isConnected) it.el.style.translate = `0 ${(Math.sin(now / 700 + f) * 7).toFixed(1)}px`; }); return it; };
const toque = it => new Promise(res => { brilha(it); it.onTap = () => { apaga(it); it.onTap = null; res(); }; });
const prontas = nomes => Promise.all(nomes.map(n => { const im = new Image(); im.src = `${IMG}obj_${n}.webp`; return im.decode().catch(() => { }); }));

/* ---------- 1. O ANJO E A MARIA (Lucas 1:26-38) ---------- */
async function sceneAnuncio(tk) {
  sfxJesus(); ground = { top: 600, bottom: 695 }; davi = null;
  const HM = 285, MX = 610, AX = 940; TICKERS.push(() => { camMode = clamp(790 - W / 2, 0, WW - W); });
  prontas(['marianaz', 'marianazsusto', 'marianazpensa', 'marianazora', 'anjo']);
  const maria = gente('marianazjarro', HM, MX, 655); maria.onTap = mariaNaz;
  function mariaNaz(it) { SFX.play('pop'); hop(it); fala(it, sorteia(['Eu sou a Maria!', 'Deus é bom!'])); }
  let fase = 'intro', n = 0;
  const luz = clarao(AX, 400, 900, 820, '#fff6c8ee, #fff1b088 45%, #fff6c800', 100, layer);
  // LUZ DO ANJO BEM VISÍVEL (22/12/2026, analista B16: brilho creme em parede creme, a criança ouvia "toque na luz" e não via luz): a sala escurece por TRÁS das pessoas,
  // a luz pulsa e o toque vale em cima dela inteira (alvoLuz), não só no alto da tela
  const sombra = tinta('#1a2350'); layer.appendChild(sombra); sombra.style.zIndex = 60;
  TICKERS.push(now => { luz.style.scale = fase === 'luz' ? (1 + Math.sin(now / 330) * .07).toFixed(3) : ''; });
  // arrumar a casa: arrastar 3 coisas até a Maria
  const COISAS = [['cestopao', 88, 1010, 672], ['cobertor', 74, 850, 690], ['odre', 86, 1140, 640]].map(([img, h, x, y]) => {
    const c = gente(img, h, x, y, { drag: true });
    c.onTap = it => { SFX.play('pop'); hop(it); if (fase === 'casa') bubbleAt(maria, 'Traga aqui para mim!'); };
    c.onDrop = async it => {
      if (fase !== 'casa' || it.foi) return;
      if (Math.abs(it.x - maria.x) < 170 && it.y > 380) {
        it.foi = true; it.drag = false; apaga(it); n++; count(`${n}/3`); SFX.play('c' + (n + 1)); sparkle(maria.x, maria.y - 150, 6);
        await it.flyTo(maria.x, maria.y - 90, 280, 30); it.remove(); hop(maria); fala(maria, ['Obrigada!', 'Que cheirinho bom!', 'Tudo arrumado!'][n - 1]);
        if (n === 3) { await wait(1300); if (alive(tk)) vemLuz(); }
      } else { it.y = clamp(it.y, 610, 695); it.place(); }
    };
    return c;
  });
  async function vemLuz() {
    fase = 'luz'; count(''); sombra.style.opacity = .62; luz.style.opacity = 1; SFX.play('brilho'); sparkle(AX, 330, 8);
    const alvoLuz = new Item('data:,', { x: AX, y: 690, w: 480, h: 560, drag: false, z: 100 });
    const vai = () => { if (fase !== 'luz') return false; fase = 'anjo'; alvoLuz.remove(); anjoVem(); }; alvoLuz.onTap = vai; onSky = vai;
    await mission('De repente, uma luz brilhante encheu a casa! Toque na luz.');
  }
  async function anjoVem() {
    onSky = null; SFX.play('anjo'); luz.style.opacity = 1; sombra.style.opacity = .45;
    const anjo = flutua(gente('anjo', 300, AX, 560, { z: 4750 })); await aparece(anjo, 900); if (!alive(tk)) return;
    troca(maria, 'marianazsusto', HM); hop(maria);
    await narrate('Era o anjo Gabriel, enviado por Deus! Ele disse: Alegre-se, Maria! O Senhor está com você!'); if (!alive(tk)) return;
    await narrate('Maria levou um susto. Mas o anjo falou com carinho: Não tenha medo, Maria! Deus se agradou de você.'); if (!alive(tk)) return;
    troca(maria, 'marianaz', HM); sparkle(AX, 420, 8);
    await narrate('Você vai ficar grávida e vai ter um menino, e vai dar a ele o nome de Jesus. Ele será chamado Filho de Deus, e o seu reino nunca vai acabar!'); if (!alive(tk)) return;
    troca(maria, 'marianazpensa', HM); fala(maria, 'Mas como isso vai acontecer?'); await VOICE.lineWait('Mas como isso vai acontecer?'); if (!alive(tk)) return;
    const t1 = toque(anjo); mission('Maria perguntou como isso ia acontecer. Toque no anjo para ouvir a resposta!'); await t1; if (!alive(tk)) return;
    SFX.play('brilho'); luz.style.opacity = 1;
    await narrate('O anjo respondeu: O Espírito Santo virá sobre você, e o poder de Deus vai cobrir você. Por isso o bebê será chamado Filho de Deus.'); if (!alive(tk)) return;
    await narrate('Até a sua parente Isabel, que já é velhinha, está esperando um bebê! Porque para Deus nada é impossível.'); if (!alive(tk)) return;
    troca(maria, 'marianaz', HM);
    const t2 = toque(maria); mission('Toque na Maria para ela responder ao anjo.'); await t2; if (!alive(tk)) return;
    troca(maria, 'marianazora', Math.round(HM * 499 / 672)); dust(maria.x, maria.y, 3); SFX.play('coro');
    fala(maria, 'Eu sou serva do Senhor!');
    await narrate('Maria confiou em Deus e disse: Eu sou serva do Senhor. Que aconteça comigo como você falou!'); if (!alive(tk)) return;
    sparkle(AX, 400, 12); await some(anjo, 1100); if (!alive(tk)) return; luz.style.opacity = 0; sombra.style.opacity = 0;
    SFX.play('win'); await mission('E o anjo foi embora. Maria ia ser a mãe de Jesus!');
    if (alive(tk)) showNext(() => goScene(1));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Tudo começou numa cidadezinha chamada Nazaré. Lá morava a Maria, uma moça que amava a Deus. Ela ia se casar com o José, um carpinteiro da família do rei Davi.');
  if (!alive(tk)) return; fase = 'casa'; count('0/3'); COISAS.forEach(brilha);
  await mission('Ajude a Maria a arrumar a casa! Arraste o cesto de pão, o cobertor e a água até ela.');
}

/* ---------- 2. O SONHO DO JOSÉ (Mateus 1:18-25) ---------- */
const LAMP_ALVO = svgUrl(`viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#ffd35c" fill-opacity=".18" stroke="#ffd35c" stroke-width="6" stroke-dasharray="15 9"/>`);
async function sceneSonho(tk) {
  sfxJesus(); ground = { top: 600, bottom: 695 }; davi = null;
  let comLamp = true; const CX = 940; TICKERS.push(() => { if (camMode !== 'davi') camMode = clamp(comLamp ? Math.min(CX - W / 2, 440) : CX - W / 2, 0, WW - W); }); camMode = 0; // comLamp: tela quadrada também mostra a lamparina
  prontas(['josedorme', 'joseacorda', 'anjo', 'estrela', 'mariagravida']);
  const noite = tinta('#0b1240'); void noite.offsetWidth; noite.style.opacity = .1;
  const CAMA = { x: 1000, y: 680 }, HJ = 290;
  folhaJose(); folhaLogo('josetriste'); folhaLogo('maria');
  const jose = gente('josetriste', HJ, 800, 650); jose.onTap = it => { SFX.play('pop'); hop(it); };
  await wait(400); if (!alive(tk)) return;
  await narrate('José era carpinteiro e ia se casar com a Maria. Um dia, ele soube que ela ia ter um bebê. José não entendeu como isso tinha acontecido, e ficou muito triste.'); if (!alive(tk)) return;
  await narrate('Mas José era um homem bom, e não queria que ninguém falasse mal da Maria. Ele pensou em desistir do casamento em segredo.'); if (!alive(tk)) return;
  // apagar a lamparina (pintada na prateleira do cenário)
  const lamp = new Item(LAMP_ALVO, { x: 536, y: 325, w: 120, h: 120, drag: false, z: 100 });
  const t0 = toque(lamp); mission('Já ficou tarde. Toque na lamparina para o José ir dormir.'); await t0; if (!alive(tk)) return;
  lamp.remove(); comLamp = false; SFX.play('pop'); new Item(IMG + 'obj_lampapagada.webp', { x: 503, y: 264, w: 36, h: 48, drag: false, z: -200 }).el.style.pointerEvents = 'none'; /* apaga a chama pintada */ noite.style.opacity = .5;
  await caminha(jose, CAMA.x - 40, 660, { tk, nome: 'josetriste', v: 130, fica: true }); if (!alive(tk)) return; // 22/12/2026: vai para a cama ANDANDO, devagar (antes deslizava)
  troca(jose, 'josedorme', 175); jose.x = CAMA.x; jose.y = CAMA.y; jose.place(); dust(jose.x, jose.y, 3); bubbleAt(jose, 'Zzz... Zzz...');
  await wait(1500); if (!alive(tk)) return;
  const t1 = toque(jose); mission('José dormiu. Toque nele para ver o que ele está sonhando!'); await t1; if (!alive(tk)) return;
  // O SONHO: nuvem de luz em cima dele, com o anjo dentro; 3 estrelas contam o recado
  const sonho = clarao(CAMA.x + 10, 330, 820, 620, '#f4f0fff5, #cfd8ffd0 55%, #cfd8ff00', 4805); sonho.style.opacity = 1; SFX.play('anjo');
  const bolhas = [[CAMA.x - 62, 486, 26], [CAMA.x - 40, 452, 38]].map(([x, y, d]) => { const b = clarao(x, y, d, d, '#ffffff, #dfe5ff 80%, #dfe5ff00', 4805); b.style.opacity = 1; return b; });
  // o palco (layer) fica por baixo dos efeitos: o anjo e as estrelas do sonho vão para a camada de cima
  const sobe = it => { fxl.appendChild(it.el); it.z = 4900; it.place(); it.el.style.pointerEvents = 'auto'; return it; };
  const anjo = flutua(sobe(gente('anjo', 270, CAMA.x + 10, 450))); anjo.el.style.pointerEvents = 'none'; await aparece(anjo, 900); if (!alive(tk)) return;
  const RECADO = ['Um anjo do Senhor disse: José, filho de Davi, não tenha medo de receber a Maria como sua esposa! O bebê que ela espera vem do Espírito Santo.',
    'Ela vai ter um menino, e você vai dar a ele o nome de Jesus, porque ele vai salvar o seu povo dos pecados.',
    'Deus já tinha prometido isso muito tempo antes, pelo profeta: o menino será chamado Emanuel, que quer dizer Deus conosco!'];
  const EST = [[CAMA.x - 215, 300], [CAMA.x + 235, 300], [CAMA.x + 215, 480]].map(([x, y]) => { const e = sobe(gente('estrela', 92, x, y)); flutua(e); return e; });
  count('0/3'); let lidas = 0;
  const estrelas = new Promise(res => {
    let falando = false;
    EST.forEach(e => { brilha(e); e.onTap = async it => {
      if (falando || it.lida) { SFX.play('pop'); return; } falando = true; it.lida = true; apaga(it); it.onTap = null;
      SFX.play('brilho'); sparkle(it.x, it.y - 45, 7); it.el.style.transition = 'opacity .5s'; it.el.style.opacity = .35; const t = RECADO[lidas++]; count(`${lidas}/3`);
      await narrate(t); falando = false; if (lidas === 3 || !alive(tk)) res();
    }; });
  });
  mission('Um anjo apareceu no sonho do José! Toque nas estrelas para ouvir o recado de Deus.'); await estrelas; if (!alive(tk)) return;
  count(''); SFX.play('coro'); for (const e of [...EST, anjo]) some(e, 900); sonho.style.opacity = 0; for (const b of bolhas) b.style.opacity = 0; await wait(1000); if (!alive(tk)) return;
  // amanhece: o céu da janela clareia
  const dia = new Item(IMG + 'obj_janeladia.webp', { x: 731 + SIZES.janeladia[0] / 2, y: 172 + SIZES.janeladia[1], w: SIZES.janeladia[0], h: SIZES.janeladia[1], drag: false, z: -380 }); dia.el.style.pointerEvents = 'none'; aparece(dia, 1600);
  noite.style.background = '#ffd27a'; noite.style.opacity = .12; SFX.play('brilho');
  const t2 = toque(jose); mission('Já amanheceu! Toque no José para ele acordar.'); await t2; if (!alive(tk)) return;
  troca(jose, 'joseacorda', 268); jose.y = CAMA.y + 6; jose.place(); hop(jose); SFX.play('win'); fala(jose, 'Agora eu entendi!'); await VOICE.lineWait('Agora eu entendi!'); if (!alive(tk)) return;
  await wait(500); if (!alive(tk)) return;
  // JOSÉ LEVANTA SEM SUMIR (22/12/2026, analista B4: apagava sentado e só depois nascia em pé, com um instante sem José): o boneco nasce escondido e a troca é no MESMO quadro.
  // A esteira também não some: vira o cobertor enrolado no chão, ele arrumou a cama
  makeJose(CAMA.x, 655); davi.el.style.visibility = 'hidden'; davi.preso = true; camMode = 0; await Promise.race([prontas(['cobertor']), wait(1500)]); await wait(120); if (!alive(tk)) return;
  const cama = gente('cobertor', 74, CAMA.x + 150, 640); cama.onTap = it => { SFX.play('pop'); hop(it); }; dust(CAMA.x, CAMA.y, 3); SFX.play('pop'); jose.remove(); davi.el.style.visibility = ''; davi.preso = false;
  // a Maria CHEGA ANDANDO pela esquerda (22/12/2026, B30: aparecia do nada em cima da cadeira pintada) e para depois da cadeira
  const maria = gente('mariagravida', 285, camX - 90, 662); walkMin = () => 890; await mariaAnda(maria, 700, 660, tk, 200); if (!alive(tk)) return; maria.onTap = mariaDiz;
  davi.flip = -1; davi.onTap = () => { SFX.play('pop'); davi.say('Eu sou o José!'); };
  let chegou = false; walkMin = () => maria.x + 130; arrowTo = () => chegou ? null : maria.x;
  const perto = new Promise(res => TICKERS.push(() => { if (!chegou && davi && davi.x < maria.x + 190) { chegou = true; res(); } })); maria.onTap = () => davi.walkTo(maria.x + 140, 655); brilha(maria);
  mission('Leve o José até a Maria!'); await perto; if (!alive(tk)) return; apaga(maria); maria.onTap = mariaDiz; await davi.walkTo(maria.x + 170, 655); if (!alive(tk)) return; davi.flip = -1;
  davi.say('Maria, Deus falou comigo! Vou cuidar de vocês.', 2200); await VOICE.lineWait('Maria, Deus falou comigo! Vou cuidar de vocês.'); if (!alive(tk)) return;
  hop(maria); sparkle((maria.x + davi.x) / 2, 380, 10); notes(maria.x + 60, 360, 5);
  await narrate('José fez tudo como o anjo mandou: recebeu a Maria como sua esposa. E os dois ficaram esperando o bebê Jesus.'); if (!alive(tk)) return;
  await mission('José obedeceu a Deus!'); if (alive(tk)) showNext(() => goScene(2));
}

/* ---------- 3. A ORDEM DO IMPERADOR (Lucas 2:1-5): o censo, por que Belém, e arrumar o burrinho ---------- */
async function sceneCenso(tk) {
  sfxJesus(); ground = { top: 610, bottom: 695 };
  prontas(['mensageiro', 'mensageiroaponta', 'mariaburrog', 'burro']); folhaLogo('mensageiro'); folhaLogo('maria'); { const F = FOLHAS_ANDAR.mariaburrog, im = new Image(); im.src = `${IMG}${F.src}?v=${F.v || 1}`; im.decode().catch(() => { }); }
  makeJose(620, 655); davi.onTap = joseDiz; davi.flip = 1;
  const maria = gente('mariagravida', 285, 490, 645); maria.onTap = mariaDiz;
  const burro = solido(gente('burro', BURRO_H, 230, 640)); vira(burro, true); burro.onTap = it => { SFX.play('zurro'); hop(it); bubbleAt(it, 'Ió, ió!'); };
  let fase = 'intro', n = 0; walkMax = () => fase === 'partir' || fase === 'fim' ? WW - 120 : 800;
  const msg = gente('mensageiro', 300, 800 + W / 2 + 130, 640); // 22/12/2026: chega e sai ANDANDO (caminha + folha 'mensageiro'); antes deslizava com as pernas paradas
  camMode = 0; TICKERS.push(() => { if (fase !== 'partir' && fase !== 'fim') camMode = clamp((fase === 'arruma' ? 520 : 800) - W / 2, 0, WW - W); });
  await wait(400); if (!alive(tk)) return;
  const vem = caminha(msg, 990, 650, { tk, nome: 'mensageiro', v: 210 });
  await narrate('O tempo passou. Um dia, chegou em Nazaré um mensageiro com uma ordem de César Augusto, o imperador de Roma.'); await vem; if (!alive(tk)) return;
  const t1 = toque(msg); mission('Toque no mensageiro para ouvir a notícia!'); await t1; if (!alive(tk)) return;
  hop(msg); fala(msg, 'Atenção, povo de Nazaré!'); await VOICE.lineWait('Atenção, povo de Nazaré!'); if (!alive(tk)) return;
  sparkle(msg.x, msg.y - 170, 5); hop(msg); // 22/12/2026 (B31): um gesto por frase, para a criança ter o que ver durante a explicação
  await narrate('O imperador queria contar todas as pessoas do seu reino. Era o censo! Cada um tinha que ir até a cidade da sua família para escrever o nome numa lista.'); if (!alive(tk)) return;
  davi.say('Então temos que ir para Belém!', 2000); await VOICE.lineWait('Então temos que ir para Belém!'); if (!alive(tk)) return;
  troca(msg, 'mensageiroaponta', 300); hop(msg); // aponta a estrada de Belém
  await narrate('José era da família do rei Davi, e a cidade de Davi era Belém. Por isso ele precisava ir até lá com a Maria, que estava quase ganhando o bebê.'); if (!alive(tk)) return;
  hop(maria); sparkle(maria.x, 400, 8); SFX.play('brilho');
  await narrate('E Deus cuidava de tudo! Muitos anos antes, o profeta Miqueias já tinha escrito que o Salvador ia nascer em Belém.'); if (!alive(tk)) return;
  msg.onTap = null; caminha(msg, WW + 160, 640, { tk, nome: 'mensageiro', v: 220 }).then(() => { if (alive(tk)) msg.remove(); });
  // arrumar a bagagem: 4 coisas até o burrinho
  fase = 'arruma'; davi.walkTo(700, 640);
  const QT = [['cestopao', 84, 580, 692], ['odre', 84, 780, 690], ['cobertor', 74, 860, 672], ['trouxabebe', 84, 400, 692]];
  const FALAS = ['Pão para a viagem!', 'Água para o caminho!', 'Um cobertor quentinho!', 'As roupinhas do bebê!'];
  const postas = [], pronto = new Promise(res => {
    QT.forEach(([img, h, x, y], i) => {
      const c = gente(img, h, x, y, { drag: true, z: 20 }); brilha(c);
      c.onTap = it => { SFX.play('pop'); hop(it); davi && davi.say('Arraste até o burrinho!', 1300); };
      c.onDrop = async it => {
        if (it.foi) return;
        if (Math.abs(it.x - burro.x) < 200 && it.y > 330) {
          it.foi = true; it.drag = false; apaga(it); n++; count(`${n}/4`); SFX.play('c' + Math.min(5, n + 1)); davi.say(FALAS[i], 1400); postas.push(img);
          await it.flyTo(burro.x - 10, burro.y - 150, 320, 50); sparkle(burro.x, burro.y - 190, 5); it.remove(); poeCarga(burro, postas, 'so'); /* fica no lombo */ hop(burro); if (n === 4) { await wait(1300); res(); }
        } else { it.y = clamp(it.y, 620, 695); it.place(); }
      };
    });
  });
  count('0/4'); mission('Vamos arrumar a viagem! Arraste o pão, a água, o cobertor e as roupinhas do bebê até o burrinho.'); await pronto; if (!alive(tk)) return; count('');
  // Maria anda até o burrinho e SOBE nele, quadro a quadro (22/12/2026; antes a troca era escondida por um brilho)
  burro.solido = false; const lugar = medeSubida(burro).maria; await mariaAnda(maria, lugar[0], lugar[1], tk); if (!alive(tk)) return;
  await sobeNoBurro(burro, maria, tk); if (!alive(tk)) return; SFX.play('brilho'); sparkle(burro.x, 420, 8); burro.onTap = mariaDiz; hop(burro);
  const F = filaPovo(tk, [burro]); F.fila.push(burro); burro.drag = false;
  fase = 'partir'; camFollow(); arrowTo = () => fase === 'partir' ? 1640 : null;
  const saiu = new Promise(res => TICKERS.push(() => { if (fase === 'partir' && davi && davi.x > 1560) { fase = 'fim'; res(); } }));
  mission('Leve o José e a Maria pela estrada, até a saída de Nazaré!'); await saiu; if (!alive(tk)) return;
  arrowTo = null; SFX.play('win'); sparkle(davi.x, 380, 8); davi.tchau(1600);
  await narrate('E assim José e Maria saíram de Nazaré e começaram a longa viagem até Belém.'); if (!alive(tk)) return;
  await mission('Vamos para Belém!'); if (alive(tk)) showNext(() => goScene(3));
}

/* ---------- 4. A CAMINHO DE BELÉM (o burrinho com a Maria segue o José; tirar as pedras) ---------- */
async function sceneBelem(tk) {
  sfxJesus(); ground = { top: 600, bottom: 695 };
  const tarde = tinta('#ff8a3d'); requestAnimationFrame(() => tarde.style.opacity = .22);
  makeJose(560, 655); davi.onTap = joseDiz;
  // CAMINHO LONGO (14/12/2026, bg_caminhobelem do Gemini): começa no deserto, Belém aparece no morro e a estrada chega no PORTÃO da cidade (pintado no fundo, x ~3180)
  const PORTAO = 3150; // base ATRÁS do caminho (pés em 650; antes ficava na linha dos pés e o burrinho parecia em cima do muro); a entrada de Belém no fim do caminho
  const burro = usaFolha(gente('mariaburrog', BURRO_MONTADO_H, 319, 650), 'mariaburrog'); poeCarga(burro, BAGAGEM, 'mb'); burro.onTap = mariaDiz;
  const F = filaPovo(tk, [burro]); F.fila.push(burro); burro.drag = false;
  const PED = [1000, 1850, 2650];
  const pedras = PED.map((x, i) => {
    const p = new Item(IMG + `obj_pedra${i + 1}.webp`, { x, y: 650 + (i % 2) * 20, ...sized('pedra' + (i + 1), 80), drag: false }); brilha(p);
    p.onTap = it => tira(it); return p;
  });
  let tiradas = 0, fase = 'intro', feito = false;
  const proxima = () => pedras.find(p => !p.fora);
  walkMax = () => { const p = proxima(); return p ? p.x - 110 : PORTAO - 120; };
  arrowTo = () => fase === 'andar' ? (proxima() ? proxima().x : PORTAO) : null;
  async function tira(it) {
    if (fase !== 'andar' || it.fora) return;
    if (Math.abs(davi.x - it.x) > 260) { davi.say('Vou até lá!', 1000); davi.walkTo(it.x - 150, 655); return; }
    it.fora = true; apaga(it); tiradas++; count(`${tiradas}/3`); SFX.play('c' + (tiradas + 1)); if (tiradas === 3) AJUDA.nova('Leve o José e o burrinho com a Maria até Belém. Toque nas pedras do caminho para tirar!', PORTAO); // a contagem encheu, mas ainda falta chegar
    davi.say(['Sai, pedrinha!', 'Caminho livre!', 'Pronto, Maria!'][tiradas - 1], 1200);
    await it.flyTo(it.x + 40, 560, 500, 90); dust(it.x, 600, 4); it.remove();
  }
  TICKERS.push(() => { if (!feito && fase === 'andar' && !proxima() && davi.x >= PORTAO - 300) fim(); });
  async function fim() {
    feito = true; fase = 'fim'; arrowTo = null; count(''); davi.walk = null; SFX.play('win'); sparkle(davi.x + 120, davi.y - 260, 8);
    fala(burro, 'Chegamos em Belém!');
    await narrate('Depois de muitos dias de viagem, José e Maria chegaram em Belém. Já estava ficando de noite, e eles precisavam de uma hospedaria para dormir.');
    if (!alive(tk)) return;
    await mission('Vamos procurar uma hospedaria!');
    if (alive(tk)) showNext(() => goScene(4));
  }
  await wait(400); if (!alive(tk)) return;
  davi.tchau(1600);
  await narrate(gravada('Maria ia ter um bebê muito especial: o filho de Deus! Mas o imperador mandou todo mundo ir para a sua cidade, e José e Maria tiveram que viajar até Belém.', 'Maria ia ter um bebê muito especial: o filho de Deus! Mas o rei mandou todo mundo ir para a sua cidade, e José e Maria tiveram que viajar até Belém.')); // Lucas 2:1: foi o imperador
  if (!alive(tk)) return; fase = 'andar'; count('0/3');
  await mission('Leve o José e o burrinho com a Maria até Belém. Toque nas pedras do caminho para tirar!');
}

/* ---------- 2. NÃO TEM LUGAR (bater em 3 portas) ---------- */
// José batendo na porta: 6 quadros do Gemini (poses.json jose.bater: 0 parado, 1 levanta, 2 bate, 3 recua, 4 bate, 5 baixa)
async function bateAnim() {
  const SEQ = [[0, 90], [1, 150], [2, 190, 1], [3, 140], [4, 190, 1], [3, 140], [4, 190, 1], [5, 170], [0, 60]];
  davi.setPose('bater');
  for (const [f, ms, toc] of SEQ) { if (davi.posing !== 'bater') return; davi.poseFrame(f); if (toc) SFX.play('toc'); await wait(ms); }
  if (davi.posing === 'bater') davi.setPose(null);
}
async function scenePortas(tk) {
  sfxJesus(); ground = { top: 600, bottom: 695 };
  const noite = tinta(NOITE); requestAnimationFrame(() => noite.style.opacity = .12);
  makeJose(330, 655); davi.onTap = joseEmBelem;
  const burro = usaFolha(gente('mariaburrog', BURRO_MONTADO_H, 85, 650), 'mariaburrog'); poeCarga(burro, BAGAGEM, 'mb'); /* x 85 (22/12/2026, B19): é o lugar dele na fila; em 120 ele recuava e começava de costas para o José */ burro.onTap = mariaDiz;
  const F = filaPovo(tk, [burro]); F.fila.push(burro); burro.drag = false;
  // HOSPEDARIAS DE VERDADE (15/12/2026, "o José está maior que as portas; o povo sai sem a porta abrir"): 3 fachadas do Gemini na frente das casinhas do fundo,
  // na proporção do José (porta ~320 de altura, ele 290); a folha da porta é um objeto à parte que GIRA nas dobradiças antes do dono aparecer no vão iluminado
  const HOSP = [[420, 'hospedaria1', .844, 941, 707, [509, 316, 204, 379]], [1220, 'hospedaria2', .751, 999, 705, [379, 270, 241, 426]], [1990, 'hospedaria3', .766, 999, 705, [388, 277, 222, 418]]];
  const CHAO = 602, VAOS = HOSP.map(([x, img, k, w, h, [px, py, dw, dh]]) => {
    const W = Math.round(w * k), H = Math.round(h * k), L = x - W / 2;
    new Item(IMG + 'obj_' + img + '.webp', { x, y: CHAO, w: W, h: H, drag: false, z: -560 });
    const v = { x: Math.round(L + (px + dw / 2) * k), y: Math.round(CHAO - (h - py - dh) * k), w: Math.round(dw * k), h: Math.round(dh * k) };
    new Item(IMG + 'obj_' + img + 'dentro.webp', { x: v.x, y: v.y, w: v.w, h: v.h, drag: false, z: -550 }).el.style.pointerEvents = 'none'; // cômodo lotado do Gemini atrás da porta (mesmo zIndex da folha; criado antes, fica embaixo dela) (brincar_imgtool/hosp_dentro.js, 15/12/2026)
    v.folha = new Item(IMG + 'obj_' + img + 'porta.webp', { x: v.x, y: v.y, w: v.w, h: v.h, drag: false, z: -550 });
    Object.assign(v.folha.el.style, { transformOrigin: 'left center', transition: 'transform .7s ease-in-out, filter .7s', pointerEvents: 'none' });
    return v;
  });
  const abrePorta = async (v, abre) => { try { SFX.tone(abre ? 180 : 140, 0, .55, 'sawtooth', .025, abre ? 260 : 90); } catch { } /* rangido da porta */ v.folha.el.style.transform = abre ? 'perspective(700px) rotateY(72deg)' : ''; v.folha.el.style.filter = abre ? 'brightness(.6)' : ''; await wait(750); };
  const XS = VAOS.map(v => v.x), DONOS = [['morador1', 300, 'Desculpe... a hospedaria está cheia!'], ['morador2', 300, 'Sinto muito, aqui também não tem quarto.'], ['morador3', 330, 'Quarto não tem... mas tem o meu estábulo! Lá é quentinho.']];
  let batidas = 0, fase = 'intro', ocupado = false;
  const portas = XS.map((x, i) => {
    const v = VAOS[i], p = new Item(PORTA_ALVO, { x, y: v.y, w: v.w + 12, h: v.h + 10, drag: false, z: -300 }); p.i = i; p.el.style.opacity = 0;
    p.onTap = it => bate(it); return p;
  });
  const alvo = p => { portas.forEach(q => q.el.style.opacity = q === p ? 1 : 0); if (p) brilha(p); };
  const proxima = () => portas[batidas];
  walkMax = () => proxima() ? proxima().x - 140 : WW - 200;
  arrowTo = () => fase === 'bater' && proxima() ? proxima().x : null;
  async function bate(it) {
    if (fase !== 'bater' || ocupado || it.i !== batidas) { SFX.play('pop'); return; }
    if (Math.abs(davi.x - it.x) > 200) { davi.say('Vou bater nessa hospedaria!', 1100); davi.walkTo(it.x - 150, 655); return; }
    ocupado = true; davi.walk = null; davi.flip = 1; apaga(it); it.el.style.opacity = 0;
    await davi.walkTo(it.x - 115, 655); if (!alive(tk)) return; davi.flip = 1; // chega com a mão na porta
    davi.say('Toc, toc, toc!', 1400); await Promise.all([bateAnim(), VOICE.lineWait('Toc, toc, toc!')]); if (!alive(tk)) return;
    davi.say('Boa noite! Tem um quarto para nós?', 1900); await VOICE.lineWait('Boa noite! Tem um quarto para nós?'); if (!alive(tk)) return; // ele procura HOSPEDARIA (estalagem), não casa
    const v = VAOS[it.i]; await davi.walkTo(it.x - 190, 655); if (!alive(tk)) return; davi.flip = 1; // dá um passo para trás para a porta abrir
    await abrePorta(v, true); if (!alive(tk)) return; // primeiro a PORTA ABRE, depois o dono aparece no vão
    const [img, h, txt] = DONOS[it.i], dono = gente(img, Math.min(h * .95, v.h - 18), it.x, v.y - 4, { z: -545 }); await aparece(dono, 400); if (!alive(tk)) return;
    hop(dono); bubbleAt(dono, txt); await VOICE.lineWait(txt); if (!alive(tk)) return; // o José só responde depois que o dono termina
    batidas++; count(`${batidas}/3`);
    if (batidas < 3) {
      await wait(400); if (!alive(tk)) return;
      await some(dono, 400); await abrePorta(v, false); if (!alive(tk)) return; const t = batidas === 1 ? 'Vamos tentar outra hospedaria!' : 'Mais uma hospedaria...'; davi.say(t, 1600); await VOICE.lineWait(t); if (!alive(tk)) return;
      alvo(portas[batidas]); ocupado = false;
    } else fim(dono);
  }
  async function fim(dono) {
    fase = 'fim'; arrowTo = null; count(''); SFX.play('win'); sparkle(dono.x, dono.y - 300, 8);
    davi.say('Muito obrigado!', 1500); await VOICE.lineWait('Muito obrigado!'); if (!alive(tk)) return;
    await narrate('Não tinha lugar para eles na hospedaria. Mas um homem bondoso ofereceu o seu estábulo, o lugar onde ficavam os animais.');
    if (!alive(tk)) return;
    await mission('Vamos para o estábulo!');
    if (alive(tk)) showNext(() => goScene(5));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Belém estava cheia de gente! José foi de hospedaria em hospedaria procurando um quarto para a Maria descansar.');
  if (!alive(tk)) return; fase = 'bater'; count('0/3'); alvo(portas[0]);
  await mission('Leve o José até as hospedarias e toque nas portas para bater!');
}

/* ---------- 3. O ESTÁBULO (preparar o lugar; nasce Jesus) ---------- */
async function sceneEstabulo(tk) {
  sfxJesus(); ground = { top: 590, bottom: 690 }; walkMax = () => WW - 200;
  makeJose(420, 650); davi.onTap = joseEmBelem;
  const PRE = []; for (const f of ['obj_marialeva_folha.webp', 'obj_fenomaria.webp', 'obj_mariasentada2.webp', 'obj_manjedourajesus.webp', 'obj_mariacolo.webp', 'obj_mariadeitada.webp', 'obj_mariagravida.webp', 'obj_burro.webp', 'obj_mariadesce_folha.webp?v=3', 'obj_lamparinapendacesa.webp']) { const im = new Image(); im.src = IMG + f; im.decode().catch(() => { }); PRE.push(im); }
  for (const k of ['maria', 'burro', 'boi', 'ovelha']) { const F = FOLHAS_ANDAR[k]; if (!F) continue; const im = new Image(); im.src = `${IMG}${F.src}?v=${F.v || 1}`; im.decode().catch(() => { }); PRE.push(im); } // 15/12/2026: a folha de passos da Maria não estava aqui e ela "apagava" ao começar a andar depois de descer do burro
  folhaLogo('mariaburrog'); // tudo decodificado antes: nada pisca ao trocar de desenho (14/12/2026)
  const burro = usaFolha(gente('mariaburrog', BURRO_MONTADO_H, 210, 640), 'mariaburrog'); poeCarga(burro, BAGAGEM, 'mb'); burro.onTap = mariaDiz; solido(burro, 200);
  const MJ = { x: 960, y: 665 }, JN = { x: 1096, y: 622 }; // JN: lugar do José no nascimento
  const manj = solido(gente('manjedoura', 120, MJ.x, MJ.y)); manj.onTap = it => { SFX.play('pop'); hop(it); };
  let feitos = 0, fase = 'intro';
  const ok = (t) => { feitos++; count(`${feitos}/6`); SFX.play('c' + Math.min(5, feitos + 1)); if (t) davi.say(t, 1300); if (feitos === 6) nasce(); };
  // palha: arrastar até a manjedoura
  const palha = solido(gente('palha', 90, 1450, 650, { drag: true })); brilha(palha);
  palha.onTap = it => { SFX.play('pop'); hop(it); if (fase === 'prep') davi.say('Arraste a palha até a manjedoura!', 1500); };
  palha.onDrop = async it => {
    if (fase !== 'prep') return;
    if (Math.abs(it.x - MJ.x) < 150 && Math.abs(it.y - MJ.y) < 160) { it.drag = false; apaga(it); await it.flyTo(MJ.x, MJ.y - 70, 300, 40); sparkle(MJ.x, MJ.y - 100, 5); it.remove(); troca(manj, 'manjedourapalha', 129); hop(manj); dust(MJ.x, MJ.y - 60, 4); ok('Uma caminha macia!'); }
    else { it.y = clamp(it.y, 600, 690); it.place(); }
  };
  // lamparina: tocar para acender
  const escuro = tinta('#0b1028'); requestAnimationFrame(() => escuro.style.opacity = .5); // começa escuro: só a luz da janela
  // AS DUAS LAMPARINAS (15/12/2026, usuário: 'tem duas luminárias mas ligamos só uma'): no presépio e nos magos as 2 aparecem acesas,
  // então aqui o José acende as 2 (ganchos 743 e 1205); cada uma clareia metade do escuro
  const lamps = [743, 1205].map(x => { const l = lampada(x, false, tk); brilha(l); return l; }); new Image().src = IMG + 'obj_lamparinapendacesa.webp';
  for (const lamp of lamps) lamp.onTap = it => { if (fase !== 'prep' || it.acesa) { SFX.play('pop'); return; } it.acesa = true; apaga(it); it.acende(); SFX.play('brilho'); sparkle(it.x + 20, it.y - it.h * .35, 6); const n = lamps.filter(l => l.acesa).length; luz.style.opacity = n === 2 ? 1 : .55; escuro.style.opacity = n === 2 ? .04 : .26; ok('Agora tem luz!'); };
  const luz = div('', fxl); Object.assign(luz.style, { position: 'absolute', left: '200px', top: '-160px', width: '1800px', height: '1000px', background: 'radial-gradient(closest-side, #ffd98a66, #ffd98a22 60%, #ffd98a00)', opacity: 0, transition: 'opacity 1.6s', pointerEvents: 'none' }); CLEANUP.push(() => luz.remove());
  // animais: tocar para chegarem perto
  const ANIM = [['boi', 150, 1680, 640, 1200, 640, 'mu'], ['ovelha', 100, 1560, 690, 1100, 692, 'bee'], ['ovelha', 92, 1780, 690, 1330, 684, 'bee']];
  const bichos = ANIM.map(([img, h, x, y, tx, ty, som], i) => {
    const b = solido(gente(img, h, x, y)); brilha(b); if (img === 'ovelha') bichoComPatas(b, 'ovelha', true); // ovelha: sempre na folha de passos
    b.onTap = async it => {
      if (som === 'mu') SFX.play('mu'); else SFX.bleat(1 + i * .08);
      if (fase !== 'prep' || it.veio) { hop(it); return; }
      it.veio = true; apaga(it);
      // o boi estava DEITADO: levanta (folha de passos, em pé fica ~30% mais alto), anda até o lugar e deita de novo
      if (img === 'boi' && FOLHAS_ANDAR.boi) { it.h = Math.round(h * 1.3); bichoComPatas(it, 'boi', true); dust(it.x, it.y - 10, 2); }
      await trota(it, tx, ty, 1400, tk); if (!alive(tk)) return;
      if (img === 'boi' && it.folha) { troca(it, 'boi', h); dust(it.x, it.y - 10, 2); }
      ok(['Vem, boizinho!', 'Vem, ovelhinha!', 'Todos juntos!'][i]);
    };
    return b;
  });
  // SETA PARA A PRÓXIMA TAREFA (22/12/2026, analista B5: palha, boi e ovelhas começam fora da tela e a criança não sabia para onde ir)
  arrowTo = () => { if (fase !== 'prep') return null; if (palha.el.isConnected) return palha.x; const l = lamps.find(q => !q.acesa); if (l) return l.x; const b = bichos.find(q => !q.veio); return b ? b.x : null; };
  async function nasce() {
    fase = 'fim'; count(''); arrowTo = null; davi.walk = null;
    // O JOSÉ FICA JUNTO DA MARIA (22/12/2026, analista B13: o burrinho parava em cima dele e ele ficava de fora do nascimento): vai antes para o outro lado da manjedoura,
    // passando por trás, e a câmera mostra a família inteira
    davi.held = false; camMode = 'nasce'; walkMin = () => JN.x - 15; walkMax = () => JN.x + 15; TICKERS.push(() => { if (fase === 'fim') { camMode = clamp(885 - W / 2, 0, WW - W); } });
    if (davi.x < MJ.x) await joseVai(MJ.x - 40, 612, 4500); if (!alive(tk)) return; await joseVai(JN.x, JN.y, 3500); if (!alive(tk)) return;
    // o burrinho chega perto do feno; a Maria (grávida) desce com cuidado, vai até o feno e deita para descansar
    await caminha(burro, MJ.x - 470, 650, { tk, nome: 'mariaburrog', v: 180, fica: true }); if (!alive(tk)) return;
    // descarrega a bagagem no chão antes de ela descer (22/12/2026)
    poeCarga(burro, [], 'mb'); [['cobertor', 60, 292, 640], ['trouxabebe', 68, 350, 676], ['cestopao', 66, 268, 682], ['odre', 68, 205, 664]].forEach(([n, h, x, y]) => { const c = gente(n, h, burro.x - 90, burro.y - 130); c.flyTo(x, y, 450, 30); c.onTap = it => { SFX.play('pop'); hop(it); }; }); SFX.play('drop');
    await narrate('Tudo pronto! Maria desceu do burrinho com muito cuidado.');
    if (!alive(tk)) return;
    let maria;
    if (FOLHA_DESCE) { maria = await desceDoBurro(burro, tk); if (!maria) return; }
    else { troca(burro, 'burro', 300); vira(burro, true); maria = gente('mariadesce', 312, burro.x + 150, 652); await aparece(maria, 250); if (!alive(tk)) return; }
    burro.onTap = it => { SFX.play('zurro'); hop(it); bubbleAt(it, 'Ió, ió!'); }; maria.onTap = mariaDiz;
    await wait(500); if (!alive(tk)) return;
    // MESMA ESCALA em todas as trocas de desenho (figura: andar 96,8% da imagem, em pé 98,6%) — antes cada imagem tinha um tamanho e ela crescia/encolhia
    const HM = maria.h, KM = HM / 270;
    maria.h = Math.round(HM * .986 / .968); usaFolha(maria, 'maria'); await trota(maria, MJ.x - 210, 660, 2200, tk); if (!alive(tk)) return;
    troca(maria, 'mariagravida', HM);
    await narrate('Ela estava muito cansada, e deitou no feno macio para descansar.');
    if (!alive(tk)) return;
    troca(maria, 'mariadeitada', Math.round(163 * KM)); maria.y = 672; maria.place(); dust(maria.x, maria.y - 20, 3);
    await wait(700); if (!alive(tk)) return;
    // ===== O GRANDE MOMENTO (11/12/2026): a noite escurece, os animais vêm para a FRENTE da Maria e a escondem; uma luz desce do céu
    // com o coro; os animais se afastam devagar e aparece a Maria sentada com o bebê Jesus no colo =====
    const noite = tinta('#0b1240'); requestAnimationFrame(() => noite.style.opacity = .42);
    const MX = maria.x, FY = maria.y + 22; // fila na frente dela (y maior = desenhado por cima)
    const hBurro = burro.h, boi = bichos[0];
    const cobre = [[burro, MX - 95, FY + 4], [boi, MX + 70, FY + 10], [bichos[1], MX - 200, FY + 16], [bichos[2], MX + 200, FY + 14]];
    if (FOLHAS_ANDAR.burro) { burro.h = Math.round(hBurro * .95); usaFolha(burro, 'burro'); }
    if (FOLHAS_ANDAR.boi && !boi.folha) { boi.h = Math.round(150 * 1.3); bichoComPatas(boi, 'boi', boi.x > MX); dust(boi.x, boi.y - 10, 2); }
    SFX.play('mu');
    const junta = Promise.all(cobre.map(([b, x, y], i) => wait(i * 250).then(() => trota(b, x, y, 2300, tk))));
    await narrate('Os animais chegaram bem pertinho, para fazer companhia.'); await junta; if (!alive(tk)) return;
    for (const [b] of cobre) olha2(b, MX); // todos virados para a Maria
    // luz do céu descendo sobre o lugar escondido
    const raio = div('', fxl); Object.assign(raio.style, { position: 'absolute', left: (MX - 170) + 'px', top: '-40px', width: '340px', height: (FY + 30) + 'px', background: 'linear-gradient(to bottom, #fff7c900, #fff3b04d 55%, #ffe9a080)', clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)', maskImage: 'linear-gradient(to right, #0000, #000 28% 72%, #0000), linear-gradient(to bottom, #000 72%, #0000 98%)', maskComposite: 'intersect', /* 22/12/2026, B29: lados e base esfumados; antes acabava num corte reto no chão */ opacity: 0, transition: 'opacity 2.2s', pointerEvents: 'none', zIndex: 4801, mixBlendMode: 'screen' }); CLEANUP.push(() => raio.remove());
    const brilhoChao = div('', fxl); Object.assign(brilhoChao.style, { position: 'absolute', left: (MX - 260) + 'px', top: (FY - 300) + 'px', width: '520px', height: '360px', background: 'radial-gradient(closest-side, #fff4c866, #ffd98a33 55%, #ffd98a00)', opacity: 0, transition: 'opacity 2.5s', pointerEvents: 'none', zIndex: 4802, mixBlendMode: 'screen' }); CLEANUP.push(() => brilhoChao.remove());
    requestAnimationFrame(() => { raio.style.opacity = 1; brilhoChao.style.opacity = .7; });
    SFX.play('coro');
    for (let i = 0; i < 6; i++) { sparkle(MX - 120 + Math.random() * 240, FY - 230 - Math.random() * 160, 4); await wait(420); if (!alive(tk)) return; }
    // nasceu: troca escondido atrás dos bichos
    troca(maria, 'mariacolo', Math.round(266 * KM)); maria.y = 668; maria.place(); maria.onTap = it => { SFX.play('brilho'); sparkle(it.x + 20, it.y - it.h * .55, 5); bubbleAt(it, 'Jesus!'); };
    await wait(400); if (!alive(tk)) return;
    // os animais abrem espaço devagar, cada um para o seu lado, e ficam olhando
    const abre = [[burro, MX - 215, FY - 14], [boi, MJ.x + 310, FY - 8], [bichos[1], MX - 330, FY + 10], [bichos[2], MJ.x + 470, FY + 6]]; /* 22/12/2026: boi e ovelha um pouco mais para o lado, o José está atrás da manjedoura */ // o boi passa a manjedoura (não deita na frente dela) e o burro não tampa o José
    await Promise.all(abre.map(([b, x, y], i) => wait(i * 180).then(() => trota(b, x, y, 2600, tk)))); if (!alive(tk)) return;
    for (const [b] of abre) olha2(b, MX);
    if (burro.folha) { troca(burro, 'burro', hBurro); vira(burro, burro.x < MX); } // obj_burro e obj_boi olham p/ a esquerda
    if (boi.folha) { troca(boi, 'boi', 150); vira(boi, boi.x < MX); dust(boi.x, boi.y - 10, 2); }
    flash(); SFX.play('brilho'); sparkle(MX + 20, maria.y - maria.h * .55, 14); brilhoChao.style.opacity = 1;
    await narrate('E naquela noite tão especial, no meio dos animais, nasceu o bebê Jesus!');
    if (!alive(tk)) return;
    // a luz do céu aparece UMA vez só, no nascimento, e depois vai embora (15/12/2026; antes ela ia junto para a manjedoura e ficava)
    raio.style.transition = brilhoChao.style.transition = 'opacity 2.4s'; raio.style.opacity = 0; brilhoChao.style.opacity = 0; setTimeout(() => { raio.remove(); brilhoChao.remove(); }, 2600);
    SFX.play('coro'); for (const [b] of abre) hop(b); hop(maria);
    fala(maria, 'Nosso bebê!');
    const deita = narrate('Maria enrolou o bebê em panos e o deitou na manjedoura. José e Maria deram a ele o nome de Jesus, como o anjo tinha dito.');
    await wait(2600); if (!alive(tk)) return;
    // MARIA LEVA O BEBÊ ATÉ A MANJEDOURA (14/12/2026): 10 quadros do Gemini (img/obj_marialeva_folha.webp, brincar_imgtool/maria_bebe.js):
    // 0 em pé com o bebê, 1-2 passos, 3 inclinada deitando o bebê, 4 mãos vazias, 5 mãos juntas, 6 em pé sem o bebê, 7-8 passos, 9 sentando.
    // O feno onde ela estava sentada fica no chão (obj_fenomaria) enquanto ela vai e volta. Antes o bebê "voava" recortado do colo.
    {
      const FL = { src: 'obj_marialeva_folha.webp?v=2', n: 10, fw: 753, fh: 1272, pe: 285 };
      const XS = maria.x, YS = maria.y, WS = maria.w;
      const feno = new Item(IMG + 'obj_fenomaria.webp', { x: XS, y: YS + 6, w: Math.round(WS * .92), h: Math.round(WS * .92 * 172 / 292), drag: false, z: -8 }); feno.el.style.pointerEvents = 'none';
      const hF = Math.round(HM * 424 / 420), sF = hF / FL.fh, dPe = (FL.fw / 2 - FL.pe) * sF;
      maria.folha = null; Object.assign(maria.el.style, { backgroundImage: `url(${IMG}${FL.src})`, backgroundSize: `${FL.n * 100}% 100%` });
      maria.w = Math.round(hF * FL.fw / FL.fh); maria.h = hF; maria.onTap = mariaDiz;
      let pe = XS + 25, esq = false;
      const quadro = q => { maria.el.style.backgroundPosition = `${q / (FL.n - 1) * 100}% 0`; maria.el.style.transform = esq ? 'scaleX(-1)' : ''; maria.x = pe + (esq ? -dPe : dPe); maria.y = 670; maria.place(); };
      const anda = async (x1, q1, q2, qFim) => { const x0 = pe, ms = Math.max(500, Math.abs(x1 - x0) * 7), t0 = performance.now(); let k = 0;
        while (alive(tk) && k < 1) { k = Math.min(1, (performance.now() - t0) / ms); pe = lerp(x0, x1, k); quadro(k >= 1 ? qFim : (Math.floor((performance.now() - t0) / 260) % 2 ? q2 : q1)); await new Promise(requestAnimationFrame); } };
      quadro(0); dust(XS, YS - 10, 2); await wait(600); if (!alive(tk)) return;               // levanta com o bebê no colo
      await anda(MJ.x - 112, 1, 2, 0); if (!alive(tk)) return; await wait(200); if (!alive(tk)) return;
      quadro(3); await wait(750); if (!alive(tk)) return;                                       // inclina e deita o bebê
      troca(manj, 'manjedourajesus', 150); quadro(4); await wait(650); if (!alive(tk)) return;  // o bebê já está na caminha
      quadro(5); hop(maria); await wait(1100); if (!alive(tk)) return;                          // mãos juntas, feliz
      esq = true; quadro(6); await wait(300); if (!alive(tk)) return;                           // vira e volta para o feno
      await anda(XS + 15, 7, 8, 6); if (!alive(tk)) return;
      esq = false; quadro(9); await wait(420); if (!alive(tk)) return;                          // senta
      Object.assign(maria.el.style, { backgroundSize: '', backgroundPosition: '', transform: '' }); // sai da folha de quadros
      troca(maria, 'mariasentada2', Math.round(266 * KM)); maria.x = XS; maria.y = YS; maria.place(); feno.remove();
    }
    troca(manj, 'manjedourajesus', 150); brilha(manj); sparkle(MJ.x, MJ.y - 110, 10); SFX.play('brilho'); manj.onTap = it => { SFX.play('brilho'); sparkle(it.x, it.y - 120, 5); };
    noite.style.opacity = .3;
    await deita;
    if (!alive(tk)) return;
    davi.agradece(1600); davi.say('Obrigado, meu Deus!', 1600);
    await mission('Jesus nasceu! O filho de Deus veio morar com a gente.');
    if (alive(tk)) showNext(() => goScene(6));
  }

  await wait(400); if (!alive(tk)) return;
  await narrate('O estábulo era simples, com cheiro de feno. Mas era ali que o bebê de Deus ia nascer! José preparou tudo com muito carinho.');
  if (!alive(tk)) return; fase = 'prep'; count('0/6');
  await mission('Arraste a palha até a manjedoura, toque na lamparina para acender e chame o boi e as ovelhas!');
}

/* HERÓI FEITO DE FIGURA (23/12/2026): dá a uma pessoa comum (Item com folha de passos) o MESMO controle dos heróis: tocar no chão, arrastar, câmera, seta e AJUDA.
   Serve para cena em que a criança leva alguém que não tem boneco articulado. Não tem gestos (tchau, festa, setPose). */
function heroiItem(it, v = 220) {
  Object.assign(it, { walk: null, held: false, action: null, walkSpeed: v, drag: false, say: t => fala(it, t), play: () => Promise.resolve(),
    walkTo(x, y = it.y) { [x, y] = foraDosObstaculos(x, y, it); return new Promise(res => { if (it.walk) it.walk.res(); it.walk = { x, y, res }; }); } });
  const h = it.hitEl = div('', it.el); Object.assign(h.style, { position: 'absolute', inset: 0 });
  h.addEventListener('pointerdown', e => { e.stopPropagation(); SFX.unlock(); if (!it.preso) grabDavi(e, toStage(e.clientX, e.clientY)); }); // senão o Item engole o toque e o arraste não funciona
  let ux = it.x;
  TICKERS.push((now, dt) => {
    if (!it.el.isConnected) return; const w = it.walk;
    if (w && !it.held) {
      const dx = w.x - it.x, dy = w.y - it.y, d = Math.hypot(dx, dy), p = v * dt;
      if (d <= p) { it.x = w.x; it.y = w.y; it.walk = null; w.res(); } else { const [nx, ny] = desvia(it.x, it.y, it.x + dx / d * p, it.y + dy / d * p, it, [w.x, w.y]); it.x = nx; it.y = ny; }
      const m = it.x - ux; andaVisual(it, Math.abs(dx) < 6 ? p * (it.olhaEsq ? -1 : 1) : m, now, !!it.walk);
    } else andaVisual(it, it.x - ux, now, it.held && Math.abs(it.x - ux) > .3);
    ux = it.x; it.place();
  });
  return it;
}

/* ---------- 4. OS PASTORES (Lucas 2:8-20: o anjo avisa e os pastores vão depressa a Belém) ----------
   23/12/2026: SEM ESTRELA. Ela é dos magos (Mateus 2); o sinal dos pastores é o bebê na manjedoura. Era também o botão da cena; no lugar dela, o pastor
   jovem vira o personagem da criança: a câmera mostra a janela acesa do estábulo, ele dá os primeiros passos sozinho e a criança continua. */
async function scenePastores(tk) {
  sfxJesus(); ground = { top: 600, bottom: 695 }; camMode = 0;
  const noite = tinta(NOITE); requestAnimationFrame(() => noite.style.opacity = .15);
  const ST = 2140; // o estábulo no fim do pasto
  davi = null; // 14/12/2026: a família está DENTRO do estábulo (cena seguinte, o presépio); aqui fora só o estábulo no fim do caminho
  // 15/12/2026 ("o estábulo está pequeno perto dos pastores; respeitar a física"): estábulo no tamanho natural (porta ~ altura de um pastor), encostado no fim do pasto,
  // com a base ATRÁS da linha dos pés (628): os pastores param na FRENTE dele, sem ficar por cima da cerca
  const EF = { x: 1749, porta: 1754, topo: 1898 };
  const abrigo = gente('estabulofora', 620, EF.x, 628, { z: -400 }); // 14/12/2026: o MESMO estábulo da cena de dentro (pedra, vigas, porta de tábuas, janelinha acesa), desenhado no Gemini a partir do bg_estabulo
  abrigo.el.style.pointerEvents = 'none';
  const turma = [gente('pastor1j', PASTOR1_H, 490, 640, { z: 4400 }), gente('pastor2', PASTOR2_H, 325, 668, { z: 4400 }), bichoComPatas(gente('ovelha', 96, 190, 688, { z: 4400 }), 'ovelha')]; // ovelhas com passos de verdade
  turma[0].onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Eu cuido das ovelhas!', 'Que noite bonita!', 'Vamos ver o bebê!'])); };
  turma[1].onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Glória a Deus!', 'Que alegria!', 'Vamos depressa!'])); };
  turma[2].onTap = it => { SFX.bleat(1.1); hop(it); bubbleAt(it, 'Béééé!'); };
  let fase = 'intro', F = null;
  // ovelhinhas no caminho: passou perto, elas entram na fila (mimo, sem contagem: a missão é chegar)
  const soltas = [[860, 662], [1130, 688], [1390, 650]].map(([x, y], i) => { const o = bichoComPatas(gente('ovelha', 88 + i * 4, x, y, { z: 4400 }), 'ovelha', true); o.onTap = it => { SFX.bleat(1.1); hop(it); bubbleAt(it, 'Béééé!'); if (F && !F.fila.includes(it)) vaiPerto(it, 60, false); }; return o; });
  const anjo = gente('anjo', 290, 680, 500, { z: 4600 }); anjo.el.style.opacity = 0; anjo.el.style.pointerEvents = 'none';
  const luzCeu = div('', fxl); Object.assign(luzCeu.style, { position: 'absolute', left: '160px', top: '0', width: '900px', height: '700px', background: 'radial-gradient(closest-side, #fff6c8cc, #fff6c800)', opacity: 0, transition: 'opacity 1.2s', pointerEvents: 'none', zIndex: 4700 }); CLEANUP.push(() => luzCeu.remove());
  onSky = p => { if (fase !== 'ceu') return false; fase = 'anjo'; anjoVem(); };
  // tocar em QUALQUER lugar chama o anjo (antes, tocar no chão não fazia nada); e parada há 20 s, a turma anda um pouco sozinha: ninguém fica travado
  let ultimo = performance.now();
  const toquei = e => { ultimo = performance.now(); if (fase === 'ceu' && !e.target.closest('.item')) { fase = 'anjo'; anjoVem(); } };
  stage.addEventListener('pointerdown', toquei, true); CLEANUP.push(() => stage.removeEventListener('pointerdown', toquei, true));
  const janela = clarao(EF.x + 300, 375, 460, 400, '#ffdf8add, #ffdf8a00'); janela.style.transition = 'opacity .7s';
  const FIM = 1650, falta = () => F && soltas.find(o => !F.fila.includes(o) && o.x > davi.x - 60);
  const destino = () => { const o = falta(); return o ? o.x : EF.porta; };
  TICKERS.push(now => {
    if (fase !== 'seguir') return;
    const voz = VOICE.agora && !(AJUDA.vezes && VOICE.agora === AJUDA.frase); // a repetição da missão não zera a espera
    if (voz || davi.walk || davi.held) ultimo = Math.max(ultimo, now - (voz ? 0 : 8000));
    if (now - ultimo > 20000) { ultimo = now - 8000; davi.walkTo(Math.min(davi.x + 320, FIM), 645); }
    if (!davi.held && davi.x >= FIM - 90) chegou();
  });
  async function anjoVem() {
    arrowTo = null; SFX.play('anjo'); luzCeu.style.opacity = 1; noite.style.opacity = 0; anjo.el.style.pointerEvents = '';
    await aparece(anjo, 900); if (!alive(tk)) return;
    if (PASTORES_NOVOS) { troca(turma[0], 'pastor1olha', PASTOR1_H); troca(turma[1], 'pastor2olha', PASTOR2_H); }
    for (const t of turma) hop(t); fala(turma[0], 'Que luz é essa?');
    await narrate('Um anjo do Senhor apareceu, e a glória de Deus brilhou em volta deles. O anjo disse: Não tenham medo! Hoje nasceu o Salvador, o Cristo, o Senhor! Vocês vão achar o bebê enrolado em panos, deitado numa manjedoura.');
    if (!alive(tk)) return;
    // os anjos cantam
    const coro = [[250, 330], [930, 360], [1090, 290]].map(([x, y]) => { const a = gente('anjo', 180, x, noCeu(y, 180), { z: 4600 }); a.el.style.pointerEvents = 'none'; aparece(a, 700); return a; });
    SFX.play('coro'); notes(680, 300, 8);
    await narrate('E de repente apareceram muitos anjos, cantando: Glória a Deus nas alturas, e paz na terra!');
    if (!alive(tk)) return;
    for (const a of [anjo, ...coro]) some(a, 800); luzCeu.style.opacity = 0; noite.style.opacity = .15;
    await wait(900); if (!alive(tk)) return;
    if (PASTORES_NOVOS) { troca(turma[0], 'pastor1j', PASTOR1_H); troca(turma[1], 'pastor2', PASTOR2_H); }
    bubbleAt(turma[1], 'Vamos a Belém ver o bebê!', 2400); hop(turma[1]); await VOICE.lineWait('Vamos a Belém ver o bebê!'); if (!alive(tk)) return;
    // mostra PARA ONDE ir: a câmera vai até o estábulo, a janela brilha, e volta
    camMode = WW - W; await wait(1300); if (!alive(tk)) return;
    SFX.play('brilho'); for (const o of [1, .35, 1]) { janela.style.opacity = o; await wait(650); if (!alive(tk)) return; } janela.style.opacity = .55;
    usaFolha(turma[0], 'pastor1'); usaFolha(turma[1], 'pastor2'); davi = heroiItem(turma[0]); davi.preso = true; walkMin = () => 120; walkMax = () => FIM;
    davi.onTap = () => { SFX.play('pop'); davi.say('Vamos ver o bebê!'); if (fase === 'seguir') davi.walkTo(Math.min(davi.x + 300, FIM), davi.y); }; // tocou no pastor: ele também vai
    F = filaPovo(tk, [turma[1], turma[2], ...soltas], { onJoin: o => { SFX.bleat(1.15); apaga(o); } }); F.fila.push(turma[1], turma[2]); turma[1].drag = false;
    camFollow(); await wait(1500); if (!alive(tk)) return;
    // mostra COMO: ele dá os primeiros passos sozinho, e a turma vai atrás
    await davi.walkTo(davi.x + 150, 645); if (!alive(tk)) return;
    for (const o of soltas) if (!F.fila.includes(o)) brilha(o);
    davi.preso = false; fase = 'seguir'; ultimo = performance.now(); arrowTo = destino;
    await mission('Leve os pastores até o bebê Jesus! Toque no chão para eles andarem.', destino);
  }
  async function chegou() {
    fase = 'fim'; arrowTo = null; AJUDA.feita(); davi.preso = true; if (davi.x < FIM - 4) await Promise.race([davi.walkTo(FIM, 645), wait(2500)]); /* com limite: um dedo já pousado nele podia interromper a caminhada e a cena travava */ if (!alive(tk)) return;
    camMode = clamp(EF.porta - W * .52, 0, WW - W); janela.style.opacity = 1;
    SFX.play('win'); for (const t of [turma[0], ...F.fila]) hop(t);
    bubbleAt(turma[1], 'Vamos depressa!', 1800); await VOICE.lineWait('Vamos depressa!'); if (!alive(tk)) return;
    await narrate('Os pastores foram depressa e chegaram ao estábulo!');
    if (!alive(tk)) return;
    await mission('Vamos entrar no estábulo!');
    if (alive(tk)) showNext(() => goScene(7));
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Naquela mesma noite, perto de Belém, uns pastores estavam no campo, cuidando das suas ovelhas.');
  if (!alive(tk)) return; fase = 'ceu';
  await mission('Toque no céu!');
}

/* ---------- 5. OS MAGOS (seguem a estrela e dão presentes ao menino Jesus) ---------- */
async function sceneMagos(tk) {
  sfxJesus(); ground = { top: 590, bottom: 690 }; walkMax = () => 1660;
  // câmera parada mostrando de Maria até a porta do estábulo (a porta pintada no cenário, folha da esquerda x 1110..1230)
  const PORTA = { x: 1685, y: 568, w: 130, h: 330 }; // vão da porta do bg_estabulo novo (14/12/2026)
  let camFoco = null; // null = olhando a porta; número = centro da câmera (acompanha o mago indo para o feno)
  TICKERS.push(() => { camMode = clamp(camFoco != null ? camFoco - W / 2 : 1840 - W, 0, WW - W); });
  makeJose(1400, 650); davi.onTap = joseEmBelem;
  const MB = { x: 1060, y: 672 }; // Maria mais perto da porta: na tela estreita (4:3) dá para ver os dois
  const maria = solido(gente('mariacolo', MARIA_SENTADA_H, MB.x, MB.y + 6)); maria.onTap = it => { SFX.play('brilho'); hop(it); fala(it, sorteia(['Este é Jesus!', 'Ele é o filho de Deus!', 'Shhh, ele está dormindo!'])); };
  lampada(743, true, tk); lampada(1205, true, tk); // as lamparinas acesas lá no alto, como o José deixou
  const estrela = brilhoEstrela(gente('estrela', 74, 1198, 352, { z: 0 })); // no céu, vista pela janela (22/12/2026: brilhava DENTRO do estábulo, na parede)
  estrela.onTap = it => { SFX.play('brilho'); sparkle(it.x, it.y - 50, 6); };
  const MAGOS = [['mago1', 320, 'ouro', 'Viemos adorar o rei!'], ['mago2b', 315, 'incenso', 'Que menino lindo!'], ['mago3', 320, 'mirra', 'Seguimos a estrela!']];
  const LUG = [[1256, 660], [1330, 688], [1420, 655]]; // (22/12/2026: 26 px para a direita, a Maria ficou do tamanho das outras cenas) onde entrega (perto da Maria)
  const FENO = [[820, 664], [700, 690], [580, 692]]; // depois de entregar, vai para perto do feno (desenho do usuário): a porta fica livre
  // do lugar da entrega até o feno: um passo para o FUNDO, atravessa por TRÁS da lamparina (y 600) e da Maria, e desce até o lugar dele
  // (em linha reta passava na frente da lamparina e ela parecia voar). Velocidade constante pelo comprimento do caminho.
  const FUNDO = 585;
  async function rodeia(m, [fx, fy]) {
    const pts = [[m.x - 40, FUNDO], [fx + 70, FUNDO], [fx, fy]];
    for (const [x, y] of pts) { await trota(m, x, y, Math.max(250, Math.hypot(x - m.x, y - m.y) * 3.4), tk); if (!alive(tk)) return; }
  }
  const DEU = { ouro: 'Ouro para o rei!', incenso: 'Incenso para adorar a Deus!', mirra: 'Mirra, um perfume especial!' };
  let fase = 'intro', vez = 0;
  const magos = [];
  // a porta: contorno de toque por cima da porta pintada; aberta = luz da noite por trás
  const alvo = new Item(PORTA_ALVO, { x: PORTA.x, y: PORTA.y, w: PORTA.w, h: PORTA.h, drag: false, z: -300 }); alvo.el.style.opacity = 0;
  // PORTA DE VERDADE (11/12/2026): a folha recortada do próprio cenário (x 1108..1234, y 306..558) por cima do desenho; atrás, o vão com a noite.
  // Treme a cada "toc", gira na dobradiça (lado esquerdo) com rangido, o mago surge no escuro e entra, e ela fecha.
  // PORTA DE VERDADE (14/12/2026): bg_estabulo novo do Gemini com UMA porta na parede da direita; o Gemini também desenhou a mesma
  // cena com a porta ENTREABERTA e ABERTA (rua de Belém à noite e a estrela lá fora). Aqui só se troca o recorte da área da porta
  // (obj_porta_meia/aberta, x 1545..1815, y 165..625): fechada -> entreaberta -> aberta, o mago surge no vão e entra, e ela fecha.
  const VAO = { x: 1685, y: 560 };
  const pMeia = new Item(IMG + 'obj_porta_meia.webp', { x: 1680, y: 626, w: 271, h: 461, drag: false, z: -600 }), pAberta = new Item(IMG + 'obj_porta_aberta.webp', { x: 1680, y: 626, w: 271, h: 461, drag: false, z: -600 });
  for (const p of [pMeia, pAberta]) Object.assign(p.el.style, { pointerEvents: 'none', opacity: 0, transition: 'opacity .14s' });
  const tremePorta = async () => { };
  const abrePorta = async () => { SFX.play('range'); pMeia.el.style.opacity = 1; await wait(220); pAberta.el.style.opacity = 1; await wait(160); pMeia.el.style.opacity = 0; await wait(200); };
  const fechaPorta = async () => { pMeia.el.style.opacity = 1; await wait(60); pAberta.el.style.opacity = 0; await wait(240); pMeia.el.style.opacity = 0; await wait(160); SFX.play('fecha'); };
  alvo.onTap = () => abre();
  let luz = null;
  async function batem() {
    if (!alive(tk)) return;
    fase = 'porta'; SFX.play('bate'); tremePorta(); bubbleAt({ x: PORTA.x, y: PORTA.y - 40, h: PORTA.h - 60 }, 'Toc, toc, toc!');
    alvo.el.style.opacity = 1; brilha(alvo); arrowTo = () => fase === 'porta' ? PORTA.x : null;
    if (vez === 0) await mission('Alguém bateu na porta! Toque na porta para o José abrir.');
    else { davi.say('Bateram de novo! Vou abrir!', 1500); AJUDA.nova('Alguém bateu na porta! Toque na porta para o José abrir.', PORTA.x); }
  }
  async function abre() {
    if (fase !== 'porta') { SFX.play('pop'); return; }
    fase = 'abrindo'; arrowTo = null; apaga(alvo); alvo.el.style.opacity = 0;
    await davi.walkTo(PORTA.x - 150, 655); if (!alive(tk)) return; davi.flip = 1;
    await abrePorta(); if (!alive(tk)) return;
    const [img, h, pres, oi] = MAGOS[vez], i = vez;
    // o mago surge no vão escuro (um pouco menor: está lá fora, mais longe) e entra crescendo até o tamanho normal
    const m = gente(img, h * .8, VAO.x, VAO.y - 4, { z: -440 }); magos.push(m); usaFolha(m, img); andaVisual(m, 0, 0, false); viraDentro(m); m.el.style.filter = 'brightness(.55)';
    await aparece(m, 450); if (!alive(tk)) return; m.el.style.transition = 'filter .8s'; m.el.style.filter = '';
    fala(m, oi); davi.say(['Entrem, por favor!', 'Sejam bem-vindos!', 'Pode entrar!'][i], 1300);
    davi.walkTo(PORTA.x - 70, 690); // fica ao lado da porta, na frente, e deixa o mago passar
    const entra = trota(m, VAO.x - 20, 640, 1100, tk), t0 = performance.now();
    while (alive(tk) && performance.now() - t0 < 1100) { const k = (performance.now() - t0) / 1100; m.h = Math.round(h * (.8 + .2 * k)); m.w = Math.round(m.h * m.folha.fw / m.folha.fh); m.z = k < .4 ? -440 : 0; m.place(); await new Promise(requestAnimationFrame); }
    await entra; if (!alive(tk)) return; m.h = h; m.w = Math.round(h * m.folha.fw / m.folha.fh); m.z = 0; m.el.style.transition = ''; m.place();
    fechaPorta();
    await trota(m, LUG[i][0], LUG[i][1], 1200, tk); if (!alive(tk)) return; troca(m, img, h);
    m.onTap = it => { SFX.play('pop'); hop(it); fala(it, sorteia(['Viemos de longe!', 'Seguimos a estrela!', 'Viemos adorar o rei!'])); };
    // o presente aparece na frente do mago: arrastar até o menino Jesus
    const p = gente(pres, { ouro: 80, incenso: 104, mirra: 84 }[pres], m.x - 60, m.y + 8, { drag: true, z: 40 }); // presentes novos do Gemini 14/12/2026 (baú de ouro, incensário com fumaça, vaso de alabastro)
    brilha(p); hop(p);
    p.onTap = q => { SFX.play('pop'); hop(q); if (fase === 'dar') davi.say('Arraste o presente até o menino Jesus!', 1500); };
    p.onDrop = async q => {
      if (fase !== 'dar' || q.dado) return;
      if (Math.abs(q.x - MB.x) < 190 && Math.abs(q.y - (MB.y - 60)) < 200) {
        q.dado = true; q.drag = false; apaga(q); await q.flyTo(MB.x - 110 + i * 70, MB.y + 10, 350, 50); sparkle(q.x, q.y - 40, 6); SFX.play('brilho');
        vez++; count(`${vez}/3`); hop(maria); hop(m); fala(m, DEU[pres]);
        await wait(1500); if (!alive(tk)) return;
        camFoco = FENO[i][0] + 260; usaFolha(m, img); await rodeia(m, FENO[i]); if (!alive(tk)) return; troca(m, img, h);
        await wait(500); if (!alive(tk)) return; if (vez < 3) camFoco = null; else camFoco = 900;
        if (vez < 3) { await davi.walkTo(PORTA.x - 190, 655); if (alive(tk)) batem(); } else { walkMax = () => 1290; /* no fim ele não sai mais da tela */ await joseVai(1245, 640, 4500); if (alive(tk)) fim(); } // 22/12/2026 (B14): o José vem para perto da Maria; antes dizia "Glória a Deus!" fora da tela
      } else { q.y = clamp(q.y, 600, 690); q.place(); }
    };
    fase = 'dar';
    if (i === 0) await mission('Arraste o presente até o menino Jesus!'); else AJUDA.nova('Arraste o presente até o menino Jesus!');
  }
  async function fim() {
    fase = 'fim'; count(''); await wait(400); if (!alive(tk)) return;
    SFX.play('win'); SFX.play('coro'); sparkle(MB.x, MB.y - 200, 12); for (const m of magos) hop(m);
    davi.agradece(1600); davi.say('Glória a Deus!', 1600);
    await narrate('Os magos trouxeram presentes, mas o maior presente de todos é o próprio Jesus! Deus mandou o seu filho porque ama muito a gente.');
    if (!alive(tk)) return;
    await mission('Jesus é o maior presente de Deus para nós.');
    if (alive(tk)) showNext(() => theEnd());
  }
  await wait(400); if (!alive(tk)) return;
  await narrate('Lá do Oriente, uns homens sábios, os magos, viram uma estrela diferente no céu e foram atrás dela para achar o rei que tinha nascido.');
  if (!alive(tk)) return;
  await narrate('A estrela foi na frente deles e parou bem em cima de onde estava o menino Jesus, com Maria, sua mãe.');
  if (!alive(tk)) return; count('0/3'); batem();
}
