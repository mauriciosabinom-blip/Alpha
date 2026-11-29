/* =========================================================
   HISTÓRIAS EM QUADRINHOS — as demais 48 histórias
   Cada quadro: [cenário, elenco, narração, falas, extras]
   elenco: nomes separados por espaço; sinais: ^ braços pra cima, ! surpreso,
   ~ triste, * feliz, > apontando, _ sentado, # orando
   extras: 'i' mostra o símbolo da história em destaque
   ========================================================= */
(() => {
  const { person: P0, A: An, place: pl, enter: E, sky, sun, moon, stars, cloud, drift, hill, ground, tree, palm, bush, flower, grass, water, rock, house, rain, rays, bigStar, city, glow, mix, lin, linN, sparkle, rng } = ART;
  const P = o => ART.person(o);
  const day = s => sky('#7cc8f5', '#bfe6fb', '#e8f7ff') + drift(cloud(140, 90, .9), 46, s) + drift(cloud(560, 130, .7), 60, s * 2);
  const night = s => sky('#0e1838', '#1f2d5c', '#34407a') + stars(48, s, 0, 330);
  const dunes = s => hill(420, 22, '#f0cf8a', s, '#e6bd70') + hill(480, 14, '#e2b86a', s + 1, '#d4a556');
  const pyramid = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90,0 L0,-110 L90,0Z" fill="#e8b96a"/><path d="M0,-110 L90,0 L36,0Z" fill="#c99547"/></g>`;
  const column = (x, c = '#e8d6a8') => `<rect x="${x - 22}" y="60" width="44" height="440" fill="${c}"/><rect x="${x - 14}" y="60" width="10" height="440" fill="#fff" opacity=".25"/><rect x="${x - 30}" y="44" width="60" height="20" fill="${mix(c, -.12)}"/><rect x="${x - 30}" y="494" width="60" height="16" fill="${mix(c, -.12)}"/>`;
  const boat = (x, y, s, sail = true) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-170,-40 L170,-40 Q150,20 110,30 L-110,30 Q-150,20 -170,-40Z" fill="#9c6537"/><path d="M-170,-40 L170,-40" stroke="#c48a52" stroke-width="6"/>${[0, 1, 2].map(i => `<path d="M-160,${-26 + i * 16} Q0,${-20 + i * 16} 160,${-26 + i * 16}" stroke="#5a351b" stroke-width="2" fill="none" opacity=".4"/>`).join('')}${sail ? `<path d="M0,-40 L0,-250" stroke="#7a4a28" stroke-width="7"/><path d="M6,-240 Q90,-150 6,-60Z" fill="#f5efe2"/>` : ''}</g>`;

  /* ---------- cenários ---------- */
  const SC = {
    campo: s => day(s) + hill(400, 24, '#a6e07e', s) + hill(460, 14, '#74c75e', s + 1, '#58ad4a') + grass(480, s, '#4f9a3a', 24) + tree(70, 440, .8, '#4caf50') + tree(660, 430, .7, '#43a047'),
    jardim: s => day(s) + hill(400, 20, '#a6e07e', s) + hill(470, 10, '#74c75e', s + 1) + grass(480, s, '#4f9a3a') + tree(80, 440, .9, '#4caf50', '#ff4b4b') + palm(650, 450, .9) + flower(140, 560, '#ff6f91') + flower(600, 570, '#ffd23f'),
    deserto: s => sky('#8fd3ff', '#ffe9c4') + sun(600, 110, 40) + dunes(s) + ground(500, '#e2b86a') + palm(70, 470, .9),
    egito: s => sky('#8fd3ff', '#ffe9c4') + sun(620, 100, 36) + pyramid(150, 420, 1.3) + pyramid(330, 430, .9) + dunes(s) + ground(500, '#e2b86a') + palm(660, 480, .9),
    noite: s => night(s) + moon(600, 90, 26) + hill(430, 22, '#2f3f5a', s, '#253248') + ground(500, '#26324a'),
    praia: s => day(s) + water(300, '#5fc0ef', '#2273b8') + `<path d="M0,470 C200,450 520,480 720,455 L720,600 L0,600Z" fill="#ecd29a"/><path d="M0,470 C200,450 520,480 720,455" stroke="#fff" stroke-width="5" opacity=".6" fill="none"/>`,
    mar: s => day(s) + water(330, '#5fc0ef', '#1d63a8'),
    rio: s => day(s) + hill(390, 20, '#a6e07e', s) + `<path d="M0,450 C200,420 420,500 720,450 L720,520 C420,570 200,500 0,530Z" fill="#5fc0ef"/><path d="M60,480 q20,-6 40,0 M380,505 q20,-6 40,0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>` + ground(530, '#8fc06a') + grass(532, s, '#5a8f42', 18),
    cidade: s => day(s) + `<g opacity=".95">${city(450, '#d9b98a', s)}</g>` + house(110, 500, 1.1) + house(620, 505, 1, '#e3c08e') + ground(500, '#c9a77a'),
    cidadeNoite: s => night(s) + `<g opacity=".9">${city(470, '#6a5a7a', s)}</g>` + ground(470, '#5a4a52'),
    templo: s => `<rect width="720" height="600" fill="#f0e2bf"/>` + column(90) + column(270) + column(450) + column(630) + `<rect y="510" width="720" height="90" fill="#c9a26e"/>` + glow(360, 260, 220, '#fff3c0', .5),
    casa: s => `<rect width="720" height="600" fill="#f0dcb4"/><rect y="490" width="720" height="110" fill="#c9a26e"/><path d="M0,490 L720,490" stroke="#a9814f" stroke-width="5"/><path d="M500,120 L500,300 L640,300 L640,120 Q570,60 500,120Z" fill="#9fd0ee" stroke="#a9814f" stroke-width="10"/>`,
    monte: s => sky('#9fc7e8', '#e9f3ff') + `<path d="M120,600 L360,90 L600,600Z" fill="#9a8f84"/><path d="M360,90 L600,600 L430,600Z" fill="#7d7268"/><path d="M300,220 L360,90 L420,220 Q390,200 360,230 Q330,200 300,220Z" fill="#fff"/>` + drift(cloud(360, 120, 1.3, '#ffffff', .85), 30, s) + ground(520, '#a9b56a'),
    ceu: s => sky('#ffd98a', '#fff1c8', '#ffffff') + rays(360, -40, '#fff6c8', 11, 700, 140) + cloud(120, 520, 1.6) + cloud(600, 540, 1.8) + cloud(360, 600, 2.4),
    prisao: s => `<rect width="720" height="600" fill="#5a5560"/>${Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${c * 130 + (r % 2) * 65 - 30}" y="${r * 90}" width="124" height="84" rx="6" fill="${(r + c) % 3 ? '#66616d' : '#6f6a76'}"/>`).join('')).join('')}<rect x="290" y="80" width="140" height="120" fill="#1e2538"/>${[310, 345, 380, 415].map(x => `<rect x="${x - 4}" y="80" width="8" height="120" fill="#3a3a44"/>`).join('')}` + stars(6, s, 90, 190) + `<rect y="500" width="720" height="100" fill="#4a4550"/>`,
    tempestade: s => sky('#2b3550', '#47526e', '#5d6a86') + drift(cloud(160, 80, 1.5, '#58627c'), 30, s) + drift(cloud(540, 100, 1.7, '#4c5670'), 34, s + 3) + rain(80, s) + `<g class="rock" style="transform-origin:360px 470px">${boat(360, 470, 1.15)}</g>` + water(480, '#3a6fa8', '#18375e'),
    barco: s => day(s) + water(330, '#5fc0ef', '#1d63a8') + `<g class="bob" style="transform-origin:360px 560px">${boat(360, 580, 1.6, false)}</g>`,
    fogo: s => `<rect width="720" height="600" fill="#3a1a10"/>` + glow(360, 380, 380, '#ff8a1a', .7, 'pulse') + `<path d="M120,600 L120,240 Q360,40 600,240 L600,600Z" fill="#7a2f14" opacity=".6"/>` + [140, 260, 380, 500, 600].map((x, i) => `<g class="flicker" style="transform-origin:${x}px 560px;animation-delay:-${i * .3}s"><path d="M${x},560 C${x - 50},556 ${x - 54},500 ${x - 26},470 C${x - 20},500 ${x},500 ${x},484 C${x + 6},450 ${x + 34},430 ${x + 34},430 C${x + 30},460 ${x + 56},490 ${x + 46},530 C${x + 40},552 ${x + 22},560 ${x},560Z" fill="#ff8a1a" opacity=".85"/></g>`).join(''),
    cova: s => `<rect width="720" height="600" fill="#2a2430"/><path d="M0,0 L720,0 L720,600 L0,600Z M220,0 Q360,120 500,0Z" fill="#3a3240"/>` + rays(360, -10, '#fff3c0', 5, 600, 40) + `<rect y="500" width="720" height="100" fill="#4a3f42"/>`,
    vale: s => day(s) + hill(360, 30, '#c9b77e', s, '#b29d62') + `<path d="M0,600 L0,420 C120,400 220,460 360,470 C500,480 600,420 720,410 L720,600Z" fill="#a9b56a"/>` + grass(560, s, '#7a8f3e', 18),
    trigal: s => day(s) + sun(600, 110, 40) + hill(420, 16, '#e8cf74', s, '#d9b85a') + `<rect y="470" width="720" height="130" fill="#d9b85a"/>` + Array.from({ length: 30 }, (_, i) => { const x = (i * 37) % 720 + 10, y = 480 + (i * 53) % 110; return `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${i % 4}s"><path d="M${x},${y} Q${x - 2},${y - 26} ${x + 2},${y - 44}" stroke="#c9952a" stroke-width="2.4" fill="none"/><ellipse cx="${x + 2}" cy="${y - 48}" rx="3.4" ry="8" fill="#f2c14e"/></g>`; }).join(''),
    muralha: s => day(s) + `<rect x="80" y="200" width="560" height="300" fill="#c9a26e"/>${Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<rect x="${86 + c * 70 + (r % 2) * 35 - (r % 2 ? 35 : 0)}" y="${206 + r * 58}" width="64" height="52" rx="4" fill="${(r + c) % 2 ? '#d9b27a' : '#c9a26e'}" stroke="#a9814f" stroke-width="2"/>`).join('')).join('')}${[80, 220, 360, 500, 600].map(x => `<rect x="${x}" y="176" width="40" height="30" fill="#c9a26e"/>`).join('')}` + ground(500, '#b8a06a'),
  };
  SC.palacio = s => `<defs>${(() => '')()}</defs><rect width="720" height="600" fill="#4b2d6a"/><rect width="720" height="600" fill="#6a3f94" opacity=".5"/><path d="M0,0 Q130,200 70,520 L0,520Z M720,0 Q590,200 650,520 L720,520Z" fill="#b8322a"/><path d="M0,0 Q130,200 70,520 L40,520 Q90,220 0,40Z M720,0 Q590,200 650,520 L680,520 Q630,220 720,40Z" fill="#8e1f2f"/>` + column(200, '#f2d48e') + column(520, '#f2d48e') + `<rect x="300" y="300" width="120" height="200" rx="10" fill="#d9a22a"/><rect x="290" y="290" width="140" height="22" rx="8" fill="#f2c14e"/><rect y="500" width="720" height="100" fill="#d9b26a"/><rect y="500" width="720" height="8" fill="#a87f3a"/>`;

  /* ---------- elenco ---------- */
  const SKIN = ['#d9a27c', '#c98f63', '#e3b48e', '#b97d57', '#d2996f'];
  const ROBE = ['#5f86b8', '#a0703f', '#7a6a52', '#8a4a3a', '#5a7a3a', '#6a5a8a', '#b8862f', '#4a6a7a'];
  const HAIR = ['#2a1a10', '#3a2418', '#4a2e1c', '#5a3a22'];
  function cast(tok, k, seed) {
    const r = rng(seed);
    const m = tok.match(/^([a-zçãéí]+)(.*)$/i), base = m[1], mods = m[2] || '';
    const sk = SKIN[Math.floor(r() * SKIN.length)], rb = ROBE[Math.floor(r() * ROBE.length)], hc = HAIR[Math.floor(r() * HAIR.length)];
    let o = null, an = null, kid = false;
    if (typeof SPRITES !== 'undefined' && SPRITES[base] && base !== 'jesus') return { svg: P({ sprite: base }), kind: SPRITES[base].h < 130 ? 'kid' : 'adult', flip: false };
    switch (base) {
      case 'jesusmenino': kid = true; o = { sprite: 'jesus12' }; break;
      case 'jesus': o = { sprite: 'jesus', male: true, gentle: true, skin: '#e0ab84', hair: '#4a2c1a', hairStyle: 'wavy', beard: '#4a2c1a', iris: '#5a3420', robe: '#f7f3ea', outfit: 'manto', detail: '#b8322a', sash: '#d9a22a' }; break;
      case 'homem': o = { male: true, skin: sk, hair: hc, beard: hc, hairStyle: r() < .5 ? 'wrap' : 'short', wrap: ['#d8c3a5', '#c9a66b', '#e3d2b0'][Math.floor(r() * 3)], robe: rb, sash: mix(rb, .35) }; break;
      case 'jovem': o = { male: true, skin: sk, hair: hc, hairStyle: r() < .5 ? 'short' : 'sidepart', robe: rb, sash: '#d9a22a' }; break;
      case 'mulher': o = { lashes: true, skin: sk, hair: hc, veil: ['#3f73c9', '#b46a8a', '#5a8f6a', '#c98a3a'][Math.floor(r() * 4)], robe: ['#efe6d6', '#d9c3a0', '#e8d0d8'][Math.floor(r() * 3)], sash: '#a0522d' }; break;
      case 'moca': o = { lashes: true, skin: sk, hair: hc, hairStyle: ['long', 'longwavy', 'braids'][Math.floor(r() * 3)], robe: ['#e88fa0', '#8fbfa0', '#b9a0e0', '#f2c56a'][Math.floor(r() * 4)], sash: '#fff3d6', outfit: 'longa' }; break;
      case 'menino': kid = true; o = { kid: true, male: true, skin: sk, hair: hc, hairStyle: ['short', 'curly', 'spiky'][Math.floor(r() * 3)], robe: rb, sash: '#d9a22a' }; break;
      case 'menina': kid = true; o = { kid: true, lashes: true, skin: sk, hair: hc, hairStyle: ['ponytail', 'braids', 'long', 'puffs'][Math.floor(r() * 4)], robe: ['#ff8fa8', '#ffd23f', '#8fd0ff'][Math.floor(r() * 3)], outfit: 'vestido', detail: '#fff' }; break;
      case 'anciao': o = { male: true, skin: sk, hair: '#e8e4dc', beard: '#f3efe8', longBeard: true, hairStyle: 'wrap', wrap: '#c9a66b', robe: rb, outfit: 'longa', sash: '#b8432f', hold: 'staff' }; break;
      case 'profeta': o = { male: true, skin: sk, hair: '#5a3a22', beard: '#5a3a22', longBeard: true, hairStyle: 'wavy', robe: '#8a6a4a', outfit: 'manto', detail: '#6a4a2a', hold: 'staff' }; break;
      case 'rei': o = { male: true, skin: sk, hair: hc, beard: hc, robe: '#6a3fa0', outfit: 'manto', detail: '#d9a22a', crown: true }; break;
      case 'rainha': o = { lashes: true, skin: sk, hair: hc, hairStyle: 'longwavy', robe: '#8a3fa0', outfit: 'capa', detail: '#d9a22a', crown: true }; break;
      case 'farao': o = { male: true, skin: '#c98f63', hair: '#1a110b', hairStyle: 'wrap', wrap: '#f2c14e', band: '#2f5fb0', robe: '#f5efe2', outfit: 'capa', detail: '#2f5fb0', sash: '#d9a22a', crown: false }; break;
      case 'soldado': o = { skin: sk, hair: hc, beard: hc, robe: '#8a4a3a', armor: true, helmet: true, hold: 'spear', aR: 10 }; break;
      case 'anjo': o = { male: true, skin: '#f0c8a6', hair: '#e8c46a', hairStyle: 'short', robe: '#ffffff', sash: '#f2c14e', wings: true, glow: '#fff3b0' }; break;
      case 'pastor': o = { male: true, skin: sk, hair: hc, beard: hc, hairStyle: 'wrap', wrap: '#e3d2b0', robe: '#7a6a52', outfit: 'pastor', sash: '#a0522d', hold: 'staff' }; break;
      case 'pescador': o = { male: true, skin: sk, hair: hc, beard: hc, hairStyle: 'short', headband: '#c0392b', robe: ['#4a6a7a', '#7a6a52', '#5f86b8'][Math.floor(r() * 3)], sash: '#d9a22a' }; break;
      case 'ovelha': an = An.sheep(); break;
      case 'leao': an = An.lion(); break;
      case 'burro': an = An.donkey(); break;
      case 'boi': an = An.ox(); break;
      case 'pomba': an = An.dove({}); break;
      case 'peixe': an = An.fish('#ff8a3d'); break;
      case 'elefante': an = An.elephant(); break;
      default: o = { male: true, skin: sk, hair: hc, robe: rb };
    }
    if (o) {
      if (mods.includes('^')) Object.assign(o, { aL: 125, aR: 125, mouth: 'open' });
      if (mods.includes('!')) Object.assign(o, { mouth: 'o', brow: 'up' });
      if (mods.includes('~')) Object.assign(o, { mouth: 'sad', brow: 'worried' });
      if (mods.includes('*')) Object.assign(o, { eyes: 'happy', mouth: 'grin' });
      if (mods.includes('>')) Object.assign(o, { aR: 75 });
      if (mods.includes('_')) Object.assign(o, { sit: true });
      if (mods.includes('#')) Object.assign(o, { eyes: 'closed', aL: 24, aR: 24, mouth: 'flat' });
      if (mods.includes('&')) Object.assign(o, { brow: 'angry', mouth: 'open' });
      return { svg: P(o), kind: kid ? 'kid' : 'adult', flip: false };
    }
    return { svg: an, kind: base === 'peixe' || base === 'pomba' ? 'float' : 'animal', flip: mods.includes('<') };
  }

  const DEFAULT_TALK = ['O que você mais gostou nesta história?', 'O que esta história ensina sobre Deus?'];
  function build(id, lesson, verse, ref, panels, talk) {
    const ground = { barco: 520, tempestade: 0, praia: 540 };
    return {
      lesson, verse: { t: verse, ref }, talk: talk || DEFAULT_TALK,
      panels: panels.map(([scene, castStr, text, says = [], flags = ''], pi) => ({
        scene: () => {
          const seed = id.length * 31 + pi * 7;
          let s = SC[scene] ? SC[scene](seed % 17 + 1) : SC.campo(3);
          if (flags.includes('i')) s += E('grow', 200, glow(360, 190, 150, '#fff3b0', .7) + `<g data-tap="✨"><g transform="translate(250 80) scale(2.2)">${ICONS(id)}</g></g>`, 900);
          const toks = castStr ? castStr.split(' ').filter(Boolean) : [];
          const n = toks.length, gy = ground[scene] ?? 548, sp = Math.min(170, 600 / Math.max(n, 1)), x0 = 360 - sp * (n - 1) / 2;
          toks.forEach((t, i) => {
            const c = cast(t, i, seed + i * 13), x = x0 + i * sp;
            const sc = c.kind === 'kid' ? 1.45 : c.kind === 'adult' ? 1.32 : c.kind === 'float' ? 1.6 : 1.05;
            const y = c.kind === 'float' ? 300 : gy + (i % 2) * 6;
            const shown = pl(c.svg, x, y, sc, { id: `c${i}`, flip: c.flip, tap: TAPS[t.replace(/[^a-zçãéí]/gi, '')] || 'Olá!', noShadow: c.kind === 'float', sw: c.kind === 'animal' ? 36 : 34 });
            s += E(c.kind === 'float' ? 'fade' : 'pop', 300 + i * 160, c.kind === 'float' ? `<g class="hover">${shown}</g>` : shown);
          });
          return s;
        },
        text,
        says: says.map(([i, t], k) => [`#c${i}`, t, 1300 + k * 3200]),
      })),
    };
  }
  const TAPS = { jesus: 'Eu te amo!', jesusmenino: 'Preciso estar na casa do meu Pai!', homem: 'Shalom!', jovem: 'Olá!', mulher: 'Shalom!', moca: 'Oi!', menino: 'Oi!', menina: 'Oi!', anciao: 'Deus é fiel!', profeta: 'Ouçam a Palavra!', rei: 'Eu sou o rei!', rainha: 'Olá!', farao: 'Eu mando aqui!', miria: 'Esse é meu irmãozinho!', princesa: 'Que bebê lindo!', cestinho: 'Gu-gu!', soldado: 'Alto lá!', anjo: 'Não tenha medo!', pastor: 'Minhas ovelhas!', pescador: 'Bora pescar!', construtores: 'Vamos subir até o céu!', abraao: 'Deus é fiel!', sara: 'Hihihi!', isaque: 'Oi!', jaco: 'Deus está aqui!', jose: 'Olha minha túnica!', josegov: 'Eu perdoo vocês!', irmaos: 'Hmpf!', ovelha: 'Mééé!', leao: 'Roar!', burro: 'Ióóó!', boi: 'Muuu!', pomba: 'Pruu!', peixe: 'Blub!', elefante: 'Fuuun!' };

  const S = {};
  const add = (id, ...a) => { S[id] = build(id, ...a); };

  /* ================= ANTIGO TESTAMENTO ================= */
  add('babel', 'Deus resiste ao orgulho e ajuda quem é humilde.', 'Ali Deus confundiu a língua de toda a terra e espalhou as pessoas.', 'Gênesis 11:9', [
    ['deserto', 'construtores mulher', 'Depois do dilúvio, todas as pessoas falavam a mesma língua. Elas se juntaram numa planície e tiveram uma ideia.', [[0, 'Vamos construir uma torre até o céu!']]],
    ['deserto', 'construtores', 'Queriam ficar famosas e mostrar que não precisavam de Deus. Fizeram tijolos e a torre foi subindo, cada vez mais alta.', [[0, 'Mais tijolos!']], 'i'],
    ['deserto', 'construtores mulher!', 'Mas Deus viu o orgulho do coração deles e confundiu as línguas. De repente, ninguém entendia mais ninguém!', [[0, 'Blá-blá?'], [1, 'Glub-glub?']]],
    ['campo', 'homem mulher menino menina', 'A obra parou, e as famílias se espalharam pelo mundo inteiro. Aquela cidade ficou conhecida como Babel.'],
  ]);
  add('abraao', 'Confiar em Deus é seguir em frente mesmo sem ver o caminho inteiro.', 'Abraão creu em Deus, e isso foi considerado como justiça.', 'Gênesis 15:6', [
    ['campo', 'abraao sara', 'Abrão morava em Harã com sua esposa Sarai. Um dia, Deus falou com ele.', [[0, 'Senhor, estou ouvindo!']]],
    ['deserto', 'abraao sara burro', 'Deus disse: "Saia da sua terra e vá para o lugar que eu vou mostrar. Eu vou abençoar você!" E Abrão obedeceu.'],
    ['noite', 'abraao', 'Numa noite, Deus levou Abrão para fora da tenda: "Olhe para o céu e conte as estrelas, se puder. Assim será a sua família!"', [[0, 'São tantas!']], 'i'],
    ['noite', 'abraao sara', 'Abrão ainda não tinha filhos, mas creu na promessa. Deus mudou seu nome para Abraão: pai de muitas nações.'],
  ]);
  add('isaque', 'Deus sempre cumpre suas promessas, no tempo certo dele.', 'Existe alguma coisa difícil demais para o Senhor?', 'Gênesis 18:14', [
    ['deserto', 'abraao sara', 'Abraão e Sara já estavam bem velhinhos. Três visitantes disseram: "No ano que vem, Sara terá um filho!" Sara riu baixinho.', [[1, 'Eu? Nessa idade?']]],
    ['casa', 'abraao sara isaque', 'E aconteceu! Nasceu um menino, e eles o chamaram de Isaque, que quer dizer "riso". A casa se encheu de alegria.', [[1, 'Deus me fez sorrir!']]],
    ['campo', 'abraao isaque ovelha', 'Isaque cresceu, e Abraão aprendeu a confiar em Deus em tudo, até nos momentos mais difíceis.', [[1, 'Pai, eu te amo!']]],
    ['monte', 'abraao isaque', 'Deus provou que Ele mesmo cuida e providencia. Abraão chamou aquele lugar de "O Senhor proverá".'],
  ]);
  add('jaco', 'Deus está com você em todo lugar, até quando você nem percebe.', 'Estou com você e vou cuidar de você aonde quer que você vá.', 'Gênesis 28:15', [
    ['deserto', 'jaco', 'Jacó precisou fugir de casa e viajar sozinho para longe. Quando a noite chegou, ele dormiu no chão, com uma pedra de travesseiro.'],
    ['noite', 'anjo anjo', 'Então Jacó sonhou: uma escada ia da terra até o céu, e anjos subiam e desciam por ela.', [], 'i'],
    ['noite', 'jaco', 'No alto estava o Senhor, que disse: "Eu estou com você e vou cuidar de você aonde você for!"', [[0, 'Deus estava aqui e eu não sabia!']]],
    ['deserto', 'jaco', 'De manhã, Jacó chamou aquele lugar de Betel, que quer dizer "Casa de Deus", e seguiu viagem cheio de esperança.'],
  ]);
  add('jose-tunica', 'A inveja machuca, mas Deus continua cuidando de quem é fiel.', 'Onde há inveja, há confusão e todo tipo de maldade.', 'Tiago 3:16', [
    ['campo', 'anciao jose', 'Jacó tinha doze filhos, mas amava muito José. Por isso deu a ele uma túnica linda, de muitas cores.', [[1, 'Obrigado, pai!']], 'i'],
    ['campo', 'jose irmaos', 'José contou aos irmãos que tinha sonhado que eles se curvavam diante dele. Os irmãos ficaram com raiva e inveja.', [[1, 'Quem ele pensa que é?']]],
    ['deserto', 'irmaos jose', 'Um dia, longe de casa, os irmãos pegaram José, tiraram sua túnica e o venderam para comerciantes que iam para o Egito.', [[1, 'Por favor, não!']]],
    ['egito', 'jose', 'José foi levado para muito longe. Mas ele não estava sozinho: Deus estava com José.'],
  ]);
  add('jose-egito', 'Perdoar é mais forte do que se vingar.', 'Vocês planejaram o mal contra mim, mas Deus o transformou em bem.', 'Gênesis 50:20', [
    ['palacio', 'farao josegov', 'No Egito, Deus deu a José sabedoria para explicar os sonhos do faraó: viriam sete anos de fartura e sete anos de fome.', [[1, 'Guardem comida agora!']]],
    ['egito', 'josegov farao', 'O faraó colocou José como governador do Egito. Ele guardou muito trigo nos anos bons.', [], 'i'],
    ['palacio', 'josegov irmaos', 'Quando a fome chegou, os irmãos de José vieram comprar comida. Eles nem reconheceram o irmão!'],
    ['palacio', 'josegov irmaos', 'José chorou e disse: "Eu sou José, o irmão de vocês! Eu perdoo vocês." E a família inteira foi salva.', [[0, 'Eu sou José!']]],
  ]);
  add('moises-cesto', 'Deus protege os pequenos e tem planos para cada vida.', 'Ela o chamou de Moisés, porque disse: "Eu o tirei das águas".', 'Êxodo 2:10', [
    ['egito', 'farao& soldado', 'No Egito, o faraó tinha medo do povo de Israel e deu uma ordem muito má contra os bebês meninos.'],
    ['casa', 'mulher miria cestinho', 'Uma mãe escondeu seu bebê por três meses. Depois fez um cesto bem vedado e o colocou no rio Nilo, entre os juncos.'],
    ['rio', 'miria cestinho', 'A irmã dele, Miriã, ficou olhando de longe para ver o que ia acontecer com o irmãozinho.', [[0, 'Deus, cuida dele!']]],
    ['rio', 'princesa cestinho miria', 'A princesa do Egito encontrou o cesto e teve compaixão. Ela adotou o bebê e o chamou de Moisés.', [[2, 'Conheço alguém para cuidar dele!']]],
  ]);
  add('sarca', 'Quando Deus chama, Ele também capacita.', 'Eu serei com você.', 'Êxodo 3:12', [
    ['deserto', 'pastor ovelha ovelha', 'Moisés cresceu e foi morar no deserto, onde cuidava das ovelhas do sogro.'],
    ['monte', 'pastor!', 'Um dia, ele viu um arbusto pegando fogo, mas o arbusto não queimava!', [[0, 'Que coisa estranha!']], 'i'],
    ['monte', 'pastor#', 'Deus falou do meio do fogo: "Tire as sandálias, este lugar é santo. Vá ao faraó e liberte o meu povo!"'],
    ['monte', 'pastor~', 'Moisés ficou com medo e achou que não ia conseguir. Mas Deus prometeu: "Eu estarei com você."', [[0, 'Eu irei, Senhor.']]],
  ]);
  add('pragas', 'Ninguém é mais forte do que Deus.', 'Deixe o meu povo ir para que me adore.', 'Êxodo 8:1', [
    ['palacio', 'profeta> farao&', 'Moisés e Arão foram até o faraó e disseram: "Assim diz o Senhor: deixe o meu povo ir!"', [[1, 'Não vou deixar!']]],
    ['rio', 'farao! soldado!', 'O faraó não quis obedecer. Então vieram as pragas: a água do rio virou sangue, e depois sapos apareceram por todo lado!', [[0, 'Sapos na minha cama?!']], 'i'],
    ['egito', 'homem~ mulher~', 'Vieram piolhos, moscas, granizo, gafanhotos e escuridão. Mas o coração do faraó continuava duro.'],
    ['noite', 'farao~ profeta', 'Depois da décima praga, o faraó finalmente disse: "Vão embora!" O povo de Deus estava livre.', [[0, 'Podem ir!']]],
  ]);
  add('mar', 'Quando não há saída, Deus abre um caminho.', 'O Senhor lutará por vocês; fiquem tranquilos.', 'Êxodo 14:14', [
    ['deserto', 'homem~ mulher~ menino!', 'O povo saiu do Egito, mas o faraó mudou de ideia e mandou seu exército atrás deles. Na frente, só havia o mar!'],
    ['praia', 'profeta^', 'Moisés levantou o cajado sobre o mar, e Deus mandou um vento forte. As águas se abriram como duas paredes!', [[0, 'Não tenham medo!']], 'i'],
    ['praia', 'homem* mulher* menina* ovelha', 'O povo atravessou pelo chão seco, no meio do mar. Ninguém se molhou!'],
    ['praia', 'profeta^ mulher^ menino*', 'Quando todos chegaram do outro lado, as águas voltaram. O povo cantou e dançou para agradecer a Deus.', [[1, 'Cantem ao Senhor!']]],
  ]);
  add('mana', 'Deus cuida de nós um dia de cada vez.', 'O pão nosso de cada dia dá-nos hoje.', 'Mateus 6:11', [
    ['deserto', 'homem~ mulher~', 'No deserto, o povo ficou com fome e começou a reclamar.', [[0, 'Não tem comida aqui!']]],
    ['deserto', 'profeta#', 'Deus disse a Moisés: "Vou fazer chover pão do céu para vocês!"', [], 'i'],
    ['deserto', 'menina* menino* mulher*', 'De manhã, o chão estava coberto de flocos brancos e doces, com gosto de bolacha de mel. Eles chamaram de maná.', [[0, 'Que gostoso!']]],
    ['deserto', 'homem mulher menino', 'Todos os dias Deus mandava maná, por quarenta anos. Ninguém ficava sem comer.'],
  ]);
  add('mandamentos', 'As regras de Deus são presentes de amor para vivermos bem.', 'Ame o Senhor seu Deus de todo o coração e ame o próximo como a si mesmo.', 'Mateus 22:37–39', [
    ['monte', 'homem mulher menina', 'O povo acampou ao pé do monte Sinai. O monte tremia, com trovões e uma nuvem bem grossa.'],
    ['monte', 'profeta#', 'Moisés subiu e ficou com Deus no alto do monte. Deus escreveu suas leis em duas tábuas de pedra.', [], 'i'],
    ['monte', 'profeta>', 'Eram dez mandamentos: amar só a Deus, respeitar o pai e a mãe, não mentir, não roubar, não ter inveja...', [[0, 'Estas são as palavras de Deus!']]],
    ['campo', 'homem* mulher* menino*', 'Os mandamentos mostravam como amar a Deus e amar as pessoas. O povo prometeu obedecer.'],
  ]);
  add('jerico', 'Quando obedecemos a Deus, até as muralhas caem.', 'Pela fé caíram as muralhas de Jericó.', 'Hebreus 11:30', [
    ['muralha', 'soldado homem', 'A cidade de Jericó tinha muralhas enormes. Parecia impossível entrar lá.'],
    ['muralha', 'jovem> soldado soldado', 'Deus disse a Josué: "Marchem ao redor da cidade uma vez por dia, durante seis dias, em silêncio."', [[0, 'Vamos obedecer!']]],
    ['muralha', 'soldado^ homem^ soldado^', 'No sétimo dia, deram sete voltas. Os sacerdotes tocaram as trombetas e todo o povo gritou bem alto!', [[1, 'Aaaaah!']], 'i'],
    ['deserto', 'jovem* homem* mulher*', 'E as muralhas desabaram! O povo entrou na cidade, porque confiou em Deus.'],
  ]);
  add('gideao', 'Com Deus, poucos podem vencer muitos.', 'Vá com a força que você tem; não sou eu quem está enviando você?', 'Juízes 6:14', [
    ['campo', 'anjo jovem!', 'Gideão estava escondido batendo trigo quando um anjo apareceu: "O Senhor está com você, guerreiro valente!"', [[1, 'Eu? Guerreiro?']]],
    ['campo', 'jovem> homem homem', 'Deus disse que o exército era grande demais. De milhares de homens, ficaram só trezentos.'],
    ['noite', 'jovem^ homem^ soldado', 'À noite, cada um levou uma trombeta e um jarro com uma tocha dentro. Eles cercaram o acampamento inimigo.', [], 'i'],
    ['noite', 'jovem* homem*', 'Quebraram os jarros, tocaram as trombetas e gritaram: "Pelo Senhor e por Gideão!" Os inimigos fugiram assustados.', [[0, 'Pelo Senhor!']]],
  ]);
  add('sansao', 'A nossa força verdadeira vem de Deus.', 'Lembra-te de mim, Senhor, e fortalece-me só mais uma vez.', 'Juízes 16:28', [
    ['campo', 'jovem* leao', 'Sansão era muito forte, e seu cabelo comprido mostrava que ele era separado para Deus. Um dia, venceu um leão sozinho!', [[0, 'A força vem de Deus!']]],
    ['casa', 'jovem_ moca', 'Mas Sansão foi descuidado. Contou seu segredo para Dalila, que cortou o cabelo dele enquanto dormia.'],
    ['prisao', 'jovem~ soldado', 'Os inimigos o prenderam. Na prisão, o cabelo de Sansão começou a crescer de novo.'],
    ['templo', 'jovem#', 'Sansão orou: "Senhor, me dá força só mais uma vez!" Ele empurrou as colunas, e o templo dos inimigos caiu.', [], 'i'],
  ]);
  add('rute', 'Ser fiel e bondoso abre caminho para as bênçãos de Deus.', 'Aonde você for, eu irei. O seu povo será o meu povo, e o seu Deus será o meu Deus.', 'Rute 1:16', [
    ['deserto', 'mulher~ moca', 'Noemi ficou viúva e muito triste. Ela decidiu voltar para Belém e disse às noras que podiam ir embora.'],
    ['deserto', 'moca# mulher', 'Mas Rute abraçou a sogra e disse: "Aonde você for, eu irei. O seu Deus será o meu Deus!"', [[0, 'Não vou te deixar!']]],
    ['trigal', 'moca homem*', 'Em Belém, Rute foi colher trigo no campo de Boaz. Ele viu como ela era bondosa e mandou deixar mais trigo para ela.', [[1, 'Deixem cair espigas para ela!']], 'i'],
    ['campo', 'homem* moca* mulher*', 'Boaz e Rute se casaram e tiveram um filho. Desta família nasceria o rei Davi e, muitos anos depois, Jesus!'],
  ]);
  add('samuel', 'Deus fala com crianças também. É só estar pronto para ouvir.', 'Fala, Senhor, pois o teu servo está ouvindo.', '1 Samuel 3:10', [
    ['templo', 'menino anciao', 'O menino Samuel morava no templo e ajudava o sacerdote Eli.', [], 'i'],
    ['templo', 'menino!', 'Uma noite, Samuel ouviu alguém chamar: "Samuel!" Ele correu até Eli.', [[0, 'Aqui estou!']]],
    ['templo', 'anciao> menino', 'Isso aconteceu três vezes! Então Eli entendeu: era Deus chamando. "Responda: Fala, Senhor, que eu escuto."'],
    ['templo', 'menino#', 'Samuel obedeceu e ouviu a voz de Deus. Ele cresceu e se tornou um grande profeta.', [[0, 'Fala, Senhor, eu escuto!']]],
  ]);
  add('salomao', 'Sabedoria vale mais do que todo o ouro do mundo.', 'Se algum de vocês tem falta de sabedoria, peça a Deus, e Ele dará.', 'Tiago 1:5', [
    ['palacio', 'rei', 'Salomão, filho de Davi, se tornou rei de Israel ainda bem jovem.'],
    ['noite', 'rei#', 'Em sonho, Deus disse: "Peça o que quiser." Salomão pediu sabedoria para governar bem o povo.', [[0, 'Dá-me sabedoria, Senhor.']], 'i'],
    ['palacio', 'rei> mulher~ mulher&', 'Um dia, duas mulheres discutiam por causa de um bebê. Com sabedoria, Salomão descobriu quem era a mãe de verdade.'],
    ['palacio', 'rei* homem* mulher*', 'Deus deu a Salomão sabedoria, riqueza e paz. Ele também construiu um templo lindo para Deus.'],
  ]);
  add('elias', 'Só existe um Deus verdadeiro, e Ele ouve a oração.', 'O Senhor é Deus! O Senhor é Deus!', '1 Reis 18:39', [
    ['monte', 'profeta> homem homem', 'No monte Carmelo, o profeta Elias desafiou os profetas do falso deus Baal: "Vamos ver quem é o Deus verdadeiro!"'],
    ['monte', 'homem^ homem^', 'Os profetas de Baal gritaram e pularam o dia inteiro, mas nada aconteceu.', [[0, 'Responde, Baal!']]],
    ['monte', 'profeta#', 'Elias molhou o altar com muita água e orou com calma: "Senhor, mostra que Tu és Deus!"', [], 'i'],
    ['fogo', 'profeta^ homem! mulher!', 'Na mesma hora, caiu fogo do céu e queimou tudo, até a água! O povo gritou: "O Senhor é Deus!"', [[1, 'O Senhor é Deus!']]],
  ]);
  add('naama', 'Obedecer a Deus, mesmo nas coisas simples, traz cura.', 'Vá e mergulhe sete vezes no rio Jordão, e você ficará curado.', '2 Reis 5:10', [
    ['palacio', 'soldado~ menina>', 'Naamã era um general importante, mas tinha uma doença de pele. Uma menina que trabalhava na casa dele falou do profeta Eliseu.', [[1, 'O profeta de Deus pode curar!']]],
    ['cidade', 'profeta homem', 'Eliseu mandou dizer: "Vá mergulhar sete vezes no rio Jordão."'],
    ['rio', 'soldado&', 'Naamã ficou bravo. Ele esperava algo grandioso! Mas seus servos o convenceram a obedecer.', [[0, 'Só isso?']]],
    ['rio', 'soldado*', 'Ele mergulhou uma, duas... sete vezes. E sua pele ficou limpinha, como a de uma criança!', [[0, 'Agora sei que só há um Deus!']], 'i'],
  ]);
  add('jonas', 'Não dá para fugir de Deus, mas sempre dá para voltar para Ele.', 'Na minha angústia clamei ao Senhor, e Ele me respondeu.', 'Jonas 2:2', [
    ['praia', 'profeta~', 'Deus mandou Jonas avisar a cidade de Nínive. Mas Jonas não quis ir e entrou num navio para o lado contrário!'],
    ['tempestade', '', 'Veio uma tempestade enorme. Os marinheiros jogaram Jonas no mar, e a tempestade parou.'],
    ['mar', 'peixe', 'Deus mandou um grande peixe engolir Jonas. Lá dentro, por três dias, Jonas orou e se arrependeu.', [], 'i'],
    ['cidade', 'profeta> homem! mulher!', 'O peixe colocou Jonas na praia. Ele foi a Nínive, o povo se arrependeu, e Deus teve compaixão da cidade.', [[0, 'Voltem para Deus!']]],
  ]);
  add('fornalha', 'Vale a pena ser fiel a Deus, aconteça o que acontecer.', 'O nosso Deus pode nos livrar.', 'Daniel 3:17', [
    ['palacio', 'rei&', 'O rei Nabucodonosor fez uma estátua de ouro gigante e mandou todo mundo se curvar diante dela.', [[0, 'Todos se curvem!']]],
    ['palacio', 'jovem jovem jovem', 'Mas Sadraque, Mesaque e Abede-Nego amavam a Deus e não se curvaram.', [[1, 'Só adoramos ao Senhor!']]],
    ['fogo', 'jovem* anjo jovem* jovem*', 'O rei mandou jogá-los numa fornalha muito quente. Mas, lá dentro, eles andavam livres, e havia mais alguém com eles!', [], 'i'],
    ['palacio', 'rei! jovem* jovem* jovem*', 'Eles saíram sem nem cheiro de fumaça! O rei disse: "Não existe outro Deus que salve assim!"', [[0, 'Que Deus maravilhoso!']]],
  ]);
  add('daniel', 'Continue orando: Deus cuida de quem confia nele.', 'O meu Deus enviou o seu anjo e fechou a boca dos leões.', 'Daniel 6:22', [
    ['casa', 'profeta#', 'Daniel orava a Deus três vezes por dia, com a janela aberta.'],
    ['palacio', 'rei~ homem&', 'Homens invejosos fizeram o rei Dario criar uma lei: quem orasse a outro deus seria jogado na cova dos leões.', [[1, 'Pegamos o Daniel!']]],
    ['cova', 'leao profeta# leao<', 'Daniel continuou orando e foi jogado na cova. Mas Deus mandou um anjo, e os leões não fizeram nada com ele!', [], 'i'],
    ['cova', 'rei* profeta*', 'De manhã, o rei correu até a cova. Daniel estava vivo! E o rei mandou todos respeitarem o Deus de Daniel.', [[1, 'Meu Deus me protegeu!']]],
  ]);
  add('ester', 'Deus coloca você no lugar certo para fazer o bem.', 'Quem sabe se não foi para um momento como este que você chegou a ser rainha?', 'Ester 4:14', [
    ['palacio', 'rainha* rei', 'Ester era uma moça judia que se tornou rainha da Pérsia.'],
    ['palacio', 'homem& rei', 'Mas Hamã, um homem mau, convenceu o rei a fazer uma lei para destruir todo o povo judeu.'],
    ['palacio', 'rainha# anciao', 'Seu primo Mardoqueu pediu ajuda. Ester jejuou e orou, e decidiu falar com o rei, mesmo correndo perigo.', [[0, 'Se eu morrer, morri.']], 'i'],
    ['palacio', 'rei> rainha* anciao*', 'O rei estendeu o cetro de ouro, ouviu Ester, e o povo de Deus foi salvo!', [[0, 'O que você quiser, rainha!']]],
  ]);
  add('neemias', 'Juntos e com Deus, conseguimos reconstruir o que estava quebrado.', 'O Deus dos céus nos dará sucesso.', 'Neemias 2:20', [
    ['palacio', 'jovem~ rei', 'Neemias trabalhava para o rei da Pérsia. Ele ficou muito triste ao saber que os muros de Jerusalém estavam destruídos.'],
    ['palacio', 'jovem# rei>', 'Neemias orou e pediu ao rei para ir ajudar. O rei deixou e ainda deu madeira para a obra!', [[1, 'Pode ir, Neemias.']]],
    ['muralha', 'jovem> homem^ mulher menino', 'Todo o povo trabalhou junto, cada família num pedaço do muro. Uns construíam, outros vigiavam.', [], 'i'],
    ['muralha', 'jovem* homem* mulher* menina*', 'Em apenas 52 dias, o muro ficou pronto! Todos perceberam que Deus tinha ajudado.', [[0, 'Glória a Deus!']]],
  ]);

  /* ================= NOVO TESTAMENTO ================= */
  add('magos', 'Quem procura Jesus de verdade, encontra.', 'Viram o menino com Maria, sua mãe, e o adoraram.', 'Mateus 2:11', [
    ['noite', 'homem! rei! jovem!', 'Sábios do Oriente viram uma estrela diferente no céu. Eles entenderam que tinha nascido um rei muito especial.', [[0, 'Vamos seguir a estrela!']], 'i'],
    ['deserto', 'homem rei jovem', 'Eles viajaram muitos dias, seguindo a estrela pelo deserto.'],
    ['casa', 'mulher_ homem# rei# jovem#', 'A estrela parou sobre a casa onde estava Jesus. Eles se ajoelharam e adoraram o menino.'],
    ['casa', 'mulher* homem* rei*', 'Deram presentes de ouro, incenso e mirra. Depois voltaram para casa por outro caminho, como Deus mandou.', [[1, 'Ele é o Rei dos reis!']]],
  ]);
  add('templo', 'Desde criança podemos aprender e amar as coisas de Deus.', 'Jesus crescia em sabedoria, em tamanho e em graça diante de Deus e das pessoas.', 'Lucas 2:52', [
    ['deserto', 'homem mulher jesusmenino', 'Quando Jesus tinha 12 anos, foi com Maria e José a Jerusalém para a festa da Páscoa.'],
    ['deserto', 'homem~ mulher~', 'Na volta, eles perceberam que Jesus não estava no grupo! Voltaram correndo para procurar.', [[1, 'Onde ele está?']]],
    ['templo', 'anciao! jesusmenino anciao!', 'Três dias depois, encontraram Jesus no templo, conversando com os mestres. Todos estavam admirados com suas respostas.', [], 'i'],
    ['templo', 'mulher jesusmenino homem', 'Jesus disse: "Eu precisava estar na casa do meu Pai." Depois voltou com eles e obedecia em tudo.', [[1, 'Eu estava na casa do meu Pai.']]],
  ]);
  add('batismo', 'Jesus é o Filho amado de Deus.', 'Este é o meu Filho amado, em quem me alegro.', 'Mateus 3:17', [
    ['rio', 'profeta> homem mulher', 'No rio Jordão, João Batista dizia ao povo: "Mudem de vida e voltem para Deus!"', [[0, 'Preparem o caminho do Senhor!']]],
    ['rio', 'jesus profeta!', 'Um dia, Jesus chegou e pediu para ser batizado. João disse: "Eu é que preciso ser batizado por você!"'],
    ['rio', 'jesus# pomba profeta', 'Quando Jesus saiu da água, o céu se abriu e o Espírito de Deus desceu sobre Ele como uma pomba.', [], 'i'],
    ['rio', 'jesus* profeta^', 'E uma voz falou do céu: "Este é o meu Filho amado, em quem me alegro!"'],
  ]);
  add('pescadores', 'Seguir Jesus é a melhor aventura da vida.', 'Sigam-me, e eu farei de vocês pescadores de gente.', 'Mateus 4:19', [
    ['praia', 'pescador~ pescador~', 'Pedro e seus amigos pescaram a noite inteira e não pegaram nada.', [[0, 'Nenhum peixinho...']]],
    ['barco', 'jesus> pescador', 'Jesus subiu no barco e disse: "Vão para o fundo e joguem as redes." Pedro obedeceu.'],
    ['barco', 'pescador! pescador^ peixe', 'Pegaram tantos peixes que as redes quase rasgaram! Precisaram chamar outro barco para ajudar.', [[1, 'Que pescaria!']], 'i'],
    ['praia', 'jesus pescador# pescador# pescador#', 'Jesus disse: "Venham comigo, e vocês vão pescar pessoas." Eles deixaram tudo e seguiram Jesus.'],
  ]);
  add('cana', 'Jesus se importa até com os pequenos problemas.', 'Façam tudo o que Ele mandar.', 'João 2:5', [
    ['cidade', 'jovem* moca* homem mulher', 'Jesus, sua mãe e os discípulos foram a uma festa de casamento em Caná.'],
    ['casa', 'mulher> jesus', 'No meio da festa, o vinho acabou! Maria falou com Jesus e disse aos servos: "Façam tudo o que Ele mandar."', [[0, 'Eles não têm mais vinho.']]],
    ['casa', 'jesus> homem homem', 'Jesus mandou encher seis potes grandes com água e levar para o chefe da festa.', [], 'i'],
    ['casa', 'homem! jovem* moca*', 'A água tinha virado o melhor vinho da festa! Foi o primeiro milagre de Jesus.', [[0, 'Este é o melhor vinho!']]],
  ]);
  add('tempestade', 'Com Jesus no barco, não precisamos ter medo.', 'Quem é este, que até o vento e o mar lhe obedecem?', 'Marcos 4:41', [
    ['barco', 'jesus_ pescador pescador', 'Jesus e os discípulos atravessavam o mar da Galileia. Jesus estava cansado e dormiu no barco.'],
    ['tempestade', '', 'De repente, veio uma tempestade terrível! As ondas entravam no barco.'],
    ['barco', 'pescador~ jesus^ pescador!', 'Os discípulos acordaram Jesus: "Mestre, vamos morrer!" Jesus se levantou e disse ao vento e ao mar: "Silêncio! Acalme-se!"', [[1, 'Acalme-se!']], 'i'],
    ['barco', 'pescador! jesus pescador!', 'Na mesma hora, tudo ficou calmo. Os discípulos ficaram admirados: até o vento obedece a Jesus!'],
  ]);
  add('paes', 'O pouco que entregamos a Jesus vira muito.', 'Aqui está um menino com cinco pães e dois peixinhos.', 'João 6:9', [
    ['campo', 'jesus homem mulher menina homem', 'Mais de cinco mil pessoas foram ouvir Jesus num lugar afastado. Ficou tarde e todos estavam com fome.'],
    ['campo', 'pescador> menino*', 'Um menino ofereceu o lanche dele: cinco pães e dois peixinhos.', [[1, 'Pode ficar com o meu lanche!']], 'i'],
    ['campo', 'jesus#', 'Jesus agradeceu a Deus, partiu os pães e os peixes e mandou distribuir.'],
    ['campo', 'homem* menina* mulher* menino*', 'Todos comeram até ficar satisfeitos, e ainda sobraram doze cestos cheios!', [[3, 'Sobrou um montão!']]],
  ]);
  add('aguas', 'Quando olhamos para Jesus, não afundamos.', 'Coragem! Sou eu. Não tenham medo!', 'Mateus 14:27', [
    ['noite', 'pescador! pescador!', 'De madrugada, os discípulos estavam no barco, e o vento estava contra eles. Então viram alguém andando sobre as águas!', [[0, 'Um fantasma!']]],
    ['mar', 'jesus>', 'Era Jesus! Ele disse: "Coragem! Sou eu. Não tenham medo!"', [], 'i'],
    ['mar', 'pescador* jesus', 'Pedro pediu para ir até Jesus e começou a andar sobre a água! Mas quando olhou para o vento, ficou com medo e afundou.', [[0, 'Senhor, me salva!']]],
    ['barco', 'jesus pescador# pescador#', 'Jesus segurou a mão de Pedro e os dois subiram no barco. O vento parou, e todos adoraram Jesus.'],
  ]);
  add('samaritano', 'Amar o próximo é ajudar quem precisa, seja quem for.', 'Ame o seu próximo como a si mesmo.', 'Lucas 10:27', [
    ['deserto', 'homem~', 'Jesus contou uma história: um homem viajava para Jericó quando foi assaltado e ficou ferido na estrada.'],
    ['deserto', 'anciao homem~', 'Passou um sacerdote, viu o homem e foi embora. Depois passou outro religioso, e também não ajudou.'],
    ['deserto', 'jovem> homem~ burro', 'Então passou um samaritano, que era de outro povo. Ele teve compaixão, cuidou das feridas e levou o homem até uma hospedaria.', [[0, 'Eu vou te ajudar.']], 'i'],
    ['campo', 'jesus> menino menina', 'Jesus perguntou: "Qual deles foi o próximo do homem ferido?" E ensinou: "Vá e faça o mesmo."'],
  ]);
  add('ovelha', 'Você é muito precioso para Deus.', 'Alegrem-se comigo, pois encontrei a minha ovelha perdida.', 'Lucas 15:6', [
    ['campo', 'pastor ovelha ovelha ovelha', 'Jesus contou: um pastor tinha cem ovelhas. Um dia, contou e viu que faltava uma!', [[0, '...97, 98, 99. Falta uma!']]],
    ['monte', 'pastor>', 'Ele deixou as noventa e nove seguras e foi procurar a ovelhinha perdida pelos montes.', [[0, 'Ovelhinha, onde você está?']]],
    ['monte', 'pastor* ovelha', 'Quando encontrou, colocou a ovelha nos ombros, todo feliz, e voltou para casa.', [], 'i'],
    ['campo', 'pastor^ homem* mulher*', 'Ele chamou os amigos para comemorar. Jesus disse: "Há alegria no céu por cada pessoa que volta para Deus!"'],
  ]);
  add('prodigo', 'O amor do Pai sempre espera por nós.', 'Este meu filho estava perdido e foi achado!', 'Lucas 15:24', [
    ['casa', 'anciao jovem>', 'Um filho pediu ao pai a parte dele da herança e foi embora para um país distante.', [[1, 'Quero minha parte agora!']]],
    ['cidade', 'jovem* moca homem', 'Lá, ele gastou tudo em festas e coisas sem valor, até o dinheiro acabar.'],
    ['campo', 'jovem~ boi', 'Veio a fome, e ele foi cuidar de porcos. Com fome, pensou: "Vou voltar e pedir perdão ao meu pai."'],
    ['campo', 'anciao^ jovem#', 'O pai viu o filho de longe, correu, abraçou e beijou. E fez uma grande festa!', [[0, 'Meu filho voltou!']], 'i'],
  ]);
  add('criancas', 'Jesus ama as crianças e tem tempo para elas.', 'Deixem as crianças virem a mim.', 'Marcos 10:14', [
    ['campo', 'mulher menino menina mulher', 'Muitas mães levavam seus filhos para Jesus abençoar.'],
    ['campo', 'pescador& menino~ menina~', 'Mas os discípulos tentaram mandar as crianças embora.', [[0, 'O Mestre está ocupado!']]],
    ['campo', 'jesus^ menina* menino*', 'Jesus não gostou e disse: "Deixem as crianças virem a mim! O Reino de Deus é de quem é como elas."', [[0, 'Venham, crianças!']], 'i'],
    ['campo', 'menino* jesus* menina*', 'Jesus pegou as crianças no colo, colocou as mãos sobre elas e as abençoou.'],
  ]);
  add('zaqueu', 'Ninguém é pequeno demais para Jesus, e qualquer um pode mudar.', 'O Filho do Homem veio buscar e salvar o que estava perdido.', 'Lucas 19:10', [
    ['cidade', 'jovem~ homem mulher homem', 'Zaqueu era cobrador de impostos e enganava as pessoas. Ele queria ver Jesus, mas era baixinho e a multidão estava na frente.'],
    ['jardim', 'jovem!', 'Então Zaqueu correu e subiu numa árvore para ver Jesus passar.', [], 'i'],
    ['jardim', 'jesus> jovem*', 'Jesus parou bem embaixo da árvore e disse: "Zaqueu, desça depressa! Hoje vou ficar na sua casa."', [[0, 'Zaqueu, desça!']]],
    ['casa', 'jovem^ jesus*', 'Zaqueu ficou tão feliz que mudou de vida: deu metade do que tinha aos pobres e devolveu tudo o que tinha tirado.', [[0, 'Vou devolver tudo!']]],
  ]);
  add('entrada', 'Jesus é o Rei que vem com humildade e paz.', 'Hosana! Bendito é o que vem em nome do Senhor!', 'Mateus 21:9', [
    ['deserto', 'jesus burro', 'Jesus chegou a Jerusalém montado num jumentinho, como os profetas tinham dito.'],
    ['cidade', 'homem^ menina^ mulher^ menino^', 'O povo estendia mantos e ramos de palmeira no caminho e gritava: "Hosana! Bendito o que vem em nome do Senhor!"', [[1, 'Hosana!']], 'i'],
    ['cidade', 'jesus* menino* menina*', 'Até as crianças cantavam louvores a Jesus.'],
    ['templo', 'jesus>', 'Jesus foi ao templo e disse: "A casa do meu Pai é casa de oração."'],
  ]);
  add('ceia', 'Jesus nos ensinou a amar servindo uns aos outros.', 'Façam isto em memória de mim.', 'Lucas 22:19', [
    ['casa', 'pescador_ jesus_ jovem_', 'Na noite da Páscoa, Jesus jantou com seus doze discípulos.'],
    ['casa', 'jesus# pescador!', 'Jesus lavou os pés dos discípulos, como um servo. "Façam o mesmo uns pelos outros", Ele disse.', [[1, 'Mestre, os meus pés?']]],
    ['casa', 'jesus> pescador jovem', 'Depois partiu o pão e disse: "Isto é o meu corpo." E pegou o cálice: "Este é o meu sangue, dado por vocês."', [], 'i'],
    ['casa', 'jesus pescador# jovem#', 'Jesus pediu que eles fizessem isso sempre para lembrar dele. Depois cantaram um hino juntos.'],
  ]);
  add('cruz', 'Jesus deu a vida por amor a você.', 'Deus amou o mundo de tal maneira que deu o seu Filho único.', 'João 3:16', [
    ['noite', 'jesus# ', 'Depois da ceia, Jesus orou no jardim. Ele sabia que ia sofrer, mas disse ao Pai: "Seja feita a tua vontade."'],
    ['cidade', 'soldado jesus soldado', 'Jesus foi preso, mesmo sem ter feito nada de errado. Ele não reagiu, porque veio para nos salvar.'],
    ['monte', 'mulher~ jovem~', 'Jesus foi pregado numa cruz. Ali, Ele pediu ao Pai que perdoasse as pessoas. E deu a sua vida por amor a nós.', [], 'i'],
    ['noite', 'mulher# jovem#', 'Os amigos de Jesus colocaram o corpo dele num túmulo e ficaram muito tristes. Mas a história não termina aqui...'],
  ], ['Como você se sente sabendo que Jesus te ama tanto?', 'Para quem você pode mostrar esse amor hoje?']);
  add('ressurreicao', 'Jesus está vivo e venceu a morte para sempre!', 'Ele não está aqui; ressuscitou, como tinha dito!', 'Mateus 28:6', [
    ['deserto', 'mulher~ mulher~', 'No domingo bem cedinho, algumas mulheres foram ao túmulo de Jesus.', [], 'i'],
    ['deserto', 'anjo mulher! mulher!', 'A pedra estava rolada, e um anjo disse: "Não tenham medo! Jesus não está aqui. Ele ressuscitou!"', [[0, 'Ele está vivo!']]],
    ['jardim', 'jesus* mulher^', 'No caminho, Jesus mesmo apareceu para elas! Elas se ajoelharam, cheias de alegria.', [[0, 'Alegrem-se!']]],
    ['casa', 'jesus^ pescador* jovem*', 'Jesus apareceu também aos discípulos. Ele está vivo para sempre!'],
  ]);
  add('ascensao', 'Jesus voltou para o céu e vai voltar um dia.', 'Este mesmo Jesus voltará do mesmo modo como vocês o viram subir.', 'Atos 1:11', [
    ['monte', 'jesus> pescador jovem', 'Depois de ressuscitar, Jesus ficou quarenta dias com os discípulos. Disse: "Contem para o mundo todo o que viram!"'],
    ['ceu', 'jesus^', 'Então Jesus foi elevado ao céu, e uma nuvem o escondeu.', [], 'i'],
    ['monte', 'anjo pescador! jovem!', 'Dois anjos apareceram e disseram: "Este mesmo Jesus vai voltar!"', [[0, 'Ele vai voltar!']]],
    ['cidade', 'pescador* jovem* mulher*', 'Os discípulos voltaram para Jerusalém cheios de alegria, esperando o Espírito Santo prometido.'],
  ]);
  add('pentecostes', 'O Espírito Santo nos dá coragem para falar de Jesus.', 'Vocês receberão poder quando o Espírito Santo descer sobre vocês.', 'Atos 1:8', [
    ['casa', 'pescador# jovem# mulher#', 'Os discípulos estavam reunidos, orando juntos.'],
    ['casa', 'pescador! jovem! mulher!', 'De repente, veio do céu um barulho como de um vento forte, e línguas de fogo pousaram sobre cada um.', [], 'i'],
    ['cidade', 'pescador^ homem! mulher!', 'Cheios do Espírito Santo, eles começaram a falar em outras línguas. Gente de vários países entendia tudo!', [[0, 'Jesus está vivo!']]],
    ['cidade', 'pescador> homem* mulher* menino*', 'Pedro pregou sobre Jesus, e cerca de três mil pessoas creram naquele dia. A igreja tinha começado!'],
  ]);
  add('paulo', 'Ninguém está longe demais para o amor de Jesus.', 'Se alguém está em Cristo, é nova criação.', '2 Coríntios 5:17', [
    ['deserto', 'jovem& soldado', 'Saulo perseguia os cristãos e ia para Damasco prender mais gente.'],
    ['deserto', 'jovem!', 'No caminho, uma luz muito forte brilhou do céu, e ele caiu no chão. Uma voz disse: "Saulo, por que você me persegue? Eu sou Jesus."', [], 'i'],
    ['casa', 'jovem# homem>', 'Saulo ficou cego por três dias. Deus mandou Ananias orar por ele, e ele voltou a enxergar!', [[1, 'Irmão Saulo, Jesus me mandou.']]],
    ['cidade', 'jovem^ homem mulher', 'Saulo, agora chamado Paulo, passou a contar a todos que Jesus é o Filho de Deus.', [[0, 'Jesus mudou a minha vida!']]],
  ]);
  add('prisao', 'Louvar a Deus nos momentos difíceis abre portas.', 'Por volta da meia-noite, Paulo e Silas oravam e cantavam hinos a Deus.', 'Atos 16:25', [
    ['cidade', 'soldado jovem~ homem~', 'Paulo e Silas foram presos por falar de Jesus. Colocaram os pés deles em correntes.'],
    ['prisao', 'jovem^ homem^', 'À meia-noite, em vez de reclamar, eles oravam e cantavam louvores a Deus. Os outros presos escutavam.', [[0, 'Aleluia!']], 'i'],
    ['prisao', 'soldado! jovem homem', 'De repente, um terremoto abriu todas as portas e soltou as correntes!'],
    ['casa', 'soldado* jovem* homem*', 'O carcereiro ficou com medo, mas Paulo disse: "Estamos todos aqui!" Naquela noite, ele e sua família creram em Jesus.', [[0, 'O que devo fazer para ser salvo?']]],
  ]);
  add('naufragio', 'Mesmo na tempestade, Deus está no controle.', 'Tenham coragem, pois ninguém vai se perder.', 'Atos 27:22', [
    ['praia', 'jovem soldado', 'Paulo viajava de navio para Roma, como prisioneiro.'],
    ['tempestade', '', 'Veio uma tempestade tão forte que durou muitos dias. Todos perderam a esperança.'],
    ['barco', 'jovem> soldado! homem!', 'Mas um anjo falou com Paulo, e ele disse: "Coragem! Ninguém vai morrer!"', [[0, 'Deus vai nos salvar!']], 'i'],
    ['praia', 'jovem* soldado* homem*', 'O navio bateu e quebrou, mas todos chegaram à praia, nadando ou em pedaços de madeira. Ninguém se perdeu!'],
  ]);
  add('novoceu', 'O melhor ainda está por vir: Deus vai fazer tudo novo!', 'Eis que faço novas todas as coisas.', 'Apocalipse 21:5', [
    ['ceu', 'anciao!', 'O apóstolo João, já velhinho, recebeu de Deus uma visão maravilhosa do futuro.'],
    ['ceu', 'jesus^', 'Ele viu um novo céu e uma nova terra, e a cidade de Deus, brilhando como ouro e pedras preciosas.', [[0, 'Eu faço novas todas as coisas!']], 'i'],
    ['jardim', 'menino* menina* mulher* homem*', 'Lá não vai ter choro, nem dor, nem tristeza. Deus vai enxugar todas as lágrimas.'],
    ['ceu', 'jesus* menino* menina* leao ovelha', 'E Deus vai morar com o seu povo para sempre. A grande caminhada termina com uma festa que nunca acaba!'],
  ], ['O que você imagina que vai ter no céu?', 'Quem você quer encontrar lá?']);

  Object.assign(STORY_DATA, S);
})();
