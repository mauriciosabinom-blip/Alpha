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
  /* --- novos (Gemini, 29/11) --- */
  arvore: { src: 'img/chars/arvore.webp', w: 491, hh: 720, h: 250 },
  peixe: { src: 'img/chars/peixe.webp', w: 843, hh: 653, h: 46 },
  coelho: { src: 'img/chars/coelho.webp', w: 464, hh: 720, h: 60 },
  pomba: { src: 'img/chars/pomba.webp', w: 792, hh: 651, h: 50 },
  passaro: { src: 'img/chars/passaro.webp', w: 900, hh: 617, h: 40 },
  peixegrande: { src: 'img/chars/peixegrande.webp', w: 900, hh: 468, h: 120 },
  ovelha: { src: 'img/chars/ovelha.webp', w: 707, hh: 696, h: 72 },
  leao: { src: 'img/chars/leao.webp', w: 866, hh: 720, h: 80 },
  elefante: { src: 'img/chars/elefante.webp', w: 797, hh: 698, h: 88 },
  girafa: { src: 'img/chars/girafa.webp', w: 504, hh: 720, h: 168 },
  burro: { src: 'img/chars/burro.webp', w: 636, hh: 720, h: 92 },
  boi: { src: 'img/chars/boi.webp', w: 830, hh: 700, h: 84 },
  soldadoisrael: { src: 'img/chars/soldadoisrael.webp', w: 403, hh: 720, h: 168 },
  davi_armadura: { src: 'img/chars/davi_armadura.webp', w: 514, hh: 720, h: 128 },
  davi: { src: 'img/chars/davi.webp', w: 287, hh: 703, h: 132 },
  moises: { src: 'img/chars/moises.webp', w: 328, hh: 680, h: 170 },
  homem: { src: 'img/chars/homem.webp', w: 310, hh: 710, h: 166 },
  rei: { src: 'img/chars/rei.webp', w: 287, hh: 709, h: 168 },
  maria: { src: 'img/chars/maria.webp', w: 286, hh: 699, h: 156 },
  josepai: { src: 'img/chars/josepai.webp', w: 345, hh: 701, h: 166 },
  saul: { src: 'img/chars/saul.webp', w: 443, hh: 687, h: 174 },
  rute: { src: 'img/chars/rute.webp', w: 371, hh: 699, h: 156 },
  elias: { src: 'img/chars/elias.webp', w: 392, hh: 709, h: 170 },
  gabriel: { src: 'img/chars/gabriel.webp', w: 657, hh: 700, h: 176 },
  golias: { src: 'img/chars/golias.webp', w: 450, hh: 690, h: 205 },
  daniel: { src: 'img/chars/daniel.webp', w: 282, hh: 691, h: 166 },
  sansao: { src: 'img/chars/sansao.webp', w: 371, hh: 700, h: 172 },
  mago: { src: 'img/chars/mago.webp', w: 309, hh: 708, h: 164 },
  zaqueu: { src: 'img/chars/zaqueu.webp', w: 315, hh: 691, h: 120 },
  joao: { src: 'img/chars/joao.webp', w: 276, hh: 712, h: 164 },
  pastor: { src: 'img/chars/pastor.webp', w: 437, hh: 703, h: 164 },
  menino: { src: 'img/chars/menino.webp', w: 296, hh: 712, h: 108 },
  mulher: { src: 'img/chars/mulher.webp', w: 230, hh: 709, h: 156 },
  jonas: { src: 'img/chars/jonas.webp', w: 237, hh: 699, h: 164 },
  soldado: { src: 'img/chars/soldado.webp', w: 367, hh: 713, h: 170 },
  paulo: { src: 'img/chars/paulo.webp', w: 321, hh: 693, h: 166 },
  pedro: { src: 'img/chars/pedro.webp', w: 426, hh: 707, h: 170 },
  samuel: { src: 'img/chars/samuel.webp', w: 260, hh: 703, h: 112 },
  ester: { src: 'img/chars/ester.webp', w: 356, hh: 701, h: 158 },
  batista: { src: 'img/chars/batista.webp', w: 331, hh: 701, h: 168 },
  menina: { src: 'img/chars/menina.webp', w: 258, hh: 693, h: 104 },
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
  /* animais ilustrados no lugar dos desenhos (mesma altura aproximada, olhando para a direita) */
  const ANIM = { sheep: 'ovelha', lion: 'leao', elephant: 'elefante', giraffe: 'girafa', donkey: 'burro', ox: 'boi' };
  ANIM.rabbit = 'coelho';
  /* peixes e aves: centralizados como os desenhos; peixe muda de cor conforme a cor pedida */
  const hueOf = c => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(c || ''); if (!m) return 0; const [r, g, b] = m.slice(1).map(x => parseInt(x, 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(h * 60 + 360) % 360; };
  const centered = (n, dy, extra = '') => `<g class="sprite animal"${extra}><g transform="translate(0 ${dy})">${img(SPRITES[n], 'sp-main')}</g></g>`;
  [['fish', 'peixe'], ['dove', 'pomba'], ['bird', 'passaro']].forEach(([k, n]) => {
    const orig = ART.A[k];
    ART.A[k] = (a, ...rest) => {
      if (!SPRITES[n] || (a && a.vector)) return orig(a, ...rest);
      const h = SPRITES[n].h;
      if (k === 'fish') { const rot = (hueOf(a || '#ff8a3d') - 22 + 360) % 360; return centered(n, h / 2 - 2, rot > 8 ? ` style="filter:hue-rotate(${rot}deg)"` : ''); }
      return centered(n, h / 2 - (k === 'dove' ? 9 : 6));
    };
  });
  Object.entries(ANIM).forEach(([k, n]) => { const orig = ART.A[k]; ART.A[k] = (o = {}) => SPRITES[n] && !o.vector ? `<g class="sprite animal"><g class="breathe">${img(SPRITES[n], 'sp-main')}</g></g>` : orig(o); });
  ART.spriteHead = id => { const s = SPRITES[id]; return s && s.faceThumb; };
})();

