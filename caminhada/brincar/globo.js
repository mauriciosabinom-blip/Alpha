/* globo.js — troca de mundo com um globo 3D (projeção ortográfica desenhada pixel a pixel num canvas).
   GLOBO.gira({ de: 0|180, para: 180|360, aoMeio(), aoFim() })
   1) a câmera se afasta da ilha (zoom reverso), 2) o globo gira até o outro mundo, 3) a câmera mergulha na ilha nova.
   Textura: img/globo.webp (equirretangular; histórias em 0°, Meu Mundo em 180°) — feita por brincar_imgtool/globo_textura.js */
(function () {
  const IMG = 'img/globo.webp?v=1';
  let tex = null, TW = 0, TH = 0, LK = null, LKN = 0;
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

  async function gira({ de = 0, para = 180, titulo = '', aoMeio, aoFim, som }) {
    await pronto; if (!tex) { aoMeio && aoMeio(); aoFim && aoFim(); return; } tabela();
    const raiz = document.createElement('div'); raiz.id = 'globo';
    raiz.innerHTML = '<div class="estrelas"></div><canvas></canvas><div class="gtit"></div>'; document.body.appendChild(raiz);
    const cv = raiz.querySelector('canvas'), tit = raiz.querySelector('.gtit'); tit.textContent = titulo;
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), px = new Uint32Array(img.data.buffer);
    const Rp = Math.min(W, H) * .44, Rg = W / 1.75 * 1.1; // pequeno (globo inteiro) e grande (ilha enchendo a tela)
    const cx = W / 2, cy = H / 2, N = LKN;
    const T1 = 1050, T2 = 1750, T3 = 1050, TOT = T1 + T2 + T3; let meio = false;
    function desenha(R, lon, ycen) {
      px.fill(0); const rr = R * R, off = Math.round(((lon / 360) % 1 + 1) % 1 * TW), cyy = ycen;
      const y0 = Math.max(0, Math.floor(cyy - R)), y1 = Math.min(H - 1, Math.ceil(cyy + R)), kN = N / (2 * R);
      for (let y = y0; y <= y1; y++) { const dy = y + .5 - cyy, w = Math.sqrt(Math.max(0, rr - dy * dy)); if (!w) continue;
        const x0 = Math.max(0, Math.floor(cx - w)), x1 = Math.min(W - 1, Math.ceil(cx + w)); const j = Math.min(N - 1, Math.max(0, ((dy + R) * kN) | 0)), row = j * N, base = y * W;
        for (let x = x0; x <= x1; x++) { const i = ((x + .5 - cx + R) * kN) | 0; if (i < 0 || i >= N) continue; const k = row + i; if (!LK.dentro[k]) continue;
          let u = (LK.u[k] + off + TW / 2) % TW; if (u < 0) u += TW; const t = tex[LK.v[k] * TW + u], l = LK.luz[k];
          px[base + x] = 0xff000000 | ((((t >> 16) & 255) * l >> 8) << 16) | ((((t >> 8) & 255) * l >> 8) << 8) | ((t & 255) * l >> 8); } }
      g.putImageData(img, 0, 0);
      // atmosfera: brilho azul na borda
      const at = g.createRadialGradient(cx, cyy, R * .9, cx, cyy, R * 1.16); at.addColorStop(0, 'rgba(140,215,255,0)'); at.addColorStop(.45, 'rgba(140,215,255,.55)'); at.addColorStop(1, 'rgba(140,215,255,0)');
      g.fillStyle = at; g.beginPath(); g.arc(cx, cyy, R * 1.16, 0, 7); g.fill();
    }
    let t0 = 0;
    const passo = now => {
      if (!t0) t0 = now; const t = now - t0; let R, lon;
      if (t < T1) { const e = ease(t / T1); R = Rg * Math.pow(Rp / Rg, e); lon = de; }
      else if (t < T1 + T2) { const e = ease((t - T1) / T2); R = Rp * (1 - .06 * Math.sin(e * Math.PI)); lon = de + (para - de) * e;
        if (!meio && e > .5) { meio = true; aoMeio && aoMeio(); } }
      else { const e = ease(Math.min(1, (t - T1 - T2) / T3)); R = Rp * Math.pow(Rg / Rp, e); lon = para; }
      tit.classList.toggle('on', t > T1 * .6 && t < T1 + T2 + T3 * .3);
      desenha(R, lon, cy);
      if (t > TOT - 260) raiz.classList.remove('on');
      if (t < TOT) requestAnimationFrame(passo); else { raiz.remove(); aoFim && aoFim(); }
    };
    desenha(Rg, de, cy); requestAnimationFrame(() => { raiz.classList.add('on'); requestAnimationFrame(passo); });
    if (som) try { som(); } catch { }
  }
  window.GLOBO = { gira, pronto };
})();
