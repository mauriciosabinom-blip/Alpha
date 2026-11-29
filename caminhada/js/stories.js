/* =========================================================
   HISTÓRIAS ANIMADAS
   Cada quadro: scene() desenha o cenário, text é a narração,
   says são balões (alvo, fala, momento em ms) e run() coreografa.
   Elementos com data-in entram sincronizados; data-tap reage ao toque.
   ========================================================= */
const STORY_DATA = (() => {
  const { person: P, A: An, place: pl, enter: E, fx: F, sky, sun, moon, stars, cloud, drift, hill, ground, tree, palm, bush, flower, grass, water, rock, house, ark, rainbow, rain, rays, bigStar, stable, manger, city, stone, sparkle, glow, mix, lin } = ART;
  const anchor = (id, x, y) => `<rect id="${id}" x="${x - 1}" y="${y - 1}" width="2" height="2" fill="none"/>`;
  const sw = (s, x, y) => `<g class="swim" style="animation-duration:${s}s;animation-delay:-${x}s"><g transform="translate(0 ${y})">`;
  // colina que se repete (para cenários que deslizam)
  function loopHill(base, amp, period, c, dur) {
    let d = `M0,600 L0,${base}`; for (let x = 0; x <= 1440; x += 12) d += ` L${x},${(base + amp * Math.sin(x / period * Math.PI * 2)).toFixed(1)}`; d += ' L1440,600Z';
    return `<g class="slide" style="animation-duration:${dur}s"><path d="${d}" fill="${c}"/></g>`;
  }
  const notes = (x, y) => [0, 1, 2].map(i => `<g class="floatUp" style="animation-delay:-${i * 1.1}s"><g transform="translate(${x + i * 18} ${y})"><path d="M0,0 L0,-22 L12,-26 L12,-6" stroke="#5a3a8a" stroke-width="3" fill="none"/><ellipse cx="-4" cy="0" rx="5" ry="4" fill="#5a3a8a"/><ellipse cx="8" cy="-6" rx="5" ry="4" fill="#5a3a8a"/></g></g>`).join('');
  const heart = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="beat"><path d="M0,14 C-22,0 -20,-18 -8,-18 C-3,-18 0,-14 0,-10 C0,-14 3,-18 8,-18 C20,-18 22,0 0,14Z" fill="#ff5a6e"/></g></g>`;

  /* ---------- elenco ---------- */
  const C = {
    adao: o => P({ sprite: 'adao', male: true, skin: '#d9a27c', hair: '#4a2c1a', robe: '#8fbf5a', sleeve: '#d9a27c', sash: '#5f8f35', ...o }),
    eva: o => P({ sprite: 'eva', lashes: true, skin: '#e3b48e', hair: '#6a3a1e', hairStyle: 'long', robe: '#b9d771', sleeve: '#e3b48e', sash: '#e88fa0', ...o }),
    noe: o => P({ sprite: 'noe', skin: '#d2996f', hair: '#ece8e0', beard: '#f3efe8', longBeard: true, hairStyle: 'wrap', wrap: '#c9a66b', robe: '#8a6a4a', sash: '#b8432f', ...o }),
    filho: o => P({ sprite: 'filhos_noe', skin: '#c98f63', hair: '#3a2418', beard: '#3a2418', robe: '#5f86b8', sash: '#d9a22a', ...o }),
    esposa: o => P({ sprite: 'esposa_noe', lashes: true, skin: '#d8a27c', hair: '#5a3a22', veil: '#b46a8a', robe: '#d9c3a0', ...o }),
    daviV: o => P({ male: true, kid: true, skin: '#e3b48e', hair: '#8a3f1c', hairStyle: 'curly', robe: '#d9b26a', sash: '#7a4a28', ...o }),
    davi: o => P({ sprite: 'davi', male: true, kid: true, skin: '#e3b48e', hair: '#8a3f1c', hairStyle: 'curly', robe: '#d9b26a', sash: '#7a4a28', ...o }),
    golias: o => P({ sprite: 'golias', skin: '#c48a5e', hair: '#2a1a10', beard: '#2a1a10', robe: '#5d4c3a', armor: true, helmet: true, brow: 'angry', hold: 'spear', aR: 14, ...o }),
    saul: o => P({ sprite: 'saul', skin: '#d2996f', hair: '#2e1d12', beard: '#2e1d12', robe: '#6a3fa0', mantle: '#d9a22a', crown: true, ...o }),
    soldado: o => P({ sprite: 'soldadoisrael', skin: '#d2996f', hair: '#2e1d12', beard: '#3a2418', robe: '#8a4a3a', helmet: true, hold: 'spear', aR: 10, ...o }),
    mariaV: o => P({ lashes: true, skin: '#e3b48e', hair: '#3a2418', veil: '#3f73c9', robe: '#efe6d6', sash: '#3f73c9', ...o }),
    maria: o => P({ sprite: 'maria', lashes: true, skin: '#e3b48e', hair: '#3a2418', veil: '#3f73c9', robe: '#efe6d6', sash: '#3f73c9', ...o }),
    jose: o => P({ sprite: 'josepai', skin: '#d2996f', hair: '#5a3a22', beard: '#5a3a22', hairStyle: 'wrap', wrap: '#d8c3a5', band: '#8a5a34', robe: '#a0703f', sash: '#5a7a3a', ...o }),
    anjo: o => P({ sprite: 'gabriel', male: true, skin: '#f0c8a6', hair: '#e8c46a', hairStyle: 'short', robe: '#ffffff', sleeve: '#f3f6ff', sash: '#f2c14e', wings: true, glow: '#fff3b0', ...o }),
    pastor: o => P({ sprite: 'pastor', skin: '#c98f63', hair: '#3a2418', beard: '#4a2e1c', hairStyle: 'wrap', wrap: '#e3d2b0', robe: '#7a6a52', sash: '#a0522d', hold: 'staff', ...o }),
  };
  const day = (seed = 1) => sky('#7cc8f5', '#bfe6fb', '#e8f7ff') + drift(cloud(140, 90, .9), 46, seed * 3) + drift(cloud(560, 130, .7), 60, seed * 7);
  const night = (seed = 2) => sky('#0e1838', '#1f2d5c', '#34407a') + stars(48, seed, 0, 330);

  /* =========================================================
     1. A CRIAÇÃO
     ========================================================= */
  const criacao = {
    lesson: 'Deus fez tudo com amor — e fez você também, de um jeito único!',
    verse: { t: 'Deus olhou para tudo o que tinha feito, e tudo era muito bom.', ref: 'Gênesis 1:31' },
    talk: ['Qual parte da criação você mais gosta?', 'O que nós podemos fazer para cuidar do que Deus criou?'],
    panels: [
      {
        scene: () => (ART.bgImage('trevas') || sky('#05081a', '#0b1230', '#101a3e') + water(380, '#152450', '#070d22')) + stars(14, 9, 20, 340) +
          F('hover', glow(360, 300, 150, '#cfe3ff', .5) + `<circle cx="360" cy="300" r="10" fill="#eaf3ff" opacity=".8"/>`) +
          [[120, 200], [600, 160], [250, 110], [520, 260]].map(([x, y], i) => `<g data-tap="✨" style="cursor:pointer">${sparkle(x, y, 1.6, '#cfe3ff')}<circle cx="${x}" cy="${y}" r="24" fill="transparent"/></g>`).join('') + anchor('espirito', 360, 250),
        text: 'No começo de tudo não existia nada: só escuridão e águas profundas. Mas Deus já estava lá, e o seu Espírito pairava sobre as águas.',
        says: [['#espirito', 'Deus já estava aqui...', 1600]],
      },
      {
        label: 'Dia 1',
        scene: () => (ART.bgImage('trevas') || sky('#05081a', '#0b1230', '#101a3e') + water(380, '#152450', '#070d22')) +
          E('fade', 700, ART.bgImage('criacao') || sky('#ffe9a8', '#bfe6fb', '#8fd3ff'), 2000) +
          E('burst', 300, glow(360, 200, 360, '#fff6c2', .95) + rays(360, -30, '#fff3c0', 9, 620, 110), 1600) + anchor('voz', 360, 70),
        text: 'Então Deus disse: "Haja luz!" E a luz apareceu, brilhante e bonita. Deus chamou a luz de "dia" e a escuridão de "noite".',
        says: [['#voz', 'Haja luz!', 300, 0, 'voice']],
        run: a => a.sfx('shine', 300),
      },
      { label: 'Dias 2 e 3', scene: null, text: 'Deus separou o céu lá em cima das águas aqui embaixo. Depois juntou as águas no mar e fez aparecer a terra seca, cheia de plantas, flores e árvores com frutas.' },
      { label: 'Dia 4', scene: null, text: 'No quarto dia, Deus colocou no céu o sol para brilhar durante o dia, e a lua e as estrelas para iluminar a noite.' },
      {
        label: 'Dia 5',
        scene: () => (ART.bgImage('mar') || day(3) + sun(620, 90, 36) + water(250, '#64c4f0', '#16508f')) +
          [[100, 14, 0, 1.5], [150, 18, 6, 1.2], [70, 22, 11, 1.7], [190, 16, 3, 1]].map(([y, d, dl, sc], i) => `<g class="fly" style="animation-duration:${d}s;animation-delay:-${dl}s"><g transform="translate(-60 ${y}) scale(${sc})" data-tap="Piu piu!">${An.bird(['#ef7d4a', '#5a6fd6', '#e5484d', '#2f9a6a'][i])}<g transform="translate(40 18) scale(.8)">${An.bird(['#ef7d4a', '#5a6fd6', '#e5484d', '#2f9a6a'][i])}</g></g></g>`).join('') +
          [[60, 600, '#2f8f5a'], [120, 600, '#3fa86a'], [560, 600, '#2f8f5a'], [640, 600, '#47b273'], [330, 600, '#3fa86a']].map(([x, y, c], i) => `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${i}s"><path d="M${x},${y} C${x - 18},${y - 40} ${x + 18},${y - 70} ${x},${y - 110} C${x + 26},${y - 70} ${x - 6},${y - 40} ${x + 12},${y}Z" fill="${c}"/></g>`).join('') +
          `<g class="floatUp" style="animation-duration:5s"><circle cx="200" cy="560" r="6" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><circle cx="214" cy="530" r="4" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/></g>` +
          sw(13, 2, 340) + pl(An.fish('#ff8a3d'), -60, 0, 2, { noShadow: 1, tap: 'Blub blub!' }) + '</g></g>' +
          sw(17, 9, 440) + pl(An.fish('#ffd23f'), -60, 0, 1.6, { noShadow: 1, tap: 'Blub!' }) + '</g></g>' +
          sw(11, 5, 520) + pl(An.fish('#ff5a8a'), -60, 0, 2.2, { noShadow: 1, tap: 'Que água fresquinha!' }) + '</g></g>' +
          sw(20, 14, 400) + pl(An.fish('#7ad36a'), -60, 0, 1.4, { noShadow: 1, tap: 'Blub!' }) + '</g></g>' +
          sw(24, 4, 480) + pl(An.fish('#8a6cff'), -60, 0, 1.2, { noShadow: 1, tap: 'Oi!' }) + '</g></g>' +
          `<g id="pulo" opacity="0"><g transform="translate(470 320) rotate(-40) scale(1.6)">${An.fish('#3ea8ff')}</g></g>`,
        text: 'No quinto dia, Deus encheu o mar de peixes e o céu de passarinhos. Uns nadavam, outros voavam!',
        run: a => {
          const loop = () => { a.anim('#pulo', [{ opacity: 0, transform: 'translate(-80px,80px) rotate(0deg)' }, { opacity: 1, transform: 'translate(0px,-70px) rotate(40deg)', offset: .5 }, { opacity: 0, transform: 'translate(80px,80px) rotate(90deg)' }], { duration: 1500, easing: 'ease-in-out' }); a.sfx('splash', 1300); };
          a.at(900, loop); a.every(4200, loop);
        },
      },
      {
        label: 'Dia 6',
        scene: () => (ART.bgImage('campo') || day(5) + hill(400, 24, '#a6e07e', 6) + hill(450, 16, '#74c75e', 7, '#58ad4a') + grass(470, 3, '#5aae4a', 30) +
          tree(70, 430, .9, '#4caf50') + tree(650, 420, .8, '#43a047')) +
          E('pop', 200, pl(An.elephant(), 110, 510, 1.45, { id: 'elefante', tap: 'Fuuun!', sw: 50 })) +
          E('pop', 500, pl(An.giraffe(), 620, 500, 1.3, { id: 'girafa', flip: 1, tap: 'Daqui eu vejo tudo!' })) +
          E('pop', 800, pl(An.lion(), 190, 572, 1.3, { id: 'leao', tap: 'Rooooar!' })) +
          E('pop', 1100, pl(An.sheep(), 520, 578, 1.3, { flip: 1, tap: 'Mééé!', sw: 28 })) +
          E('pop', 1300, pl(An.rabbit(), 660, 586, 1.4, { flip: 1, tap: 'Pula, pula!', sw: 18 })) +
          E('rise', 1900, glow(365, 420, 170, '#fff3b0', .6) + pl(C.adao({ aL: 14, aR: 60, mouth: 'open' }), 310, 540, 1.5, { id: 'adao', tap: 'Obrigado, Deus!' }) + pl(C.eva({ aL: 60, aR: 12 }), 420, 542, 1.5, { id: 'eva', tap: 'Que lugar lindo!' }), 1200),
        text: 'No sexto dia, Deus fez todos os animais. E então fez o homem e a mulher, Adão e Eva, parecidos com Ele, para cuidarem de tudo com amor.',
        says: [['#eva', 'Que lugar lindo!', 3400]],
      },
      {
        label: 'Dia 7',
        scene: () => (ART.bgImage('descanso') || sky('#ff9e6b', '#ffc98f', '#ffe7bd') + sun(560, 390, 70) + hill(420, 22, '#c77a8f', 8, '#a35a74') + hill(470, 18, '#6f9a52', 9, '#557d3e') + grass(480, 9, '#557d3e') +
          palm(80, 500, 1.1) + tree(640, 490, .9, '#5b8f3e')) + flower(200, 560, '#ff6f91') + flower(520, 566, '#ffd23f') + flower(560, 556, '#ff9f43') +
          pl(C.adao({ sit: true, eyes: 'happy' }), 280, 540, 1.3, { tap: 'Como é bom descansar...' }) + pl(C.eva({ sit: true, eyes: 'happy' }), 370, 542, 1.3, { tap: 'Tudo é muito bom!' }) +
          pl(An.sheep(), 470, 560, 1, { flip: 1, tap: 'Zzz...', sw: 24 }) + E('pop', 1400, heart(325, 330, 1.4)) + anchor('voz', 360, 120),
        text: 'No sétimo dia, Deus descansou. Ele olhou para tudo o que tinha feito e viu que era muito bom!',
        says: [['#voz', 'Muito bom!', 1800, 0, 'voice']],
      },
    ],
  };
  // terra dos dias 2–3 (desenhada aqui para manter o gradiente com id próprio)
  criacao.panels[2].scene = () => {
    if (ART.bgImage('terra')) return ART.bgImage('mar') + E('fade', 500, ART.bgImage('terra'), 1800) +
      E('grow', 2100, flower(120, 560, '#ff6f91', 1.3) + flower(170, 580, '#ffd23f', 1.3) + flower(560, 566, '#8a6cff', 1.3) + flower(610, 586, '#ff9f43', 1.2) + bush(660, 590, .8) + bush(60, 592, .7)) +
      `<g data-tap="Que frutas gostosas!"><circle cx="560" cy="200" r="90" fill="transparent"/></g><g data-tap="Hum, que cheiro bom!"><circle cx="150" cy="560" r="70" fill="transparent"/></g>`;
    const g = lin('#93d86c', '#4f9a3a');
    return day(1) + water(330, '#5fc0ef', '#2273b8') +
      E('rise', 300, `<defs>${g.d}</defs><path d="M0,600 L0,330 C80,300 180,300 260,320 C340,338 410,362 470,404 C505,430 525,480 540,600Z" fill="${g.u}"/>`, 1300) +
      E('grow', 1300, tree(90, 360, .95, '#4caf50', '#ff4b4b')) + E('grow', 1600, tree(230, 352, .8, '#43a047', '#ffb020')) +
      E('grow', 1900, tree(150, 470, 1.15, '#5cbf60', '#ff6f91')) + E('grow', 2200, palm(380, 420, .9)) +
      E('grow', 2400, flower(260, 520, '#ff6f91', 1.2) + flower(300, 560, '#ffd23f', 1.2) + flower(60, 560, '#8a6cff', 1.2) + flower(350, 506, '#ff9f43', 1.1) + bush(450, 560, .9)) +
      `<g data-tap="Que frutas gostosas!"><circle cx="90" cy="270" r="60" fill="transparent"/></g><g data-tap="Hum, que cheiro bom!"><circle cx="150" cy="350" r="70" fill="transparent"/></g>`;
  };
  // dia 4: metade dia, metade noite
  criacao.panels[3].scene = () => {
    if (ART.bgImage('diaenoite')) return ART.bgImage('diaenoite') + E('pop', 600, glow(190, 150, 110, '#fff3b0', .55), 0) + E('pop', 1200, sparkle(560, 120, 1.5, '#fff') + sparkle(640, 200, 1.1, '#fff') + sparkle(470, 90, 1.2, '#fff')) +
      `<g data-tap="Bom dia!"><circle cx="190" cy="150" r="90" fill="transparent"/></g><g data-tap="Boa noite!"><circle cx="560" cy="130" r="70" fill="transparent"/></g>`;
    const g = lin('#8fd3ff', '#1a2350', 'h');
    return `<defs>${g.d}</defs><rect width="720" height="600" fill="${g.u}"/>` + (() => { const id = ART.nid('c'); return `<clipPath id="${id}"><rect x="372" y="0" width="348" height="420"/></clipPath><g clip-path="url(#${id})">${stars(44, 5, 20, 400)}</g>`; })() +
      E('rise', 300, sun(170, 170, 50), 1400) + E('drop', 900, moon(540, 150, 38), 1400) +
      `<g data-tap="Bom dia!"><circle cx="170" cy="170" r="70" fill="transparent"/></g><g data-tap="Boa noite!"><circle cx="540" cy="150" r="60" fill="transparent"/></g>` +
      hill(470, 26, '#5aa64a', 4, '#3d7a37') + (() => { const n = ART.linN([[0, '#101a3e', 0], [.45, '#101a3e', 0], [.62, '#101a3e', .5], [1, '#101a3e', .6]], 'h'); return `<defs>${n.d}</defs><rect y="380" width="720" height="220" fill="${n.u}"/>`; })();
  };

  /* =========================================================
     2. O JARDIM DO ÉDEN
     ========================================================= */
  const garden = (seed = 2) => ART.bgImage('jardim') || day(seed) + hill(380, 22, '#a6e07e', seed + 10) + `<path d="M0,470 C160,440 300,500 460,470 C560,452 640,470 720,460 L720,500 C640,510 560,492 460,512 C300,540 160,480 0,512Z" fill="#5fc0ef"/><path d="M40,486 q20,-6 40,0 M300,500 q20,-6 40,0 M560,478 q20,-6 40,0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>` +
    hill(520, 10, '#74c75e', seed + 11, '#58ad4a') + grass(530, seed, '#4f9a3a', 22);
  const eden = {
    lesson: 'Obedecer a Deus nos protege. E, mesmo quando erramos, o amor dele não acaba.',
    verse: { t: 'Deus prometeu que alguém nasceria para vencer a serpente e consertar tudo.', ref: 'Gênesis 3:15' },
    talk: ['Por que é importante obedecer a Deus e aos pais?', 'Quando a gente erra, o que podemos fazer?'],
    panels: [
      {
        scene: () => garden(2) + (ART.bgImage('jardim') ? '' : tree(70, 400, 1, '#4caf50', '#ff4b4b') + palm(660, 410, 1)) +
          pl(C.adao({ aR: 70, mouth: 'open' }), 170, 560, 1.3, { id: 'adao' }) +
          E('pop', 400, pl(An.elephant(), 330, 560, 1, { id: 'elefante', tap: 'Fuuun!', sw: 40, flip: 1 })) +
          E('pop', 900, pl(An.giraffe(), 470, 548, .95, { flip: 1, tap: 'Girafa! Gostei do nome.' })) +
          E('pop', 1400, pl(An.rabbit(), 590, 578, 1.2, { id: 'coelho', flip: 1, tap: 'Eu sou o coelho!', sw: 16 })) +
          E('pop', 1700, pl(An.sheep(), 640, 590, .9, { flip: 1, tap: 'Mééé!', sw: 22 })),
        text: 'Deus colocou Adão num jardim maravilhoso chamado Éden. Adão cuidava das plantas e deu um nome para cada animal.',
        says: [['#adao', 'Você vai se chamar... elefante!', 1200], ['#adao', 'E você... coelho!', 4200]],
      },
      {
        scene: () => garden(4) + (ART.bgImage('jardim') ? '' : tree(600, 410, 1.05, '#43a047', '#ffb020') + tree(90, 400, .9, '#5cbf60', '#ff6f91')) +
          flower(240, 590, '#ff6f91', 1.2) + flower(470, 592, '#ffd23f', 1.2) + flower(520, 588, '#8a6cff') +
          pl(C.adao({ aR: 30 }), 300, 570, 1.35, { id: 'adao', tap: 'Agora tenho companhia!' }) +
          E('rise', 700, pl(C.eva({ aL: 30 }), 410, 572, 1.35, { id: 'eva', tap: 'Vamos cuidar do jardim juntos!' }), 1100) +
          E('pop', 1900, heart(356, 330, 1.2)) + sparkle(250, 300, 1.2) + sparkle(470, 280, 1),
        text: 'Mas Deus viu que não era bom Adão ficar sozinho. Então fez Eva. Os dois ficaram muito felizes e cuidavam juntos do jardim.',
        says: [['#eva', 'Que jardim lindo!', 2400]],
      },
      {
        scene: () => garden(6) + E('fade', 200, rays(360, -20, '#fff3c0', 7, 520, 60), 1200) + anchor('voz', 360, 60) +
          (SPRITES.arvore ? pl(P({ sprite: 'arvore' }), 360, 548, 1, { id: 'arvore', tap: 'Este não pode!' }) + glow(360, 400, 150, '#ffe9a0', .35, 'pulse') : `<g transform="translate(360 520) scale(1.45)">${tree(0, 0, 1, '#2e8b57')}</g>` +
          [[-26, -84], [20, -98], [2, -122], [-10, -100], [28, -78]].map(([x, y], i) => `<g data-tap="Este não pode!" class="twinkleSlow" style="transform-origin:${360 + x * 1.45}px ${520 + y * 1.45}px;animation-delay:-${i * .5}s"><circle cx="${360 + x * 1.45}" cy="${520 + y * 1.45}" r="9" fill="#ffcf3a"/><circle cx="${360 + x * 1.45}" cy="${520 + y * 1.45}" r="16" fill="#ffe27a" opacity=".35"/></g>`).join('')) +
          pl(C.adao({ mouth: 'o' }), 160, 575, 1.15, { tap: 'Nós vamos obedecer!' }) + pl(C.eva({ mouth: 'o' }), 560, 575, 1.15, { tap: 'Tantas árvores para comer!' }),
        text: 'Deus deu muitas árvores para eles comerem. Só fez um pedido: "Não comam o fruto desta árvore, a do conhecimento do bem e do mal".',
        says: [['#voz', 'Comam de todas as árvores, menos desta.', 600, 0, 'voice']],
      },
      {
        scene: () => (ART.bgImage('jardim') ? ART.bgImage('jardim') + '<rect width="720" height="600" fill="#2a3a5a" opacity=".12"/>' : sky('#9fc7d8', '#d8e6d0') + hill(400, 20, '#8fbf6a', 12) + hill(520, 10, '#5f9a4a', 13) + grass(530, 4, '#4a8a3a')) +
          (SPRITES.arvore ? pl(P({ sprite: 'arvore' }), 470, 556, 1.05, { id: 'arvore' }) : `<g transform="translate(470 540) scale(1.5)">${tree(0, 0, 1, '#2e8b57')}</g>` +
          [[-26, -84], [20, -98], [2, -122]].map(([x, y]) => `<circle cx="${470 + x * 1.5}" cy="${540 + y * 1.5}" r="9" fill="#ffcf3a"/>`).join('')) +
          E('slideR', 400, pl(P({ sprite: 'serpente' }), 590, 592, 1.35, { id: 'serpente', tap: 'Ssssss...', sw: 60 }), 1200) +
          pl(C.eva({ brow: 'worried', mouth: 'flat', aR: 26 }), 250, 580, 1.4, { id: 'eva', tap: 'Não sei não...' }),
        text: 'Um dia, a serpente, que era muito esperta e mentirosa, chegou perto de Eva e tentou enganá-la.',
        says: [['#serpente', 'Será que Deus disse mesmo isso? Pode comer, não vai acontecer nada...', 1500], ['#eva', 'Hum... será?', 5200]],
      },
      {
        scene: () => (ART.bgImage('jardim') ? ART.bgImage('jardim') + '<rect width="720" height="600" fill="#1a2440" opacity=".42"/>' : sky('#6c7f9a', '#a9b6c4') + hill(420, 16, '#6f8f5a', 14) + grass(540, 5, '#4a6a3a') + tree(110, 470, 1, '#3f7a4a')) +
          pl(C.adao({ mouth: 'sad', brow: 'worried', aL: 40, aR: 40 }), 380, 560, 1.3, { id: 'adao', tap: 'Fomos desobedientes...' }) + pl(C.eva({ mouth: 'sad', brow: 'worried', aL: 40, aR: 40 }), 470, 562, 1.3, { id: 'eva', tap: 'Estou com vergonha.' }) +
          (ART.bgImage('jardim') ? '' : bush(330, 590, 1.6, '#4a8a4a') + bush(510, 592, 1.5, '#3f7f42')) +
          `<g transform="translate(250 590)"><circle r="10" fill="#ffcf3a"/><path d="M4,-9 a6,6 0 0 0 6,8" fill="#a9b6c4"/></g>`,
        text: 'Eva comeu o fruto e deu para Adão, que também comeu. Na mesma hora sentiram vergonha e foram se esconder atrás das plantas.',
        says: [['#eva', 'O que nós fizemos?', 1200]],
      },
      {
        scene: () => (ART.bgImage('descanso') || sky('#ff9e6b', '#ffc98f', '#ffe7bd') + sun(560, 360, 60) + rays(560, 360, '#ffe9b0', 9, 400, 300) + hill(430, 18, '#c77a8f', 15, '#a35a74') + hill(490, 12, '#7a9a52', 16, '#5f7d3e') + grass(500, 6, '#5f7d3e') +
          tree(60, 520, 1, '#4a7a3a') + palm(150, 520, .9)) +
          pl(C.adao({ robe: '#9a6a44', sleeve: '#9a6a44', aR: 20 }), 300, 560, 1.2, { id: 'adao' }) + pl(C.eva({ robe: '#b07a50', sleeve: '#b07a50', aL: 20 }), 370, 562, 1.2, { id: 'eva' }) + anchor('voz', 520, 120),
        text: 'Eles tiveram que sair do jardim. Mas Deus fez roupas para os dois e continuou amando cada um. E prometeu que um dia mandaria Alguém para vencer o mal: Jesus!',
        says: [['#voz', 'Eu vou mandar um Salvador.', 3200, 0, 'voice']],
        run: a => { a.walk('#adao', 160, 5200, 300); a.walk('#eva', 160, 5200, 300); },
      },
    ],
  };

  /* =========================================================
     3. A ARCA DE NOÉ
     ========================================================= */
  const noe = {
    lesson: 'Deus cuida de quem confia nele — e sempre cumpre o que promete.',
    verse: { t: 'Coloquei o meu arco nas nuvens: ele é o sinal da minha promessa.', ref: 'Gênesis 9:13' },
    talk: ['Por que Noé construiu a arca mesmo com gente rindo dele?', 'Qual promessa de Deus você conhece?'],
    panels: [
      {
        scene: () => (ART.bgImage('campo') ? ART.bgImage('campo') + rays(470, -20, '#fff3c0', 7, 560, 50) : sky('#8fb7d8', '#d7e6ef') + rays(470, -20, '#fff3c0', 7, 560, 50) + hill(420, 26, '#8fc06a', 21) + hill(500, 14, '#6aa24f', 22) + grass(510, 8, '#5a8f42') +
          house(150, 500, 1.1) + palm(620, 510, 1)) +
          pl(C.noe({ aR: 120, aL: 30, mouth: 'o' }), 380, 545, 1.35, { id: 'noe', tap: 'Eu confio em Deus!' }) + anchor('voz', 470, 70),
        text: 'Com o tempo, as pessoas esqueceram de Deus e faziam muitas coisas ruins. Mas Noé amava a Deus. Um dia Deus falou com ele.',
        says: [['#voz', 'Noé, construa uma arca bem grande!', 700, 0, 'voice'], ['#noe', 'Sim, Senhor!', 4200]],
      },
      {
        scene: () => (ART.bgImage('arca') ? ART.bgImage('arca') + `<g data-tap="Toc! Toc! Toc!"><rect x="230" y="60" width="330" height="330" fill="transparent"/></g>` : day(4) + hill(440, 18, '#9fcf74', 23) + ground(520, '#c9a66b') + grass(522, 9, '#8f9a4a', 14) +
          `<g data-tap="Toc! Toc! Toc!">${ark(390, 470, 1.2, { frame: 1 })}</g>` +
          `<g transform="translate(560 540) rotate(-8)"><rect x="-70" y="-8" width="140" height="12" rx="3" fill="#a87a4a"/></g>`) +
          pl(C.noe({ hold: 'hammer', cls: 'hammering' }), 170, 560, 1.3, { id: 'noe', tap: 'Toc! Toc! Toc!' }) +
          pl(C.filho({ aL: 60, aR: 60, mouth: 'open' }), 600, 565, 1.25, { tap: 'Falta pouco, pai!' }),
        text: 'Noé e os filhos trabalharam muito. Serraram, martelaram e passaram piche na arca. Algumas pessoas riam, mas Noé continuou obedecendo.',
        says: [['#noe', 'Vamos lá, mais uma tábua!', 1600]],
        run: a => a.every(520, () => a.sfx('tap'), 300, 8),
      },
      {
        scene: () => (ART.bgImage('arcapronta') || day(6) + hill(430, 20, '#9fcf74', 24) + ground(520, '#b9965a') +
          ark(250, 430, 1, { door: 1 }) + `<path d="M226,436 L290,436 L420,540 L370,540Z" fill="#8a5a34"/>`) +
          `<g id="fila">` +
          pl(An.elephant(), 570, 556, 1.1, { id: 'e1', flip: 1, sw: 46, tap: 'Fuuun!' }) + pl(An.elephant(), 690, 566, 1.05, { id: 'e2', flip: 1, sw: 44, tap: 'Fuuun!' }) +
          pl(An.giraffe(), 830, 556, .95, { id: 'g1', flip: 1, tap: 'Cabe a gente?' }) + pl(An.giraffe(), 930, 566, .92, { id: 'g2', flip: 1 }) +
          pl(An.lion(), 1040, 572, 1, { id: 'l1', flip: 1, tap: 'Roar!' }) + pl(An.sheep(), 1140, 576, 1.1, { id: 's1', flip: 1, sw: 26, tap: 'Mééé!' }) +
          `</g>` + pl(C.noe({ aL: 80, mouth: 'open' }), 110, 548, 1.1, { id: 'noe', tap: 'Entrem, entrem!' }),
        text: 'Então os animais chegaram, de dois em dois: elefantes, girafas, leões, ovelhas... Todos entraram na arca com a família de Noé.',
        says: [['#noe', 'De dois em dois, pessoal!', 1200]],
        run: a => { ['#e1', '#e2', '#g1', '#g2', '#l1', '#s1'].forEach((s, i) => a.walk(s, -380, 7000, 200 + i * 120)); },
      },
      {
        scene: () => (ART.bgImage('diluvio') ? ART.bgImage('diluvio') + `<g data-tap="Cabruum!" id="ceu"><rect width="720" height="260" fill="transparent"/></g>` + rain(90, 5) + `<g data-tap="Aqui dentro estamos seguros!"><rect x="250" y="280" width="240" height="160" fill="transparent"/></g>` : sky('#2b3550', '#47526e', '#5d6a86') + drift(cloud(140, 70, 1.4, '#58627c'), 30, 2) + drift(cloud(520, 90, 1.6, '#4c5670'), 36, 8) +
          `<g data-tap="Cabruum!" id="ceu"><rect width="720" height="260" fill="transparent"/></g>` + rain(90, 5) +
          `<g class="rock" style="transform-origin:360px 430px">${ark(360, 420, 1.05)}</g>` + water(430, '#3a6fa8', '#18375e')),
        text: 'Deus fechou a porta da arca. Então choveu quarenta dias e quarenta noites! A água cobriu tudo, mas dentro da arca todos estavam seguros.',
        run: a => { a.at(1200, () => a.flash()); a.every(5200, () => a.flash(), 1200); },
      },
      {
        scene: () => (ART.bgImage('arcacalma') ? ART.bgImage('arcacalma') + pl(C.noe({ aL: 120, mouth: 'open' }), 252, 345, .62, { id: 'noe', noShadow: 1 }) : sky('#9fd0ee', '#e6f5ff') + drift(cloud(160, 110, 1), 50, 1) + drift(cloud(560, 80, .8), 60, 4) +
          `<g class="bob" style="transform-origin:360px 420px">${ark(380, 430, 1)}</g>` + water(440, '#5fb6e6', '#2a6fb0') +
          pl(C.noe({ aL: 120, mouth: 'open' }), 330, 300, .8, { id: 'noe', noShadow: 1 })) +
          `<g id="pomba"><g transform="translate(-60 160) scale(1.5)">${An.dove({ olive: 1 })}</g></g>`,
        text: 'Quando a chuva parou, Noé soltou uma pomba. Ela voltou com uma folhinha de oliveira no bico: a terra estava secando!',
        says: [['#noe', 'Uma folha! Obrigado, Deus!', 3800]],
        run: a => a.anim('#pomba', [{ transform: 'translate(0px,0px)' }, { transform: 'translate(220px,-40px)', offset: .5 }, { transform: 'translate(360px,80px)' }], { duration: 3400, easing: 'ease-in-out', fill: 'forwards', delay: 300 }),
      },
      {
        scene: () => (ART.bgImage('arcoiris') || sky('#8fd3ff', '#e9f8ff') + `<g style="--d:.8s">${rainbow(360, 420, 330, 16)}</g>` +
          hill(380, 30, '#a9b9a0', 25, '#8a9a82') + ark(560, 380, .55) + hill(470, 16, '#9fd474', 26) + grass(490, 2, '#5aae4a', 30)) + anchor('voz', 360, 110) +
          pl(C.noe({ aL: 125, aR: 125, mouth: 'grin' }), 300, 540, 1.25, { id: 'noe', tap: 'Glória a Deus!' }) + pl(C.esposa({ aR: 40 }), 380, 545, 1.2, { tap: 'Que lindo!' }) +
          pl(An.elephant(), 120, 560, .8, { tap: 'Fuuun!', sw: 36 }) + pl(An.giraffe(), 560, 560, .75, { flip: 1, tap: 'Que cores!' }) + pl(An.sheep(), 470, 580, .8, { flip: 1, tap: 'Mééé!', sw: 22 }) + pl(An.lion(), 650, 586, .7, { flip: 1, tap: 'Roar!' }),
        text: 'Todos saíram da arca e agradeceram a Deus. E Deus colocou um arco-íris no céu como sinal da sua promessa.',
        says: [['#voz', 'Nunca mais mandarei um dilúvio assim. Prometo!', 2600, 0, 'voice']],
        run: a => a.sfx('shine', 800),
      },
    ],
  };

  /* =========================================================
     4. DAVI E GOLIAS
     ========================================================= */
  const valley = (s = 30) => ART.bgImage('vale') || day(s) + hill(360, 30, '#c9b77e', s, '#b29d62') + `<path d="M0,600 L0,420 C120,400 220,460 360,470 C500,480 600,420 720,410 L720,600Z" fill="#a9b56a"/>` + grass(560, s, '#7a8f3e', 18);
  const davi = {
    lesson: 'Com Deus, a coragem não depende do tamanho.',
    verse: { t: 'Eu vou contra você em nome do Senhor.', ref: '1 Samuel 17:45' },
    talk: ['Qual é um "gigante" (um medo) que você tem?', 'Como Deus pode te ajudar a ter coragem?'],
    panels: [
      {
        scene: () => (ART.bgImage('campo') || day(8) + hill(400, 30, '#b9df86', 31) + hill(480, 18, '#8fc86a', 32, '#74b058') + grass(500, 10, '#5f9a4a', 30) + tree(620, 470, .8, '#5f9a4a')) +
          pl(C.davi({ hold: 'staff', mouth: 'open' }), 300, 540, 1.5, { id: 'davi', tap: 'Eu amo cantar para Deus!' }) + notes(350, 300) +
          pl(An.sheep(), 120, 520, .95, { tap: 'Mééé!', sw: 24 }) + pl(An.sheep(), 470, 560, 1.1, { flip: 1, tap: 'Mééé!', sw: 24 }) + pl(An.sheep(), 580, 530, .85, { flip: 1, tap: 'Mé!', sw: 22 }) + pl(An.sheep(), 200, 580, 1, { tap: 'Méééé!', sw: 24 }),
        text: 'Davi era o filho mais novo de Jessé. Ele cuidava das ovelhas do pai, protegia o rebanho e cantava louvores a Deus nos campos.',
        says: [['#davi', 'O Senhor é o meu pastor!', 1200]],
      },
      {
        scene: () => valley(33) +
          [[60, 400], [130, 410], [200, 404]].map(([x, y], i) => pl(C.soldado({ mouth: 'o', brow: 'worried', robe: ['#8a4a3a', '#6a5a8a', '#4a6a5a'][i] }), x, y, .72, { tap: ['Socorro!', 'Que medo!', 'Ele é enorme!'][i] })).join('') +
          `<g class="stomp">${pl(C.golias({ mouth: 'open' }), 510, 560, 2.05, { id: 'golias', sw: 44, tap: 'Hahaha!' })}</g>` +
          [[680, 460], [640, 440]].map(([x, y]) => pl(C.soldado({ robe: '#6d5a44', brow: 'angry', skin: '#c48a5e' }), x, y, .6, {})).join(''),
        text: 'O exército de Israel estava em guerra com os filisteus. Todo dia, um gigante chamado Golias gritava desafios, e todos os soldados tremiam de medo.',
        says: [['#golias', 'Mandem alguém para lutar comigo!', 900]],
        run: a => a.sfx('boom', 900),
      },
      {
        scene: () => (ART.bgImage('tenda') || `<rect width="720" height="600" fill="#e9d2a6"/><path d="M0,0 L360,-40 L720,0 L720,600 L0,600Z" fill="#dcc08e"/>` + [100, 240, 380, 520, 660].map(x => `<path d="M${x},0 L${x - 30},600" stroke="#c9aa76" stroke-width="3" opacity=".6"/>`).join('')) +
          (ART.bgImage('tenda') ? '' : `<rect x="0" y="520" width="720" height="80" fill="#b8925a"/>`) + pl(C.saul({ aR: 60, mouth: 'flat', brow: 'worried' }), 180, 560, 1.4, { id: 'saul', tap: 'Que menino corajoso!' }) +
          `<g class="wobble" style="transform-origin:470px 560px">${pl(SPRITES.davi_armadura ? P({ sprite: 'davi_armadura' }) : C.daviV({ armor: true, helmet: true, mouth: 'o', brow: 'worried', aL: 30, aR: 30 }), 470, 560, 1.55, { id: 'davi', tap: 'Não consigo nem andar!' })}</g>`,
        text: 'Davi disse ao rei Saul: "Eu vou lutar! Deus me livrou do leão e do urso, e vai me livrar desse gigante também." Saul emprestou sua armadura, mas era grande demais!',
        says: [['#saul', 'Você é só um menino...', 900], ['#davi', 'Isso é pesado demais! Vou como estou.', 4200]],
      },
      {
        scene: () => (ART.bgImage('rio') || day(9) + hill(380, 20, '#b9cf86', 34) + `<path d="M0,470 C200,440 420,520 720,470 L720,540 C420,590 200,520 0,540Z" fill="#6cc0e8"/><path d="M60,494 q20,-6 40,0 M380,520 q20,-6 40,0 M600,500 q20,-6 40,0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".65"/>`) +
          ground(540, '#a9b56a') + rock(90, 500, 1.2) + rock(640, 510, 1) +
          pl(C.davi({ aR: 40, mouth: 'smile' }), 250, 580, 1.5, { id: 'davi', tap: 'Cinco pedrinhas lisas!' }) +
          [[360, 548], [395, 556], [430, 546], [462, 558], [496, 550]].map(([x, y], i) => E('pop', 500 + i * 450, `<g data-tap="${i + 1}!">${stone(x, y, 11)}</g>`)).join(''),
        text: 'Davi foi até o riacho e escolheu cinco pedras bem lisinhas. Guardou na bolsa de pastor, pegou sua funda e foi enfrentar o gigante.',
        says: [['#davi', 'Uma, duas, três, quatro, cinco!', 2900]],
        run: a => { for (let i = 0; i < 5; i++) a.sfx('pop', 500 + i * 450); },
      },
      {
        scene: () => valley(35) +
          pl(C.davi({ hold: 'sling', aR: 150, mouth: 'flat', brow: 'angry' }), 170, 520, 1.4, { id: 'davi' }) +
          pl(C.golias({ mouth: 'grin' }), 540, 520, 2, { id: 'golias', sw: 44 }) +
          `<g id="pedra" opacity="0">${stone(0, 0, 7)}</g>`,
        text: 'Golias riu de Davi. Mas Davi respondeu com coragem, girou a funda e... zuuum! A pedra acertou bem na testa do gigante, e ele caiu no chão!',
        says: [['#davi', 'Você vem com espada e lança, mas eu venho em nome do Senhor!', 700]],
        run: a => {
          a.at(4300, () => a.q('#davi .person')?.classList.add('slinging'));
          a.at(5600, () => { a.q('#davi .person')?.classList.remove('slinging'); a.sfx('whoosh'); const h = a.q('#davi .armR') ? a.pt('#davi .armR', .5, 0) : a.pt('#davi .person', .88, .84), g = a.pt('#golias .person', .5, .17); a.anim('#pedra', [{ opacity: 1, transform: `translate(${h.x}px,${h.y}px)` }, { opacity: 1, transform: `translate(${(h.x + g.x) / 2}px,${Math.min(h.y, g.y) - 90}px)`, offset: .5 }, { opacity: 1, transform: `translate(${g.x}px,${g.y}px)` }], { duration: 650, easing: 'linear', fill: 'forwards' }); });
          a.at(6250, () => { a.flash('#fff'); a.sfx('boom'); a.q('#pedra').style.display = 'none'; a.anim('#golias', [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-6deg)', offset: .2 }, { transform: 'rotate(84deg)' }], { duration: 1100, easing: 'cubic-bezier(.55,0,.9,.4)', fill: 'forwards' }); });
          a.at(7300, () => a.shake());
        },
      },
      {
        scene: () => (ART.bgImage('vale') || day(10) + sun(600, 120, 44) + hill(420, 26, '#b9cf86', 36) + grass(500, 11, '#7a8f3e', 24) + `<path d="M0,600 L0,500 C200,480 520,510 720,490 L720,600Z" fill="#a9b56a"/>`) +
          [[80, 520, '#8a4a3a'], [580, 520, '#6a5a8a'], [660, 540, '#4a6a5a'], [150, 540, '#8a6a3a']].map(([x, y, c], i) => pl(C.soldado({ robe: c, aL: 125, aR: 125, hold: '', mouth: 'grin', cls: 'cheer' }), x, y, .9, { tap: 'Viva!' })).join('') +
          pl(C.davi({ aL: 125, aR: 125, mouth: 'grin', cls: 'cheer' }), 360, 560, 1.6, { id: 'davi', tap: 'Deus me ajudou!' }),
        text: 'Os soldados de Israel gritaram de alegria! Todos viram que Deus estava com Davi. Anos depois, aquele menino pastor se tornou rei.',
        says: [['#davi', 'A vitória é do Senhor!', 1000]],
        run: a => a.sfx('cheer', 300),
      },
    ],
  };

  /* =========================================================
     5. O NASCIMENTO DE JESUS
     ========================================================= */
  const marySeated = o => SPRITES.burro ? `<g transform="translate(30 0)">${An.donkey()}</g><g transform="translate(-34 6) scale(.9)">${C.maria({})}</g>` : `${An.donkey()}<g transform="translate(-4 -40) scale(.8)">${C.mariaV({ sit: true, ...o })}</g>`;
  const nascimento = {
    lesson: 'Jesus é o maior presente que Deus deu ao mundo.',
    verse: { t: 'Hoje nasceu para vocês o Salvador, que é Cristo, o Senhor.', ref: 'Lucas 2:11' },
    talk: ['Por que você acha que Jesus nasceu num lugar tão simples?', 'Para quem você quer contar essa boa notícia?'],
    panels: [
      {
        scene: () => (ART.bgImage('casa') || `<rect width="720" height="600" fill="#f0dcb4"/><rect x="0" y="470" width="720" height="130" fill="#c9a26e"/><path d="M0,470 L720,470" stroke="#a9814f" stroke-width="5"/>` +
          `<path d="M470,120 L470,300 L620,300 L620,120 Q545,60 470,120Z" fill="#9fd0ee"/><path d="M470,120 L470,300 L620,300 L620,120 Q545,60 470,120Z" stroke="#a9814f" stroke-width="10" fill="none"/>` +
          `<g transform="translate(130 470)"><rect x="-40" y="-60" width="80" height="60" fill="#a0703f"/><path d="M-30,-60 Q0,-90 30,-60" fill="#c98b45"/></g>`) +
          pl(C.maria({ mouth: 'o', aL: 20, aR: 30 }), 230, 540, 1.4, { id: 'maria', tap: 'Eu confio em Deus.' }) +
          E('fade', 600, pl(C.anjo({ aR: 70 }), 480, 470, 1.35, { id: 'anjo', noShadow: 1, tap: 'Deus está com você!' }), 1400),
        text: 'Na cidade de Nazaré morava uma moça chamada Maria. Um dia, o anjo Gabriel apareceu para ela com uma notícia incrível.',
        says: [['#anjo', 'Não tenha medo, Maria! Você vai ter um filho e vai chamá-lo de Jesus.', 1500], ['#maria', 'Eu sou serva do Senhor.', 6800]],
        run: a => a.sfx('shine', 600),
      },
      {
        scene: () => (ART.bgImage('noite') || sky('#1a2350', '#3b3f7a', '#7a5a8a') + stars(40, 11, 0, 260) + moon(600, 90, 26) +
          loopHill(380, 18, 360, '#4a3f6a', 40) + loopHill(450, 14, 240, '#6a4f6a', 26) + `<rect x="0" y="500" width="720" height="100" fill="#8a6a5a"/>` + loopHill(500, 4, 120, '#8a6a5a', 14) +
          `<g class="slide" style="animation-duration:14s">${[100, 520, 820, 1240].map(x => `<g transform="translate(${x} 0)">${palm(0, 520, .9)}</g>`).join('')}</g>`) +
          pl(marySeated({ mouth: 'smile' }), 300, 560, 1.45, { id: 'maria', tap: 'Falta muito, José?' }) +
          pl(C.jose({ hold: 'staff' }), 470, 562, 1.3, { id: 'jose', tap: 'Já estamos chegando!' }),
        text: 'Maria ia se casar com José. Os dois precisaram viajar até a cidade de Belém. Foi uma viagem longa, de muitos dias!',
        says: [['#jose', 'Belém já está perto!', 2200]],
        run: a => { a.q('#maria .hop')?.classList.add('walking'); a.q('#jose .hop')?.classList.add('walking'); },
      },
      {
        scene: () => (ART.bgImage('cidadeNoite') ? ART.bgImage('cidadeNoite') + glow(600, 420, 130, '#ffcf7a', .35) + pl(P({ sprite: 'homem' }), 600, 560, 1.25, { id: 'dono', tap: 'Está tudo cheio!' }) : night(12) + `<g opacity=".9">${city(470, '#6a5a7a', 3)}</g>` + `<rect x="0" y="470" width="720" height="130" fill="#5a4a52"/>` +
          `<rect x="400" y="200" width="320" height="300" fill="#c9a77a"/><rect x="392" y="190" width="336" height="14" fill="#a9855a"/>` +
          `<path d="M500,500 L500,340 Q550,300 600,340 L600,500Z" fill="#ffcf7a"/>` + glow(550, 330, 120, '#ffcf7a', .5) +
          `<rect x="640" y="260" width="50" height="50" rx="4" fill="#ffcf7a"/>` +
          pl(P({ skin: '#c98f63', hair: '#2a1a10', beard: '#2a1a10', robe: '#a04a3a', sash: '#d9a22a', mouth: 'flat', aR: 60 }), 550, 500, 1.15, { id: 'dono', noShadow: 1, tap: 'Está tudo cheio!' })) +
          pl(marySeated({ mouth: 'flat', brow: 'worried' }), 170, 560, 1.3, { id: 'maria' }) + pl(C.jose({ hold: 'staff', mouth: 'o', brow: 'worried', aL: 70 }), 330, 562, 1.3, { id: 'jose', tap: 'Por favor...' }),
        text: 'Belém estava lotada de gente. José bateu de porta em porta, mas não havia lugar para eles na hospedaria.',
        says: [['#jose', 'Tem lugar para nós?', 900], ['#dono', 'Desculpem, está tudo cheio!', 3000], ['#dono', 'Mas tem um estábulo ali atrás...', 6000]],
      },
      {
        scene: () => (ART.bgImage('estabulo') || night(13) + bigStar(360, 70, 18) + `<rect x="0" y="500" width="720" height="100" fill="#4a3a3a"/>` + stable(360, 530, 1.25)) +
          `<g transform="translate(0 0)">${glow(370, 470, 160, '#ffd98a', .55, 'pulse')}</g>` +
          pl(An.ox(), 150, 540, .95, { tap: 'Muuu!', sw: 36 }) + pl(An.donkey(), 590, 540, .95, { flip: 1, tap: 'Ióóó!', sw: 32 }) +
          pl(C.maria({ sit: true, eyes: 'happy', aL: 40, aR: 40 }), 270, 532, 1.15, { id: 'maria', tap: 'Meu filhinho...' }) +
          `<g data-tap="Jesus nasceu!">${pl(P({ sprite: 'bebe' }), 370, 546, 1.25, { noShadow: 1 })}</g>` +
          pl(C.jose({ hold: 'staff', eyes: 'happy' }), 470, 536, 1.2, { id: 'jose', tap: 'Obrigado, Deus!' }),
        text: 'Ali, num estábulo simples, nasceu Jesus, o Filho de Deus. Maria o enrolou em panos e o deitou numa manjedoura, onde os animais comiam.',
        says: [['#maria', 'Jesus...', 2200]],
        run: a => a.sfx('shine', 400),
      },
      {
        scene: () => (ART.bgImage('pastores') || night(14) + hill(430, 22, '#2f3f5a', 37, '#253248') + `<rect x="0" y="500" width="720" height="100" fill="#26324a"/>`) +
          [[110, 150], [600, 130], [230, 90], [500, 210], [650, 260]].map(([x, y], i) => E('pop', 2400 + i * 260, pl(C.anjo({ glowR: 50, aL: 140, aR: 140 }), x, y, .32, { noShadow: 1 }))).join('') +
          E('drop', 300, `<g class="hover">${pl(C.anjo({ aL: 120, aR: 120, mouth: 'open' }), 360, 330, 1.15, { id: 'anjo', noShadow: 1, tap: 'Uma grande alegria!' })}</g>`, 1400) +
          pl(C.pastor({ mouth: 'o', aL: 40 }), 130, 560, 1.15, { tap: 'Uau!' }) + pl(C.pastor({ mouth: 'o', robe: '#8a5a3a', wrap: '#c9b48a', hold: '', aL: 120, aR: 120 }), 560, 560, 1.15, { tap: 'Vamos até Belém!' }) +
          pl(An.sheep(), 250, 580, .8, { tap: 'Mééé!', sw: 22 }) + pl(An.sheep(), 440, 586, .75, { flip: 1, tap: 'Mé!', sw: 22 }) + pl(An.sheep(), 660, 590, .7, { flip: 1, tap: 'Mééé!', sw: 20 }),
        text: 'Nos campos, pastores cuidavam das ovelhas. De repente, um anjo apareceu e disse: "Não tenham medo! Hoje nasceu o Salvador!" E muitos anjos cantaram juntos.',
        says: [['#anjo', 'Hoje nasceu o Salvador!', 1200], ['#anjo', 'Glória a Deus nas alturas!', 5200]],
        run: a => { a.sfx('shine', 300); a.sfx('choir', 4800); },
      },
      {
        scene: () => (ART.bgImage('estabulo') || night(15) + bigStar(360, 70, 18) + `<rect x="0" y="500" width="720" height="100" fill="#4a3a3a"/>` + stable(360, 530, 1.25)) + glow(370, 470, 170, '#ffd98a', .6, 'pulse') +
          pl(C.maria({ sit: true, eyes: 'happy' }), 300, 532, 1.1, { tap: 'Ele é o Salvador.' }) + `<g data-tap="Jesus!">${pl(P({ sprite: 'bebe' }), 380, 546, 1.2, { noShadow: 1 })}</g>` + pl(C.jose({ hold: 'staff' }), 470, 536, 1.15, { id: 'jose', tap: 'Bem-vindos!' }) +
          pl(C.pastor({ sit: true, eyes: 'happy', hold: '' }), 150, 560, 1.1, { tap: 'Tudo como o anjo disse!' }) + pl(C.pastor({ sit: true, robe: '#8a5a3a', wrap: '#c9b48a', hold: '' }), 590, 560, 1.1, { tap: 'Vou contar para todo mundo!' }) +
          pl(An.sheep(), 70, 590, .8, { tap: 'Mééé!', sw: 22 }) + pl(An.sheep(), 670, 592, .75, { flip: 1, tap: 'Mé!', sw: 22 }),
        text: 'Os pastores correram até Belém e encontraram o bebê, do jeitinho que o anjo tinha falado. Depois saíram contando para todo mundo e louvando a Deus!',
        says: [['#jose', 'Entrem, venham ver!', 1100]],
      },
    ],
  };

  return { criacao, eden, noe, davi, nascimento };
})();
