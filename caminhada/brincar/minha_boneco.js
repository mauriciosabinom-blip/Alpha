/* ==========================================================================
   BONECO MONTÁVEL do "Minha História" — v4 (12/12/2026 tarde), no FORMATO CHIBI dos personagens
   das histórias (Davi, Daniel, Moisés): cabeça grande (~1/2,7 da altura), corpo curto e fofinho,
   contorno marrom grosso. TODAS as peças vieram do Gemini desenhadas sobre um molde de criança
   chibi (brincar_imgtool/pecas_mhr.js -> img/mhr/):
   - formato do rosto (6) de frente e de perfil; olhos (6, abertos e fechados p/ piscar); bocas (7);
     narizes (6); sobrancelhas (6); cabelos (18, frente + parte de trás); barbas (6);
   - blusas (8) com os braços relaxados; partes de baixo (6) com pernas e pés, em pé e SENTADO;
   - perfil para andar: troncos (8), braços (4 mangas), pernas (5), saias (2), sapatos, cabelos.
   Parado / pego / sentado = DE FRENTE. Andando = VIRA DE LADO e anda (pernas e braços balançando).
   Pisca. Cores de pele, cabelo, roupa e sapato trocadas aqui (recolor de pixels).
   API (igual à v3): BONECO.pronto, .OPC, .padrao(papel), .aleatorio(papel), .monta(el, cfg) -> ctrl,
        .altura(cfg), .proporcao(cfg), .peca(tipo, nome, cfg), .normaliza(cfg)
   ========================================================================== */
