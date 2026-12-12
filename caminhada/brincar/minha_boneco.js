/* ==========================================================================
   BONECO MONTÁVEL do "Minha História" (12/12/2026) — peças desenhadas no Gemini, no traço do jogo.
   Corpo-base (cabeça careca sem rosto, braços, pernas), blusas, partes de baixo, sapatos, olhos,
   sobrancelhas, narizes, bocas e cabelos vieram de folhas do Gemini (brincar_imgtool/raw/mhp_*.png),
   recortadas por brincar_imgtool/pecas_mh.js em img/mhp/*.webp + img/mhp/mhp.json (posições e pivôs
   num quadro comum de 400x600 = adulto). Cores de pele, cabelo e roupa são trocadas aqui no jogo
   (recolorindo os pixels de pele/azul/castanho), sem precisar de imagem nova.
   Idades (bebê, criança, jovem, adulto, idoso), altura e corpo mudam as proporções do esqueleto.
   Anda: pernas dão o passo (giram no quadril e sobem), braços balançam no ombro, corpo sobe e desce;
   parado respira; sentado dobra as pernas; pego pelo dedo balança as pernas e levanta os braços.
   API: BONECO.pronto (Promise), .OPC, .padrao(papel), .aleatorio(papel), .monta(el, cfg) -> ctrl,
        .altura(cfg), .proporcao(cfg), .peca(tipo, nome, cfg) -> canvas (para miniaturas)
   ========================================================================== */