/* cenários ilustrados (fundos) */
const BGS = { trevas: 'img/bg/trevas.webp', terra: 'img/bg/terra.webp', diaenoite: 'img/bg/diaenoite.webp', descanso: 'img/bg/descanso.webp', arcapronta: 'img/bg/arcapronta.webp', diluvio: 'img/bg/diluvio.webp', arcacalma: 'img/bg/arcacalma.webp', tenda: 'img/bg/tenda.webp', arca: 'img/bg/arca.webp', arcoiris: 'img/bg/arcoiris.webp', barco: 'img/bg/barco.webp', campo: 'img/bg/campo.webp', casa: 'img/bg/casa.webp', ceu: 'img/bg/ceu.webp', cidade: 'img/bg/cidade.webp', cidadeNoite: 'img/bg/cidadeNoite.webp', cova: 'img/bg/cova.webp', criacao: 'img/bg/criacao.webp', deserto: 'img/bg/deserto.webp', egito: 'img/bg/egito.webp', estabulo: 'img/bg/estabulo.webp', fogo: 'img/bg/fogo.webp', jardim: 'img/bg/jardim.webp', mar: 'img/bg/mar.webp', monte: 'img/bg/monte.webp', muralha: 'img/bg/muralha.webp', noite: 'img/bg/noite.webp', palacio: 'img/bg/palacio.webp', pastores: 'img/bg/pastores.webp', praia: 'img/bg/praia.webp', prisao: 'img/bg/prisao.webp', rio: 'img/bg/rio.webp', tempestade: 'img/bg/tempestade.webp', templo: 'img/bg/templo.webp', trigal: 'img/bg/trigal.webp', vale: 'img/bg/vale.webp' };
ART.bgImage = key => BGS[key] ? `<image href="${BGS[key]}" x="-52" y="-8" width="824" height="616" preserveAspectRatio="xMidYMid slice"/><rect width="720" height="600" fill="url(#bgfade)" opacity="0"/>` : null;