(() => {
  const V = '?v=' + (/[?&]nocache/.test(location.search) ? Date.now() : 17);
  const PELE = ['#ffe3cc', '#f6caa4', '#e3a87c', '#c68654', '#9a5f37', '#6b3f24'];
  const CABELO = ['#2b1d14', '#5a3820', '#8a5a2b', '#c58a45', '#e8c26a', '#c8582a', '#b9b4ad', '#f2f0ec', '#4a7bd6', '#ff8fb1'];
  const ROUPA = ['#3f7fe0', '#e8473f', '#ff8a3d', '#ffd35c', '#5cc96b', '#2fb4b0', '#2b4a8a', '#9a5fd6', '#ff8fb1', '#ffffff', '#9a9a9a', '#3a3a3a', '#a0703f', '#d9c39a'];
  const OLHO = [null, '#a8682a', '#3f86d0', '#58b9e6', '#3f9f58', '#8c9a34', '#8b97a3', '#8a5fcf']; // 0 = castanho do próprio desenho
  const OPC = {
    idade: [['bebe', 'Bebê'], ['crianca', 'Criança'], ['jovem', 'Jovem'], ['adulto', 'Adulto'], ['idoso', 'Vovô/Vovó']],
    altura: [['baixo', 'Baixinho'], ['medio', 'Médio'], ['alto', 'Alto']],
    corpo: [['magro', 'Magrinho'], ['medio', 'Médio'], ['fofinho', 'Fofinho']],
    rosto: [['davi', 'Menino'], ['sorriso', 'Sorridente'], ['jovem', 'Rapaz'], ['menina', 'Menina'], ['sardas', 'Sardinhas'], ['bebe', 'Bebê'], ['pai', 'Papai'], ['alegre', 'Alegre'], ['mae', 'Mamãe'], ['moca', 'Moça'], ['vovo', 'Vovô'], ['vova', 'Vovó']],
    olhos: [['grande', 'Grandes'], ['amendoa', 'Amêndoa'], ['cilios', 'Cílios'], ['feliz', 'Felizes'], ['calmo', 'Calmos'], ['idoso', 'Vovô']],
    sobr: [['grossa', 'Grossa'], ['fina', 'Fina'], ['arco', 'Arco'], ['reta', 'Reta'], ['cheia', 'Cheia'], ['curta', 'Curta'], ['nenhuma', 'Sem']],
    nariz: [['linha', 'Risquinho'], ['botao', 'Botão'], ['bolinha', 'Bolinha'], ['fino', 'Fino'], ['largo', 'Largo'], ['vovo', 'Grande']],
    boca: [['sorriso', 'Sorriso'], ['suave', 'Suave'], ['dentes', 'Dentes'], ['risada', 'Risada'], ['lado', 'De lado'], ['o', 'Surpresa'], ['seria', 'Séria']],
    cabelo: [['baguncado', 'Bagunçado'], ['lado', 'De lado'], ['espetado', 'Espetado'], ['cacho', 'Cachinhos'], ['black', 'Black'], ['raspado', 'Raspado'], ['papai', 'Social'],
      ['liso', 'Liso'], ['rabo', 'Rabo'], ['chiquinha', 'Chiquinhas'], ['chanel', 'Chanel'], ['ondulado', 'Ondulado'], ['coque', 'Coque'], ['cacheado', 'Cacheado'], ['trancas', 'Tranças'], ['puffs', 'Puffs'],
      ['vovoca', 'Vovó'], ['vovo', 'Vovô'], ['careca', 'Careca']],
    barba: [['nenhuma', 'Sem'], ['bigode', 'Bigode'], ['cavanhaque', 'Cavanhaque'], ['redonda', 'Redonda'], ['cheia', 'Cheia'], ['moises', 'Longa']],
    blusa: [['camiseta', 'Camiseta'], ['regata', 'Regata'], ['manga', 'Manga longa'], ['camisa', 'Camisa'], ['moletom', 'Moletom'], ['colete', 'Colete'], ['vestido', 'Vestido'], ['tunica', 'Túnica']],
    inteira: [['vestido', 'Vestido'], ['tunica', 'Túnica']], // ocupa o lugar da blusa E o da calça
    baixo: [['shorts', 'Shorts'], ['bermuda', 'Bermuda'], ['calca', 'Calça'], ['legging', 'Legging'], ['saia', 'Saia'], ['saialonga', 'Saia longa'], ['nenhum', 'Sem']],
    sapato: [['tenis', 'Tênis'], ['sandalia', 'Sandália'], ['bota', 'Bota'], ['sapatilha', 'Sapatilha'], ['chinelo', 'Chinelo'], ['social', 'Sapato'], ['descalco', 'Descalço']],
    PELE, CABELO, ROUPA, OLHO,
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const PAPEL = {
    eu: { idade: 'crianca' }, papai: { idade: 'adulto', cabelo: 'papai', sobr: 'grossa', barba: 'nenhuma', rosto: 'pai', blusa: 'camisa', corBlusa: 0, baixo: 'calca', corBaixo: 6 },
    mamae: { idade: 'adulto', cabelo: 'ondulado', olhos: 'cilios', sobr: 'arco', rosto: 'mae', blusa: 'vestido', corBlusa: 8, baixo: 'nenhum' },
    irmao: { idade: 'crianca', cabelo: 'espetado', corBlusa: 4 }, irma: { idade: 'crianca', rosto: 'menina', cabelo: 'chiquinha', olhos: 'cilios', blusa: 'vestido', corBlusa: 7, baixo: 'nenhum' },
    bebe: { idade: 'bebe', cabelo: 'careca', rosto: 'bebe', blusa: 'camiseta', baixo: 'shorts', sapato: 'descalco', olhos: 'grande', boca: 'sorriso', corBlusa: 3, corBaixo: 9 },
    vovo: { idade: 'idoso', rosto: 'vova', cabelo: 'vovoca', corCabelo: 6, olhos: 'idoso', sobr: 'fina', nariz: 'botao', blusa: 'vestido', corBlusa: 5, baixo: 'nenhum', sapato: 'sapatilha' },
    vovô: { idade: 'idoso', rosto: 'vovo', cabelo: 'vovo', corCabelo: 7, olhos: 'idoso', sobr: 'cheia', nariz: 'vovo', barba: 'moises', blusa: 'camisa', corBlusa: 12, baixo: 'calca', corBaixo: 13, sapato: 'social' },
    amigo: { idade: 'crianca', rosto: 'sorriso', cabelo: 'lado' }, amiga: { idade: 'crianca', rosto: 'sardas', cabelo: 'rabo', olhos: 'cilios', baixo: 'saia', corBaixo: 8 },
  };
  function padrao(papel = 'eu') {
    return Object.assign({ idade: 'crianca', altura: 'medio', corpo: 'medio', rosto: 'davi', pele: 1, olhos: 'grande', sobr: 'grossa', nariz: 'linha', boca: 'sorriso', barba: 'nenhuma',
      cabelo: 'baguncado', corCabelo: 1, blusa: 'camiseta', corBlusa: 0, baixo: 'shorts', corBaixo: 6, sapato: 'tenis', corSapato: 1 }, PAPEL[papel] || {});
  }
  function aleatorio(papel = 'eu') {
    const c = padrao(papel), menina = /mamae|irma|vovo$|amiga/.test(papel);
    c.pele = Math.floor(Math.random() * PELE.length);
    if (c.idade !== 'idoso') c.olhos = pick(menina ? ['grande', 'cilios', 'cilios', 'amendoa', 'feliz'] : ['grande', 'grande', 'amendoa', 'feliz', 'calmo']);
    c.sobr = pick(menina ? ['fina', 'arco', 'curta'] : ['grossa', 'reta', 'cheia', 'grossa']); c.nariz = pick(['linha', 'linha', 'botao', 'bolinha']); c.boca = pick(['sorriso', 'sorriso', 'suave', 'dentes', 'lado']);
    c.rosto = ROSTO_IDADE(c.idade, menina);
    if (c.idade !== 'bebe' && c.idade !== 'idoso') { c.cabelo = pick(menina ? ['liso', 'rabo', 'chiquinha', 'chanel', 'ondulado', 'coque', 'cacheado', 'trancas', 'puffs'] : ['baguncado', 'lado', 'espetado', 'cacho', 'black', 'raspado']); c.corCabelo = Math.floor(Math.random() * 6); }
    c.corOlho = pick([0, 0, 0, 1, 1, 2, 3, 4, 5, 6]); if (c.idade !== 'bebe' && c.idade !== 'idoso') c.corSobr = c.corCabelo;
    if (papel === 'papai') c.barba = pick(['nenhuma', 'nenhuma', 'cheia', 'cavanhaque', 'bigode', 'redonda']);
    c.blusa = pick(menina ? ['camiseta', 'vestido', 'regata', 'moletom', 'manga', 'colete'] : ['camiseta', 'camisa', 'moletom', 'regata', 'manga', 'colete']);
    c.corBlusa = Math.floor(Math.random() * 10); c.baixo = pick(menina ? ['calca', 'saia', 'shorts', 'legging', 'saialonga'] : ['calca', 'bermuda', 'shorts']); if (INTEIRA(c.blusa)) c.baixo = 'nenhum';
    c.corBaixo = Math.floor(Math.random() * ROUPA.length); if (c.idade !== 'bebe') c.sapato = pick(['tenis', 'tenis', 'social', 'sandalia', 'bota', 'sapatilha']); c.corSapato = Math.floor(Math.random() * ROUPA.length);
    return c;
  }
  // ---------- REGRAS DE ROUPA (21/12/2026) — como nos jogos de vestir: cada peça ocupa um LUGAR do corpo ----------
  // cima = blusa · baixo = calça/short/saia · INTEIRA (vestido, túnica) = cima + baixo ao mesmo tempo · sapato = sempre livre.
  // Pôs vestido -> blusa e calça saem (ficam guardadas em c.conj). Pôs calça, saia ou blusa -> o vestido sai e a outra metade do conjunto volta.
  // Ninguém fica sem roupa: sem calça e sem vestido aparece o shortinho branco de baixo.
  const INTEIRA = n => n === 'vestido' || n === 'tunica';
  function veste(c, tipo, v) {
    const era = INTEIRA(c.blusa), j = c.conj || {}, volta = () => { c.corVest = c.corBlusa; c.corBlusa = j.corBlusa ?? c.corBlusa; c.blusa = j.blusa || 'camiseta'; c.baixo = j.baixo && j.baixo !== 'nenhum' ? j.baixo : 'shorts'; c.corBaixo = j.corBaixo ?? c.corBaixo; };
    if (tipo === 'inteira') { if (!era) { c.conj = { blusa: c.blusa, corBlusa: c.corBlusa, baixo: c.baixo, corBaixo: c.corBaixo }; if (c.corVest != null) c.corBlusa = c.corVest; } c.blusa = v; c.baixo = 'nenhum'; return c; }
    if (tipo === 'blusa') { if (era) volta(); c.blusa = v; return c; }
    if (tipo === 'baixo') { if (era) { if (v === 'nenhum') return c; volta(); } c.baixo = v; return c; }
    c[tipo] = v; return c;
  }
  function ROSTO_IDADE(idade, menina) { return pick({ bebe: ['bebe'], crianca: menina ? ['menina', 'sardas'] : ['davi', 'sorriso'], jovem: menina ? ['moca', 'menina'] : ['jovem', 'davi'], adulto: menina ? ['mae', 'moca'] : ['pai', 'alegre'], idoso: menina ? ['vova'] : ['vovo'] }[idade] || ['davi']); }
  // personagens salvos nas versões antigas -> nomes novos
  const ANTIGO = {
    cabelo: { curto: 'lado', franja: 'liso', cacheado: 'cacho', longo: 'liso', calvo: 'vovo' },
    olhos: { bolinha: 'calmo', amendoado: 'amendoa', sono: 'calmo' },
    sobr: { arqueada: 'arco', brava: 'cheia', levantada: 'arco' },
    nariz: { ponta: 'fino', arrebitado: 'botao', risco: 'linha', batata: 'vovo' },
    boca: { sorrisao: 'dentes', lingua: 'risada' },
    blusa: { listrada: 'camiseta', xadrez: 'camisa' }, baixo: { moletom: 'calca' },
  };
  function normaliza(c) {
    if (!c) return c; const d = padrao('eu');
    if (!c._v4) { for (const k in ANTIGO) if (ANTIGO[k][c[k]]) c[k] = ANTIGO[k][c[k]]; c._v4 = 1; }
    if (!OPC.rosto.some(o => o[0] === c.rosto)) { const mn = c.olhos === 'cilios' || ['liso', 'rabo', 'chiquinha', 'chanel', 'ondulado', 'coque', 'cacheado', 'trancas', 'puffs', 'vovoca'].includes(c.cabelo);
      c.rosto = { bebe: 'bebe', crianca: mn ? 'menina' : 'davi', jovem: mn ? 'moca' : 'jovem', adulto: mn ? 'mae' : 'pai', idoso: mn ? 'vova' : 'vovo' }[c.idade] || 'davi'; }
    for (const k of ['rosto', 'olhos', 'sobr', 'nariz', 'boca', 'cabelo', 'barba', 'blusa', 'baixo', 'sapato']) if (!OPC[k].some(o => o[0] === c[k])) c[k] = d[k];
    if (INTEIRA(c.blusa) && c.baixo !== 'nenhum') { c.conj = { blusa: 'camiseta', corBlusa: c.corBlusa, baixo: c.baixo, corBaixo: c.corBaixo }; c.baixo = 'nenhum'; } // salvo antes das regras: calça por baixo do vestido
    return c;
  }

  // ---------- carregar ----------
  let J = null; const IMG = {}, MASC = {}; // MASC = onde fica a íris (R) e a sobrancelha (G) de cada rosto: brincar_imgtool/olhos_mascara.js
  const imagem = n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'img/mhr/' + n + '.webp' + V; });
  // MANEQUIM (13/12/2026): corpo e TODAS as roupas desenhados pelo Gemini sobre UM manequim (frente, perfil, sentado na mesma escala)
  // — brincar_imgtool/mhm2.js gera img/mhm/. Idades = o mesmo desenho com tronco/pernas/largura proporcionais (IDADE).
  let MM = null;
  const imgMM = n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'img/mhm/' + n + '.webp' + V; });
  const pronto = Promise.all([fetch('img/mhr/mhr.json' + V).then(r => r.json()).then(async j => { J = j.P; if (J.fp_alegre) { J.fp_alegre.nariz = [196, 144]; J.fp_alegre.narizP = [196, 146]; }
    const nomes = Object.keys(J).filter(k => k[0] !== '_'); const ims = await Promise.all(nomes.map(imagem)); nomes.forEach((n, i) => IMG[n] = ims[i]);
    await Promise.all(nomes.filter(n => /^fp?_/.test(n)).map(async n => { MASC[n] = await imagem('mc_' + n); })); }),
    fetch('img/mhm/mhm.json' + V).then(r => r.json()).then(async j => { const roupa = [...j.blusas, ...j.baixos, ...j.sapatos];
      const nomes = ['f_base', 'fs_base', 's_base', 'b_base', 'f_ureg', 'f_usho', 'fs_ureg', 's_usho', ...roupa.map(n => 'f_' + n), ...j.blusas.map(n => 'fs_' + n), ...[...j.baixos, ...j.sapatos, 'vestido', 'tunica'].map(n => 's_' + n), ...Object.keys(j.pecas)];
      const ims = await Promise.all(nomes.map(imgMM)); nomes.forEach((n, i) => IMG['mm_' + n] = ims[i]); MM = j; }).catch(() => {})]).then(() => true);
  const usaMM = c => !!MM;

  // ---------- recolorir ----------
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  const lum = ([r, g, b]) => (.299 * r + .587 * g + .114 * b) / 255;
  const ehPele = (h, s, l) => h >= 5 && h <= 42 && s > .2 && l > .5 && l < .95;
  const ehAzul = (h, s, l) => h >= 180 && h <= 245 && s > .12 && l > .18;
  const ehCabelo = (h, s, l) => l > .2 && !(s < .1 && l < .3);
  const REF = { pele: lum([246, 208, 178]), azul: lum([150, 196, 232]), cabelo: lum([140, 95, 62]) };
  const cache = new Map();
  function pinta(nome, regras) {
    const im = IMG[nome]; if (!im) return null;
    const chave = nome + JSON.stringify(regras);
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d');
    if (cache.has(chave)) { x.drawImage(cache.get(chave), 0, 0); return c; }
    x.drawImage(im, 0, 0);
    let mk = null, mI = 1, mS = 1; // cor dos olhos e da sobrancelha
    if (regras && (regras.iris || regras.sobr) && MASC[nome]) { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const t = q.getContext('2d'); t.drawImage(MASC[nome], 0, 0); mk = t.getImageData(0, 0, c.width, c.height).data;
      const o = x.getImageData(0, 0, c.width, c.height).data; let a = 0, b = 0, e = 0, f = 0; for (let i = 0; i < o.length; i += 4) { const L = lum([o[i], o[i + 1], o[i + 2]]); a += mk[i] * L; b += mk[i]; if (mk[i + 1] > 200) { e += L; f++; } } mI = a / (b || 1) || 1; mS = e / (f || 1) || 1; }
    const escura = regras && regras.pele && lum(hex(regras.pele)) < .62 && /^fp?_/.test(nome), olhoB = escura && MASC[nome] ? (() => { if (mk) return mk; const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const t = q.getContext('2d'); t.drawImage(MASC[nome], 0, 0); return t.getImageData(0, 0, c.width, c.height).data; })() : null;
    if (regras) {
      const id = x.getImageData(0, 0, c.width, c.height), d = id.data, T = {}; for (const k in regras) if (regras[k]) T[k] = hex(regras[k]);
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i], g = d[i + 1], b = d[i + 2], [h, s, l] = hsl(r, g, b); let alvo = null, ref = 1; const L = lum([r, g, b]);
        if (mk && (T.iris && mk[i] > 0 || T.sobr && mk[i + 1] > 0)) { const ol = T.iris && mk[i] > 0, a = (ol ? mk[i] : mk[i + 1]) / 255, k = ol ? Math.min(1.75, L / mI) : Math.max(.6, Math.min(1.2, L / mS)), A = ol ? T.iris : T.sobr, f = ol ? [r, g, b] : T.pele || [r, g, b];
          for (let n = 0; n < 3; n++) d[i + n] = Math.min(255, f[n] * (1 - a) + A[n] * k * a); continue; }
        if (escura) { // passagem suave entre contorno e pele; dentro do olho (B da máscara) nada muda
          const w = (h >= 340 || h <= 50 ? 1 : 0) * Math.max(0, Math.min(1, (L - .3) / .16)) * Math.max(0, Math.min(1, ((Math.max(r, g, b) - Math.min(r, g, b)) / 255 - .05) / .1)) * (olhoB ? 1 - olhoB[i + 2] / 255 : 1), k = Math.min(1.3, L / REF.pele);
          if (w > 0) for (let n = 0; n < 3; n++) d[i + n] = Math.min(255, d[i + n] * (1 - w) + T.pele[n] * k * w); continue; }
        if (T.cabelo) { if (ehCabelo(h, s, l)) { alvo = T.cabelo; ref = REF.cabelo; } }
        else if (T.azul && ehAzul(h, s, l)) { alvo = T.azul; ref = REF.azul; }
        else if (T.pele && ehPele(h, s, l)) { alvo = T.pele; ref = REF.pele; }
        if (!alvo) continue; const k = Math.min(1.3, L / ref);
        d[i] = Math.min(255, alvo[0] * k); d[i + 1] = Math.min(255, alvo[1] * k); d[i + 2] = Math.min(255, alvo[2] * k); }
      x.putImageData(id, 0, 0);
    }
    const cp = document.createElement('canvas'); cp.width = c.width; cp.height = c.height; cp.getContext('2d').drawImage(c, 0, 0); cache.set(chave, cp);
    return c;
  }
  // PESCOÇO ÚNICO NO PERFIL (21/12/2026, usuário: 'quando o adulto anda de lado o pescoço fica sem sincronismo com o corpo'):
  // cada rosto do Gemini tem um pescoço de uma largura (o do papai é bem mais largo que a gola). Aqui a nuca do desenho é levada
  // até o ponto exato da gola do manequim: do pé da cabeça para baixo a linha de trás faz uma curva suave e termina dentro da blusa.
  // (xg,yg) = ponto de trás da gola e xf = o da frente, em px do rosto.
  const cachePescoco = new Map();
  function pescocoP(nome, regras, xg, yg, xf) {
    const chave = nome + JSON.stringify(regras) + [xg, yg, xf].map(n => n.toFixed(1)), copia = o => { const c = document.createElement('canvas'); c.width = o.width; c.height = o.height; c.getContext('2d').drawImage(o, 0, 0); return c; };
    if (cachePescoco.has(chave)) return copia(cachePescoco.get(chave));
    const cv = pinta(nome, regras); if (!cv) return null; const w = cv.width, h0 = cv.height, a = cv.getContext('2d').getImageData(0, 0, w, h0).data, A = (x, y) => a[(y * w + x) * 4 + 3];
    const xl = [], xr = []; for (let y = 0; y < h0; y++) { let k = 0; while (k < w - 1 && A(k, y) < 110) k++; xl.push(k); k = w - 1; while (k > 0 && A(k, y) < 110) k--; xr.push(k); }
    const h = Math.max(h0, Math.ceil(yg) + 26), o = document.createElement('canvas'); o.width = w; o.height = h; const t = o.getContext('2d');
    // de onde a curva sai: atrás, no crânio, onde ele já está virando para a nuca; na frente fica o desenho, só não deixa a linha abrir depois do ponto mais fino (rosto do bebê)
    let y0 = Math.round(h0 * .55); while (y0 < h0 - 40 && xl[y0 + 6] - xl[y0] < 3.6) y0++; y0 = Math.min(y0, Math.round(yg) - 34);
    const x0 = xl[y0], m0 = Math.max(.35, Math.min(1.1, (xl[y0 + 5] - xl[y0 - 5]) / 10));
    let y1 = Math.round(h0 * .86); for (let y = y1; y < h0 - 4; y++) if (xr[y] < xr[y1]) y1 = y; const x1 = xr[y1];
    const H = (p, q, mp, mq, L, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * mp * L + (3 * u2 - 2 * u3) * q + (u3 - u2) * mq * L; };
    const nuca = y => y >= yg ? xg + 2 : H(x0 + 1.5, xg, m0, -.12, yg - y0, (y - y0) / (yg - y0)), frente = () => x1 - 1;
    // pele: estica a última linha para baixo e apaga o que passa das duas curvas
    const ym = h0 - 7, id = t.createImageData(w, h), d = id.data, cx = Math.round((xg + xf) / 2), escuro = i => .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2] < 120;
    for (let y = 0; y < h; y++) { const sy = Math.min(y, ym), pe = y > y0, pf = y > y1, e = pe ? nuca(y) : -1, g = pf ? frente(y) : w + 1;
      for (let X = 0; X < w; X++) { const j = (y * w + X) * 4; if (X < e - .5 || X > g + .5) continue; let sx = X;
        if (pe && X < cx) { const lim = xl[sy] + 9; if (sx < lim) sx = lim; } // tira a linha antiga e completa a pele
        
        const i = (sy * w + sx) * 4; for (let c = 0; c < 4; c++) d[j + c] = a[i + c]; if (pe && X < e + .5 || pf && X > g - .5) d[j + 3] = 128; } }
    t.putImageData(id, 0, 0);
    // contorno novo, da mesma cor e grossura do desenho
    let n = 0, cr = 0, cg = 0, cb = 0; for (let y = y0 - 30; y < y0; y++) { const i = (y * w + xl[y] + 2) * 4; if (escuro(i)) { cr += a[i]; cg += a[i + 1]; cb += a[i + 2]; n++; } }
    t.strokeStyle = n ? `rgb(${cr / n | 0},${cg / n | 0},${cb / n | 0})` : '#4a2618'; t.lineWidth = 3.6; t.lineJoin = 'round'; t.lineCap = 'round';
    t.beginPath(); for (let y = y0 - 1; y <= yg + 3; y += 2) t.lineTo(nuca(Math.min(y, yg - .1)) + (y < y0 ? 0 : .6), y); t.stroke();
    if (xr[h0 - 8] > x1 + 2) { t.beginPath(); t.moveTo(x1 - 1.6, y1 - 1); t.lineTo(x1 - 1.6, h); t.stroke(); }
    cachePescoco.set(chave, o); return copia(o);
  }
  // CABELO DE PERFIL (21/12/2026): em alguns penteados sobrava uma faixa de careca atrás/em cima. O cabelo cresce o tanto que falta
  // (até 12%) para cobrir o crânio, e o que ainda sobrar do crânio é aparado (cortes = o que apagar, em px do rosto).
  const cacheAjuste = new Map();
  function ajusteCabelo(rosto, nome) {
    const chave = rosto + '|' + nome, h = J['hp_' + nome], R = J[rosto], neutro = { kx: 1, ky: 1, cortes: null };
    if (cacheAjuste.has(chave)) return cacheAjuste.get(chave);
    if (!h || !IMG['hp_' + nome] || !IMG[rosto] || ['careca', 'vovo'].includes(nome)) return neutro;
    const px = (n, w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; const t = c.getContext('2d'); t.drawImage(IMG[n], 0, 0, w, hh); return t.getImageData(0, 0, w, hh).data; };
    const a = px(rosto, R.w, R.h), b = px('hp_' + nome, h.w, h.h), [nx, ny] = R.narizP || R.nariz, e = h.esc || 1;
    const esq = (d, w, y) => { for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) return x; return -1; }, top = (d, w, hh, x) => { for (let y = 0; y < hh; y++) if (d[(y * w + x) * 4 + 3] > 128) return y; return -1; };
    const hy = (y, k) => Math.round(h.nariz[1] + (y - ny) / (e * k)), hx = (x, k) => Math.round(h.nariz[0] + (x - nx) / (e * k)); // px do rosto -> px do cabelo
    const cab = R.topo[1], nuca = cab + (ny - cab) * .95; let kx = 1, ky = 1;
    for (let x = R.topo[0] - 40; x <= R.topo[0] + 20; x += 4) { const S = top(a, R.w, R.h, x), X = hx(x, 1); if (X < 0 || X >= h.w) continue; const T = top(b, h.w, h.h, X); if (T >= 0) ky = Math.max(ky, (ny - S + 1) / ((h.nariz[1] - T) * e)); }
    ky = Math.min(1.12, ky);
    for (let y = cab + 22; y < nuca; y += 4) { const Y = hy(y, ky); if (Y < 0 || Y >= h.h) continue; const S = esq(a, R.w, Math.round(y)), T = esq(b, h.w, Y); if (T >= 0) kx = Math.max(kx, (nx - S + 1) / ((h.nariz[0] - T) * e)); }
    kx = Math.min(1.12, kx);
    const cortes = { lin: [], col: [] };
    for (let y = 0; y < nuca; y++) { const Y = hy(y, ky), T = Y >= 0 && Y < h.h ? esq(b, h.w, Y) : -1; if (T >= 0) cortes.lin.push([y, nx + (T - h.nariz[0]) * e * kx + 2]); }
    for (let x = 0; x < R.topo[0] + 50; x++) { const X = hx(x, kx), T = X >= 0 && X < h.w ? top(b, h.w, h.h, X) : -1; if (T < 0) continue; const y = ny + (T - h.nariz[1]) * e * ky + 2; if (y < ny - 45) cortes.col.push([x, y]); }
    const o = { kx, ky, cortes }; cacheAjuste.set(chave, o); return o;
  }
  // QUEIXO INTEIRO (21/12/2026, usuário: 'parece que a cabeça é cortada'): cabelo comprido de frente cobria a linha do queixo e acabava num degrau.
  // Do pé da orelha para baixo o cabelo vai saindo de cima do rosto; no queixo ele fica todo ATRÁS. (mapa: px do cabelo -> px do rosto)
  function livraQueixo(cv, rosto, ox, oy, k) {
    const R = J[rosto], im = IMG[rosto]; if (!cv || !im) return cv; const w = R.w, h = R.h, c = document.createElement('canvas'); c.width = w; c.height = h; const t = c.getContext('2d', { willReadFrequently: true }); t.drawImage(im, 0, 0, w, h);
    const a = t.getImageData(0, 0, w, h).data, E = [], D = [], H = R.queixo[1], y1 = Math.round(H * .79), y0 = Math.round(H * .66), yf = Math.round(H * .9);
    for (let y = y1; y < h; y++) { let e = 0, d = w - 1; while (e < w && a[(y * w + e) * 4 + 3] < 128) e++; while (d > e && a[(y * w + d) * 4 + 3] < 128) d--; E[y] = e; D[y] = d; }
    const x = cv.getContext('2d'), id = x.getImageData(0, 0, cv.width, cv.height), p = id.data;
    for (let Y = 0; Y < cv.height; Y++) { const fy = oy + Y * k; if (fy < y0 || fy >= h) continue; const q = Math.max(y1, Math.min(h - 1, Math.round(fy))); if (E[q] >= D[q]) continue;
      const u = Math.min(1, (fy - y0) / (yf - y0)), folga = 30 * (1 - u) * (1 - u); // quanto o cabelo ainda pode entrar no rosto
      for (let X = 0; X < cv.width; X++) { const i = (Y * cv.width + X) * 4; if (!p[i + 3]) continue; const fx = ox + X * k, dd = Math.min(fx - E[q], D[q] - fx) - folga - 1.6; if (dd <= 0) continue; if (dd < 2.6 && folga > 1.5) { p[i] = 74; p[i + 1] = 37; p[i + 2] = 20; } else p[i + 3] = 0; } }
    x.putImageData(id, 0, 0); return cv;
  }
  // perfil: a mecha do outro lado do rosto é um pedaço solto no desenho; ela vai para trás do pescoço e da cabeça
  const MECHA = { liso: 1, ondulado: 1, trancas: 1 };
  function separaMecha(cv, atras, nome) {
    const w = cv.width, h = cv.height, x = cv.getContext('2d'), id = x.getImageData(0, 0, w, h), p = id.data, v = new Int32Array(w * h), T = []; let n = 0;
    for (let s = 0; s < w * h; s++) { if (v[s] || p[s * 4 + 3] < 90) continue; const q = [s]; v[s] = ++n; let mx = w, my = h; for (let a = 0; a < q.length; a++) { const P = q[a]; mx = Math.min(mx, P % w); my = Math.min(my, P / w | 0); for (const k of [P - 1, P + 1, P - w, P + w]) if (k >= 0 && k < w * h && !v[k] && p[k * 4 + 3] >= 90) { v[k] = n; q.push(k); } } T[n] = my > h * .55 && mx > w * .45; }
    for (let s = 0; s < w * h; s++) { let m = T[v[s]]; if (!v[s]) { m = false; for (const k of [s - 1, s + 1, s - w, s + w]) if (T[v[k]]) m = true; } if (nome === 'liso') { const Y = s / w | 0; m = Y >= 172 && s % w > 104.5 + (Y - 172) * .22; } /* no liso ela vem grudada: corta na linha da mecha */ if (!!m !== atras) p[s * 4 + 3] = 0; }
    x.putImageData(id, 0, 0); return cv;
  }
  // caixa do olho inteiro (branco + íris) de um rosto, medida na máscara (para a pálpebra fechar o olho todo de perfil)
  const cacheOlho = {};
  function olhoCaixa(n, lado = 0) { const ch = n + lado; if (ch in cacheOlho) return cacheOlho[ch]; const m = MASC[n]; if (!m) return null; const c = document.createElement('canvas'), w = c.width = m.naturalWidth, h = c.height = m.naturalHeight, x = c.getContext('2d'); x.drawImage(m, 0, 0); const d = x.getImageData(0, 0, w, h).data; let a = w, b = 0, e = h, f = 0;
    for (let i = 0; i < w * h; i++) if (d[i * 4 + 2] > 128 && (!lado || (i % w < w / 2) === lado < 0)) { a = Math.min(a, i % w); b = Math.max(b, i % w); e = Math.min(e, i / w | 0); f = Math.max(f, i / w | 0); } const mx = (a + b) / 2, my = (e + f) / 2, rx = (b - a) / 2 * .84, ry = (f - e) / 2 * .8; return cacheOlho[ch] = b ? [[mx - rx, my - ry], [mx + rx, my + ry]] : null; }
  const regraCara = c => ({ pele: PELE[c.pele] ?? PELE[1], iris: OLHO[c.corOlho] || null, sobr: c.corSobr == null ? null : escurece(CABELO[c.corSobr] || CABELO[1], .85) });
  const escurece = (h, f = .55) => { const [r, g, b] = hex(h); return '#' + [r, g, b].map(v => Math.round(v * f).toString(16).padStart(2, '0')).join(''); };

  // ---------- proporções (unidade = px do molde da criança do Gemini) ----------
  const IDADE = { bebe: { cab: .88, tr: .7, pe: .55, lx: .92, alt: 100 }, crianca: { cab: 1, tr: 1, pe: 1, lx: 1, alt: 172 }, jovem: { cab: 1.03, tr: 1.15, pe: 1.22, lx: 1.06, alt: 210 },
    adulto: { cab: 1.06, tr: 1.3, pe: 1.4, lx: 1.16, alt: 240 }, idoso: { cab: 1.06, tr: 1.24, pe: 1.28, lx: 1.2, alt: 228 } };
  const FALT = { baixo: .92, medio: 1, alto: 1.08 }, FCORPO = { magro: .9, medio: 1, fofinho: 1.14 };
  const W = 300; // largura do quadro
  function esq(c) {
    const I = IDADE[c.idade] || IDADE.crianca, bebe = c.idade === 'bebe', fa = bebe ? 1 : (FALT[c.altura] || 1), fc = FCORPO[c.corpo] || 1, K = J._crianca;
    const tr = I.tr * fa, pe = I.pe * fa, lx = I.lx * fc, cab = I.cab;
    const T = J['t_' + c.blusa] || J.t_camiseta, B = J['l_' + c.baixo] || J.l_shorts;
    const yN = K.topo * cab * 1.32 + 10; // pescoço (sobra em cima para cabelo alto)
    const yC = yN + (T.cint[1] - T.pesc[1]) * tr;
    const yP = yC + (B.pe[1] - B.cint[1]) * pe;
    if (MM) { // manequim: queixo -> cintura (tronco) e cintura -> pé (pernas) na escala do rosto
      const mf = MM.frente, g = K.topo * cab / J._rosto.H / mf.kRosto, yQ = yN - K.chin * cab + 10, yW = yQ + (mf.cintura - mf.queixo[1]) * g * tr, yPn = yW + (mf.pe - mf.cintura) * g * pe;
      return { I, tr, pe, lx, cab, T, B, yN, yC: yW, yP: yPn, H: yPn + 6, alt: I.alt * fa, g, yQ, yW };
    }
    return { I, tr, pe, lx, cab, T, B, yN, yC, yP, H: yP + 6, alt: I.alt * fa };
  }

  // ---------- montagem ----------
  const ROSTO_Y = { sobr: .45, olhos: .585, nariz: .7, boca: .8 }; // fração do topo da cabeça ao queixo
  const OLHO_L = { grande: .25, amendoa: .25, cilios: .27, feliz: .24, calmo: .22, idoso: .25 };
  function monta(el, c) {
    c = normaliza(c);
    const E = esq(c), K = J._crianca, cx = W / 2;
    const pele = PELE[c.pele] ?? PELE[1], corB = ROUPA[c.corBlusa] ?? ROUPA[0], corP = ROUPA[c.corBaixo] ?? ROUPA[6], corS = ROUPA[c.corSapato] ?? ROUPA[1], corC = CABELO[c.corCabelo] ?? CABELO[1], CARA = regraCara(c);
    el.innerHTML = '';
    const div = (pai, origem) => { const g = document.createElement('div'); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '1px', height: '1px', transformOrigin: origem || '0 0' }); pai.appendChild(g); return g; };
    // peça com a âncora 'a' (px da peça) no ponto (x, y) do grupo, escala kx/ky
    const poe = (g, nome, x, y, kx, ky, regras, a = [0, 0]) => { const cv = pinta(nome, regras); if (!cv) return null;
      Object.assign(cv.style, { position: 'absolute', left: (x - a[0] * kx) + 'px', top: (y - a[1] * ky) + 'px', width: cv.width * kx + 'px', height: cv.height * ky + 'px', pointerEvents: 'none' }); g.appendChild(cv); return cv; };
    const raiz = div(el); raiz.className = 'bn-raiz'; raiz.style.width = W + 'px'; raiz.style.height = E.H + 'px';

    // cabeça de frente: ROSTO INTEIRO do Gemini (traço do Davi/Noé) na escala comum da folha
    const rn = 'f_' + (J['f_' + c.rosto] ? c.rosto : 'davi'), R = J[rn];
    const kH = K.topo * E.cab / J._rosto.H;
    const queixo = [cx, E.yN - K.chin * E.cab + 10];
    const topoY = queixo[1] - (R.queixo[1] - R.topo[1]) * kH;
    const PR = (a) => [queixo[0] + (a[0] - R.queixo[0]) * kH, queixo[1] + (a[1] - R.queixo[1]) * kH];
    // pálpebra para piscar: cor da pele sobre o olho + risquinho
    const palpebra = (g, p0, p1, sx = 1) => { if (!p0) return null; const [x0, y0] = p0, [x1, y1] = p1, w = (x1 - x0) * 1.25, h = (y1 - y0) * 1.3, ccx = (x0 + x1) / 2, ccy = (y0 + y1) / 2;
      const cv = document.createElement('canvas'); cv.width = 80; cv.height = 60; const t = cv.getContext('2d'); t.fillStyle = pele; t.beginPath(); t.ellipse(40, 30, 38, 28, 0, 0, 7); t.fill();
      t.strokeStyle = '#4a2512'; t.lineWidth = 6; t.lineCap = 'round'; t.beginPath(); t.moveTo(8, 34); t.quadraticCurveTo(40, 52, 72, 34); t.stroke();
      Object.assign(cv.style, { position: 'absolute', left: (ccx - w / 2) + 'px', top: (ccy - h / 2) + 'px', width: w + 'px', height: h + 'px', visibility: 'hidden', pointerEvents: 'none' }); g.appendChild(cv); return cv; };

    // ======================= FRENTE =======================
    const F = div(raiz);
    const gTras = div(F), gCorpo = div(F), gSent = div(F), gTop = div(F), gCab = div(F);
    gSent.style.display = 'none';
    const AJ_CAB = { chiquinha: 1.04 }; // fileira desenhada menor pelo Gemini: cobre o alto da cabeça
    const cabelo = (pai, pref, nome) => { const h = J[pref + nome]; if (!h) return null; const kh = kH * (h.esc || 1) * (pref === "h_" || pref === "ht_" ? 1.06 * (AJ_CAB[nome] || 1) : 1);
      const ay = pref === 'bb_' ? queixo[1] : topoY + (J.f_davi.queixo[1] - J.f_davi.topo[1]) * kH; // cabelo: casa com o alto da cabeça; barba: com o queixo
      const cv = poe(pai, pref + nome, queixo[0], ay, kh, kh, { cabelo: corC }, h.queixo);
      if (pref === 'h_') livraQueixo(cv, rn, R.queixo[0] - h.queixo[0] * kh / kH, R.queixo[1] + (ay - queixo[1]) / kH - h.queixo[1] * kh / kH, kh / kH); return cv; };
    if (c.cabelo !== 'careca') cabelo(gTras, 'ht_', c.cabelo); // parte de trás do cabelo vai atrás do corpo
    // parte de baixo (em pé) + sapatos
    const T = E.T, B = E.B, tn = 't_' + (J['t_' + c.blusa] ? c.blusa : 'camiseta'), bn = 'l_' + (J['l_' + c.baixo] ? c.baixo : 'shorts');
    const sapatosF = (g, Bp, y0, kx, ky) => { if (!c.sapato || c.sapato === 'descalco') return; for (const [k, pa] of [['e', Bp.peE], ['d', Bp.peD]]) { const nm = `sf_${c.sapato}_${k}`, s = J[nm]; if (!s) continue;
      const ks = Math.min(Bp.ankW || 24, 28) * kx * .96 / (s.legW || s.w); poe(g, nm, cx + (pa[0] - Bp.cint[0]) * kx, y0 + (Bp.pe[1] - Bp.cint[1]) * ky + 2, ks, ks, { azul: corS, pele }, s.sola || [s.w / 2, s.h]); } };
    poe(gCorpo, bn, cx, E.yC, E.lx, E.pe, { azul: corP, pele }, B.cint);
    sapatosF(gCorpo, B, E.yC, E.lx, E.pe);
    // sentado: pernas próprias (coxas para frente, joelhos dobrados)
    const BS = J['ls_' + c.baixo] || J.ls_shorts; let fracSenta = .3, desceSenta = 0;
    if (BS) { const ky = E.pe * .95; poe(gSent, 'ls_' + (J['ls_' + c.baixo] ? c.baixo : 'shorts'), cx, E.yC, E.lx, ky, { azul: corP, pele }, BS.cint); sapatosF(gSent, BS, E.yC, E.lx, ky);
      const fim = E.yC + (BS.pe[1] - BS.cint[1]) * ky; desceSenta = E.yP - fim; fracSenta = (fim - E.yC) / E.H; }
    // blusa (com braços) por cima das pernas
    poe(gTop, tn, cx, E.yN, E.lx * E.tr ** .35, E.tr, { azul: corB, pele }, T.pesc);
    // cabeça + rosto + barba + cabelo da frente
    poe(gCab, rn, queixo[0], queixo[1], kH, kH, CARA, R.queixo);
    const fech = [palpebra(gCab, R.oe0 && PR(R.oe0), R.oe1 && PR(R.oe1)), palpebra(gCab, R.od0 && PR(R.od0), R.od1 && PR(R.od1))];
    if (c.barba && c.barba !== 'nenhuma') cabelo(gCab, 'bb_', c.barba);
    if (c.cabelo !== 'careca') cabelo(gCab, 'h_', c.cabelo);

    // ======================= PERFIL (virado para a direita) =======================
    const PF = div(raiz); PF.style.display = 'none';
    const cor = div(PF); // sobe e desce
    const PT = J['pt_' + c.blusa] || J.pt_camiseta, ptn = 'pt_' + (J['pt_' + c.blusa] ? c.blusa : 'camiseta');
    const kT = (E.yC - E.yN) / (PT.quadril[1] - PT.pesc[1]);
    const kxT = kT * 1.45 * Math.sqrt(E.lx); // o tronco de lado é um desenho alto: esticar na largura para ter a mesma "grossura" do corpo de frente
    const hip = { x: cx + (PT.quadril[0] - PT.pesc[0]) * kxT - 10 * kxT, y: E.yN + (PT.quadril[1] - PT.pesc[1]) * kT };
    const sho = { x: cx + (PT.ombro[0] - PT.pesc[0]) * kxT, y: E.yN + (PT.ombro[1] - PT.pesc[1]) * kT };
    const pernaN = { shorts: 'shorts', bermuda: 'bermuda', calca: 'calca', legging: 'legging' }[c.baixo] || 'nua', PP = J['pp_' + pernaN];
    const kL = (E.yP - hip.y) / (PP.calc[1] - PP.quadril[1]);
    const sombra = cv => { if (cv) cv.style.filter = 'brightness(.78)'; return cv; };
    const membro = (x, y) => { const g = div(cor); g.style.left = x + 'px'; g.style.top = y + 'px'; return g; };
    const perna = (longe, dxp) => { const g = membro(hip.x + dxp, hip.y);
      const kLx = kL * 1.2 * Math.sqrt(E.lx), cv = poe(g, 'pp_' + pernaN, 0, 0, kLx, kL, { azul: corP, pele }, PP.quadril);
      let sp = null; const S = J['sp_' + c.sapato];
      if (S && c.sapato !== 'descalco') { // sola cobre o pé inteiro: calcanhar com calcanhar, base com base (medidos no alfa: .base = [x0, x1, y])
        const pb = PP.base || [29, 133, 315], sb = S.base || [S.calc[0], S.ponta[0], S.calc[1]], pw = (pb[1] - pb[0]) * kL * Math.sqrt(E.lx), ks = pw * 1.02 / (sb[1] - sb[0]);
        sp = poe(g, 'sp_' + c.sapato, (pb[0] - PP.quadril[0]) * kLx - pw * .04, (pb[2] - PP.quadril[1]) * kL + 1, ks, ks, { azul: corS, pele }, [sb[0], sb[2]]); }
      if (longe) { sombra(cv); sombra(sp); } return g; };
    const mangaN = { regata: 'nu', manga: 'longa', moletom: 'moletom' }[c.blusa] || 'curta', PB = J['pb_' + mangaN];
    const braco = longe => { const g = membro(sho.x + (longe ? 9 * kxT : 0), sho.y); /* braço de trás escondido atrás do tronco */ const alvo = (T.h - T.pesc[1]) * E.tr * .78; const kb = alvo / PB.h;
      const cv = poe(g, 'pb_' + mangaN, 0, 0, kb * 1.2 * Math.sqrt(E.lx), kb, { azul: corB, pele }, PB.ombro); if (longe) sombra(cv); return g; };
    // cabelo de perfil, parte de trás (se houver)
    const rpn = 'fp_' + (J['fp_' + c.rosto] ? c.rosto : 'davi'), RP = J[rpn];
    const kHP = kH * 1.02;
    const px0 = cx - 8 * kHP, py0 = E.yN + 8 + (28 + Math.max(0, RP.pesc[1] - J.fp_davi.pesc[1])) * kHP; /* rostos adultos têm pescoço desenhado mais comprido: afunda a diferença */
    const P = (ax, ay) => [px0 + (ax - RP.pesc[0]) * kHP, py0 + (ay - RP.pesc[1]) * kHP];
    const [nx, ny] = P(...(RP.narizP || RP.nariz));
    const cabP = (pai, pref, nome = c.cabelo) => { const h = J[pref + nome]; if (!h || nome === 'careca' || nome === 'nenhuma') return null; const kc = kHP * (h.esc || 1);
      return poe(pai, pref + nome, nx, ny, kc, kc, { cabelo: corC }, h.nariz); };
    const gTrasP = div(cor); cabP(gTrasP, 'hpt_');
    const brL = braco(true), peL = perna(true, -8), peC = perna(false, 4);
    const gTrP = div(cor);
    if (c.baixo === 'saia' || c.baixo === 'saialonga') { const SA = J['ps_' + c.baixo]; const ks = kL * (c.baixo === 'saia' ? .5 : .9) * PP.h / SA.h;
      poe(gTrP, 'ps_' + c.baixo, hip.x + 4, hip.y - 14 * kT, ks, ks, { azul: corP }, SA.cint); }
    poe(gTrP, ptn, cx, E.yN, kxT, kT, { azul: corB, pele }, PT.pesc);
    // cabeça de perfil: mesmo tamanho da de frente
    const gCabP = div(cor); gCabP.style.transformOrigin = `${cx}px ${E.yN}px`;
    poe(gCabP, rpn, px0, py0, kHP, kHP, CARA, RP.pesc);
    // touca da cor do cabelo atrás do crânio: vários penteados de perfil deixavam a nuca careca com um risco solto
    if (!['careca', 'vovo'].includes(c.cabelo) && IMG[rpn]) { const im = IMG[rpn], cv = document.createElement('canvas'); cv.width = RP.w; cv.height = RP.h; const t = cv.getContext('2d');
      t.drawImage(im, 0, 0, RP.w, RP.h); t.globalCompositeOperation = 'source-in'; t.fillStyle = corC; t.fillRect(0, 0, RP.w, RP.h);
      t.globalCompositeOperation = 'destination-in'; const tx = RP.topo[0], ny2 = (RP.narizP || RP.nariz)[1];
      const gr = t.createLinearGradient(tx - 4, 0, tx + 22, 0); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); t.fillStyle = gr; t.fillRect(0, 0, RP.w, ny2 - 8);
      const [qx, qy] = P(0, 0); Object.assign(cv.style, { position: 'absolute', left: qx + 'px', top: qy + 'px', width: RP.w * kHP + 'px', height: RP.h * kHP + 'px', pointerEvents: 'none' }); gCabP.appendChild(cv); }
    const fechP = RP.o0 ? palpebra(gCabP, P(...RP.o0), P(...RP.o1)) : null;
    if (c.barba && c.barba !== 'nenhuma') cabP(gCabP, 'bp_', c.barba);
    cabP(gCabP, 'hp_');
    const brC = braco(false);

    // ======================= MANEQUIM (corpo + roupas do mesmo desenho: frente, sentado e perfil) =======================
    const A = { PF, cor, peC, peL, brC, brL, gCabP, fechP, FN: null, FS: null };
    let fracMM = null, desceMM = 0;
    if (usaMM(c)) {
      const mf = MM.frente, mp = MM.perfil, q1 = MM.fig[0], q3 = MM.fig[2], g = E.g;
      const gx = g * E.lx, gT = g * E.tr, gP = g * E.pe, qY = queixo[1], yW = E.yW;
      const sap = c.sapato && c.sapato !== 'descalco' ? c.sapato : null, bl = c.blusa, semB = c.baixo === 'nenhum', bx = semB ? (INTEIRA(bl) ? null : 'shorts') : c.baixo;
      const RG = n => n === 'base' ? { pele } : MM.blusas.includes(n) ? { azul: corB, pele } : MM.baixos.includes(n) ? { azul: semB ? '#f4f4f4' : corP, pele } : { azul: corS, pele };
      // fatia horizontal de uma peça (linhas y0..y1 do quadro) em (left, top) com escala kx/ky
      const fatia = (pai, nome, regras, y0, y1, left, top, kx, ky) => { const src = pinta(nome, regras); if (!src) return null; const h = Math.min(y1, src.height) - y0; if (h <= 0) return null;
        const cv = document.createElement('canvas'); cv.width = src.width; cv.height = h; cv.getContext('2d').drawImage(src, 0, -y0);
        Object.assign(cv.style, { position: 'absolute', left: left + 'px', top: top + 'px', width: src.width * kx + 'px', height: h * ky + 0.6 + 'px', pointerEvents: 'none' }); pai.appendChild(cv); return cv; };
      // peça do quadro da FRENTE: acima da cintura escala do tronco, abaixo escala das pernas
      const frente = (pai, n, pref, rx) => { const nome = 'mm_' + pref + n, xL = cx - mf.cx * gx; rx = rx || RG(n);
        fatia(pai, nome, rx, 0, mf.cintura, xL, qY - mf.queixo[1] * gT, gx, gT); fatia(pai, nome, rx, mf.cintura, 9999, xL, yW, gx, gP); };
      const iReg = bl !== 'colete' && RG(bl), iSho = bx ? RG(bx) : { azul: corB }; // regata/short do manequim pintados com a cor da roupa de cima / de baixo
      const cabeca = pai => { if (c.cabelo !== 'careca') cabelo(pai, 'ht_', c.cabelo); return pai; };
      const rosto = pai => { poe(pai, rn, queixo[0], queixo[1], kH, kH, CARA, R.queixo);
        for (const l of [-1, 1]) { const q = olhoCaixa(rn, l) || (l < 0 ? [R.oe0, R.oe1] : [R.od0, R.od1]); fech.push(palpebra(pai, q[0] && PR(q[0]), q[1] && PR(q[1]))); }
        if (c.barba && c.barba !== 'nenhuma') cabelo(pai, 'bb_', c.barba); if (c.cabelo !== 'careca') cabelo(pai, 'h_', c.cabelo); };
      // ---- FRENTE em pé
      const FN = cabeca(div(raiz)); A.FN = FN; FN.style.display = 'none';
      frente(FN, 'base', 'f_'); if (iReg) frente(FN, 'ureg', 'f_', iReg); frente(FN, 'usho', 'f_', iSho);
      for (const [n, p] of [[sap, 'f_'], [bx, 'f_'], [bl, 'f_']]) if (n) frente(FN, n, p);
      rosto(FN);
      // ---- FRENTE sentado: pernas dobradas desenhadas sentadas + parte de cima da frente
      const FS = cabeca(div(raiz)); A.FS = FS; FS.style.display = 'none';
      frente(FS, 'base', 's_'); frente(FS, 'usho', 's_', iSho);
      for (const [n, p, rx] of [[sap, 's_'], [bx, 's_'], ['base', 'fs_'], [iReg && 'ureg', 'fs_', iReg], [bl, 'fs_'], [['vestido', 'tunica'].includes(bl) && bl, 's_']]) if (n) frente(FS, n, p, rx);
      rosto(FS);
      const fimS = yW + (MM.sentado.pe - mf.cintura) * gP; desceMM = E.yP - fimS; fracMM = (fimS - yW) / E.H;
      // ---- PERFIL: tronco, perna e braço recortados do MESMO desenho (juntas medidas)
      const PN = div(raiz); PN.style.display = 'none'; const corN = div(PN); A.PF = PN; A.cor = corN;
      const yNeck = qY + ((q3.y0 + mp.corteCab) - (q1.y0 + mf.queixo[1])) * g, yHip = yNeck + (mp.quadril[1] - mp.corteCab) * gT;
      const dyP = (yW + (mf.pe - mf.cintura) * gP) - (yHip + (mp.pe - mp.quadril[1]) * gP); // perfil pisa no mesmo chão da frente
      corN.style.top = dyP + 'px';
      const X = x => cx + (x - mp.quadril[0]) * gx;
      const tronco = (pai, n, rx) => { const nome = 'mm_p_tronco_' + n; if (!IMG[nome]) return; rx = rx || RG(n); fatia(pai, nome, rx, 0, mp.quadril[1], X(0), yNeck - mp.corteCab * gT, gx, gT); fatia(pai, nome, rx, mp.quadril[1], 9999, X(0), yHip, gx, gP); };
      const kc = g * mp.kRosto, nX = X(142) + (RP.nariz[0] - RP.pesc[0] - 10) * kc - 5 * g, /* garganta do rosto na garganta do manequim (largura do corpo não empurra a cabeça p/ frente) + 5px p/ trás */ nY = yNeck + (mp.nariz[1] - mp.corteCab) * g, PQ = (ax, ay) => [nX + (ax - RP.nariz[0]) * kc, nY + (ay - RP.nariz[1]) * kc];
      const [ax0, ay0] = PQ(...(RP.narizP || RP.nariz));
      const AJ = ajusteCabelo(rpn, c.cabelo);
      const cabN = (pai, pref, nome = c.cabelo) => { const h = J[pref + nome]; if (!h || nome === 'careca' || nome === 'nenhuma') return null; const k = kc * (h.esc || 1), aj = pref === 'bp_' ? { kx: 1, ky: 1 } : AJ; return poe(pai, pref + nome, ax0, ay0, k * aj.kx, k * aj.ky, { cabelo: corC }, h.nariz); };
      const memb = (x, y) => { const m = div(corN); m.style.left = x + 'px'; m.style.top = y + 'px'; return m; };
      const pernaN = (longe, dx) => { const m = memb(X(mp.quadril[0]) + dx * gx, yHip);
        for (const n of ['base', bx, sap]) { if (!n || !IMG['mm_p_perna_' + n]) continue; const cv = poe(m, 'mm_p_perna_' + n, -mp.quadril[0] * gx, -mp.quadril[1] * gP, gx, gP, RG(n)); if (longe) sombra(cv); } return m; };
      const bracoN = (longe, dx) => { const m = memb(X(mp.ombro[0]) + dx * gx, yNeck + (mp.ombro[1] - mp.corteCab - 5) * gT);
        for (const n of ['base', bl]) { const cv = poe(m, 'mm_b_' + n, 0, 0, gx * 1.07, gT * 1.07, RG(n), mp.bracoPivo); if (longe) sombra(cv); } return m; };
      const gT2 = div(corN); cabN(gT2, 'hpt_'); if (MECHA[c.cabelo]) { const cv = cabN(gT2, 'hp_'); if (cv) { separaMecha(cv, true, c.cabelo); cv.style.top = parseFloat(cv.style.top) - 10 * kc + 'px'; } }
      A.brL = bracoN(true, 14); A.peL = pernaN(true, 10); A.peC = pernaN(false, 0);
      // SENTADO DE LADO (sofá/cadeira de perfil): a mesma perna, dobrada no joelho — a coxa vai para a frente e a canela desce
      const kJ = 88 * gP, xJ = 4 * gx, lar = 400, dobra = (longe, dx) => { const m = memb(X(mp.quadril[0]) + dx * gx, yHip - 6 * gP); m.style.display = 'none'; m.style.transform = 'rotate(-84deg)';
        const peca = (de, ate) => { const d = div(m); for (const n of ['base', bx, sap]) { if (!n || !IMG['mm_p_perna_' + n]) continue; const cv = poe(d, 'mm_p_perna_' + n, -mp.quadril[0] * gx, -mp.quadril[1] * gP, gx, gP, RG(n)); if (longe) sombra(cv); } d.style.clipPath = `polygon(-${lar}px ${de}px, ${lar}px ${de}px, ${lar}px ${ate}px, -${lar}px ${ate}px)`; return d; };
        const can = peca(kJ - 16 * gP, 900); can.style.transformOrigin = `${xJ}px ${kJ}px`; can.style.transform = 'rotate(84deg)'; peca(-200, kJ + 12 * gP); return m; };
      A.dobL = dobra(true, 8); A.dobC = dobra(false, 0); A.fracLado = (E.H - (yHip + dyP - 6 * gP) - 14 * gP) / E.H;
      const qq = ['calca', 'legging', 'bermuda'].includes(bx) ? '_q' : ''; // perna comprida: o quadril fica com a perna (sem degrau ao andar)
      tronco(corN, 'base' + qq, RG('base')); if (iReg) tronco(corN, 'ureg', iReg); tronco(corN, 'usho' + qq, iSho);
      const gH = div(corN); gH.style.transformOrigin = `${cx}px ${yNeck}px`; A.gCabP = gH; // cabeça antes da roupa: a gola cobre a base do pescoço
      const [tx, ty] = PQ(0, 0), fy = v => (yNeck + (v - mp.corteCab) * gT - ty) / kc; // pontos da gola no manequim: atrás (75.5, 253) e na frente (141)
      { const cv = pescocoP(rpn, CARA, (X(75.5) - tx) / kc, fy(253), (X(141) - tx) / kc);
        if (AJ.cortes) { const t = cv.getContext('2d'); for (const [y, x] of AJ.cortes.lin) if (x > 0) t.clearRect(0, y, x, 1); for (const [x, y] of AJ.cortes.col) if (y > 0) t.clearRect(x, 0, 1, y); }
        Object.assign(cv.style, { position: 'absolute', left: tx + 'px', top: ty + 'px', width: cv.width * kc + 'px', height: cv.height * kc + 'px', pointerEvents: 'none' }); gH.appendChild(cv); }
      { const q = olhoCaixa(rpn) || (RP.o0 && [RP.o0, RP.o1]); A.fechP = q ? palpebra(gH, PQ(...q[0]), PQ(...q[1])) : null; }
      { const q = PQ((RP.topo[0] + 12), (RP.topo[1] + (RP.narizP || RP.nariz)[1] + 62) / 2); A.cabP = [q[0], q[1] + dyP]; } // centro da cabeça de perfil (deitar)
      if (c.barba && c.barba !== 'nenhuma') cabN(gH, 'bp_', c.barba);
      const gR = div(corN); for (const n of [bx, bl]) if (n) tronco(gR, n);
      const gHc = div(corN); gHc.style.transformOrigin = gH.style.transformOrigin; A.gCabP2 = gHc; { const cv = cabN(gHc, 'hp_'); if (cv && MECHA[c.cabelo]) separaMecha(cv, false, c.cabelo); } // cabelo por cima da roupa (cabelo comprido cai nas costas)
      A.brC = bracoN(false, 0);
    }


    // ======================= ANIMAÇÃO =======================
    // FOTO (21/12/2026): o corpo inteiro parado num canvas só, de olhos fechados — usado para DEITAR na cama.
    // enc = quanto o corpo encolhe do queixo para baixo (cama vista de frente); ate = onde some embaixo da coberta (unidades a partir do centro da cabeça)
    function foto(vistaF, enc = 1, ate = 1e9, acordado = false) {
      const perfil = vistaF === 'perfil', g = perfil ? A.PF : A.FN; if (!g) return null; const M = 60, cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = W + 2 * M; cv.height = Math.ceil(E.H + 40);
      if (perfil) for (const m of [A.peC, A.peL, A.brC, A.brL]) m.style.transform = 'rotate(0deg)';
      const olhos = perfil ? [A.fechP] : fech, anda = (n, ox, oy) => { if (n.style.display === 'none' && n !== g) return; const X = ox + (parseFloat(n.style.left) || 0), Y = oy + (parseFloat(n.style.top) || 0);
        if (n.tagName === 'CANVAS') { if (olhos.includes(n) ? acordado : n.style.visibility === 'hidden') return; x.filter = n.style.filter || 'none'; x.drawImage(n, X, Y, parseFloat(n.style.width), parseFloat(n.style.height)); x.filter = 'none'; return; } for (const k of n.children) anda(k, X, Y); };
      anda(g, M, 20);
      const cab = perfil ? [A.cabP[0] + M, A.cabP[1] + 20] : [cx + M, (topoY + queixo[1]) / 2 + 20], meia = (queixo[1] - topoY) / 2, qy = Math.round(cab[1] + meia + 4);
      const out = document.createElement('canvas'), fim = Math.min(qy + (cv.height - qy) * enc, cab[1] + ate); out.width = cv.width; out.height = Math.ceil(fim); const o = out.getContext('2d');
      if (enc < 1) o.drawImage(cv, 0, qy - 1, cv.width, cv.height - qy, 0, qy - 1, cv.width, (cv.height - qy) * enc); else o.drawImage(cv, 0, 0); if (enc < 1) o.drawImage(cv, 0, 0, cv.width, qy, 0, 0, cv.width, qy);
      return { cv: out, cab, meia, corpo: (cv.height - 26 - qy) * enc, un: E.H };
    }
    const medida = { meia: (queixo[1] - topoY) / 2 / E.H, corpo: (E.H - queixo[1] - 6) / E.H }; // meia cabeça e queixo->pé, em fração da altura

    const st = { modo: 'parado', fase: Math.random() * 6, dir: 1, prox: performance.now() + 1500 + Math.random() * 2000, pisca: 0 };
    let vista = '';
    function quadro(now, dt) {
      const m = st.modo; st.fase += dt * (m === 'anda' ? 7.5 : m === 'pega' || m === 'lava' ? 5 : 1.6); const f = st.fase;
      const v = m === 'anda' || m === 'sentalado' ? 'perfil' : 'frente';
      const sent = m === 'senta', vN = A.FN && v === 'frente' ? (sent ? 'sentaN' : 'frenteN') : v;
      if (vN !== vista) { vista = vN; F.style.display = vN === 'frente' ? '' : 'none'; if (A.FN) { A.FN.style.display = vN === 'frenteN' ? '' : 'none'; A.FS.style.display = vN === 'sentaN' ? '' : 'none'; } PF.style.display = A.PF.style.display = 'none'; if (v === 'perfil') A.PF.style.display = ''; }
      if (now > st.prox) { st.pisca = now; st.prox = now + 2200 + Math.random() * 3200; }
      const fechado = m === 'dorme' || m === 'lava' || st.pisca && now - st.pisca < 140;
      fech.forEach(o => o && (o.style.visibility = fechado ? '' : 'hidden')); if (A.fechP) A.fechP.style.visibility = fechado ? '' : 'hidden';
      if (v === 'perfil' && A.dobC) { const sl = m === 'sentalado'; for (const [e, on] of [[A.dobC, sl], [A.dobL, sl], [A.peC, !sl], [A.peL, !sl]]) { const d = on ? '' : 'none'; if (e.style.display !== d) e.style.display = d; } }
      if (v === 'perfil' && m === 'sentalado') { A.brC.style.transform = 'rotate(-34deg)'; A.brL.style.transform = 'rotate(-42deg)'; A.cor.style.transform = `translateY(${Math.sin(f) * .8}px)`; A.gCabP.style.rotate = '0deg'; if (A.gCabP2) A.gCabP2.style.rotate = '0deg'; }
      else if (v === 'perfil') {
        const s = Math.sin(f), aP = A.FN ? 22 : 24;
        A.peC.style.transform = `rotate(${-s * aP}deg)`; A.peL.style.transform = `rotate(${s * aP}deg)`;
        A.brC.style.transform = `rotate(${s * 26}deg)`; A.brL.style.transform = `rotate(${-s * 26}deg)`;
        A.cor.style.transform = `translateY(${-Math.abs(Math.cos(f)) * 6}px)`;
        A.gCabP.style.rotate = `${Math.sin(f * 2) * .5}deg`; if (A.gCabP2) A.gCabP2.style.rotate = A.gCabP.style.rotate;
      } else {
        if (A.FN) { A.FN.style.transformOrigin = `${cx}px ${E.yN}px`; A.FN.style.translate = `0 ${m === 'parado' ? Math.sin(f) * .8 : 0}px`; A.FN.style.rotate = m === 'pega' ? `${Math.sin(f * 1.3) * 6}deg` : m === 'lava' ? `${Math.sin(f * 1.3) * 1.6}deg` : '0deg'; A.FS.style.translate = `0 ${desceMM}px`; }
        gSent.style.display = sent ? '' : 'none'; gCorpo.style.display = sent ? 'none' : '';
        const bob = m === 'parado' ? Math.sin(f) * .8 : 0, d = sent ? desceSenta : 0;
        for (const g of [gTras, gTop, gCab]) g.style.translate = `0 ${bob + d}px`;
        gSent.style.translate = `0 ${d}px`;
        F.style.transformOrigin = `${cx}px ${E.yN}px`;
        F.style.rotate = m === 'pega' ? `${Math.sin(f * 1.3) * 6}deg` : m === 'lava' ? `${Math.sin(f * 1.3) * 1.6}deg` : '0deg';
      }
      const s = (el.clientHeight || 100) / E.H; raiz.style.transform = `scale(${s})` + (st.dir < 0 ? ` translateX(${W}px) scaleX(-1)` : '');
    }
    quadro(performance.now(), 0);
    return { st, quadro, foto, medida, modo: m => { st.modo = m; }, dir: d => { st.dir = d; }, fracSenta: fracMM ?? fracSenta, fracLado: A.fracLado ?? fracMM ?? fracSenta, cabeca: [topoY / E.H, queixo[1] / E.H], proporcao: W / E.H, altura: E.alt, _F: F, _yQ: queixo[1], _topo: topoY };
  }

  // ---------- miniaturas para o criador ----------
  // peças do rosto/cabelo: a CABEÇA inteira do personagem já com a opção trocada (como no Avatar World)
  function peca(tipo, nome, c) {
    c = normaliza(Object.assign({}, c));
    const pele = PELE[c.pele] ?? PELE[1];
    const cv = document.createElement('canvas'), x = cv.getContext('2d');
    const desenha = (lista, Wc = 220, Hc = 220) => { cv.width = Wc; cv.height = Hc; for (const [nm, regras, dx, dy, larg] of lista) { const p = pinta(nm, regras); if (!p) continue; x.drawImage(p, dx, dy, larg, p.height * larg / p.width); } return cv; };
    const fit = (nm, regras, Wc = 220, Hc = 220, m = .92) => { const im = IMG[nm]; if (!im) return null; const k = Math.min(Wc * m / im.naturalWidth, Hc * m / im.naturalHeight); return desenha([[nm, regras, (Wc - im.naturalWidth * k) / 2, (Hc - im.naturalHeight * k) / 2, im.naturalWidth * k]], Wc, Hc); };
    if (['rosto', 'cabelo', 'barba'].includes(tipo)) {
      const cc = nome == null ? Object.assign({}, c) : Object.assign({}, c, { [tipo]: nome }); const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:-9999px;top:0;width:300px;height:400px';
      document.body.appendChild(el); const b = monta(el, cc);
      const cabH = b._yQ - b._topo, lado = cabH * 1.6, x0 = W / 2 - lado / 2, y0 = b._topo - cabH * .3; cv.width = cv.height = 220; const k = 220 / lado;
      for (const g of [b._F.children[0], b._F.children[4]]) for (const p of g.children) { if (p.style.visibility === 'hidden') continue;
        x.drawImage(p, (parseFloat(p.style.left) - x0) * k, (parseFloat(p.style.top) - y0) * k, parseFloat(p.style.width) * k, parseFloat(p.style.height) * k); }
      el.remove(); if (nome === 'careca' || nome === 'nenhuma') { x.font = '40px sans-serif'; x.textAlign = 'center'; x.fillText('🚫', 190, 46); } return cv;
    }
    if (tipo === 'corOlho' || tipo === 'corSobr') { const n = 'f_' + c.rosto, R = J[n], p = pinta(n, regraCara(Object.assign({}, c, { [tipo]: nome }))); if (!p) return null; // só o olho com a sobrancelha, bem grande
      const L = 82; cv.width = 220; cv.height = 190; x.drawImage(p, (R.oe0[0] + R.oe1[0]) / 2 - 41, 72, L, L * 190 / 220, 0, 0, 220, 190); return cv; }
    if (tipo === 'inteira') return fit('t_' + nome, { azul: ROUPA[INTEIRA(c.blusa) ? c.corBlusa : c.corVest ?? c.corBlusa], pele });
    if (tipo === 'baixo' && nome === 'nenhum') return null;
    if (tipo === 'blusa') return fit('t_' + nome, { azul: ROUPA[c.corBlusa], pele });
    if (tipo === 'baixo') return fit('l_' + nome, { azul: ROUPA[c.corBaixo], pele });
    if (tipo === 'sapato') { if (nome === 'descalco') return null; const e = IMG[`sf_${nome}_e`]; if (!e) return null; const k = 90 / e.naturalWidth;
      return desenha([[`sf_${nome}_e`, { azul: ROUPA[c.corSapato], pele }, 18, 200 - e.naturalHeight * k, 90], [`sf_${nome}_d`, { azul: ROUPA[c.corSapato], pele }, 112, 200 - e.naturalHeight * k, 90]]); }
    return null;
  }
  // ícone de categoria: a própria peça (com as cores do personagem)
  const ICONE = { rosto: 'f_davi', cabelo: 'h_baguncado', barba: 'bb_cheia', blusa: 't_camiseta', inteira: 't_vestido', baixo: 'l_calca', sapato: 'sf_tenis_e' };
  function icone(cat, c) { c = c || padrao(); const nm = ICONE[cat]; const im = IMG[nm]; if (!im) return null; const pele = PELE[c.pele] ?? PELE[1], corC = CABELO[c.corCabelo] ?? CABELO[1];
    const regras = { rosto: { pele }, nariz: { pele }, boca: { pele }, sobr: { cabelo: escurece(corC) }, cabelo: { cabelo: corC }, barba: { cabelo: corC }, blusa: { azul: ROUPA[c.corBlusa], pele }, inteira: { azul: ROUPA[c.corBlusa], pele }, baixo: { azul: ROUPA[c.corBaixo], pele }, sapato: { azul: ROUPA[c.corSapato], pele } }[cat] || null;
    const p = pinta(nm, regras); const cv = document.createElement('canvas'); cv.width = cv.height = 96; const k = Math.min(90 / p.width, 90 / p.height); cv.getContext('2d').drawImage(p, (96 - p.width * k) / 2, (96 - p.height * k) / 2, p.width * k, p.height * k); return cv; }
  window.BONECO = { pronto, OPC, padrao, aleatorio, monta, peca, normaliza, icone, veste, inteira: INTEIRA,
    altura: c => (IDADE[c.idade] || IDADE.crianca).alt * (c.idade === 'bebe' ? 1 : (FALT[c.altura] || 1)), proporcao: c => J ? W / esq(normaliza(Object.assign({}, c))).H : .5 };
})();
