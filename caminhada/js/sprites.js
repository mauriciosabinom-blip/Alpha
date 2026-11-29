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
  serpente: { src: 'img/chars/serpente.webp', w: 644, hh: 770, h: 120 },
  noe: { src: 'img/chars/noe.webp', w: 363, hh: 473, h: 168 },
  esposa_noe: { src: 'img/chars/esposa_noe.webp', w: 152, hh: 479, h: 160 },
  filhos_noe: { src: 'img/chars/filhos_noe.webp', w: 394, hh: 434, h: 166 },
  construtores: { src: 'img/chars/construtores.webp', w: 360, hh: 446, h: 166 },
  abraao: { src: 'img/chars/abraao.webp', w: 220, hh: 341, h: 168 },
  sara: { src: 'img/chars/sara.webp', w: 151, hh: 341, h: 158 },
  isaque: { src: 'img/chars/isaque.webp', w: 136, hh: 328, h: 112 },
  jaco: { src: 'img/chars/jaco.webp', w: 174, hh: 343, h: 166 },
  jose: { src: 'img/chars/jose.webp', w: 150, hh: 346, h: 150 },
  josegov: { src: 'img/chars/jose_gov.webp', w: 133, hh: 351, h: 166 },
  farao: { src: 'img/chars/farao.webp', w: 434, hh: 900, h: 168 },
  cestinho: { src: 'img/chars/cestinho.webp', w: 620, hh: 535, h: 70 },
  miria: { src: 'img/chars/miria.webp', w: 363, hh: 900, h: 118 },
  princesa: { src: 'img/chars/princesa.webp', w: 423, hh: 900, h: 162 },
  irmaos: { src: 'img/chars/irmaos.webp', w: 330, hh: 307, h: 160 },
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

/* cenários ilustrados (fundos) */
const BGS = { jardim: 'img/bg/jardim.webp', campo: 'img/bg/campo.webp' };
ART.bgImage = key => BGS[key] ? `<image href="${BGS[key]}" x="-52" y="-8" width="824" height="616" preserveAspectRatio="xMidYMid slice"/><rect width="720" height="600" fill="url(#bgfade)" opacity="0"/>` : null;
