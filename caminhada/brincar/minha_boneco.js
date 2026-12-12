/* ==========================================================================
   BONECO MONTÁVEL do "Minha História" — v3 (12/12/2026), no traço dos personagens das histórias.
   Todas as peças vieram do Gemini, desenhadas a partir da cabeça e do perfil do Davi:
   - img/mhq/  (brincar_imgtool/pecas_mh2.js) — cabeça redonda de frente, olhos e bocas no estilo do
     Davi, braços RELAXADOS de frente, pernas SENTADAS de frente, e o corpo inteiro DE PERFIL
     (cabeça, troncos, braços com manga, coxa/canela de cada roupa, sapatos, cabelos, olhos).
   - img/mhp/  (brincar_imgtool/pecas_mh.js) — troncos, pernas, cabelos, narizes, sobrancelhas e
     sapatos DE FRENTE.
   Parado / pego no colo / sentado = DE FRENTE. Andando = VIRA DE LADO (perfil) e anda dobrando
   quadril e joelho, braços balançando, corpo subindo e descendo — como o Davi e os outros.
   Pisca de frente e de lado. Cores de pele, cabelo e roupa trocadas aqui (recolor de pixels).
   API: BONECO.pronto, .OPC, .padrao(papel), .aleatorio(papel), .monta(el, cfg) -> ctrl,
        .altura(cfg), .proporcao(cfg), .peca(tipo, nome, cfg)
   ctrl: { quadro(now, dt), modo('parado'|'anda'|'senta'|'pega'), dir(±1), fracSenta, proporcao, altura }
   ========================================================================== */
