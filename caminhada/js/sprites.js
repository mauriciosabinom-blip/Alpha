/* =========================================================
   SPRITES — personagens ilustrados (imagens geradas no estilo 3D)
   Quando um personagem tem imagem, ela substitui o desenho vetorial.
   h = altura na cena (mesma escala dos personagens desenhados)
   poses: alt = pose que alterna sozinha; side = de lado (ao caminhar)
   face = rostinho que aparece no balão quando ele fala
   ========================================================= */
const SPRITES = {
  jesus: { src: 'img/chars/jesus_frente.webp', w: 494, hh: 838, h: 170, alt: { src: 'img/chars/jesus_acenando.webp', w: 275, hh: 660, h: 166 }, side: { src: 'img/chars/jesus_lado.webp', w: 193, hh: 626, h: 170 }, face: 'img/jesus/falando.webp', faceThumb: 'img/jesus/sorriso.webp' },
  jesus12: { src: 'img/chars/jesus12.webp', w: 250, hh: 711, h: 138 },
  adao: { src: 'img/chars/adao.webp', w: 258, hh: 710, h: 168 },
  eva: { src: 'img/chars/eva.webp', w: 300, hh: 955, h: 164 },
  bebe: { src: 'img/chars/bebe.webp', w: 509, hh: 745, h: 74 },
};

(() => {
  const vector = ART.person;
  const img = (p, cls, extra = '') => { const w = p.h * p.w / p.hh; return `<image class="${cls}" href="${p.src}" x="${(-w / 2).toFixed(1)}" y="${-p.h}" width="${w.toFixed(1)}" height="${p.h}" preserveAspectRatio="xMidYMax meet"${extra}/>`; };
  function sprite(o) {
    const s = SPRITES[o.sprite];
    let inner = img(s, 'sp-main');
    if (s.alt) inner = `<g class="sp-swap">${img(s, 'sp-a')}${img(s.alt, 'sp-b')}</g>`;
    if (s.side) inner += img(s.side, 'sp-side');
    return `<g class="person sprite${s.side ? ' has-side' : ''} ${o.cls || ''}"${s.face ? ` data-face="${s.face}"` : ''}><g class="breathe">${inner}</g></g>`;
  }
  ART.person = o => (o && o.sprite && SPRITES[o.sprite]) ? sprite(o) : vector(o);
  ART.spriteHead = id => { const s = SPRITES[id]; return s && s.faceThumb; };
})();