(() => {
  const DIR = 'img/mhp/';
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
    bebe: { idade: 'bebe', cabelo: 'careca', baixo: 'shorts', sapato: 'descalco', olhos: 'bolinha', boca: 'o', corBlusa: 3 },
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
    c.olhos = pick(menina ? ['grande', 'cilios', 'cilios', 'amendoado', 'feliz'] : ['grande', 'bolinha', 'amendoado', 'feliz']);
    c.sobr = pick(OPC.sobr.slice(0, 6)); c.nariz = pick(OPC.nariz); c.boca = pick(['sorriso', 'sorrisao', 'lingua', 'lado', 'sorriso']);
    if (c.idade !== 'bebe' && c.idade !== 'idoso') { c.cabelo = pick(menina ? ['longo', 'chanel', 'rabo', 'coque', 'trancas', 'black', 'cacheado', 'ondulado', 'franja'] : ['curto', 'espetado', 'cacheado', 'black', 'curto']); c.corCabelo = Math.floor(Math.random() * 6); }
    c.blusa = pick(menina ? ['camiseta', 'listrada', 'vestido', 'regata', 'moletom'] : ['camiseta', 'listrada', 'xadrez', 'moletom', 'regata']);
    c.corBlusa = Math.floor(Math.random() * 10); c.baixo = pick(menina ? ['calca', 'saia', 'shorts', 'legging'] : ['calca', 'bermuda', 'shorts', 'moletom']);
    c.corBaixo = Math.floor(Math.random() * ROUPA.length); if (c.idade !== 'bebe') c.sapato = pick(['tenis', 'tenis', 'social', 'sandalia', 'bota', 'sapatilha']); c.corSapato = Math.floor(Math.random() * ROUPA.length);
    return c;
  }

  // ---------- carregar peças ----------
  let M = null; const IMG = {};
  const imagem = n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = DIR + n + '.webp?v=1'; });
  const pronto = fetch(DIR + 'mhp.json?v=1').then(r => r.json()).then(async j => { M = j;
    const nomes = [...Object.keys(j.PECAS), ...Object.entries(j.ROSTO).flatMap(([t, o]) => Object.keys(o).map(n => t + '_' + n)), ...Object.keys(j.CABELOS).map(n => 'cab_' + n),
      ...Object.keys(j.SAPATOS).flatMap(n => ['sap_' + n + '_e', 'sap_' + n + '_d'])];
    const ims = await Promise.all(nomes.map(imagem)); nomes.forEach((n, i) => IMG[n] = ims[i]); return M; });

  // ---------- recolorir ----------
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  const lum = ([r, g, b]) => (.299 * r + .587 * g + .114 * b) / 255;
  const ehPele = (h, s, l) => h >= 8 && h <= 42 && s > .25 && l > .5 && l < .93;
  const ehAzul = (h, s, l) => h >= 192 && h <= 240 && s > .22 && l > .12;
  const ehClaro = (h, s, l) => (s < .16 && l > .72) || (l > .68 && s < .5 && h > 170 && h < 250);
  const ehCabelo = (h, s, l) => l > .16 && !(s < .12 && l < .3);
  const REF = { pele: lum([246, 201, 166]), azul: lum([60, 120, 200]), branco: .95, cabelo: lum([150, 98, 58]) };
  // regras: {pele, azul, branco, cabelo} -> cor alvo; listras: altura da faixa branca (camiseta listrada)
  function pinta(im, regras, listras) {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    if (!regras) return c;
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data, T = {}; for (const k in regras) if (regras[k]) T[k] = hex(regras[k]);
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i], g = d[i + 1], b = d[i + 2], [h, s, l] = hsl(r, g, b); let alvo = null, ref = 1; const L = lum([r, g, b]);
      if (T.cabelo) { if (ehCabelo(h, s, l)) { alvo = T.cabelo; ref = REF.cabelo; } }
      else if (T.azul && ehAzul(h, s, l)) { alvo = T.azul; ref = REF.azul; if (listras) { const yy = Math.floor(i / 4 / c.width); if (Math.floor(yy / listras) % 2) { alvo = [255, 255, 255]; ref = REF.azul * 1.05; } } }
      else if (T.branco && ehClaro(h, s, l)) { alvo = T.branco; ref = REF.branco; }
      else if (T.pele && ehPele(h, s, l)) { alvo = T.pele; ref = REF.pele; }
      if (!alvo) continue; const k = Math.min(1.25, L / ref);
      d[i] = Math.min(255, alvo[0] * k); d[i + 1] = Math.min(255, alvo[1] * k); d[i + 2] = Math.min(255, alvo[2] * k); }
    x.putImageData(id, 0, 0); return c;
  }
  function escurece(h) { const [r, g, b] = hex(h); const f = .62; return '#' + [r, g, b].map(v => Math.round(v * f).toString(16).padStart(2, '0')).join(''); }

  // ---------- esqueleto por idade ----------
  const IDADE = { bebe: { cab: .86, tr: .46, pe: .3, lx: .74, alt: 96 }, crianca: { cab: .9, tr: .64, pe: .52, lx: .8, alt: 172 }, jovem: { cab: .94, tr: .86, pe: .84, lx: .9, alt: 222 },
    adulto: { cab: 1, tr: 1, pe: 1, lx: 1, alt: 250 }, idoso: { cab: 1, tr: .96, pe: .9, lx: 1.02, alt: 238 } };
  const FALT = { baixo: .9, medio: 1, alto: 1.1 }, FCORPO = { magro: .88, medio: 1, fofinho: 1.16 };
  function esq(c) {
    const Q = M.QUADRO, I = IDADE[c.idade] || IDADE.crianca, bebe = c.idade === 'bebe', fa = bebe ? 1 : (FALT[c.altura] || 1), fc = FCORPO[c.corpo] || 1;
    const cab = I.cab, trS = I.tr * fa, peS = I.pe * fa, lx = I.lx * fc, folga = 40 * cab; // folga acima da cabeça (cabelo alto)
    const ombro = folga + (Q.ombro - Q.cabTopo) * cab, cintura = ombro + (Q.cintura - Q.ombro) * trS, quadril = ombro + (Q.quadril - Q.ombro) * trS, pe = quadril + (Q.H - Q.quadril) * peS;
    return { Q, cab, lx, trS, peS, ombro, cintura, quadril, H: pe + 4, folga, alt: I.alt * fa * (pe + 4) / (pe + 4) };
  }

  // ---------- montar ----------
  const CABTOP = { curto: -.1, franja: -.1, espetado: -.2, cacheado: -.14, black: -.3, longo: -.1, chanel: -.1, rabo: -.14, coque: -.42, trancas: -.1, ondulado: -.1, calvo: .14 };
  const ROSTO_Y = { sobr: .37, olhos: .52, nariz: .68, boca: .84 };
  function monta(el, c) {
    const E = esq(c), Q = E.Q, P = M.PECAS;
    const pele = PELE[c.pele] ?? PELE[1], corB = ROUPA[c.corBlusa] ?? ROUPA[0], corP = ROUPA[c.corBaixo] ?? ROUPA[6], corS = ROUPA[c.corSapato] ?? ROUPA[1], corC = CABELO[c.corCabelo] ?? CABELO[1];
    el.innerHTML = '';
    const raiz = document.createElement('div'); raiz.className = 'bn-raiz'; Object.assign(raiz.style, { position: 'absolute', left: 0, top: 0, width: Q.W + 'px', height: E.H + 'px', transformOrigin: '0 0' }); el.appendChild(raiz);
    const grupo = (cls, tf) => { const g = document.createElement('div'); g.className = cls; Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: Q.W + 'px', height: Q.H + 'px', transformOrigin: '0 0', transform: tf || '' }); raiz.appendChild(g); return g; };
    const camada = (pai, origem) => { const w = document.createElement('div'); Object.assign(w.style, { position: 'absolute', left: 0, top: 0, width: Q.W + 'px', height: Q.H + 'px', transformOrigin: origem || '0 0' }); pai.appendChild(w); return w; };
    const poe = (g, img, box, regras, listras) => { const im = IMG[img]; if (!im || !box) return null; const cv = pinta(im, regras, listras);
      Object.assign(cv.style, { position: 'absolute', left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px', pointerEvents: 'none' });
      if (box.px != null) cv.style.transformOrigin = `${box.px - box.x}px ${box.py - box.y}px`; g.appendChild(cv); return cv; };
    const tfTr = `translate(${Q.cx}px, ${E.ombro}px) scale(${E.lx}, ${E.trS}) translate(${-Q.cx}px, ${-Q.ombro}px)`;
    const tfPe = `translate(${Q.cx}px, ${E.quadril}px) scale(${E.lx}, ${E.peS}) translate(${-Q.cx}px, ${-Q.quadril}px)`;
    const tfCab = `translate(${Q.cx}px, ${E.ombro}px) scale(${E.cab}) translate(${-Q.cx}px, ${-Q.ombro}px)`;
    const gCabT = grupo('bn-cabt', tfCab), gPe = grupo('bn-pernas', tfPe), gCab = grupo('bn-cab', tfCab), gTr = grupo('bn-tronco', tfTr), gBr = grupo('bn-bracos', tfTr), gRosto = grupo('bn-rosto', tfCab), gCabF = grupo('bn-cabf', tfCab);
    // pernas (sapato preso em cada uma)
    const baixo = c.baixo === 'saia' ? 'shorts' : c.baixo, pernas = [];
    for (const k of ['e', 'd']) { const nm = `perna_${baixo}_${k}`, p = P[nm]; if (!p) continue;
      const w = camada(gPe, `${p.px}px ${p.py}px`); poe(w, nm, p, { azul: corP, pele });
      if (c.sapato && c.sapato !== 'descalco' && M.SAPATOS[c.sapato]) { const s = M.SAPATOS[c.sapato][k], fx = p.x + p.w / 2 + (k === 'e' ? 3 : -3);
        poe(w, `sap_${c.sapato}_${k}`, { x: fx - s.w / 2, y: p.y + p.h - s.h + 4, w: s.w, h: s.h }, { azul: corS, pele }); }
      pernas.push(w); }
    // cabeça por baixo do tronco (a gola cobre o pescoço)
    poe(gCab, 'cabeca', P.cabeca, { pele });
    // saia (fica na cintura, por baixo da blusa) + tronco
    if (c.baixo === 'saia' && P.saia) poe(gTr, 'saia', P.saia, { azul: corP });
    const tron = c.blusa === 'regata' ? 'tronco_regata' : c.blusa === 'listrada' ? 'tronco_camiseta' : 'tronco_' + c.blusa;
    poe(gTr, tron, P[tron], c.blusa === 'regata' ? { branco: corB, pele } : { azul: corB, pele }, c.blusa === 'listrada' ? 9 : 0);
    // braços
    const bk = c.blusa === 'regata' ? 'nu' : c.blusa === 'listrada' ? 'camiseta' : c.blusa, bracos = [];
    for (const k of ['e', 'd']) { const nm = `braco_${bk}_${k}`; const cv = poe(gBr, nm, P[nm], { azul: corB, pele }, c.blusa === 'listrada' ? 9 : 0); if (cv) bracos.push({ cv, k: k === 'e' ? -1 : 1 }); }
    // rosto
    const cabH = Q.queixo - Q.cabTopo;
    const parte = (tipo, nm, regras) => { const r = M.ROSTO[tipo] && M.ROSTO[tipo][nm]; if (!r) return null; return poe(gRosto, `${tipo}_${nm}`, { x: Q.cx - r.w / 2, y: Q.cabTopo + cabH * ROSTO_Y[tipo] - r.h / 2, w: r.w, h: r.h }, regras); };
    const olhos = parte('olhos', c.olhos, null);
    if (c.sobr !== 'nenhuma') parte('sobr', c.sobr, { cabelo: escurece(corC) });
    parte('nariz', c.nariz, { pele }); parte('boca', c.boca, null);
    // cabelo: abaixo do queixo vai para trás do corpo; o resto na frente da cabeça
    if (c.cabelo !== 'careca' && M.CABELOS[c.cabelo]) { const r = M.CABELOS[c.cabelo], box = { x: Q.cx - r.w / 2, y: Q.cabTopo + (CABTOP[c.cabelo] ?? -.1) * Q.cabL, w: r.w, h: r.h };
      const corte = Math.max(0, Math.min(r.h, Q.queixo + 4 - box.y));
      poe(gCabT, 'cab_' + c.cabelo, box, { cabelo: corC });
      const fr = poe(gCabF, 'cab_' + c.cabelo, box, { cabelo: corC }); if (fr) fr.style.clipPath = `inset(0 0 ${Math.max(0, r.h - corte)}px 0)`; }
    const st = { modo: 'parado', fase: Math.random() * 6, dir: 1, prox: performance.now() + 2000, pisca: 0 };
    const altPe = (Q.H - Q.quadril) * .09;
    function quadro(now, dt) {
      const m = st.modo; st.fase += dt * (m === 'anda' ? 9 : m === 'pega' ? 5 : 1.8); const f = st.fase;
      const desce = m === 'senta' ? (E.H - E.quadril) * .56 : 0;
      pernas.forEach((w, i) => { let tf = '';
        if (m === 'anda') { const ph = Math.sin(f + (i ? Math.PI : 0)); tf = `translateY(${-Math.max(0, ph) * altPe}px) rotate(${ph * 4}deg)`; }
        else if (m === 'pega') tf = `rotate(${Math.sin(f + i * 1.8) * 14}deg)`;
        else if (m === 'senta') tf = `translateY(${desce / E.peS}px) scaleY(.42)`;
        w.style.transform = tf; });
      bracos.forEach(({ cv, k }) => { let r = 0; if (m === 'anda') r = Math.sin(f) * 14 * k; else if (m === 'pega') r = k * (125 + Math.sin(f * 1.3) * 10); else if (m === 'senta') r = -k * 4; else r = Math.sin(f) * 1.2 * k; cv.style.transform = `rotate(${r}deg)`; });
      const bob = m === 'anda' ? -Math.abs(Math.sin(f)) * altPe * .5 : m === 'parado' ? Math.sin(f) * .8 : 0;
      for (const g of [gCabT, gCab, gTr, gBr, gRosto, gCabF]) g.style.translate = `0 ${bob + desce}px`;
      if (now > st.prox) { st.pisca = now; st.prox = now + 2300 + Math.random() * 3500; }
      if (olhos) { olhos.style.transform = st.pisca && now - st.pisca < 130 ? 'scaleY(.12)' : ''; }
      const s = (el.clientHeight || 100) / E.H; raiz.style.transform = `scale(${s})` + (st.dir < 0 ? ` translateX(${Q.W}px) scaleX(-1)` : '');
    }
    quadro(performance.now(), 0);
    return { st, quadro, modo: m => { st.modo = m; }, dir: d => { st.dir = d; }, proporcao: Q.W / E.H, altura: E.alt };
  }
  // miniatura de uma peça (botões do criador)
  function peca(tipo, nome, c) {
    const pele = PELE[c.pele] ?? PELE[1], corC = CABELO[c.corCabelo] ?? CABELO[1], I = n => IMG[n];
    if (tipo === 'cabelo') return I('cab_' + nome) && pinta(I('cab_' + nome), { cabelo: corC });
    if (tipo === 'sobr') return I('sobr_' + nome) && pinta(I('sobr_' + nome), { cabelo: escurece(corC) });
    if (tipo === 'nariz') return I('nariz_' + nome) && pinta(I('nariz_' + nome), { pele });
    if (tipo === 'olhos' || tipo === 'boca') return I(tipo + '_' + nome) && pinta(I(tipo + '_' + nome), null);
    if (tipo === 'blusa') { const n = nome === 'regata' ? 'tronco_regata' : nome === 'listrada' ? 'tronco_camiseta' : 'tronco_' + nome; return I(n) && pinta(I(n), nome === 'regata' ? { branco: ROUPA[c.corBlusa], pele } : { azul: ROUPA[c.corBlusa], pele }, nome === 'listrada' ? 9 : 0); }
    if (tipo === 'baixo') { const n = nome === 'saia' ? 'saia' : `perna_${nome}_e`; return I(n) && pinta(I(n), { azul: ROUPA[c.corBaixo], pele }); }
    if (tipo === 'sapato') return nome !== 'descalco' && I(`sap_${nome}_e`) && pinta(I(`sap_${nome}_e`), { azul: ROUPA[c.corSapato], pele });
    return null;
  }
  window.BONECO = { pronto, OPC, padrao, aleatorio, monta, peca, altura: c => M ? (IDADE[c.idade] || IDADE.crianca).alt * (c.idade === 'bebe' ? 1 : (FALT[c.altura] || 1)) : 200, proporcao: c => M ? M.QUADRO.W / esq(c).H : .5 };
})();