(() => {
  const PELE = ['#ffe3cc', '#f6caa4', '#e3a87c', '#c68654', '#9a5f37', '#6b3f24'];
  const CABELO = ['#2b1d14', '#5a3820', '#8a5a2b', '#c58a45', '#e8c26a', '#c8582a', '#b9b4ad', '#f2f0ec', '#4a7bd6', '#ff8fb1'];
  const ROUPA = ['#3f7fe0', '#e8473f', '#ff8a3d', '#ffd35c', '#5cc96b', '#2fb4b0', '#2b4a8a', '#9a5fd6', '#ff8fb1', '#ffffff', '#9a9a9a', '#3a3a3a', '#a0703f', '#d9c39a'];
  const OPC = {
    idade: [['bebe', 'Bebê'], ['crianca', 'Criança'], ['jovem', 'Jovem'], ['adulto', 'Adulto'], ['idoso', 'Vovô/Vovó']],
    altura: [['baixo', 'Baixinho'], ['medio', 'Médio'], ['alto', 'Alto']],
    corpo: [['magro', 'Magrinho'], ['medio', 'Médio'], ['fofinho', 'Fofinho']],
    olhos: ['grande', 'bolinha', 'cilios', 'feliz', 'amendoado', 'sono'],
    sobr: ['fina', 'grossa', 'arqueada', 'reta', 'brava', 'levantada', 'nenhuma'],
    nariz: ['bolinha', 'ponta', 'largo', 'arrebitado', 'risco', 'batata'],
    boca: ['sorriso', 'sorrisao', 'o', 'lingua', 'seria', 'lado'],
    cabelo: ['curto', 'franja', 'espetado', 'cacheado', 'black', 'longo', 'chanel', 'rabo', 'coque', 'trancas', 'ondulado', 'calvo', 'careca'],
    blusa: [['camiseta', 'Camiseta'], ['listrada', 'Listrada'], ['xadrez', 'Xadrez'], ['moletom', 'Moletom'], ['regata', 'Regata'], ['vestido', 'Vestido']],
    baixo: [['calca', 'Calça'], ['bermuda', 'Bermuda'], ['shorts', 'Shorts'], ['saia', 'Saia'], ['legging', 'Legging'], ['moletom', 'Moletom']],
    sapato: [['tenis', 'Tênis'], ['social', 'Sapato'], ['sandalia', 'Sandália'], ['bota', 'Bota'], ['chinelo', 'Chinelo'], ['sapatilha', 'Sapatilha'], ['descalco', 'Descalço']],
    PELE, CABELO, ROUPA,
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const PAPEL = {
    eu: { idade: 'crianca' }, papai: { idade: 'adulto', cabelo: 'curto', sobr: 'grossa', corBlusa: 1 }, mamae: { idade: 'adulto', cabelo: 'longo', olhos: 'cilios', blusa: 'vestido', corBlusa: 8 },
    irmao: { idade: 'crianca', cabelo: 'espetado', corBlusa: 4 }, irma: { idade: 'crianca', cabelo: 'trancas', olhos: 'cilios', blusa: 'vestido', corBlusa: 7 },
    bebe: { idade: 'bebe', cabelo: 'careca', baixo: 'shorts', sapato: 'descalco', olhos: 'bolinha', boca: 'sorriso', corBlusa: 3 },
    vovo: { idade: 'idoso', cabelo: 'coque', corCabelo: 6, olhos: 'cilios', blusa: 'vestido', corBlusa: 5 }, vovô: { idade: 'idoso', cabelo: 'calvo', corCabelo: 7, blusa: 'xadrez', corBlusa: 12 },
    amigo: { idade: 'crianca', cabelo: 'curto' }, amiga: { idade: 'crianca', cabelo: 'rabo', olhos: 'cilios', baixo: 'saia', corBaixo: 8 },
  };
  function padrao(papel = 'eu') {
    return Object.assign({ idade: 'crianca', altura: 'medio', corpo: 'medio', pele: 1, olhos: 'grande', sobr: 'fina', nariz: 'bolinha', boca: 'sorriso',
      cabelo: 'curto', corCabelo: 1, blusa: 'camiseta', corBlusa: 0, baixo: 'calca', corBaixo: 6, sapato: 'tenis', corSapato: 1 }, PAPEL[papel] || {});
  }
  function aleatorio(papel = 'eu') {
    const c = padrao(papel), menina = /mamae|irma|vovo$|amiga/.test(papel);
    c.pele = Math.floor(Math.random() * PELE.length);
    c.olhos = pick(menina ? ['grande', 'cilios', 'cilios', 'amendoado'] : ['grande', 'grande', 'amendoado', 'bolinha']);
    c.sobr = pick(OPC.sobr.slice(0, 6)); c.nariz = pick(['bolinha', 'ponta', 'arrebitado', 'risco']); c.boca = pick(['sorriso', 'sorriso', 'sorrisao', 'lado']);
    if (c.idade !== 'bebe' && c.idade !== 'idoso') { c.cabelo = pick(menina ? ['longo', 'chanel', 'rabo', 'coque', 'trancas', 'black', 'cacheado', 'ondulado', 'franja'] : ['curto', 'espetado', 'cacheado', 'black', 'curto']); c.corCabelo = Math.floor(Math.random() * 6); }
    c.blusa = pick(menina ? ['camiseta', 'listrada', 'vestido', 'regata', 'moletom'] : ['camiseta', 'listrada', 'xadrez', 'moletom', 'regata']);
    c.corBlusa = Math.floor(Math.random() * 10); c.baixo = pick(menina ? ['calca', 'saia', 'shorts', 'legging'] : ['calca', 'bermuda', 'shorts', 'moletom']);
    c.corBaixo = Math.floor(Math.random() * ROUPA.length); if (c.idade !== 'bebe') c.sapato = pick(['tenis', 'tenis', 'social', 'sandalia', 'bota', 'sapatilha']); c.corSapato = Math.floor(Math.random() * ROUPA.length);
    return c;
  }

  // ---------- carregar ----------
  let M = null, N = null; const IMG = {};
  const imagem = (dir, n) => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = dir + n + '.webp?v=3'; });
  const pronto = Promise.all([fetch('img/mhp/mhp.json?v=1').then(r => r.json()), fetch('img/mhq/mhq.json?v=3').then(r => r.json())]).then(async ([a, b]) => { M = a; N = b;
    const velhos = [...Object.keys(a.PECAS), ...Object.entries(a.ROSTO).flatMap(([t, o]) => Object.keys(o).map(n => t + '_' + n)), ...Object.keys(a.CABELOS).map(n => 'cab_' + n), ...Object.keys(a.SAPATOS).flatMap(n => ['sap_' + n + '_e', 'sap_' + n + '_d'])];
    const novos = Object.keys(b.P).filter(k => k[0] !== '_');
    const ims = await Promise.all([...velhos.map(n => imagem('img/mhp/', n)), ...novos.map(n => imagem('img/mhq/', n))]);
    [...velhos, ...novos].forEach((n, i) => IMG[n] = ims[i]); return true; });

  // ---------- recolorir ----------
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  const lum = ([r, g, b]) => (.299 * r + .587 * g + .114 * b) / 255;
  const ehPele = (h, s, l) => h >= 5 && h <= 42 && s > .22 && l > .5 && l < .95;
  const ehAzul = (h, s, l) => h >= 192 && h <= 240 && s > .2 && l > .12;
  const ehClaro = (h, s, l) => (s < .16 && l > .72) || (l > .68 && s < .5 && h > 170 && h < 250);
  const ehCinza = (h, s, l) => s < .14 && l > .3 && l < .85;
  const ehCabelo = (h, s, l) => l > .16 && !(s < .12 && l < .3);
  const REF = { pele: lum([246, 201, 166]), azul: lum([60, 120, 200]), branco: .95, cabelo: lum([150, 98, 58]), cinza: lum([140, 140, 140]) };
  const cache = new Map();
  function pinta(nome, regras, listras) {
    const im = IMG[nome]; if (!im) return null;
    const chave = nome + JSON.stringify(regras) + (listras || 0);
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d');
    if (cache.has(chave)) { x.drawImage(cache.get(chave), 0, 0); return c; }
    x.drawImage(im, 0, 0);
    if (regras) {
      const id = x.getImageData(0, 0, c.width, c.height), d = id.data, T = {}; for (const k in regras) if (regras[k]) T[k] = hex(regras[k]);
      const faixa = listras ? Math.max(3, Math.round(c.height * listras)) : 0;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i], g = d[i + 1], b = d[i + 2], [h, s, l] = hsl(r, g, b); let alvo = null, ref = 1; const L = lum([r, g, b]);
        if (T.cabelo) { if (ehCabelo(h, s, l)) { alvo = T.cabelo; ref = REF.cabelo; } }
        else if (T.azul && ehAzul(h, s, l)) { alvo = T.azul; ref = REF.azul; if (faixa) { const yy = Math.floor(i / 4 / c.width); if (Math.floor(yy / faixa) % 2) { alvo = [255, 255, 255]; ref = REF.azul * 1.05; } } }
        else if (T.branco && ehClaro(h, s, l)) { alvo = T.branco; ref = REF.branco; }
        else if (T.cinza && ehCinza(h, s, l)) { alvo = T.cinza; ref = REF.cinza; }
        else if (T.pele && ehPele(h, s, l)) { alvo = T.pele; ref = REF.pele; }
        if (!alvo) continue; const k = Math.min(1.25, L / ref);
        d[i] = Math.min(255, alvo[0] * k); d[i + 1] = Math.min(255, alvo[1] * k); d[i + 2] = Math.min(255, alvo[2] * k); }
      x.putImageData(id, 0, 0);
    }
    const cp = document.createElement('canvas'); cp.width = c.width; cp.height = c.height; cp.getContext('2d').drawImage(c, 0, 0); cache.set(chave, cp);
    return c;
  }
  const escurece = (h, f = .62) => { const [r, g, b] = hex(h); return '#' + [r, g, b].map(v => Math.round(v * f).toString(16).padStart(2, '0')).join(''); };

  // ---------- proporções ----------
  // cab = tamanho da cabeça (1 = cabeça de criança como a do Davi), tr = tronco, pe = pernas, lx = largura
  const IDADE = { bebe: { cab: .82, tr: .55, pe: .42, lx: .8, alt: 100 }, crianca: { cab: 1, tr: .72, pe: .62, lx: .82, alt: 172 }, jovem: { cab: 1, tr: .9, pe: .9, lx: .9, alt: 214 },
    adulto: { cab: 1.02, tr: 1.05, pe: 1.12, lx: 1, alt: 244 }, idoso: { cab: 1.02, tr: 1, pe: 1.02, lx: 1.02, alt: 232 } };
  const FALT = { baixo: .9, medio: 1, alto: 1.1 }, FCORPO = { magro: .88, medio: 1, fofinho: 1.16 };
  // frente: escala da cabeça nova (f_cabeca) no quadro antigo de 400x600 (cabeça de criança = 1.18x a antiga)
  function esq(c) {
    const Q = M.QUADRO, I = IDADE[c.idade] || IDADE.crianca, bebe = c.idade === 'bebe', fa = bebe ? 1 : (FALT[c.altura] || 1), fc = FCORPO[c.corpo] || 1;
    const FC = N.P.f_cabeca, CW = FC.cranioD[0] - FC.cranioE[0];
    const kF = Q.cabL * 1.22 / CW * I.cab; // escala da cabeça de frente (px da peça -> quadro)
    const trS = I.tr * fa, peS = I.pe * fa, lx = I.lx * fc;
    const pesc = FC.pesc[1] - FC.topo[1];
    const folga = CW * kF * .34; // espaço do cabelo acima da cabeça
    const ombro = folga + pesc * kF - 18 * kF; // a base do pescoço entra embaixo da gola
    const cintura = ombro + (Q.cintura - Q.ombro) * trS, quadril = ombro + (Q.quadril - Q.ombro) * trS, pe = quadril + (Q.H - Q.quadril) * peS;
    return { Q, I, kF, CW, lx, trS, peS, ombro, cintura, quadril, H: pe + 4, folga, alt: I.alt * fa };
  }

  // ---------- montagem ----------
  const CABTOP = { curto: -.1, franja: -.1, espetado: -.2, cacheado: -.14, black: -.3, longo: -.1, chanel: -.1, rabo: -.14, coque: -.42, trancas: -.1, ondulado: -.1, calvo: .14 };
  const ROSTO_Y = { sobr: .42, olhos: .57, nariz: .7, boca: .83 }; // fração do topo do crânio ao queixo (cabeça nova de frente)
  function monta(el, c) {
    const E = esq(c), Q = E.Q, P = M.PECAS, NP = N.P;
    const pele = PELE[c.pele] ?? PELE[1], corB = ROUPA[c.corBlusa] ?? ROUPA[0], corP = ROUPA[c.corBaixo] ?? ROUPA[6], corS = ROUPA[c.corSapato] ?? ROUPA[1], corC = CABELO[c.corCabelo] ?? CABELO[1];
    const RB = c.blusa === 'regata' ? { branco: corB, pele } : { azul: corB, pele }, LIST = c.blusa === 'listrada' ? .045 : 0;
    el.innerHTML = '';
    const div = (pai, w, h, origem) => { const g = document.createElement('div'); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: (w || 1) + 'px', height: (h || 1) + 'px', transformOrigin: origem || '0 0' }); pai.appendChild(g); return g; };
    // desenha uma peça num grupo, em px do grupo: (x, y) canto, escala k
    const poe = (g, nome, x, y, k, regras, listras) => { const cv = pinta(nome, regras, listras); if (!cv) return null;
      Object.assign(cv.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: cv.width * k + 'px', height: cv.height * k + 'px', pointerEvents: 'none' }); g.appendChild(cv); return cv; };
    const raiz = div(el, Q.W, E.H); raiz.className = 'bn-raiz';

    // ======================= FRENTE =======================
    const F = div(raiz, Q.W, E.H);
    const tfTr = `translate(${Q.cx}px, ${E.ombro}px) scale(${E.lx}, ${E.trS}) translate(${-Q.cx}px, ${-Q.ombro}px)`;
    const tfPe = `translate(${Q.cx}px, ${E.quadril}px) scale(${E.lx}, ${E.peS}) translate(${-Q.cx}px, ${-Q.quadril}px)`;
    const grupo = (pai, tf) => { const g = div(pai, Q.W, Q.H); g.style.transform = tf || ''; return g; };
    const FC = NP.f_cabeca, kF = E.kF, CW = E.CW;
    // cabeça nova: pescoço (pesc) em (cx, ombro + 18 kF)
    const cabX = Q.cx - FC.pesc[0] * kF, cabY = E.ombro + 18 * kF - FC.pesc[1] * kF; // canto da peça
    const topoY = cabY + FC.topo[1] * kF, queixoY = cabY + (FC.topo[1] + (FC.pesc[1] - FC.topo[1]) * .79) * kF;
    const gCabT = grupo(F), gPe = grupo(F, tfPe), gCab = grupo(F), gTr = grupo(F, tfTr), gBr = grupo(F), gRosto = grupo(F), gCabF = grupo(F);
    // pernas em pé (com sapato)
    const baixo = c.baixo === 'saia' ? 'shorts' : c.baixo, pernasF = [];
    for (const k of ['e', 'd']) { const nm = `perna_${baixo}_${k}`, p = P[nm]; if (!p) continue;
      const w = div(gPe, Q.W, Q.H, `${p.px}px ${p.py}px`); poe(w, nm, p.x, p.y, p.w / IMG[nm].naturalWidth, { azul: corP, pele });
      if (c.sapato && c.sapato !== 'descalco' && M.SAPATOS[c.sapato]) { const s = M.SAPATOS[c.sapato][k], fx = p.x + p.w / 2 + (k === 'e' ? 3 : -3), im = IMG[`sap_${c.sapato}_${k}`];
        if (im) poe(w, `sap_${c.sapato}_${k}`, fx - s.w / 2, p.y + p.h - s.h + 4, s.w / im.naturalWidth, { azul: corS, pele }); }
      pernasF.push(w); }
    // pernas sentadas (peça própria do Gemini): cintura na cintura do tronco
    const gSent = div(F, Q.W, E.H); gSent.style.display = 'none';
    let fracSenta = .35, desceSenta = 0;
    { const nm = 'f_sentado_' + c.baixo, s = NP[nm]; if (s) {
      const larg = (P.perna_shorts_d ? (P.perna_shorts_d.x + P.perna_shorts_d.w - P.perna_shorts_e.x) : 180) * E.lx; const k = larg * 1.02 / s.w * Math.min(1, .6 + E.peS * .5);
      const yC = E.cintura - 8; poe(gSent, nm, Q.cx - s.cint[0] * k, yC - s.cint[1] * k, k, { azul: corP, pele });
      // sapatos nos pés sentados
      if (c.sapato && c.sapato !== 'descalco' && M.SAPATOS[c.sapato]) for (const [kk, fx] of [['e', .27], ['d', .73]]) { const sp = M.SAPATOS[c.sapato][kk], im = IMG[`sap_${c.sapato}_${kk}`]; if (!im) continue; const ks = k * s.w * .36 / sp.w;
        poe(gSent, `sap_${c.sapato}_${kk}`, Q.cx - s.cint[0] * k + s.w * k * fx - sp.w * ks / 2, yC - s.cint[1] * k + s.h * k - sp.h * ks + 2, ks * sp.w / im.naturalWidth, { azul: corS, pele }); }
      const fim = yC - s.cint[1] * k + s.h * k; desceSenta = E.H - 4 - fim; fracSenta = (fim - E.quadril) / E.H; } }
    // cabeça
    poe(gCab, 'f_cabeca', cabX, cabY, kF, { pele });
    // saia + tronco
    if (c.baixo === 'saia' && P.saia) poe(gTr, 'saia', P.saia.x, P.saia.y, P.saia.w / IMG.saia.naturalWidth, { azul: corP });
    const tron = c.blusa === 'regata' ? 'tronco_regata' : c.blusa === 'listrada' ? 'tronco_camiseta' : 'tronco_' + c.blusa;
    if (P[tron]) poe(gTr, tron, P[tron].x, P[tron].y, P[tron].w / IMG[tron].naturalWidth, RB, LIST);
    // braços relaxados (peças novas), ombro no ombro do tronco
    const bk = c.blusa === 'regata' ? 'nu' : c.blusa === 'listrada' || c.blusa === 'vestido' ? 'camiseta' : c.blusa, bracosF = [];
    const kB = (E.quadril - E.ombro + (E.H - E.quadril) * .32) / NP['f_braco_nu_e'].h; // braço chega no meio da coxa
    for (const k of ['e', 'd']) { const nm = `f_braco_${bk}_${k}`, b = NP[nm]; if (!b) continue;
      const lado = k === 'e' ? -1 : 1, ox = Q.cx + lado * ((Q.ombroD[0] - Q.ombroE[0]) / 2 * E.lx * .93), oy = E.ombro + (Q.ombroE[1] - Q.ombro) * E.trS - 4;
      const w = div(gBr, Q.W, Q.H, `${ox}px ${oy}px`); poe(w, nm, ox - b.ombro[0] * kB * E.lx, oy - b.ombro[1] * kB, kB, { azul: corB, pele }, LIST).style.width = b.w * kB * E.lx + 'px';
      bracosF.push({ w, k: lado }); }
    // rosto (nas proporções da cabeça nova)
    const face = (nome, cx, cy, larg, regras) => { const im = IMG[nome]; if (!im) return null; const k = larg / im.naturalWidth; return poe(gRosto, nome, cx - larg / 2, cy - im.naturalHeight * k / 2, k, regras); };
    const fy = f => topoY + (queixoY - topoY) * f, cwq = CW * kF;
    const LO = { grande: .66, bolinha: .5, cilios: .7, feliz: .6, amendoado: .66, sono: .66 };
    const olhosF = face('f_olhos_' + c.olhos, Q.cx, fy(ROSTO_Y.olhos), cwq * (LO[c.olhos] || .66), { pele });
    const fechF = face('f_olhos_fechado', Q.cx, fy(ROSTO_Y.olhos) + 2, cwq * .66, { pele }); if (fechF) fechF.style.visibility = 'hidden';
    if (c.sobr !== 'nenhuma' && M.ROSTO.sobr[c.sobr]) face('sobr_' + c.sobr, Q.cx, fy(ROSTO_Y.sobr), cwq * .62, { cabelo: escurece(corC) });
    if (M.ROSTO.nariz[c.nariz]) face('nariz_' + c.nariz, Q.cx, fy(ROSTO_Y.nariz), cwq * .16, { pele });
    face('f_boca_' + c.boca, Q.cx, fy(ROSTO_Y.boca), cwq * (c.boca === 'sorrisao' || c.boca === 'lingua' ? .3 : .26), null);
    // cabelo de frente (peças antigas, escaladas para a cabeça nova); abaixo do queixo vai para trás
    if (c.cabelo !== 'careca' && M.CABELOS[c.cabelo]) { const r = M.CABELOS[c.cabelo], kh = cwq * 1.1 / (Q.cabL * 1.1) * 1.02, im = IMG['cab_' + c.cabelo];
      const w = r.w * kh, h = r.h * kh, x = Q.cx - w / 2, y = topoY + (CABTOP[c.cabelo] ?? -.1) * cwq; const kk = w / im.naturalWidth;
      poe(gCabT, 'cab_' + c.cabelo, x, y, kk, { cabelo: corC });
      const fr = poe(gCabF, 'cab_' + c.cabelo, x, y, kk, { cabelo: corC }); if (fr) fr.style.clipPath = `inset(0 0 ${Math.max(0, h - (queixoY - 6 - y))}px 0)`; }

    // ======================= PERFIL (virado para a direita) =======================
    const PF = div(raiz, Q.W, E.H); PF.style.display = 'none';
    const R = NP.p_tronco_regata, H0 = { x: R.base[0] - R.pesc[0], y: R.base[1] - R.pesc[1] - 22 }, SH0 = { x: R.w * .3 - R.pesc[0], y: R.h * .26 - R.pesc[1] };
    const thighN = NP['p_coxa_' + (c.baixo === 'saia' ? 'shorts' : c.baixo)] || NP.p_coxa_shorts;
    const shinNm = { calca: 'p_canela_calca', legging: 'p_canela_legging', moletom: 'p_canela_moletom' }[c.baixo] || 'p_canela_nua', shinN = NP[shinNm];
    const kShin = NP.p_canela_nua.h / shinN.h * (shinNm === 'p_canela_nua' ? 1 : .98);
    const legLen = (thighN.joelho[1] - thighN.quadril[1]) + (shinN.h - shinN.joelho[1]) * kShin;
    // escala do perfil: do pescoço ao pé igual ao de frente
    const neckF = E.ombro, kP = (E.H - 4 - neckF) / (H0.y * E.trS + legLen * E.peS);
    const PC = NP.p_cabeca, kHP = kF * (FC.pesc[1] - FC.topo[1]) / (PC.pesc[1] - PC.topo[1]) / kP * .93; // cabeça de perfil do mesmo tamanho da de frente
    // sistema do perfil: origem no pescoço; tudo dentro de "corpoP" escalado por kP
    const corpoP = div(PF, 1, 1); corpoP.style.transform = `translate(${Q.cx}px, ${neckF}px) scale(${kP})`;
    const cor = div(corpoP, 1, 1); // sobe e desce ao andar
    const membro = (pai, x, y) => { const g = div(pai, 1, 1); g.style.left = x + 'px'; g.style.top = y + 'px'; return g; };
    const sombra = cv => { if (cv) cv.style.filter = 'brightness(.8)'; return cv; };
    const hip = { x: H0.x * E.lx, y: H0.y * E.trS }, sh = { x: SH0.x * E.lx, y: SH0.y * E.trS };
    const perna = (longe) => {
      const coxa = membro(cor, hip.x, hip.y), kx = E.lx, ky = E.peS;
      const sc = div(coxa, 1, 1); sc.style.transform = `scale(${kx}, ${ky})`;
      // canela por baixo da coxa (a borda de baixo da coxa é cortada para não marcar o joelho)
      const joelho = membro(sc, thighN.joelho[0] - thighN.quadril[0], thighN.joelho[1] - thighN.quadril[1] - 8);
      const sn = poe(joelho, shinNm, -shinN.joelho[0] * kShin, -shinN.joelho[1] * kShin - 6, kShin, { azul: corP, pele });
      const t = poe(sc, Object.keys(NP).find(k => NP[k] === thighN), -thighN.quadril[0], -thighN.quadril[1], 1, { azul: corP, cinza: corP, pele });
      if (t) t.style.clipPath = 'inset(0 0 7px 0)';
      let sap = null;
      if (c.sapato && c.sapato !== 'descalco' && NP['p_sap_' + c.sapato]) { const s = NP['p_sap_' + c.sapato], ks = NP.p_canela_nua.w * 1.06 / s.w, base = (shinN.h - shinN.joelho[1]) * kShin;
        sap = poe(joelho, 'p_sap_' + c.sapato, -shinN.joelho[0] * kShin - 4, base - s.h * ks - 3, ks, { azul: corS, pele }); }
      if (longe) [t, sn, sap].forEach(sombra);
      return { coxa, joelho };
    };
    const braco = (longe) => { const nm = 'p_braco_' + bk, b = NP[nm], kb = NP.p_braco_nu.h / b.h * ((E.trS + E.peS) / 2 / .67) * .9;
      const g = membro(cor, sh.x, sh.y); const cv = poe(g, nm, -b.ombro[0] * kb * E.lx, -b.ombro[1] * kb, kb, { azul: corB, pele }, LIST); if (cv) cv.style.width = b.w * kb * E.lx + 'px';
      if (longe) sombra(cv); return g; };
    // ordem: braço de lá, perna de lá, cabelo de trás, cabeça, perna de cá, tronco(+saia), braço de cá, rosto, cabelo da frente
    const brL = braco(true), peL = perna(true);
    const gCabP = membro(cor, 0, 22 * E.trS); gCabP.style.transform = `scale(${kHP})`;
    const gCabPT = div(gCabP, 1, 1), gCabeP = div(gCabP, 1, 1);
    poe(gCabeP, 'p_cabeca', -PC.pesc[0], -PC.pesc[1], 1, { pele });
    const peC = perna(false);
    const gTrP = membro(cor, 0, 0); gTrP.style.transform = `scale(${E.lx}, ${E.trS})`;
    const TP = NP['p_tronco_' + (c.blusa === 'listrada' ? 'camiseta' : c.blusa)] || R; const tpn = Object.keys(NP).find(k => NP[k] === TP);
    if (c.baixo === 'saia') { const sa = NP.p_saia, ksa = .82; poe(gTrP, 'p_saia', H0.x - sa.cint[0] * ksa, H0.y + 6 - sa.cint[1] * ksa, ksa, { azul: corP }); }
    poe(gTrP, tpn, -TP.pesc[0], -TP.pesc[1], 1, RB, LIST);
    const brC = braco(false);
    // rosto de perfil (por cima da cabeça)
    const gRP = div(gCabP, 1, 1), oP = (nm, cx, cy, larg, regras) => { const im = IMG[nm]; if (!im) return null; const k = larg / im.naturalWidth; return poe(gRP, nm, cx - larg / 2, cy - im.naturalHeight * k / 2, k, regras); };
    const nx = PC.nariz[0] - PC.pesc[0], ny = PC.nariz[1] - PC.pesc[1], hw = PC.w;
    const LOP = { grande: .24, bolinha: .12, cilios: .3, feliz: .2, amendoado: .25, sono: .24 };
    const olhoP = oP('p_olho_' + c.olhos, nx - hw * .26, ny - hw * .19, hw * (LOP[c.olhos] || .24), { pele });
    const fechP = oP('p_olho_fechado', nx - hw * .26, ny - hw * .16, hw * .22, { pele }); if (fechP) fechP.style.visibility = 'hidden';
    if (c.sobr !== 'nenhuma') oP(c.sobr === 'grossa' || c.sobr === 'brava' ? 'p_sobr_grossa' : 'p_sobr_fina', nx - hw * .27, ny - hw * .38, hw * .26, { cabelo: escurece(corC) });
    // boca de perfil desenhada (tracinho como a do Davi de perfil)
    { const bc = document.createElement('canvas'); bc.width = 60; bc.height = 40; const x = bc.getContext('2d'); x.strokeStyle = '#4a2512'; x.lineWidth = 4.5; x.lineCap = 'round'; x.fillStyle = '#7a2a1c';
      if (c.boca === 'o') { x.beginPath(); x.ellipse(40, 20, 7, 9, 0, 0, 7); x.fill(); x.stroke(); }
      else if (c.boca === 'sorrisao' || c.boca === 'lingua') { x.beginPath(); x.moveTo(18, 12); x.quadraticCurveTo(34, 34, 52, 14); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(36, 13, 12, 5); }
      else if (c.boca === 'seria') { x.beginPath(); x.moveTo(26, 20); x.lineTo(50, 20); x.stroke(); }
      else { x.beginPath(); x.moveTo(22, 14); x.quadraticCurveTo(36, 30, 52, 16); x.stroke(); }
      Object.assign(bc.style, { position: 'absolute', left: (nx - hw * .2 - 30) + 'px', top: (ny + hw * .16 - 20) + 'px', width: '60px', height: '40px' }); gRP.appendChild(bc); }
    // cabelo de perfil: alinhado pelo nariz do contorno; escala pelo crânio do "calvo"
    const gCabPF = div(gCabP, 1, 1);
    if (c.cabelo !== 'careca' && NP['p_cab_' + c.cabelo]) { const h = NP['p_cab_' + c.cabelo], cr = N.P._cranioPerfil;
      const kc = (PC.nariz[1] - PC.topo[1]) / (cr.nariz[1] - cr.topo); const x = nx - h.nariz[0] * kc, y = ny - h.nariz[1] * kc;
      poe(gCabPT, 'p_cab_' + c.cabelo, x, y, kc, { cabelo: corC });
      const fr = poe(gCabPF, 'p_cab_' + c.cabelo, x, y, kc, { cabelo: corC });
      // na frente fica só o que está acima da orelha/rosto (o resto vai atrás da cabeça e do corpo)
      if (fr) fr.style.clipPath = `inset(0 0 ${Math.max(0, h.h * kc - (ny - hw * .02 - y))}px 0)`; }
    gCabP.appendChild(gRP); gCabP.appendChild(gCabPF);
    // a cabeça de perfil fica por cima do tronco (pescoço por baixo da gola não aparece)
    cor.appendChild(gCabP); cor.appendChild(brC);

    // ======================= ANIMAÇÃO =======================
    const st = { modo: 'parado', fase: Math.random() * 6, dir: 1, prox: performance.now() + 1500 + Math.random() * 2000, pisca: 0 };
    let vista = '';
    function quadro(now, dt) {
      const m = st.modo; st.fase += dt * (m === 'anda' ? 7.5 : m === 'pega' ? 5 : 1.6); const f = st.fase;
      const v = m === 'anda' ? 'perfil' : 'frente';
      if (v !== vista) { vista = v; F.style.display = v === 'frente' ? '' : 'none'; PF.style.display = v === 'perfil' ? '' : 'none'; }
      // piscar (de frente e de lado)
      if (now > st.prox) { st.pisca = now; st.prox = now + 2200 + Math.random() * 3200; }
      const fechado = st.pisca && now - st.pisca < 140;
      if (olhosF) olhosF.style.visibility = fechado ? 'hidden' : ''; if (fechF) fechF.style.visibility = fechado ? '' : 'hidden';
      if (olhoP) olhoP.style.visibility = fechado ? 'hidden' : ''; if (fechP) fechP.style.visibility = fechado ? '' : 'hidden';
      if (v === 'perfil') {
        // ciclo de passada: quadril vai e volta, joelho dobra quando a perna passa à frente
        const passo = (lg, ph) => { const s = Math.sin(ph), cph = Math.cos(ph); lg.coxa.style.transform = `rotate(${-s * 24}deg)`; lg.joelho.style.transform = `rotate(${Math.max(0, cph) * 38 + 4}deg)`; };
        passo(peC, f); passo(peL, f + Math.PI);
        brC.style.transform = `rotate(${Math.sin(f) * 26}deg)`; brL.style.transform = `rotate(${-Math.sin(f) * 26}deg)`;
        cor.style.transform = `translateY(${-Math.abs(Math.cos(f)) * 7}px)`;
        gCabP.style.rotate = `${Math.sin(f * 2) * 1.2}deg`;
      } else {
        const sent = m === 'senta';
        gSent.style.display = sent ? '' : 'none'; gPe.style.display = sent ? 'none' : '';
        pernasF.forEach((w, i) => { w.style.transform = m === 'pega' ? `rotate(${Math.sin(f + i * 1.8) * 12}deg)` : ''; });
        bracosF.forEach(({ w, k }) => { let r = 0; if (m === 'pega') r = k * (28 + Math.sin(f * 1.3) * 8); else if (sent) r = k * -3; else r = Math.sin(f) * .8 * k; w.style.transform = `rotate(${r}deg)`; });
        const bob = m === 'parado' ? Math.sin(f) * .7 : 0, d = sent ? desceSenta : 0;
        for (const g of [gCabT, gCab, gTr, gBr, gRosto, gCabF]) g.style.translate = `0 ${bob + d}px`;
        gSent.style.translate = `0 ${d}px`;
      }
      const s = (el.clientHeight || 100) / E.H; raiz.style.transform = `scale(${s})` + (st.dir < 0 ? ` translateX(${Q.W}px) scaleX(-1)` : '');
    }
    quadro(performance.now(), 0);
    return { st, quadro, modo: m => { st.modo = m; }, dir: d => { st.dir = d; }, fracSenta, proporcao: Q.W / E.H, altura: E.alt };
  }

  // miniatura de uma peça (botões do criador)
  function peca(tipo, nome, c) {
    const pele = PELE[c.pele] ?? PELE[1], corC = CABELO[c.corCabelo] ?? CABELO[1];
    if (tipo === 'cabelo') return pinta('cab_' + nome, { cabelo: corC });
    if (tipo === 'sobr') return pinta('sobr_' + nome, { cabelo: escurece(corC) });
    if (tipo === 'nariz') return pinta('nariz_' + nome, { pele });
    if (tipo === 'olhos') return pinta('f_olhos_' + nome, { pele });
    if (tipo === 'boca') return pinta('f_boca_' + nome, null);
    if (tipo === 'blusa') { const n = nome === 'regata' ? 'tronco_regata' : nome === 'listrada' ? 'tronco_camiseta' : 'tronco_' + nome; return pinta(n, nome === 'regata' ? { branco: ROUPA[c.corBlusa], pele } : { azul: ROUPA[c.corBlusa], pele }, nome === 'listrada' ? .045 : 0); }
    if (tipo === 'baixo') return pinta(nome === 'saia' ? 'saia' : `perna_${nome}_e`, { azul: ROUPA[c.corBaixo], pele });
    if (tipo === 'sapato') return nome !== 'descalco' ? pinta(`p_sap_${nome}`, { azul: ROUPA[c.corSapato], pele }) : null;
    return null;
  }
  window.BONECO = { pronto, OPC, padrao, aleatorio, monta, peca, altura: c => (IDADE[c.idade] || IDADE.crianca).alt * (c.idade === 'bebe' ? 1 : (FALT[c.altura] || 1)), proporcao: c => M ? M.QUADRO.W / esq(c).H : .5 };
})();
