/* ==========================================================================
   CÔMODOS DA CASA — parede, chão e teto desenhados na hora, cada um trocável (21/12/2026).
   Casa em corte, como casa de boneca: a parede do fundo vai de ponta a ponta e entre dois cômodos
   só existe uma parede fina, com o vão da porta aberto. Sem paredes laterais em perspectiva.
   ========================================================================== */
const COMODO = (() => {
  const W = 944, H = 640, FUNDO = 128, PE = 486, MEIA = 14; // topo da parede do fundo, pé da parede, meia espessura da parede que divide
  const TR = '#4a2a14'; // traço
  // ---- catálogo ----
  const PAREDES = [
    ['florzinha', 'Florzinhas', '#d9c9e6', 'flor', '#b9a0d0'], ['menta', 'Menta com azulejo', '#8fd0b0', '', '', '#f6f3ea', '#c9cdc8'], ['sol', 'Amarelo', '#f0b545'], ['estrelas', 'Estrelas', '#6aaccf', 'estrela', '#ffd766', '', '', '#f4f8ff'], ['listras', 'Listras', '#cfe0a6', 'listra', '#e8c994', '', '', '#bcd28e'], ['banho', 'Azulejo azul', '#fbf1da', '', '', '#a9d3e8', '#7fb3cf'],
    ['branco', 'Branco', '#f8f2e6'], ['rosa', 'Rosa', '#f5b8c4'], ['azul', 'Azul', '#8fc3e6'], ['verde', 'Verde', '#a5cf8d'], ['lilas', 'Lilás', '#c3b0e2'], ['laranja', 'Laranja', '#f2a366'],
    ['coracao', 'Corações', '#fbdde2', 'coracao', '#ee8ea0'], ['bolinha', 'Bolinhas', '#fff0c9', 'bola', '#f29a72', '', '', '#7fc4b8'], ['nuvem', 'Nuvens', '#a9d8f2', 'nuvem', '#ffffff'], ['arco', 'Arco-íris', '#fdf3e2', 'arco', ''], ['folha', 'Folhas', '#e6f0d6', 'folha', '#7fae6c'], ['xadrez', 'Xadrez', '#fbeedd', 'xadrez', '#e79a8a'],
    ['espaco', 'Espaço', '#3d4b86', 'espaco', '#ffe08a'], ['fundomar', 'Fundo do mar', '#7ecbd8', 'mar', '#f79a5e'], ['tijolo', 'Tijolinho', '#cf7b57', 'tijolo', '#e9c3a4'], ['madeira', 'Madeira', '#d79f63', 'tabua', '#a9703c'], ['rosaaz', 'Rosa com azulejo', '#f7c6cf', '', '', '#fffaf2', '#e2cfd0'], ['listrazul', 'Listras azuis', '#dcecf7', 'listra', '#8fbfe0', '', '', '#bcd9ee'] ];
  const CHAOS = [
    ['mel', 'Madeira', 'tabua', '#d9964f', '#a8642c'], ['clara', 'Madeira clara', 'tabua', '#ecc88f', '#bd9054'], ['escura', 'Madeira escura', 'tabua', '#9a5f35', '#643717'], ['cinza', 'Madeira cinza', 'tabua', '#c5bcb0', '#8d8377'],
    ['taco', 'Taquinhos', 'taco', '#d99b55', '#a8662f'], ['branco', 'Azulejo branco', 'ladrilho', '#f6f2ea', '#c5c4bf', '#f6f2ea'], ['xadrezpb', 'Xadrez', 'ladrilho', '#fbf7ee', '#8f8a86', '#5a5557'], ['xadrezrosa', 'Xadrez rosa', 'ladrilho', '#fff4ee', '#d9a3a6', '#f6b9c0'], ['xadrezazul', 'Xadrez azul', 'ladrilho', '#f4fafc', '#8db4c8', '#9fd0e6'], ['xadrezverde', 'Xadrez verde', 'ladrilho', '#f7f8ea', '#9dbb93', '#aed3a0'],
    ['lajota', 'Lajota', 'ladrilho', '#d98a60', '#9f5738', '#cf7c53'], ['pedra', 'Pedra', 'pedra', '#cfc6b8', '#8f8678'],
    ['tbege', 'Carpete bege', 'carpete', '#e5d2b4', '#c9b08a'], ['trosa', 'Carpete rosa', 'carpete', '#f3b3c1', '#dd8fa2'], ['tazul', 'Carpete azul', 'carpete', '#8fbbe0', '#6b9bc6'], ['troxo', 'Carpete roxo', 'carpete', '#b9a2db', '#977cc0'], ['grama', 'Gramado', 'grama', '#9ccb6b', '#6fa345'] ];
  const TETOS = [
    ['vigas', 'Vigas de madeira', 'viga', '#fbe9c4', '#8a4f27'], ['vigaclara', 'Vigas claras', 'viga', '#fff6e4', '#d3a368'], ['vigabranca', 'Vigas brancas', 'viga', '#e9f1f4', '#fffdf6'], ['forro', 'Todo de madeira', 'forro', '#d9a469', '#a26c39'],
    ['lbranco', 'Liso branco', 'liso', '#fbf8f0'], ['lcreme', 'Liso creme', 'liso', '#fbe9c4'], ['lazul', 'Liso azul', 'liso', '#b7dcf2'], ['lrosa', 'Liso rosa', 'liso', '#f9cdd5'], ['lverde', 'Liso verde', 'liso', '#cde6bc'], ['llilas', 'Liso lilás', 'liso', '#d8caee'], ['lamarelo', 'Liso amarelo', 'liso', '#fbdc7e'], ['llaranja', 'Liso laranja', 'liso', '#f8bd8c'],
    ['ceu', 'Céu com nuvens', 'ceu', '#9fd3f3'], ['noite', 'Céu estrelado', 'noite', '#35437c'] ];
  const PADRAO = [['florzinha', 'mel', 'vigas'], ['menta', 'mel', 'vigas'], ['sol', 'mel', 'vigas'], ['estrelas', 'mel', 'vigas'], ['listras', 'mel', 'vigas'], ['banho', 'mel', 'vigas']];
  const acha = (l, k) => l.find(x => x[0] === k) || l[0];
  // ---- ferramentas de desenho ----
  const rnd = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const tom = (c, k) => { const m = k < 0 ? 0 : 255, a = Math.abs(k); return 'rgb(' + hex(c).map(v => Math.round(v + (m - v) * a)).join(',') + ')'; };
  const linha = (g, x0, y0, x1, y1, r, t = 1.2) => { const n = 4; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= n; i++) { const k = i / n; g.lineTo(x0 + (x1 - x0) * k + (i < n ? (r() - .5) * t : 0), y0 + (y1 - y0) * k + (i < n ? (r() - .5) * t : 0)); } g.stroke(); };
  const poli = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  // peça de madeira com veio e contorno (P = quatro cantos)
  function madeira(g, P, cor, r, lw = 2) {
    g.save(); poli(g, P); g.fillStyle = cor; g.fill(); g.clip(); const [a, b, c, d] = P, ho = Math.hypot(b[0] - a[0], b[1] - a[1]) >= Math.hypot(d[0] - a[0], d[1] - a[1]), n = 4;
    const m = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; g.strokeStyle = '#3b1d0a44'; g.lineWidth = 1;
    for (let i = 0; i < n; i++) { const k = (i + .3 + r() * .5) / n, p = ho ? m(a, d, k) : m(a, b, k), q = ho ? m(b, c, k) : m(d, c, k), u = r() * .4, v = .6 + r() * .4; linha(g, ...m(p, q, u), ...m(p, q, v), r, 3); }
    g.strokeStyle = '#ffffff3a'; g.lineWidth = 3; linha(g, ...a, ...(ho ? b : d), r, 0); g.restore(); poli(g, P); g.strokeStyle = TR; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke();
  }
  const estrela = (g, x, y, R, a = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? R * .46 : R, t = a + i * Math.PI / 5 - Math.PI / 2; g.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)); } g.closePath(); };
  const nuvem = (g, x, y, k) => { g.beginPath(); for (const [dx, dy, R] of [[-26, 4, 13], [-8, -7, 18], [14, -3, 15], [30, 5, 11]]) { g.moveTo(x + (dx + R) * k, y + dy * k); g.arc(x + dx * k, y + dy * k, R * k, 0, 7); } g.rect(x - 28 * k, y + 2 * k, 60 * k, 14 * k); g.fill(); };
  const FIG = {
    flor: (g, x, y, r, P) => { g.fillStyle = P[4]; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + 4.6 * Math.cos(i * 1.257), y + 4.6 * Math.sin(i * 1.257), 3.3, 0, 7); g.fill(); } g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); },
    estrela: (g, x, y, r, P, i) => { estrela(g, x, y, i % 2 ? 9 : 13, r() - .5); g.fillStyle = i % 2 ? P[7] : P[4]; g.fill(); g.strokeStyle = '#00000018'; g.lineWidth = 1; g.stroke(); },
    coracao: (g, x, y, r, P, i) => { const k = i % 2 ? .75 : 1.05; g.fillStyle = P[4]; g.beginPath(); g.moveTo(x, y + 9 * k); g.bezierCurveTo(x - 17 * k, y - 3 * k, x - 7 * k, y - 14 * k, x, y - 5 * k); g.bezierCurveTo(x + 7 * k, y - 14 * k, x + 17 * k, y - 3 * k, x, y + 9 * k); g.fill(); },
    bola: (g, x, y, r, P, i) => { g.fillStyle = i % 2 ? P[7] : P[4]; g.beginPath(); g.arc(x, y, 8.5, 0, 7); g.fill(); },
    nuvem: (g, x, y, r, P, i) => { g.fillStyle = '#ffffffd8'; nuvem(g, x, y, i % 2 ? .55 : .8); },
    arco: (g, x, y, r, P, i) => { if (i % 2) { g.fillStyle = '#f6c85f'; estrela(g, x, y, 6); g.fill(); return; } g.lineWidth = 4; ['#ef8a80', '#f7c76a', '#8fc9a0', '#8dbbe4'].forEach((c, j) => { g.strokeStyle = c; g.beginPath(); g.arc(x, y + 8, 19 - j * 4, Math.PI, 0); g.stroke(); }); },
    folha: (g, x, y, r, P, i) => { const a = (i % 2 ? -.6 : .6) + (r() - .5) * .3; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = P[4]; for (const [d, s] of [[-8, 1], [2, -1], [12, 1]]) { g.beginPath(); g.ellipse(s * 5, d - 4, 7, 3.6, -s * .7, 0, 7); g.fill(); } g.strokeStyle = P[4]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 16); g.lineTo(0, -14); g.stroke(); g.restore(); },
    espaco: (g, x, y, r, P, i) => { if (i % 5 === 2) { g.fillStyle = ['#f0a07c', '#8fd0c4', '#c9a6e6'][i % 3]; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.strokeStyle = '#ffffffaa'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, 20, 5, -.35, 0, 7); g.stroke(); return; } estrela(g, x, y, i % 2 ? 4 : 8, r()); g.fillStyle = i % 2 ? '#ffffffcc' : P[4]; g.fill(); },
    mar: (g, x, y, r, P, i) => { if (i % 3 === 1) { g.strokeStyle = '#ffffff99'; g.lineWidth = 2; for (const [a, b, R] of [[0, 0, 6], [10, -12, 4], [-5, -17, 3]]) { g.beginPath(); g.arc(x + a, y + b, R, 0, 7); g.stroke(); } return; } const e = i % 2 ? 1 : -1; g.fillStyle = i % 2 ? '#ffd873' : P[4]; g.beginPath(); g.ellipse(x, y, 14, 8, 0, 0, 7); g.fill(); poli(g, [[x - e * 11, y], [x - e * 23, y - 8], [x - e * 23, y + 8]]); g.fill(); g.fillStyle = '#2b2b2b'; g.beginPath(); g.arc(x + e * 7, y - 2, 1.7, 0, 7); g.fill(); },
  };
  function parede(g, P, x0, x1, y0, y1, r) {
    const [, , cor, tipo, c2, az, junta, c3] = P; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = cor; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (tipo === 'listra') { for (let x = x0 + 12, i = 0; x < x1; x += 27, i++) { g.fillStyle = i % 2 ? c3 : c2; g.fillRect(x, y0, i % 2 ? 12 : 5, y1 - y0); } }
    else if (tipo === 'xadrez') { g.fillStyle = c2 + '55'; for (let x = x0; x < x1; x += 52) g.fillRect(x, y0, 26, y1 - y0); for (let y = y0; y < y1; y += 52) g.fillRect(x0, y, x1 - x0, 26); }
    else if (tipo === 'tijolo') { for (let y = y0, i = 0; y < y1; y += 21, i++) for (let x = x0 - (i % 2) * 25 - 5; x < x1; x += 50) { g.fillStyle = tom(cor, (r() - .5) * .26); g.beginPath(); g.roundRect(x + 1.5, y + 1.5, 47, 18, 3); g.fill(); } g.globalCompositeOperation = 'destination-over'; g.globalCompositeOperation = 'source-over'; g.strokeStyle = c2; g.lineWidth = 3; for (let y = y0, i = 0; y < y1; y += 21, i++) { linha(g, x0, y, x1, y, r, 1); for (let x = x0 - (i % 2) * 25 - 5; x < x1; x += 50) linha(g, x, y, x, y + 21, r, .6); } }
    else if (tipo === 'tabua') { for (let x = x0; x < x1; x += 46) { g.fillStyle = tom(cor, (r() - .5) * .14); g.fillRect(x, y0, 46, y1 - y0); g.strokeStyle = c2 + '66'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { const X = x + 8 + r() * 30, Y = y0 + r() * 200; linha(g, X, Y, X + 2, Y + 90 + r() * 90, r, 4); } g.strokeStyle = c2; g.lineWidth = 2; linha(g, x, y0, x, y1, r, .8); } }
    else if (FIG[tipo]) { const dx = tipo === 'flor' ? 36 : tipo === 'bola' ? 46 : tipo === 'estrela' || tipo === 'espaco' ? 58 : 66, dy = dx * .82, solto = /estrela|espaco|mar|nuvem/.test(tipo) ? .42 : .08; let i = 0; for (let y = y0 + dy * .55, l = 0; y < y1; y += dy, l++) for (let x = x0 + (l % 2 ? dx : dx / 2); x < x1 + 20; x += dx) FIG[tipo](g, x + (r() - .5) * dx * solto, y + (r() - .5) * dy * solto, r, P, i++); }
    if (az) { const t = Math.round(y0 + (y1 - y0) * .6), q = 22; g.fillStyle = az; g.fillRect(x0, t, x1 - x0, y1 - t); for (let y = t + 8; y < y1; y += q) for (let x = x0; x < x1; x += q) { g.fillStyle = tom(az, (r() - .5) * .07); g.fillRect(x, y, q, q); } g.strokeStyle = junta; g.lineWidth = 1.3; for (let y = t + 8; y < y1; y += q) linha(g, x0, y, x1, y, r, .8); for (let x = x0; x < x1; x += q) linha(g, x, t + 8, x, y1, r, .6); g.fillStyle = tom(az, .35); g.fillRect(x0, t, x1 - x0, 8); g.strokeStyle = tom(junta, -.25); g.lineWidth = 1.6; linha(g, x0, t, x1, t, r, .8); linha(g, x0, t + 8, x1, t + 8, r, .8); }
    // sombra suave: embaixo do teto, nos cantos e luz no meio (aquarela)
    let d = g.createLinearGradient(0, y0, 0, y0 + 46); d.addColorStop(0, '#5a321a3d'); d.addColorStop(1, '#5a321a00'); g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, 46);
    d = g.createRadialGradient((x0 + x1) / 2, y0 + 130, 60, (x0 + x1) / 2, y0 + 150, (x1 - x0) * .62); d.addColorStop(0, '#fffbe626'); d.addColorStop(.6, '#fffbe600'); d.addColorStop(1, '#5a321a2e'); g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore();
  }
  const VX = W / 2, VY = -420; // linhas do chão quase retas: encontram a parede que divide sem formar triângulo
  const px = (x, y) => VX + (x - VX) * (y - VY) / (PE - VY);
  function chao(g, P, x0, x1, y0, y1, r) {
    const [, , tipo, cor, c2, c3] = P; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = cor; g.fillRect(x0, y0, x1 - x0, y1 - y0); const FY = [0, .13, .29, .49, .73, 1.02].map(k => y0 + (y1 - y0) * k);
    if (tipo === 'tabua') { const L = 62; for (let x = VX - Math.ceil((VX - x0) / L) * L - L / 2, i = 0; x < x1; x += L, i++) { const c = [0, ...[.18 + r() * .3, .6 + r() * .3], 1.02]; for (let j = 0; j < 3; j++) { const a = y0 + (y1 - y0) * c[j], b = y0 + (y1 - y0) * c[j + 1]; poli(g, [[px(x, a), a], [px(x + L, a), a], [px(x + L, b), b], [px(x, b), b]]); g.fillStyle = tom(cor, (r() - .5) * .1); g.fill(); g.strokeStyle = c2 + '70'; g.lineWidth = 1; for (let k = 0; k < 2; k++) { const X = x + 8 + r() * (L - 16), u = a + (b - a) * r() * .5, v = u + (b - a) * (.2 + r() * .3); linha(g, px(X, u), u, px(X, v), v, r, 1.4); } g.strokeStyle = c2; g.lineWidth = 1.8; linha(g, px(x, b), b, px(x + L, b), b, r, .6); } g.strokeStyle = c2; g.lineWidth = 2; linha(g, px(x, y0), y0, px(x, y1), y1, r, 1); } }
    else if (tipo === 'ladrilho') { const L = 74; for (let x = VX - Math.ceil((VX - x0) / L) * L, i = 0; x < x1; x += L, i++) for (let j = 0; j < 5; j++) { const a = FY[j], b = FY[j + 1]; poli(g, [[px(x, a), a], [px(x + L, a), a], [px(x + L, b), b], [px(x, b), b]]); g.fillStyle = tom((i + j) % 2 ? c3 : cor, (r() - .5) * .06); g.fill(); g.strokeStyle = c2; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = '#ffffff4d'; g.lineWidth = 2; linha(g, px(x, a) + 5, a + 4, px(x + L, a) - 14, a + 4, r, .6); } }
    else if (tipo === 'taco') { const L = 59; for (let x = VX - Math.ceil((VX - x0) / L) * L, i = 0; x < x1; x += L, i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) { const e = (i + j) % 2, a = e ? FY[j] : FY[j] + (FY[j + 1] - FY[j]) * k / 4, b = e ? FY[j + 1] : FY[j] + (FY[j + 1] - FY[j]) * (k + 1) / 4, u = e ? x + L * k / 4 : x, v = e ? x + L * (k + 1) / 4 : x + L; poli(g, [[px(u, a), a], [px(v, a), a], [px(v, b), b], [px(u, b), b]]); g.fillStyle = tom(cor, (r() - .5) * .22); g.fill(); g.strokeStyle = c2; g.lineWidth = 1.2; g.stroke(); } }
    else if (tipo === 'pedra') { for (let j = 0; j < 5; j++) { const a = FY[j], b = FY[j + 1]; let x = -160 + r() * 50; while (x < x1 + 160) { const L = 62 + r() * 66; const p = [[px(x, a) + 4, a + 3], [px(x + L, a) - 4, a + 2 + r() * 3], [px(x + L, b) - 4, b - 3], [px(x, b) + 4, b - 2 - r() * 3]]; poli(g, p); g.fillStyle = tom(cor, (r() - .5) * .2); g.fill(); g.strokeStyle = c2; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = g.fillStyle; x += L; } } }
    else { for (let i = 0; i < (tipo === 'grama' ? 900 : 1500); i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); g.strokeStyle = r() < .5 ? c2 + '88' : tom(cor, .25); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y - (tipo === 'grama' ? 5 + r() * 6 : 3)); g.stroke(); } if (tipo === 'grama') for (let i = 0; i < 26; i++) FIG.flor(g, x0 + r() * (x1 - x0), y0 + 12 + r() * (y1 - y0 - 16), r, ['', '', '', '', ['#fff', '#ffd2dd', '#ffe27a'][i % 3]]); }
    let d = g.createLinearGradient(0, y0, 0, y0 + 34); d.addColorStop(0, '#3b1d0a55'); d.addColorStop(1, '#3b1d0a00'); g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, 34); g.restore();
  }
  function teto(g, P, x0, x1, y0, y1, r) {
    const [, , tipo, cor, c2] = P, T = (x, y) => VX + (x - VX) * (1 + (y1 - y) / 150); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, tom(cor, .12)); d.addColorStop(1, tom(cor, -.08)); g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (tipo === 'forro') for (let x = VX - 13 * 42; x < x1 + 60; x += 42) { poli(g, [[T(x, y0), y0], [T(x + 42, y0), y0], [T(x + 42, y1), y1], [T(x, y1), y1]]); g.fillStyle = tom(cor, (r() - .5) * .14); g.fill(); g.strokeStyle = c2; g.lineWidth = 1.6; g.stroke(); }
    if (tipo === 'ceu') { g.fillStyle = '#ffffffd9'; for (let x = x0 + 60, i = 0; x < x1; x += 128, i++) nuvem(g, x, y0 + 30 + (i % 2) * 30, .8 + (i % 3) * .15); }
    if (tipo === 'noite') for (let i = 0; i < 46; i++) { estrela(g, x0 + r() * (x1 - x0), y0 + 6 + r() * (y1 - y0 - 12), i % 4 ? 3.4 : 7.5, r()); g.fillStyle = i % 4 ? '#ffffffcc' : '#ffe08a'; g.fill(); }
    if (tipo === 'viga') for (const x of [118, 354, 590, 826]) { g.fillStyle = '#5a321a30'; poli(g, [[T(x + 15, y0) + 8, y0], [T(x + 15, y0) + 22, y0], [T(x + 15, y1) + 9, y1], [T(x + 15, y1), y1]]); g.fill(); madeira(g, [[T(x - 15, y0), y0], [T(x + 15, y0), y0], [T(x + 15, y1), y1], [T(x - 15, y1), y1]], c2, r); }
    g.restore();
  }
  const corRoda = t => t[2] === 'viga' || t[2] === 'forro' ? t[4] : '#fffaf0';
  const MAD = '#8a4f27';
  // desenha um cômodo inteiro; i = qual (muda só o "acaso" do traço)
  function desenha(cv, esc, k, i, n) {
    cv.width = Math.round(W * esc); cv.height = Math.round(H * esc); const g = cv.getContext('2d'); g.scale(esc, esc); const r = rnd(97 + i * 131), P = acha(PAREDES, k[0]), C = acha(CHAOS, k[1]), T = acha(TETOS, k[2]);
    parede(g, P, 0, W, FUNDO, PE, r); teto(g, T, 0, W, 20, FUNDO - 10, r); chao(g, C, 0, W, PE, H, r);
    madeira(g, [[-9, FUNDO - 18], [W + 9, FUNDO - 18], [W + 9, FUNDO], [-9, FUNDO]], corRoda(T), r); // roda-teto
    madeira(g, [[-9, PE - 17], [W + 9, PE - 17], [W + 9, PE], [-9, PE]], /viga|forro/.test(T[2]) || P[3] === 'tijolo' ? MAD : '#fffaf0', r); // rodapé
    madeira(g, [[-9, -9], [W + 9, -9], [W + 9, 20], [-9, 20]], MAD, r, 2.5); // laje cortada
    // parede que divide (metade de cada lado do desenho): em cima é parede cortada; embaixo, o vão da porta aberto
    for (const e of [0, 1]) { const X = e ? W : 0, fora = e ? i === n - 1 : i === 0, S = fora ? 1.25 : 1, a = X - MEIA * S, b = X + MEIA * S;
      const alto = fora ? H + 9 : 222, l = e ? a - 26 : b; const d = g.createLinearGradient(l, 0, l + 26, 0); d.addColorStop(e ? 1 : 0, '#3b1d0a4a'); d.addColorStop(e ? 0 : 1, '#3b1d0a00'); g.fillStyle = d; g.fillRect(l, 20, 26, PE - 20);
      if (!fora) { madeira(g, [[X - 9, 214], [X + 9, 214], [X + 9, PE], [X - 9, PE]], '#74401d', r); // batente lá no fundo
        g.fillStyle = '#b67a40'; g.fillRect(X - 11, PE, 22, H - PE); g.strokeStyle = '#6b3f1c'; g.lineWidth = 1.6; for (const q of [-1, 1]) linha(g, X + q * 11, PE, X + q * 11, H, r, .5); madeira(g, [[X - 13, PE - 14], [X + 13, PE - 14], [X + 14, PE + 4], [X - 14, PE + 4]], '#8a4f27', r); } // soleira rente ao chão e pé do batente
      madeira(g, [[a, -9], [b, -9], [b, alto], [a, alto]], MAD, r, 2.5); if (!fora) madeira(g, [[a - 5, 208], [b + 5, 208], [b + 5, 226], [a - 5, 226]], '#a9672f', r, 2.2); }
  }
  // miniatura para o painel
  function mini(cv, qual, k) { cv.width = 120; cv.height = 84; const g = cv.getContext('2d'), r = rnd(7); if (qual === 0) { g.scale(.6, .6); g.translate(0, -FUNDO - 6); const P = acha(PAREDES, k); parede(g, P, 0, 200, P[5] ? FUNDO - 180 : FUNDO - 30, P[5] ? FUNDO + 260 * .6 : FUNDO + 170, r); } else if (qual === 1) { g.scale(.55, .55); g.translate(-VX + 109, -PE - 1); chao(g, acha(CHAOS, k), VX - 120, VX + 120, PE, H, r); } else { g.scale(.6, .86); g.translate(-VX - 18, -18); teto(g, acha(TETOS, k), VX - 100, VX + 240, 18, FUNDO - 10, r); } }
  return { W, H, poli, linha, FUNDO, PE, MEIA, PAREDES, CHAOS, TETOS, PADRAO, desenha, mini, madeira, parede, chao, teto, acha, rnd };
})();
