/* globo.js — troca de mundo com um globo 3D (projeção ortográfica desenhada pixel a pixel num canvas).
   GLOBO.gira({ de: 0|180, para: 180|360, aoMeio(), aoFim() })
   1) a câmera se afasta da ilha (zoom reverso), 2) o globo gira até o outro mundo, 3) a câmera mergulha na ilha nova.
   Textura: img/globo.webp (equirretangular; histórias em 0°, Meu Mundo em 180°) — feita por brincar_imgtool/globo_textura.js */
(function () {
  const IMG = 'img/globo.webp?v=1';
  const SF0 = Math.sin(14 * Math.PI / 180); let tex = null, TW = 0, TH = 0, LK = null, LKN = 0;
  const pronto = new Promise(res => { const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'); c.width = TW = im.naturalWidth; c.height = TH = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); tex = new Uint32Array(g.getImageData(0, 0, TW, TH).data.buffer); res(); };
    im.onerror = () => res(); im.src = IMG; });
  // tabela do disco unitário: para cada ponto, linha da textura, deslocamento de coluna e luz (vista um pouco de cima)
  function tabela() {
    if (LK) return; LKN = 640; const N = LKN, F0 = 14 * Math.PI / 180, s0 = Math.sin(F0), c0 = Math.cos(F0);
    LK = { v: new Uint16Array(N * N), u: new Int16Array(N * N), luz: new Uint8Array(N * N), dentro: new Uint8Array(N * N) };
    const L = [-.45, .42, .79]; const ln = Math.hypot(...L); L[0] /= ln; L[1] /= ln; L[2] /= ln;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + .5) / N * 2 - 1, y = 1 - (j + .5) / N * 2, r2 = x * x + y * y, k = j * N + i; if (r2 >= 1) continue;
      const z = Math.sqrt(1 - r2), rho = Math.sqrt(r2), c = Math.asin(Math.min(1, rho));
      const lat = rho < 1e-9 ? F0 : Math.asin(Math.cos(c) * s0 + y * Math.sin(c) * c0 / rho);
      const dl = Math.atan2(x * Math.sin(c), rho * Math.cos(c) * c0 - y * Math.sin(c) * s0);
      LK.v[k] = Math.min(TH - 1, Math.max(0, Math.round((.5 - lat / Math.PI) * TH)));
      LK.u[k] = Math.round(dl / (2 * Math.PI) * TW);
      const d = Math.max(0, x * L[0] + y * L[1] + z * L[2]); LK.luz[k] = Math.round(255 * Math.min(1.08, .38 + .72 * d) / 1.08); LK.dentro[k] = 1; }
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const css = document.createElement('style'); css.textContent = `
#globo { position: fixed; inset: 0; z-index: 9900; overflow: hidden; pointer-events: all; opacity: 0; transition: opacity .25s;
  background: radial-gradient(ellipse at 50% 55%, #23407e 0%, #101b44 55%, #060a22 100%); }
#globo.on { opacity: 1; }
#globo .estrelas { position: absolute; inset: -10%; background-image: radial-gradient(1.6px 1.6px at 12% 18%, #fff, transparent), radial-gradient(1.2px 1.2px at 32% 72%, #fff, transparent), radial-gradient(2px 2px at 58% 12%, #fffbe0, transparent), radial-gradient(1.4px 1.4px at 82% 38%, #fff, transparent), radial-gradient(1.2px 1.2px at 70% 84%, #dff, transparent), radial-gradient(1.8px 1.8px at 22% 48%, #fff, transparent), radial-gradient(1.2px 1.2px at 90% 66%, #fff, transparent), radial-gradient(1.5px 1.5px at 45% 90%, #fff, transparent), radial-gradient(1.3px 1.3px at 6% 86%, #fff, transparent), radial-gradient(1.7px 1.7px at 50% 40%, #ffe, transparent);
  background-size: 340px 260px; animation: gbbrilha 2.4s ease-in-out infinite alternate; }
@keyframes gbbrilha { from { opacity: .55; } to { opacity: 1; } }
#globo canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
#globo .gtit { position: absolute; left: 50%; bottom: 7%; transform: translateX(-50%); color: #fff; font-weight: 900; font-size: clamp(18px, 3.4vw, 30px); text-shadow: 0 3px 0 #0006, 0 0 18px #7fd8ff; white-space: nowrap; opacity: 0; transition: opacity .4s; letter-spacing: .02em; }
#globo .gtit.on { opacity: 1; }`;
  document.head.appendChild(css);

  async function gira({ de = 0, para = 180, titulo = '', aoMeio, aoFim, som, deRect, paraRect }) {
    await pronto; if (!tex) { aoMeio && aoMeio(); aoFim && aoFim(); return; } tabela();
    const raiz = document.createElement('div'); raiz.id = 'globo';
    raiz.innerHTML = '<div class="estrelas"></div><canvas></canvas><div class="gtit"></div>'; document.body.appendChild(raiz);
    const cv = raiz.querySelector('canvas'), tit = raiz.querySelector('.gtit'); tit.textContent = titulo;
    const dpr = Math.min(1.25, devicePixelRatio || 1);
    const W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), px = new Uint32Array(img.data.buffer);
    const Rp = Math.min(W, H) * .44, N = LKN;
    // mapa plano na tela (retângulo em px do canvas) -> a ilha da textura cobre o miolo dele (corte de 7% x 6% em cada borda)
    const PW = 780 / 2048 * TW, PH = 440 / 1024 * TH, FX = .86, FY = .88;
    const caixa = r => r ? { x: r.left * dpr, y: r.top * dpr, w: r.width * dpr, h: r.height * dpr } : { x: W * .1, y: H * .1, w: W * .8, h: H * .8 };
    let A = caixa(deRect), B = null;
    const raioMapa = c => c.w * FX / (PW / TW * 2 * Math.PI); // mesma escala no centro: px por radiano do mapa plano = raio do globo
    const T1 = 1150, T2 = 1700, T3 = 1150, TOT = T1 + T2 + T3; let meio = false;
    // f = 1: o canvas mostra o MAPA PLANO exatamente onde ele está na tela; f = 0: globo. No meio, cada pixel mistura as duas posições na textura.
    function desenha(R, lon, gx, gy, f, M) {
      px.fill(0); const off = Math.round(((lon / 360) % 1 + 1) % 1 * TW), uc = off + TW / 2, kN = N / (2 * R), rr = R * R;
      const ky = PH / (FY * M.h), kx = PW / (FX * M.w), mcx = M.x + M.w / 2, mcy = M.y + M.h / 2, af = Math.round(255 * f), g1 = 1 - f;
      const plano = f > .001;
      const y0 = plano ? 0 : Math.max(0, Math.floor(gy - R)), y1 = plano ? H - 1 : Math.min(H - 1, Math.ceil(gy + R));
      for (let y = y0; y <= y1; y++) {
        const dy = y + .5 - gy, w = rr - dy * dy > 0 ? Math.sqrt(rr - dy * dy) : -1, base = y * W, vf = TH / 2 + (y + .5 - mcy) * ky;
        const j = ((dy + R) * kN) | 0, row = j * N, dentroY = w > 0 && j >= 0 && j < N;
        const x0 = plano ? 0 : Math.max(0, Math.floor(gx - w)), x1 = plano ? W - 1 : Math.min(W - 1, Math.ceil(gx + w));
        if (!plano && !dentroY) continue;
        for (let x = x0; x <= x1; x++) {
          let k = -1; if (dentroY) { const i = ((x + .5 - gx + R) * kN) | 0; if (i >= 0 && i < N && LK.dentro[row + i]) k = row + i; }
          let ur, v, l, a;
          if (k >= 0) { const uf = (x + .5 - mcx) * kx; ur = LK.u[k] * g1 + uf * f; v = LK.v[k] * g1 + vf * f; l = LK.luz[k] * g1 + 255 * f; a = 255; }
          else if (plano) { ur = (x + .5 - mcx) * kx; v = vf; l = 255; a = af; if (!a) continue; }
          else continue;
          let u = Math.round(uc + ur) % TW; if (u < 0) u += TW; let vi = v | 0; if (vi < 0) vi = 0; else if (vi >= TH) vi = TH - 1;
          const t = tex[vi * TW + u];
          px[base + x] = (a << 24 >>> 0) | ((((t >> 16) & 255) * l >> 8) << 16) | ((((t >> 8) & 255) * l >> 8) << 8) | ((t & 255) * l >> 8); } }
      g.putImageData(img, 0, 0);
      if (g1 > .02) { // atmosfera: brilho azul na borda
        const at = g.createRadialGradient(gx, gy, R * .9, gx, gy, R * 1.16); at.addColorStop(0, 'rgba(140,215,255,0)'); at.addColorStop(.45, 'rgba(140,215,255,' + (.55 * g1).toFixed(3) + ')'); at.addColorStop(1, 'rgba(140,215,255,0)');
        g.fillStyle = at; g.beginPath(); g.arc(gx, gy, R * 1.16, 0, 7); g.fill(); }
    }
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // zoom: e = 0 no mapa plano, e = 1 no globo inteiro no meio da tela
    function zoom(e, lon, M) {
      const Rm = raioMapa(M), R = Rm * Math.pow(Rp / Rm, e), f = 1 - sm(0, .62, e);
      const gx = (M.x + M.w / 2) * (1 - e) + W / 2 * e, gy = (M.y + M.h / 2 - R * SF0) * (1 - e) + H / 2 * e; // ilha (lat 0) no centro do mapa
      desenha(R, lon, gx, gy, f, M);
    }
    let t0 = 0;
    const passo = now => {
      if (!t0) t0 = now; const fixo = window.__globoT, t = fixo != null ? fixo : now - t0; // __globoT: congela num instante (só p/ testes)
      if (t < T1) zoom(ease(t / T1), de, A);
      else if (t < T1 + T2) { const e = ease((t - T1) / T2); const R = Rp * (1 - .06 * Math.sin(e * Math.PI));
        if (!meio && e > .5) { meio = true; aoMeio && aoMeio(); }
        desenha(R, de + (para - de) * e, W / 2, H / 2, 0, A); }
      else { if (!B) B = caixa(paraRect && paraRect()); zoom(1 - ease(Math.min(1, (t - T1 - T2) / T3)), para, B); }
      tit.classList.toggle('on', t > T1 * .6 && t < T1 + T2 + T3 * .3);
      if (t > TOT - 240 && fixo == null) raiz.classList.remove('on');
      if (t < TOT || fixo != null) requestAnimationFrame(passo); else { raiz.remove(); aoFim && aoFim(); }
    };
    zoom(0, de, A); requestAnimationFrame(() => { raiz.classList.add('on'); requestAnimationFrame(passo); });
    if (som) try { som(); } catch { }
  }
  window.GLOBO = { gira, pronto };
})();
