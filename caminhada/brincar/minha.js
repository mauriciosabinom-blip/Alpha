/* ==========================================================================
   MINHA HISTÓRIA — o mundinho do dia a dia da criança.
   v1 11/12/2026: mapa "Meu Mundo" (seta no mapa das histórias gira o mundo), casa/escola/quadra.
   v2 12/12/2026 (pedido do usuário):
   - Criar personagem numa TELA PRÓPRIA (botão), montando tudo peça por peça: idade, altura, corpo,
     pele, olhos, sobrancelha, nariz, boca, cabelo e cor, blusa, parte de baixo, sapatos e as cores.
     As peças são do Gemini (minha_boneco.js); todo personagem criado ANDA com passos e para natural.
   - Casa LARGA: 6 cômodos lado a lado (quarto dos pais, cozinha, SALA (visão inicial), meu quarto,
     quarto dos irmãos, banheiro); arrasta a tela para o lado para andar pela casa.
   - Família e Móveis/Amigos em ABA LATERAL pequena (estilo Avatar World), sem cobrir a cena.
   - Tocar no móvel GIRA o móvel (vira de lado); arrastar move; soltar cai no chão.
   - Tocar no chão: o personagem escolhido (o último tocado) anda até lá.
   Tudo salvo no aparelho (localStorage 'mh_v2'; a família do v1 é convertida).
   ========================================================================== */
(() => {
  const IMGM = 'img/';
  const $m = s => document.querySelector(s);
  const el = (tag, cls, pai) => { const e = document.createElement(tag); if (cls) e.className = cls; if (pai) pai.appendChild(e); return e; };
  const som = n => { try { SFX.play(n); } catch { } };
  let emLugar = false; // dentro de casa/escola/quadra...: brincadeira sem voz (pedido 12/12/2026)
  const fala = t => { if (emLugar) return; try { VOICE.papo(t); } catch { } };
  const sorte = a => a[Math.floor(Math.random() * a.length)];

  // ---------- catálogo ----------
  const PAPEIS = [['eu', 'Eu', '⭐'], ['papai', 'Papai', '👨'], ['mamae', 'Mamãe', '👩'], ['irmao', 'Irmão', '👦'], ['irma', 'Irmã', '👧'], ['bebe', 'Bebê', '👶'],
    ['vovo', 'Vovó', '👵'], ['vovô', 'Vovô', '👴'], ['amigo', 'Amigo', '🧒'], ['amiga', 'Amiga', '👧'], ['bicho', 'Bichinho', '🐶']];
  const NOMEPAPEL = Object.fromEntries(PAPEIS.map(p => [p[0], p[1]]));
  const BICHOS = ['cachorro1', 'cachorro2', 'gato1', 'gato2', 'coelho', 'papagaio'];
  const ALTBICHO = { cachorro1: 112, cachorro2: 86, gato1: 86, gato2: 86, coelho: 74, papagaio: 104 };
  const SOMBICHO = { cachorro1: 'Au au!', cachorro2: 'Au au!', gato1: 'Miau!', gato2: 'Miau!', coelho: 'Nhac nhac!', papagaio: 'Currupaco!' };
  // CATÁLOGO DE MÓVEIS (21/12/2026). Cada móvel tem POSIÇÕES de verdade (desenhos do Gemini): f = de frente (encosta na parede do fundo),
  // l = de lado (olha para a direita; espelha para a esquerda), c = de costas, d = em diagonal (espelha).
  // Cada posição: h = altura no mundo, p = profundidade que ocupa no chão (física: ninguém passa por dentro), s = lugares:
  //   { x, y } sentar de frente • { x, y, lado:1 } sentar de perfil • tras:1 = o móvel fica na frente (braço do sofá, grade do berço) • { ang, x, y, comp, cob } deitar: x,y = centro da cabeça no travesseiro; ang = giro; comp = espaço do queixo ao pé da cama; cob = qual coberta (COBERTA); beira = lugar de sentar na beirada
  // CAMAS EM CAMADAS (21/12/2026): cama -> pessoa -> coberta com o volume do corpo -> grade/escada. Contornos em % do desenho.
  const COBERTA = {
    cama: [[16.5, 35.5], [25, 33], [50, 31.5], [75, 33], [84, 35.5], [89, 41], [90.5, 47], [94, 57], [91, 65], [80, 61], [65, 59], [50, 58.5], [35, 59], [20, 61], [10, 65], [7, 55], [10, 46], [12, 39]],
    cama_lado: [[40, 33.3], [48, 33.3], [52, 35], [80, 35], [86, 40], [92, 51], [94.3, 60], [94, 79], [88, 81.3], [60, 81], [40, 81.6], [29, 81], [28.3, 60], [32, 48], [36, 39]],
    cama_diag: [[15.6, 63], [17, 53], [20, 44], [27, 38], [40, 32], [52, 29.3], [60, 31], [66, 35], [80, 39], [93, 47.5], [82, 48.5], [70, 53], [63, 59], [60, 52], [57, 56], [56.5, 78], [55, 82.5], [51, 82], [46, 77], [36, 74], [28, 67], [24, 66]],
    casal: [[17.5, 38.5], [30, 36.6], [33, 38.4], [66, 38.4], [68, 36.6], [82, 38.5], [87, 44], [88.5, 50], [93, 58], [89, 65.5], [11, 65.5], [7, 58], [12, 50], [13, 43]],
    casal_lado: [[36.5, 34.2], [44, 34.6], [47, 36], [80, 36.2], [86, 42], [92, 53], [95, 64], [95, 82], [70, 83.7], [40, 83], [36, 84.7], [25.3, 83], [25.3, 64], [28, 55], [32, 47], [36, 40]],
    casal_diag: [[11, 62], [13, 52], [16, 46], [25, 41], [40, 37], [55, 31.3], [60, 31.3], [67, 35.3], [85, 43], [94, 51.5], [70, 58.5], [52, 64.5], [50, 60], [46, 60], [45, 84], [42, 85.3], [37, 80], [27, 73], [19, 67], [14, 65]],
    beliche_b: [[34, 61.4], [40, 61.6], [42, 62.6], [82, 62.6], [90, 68], [94.5, 76], [94.5, 83], [90, 86], [70, 85.6], [50, 86.6], [33, 86], [23, 86], [22.6, 78], [26, 71], [30, 65]],
    beliche_c: [[29, 18], [34, 16.4], [84, 17], [91, 21], [95, 28], [95, 33.4], [32, 33.4], [22.4, 34], [22.4, 28], [25, 22]],
    berco: [[33, 45.6], [40, 45.6], [44, 47], [86, 47], [91, 55], [95, 66], [94, 77], [27, 77], [24.8, 72], [26, 62], [30, 50]],
    berco_lado: [[17, 53], [30, 49.5], [50, 48], [70, 49.5], [83, 53], [92, 70], [92, 79], [8, 79], [8, 70]],
  };
  const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const GRADE = { // o que fica na frente de quem está deitado: grade e escada
    beliche: [ret(0, 9, 5.4, 100), ret(5, 15.8, 68, 20.3), ret(5, 24, 68, 28.7), ret(67.6, 15, 72, 40), ret(5, 33, 95, 40), ret(72.3, 33.5, 75.3, 91), ret(89, 33.5, 92, 91), ...[44, 56.4, 68.3, 80.7].map(y => ret(75, y, 89.5, y + 3))],
    berco: [ret(3.6, 19.2, 96, 25.8), ret(3.6, 76.7, 96, 84), ...[10.2, 18.7, 27.2, 35.7, 44, 52.4, 61.1, 69.7, 78.1, 86.2].map(x => ret(x, 25, x + 3, 77.5))],
    berco_lado: [ret(0, 26, 7, 100), ret(93, 26, 100, 100), [[7, 28], [20, 25], [50, 20.5], [80, 25], [93, 28], [93, 37.5], [7, 37.5]], ret(6, 79, 94, 88), ...[9.3, 22.2, 33, 42.8, 53.6, 64.2, 74.4, 84.2].map(x => ret(x, 37, x + 3.6, 80))],
  };
  // posições deitado (tocar em quem está na cama passa para a próxima): v = de que lado se vê o corpo, cob = coberto
  const SONO = [{ v: 'frente', cob: 1 }, { v: 'perfil', cob: 1 }, { v: 'frente' }, { v: 'perfil' }, { beira: 1 }];
  // cama vista de frente: de barriga para cima, virado para um lado, para o outro e sentado recostado (acordado, pernas cobertas)
  const SONOF = [{ v: 'frente', cob: 1 }, { v: 'perfil', cob: 1 }, { v: 'perfil', cob: 1, esp: 1 }, { v: 'frente', cob: 1, senta: 1 }];
  const sonos = V => V.ang === 0 ? SONOF : V.beira ? SONO : SONO.slice(0, 4);
  const F2 = (y, ...xs) => xs.map(x => ({ x, y }));
  const MOVEIS = [
    { k: 'cama', nome: 'Cama de solteiro', g: 'Quarto', v: { f: { h: 273, p: 94, s: [{ ang: 0, x: .5, y: .165, comp: 76, cob: 'cama' }] }, l: { h: 215, p: 60, s: [{ ang: -87, x: .2, y: .325, comp: 196, cob: 'cama_lado', beira: { x: .66, y: .6 } }] }, c: { h: 252, p: 94 }, d: { h: 215, p: 82, s: [{ ang: -67, x: .29, y: .25, comp: 120, cob: 'cama_diag' }] } } },
    { k: 'casal', nome: 'Cama de casal', g: 'Quarto', v: { f: { h: 258, p: 94, s: [{ ang: 0, x: .345, y: .235, comp: 66, cob: 'casal' }, { ang: 0, x: .655, y: .235, comp: 66, cob: 'casal' }] }, l: { h: 225, p: 74, s: [{ ang: -88, x: .27, y: .27, comp: 184, cob: 'casal_lado' }, { ang: -88, x: .2, y: .44, comp: 200, cob: 'casal_lado', beira: { x: .66, y: .63 } }] }, d: { h: 262, p: 98, s: [{ ang: -59, x: .41, y: .24, comp: 140, cob: 'casal_diag' }, { ang: -59, x: .21, y: .335, comp: 140, cob: 'casal_diag' }] } } },
    { k: 'beliche', nome: 'Beliche', g: 'Quarto', v: { d: { h: 306, p: 46, img: 'beliche', s: [{ ang: -87, x: .185, y: .635, comp: 200, cob: 'beliche_b' }, { ang: -88, x: .185, y: .125, comp: 200, cob: 'beliche_c' }] } } },
    { k: 'berco', nome: 'Berço', g: 'Quarto', bebe: 1, v: { f: { h: 145, p: 40, s: [{ ang: -87, x: .2, y: .475, comp: 100, cob: 'berco' }] }, l: { h: 140, p: 74, s: [{ ang: 0, x: .5, y: .46, comp: 36, cob: 'berco_lado', sobe: .85 }] } } },
    { k: 'guarda', nome: 'Guarda-roupa', g: 'Quarto', v: { f: { h: 290, p: 26 }, l: { h: 290, p: 34 } } },
    { k: 'comoda', nome: 'Cômoda', g: 'Quarto', v: { f: { h: 142, p: 24 }, l: { h: 142, p: 34 } } },
    { k: 'criado', nome: 'Criado-mudo', g: 'Quarto', v: { f: { h: 156, p: 22 }, l: { h: 162, p: 26 } } },
    { k: 'bau', nome: 'Baú de brinquedos', g: 'Quarto', v: { f: { h: 112, p: 28 }, l: { h: 118, p: 32 } } },
    { k: 'escrivaninha', nome: 'Escrivaninha', g: 'Quarto', v: { f: { h: 168, p: 28 }, l: { h: 168, p: 36 } } },
    { k: 'sofa', nome: 'Sofá', g: 'Sala', v: { f: { h: 158, p: 34, s: F2(.52, .33, .67) }, l: { h: 164, p: 50, s: [{ x: .46, y: .52, lado: 1, tras: 1 }] }, c: { h: 162, p: 34 } } },
    { k: 'poltrona', nome: 'Poltrona', g: 'Sala', v: { f: { h: 146, p: 32, s: F2(.54, .5) }, l: { h: 144, p: 40, s: [{ x: .44, y: .53, lado: 1, tras: 1 }] }, c: { h: 144, p: 32 } } },
    { k: 'tv', nome: 'TV', g: 'Sala', v: { f: { h: 178, p: 26 }, l: { h: 190, p: 34 }, c: { h: 190, p: 26 } } },
    { k: 'estante', nome: 'Estante de livros', g: 'Sala', v: { f: { h: 270, p: 24 }, l: { h: 270, p: 32 } } },
    { k: 'mesinha', nome: 'Mesinha de centro', g: 'Sala', v: { f: { h: 76, p: 30 }, l: { h: 82, p: 44 } } },
    { k: 'pufe', nome: 'Pufe', g: 'Sala', v: { f: { h: 66, p: 26, s: F2(.24, .5) } } },
    { k: 'luminaria', nome: 'Luminária', g: 'Sala', v: { f: { h: 250, p: 14, lc: .5 } } },
    { k: 'aquario', nome: 'Aquário', g: 'Sala', v: { f: { h: 158, p: 26 }, l: { h: 172, p: 34 } } },
    { k: 'geladeira', linha: 2, nome: 'Geladeira', g: 'Cozinha', v: { f: { h: 250, p: 26 }, l: { h: 250, p: 34 } } },
    { k: 'fogao', linha: 1, nome: 'Fogão', g: 'Cozinha', v: { f: { h: 152, p: 26 }, l: { h: 152, p: 34 } } },
    { k: 'mesa', nome: 'Mesa redonda', g: 'Cozinha', v: { f: { h: 110, p: 36 } } },
    { k: 'mesaret', nome: 'Mesa comprida', g: 'Cozinha', v: { f: { h: 118, p: 36 }, l: { h: 128, p: 56 } } },
    { k: 'cadeira', nome: 'Cadeira', g: 'Cozinha', v: { f: { h: 148, p: 22, s: F2(.5, .5) }, l: { h: 148, p: 22, s: [{ x: .36, y: .48, lado: 1 }] }, c: { h: 146, p: 22 } } },
    { k: 'balcaopia', linha: 2, nome: 'Balcão com pia', g: 'Cozinha', v: { f: { h: 150, p: 26 } } }, { k: 'balcao', linha: 4, nome: 'Balcão', g: 'Cozinha', v: { f: { h: 120, p: 26 }, l: { h: 124, p: 44 } } },
    { k: 'armario2', aereo: 1, nome: 'Armário 2 portas', g: 'Cozinha', parede: 1, fundo: 1, v: { f: { h: 97 } } }, { k: 'armario3', aereo: 1, nome: 'Armário 3 portas', g: 'Cozinha', parede: 1, fundo: 1, v: { f: { h: 97 } } },
    { k: 'banheira', nome: 'Banheira', g: 'Banheiro', v: { f: { h: 131, p: 40, s: [{ x: .55, y: .55, tras: 1, corta: 1 }] }, l: { h: 156, p: 66, s: [{ x: .5, y: .62, corta: .5 }] } } }, { k: 'chuveiro', nome: 'Chuveiro', g: 'Banheiro', v: { f: { h: 340, p: 40, s: [{ x: .5, y: .935, banho: 1 }] } } }, { k: 'vaso', nome: 'Vaso', g: 'Banheiro', v: { f: { h: 134, p: 28, s: F2(.55, .5) }, l: { h: 138, p: 32, s: [{ x: .68, y: .5, lado: 1 }] } } },
    { k: 'pia', nome: 'Pia', g: 'Banheiro', parede: 1, fundo: 1, v: { f: { h: 100 } } }, { k: 'toalha', nome: 'Toalha', g: 'Banheiro', parede: 1, v: { f: { h: 82 } } }, { k: 'papelh', nome: 'Papel', g: 'Banheiro', parede: 1, v: { f: { h: 36 } } },
    // parede: 1 = pendurado • fundo: 1 = só na parede do fundo • teto: 1 = preso no teto • troca = tocar no modo móveis passa para o próximo modelo
    { k: 'jgrande', nome: 'Janela grande', g: 'Janelas', parede: 1, fundo: 1, troca: 'j', v: { f: { h: 167 } } }, { k: 'jquadrada', nome: 'Janela quadrada', g: 'Janelas', parede: 1, fundo: 1, troca: 'j', v: { f: { h: 142 } } }, { k: 'jarco', nome: 'Janela em arco', g: 'Janelas', parede: 1, fundo: 1, troca: 'j', v: { f: { h: 188 } } },
    { k: 'jredonda', nome: 'Janela redonda', g: 'Janelas', parede: 1, fundo: 1, troca: 'j', v: { f: { h: 152 } } }, { k: 'jflores', nome: 'Janela com flores', g: 'Janelas', parede: 1, fundo: 1, troca: 'j', v: { f: { h: 176 } } }, { k: 'jnoite', nome: 'Janela da noite', g: 'Janelas', parede: 1, fundo: 1, troca: 'j', v: { f: { h: 160 } } },
    { k: 'crosa', nome: 'Cortina rosa', g: 'Cortinas', parede: 1, fundo: 1, troca: 'c', v: { f: { h: 243 } } }, { k: 'claranja', nome: 'Cortina laranja', g: 'Cortinas', parede: 1, fundo: 1, troca: 'c', v: { f: { h: 243 } } }, { k: 'cestrela', nome: 'Cortina de estrelas', g: 'Cortinas', parede: 1, fundo: 1, troca: 'c', v: { f: { h: 243 } } }, { k: 'cbranca', nome: 'Cortina de renda', g: 'Cortinas', parede: 1, fundo: 1, troca: 'c', v: { f: { h: 243 } } }, { k: 'cbolinha', nome: 'Cortina de bolinhas', g: 'Cortinas', parede: 1, fundo: 1, troca: 'c', v: { f: { h: 243 } } }, { k: 'croxa', nome: 'Cortina roxa', g: 'Cortinas', parede: 1, fundo: 1, troca: 'c', v: { f: { h: 243 } } },
    { k: 'lcobre', nome: 'Luz de cobre', g: 'Luzes do teto', parede: 1, teto: 1, troca: 'l', v: { f: { h: 116 } } }, { k: 'lestrela', nome: 'Luz de estrelas', g: 'Luzes do teto', parede: 1, teto: 1, troca: 'l', v: { f: { h: 116 } } }, { k: 'lpreta', nome: 'Luz preta', g: 'Luzes do teto', parede: 1, teto: 1, troca: 'l', v: { f: { h: 116 } } }, { k: 'lglobos', nome: 'Lustre de globos', g: 'Luzes do teto', parede: 1, teto: 1, troca: 'l', v: { f: { h: 116 } } }, { k: 'lbalao', nome: 'Luz de balão', g: 'Luzes do teto', parede: 1, teto: 1, troca: 'l', v: { f: { h: 128 } } },
    { k: 'qbarco', nome: 'Barquinho', g: 'Parede', parede: 1, v: { f: { h: 92 } } }, { k: 'qarca', nome: 'Arca de Noé', g: 'Parede', parede: 1, v: { f: { h: 92 } } },
    { k: 'qleao', nome: 'Leão', g: 'Parede', parede: 1, v: { f: { h: 108 } } }, { k: 'qmontanha', nome: 'Pôr do sol', g: 'Parede', parede: 1, v: { f: { h: 122 } } },
    { k: 'qflores', nome: 'Flores', g: 'Parede', parede: 1, v: { f: { h: 106 } } }, { k: 'qfamilia', nome: 'Fotos da família', g: 'Parede', parede: 1, v: { f: { h: 72 } } },
    { k: 'relogio', nome: 'Relógio', g: 'Parede', parede: 1, v: { f: { h: 78 } } }, { k: 'espelho', nome: 'Espelho', g: 'Parede', parede: 1, v: { f: { h: 122 } } },
    { k: 'prateleira', nome: 'Prateleira', g: 'Parede', parede: 1, v: { f: { h: 76 } } }, { k: 'qcolina', nome: 'Colinas', g: 'Parede', parede: 1, v: { f: { h: 70 } } }, { k: 'qtulipa', nome: 'Tulipa', g: 'Parede', parede: 1, v: { f: { h: 52 } } }, { k: 'qcoracao', nome: 'Coração', g: 'Parede', parede: 1, v: { f: { h: 76 } } }, { k: 'qamigos', nome: 'Amigos', g: 'Parede', parede: 1, v: { f: { h: 94 } } }, { k: 'qcasinha', nome: 'Casinha', g: 'Parede', parede: 1, v: { f: { h: 84 } } }, { k: 'qpapel', nome: 'Desenho de flores', g: 'Parede', parede: 1, v: { f: { h: 80 } } }, { k: 'qfoguete', nome: 'Foguete', g: 'Parede', parede: 1, v: { f: { h: 92 } } }, { k: 'qbolas', nome: 'Bolas', g: 'Parede', parede: 1, v: { f: { h: 88 } } }, { k: 'pbrinquedo', nome: 'Prateleira de brinquedos', g: 'Parede', parede: 1, v: { f: { h: 64 } } }, { k: 'varal', nome: 'Varal de estrelas', g: 'Parede', parede: 1, v: { f: { h: 42 } } },
    { k: 'planta', nome: 'Planta', g: 'Enfeites', v: { f: { h: 165, p: 18, lc: .5 } } }, { k: 'girassol', nome: 'Girassóis', g: 'Enfeites', v: { f: { h: 150, p: 16, lc: .5 } } },
    { k: 'cacto', nome: 'Cacto', g: 'Enfeites', v: { f: { h: 90, p: 14, lc: .7 } } }, { k: 'arvore', nome: 'Arvorezinha', g: 'Enfeites', v: { f: { h: 235, p: 18, lc: .45 } } },
    // tapetes: vistos de cima e projetados no chão por brincar_imgtool/tapetes.js (deitado, em pé e em diagonal)
    ...[['tapete', 'Redondo', 74], ['tnuvem', 'Nuvens', 108], ['tcoracao', 'Coração', 98, 0, 100], ['testrela', 'Estrela', 105, 0, 110], ['tflor', 'Flor', 109, 0, 104], ['turso', 'Ursinho', 93, 0, 104], ['txadrez', 'Quadradinhos', 108, 0, 124], ['tapetestar', 'Azul de estrelas', 78, 105, 110], ['tnoite', 'Noite', 76, 136, 130], ['tarcoiris', 'Arco-íris', 76, 136, 130], ['tpista', 'Pista de carrinhos', 85, 149, 144], ['tpersa', 'Persa', 76, 136, 130], ['tbanho', 'De banheiro', 53, 89, 90]]
      .map(([k, nome, f, l, d]) => ({ k, nome, g: 'Tapetes', chao: 1, v: { f: { h: f, s: F2(.6, .32, .68) }, ...(l && { l: { h: l, s: F2(.55, .5), reto: 1 } }), ...(d && { d: { h: d, s: F2(.58, .38, .62) } }) } })),
    { k: 'tapetefranja', nome: 'De franjas', g: 'Tapetes', chao: 1, v: { d: { h: 94, img: 'tapetefranja', s: F2(.6, .36, .64) } } } ];
  const CAT = {}; const SUF = { f: '', l: '_lado', c: '_costas', d: '_diag' };
  for (const M of MOVEIS) { CAT[M.k] = M; M.pos = []; for (const k of ['f', 'l', 'c', 'd']) if (M.v[k]) { const v = M.v[k]; v.k = k; v.img = v.img || M.k + SUF[k]; M.pos.push({ v, flip: 0 }); if ((k === 'l' || k === 'd') && !v.reto) M.pos.push({ v, flip: 1 }); } }
  const BGH = 640;
  const LUGARES = {
    casa: { nome: 'Minha Casa', w: 5664, chao: [498, 630], comodo: 944, inicio: 2.5,
      parede: () => 486, // casa em corte: parede do fundo reta de ponta a ponta; entre os cômodos só uma parede fina com o vão da porta (minha_comodo.js)
      // o fundo é só parede, chão e portas: janelas, cortinas, luzes, armários e banheiro são móveis (tudo sai e troca)
      abas: ['familia', 'moveis', 'comodo'],
      comodos: ['Quarto do papai e da mamãe', 'Cozinha', 'Sala', 'Meu quarto', 'Quarto dos irmãos', 'Banheiro'] },
    escola: { nome: 'Minha Escola', bg: 'mh_bg_escola2.webp', w: 1662, chao: [430, 628], vista: 1000, parede: x => x < 236 ? 430 + (236 - x) * .29 : 426, fixos: [[232, 402, 446], [758, 950, 462], [1466, 1662, 438]], abas: ['familia', 'amigos'] },
    quadra: { nome: 'A Quadra', bg: 'mh_bg_quadra.webp', w: 1493, chao: [462, 632], vista: 1000,
      // traves desenhadas no fundo: boca do gol (x da linha do gol, x do fundo da rede, faixa de profundidade y)
      gols: [{ lado: -1, linha: 240, rede: 120, y0: 446, y1: 500 }, { lado: 1, linha: 1253, rede: 1373, y0: 446, y1: 500 }], abas: ['familia', 'amigos', 'bola'] },
    praca: { nome: 'A Praça', bg: 'mh_bg_praca.webp', w: 1493, chao: [492, 628], vista: 1000, abas: ['familia', 'amigos', 'bola'] },
    igreja: { nome: 'A Igreja', bg: 'mh_bg_igreja.webp', w: 1493, chao: [535, 630], vista: 1000, abas: ['familia', 'amigos'] },
    sorveteria: { nome: 'A Sorveteria', bg: 'mh_bg_sorveteria.webp', w: 1493, chao: [520, 630], vista: 1000, fixos: [[72, 300, 560]], abas: ['familia', 'amigos'] },
  };
  const SIZE = {};
  const carregaImg = n => new Promise(res => { const im = new Image(); im.onload = () => { SIZE[n] = [im.naturalWidth, im.naturalHeight]; res(true); }; im.onerror = () => res(false); im.src = IMGM + 'obj_mh_' + n + '.webp?v=2'; });
  let prontos = null;
  const carrega = () => prontos || (prontos = Promise.all([BONECO.pronto, ...BICHOS.map(carregaImg), ...MOVEIS.flatMap(m => m.pos.filter(p => !p.flip).map(p => carregaImg(p.v.img).then(ok => { if (!ok) m.pos = m.pos.filter(q => q.v !== p.v); })))]).then(() => { for (let i = MOVEIS.length; i--;) if (!MOVEIS[i].pos.length) { delete CAT[MOVEIS[i].k]; MOVEIS.splice(i, 1); } }));

  // ---------- dados salvos ----------
  const CHAVE = 'mh_v2';
  let D; try { D = JSON.parse(localStorage.getItem(CHAVE)); } catch { }
  if (!D) { D = { familia: [], lugares: {} };
    try { const v1 = JSON.parse(localStorage.getItem('mh_v1')); if (v1 && v1.familia) D.familia = v1.familia.map(p => p.papel === 'bicho' ? { ...p } : { id: p.id, papel: p.papel, nome: p.nome, cfg: null }); } catch { } }
  D.familia = D.familia || []; D.lugares = D.lugares || {};
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch { } };
  let uid = Date.now() % 100000;
  const cfgDe = p => p.cfg || (p.cfg = BONECO.aleatorio(p.papel));

  // ---------- estilos ----------
  const css = el('style', '', document.head);
  css.textContent = `
#mh { position: fixed; inset: 0; z-index: 9300; background: #23c1c7; overflow: hidden; font-family: inherit; user-select: none; -webkit-user-select: none; }
#mh[hidden] { display: none; }
#mh button { font-family: inherit; }
.mh-mapa { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.mh-mapimg { position: relative; background-size: 100% 100%; flex: none; }
.mh-lugar { position: absolute; transform: translate(-50%, -50%); border: 0; background: #fffffff0; border-radius: 999px; padding: .35em .8em; font-weight: 800; font-size: clamp(12px, 2.2vw, 18px); color: #3b2616; box-shadow: 0 3px 0 #0003; cursor: pointer; white-space: nowrap; }
.mh-lugar.ok { background: #ffd35c; animation: mhpulsa 1.6s ease-in-out infinite; }
.mh-lugar.breve { opacity: .8; }
@keyframes mhpulsa { 50% { transform: translate(-50%, -50%) scale(1.08); } }
.mh-topo { position: absolute; left: 10px; top: 10px; z-index: 30; display: flex; gap: 8px; }
.mh-bt { border: 0; border-radius: 16px; background: #fff; color: #3b2616; font-weight: 800; font-size: clamp(13px, 2.2vw, 18px); padding: .45em .9em; box-shadow: 0 3px 0 #0003; cursor: pointer; }
.mh-bt.ama { background: #ffd35c; }
.mh-criar { position: absolute; right: 12px; bottom: 12px; z-index: 30; font-size: clamp(15px, 2.6vw, 22px); padding: .6em 1.1em; animation: mhpulsa2 1.8s ease-in-out infinite; }
@keyframes mhpulsa2 { 50% { transform: scale(1.06); } }
.mh-tit { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); z-index: 30; background: #fff; border-radius: 999px; padding: .3em 1em; font-weight: 800; color: #3b2616; font-size: clamp(14px, 2.4vw, 20px); box-shadow: 0 3px 0 #0003; white-space: nowrap; pointer-events: none; }
/* lugar */
.mh-cena { position: absolute; inset: 0; z-index: 0; overflow-x: auto; overflow-y: hidden; touch-action: pan-x; scrollbar-width: none; }
.mh-cena::-webkit-scrollbar { display: none; }
.mh-fundo { position: absolute; top: 0; height: 100%; z-index: 0; pointer-events: none; }
.mh-box { position: absolute; pointer-events: none; } .mh-box[hidden] { display: none; } .mh-box svg { display: block; overflow: visible; } .mh-box .reg { pointer-events: auto; cursor: pointer; } .mh-box .aro { fill: #fff; stroke: #4a2a14; stroke-width: 2; } .mh-box .reg path { fill: #56b4e6; }
.mh-box.agua .aro { fill: #ffd35c; } .mh-box.tem:not(.agua) .reg { animation: mhreg 1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; } @keyframes mhreg { 50% { transform: scale(1.18); } }
.mh-box .jato { display: none; stroke: #8fd0f2; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 13 15; opacity: .85; fill: none; } .mh-box.agua .jato { display: block; } .mh-box .jato path { animation: mhjato .42s linear infinite; } @keyframes mhjato { from { stroke-dashoffset: 28; } to { stroke-dashoffset: 0; } }
.mh-box .porta { transform: translateX(-3%) scaleX(0); transform-origin: 4% 50%; opacity: 0; transition: transform .45s ease, opacity .2s .25s; } .mh-box.on .porta { transform: none; opacity: 1; transition: transform .45s ease, opacity .1s; }
.mh-box .lava { opacity: 0; transition: opacity .25s; } .mh-box.on .lava { opacity: 1; transition: opacity .3s .45s; } .mh-box .mao path { fill: none; stroke-linecap: round; } .mh-box .mao { animation: mhmao .5s ease-in-out infinite alternate; } .mh-box .mao.d { animation-delay: -.5s; } @keyframes mhmao { from { transform: translate(-4px, 3px); } to { transform: translate(5px, -4px); } }
.mh-box .esp circle { fill: #fff; stroke: #b9d8e6; stroke-width: 1.4; animation: mhesp .6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; } @keyframes mhesp { from { transform: scale(.88); } to { transform: scale(1.1) translateY(-1px); } }
.mh-armacao { position: absolute; pointer-events: none; background: linear-gradient(#a8662f, #8f5527); border: 2px solid #4a2a14; border-top: 0; border-radius: 0 0 3px 3px; }
.mh-mundo { position: absolute; left: 0; background-size: 100% 100%; }
.mh-obj { position: absolute; background-size: 100% 100%; background-repeat: no-repeat; touch-action: none; cursor: grab; transform-origin: 50% 100%; }
.mh-obj[data-t=movel] { touch-action: pan-x; cursor: pointer; } .mh-edita .mh-obj[data-t=movel] { touch-action: none; cursor: grab; }
.mh-obj[data-t=movel]:not(.mh-parede):not(.mh-tapete)::before { content: ''; position: absolute; left: 1%; right: 1%; bottom: -5px; height: 12px; background: radial-gradient(closest-side, #3b261655, #3b261600); pointer-events: none; }
.mh-parede { filter: drop-shadow(2px 3px 2px #0004); }
.mh-deita .mh-nome, .mh-deita.sel::after, .mh-deita > .bn-raiz { display: none; }
.mh-foto { filter: drop-shadow(0 3px 2px #0004); position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; animation: mhResp 3.4s ease-in-out infinite; } @keyframes mhResp { 50% { scale: 1.012 1; } }
.mh-cob { position: absolute; pointer-events: none; }
.mh-gr { grid-column: 1/-1; font-weight: 900; font-size: 13px; color: #8a5a24; margin-top: 4px; } .mh-it.larga { grid-column: 1/-1; aspect-ratio: auto; padding: .6em; font-weight: 900; font-size: 13px; color: #3b2616; background: #ffd35c; }
.mh-tabs { display: flex; gap: 4px; padding: 2px 8px 4px; } .mh-tabs button { flex: 1; border: 0; border-radius: 999px; background: #f3e4c3; font: 800 12px/1 inherit; font-family: inherit; color: #3b2616; padding: .6em 0; cursor: pointer; } .mh-tabs button.on { background: #ffd35c; }
.mh-cores .mh-it canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .mh-cores .mh-it.on { border-color: #45c97a; box-shadow: 0 0 0 2px #45c97a; }
.mov .mh-it { background-size: 82% 66%; background-position: 50% 28%; } .mov .mh-it.larga { background-image: none; }
.mh-obj.pega { filter: drop-shadow(0 10px 8px #0005); cursor: grabbing; }
.mh-obj.gira { animation: mhgira .35s; }
.mh-obj.toc { animation: mhtoc .32s; transform-origin: 50% 100%; }
@keyframes mhtoc { 30% { scale: 1.04 .95; } 65% { scale: .98 1.03; } }
.mh-edita .mh-obj[data-t=movel] { outline: 3px dashed #fff9; outline-offset: -4px; border-radius: 14px; }
/* modo móveis: as pessoas ficam paradas e clarinhas, sem receber toque (dá para pegar o móvel atrás delas) */
.mh-edita .mh-obj:not([data-t=movel]) { pointer-events: none; opacity: .45; } .mh-edita .mh-obj.sel::after { display: none; } .mh-edita .mh-ladobt[data-a=mudar] { display: none; }
.mh-xis { position: absolute; z-index: 9500; width: 40px; height: 40px; border-radius: 50%; border: 3px solid #fff; background: #ff5a4f; color: #fff; font: 900 18px system-ui; padding: 0; box-shadow: 0 3px 6px #0005; cursor: pointer; } .mh-xis[hidden] { display: none; }
.mh-edita .mh-obj.mh-marca { outline: 3px solid #ffd35c; }
.mh-cort { clip-path: polygon(-4% -8%, 104% -8%, 104% 104%, 66% 104%, 70% 60%, 66% 14%, 34% 14%, 30% 60%, 34% 104%, -4% 104%); } /* o vão da cortina deixa tocar na janela */
.mh-editbar { position: absolute; left: 50%; bottom: 12px; translate: -50% 0; z-index: 40; display: none; gap: 10px; align-items: center; background: #fff; border-radius: 999px; padding: 6px 8px 6px 16px; font: 700 clamp(12px, 2.2vw, 16px) system-ui; color: #a0521c; box-shadow: 0 4px 14px #0003; white-space: nowrap; }
.mh-edita .mh-editbar { display: flex; } .mh-edita .mh-dica { display: none; }
.mh-editbar button { border: 0; border-radius: 999px; background: #3fbf6a; color: #fff; font: 800 1em system-ui; padding: .45em 1em; }
@keyframes mhgira { 50% { scale: 1.08 .94; } }
.mh-obj.sel::after { content: '⬇'; position: absolute; left: 50%; top: -34px; transform: translateX(-50%); font-size: 26px; color: #ffd35c; text-shadow: 0 2px 0 #3b2616, 0 0 6px #fff; animation: mhsel 1s ease-in-out infinite; pointer-events: none; }
@keyframes mhsel { 50% { top: -24px; } }
.mh-nome { position: absolute; left: 50%; bottom: 100%; transform: translateX(-50%); background: #fff; color: #3b2616; font-weight: 800; border-radius: 999px; padding: .1em .6em; font-size: 13px; white-space: nowrap; box-shadow: 0 2px 0 #0002; pointer-events: none; opacity: 0; transition: opacity .3s; z-index: 2; }
.mh-obj.fala .mh-nome { opacity: 1; }
.mh-comodo { position: absolute; left: 50%; top: 52px; transform: translateX(-50%); z-index: 29; background: #3b2616cc; color: #fff; border-radius: 999px; padding: .2em .9em; font-weight: 800; font-size: 14px; pointer-events: none; transition: opacity .4s; white-space: nowrap; }
/* abas laterais */
.mh-lado { position: absolute; left: 10px; top: 60px; z-index: 31; display: flex; flex-direction: column; gap: 8px; }
.mh-ladobt { width: 58px; height: 58px; border: 0; border-radius: 18px; background: #fff; box-shadow: 0 3px 0 #0003; font-size: 28px; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; }
.mh-ladobt small { font-size: 10px; font-weight: 800; color: #3b2616; margin-top: 2px; }
.mh-ladobt.on { background: #ffd35c; }
.mh-painel { position: absolute; left: 76px; top: 60px; bottom: 10px; width: 168px; z-index: 31; background: #fffffff2; border-radius: 18px; box-shadow: 0 4px 12px #0003; display: flex; flex-direction: column; overflow: hidden; transform: translateX(calc(-100% - 90px)); transition: transform .25s ease; }
.mh-painel.aberto { transform: none; }
.mh-painel h3 { margin: 8px 10px 4px; font-size: 15px; color: #3b2616; }
.mh-painel .lista { flex: 1; overflow-y: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 6px 8px 10px; align-content: start; grid-auto-rows: max-content; scrollbar-width: thin; }
.mh-it { border: 3px solid #ffd35c; border-radius: 14px; background: #fff8e6 center/contain no-repeat; cursor: pointer; position: relative; aspect-ratio: 1; padding: 0; overflow: hidden; }
.mh-it small { position: absolute; left: 0; right: 0; bottom: 0; font-size: 10px; text-align: center; font-weight: 800; color: #3b2616; background: #fffc; }
.mh-it .mini { position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); height: 84%; }
.mh-painel .grande { margin: 4px 8px; border: 0; border-radius: 14px; background: #ffd35c; font-weight: 900; color: #3b2616; padding: .55em; font-size: 15px; box-shadow: 0 3px 0 #0003; cursor: pointer; }
.mh-lixo { position: absolute; right: 12px; top: 58px; z-index: 26; width: 54px; height: 54px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 28px; box-shadow: 0 3px 0 #0003; transition: transform .2s; pointer-events: none; opacity: 0; }
.mh-lixo.vis { opacity: 1; } .mh-lixo.em { transform: scale(1.3); background: #ff8a80; }
.mh-dica { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 29; background: #fff; border-radius: 999px; padding: .3em 1em; font-weight: 800; color: #3b2616; font-size: 14px; box-shadow: 0 3px 0 #0003; pointer-events: none; transition: opacity .6s; white-space: nowrap; }
/* criador v4: tela própria, por cima de tudo (layout pensado com o Gemini: espelho + guarda-roupa de madeira) */
#mh-cr { position: fixed; inset: 0; z-index: 9600; overflow: hidden; font-family: inherit; user-select: none; -webkit-user-select: none; color: #4a2a12;
  background: radial-gradient(circle at 30% 45%, #fffbe9 0, #fff3c9 22%, transparent 60%), repeating-conic-gradient(from 0deg at 30% 48%, #d8f1ff 0 7deg, #c4e8fb 7deg 14deg), #c9ecff; }
#mh-cr button { font-family: inherit; cursor: pointer; }
#mh-cr .madeira { background: linear-gradient(#d9a066, #b9773f); border: 3px solid #7a4a22; box-shadow: inset 0 2px 0 #f3c98f, inset 0 -3px 0 #8f5a2c, 0 4px 0 #0003; color: #fff8e6; text-shadow: 0 2px 0 #6b3d18; }
#mh-cr .cr-volta { position: absolute; left: 10px; top: 8px; width: 52px; height: 46px; border-radius: 14px; font-size: 26px; line-height: 1; padding: 0; }
#mh-cr .cr-placa { position: absolute; left: 44%; top: 6px; transform: translateX(-50%); border-radius: 14px; padding: .18em .9em; font-weight: 900; font-size: clamp(16px, 2.7vw, 26px); letter-spacing: .04em; white-space: nowrap; pointer-events: none; }
#mh-cr .cr-papeis { position: absolute; left: 70px; top: 60px; width: calc(44% - 80px); display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none; padding: 2px 2px 6px; }
#mh-cr .cr-papel { flex: none; width: 54px; border: 3px solid #fff; border-radius: 14px; background: #ffffffb0; padding: 2px 0 1px; display: flex; flex-direction: column; align-items: center; font-weight: 900; font-size: 10.5px; color: #4a2a12; box-shadow: 0 3px 0 #0002; }
#mh-cr .cr-papel canvas { width: 40px; height: 40px; }
#mh-cr .cr-papel .em { font-size: 28px; line-height: 40px; }
#mh-cr .cr-papel.on { background: #ffd35c; border-color: #ffb300; transform: translateY(-2px); }
#mh-cr .cr-papel.salvo { background: #e6fff0; }
#mh-cr .cr-sep { flex: none; width: 3px; border-radius: 3px; background: #ffffff90; margin: 6px 2px; }
/* espelho + palco */
#mh-cr .cr-esq { position: absolute; left: 0; top: 112px; bottom: 0; width: 44%; display: flex; flex-direction: column; align-items: center; }
#mh-cr .cr-espelho { position: relative; flex: 1; min-height: 0; aspect-ratio: .78; max-width: 92%; border-radius: 48% 48% 14px 14px / 30% 30% 14px 14px; border: 9px solid #c98a4e; outline: 3px solid #7a4a22;
  background: linear-gradient(160deg, #eafaff 0%, #bfe8fb 55%, #a8dcf5 100%); box-shadow: inset 0 0 0 3px #f3c98f, 0 6px 0 #0002; margin-top: 4px; }
#mh-cr .cr-espelho::before { content: ''; position: absolute; left: 12%; top: 8%; width: 16%; height: 60%; border-radius: 40px; background: linear-gradient(#ffffff90, #ffffff00); transform: rotate(14deg); }
#mh-cr .cr-espelho::after { content: '✦'; position: absolute; left: 50%; top: -24px; transform: translateX(-50%); font-size: 26px; color: #ffd35c; text-shadow: 0 0 0 #7a4a22, 0 2px 0 #7a4a22; }
#mh-cr .cr-boneco { position: absolute; left: 0; right: 0; bottom: 6%; top: 6%; display: flex; align-items: flex-end; justify-content: center; pointer-events: none; }
#mh-cr .cr-boneco > div { position: relative; }
#mh-cr .cr-palco { flex: none; width: 82%; height: 34px; margin-top: -22px; border-radius: 50%; background: linear-gradient(#e9b77d, #c98a4e); border: 3px solid #7a4a22; box-shadow: inset 0 4px 0 #f6d3a4, 0 5px 0 #0002; position: relative; z-index: 2; }
#mh-cr .cr-palco input { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 60%; border: 0; border-radius: 999px; background: #fff8e6; text-align: center; font: inherit; font-weight: 900; font-size: 15px; color: #4a2a12; padding: 2px 6px; box-shadow: inset 0 2px 0 #0001; }
#mh-cr .cr-acoes { flex: none; display: flex; gap: 12px; padding: 7px 0 8px; }
#mh-cr .cr-redondo { width: 50px; height: 50px; border-radius: 50%; font-size: 24px; padding: 0; line-height: 1; background: radial-gradient(circle at 40% 35%, #fff8e6, #f0d3a6); border: 3px solid #b9773f; box-shadow: 0 4px 0 #7a4a2266; }
#mh-cr .cr-exc { background: radial-gradient(circle at 40% 35%, #fff, #ffc9c2); border-color: #d9574a; }
#mh-cr .cr-certeza { position: absolute; inset: 0; z-index: 20; background: #2b1206a6; display: flex; align-items: center; justify-content: center; }
#mh-cr .cr-caixa { width: min(420px, 88vw); max-height: 94vh; box-sizing: border-box; background: #fff6e2; border: 5px solid #b9773f; border-radius: 26px; padding: 14px 18px 18px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: #4a2a12; font-weight: 900; font-size: 20px; box-shadow: 0 10px 0 #0003; }
#mh-cr .cr-caixa .fig { height: 132px; display: flex; align-items: flex-end; justify-content: center; } #mh-cr .cr-caixa .fig > div { position: relative; } #mh-cr .cr-caixa .fig img { max-height: 110px; } #mh-cr .cr-caixa small { font-size: 14px; opacity: .75; }
#mh-cr .cr-sn { display: flex; gap: 14px; margin-top: 8px; } #mh-cr .cr-sn button { border: 3px solid #fff; border-radius: 999px; color: #fff; font-weight: 900; font-size: 17px; padding: .55em 1.1em; box-shadow: 0 4px 0 #0003; } #mh-cr .cr-sn .nao { background: #3fae52; } #mh-cr .cr-sn .sim { background: #dd4b3e; }
#mh-cr .cr-redondo.on { background: radial-gradient(circle at 40% 35%, #fffbe0, #ffd35c); }
/* guarda-roupa */
#mh-cr .cr-guarda { position: absolute; left: 45.5%; right: 10px; top: 58px; bottom: 10px; border-radius: 26px 26px 16px 16px; padding: 30px 10px 10px; display: flex; gap: 8px; text-shadow: none; }
#mh-cr .cr-guarda::before { content: '❦ ✦ ❦'; position: absolute; left: 50%; top: 2px; transform: translateX(-50%); color: #ffe7a8; font-size: 18px; letter-spacing: .3em; text-shadow: 0 2px 0 #7a4a22; }
#mh-cr .cr-cats { flex: none; width: 64px; display: flex; flex-direction: column; gap: 6px; overflow-y: auto; scrollbar-width: none; padding: 2px; background: #a8683366; border-radius: 14px; }
#mh-cr .cr-cat { flex: none; width: 58px; height: 58px; border-radius: 14px; border: 3px solid #e8c89a; background: #fff3dc; padding: 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #4a2a12; font-weight: 900; font-size: 9.5px; line-height: 1; }
#mh-cr .cr-cat canvas { width: 36px; height: 36px; object-fit: contain; }
#mh-cr .cr-cat .em { font-size: 24px; line-height: 36px; }
#mh-cr .cr-cat.vazio canvas { opacity: .38; filter: grayscale(1); }
#mh-cr .cr-grade.olhinhos { grid-template-columns: repeat(auto-fill, minmax(66px, 1fr)); } #mh-cr .cr-op.cr-olho { height: 60px; padding: 0; } #mh-cr .cr-op.cr-olho > canvas { width: 100%; height: 100%; max-width: none; max-height: none; object-fit: cover; }
#mh-cr .cr-cat.on { background: #ffd35c; border-color: #fff; box-shadow: 0 0 0 3px #ffb300; }
#mh-cr .cr-gaveta { flex: 1; min-width: 0; background: #fff8ea; border-radius: 14px; box-shadow: inset 0 0 0 3px #e8c89a; display: flex; flex-direction: column; overflow: hidden; color: #4a2a12; }
#mh-cr .cr-titulo { flex: none; font-weight: 900; font-size: 16px; padding: 7px 12px 0; }
#mh-cr .cr-cores { flex: none; display: flex; gap: 7px; padding: 7px 10px; overflow-x: auto; scrollbar-width: none; border-bottom: 2px dashed #ecd5ab; }
#mh-cr .cr-cor { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 0 2px #d9b98a; padding: 0; }
#mh-cr .cr-cor.on { box-shadow: 0 0 0 4px #ffb300; transform: scale(1.08); }
#mh-cr .cr-grade { flex: 1; min-height: 0; overflow-y: auto; padding: 9px 9px 64px; display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 9px; align-content: start; }
#mh-cr .cr-op { position: relative; height: 100px; border: 3px solid #ecd5ab; border-radius: 16px; background: linear-gradient(#fffdf6, #fbeed3); display: flex; align-items: center; justify-content: center; padding: 4px; overflow: hidden; font-weight: 900; font-size: 13px; color: #4a2a12; box-shadow: 0 3px 0 #e2c79a; }
#mh-cr .cr-op > canvas, #mh-cr .cr-op > img { max-width: 94%; max-height: 86%; object-fit: contain; }
#mh-cr .cr-op small { position: absolute; left: 0; right: 0; bottom: 2px; font-size: 10.5px; text-align: center; }
#mh-cr .cr-op.on { border-color: #ffb300; background: linear-gradient(#fffbe0, #ffe9a0); box-shadow: 0 0 0 2px #ffd35c, 0 3px 0 #e2b04a; }
#mh-cr .cr-op .mini { position: absolute; left: 0; right: 0; top: 4px; bottom: 16px; display: flex; align-items: flex-end; justify-content: center; }
#mh-cr .cr-op .mini > div { position: relative; }
#mh-cr .cr-op.cr-corpo { height: 150px; }
#mh-cr .cr-sub { grid-column: 1 / -1; font-weight: 900; font-size: 13px; margin-top: 2px; }
#mh-cr .cr-pronto { position: absolute; right: 22px; bottom: 18px; z-index: 3; border: 3px solid #fff; border-radius: 999px; background: linear-gradient(#7fe07a, #36b04a); color: #fff; font-weight: 900; font-size: clamp(16px, 2.4vw, 22px); padding: .35em 1.1em; box-shadow: 0 5px 0 #1e7a2e, 0 8px 14px #0003; text-shadow: 0 2px 0 #1e7a2e; animation: crpulsa 1.8s ease-in-out infinite; }
@keyframes crpulsa { 50% { transform: scale(1.05); } }
#mh-cr .cr-papel { position: relative; } #mh-cr .cr-papel i { position: absolute; right: -2px; top: -3px; font-size: 13px; font-style: normal; }
#mh-cr .cr-pessoas { position: absolute; left: 0; right: 0; top: 64px; bottom: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 150px)); justify-content: center; align-content: start; gap: 14px; padding: 10px 16px 24px; }
#mh-cr.cr-quem .cr-placa { left: 50%; }
#mh-cr .cr-pessoa { position: relative; height: 212px; border: 4px solid #fff; border-radius: 24px; background: #ffffffd9; box-shadow: 0 5px 0 #0002; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 8px 6px; color: #4a2a12; overflow: hidden; }
#mh-cr .cr-pessoa .fig { flex: 1; display: flex; align-items: flex-end; justify-content: center; pointer-events: none; } #mh-cr .cr-pessoa .fig img { max-width: 100px; max-height: 110px; }
#mh-cr .cr-pessoa b { font-size: 16px; padding-top: 5px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#mh-cr .cr-pessoa .lapis { position: absolute; right: 7px; top: 6px; font-size: 21px; background: #ffd35c; border-radius: 50%; width: 36px; height: 36px; line-height: 36px; }
#mh-cr .cr-pessoa.novo { background: #ffe9a0; border-color: #ffb300; } #mh-cr .cr-pessoa.novo .em { font-size: 54px; flex: 1; display: flex; align-items: center; }
.mh-ladobt[hidden] { display: none; } .mh-ladobt[data-a=mudar] { background: #e6fff0; }
.mh-lapis { position: absolute; right: 0; top: 0; width: 32px; height: 32px; line-height: 32px; font-size: 16px; background: #ffd35c; border-radius: 0 10px 0 14px; }
@media (max-height: 430px) { #mh-cr .cr-op.cr-corpo { height: 128px; } #mh-cr .cr-papeis { top: 54px; } #mh-cr .cr-esq { top: 104px; } #mh-cr .cr-papel { width: 48px; } #mh-cr .cr-papel canvas { width: 34px; height: 34px; } #mh-cr .cr-cat { width: 52px; height: 52px; } #mh-cr .cr-cats { width: 58px; } #mh-cr .cr-grade { grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); } #mh-cr .cr-op { height: 84px; } #mh-cr .cr-redondo { width: 42px; height: 42px; font-size: 20px; } #mh-cr .cr-acoes { padding: 4px 0 5px; } }
/* mapas inteiros: as sobras das laterais mostram o próprio mapa ampliado e desfocado */
#mapa::before, .mh-mapa::before { content: ''; position: absolute; inset: -40px; background: center / cover no-repeat; filter: blur(16px) brightness(.92) saturate(1.1); pointer-events: none; }
#mapa::before { background-image: url(img/mapa.webp?v=2); } .mh-mapa::before { background-image: url(img/mapa_meumundo.webp); }
/* o mundo girando */
.mh-gira-sai { animation: mhsai .7s ease-in forwards; } .mh-gira-entra { animation: mhentra .8s ease-out; }
@keyframes mhsai { to { transform: perspective(900px) rotateY(-90deg) scale(.8); opacity: .3; } }
@keyframes mhentra { from { transform: perspective(900px) rotateY(90deg) scale(.8); opacity: .3; } }
#mh-seta { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); z-index: 5; border: 3px solid #fff; border-radius: 20px; background: #ff8fb1; color: #3b2616; font-weight: 900; font-size: clamp(13px, 2.2vw, 18px); padding: .5em .7em; box-shadow: 0 4px 0 #0003; cursor: pointer; animation: mhseta 1.4s ease-in-out infinite; line-height: 1.15; }
@keyframes mhseta { 50% { transform: translateY(-50%) translateX(6px); } }
.mh-brilho { position: absolute; pointer-events: none; font-size: 22px; animation: mhbr .9s ease-out forwards; z-index: 999; }
@keyframes mhbr { to { transform: translateY(-50px) scale(1.4); opacity: 0; } }
`;

  // ---------- tela ----------
  const raiz = el('div', '', document.body); raiz.id = 'mh'; raiz.hidden = true;
  let fimLugar = null; // limpeza do lugar aberto
  const limpa = () => { emLugar = false; if (fimLugar) { fimLugar(); fimLugar = null; } raiz.innerHTML = ''; };
  const brilho = (x, y, pai = raiz, n = 5) => { for (let i = 0; i < n; i++) { const b = el('div', 'mh-brilho', pai); b.textContent = sorte(['✨', '⭐', '💛']); b.style.left = (x + Math.random() * 60 - 30) + 'px'; b.style.top = (y + Math.random() * 40 - 20) + 'px'; b.style.animationDelay = i * 80 + 'ms'; setTimeout(() => b.remove(), 1200); } };

  // boneco dentro de um elemento (altura h px); devolve o controlador; anima sozinho se pedir
  const animados = new Set(); let rafA = 0, tA = performance.now();
  const loopA = now => { const dt = Math.min(.05, (now - tA) / 1000); tA = now; for (const k of animados) { if (!k.el.isConnected) { animados.delete(k); continue; } k.ctrl.quadro(now, dt); } rafA = animados.size ? requestAnimationFrame(loopA) : 0; };
  function boneco(pai, cfg, h, anima = true) {
    const d = el('div', '', pai); d.style.height = h + 'px'; d.style.width = h * BONECO.proporcao(cfg) + 'px'; d.style.position = d.style.position || 'relative';
    const ctrl = BONECO.monta(d, cfg); if (anima) { animados.add({ el: d, ctrl }); if (!rafA) { tA = performance.now(); rafA = requestAnimationFrame(loopA); } }
    return { d, ctrl };
  }

  // seta no mapa das histórias -> gira o mundo
  const mapaHist = $m('#mapa');
  const seta = el('button', '', mapaHist); seta.id = 'mh-seta'; seta.innerHTML = 'Minha<br>História ➜';
  seta.onclick = e => { e.stopPropagation(); try { SFX.unlock(); } catch { } som('pop'); giraPara(true); };
  // troca de mundo: globo 3D (globo.js) — afasta, gira até o outro mundo e mergulha de novo
  let girando = false;
  function giraPara(meu) {
    if (girando) return; girando = true; carrega();
    const troca = () => { if (meu) { mapaHist.hidden = true; raiz.hidden = false; mostraMeuMundo(false); } else { limpa(); raiz.hidden = true; mapaHist.hidden = false; } };
    const fim = () => { girando = false; if (meu) fala('Este é o meu mundo! Escolha um lugar para brincar.'); };
    if (!window.GLOBO) { troca(); fim(); return; }
    som('whoosh');
    const retMapa = meuM => { const e = meuM ? raiz.querySelector('.mh-mapimg') : $m('#mapimg'); return e && e.getBoundingClientRect(); };
    GLOBO.gira({ de: meu ? 0 : 180, para: meu ? 180 : 360, titulo: meu ? '🌎 Meu Mundo' : '📖 Histórias da Bíblia', aoMeio: troca, aoFim: fim,
      deRect: retMapa(!meu), paraRect: () => retMapa(meu) });
  }

  // ---------- 1. mapa "Meu Mundo" ----------
  const MAPA = { w: 1344, h: 756, pontos: [
    { k: 'casa', nome: '🏠 Minha Casa', x: .21, y: .45 }, { k: 'escola', nome: '🏫 Escola', x: .74, y: .27 }, { k: 'quadra', nome: '⚽ Quadra', x: .76, y: .66 },
    { k: 'praca', nome: '🛝 Praça', x: .48, y: .47 }, { k: 'igreja', nome: '⛪ Igreja', x: .37, y: .2 }, { k: 'sorveteria', nome: '🍦 Sorveteria', x: .35, y: .74 } ] };
  function mostraMeuMundo(gira) {
    limpa(); const tela = el('div', 'mh-mapa', raiz);
    const mi = el('div', 'mh-mapimg', tela); mi.style.backgroundImage = `url(${IMGM}mapa_meumundo.webp)`;
    const ajusta = () => { const a = innerWidth / MAPA.w, c = innerHeight / MAPA.h, s = Math.min(a, c); mi.style.width = MAPA.w * s + 'px'; mi.style.height = MAPA.h * s + 'px'; };
    ajusta(); addEventListener('resize', ajusta); fimLugar = () => removeEventListener('resize', ajusta);
    if (gira) { mi.classList.add('mh-gira-entra'); setTimeout(() => mi.classList.remove('mh-gira-entra'), 900); }
    for (const p of MAPA.pontos) {
      const b = el('button', 'mh-lugar ' + (p.breve ? 'breve' : 'ok'), mi); b.textContent = p.nome; b.style.left = p.x * 100 + '%'; b.style.top = p.y * 100 + '%';
      b.onclick = e => { e.stopPropagation(); som('pop'); if (p.breve) { fala(p.nome.slice(2) + ': vem em breve!'); return; } abreLugar(p.k); };
    }
    const topo = el('div', 'mh-topo', tela);
    const volta = el('button', 'mh-bt', topo); volta.textContent = '⬅ Histórias da Bíblia'; volta.onclick = () => { som('pop'); giraPara(false); };
    el('div', 'mh-tit', tela).textContent = '🌎 Meu Mundo';
    const criar = el('button', 'mh-bt ama mh-criar', tela); criar.textContent = D.familia.length ? '✏️ Criar ou mudar personagem' : '✏️ Criar personagem'; criar.onclick = async () => { som('pop'); await carrega(); escolheQuem(() => mostraMeuMundo(false)); };
  }

  // ---------- 2. CRIADOR DE PERSONAGEM — tela própria (v4: espelho + guarda-roupa, só o personagem) ----------
  const CATS = [['corpo', 'Corpo'], ['pele', 'Pele'], ['rosto', 'Rosto'], ['olhos', 'Olhos'],
    ['cabelo', 'Cabelo'], ['barba', 'Barba'], ['blusa', 'Blusa'], ['baixo', 'Calça/Saia'], ['inteira', 'Vestido'], ['sapato', 'Sapatos']];
  const ICONE_EM = { corpo: '🧍', pele: '🎨' };
  // Quem a criança quer arrumar? Mostra a família que já existe (mudar) e o "Novo personagem". Sem família, vai direto criar.
  function escolheQuem(fim, papel) { // papel = só os que já existem com esse papel (tocou em "Papai" e já tem papai)
    const lista = D.familia.filter(p => !papel || p.papel === papel); if (!lista.length) return criador(null, fim, papel);
    document.getElementById('mh-cr')?.remove(); const ov = el('div', 'cr-quem', document.body); ov.id = 'mh-cr'; let foi = false;
    const volta = el('button', 'madeira cr-volta', ov); volta.textContent = '⬅'; volta.onclick = () => { som('pop'); if (papel) return escolheQuem(fim); ov.remove(); fim && fim(); };
    el('div', 'madeira cr-placa', ov).textContent = 'QUEM VOCÊ QUER MUDAR?';
    const g = el('div', 'cr-pessoas', ov), abre = fn => { if (foi) return; foi = true; som('pop'); fn(); };
    const novo = el('button', 'cr-pessoa novo', g); el('span', 'em', novo).textContent = '➕'; el('b', '', novo).textContent = papel ? 'Fazer outro' : 'Criar novo'; novo.onclick = () => abre(() => criador(null, fim, papel));
    for (const p of lista) { const b = el('button', 'cr-pessoa', g), m = el('div', 'fig', b);
      if (p.papel === 'bicho') { const im = el('img', '', m); im.src = IMGM + 'obj_mh_' + p.look + '.webp?v=2'; } else boneco(m, cfgDe(p), 158 * Math.min(1, (BONECO.altura(p.cfg) + 30) / 290), false);
      el('b', '', b).textContent = p.nome || 'Amigo'; el('span', 'lapis', b).textContent = p.papel === 'bicho' ? '✏️' : '👕'; b.onclick = () => abre(() => criador(p, fim)); }
    fala(papel ? 'Já tem um! Quer mudar ou fazer outro?' : 'Quem você quer mudar?');
  }
  function excluiPessoa(id) { D.familia = D.familia.filter(p => p.id !== id); for (const k in D.lugares) if (Array.isArray(D.lugares[k])) D.lugares[k] = D.lugares[k].filter(o => o.pid !== id); salva(); }
  // editar = personagem que já existe (muda ele mesmo, não cria outro); aoSalvar(p) = quem não é da família (amigo do lugar)
  function criador(editar, fim, papelIni, aoSalvar, aoExcluir) {
    document.getElementById('mh-cr')?.remove();
    const O = BONECO.OPC;
    const ov = el('div', '', document.body); ov.id = 'mh-cr';
    let atual = editar ? JSON.parse(JSON.stringify(editar)) : { id: null, papel: papelIni || 'eu', nome: '', cfg: BONECO.aleatorio(papelIni || 'eu') };
    if (atual.papel !== 'bicho') atual.cfg = BONECO.normaliza(atual.cfg || BONECO.aleatorio(atual.papel));
    const catRoupa = () => atual.cfg && BONECO.inteira(atual.cfg.blusa) ? 'inteira' : 'blusa';
    let cat = editar ? catRoupa() : 'corpo', ctrlPrev = null, andando = false, virado = 1;
    const sai = () => { som('pop'); ov.remove(); fim && fim(); };
    const volta = el('button', 'madeira cr-volta', ov); volta.textContent = '⬅'; volta.onclick = sai;
    const placa = el('div', 'madeira cr-placa', ov);
    const pap = el('div', 'cr-papeis', ov);
    // ---- espelho com o personagem ----
    const esq = el('div', 'cr-esq', ov);
    const esp = el('div', 'cr-espelho', esq), bon = el('div', 'cr-boneco', esp);
    const palco = el('div', 'cr-palco', esq);
    const nome = el('input', '', palco); nome.maxLength = 16; nome.placeholder = 'Nome'; nome.value = atual.nome || '';
    const acoes = el('div', 'cr-acoes', esq);
    const sort = el('button', 'cr-redondo', acoes); sort.textContent = '🎲'; sort.title = 'Sortear';
    const anda = el('button', 'cr-redondo', acoes); anda.textContent = '👣'; anda.title = 'Andar';
    const gira = el('button', 'cr-redondo', acoes); gira.textContent = '🔄'; gira.title = 'Virar';
    anda.onclick = () => { som('pop'); andando = !andando; anda.classList.toggle('on', andando); if (ctrlPrev) ctrlPrev.modo(andando ? 'anda' : 'parado'); };
    gira.onclick = () => { som('pop'); virado = -virado; if (ctrlPrev) ctrlPrev.dir(virado); };
    sort.onclick = () => { som('pop'); if (atual.papel === 'bicho') atual.look = sorte(BICHOS); else atual.cfg = BONECO.aleatorio(atual.papel); desenha(); categorias(); gaveta(); };
    // excluir de vez: some da família e de todos os lugares (sempre pergunta antes)
    const exc = el('button', 'cr-redondo cr-exc', acoes); exc.textContent = '🗑️'; exc.title = 'Excluir'; exc.onclick = () => { som('pop'); confirmaExcluir(); };
    function confirmaExcluir() {
      if (!editar || pronto.disabled || ov.querySelector('.cr-certeza')) return; const quem = editar.nome || 'este personagem', cz = el('div', 'cr-certeza', ov), cx = el('div', 'cr-caixa', cz), m = el('div', 'fig', cx);
      if (editar.papel === 'bicho') { const im = el('img', '', m); im.src = IMGM + 'obj_mh_' + editar.look + '.webp?v=2'; } else boneco(m, editar.cfg, 130 * Math.min(1, (BONECO.altura(editar.cfg) + 30) / 270), false);
      el('b', '', cx).textContent = 'Tem certeza que quer excluir ' + quem + '?'; el('small', '', cx).textContent = 'Não dá para trazer de volta.';
      const li = el('div', 'cr-sn', cx), nao = el('button', 'nao', li), sim = el('button', 'sim', li); nao.textContent = 'Não, deixar'; sim.textContent = '🗑️ Excluir';
      nao.onclick = () => { som('pop'); cz.remove(); };
      sim.onclick = () => { sim.disabled = nao.disabled = true; som('pop'); if (aoExcluir) aoExcluir(); else excluiPessoa(editar.id); sai(); };
      fala('Tem certeza que quer excluir?');
    }
    // ---- guarda-roupa ----
    const gu = el('div', 'madeira cr-guarda', ov), cats = el('div', 'cr-cats', gu), gav = el('div', 'cr-gaveta', gu);
    const pronto = el('button', 'cr-pronto', ov); 
    pronto.onclick = () => {
      atual.nome = (nome.value.trim() || NOMEPAPEL[atual.papel] || 'Amigo').slice(0, 16);
      if (aoSalvar) aoSalvar(atual); else if (atual.id) { const i = D.familia.findIndex(p => p.id === atual.id); if (i >= 0) D.familia[i] = atual; else D.familia.push(atual); }
      else { atual.id = 'p' + (uid++); D.familia.push(atual); }
      salva(); som('win'); const r = bon.getBoundingClientRect(); brilho(r.left + r.width / 2, r.top + 40, ov, 10);
      fala(atual.nome + (editar ? ' está de cara nova!' : ' entrou na família!')); pronto.disabled = true;
      setTimeout(sai, 900);
    };
    function desenha() {
      bon.innerHTML = ''; ctrlPrev = null;
      const hMax = Math.max(120, bon.clientHeight);
      if (atual.papel === 'bicho') { atual.look = atual.look || BICHOS[0]; const im = el('img', '', bon); im.src = IMGM + 'obj_mh_' + atual.look + '.webp?v=2'; im.style.height = Math.min(hMax, hMax * ALTBICHO[atual.look] / 150) + 'px'; return; }
      const h = Math.min(hMax, hMax * (BONECO.altura(atual.cfg) + 30) / 270); const b = boneco(bon, atual.cfg, h); ctrlPrev = b.ctrl;
      if (andando) ctrlPrev.modo('anda'); ctrlPrev.dir(virado);
    }
    // ---- quem é (papéis) + família salva para editar ----
    function papeis() {
      exc.style.display = editar ? '' : 'none';
      pap.innerHTML = ''; placa.textContent = editar ? 'MUDAR ' + (atual.nome || 'PERSONAGEM').toUpperCase() : 'CRIAR PERSONAGEM'; pronto.textContent = editar ? '✔ Salvar' : '✔ Pronto!';
      if (aoSalvar) { pap.style.display = 'none'; return; }
      if (D.familia.length) salvos();
      for (const [k, n, ic] of PAPEIS) { const b = el('button', 'cr-papel' + (!atual.id && atual.papel === k ? ' on' : ''), pap);
        if (k === 'bicho') el('span', 'em', b).textContent = ic; else { const cv = BONECO.peca('rosto', null, BONECO.padrao(k)); if (cv) b.appendChild(cv); else el('span', 'em', b).textContent = ic; }
        el('span', '', b).textContent = n;
        b.onclick = () => { som('pop'); if (k !== 'bicho' && D.familia.some(p => p.papel === k)) return escolheQuem(fim, k); atual = { id: null, papel: k, nome: '', cfg: k === 'bicho' ? null : BONECO.aleatorio(k) }; if (k === 'bicho') atual.look = BICHOS[0]; editar = null; cat = 'corpo'; nome.value = ''; tudo(); fala(n + '!'); }; }
    }
    function salvos() { // quem já existe vem primeiro, com o lápis
      for (const p of D.familia) { const b = el('button', 'cr-papel salvo' + (atual.id === p.id ? ' on' : ''), pap);
        if (p.papel === 'bicho') { const im = el('img', '', b); im.src = IMGM + 'obj_mh_' + p.look + '.webp?v=2'; im.style.cssText = 'width:40px;height:40px;object-fit:contain'; }
        else { const cv = BONECO.peca('rosto', null, cfgDe(p)); if (cv) b.appendChild(cv); }
        el('span', '', b).textContent = (p.nome || '').slice(0, 7); el('i', '', b).textContent = '✏️';
        b.onclick = () => { som('pop'); atual = JSON.parse(JSON.stringify(p)); if (atual.cfg) atual.cfg = BONECO.normaliza(atual.cfg); editar = p; cat = catRoupa(); nome.value = atual.nome; tudo(); }; }
      el('div', 'cr-sep', pap);
    }
    // ---- categorias (ícones desenhados com as próprias peças) ----
    function categorias() {
      cats.innerHTML = ''; cats.style.display = atual.papel === 'bicho' ? 'none' : '';
      if (atual.papel === 'bicho') return;
      for (const [k, n] of CATS) { const b = el('button', 'cr-cat' + (cat === k ? ' on' : ''), cats);
        const vest = BONECO.inteira(atual.cfg.blusa); if (k === 'inteira' && !vest || vest && (k === 'blusa' || k === 'baixo') || k === 'baixo' && atual.cfg.baixo === 'nenhum') b.classList.add('vazio'); // lugar do corpo sem peça agora
        const cv = !ICONE_EM[k] && (k === 'olhos' ? BONECO.peca('corOlho', atual.cfg.corOlho || 0, atual.cfg) : BONECO.icone(k, atual.cfg)); if (cv) b.appendChild(cv); else el('span', 'em', b).textContent = ICONE_EM[k] || '•';
        el('span', '', b).textContent = n; b.onclick = () => { som('pop'); cat = k; categorias(); gaveta(); }; }
    }
    function gaveta() {
      gav.innerHTML = '';
      if (atual.papel === 'bicho') { el('div', 'cr-titulo', gav).textContent = 'Escolha o bichinho'; const g = el('div', 'cr-grade', gav);
        for (const b of BICHOS) { const o = el('button', 'cr-op' + (atual.look === b ? ' on' : ''), g); const im = el('img', '', o); im.src = IMGM + 'obj_mh_' + b + '.webp?v=2'; o.onclick = () => { som('pop'); atual.look = b; fala(SOMBICHO[b]); desenha(); gaveta(); }; }
        return; }
      const c = atual.cfg, titulo = CATS.find(x => x[0] === cat)[1];
      el('div', 'cr-titulo', gav).textContent = titulo;
      const muda = (campo, v) => { BONECO.veste(c, campo, v); som('pop'); // veste = regras de roupa (vestido tira a calça etc.)
        desenha(); gaveta(); if (!['idade', 'altura', 'corpo'].includes(campo)) categorias(); };
      const cores = (campo, lista) => { const g = el('div', 'cr-cores', gav); lista.forEach((cor, i) => { const o = el('button', 'cr-cor' + (c[campo] === i ? ' on' : ''), g); o.style.background = cor; o.onclick = () => muda(campo, i); }); };
      const vest = BONECO.inteira(c.blusa);
      const CORCAMPO = { sobr: ['corCabelo', O.CABELO], cabelo: ['corCabelo', O.CABELO], barba: ['corCabelo', O.CABELO], blusa: !vest && ['corBlusa', O.ROUPA], inteira: vest && ['corBlusa', O.ROUPA], baixo: !vest && c.baixo !== 'nenhum' && ['corBaixo', O.ROUPA], sapato: ['corSapato', O.ROUPA] }[cat];
      if (CORCAMPO) cores(...CORCAMPO);
      const grade = el('div', 'cr-grade', gav);
      const sub = t => { el('div', 'cr-sub', grade).textContent = t; };
      const pecas = (tipo, lista) => { for (const [v, n] of lista) { const o = el('button', 'cr-op' + ((tipo === 'inteira' ? c.blusa : c[tipo]) === v ? ' on' : ''), grade);
        const cv = BONECO.peca(tipo, v, c); if (cv) o.appendChild(cv); else o.append(v === 'descalco' ? '🦶' : '🚫');
        el('small', '', o).textContent = n; o.onclick = () => muda(tipo, v); } };
      const corpos = (campo, lista) => { for (const [v, n] of lista) { const o = el('button', 'cr-op cr-corpo' + (c[campo] === v ? ' on' : ''), grade);
        const cc = Object.assign({}, c, { [campo]: v }); const m = el('div', 'mini', o); requestAnimationFrame(() => { const h = Math.max(50, m.clientHeight) * (BONECO.altura(cc) + 30) / 270; boneco(m, cc, h, false); });
        el('small', '', o).textContent = n; o.onclick = () => muda(campo, v); } };
      if (cat === 'corpo') { sub('Idade'); corpos('idade', O.idade); if (c.idade !== 'bebe') { sub('Altura'); corpos('altura', O.altura); } sub('Corpo'); corpos('corpo', O.corpo); }
      if (cat === 'pele') { O.PELE.forEach((cor, i) => { const o = el('button', 'cr-op' + (c.pele === i ? ' on' : ''), grade); o.style.background = `radial-gradient(circle at 40% 35%, #ffffff80, ${cor} 55%)`; o.onclick = () => muda('pele', i); }); }
      if (cat === 'rosto') pecas('rosto', O.rosto);
      const olhinhos = (campo, lista) => lista.forEach((_, i) => { const o = el('button', 'cr-op cr-olho' + ((c[campo] ?? (campo === 'corOlho' ? 0 : -1)) === i ? ' on' : ''), grade), cv = BONECO.peca(campo, i, c); if (cv) o.appendChild(cv); o.onclick = () => muda(campo, i); });
      if (cat === 'olhos') { grade.classList.add('olhinhos'); sub('Cor dos olhos'); olhinhos('corOlho', O.OLHO); sub('Cor da sobrancelha'); olhinhos('corSobr', O.CABELO); }
      if (cat === 'sobr') pecas('sobr', O.sobr);
      if (cat === 'nariz') pecas('nariz', O.nariz);
      if (cat === 'boca') pecas('boca', O.boca);
      if (cat === 'cabelo') pecas('cabelo', O.cabelo);
      if (cat === 'barba') pecas('barba', O.barba);
      if (cat === 'blusa') pecas('blusa', O.blusa.filter(x => !BONECO.inteira(x[0])));
      if (cat === 'inteira') pecas('inteira', O.inteira);
      if (cat === 'baixo') pecas('baixo', O.baixo);
      if (cat === 'sapato') pecas('sapato', O.sapato);
    }
    function tudo() { papeis(); categorias(); gaveta(); desenha(); }
    papeis(); categorias(); gaveta(); requestAnimationFrame(desenha);
    addEventListener('resize', function rz() { if (!ov.isConnected) return removeEventListener('resize', rz); desenha(); });
    fala(editar ? 'O que você quer mudar?' : 'Vamos criar um personagem! Escolha quem é, e monte do seu jeito.');
  }
  // ---------- 3. um lugar (casa / escola / quadra) ----------
  async function abreLugar(k) {
    await carrega(); const L = LUGARES[k]; limpa(); emLugar = true; try { VOICE.stop && VOICE.stop(); } catch { }
    const tela = el('div', '', raiz); tela.style.cssText = 'position:absolute;inset:0';
    const cena = el('div', 'mh-cena', tela), mundo = el('div', 'mh-mundo', cena);
    if (L.bg) mundo.style.backgroundImage = `url(${IMGM}${L.bg})`;
    // cada cômodo tem parede, chão e teto próprios (D.quartos), desenhados por minha_comodo.js
    const quartos = L.comodos ? (D.quartos = D.quartos || {})[k] = COMODO.PADRAO.map((p, i) => ((D.quartos || {})[k] || [])[i] || [...p]) : null, fundos = [];
    const pintaQuarto = i => COMODO.desenha(fundos[i], 1.5, quartos[i], i, quartos.length);
    if (quartos) quartos.forEach((_, i) => { fundos[i] = el('canvas', 'mh-fundo', mundo); fundos[i].style.left = i / quartos.length * 100 + '%'; fundos[i].style.width = 100 / quartos.length + .02 + '%'; pintaQuarto(i); });
    let s = 1; const objs = [];
    const ajusta = () => { s = L.comodo ? Math.max(innerHeight / BGH, Math.min(innerWidth / (L.comodo * 1.12), innerHeight / 572)) : L.vista ? Math.max(innerHeight / BGH, innerWidth / L.vista) : innerHeight / BGH;
      mundo.style.width = L.w * s + 'px'; mundo.style.height = BGH * s + 'px'; mundo.style.top = (innerHeight - BGH * s) + 'px'; for (const o of objs) poe(o); };
    fala(L.nome + '!');
    // ---- objetos ----
    function cria(d) {
      const o = { ...d }; o.el = el('div', 'mh-obj', mundo); o.el.dataset.t = o.tipo;
      if (o.tipo === 'gente') { o.h = BONECO.altura(o.cfg) * 1.04; o.ar = BONECO.proporcao(o.cfg); o.b = BONECO.monta(o.el, o.cfg); }
      else if (o.tipo === 'bicho') { o.h = ALTBICHO[o.look] || 90; const z = SIZE[o.look] || [1, 1]; o.ar = z[0] / z[1]; o.el.style.backgroundImage = `url(${IMGM}obj_mh_${o.look}.webp?v=2)`; }
      else if (o.tipo === 'movel') { o.mid = o.mid || 'm' + (uid++); o.cat = CAT[o.look]; mostraMovel(o); if (o.cat.parede) { o.el.classList.add('mh-parede'); o.el.classList.toggle('mh-cort', o.cat.troca === 'c'); } if (o.cat.chao) o.el.classList.add('mh-tapete'); }
      if (o.nome) { o.nomeEl = el('div', 'mh-nome', o.el); o.nomeEl.textContent = o.nome; }
      objs.push(o); poe(o); arrasta(o); return o;
    }
    // ---- mudar a roupa/altura/rosto de quem já está aqui, sem sair do lugar ----
    function refaz(o, d) { Object.assign(o, d); o.el.innerHTML = ''; if (o.tipo === 'gente') { o.h = BONECO.altura(o.cfg) * 1.04; o.ar = BONECO.proporcao(o.cfg); o.b = BONECO.monta(o.el, o.cfg); } else { const z = SIZE[o.look] || [1, 1]; o.h = ALTBICHO[o.look] || 90; o.ar = z[0] / z[1]; o.el.style.backgroundImage = `url(${IMGM}obj_mh_${o.look}.webp?v=2)`; }
      o.nomeEl = el('div', 'mh-nome', o.el); o.nomeEl.textContent = o.nome || ''; if (o.em && !(o.vg < vagas(o.em).length && acomoda(o))) desce(o); if (!o.em && !o.tw) [o.x, o.y] = pertoLivre(o, o.x, o.y); poe(o); }
    function tiraPessoa(o) { const i = objs.indexOf(o); if (i < 0) return; o.el.remove(); objs.splice(i, 1); if (sel === o) sel = null; }
    function atualiza() { // volta do criador: quem mudou aparece mudado, quem é novo entra na cena, quem foi excluído sai
      for (const o of [...objs]) if (o.pid && !D.familia.some(p => p.id === o.pid)) tiraPessoa(o);
      for (const p of D.familia) { const o = objs.find(q => q.pid === p.id); if (o) { if (JSON.stringify([p.cfg, p.nome, p.look]) !== o.era) refaz(o, pessoa(p)); } else { const n = cria({ ...pessoa(p), x: centro(), y: L.chao[0] + 50 }); [n.x, n.y] = pertoLivre(n, n.x, n.y); poe(n); escolhe(n); } }
      guarda(); fechaPainel(); if (sel) fala2(sel); }
    function para(o) { o.alvo = null; o.rota = null; o.quer = null; o.vaiSentar = null; if (o.b && !o.em) o.b.modo('parado'); }
    function abreCriador(p) { modoMoveis(false); guarda(); for (const o of objs) if (o.pid) { const f = D.familia.find(q => q.id === o.pid); o.era = f && JSON.stringify([f.cfg, f.nome, f.look]); } p ? criador(p, atualiza) : escolheQuem(atualiza); }
    function mudaSel() { const o = sel; if (!o || o.tipo !== 'gente' && o.tipo !== 'bicho') return; para(o); const p = D.familia.find(q => q.id === o.pid); if (p) return abreCriador(p);
      modoMoveis(false); criador({ id: null, papel: o.tipo === 'bicho' ? 'bicho' : 'amigo', nome: o.nome, cfg: o.cfg, look: o.look }, () => { guarda(); if (objs.includes(o)) fala2(o); }, null, a => refaz(o, { cfg: a.cfg, look: a.look, nome: a.nome }), () => tiraPessoa(o)); }
    // ---- posição do móvel (giro = qual desenho) ----
    const vis = o => o.cat.pos[(o.giro || 0) % o.cat.pos.length];
    function mostraMovel(o) { const p = vis(o), z = SIZE[p.v.img] || [1, 1]; o.h = p.v.h; o.ar = z[0] / z[1]; o.el.style.backgroundImage = `url(${IMGM}obj_mh_${p.v.img}.webp?v=2)`; }
    const larg = o => o.h * o.ar;
    // ---- pendurados na parede (a parede do fundo é reta em todo o cômodo) ----
    function poeParede(o) { const W = larg(o) * s, H = o.h * s; Object.assign(o.el.style, { width: W + 'px', height: H + 'px', zIndex: o.pega ? 9000 : o.cat.troca === 'j' ? 3 : o.cat.troca === 'c' ? 4 : 5, left: (o.x * s - W / 2) + 'px', top: (o.y * s - H) + 'px' }); }
    function poe(o) {
      if (o.cat && o.cat.parede) return poeParede(o);
      const h = o.h * s, w = h * o.ar, flip = o.tipo === 'movel' ? vis(o).flip : o.flip, v = o.em && !o.tw ? lugar(o) : null;
      let left = o.x * s - w / 2, top = o.y * s - h, z = Math.round(o.y) + (o.tipo === 'movel' ? 0 : 2), tr = '', org = '', cl = '';
      if (o.tipo === 'movel' && o.cat.chao) z = 6;
      if (o.em) z = Math.round(o.em.y) + (v && v.tras ? -1 : 1 + (o.vg || 0));
      if (v && v.ang != null && o.b && poeDeitado(o, v)) return; if (o.foto) { o.foto.cv.remove(); o.foto = null; o.el.classList.remove('mh-deita'); }
      if (v && v.corta && o.b) { const c = ((v.corta < 1 ? o.em.y - o.em.h * (1 - v.corta) : o.em.y - 5) - (v.y - o.h)) / o.h * 100; cl = `polygon(-60% -40%, 160% -40%, 160% ${c}%, -60% ${c}%)`; } // dentro da banheira: os pés não aparecem embaixo
      Object.assign(o.el.style, { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px', zIndex: o.pega ? 9000 : o.tipo === 'bola' ? 8000 : z, transformOrigin: org });
      if (o.b) { o.el.style.transform = tr; const bn = o.el.querySelector('.bn-raiz'); if (bn && bn.style.clipPath !== cl) bn.style.clipPath = cl; }
      else o.el.style.transform = flip ? 'scaleX(-1)' : '';
      if (o.nomeEl) o.nomeEl.style.transform = flip && o.tipo !== 'gente' ? 'translateX(-50%) scaleX(-1)' : '';
    }
    // ---- lugares de sentar/deitar ----
    const vagas = m => (m.cat && vis(m).v.s) || [];
    function lugar(o) { // onde o personagem fica no móvel o.em
      const m = o.em; let V = vagas(m)[o.vg || 0]; if (!V) return null; const fl = vis(m).flip ? -1 : 1, w = larg(m); let X = m.x + fl * (V.x - .5) * w, Y = m.y - m.h * (1 - V.y);
      if (V.banho) return { banho: 1, dir: 1, x: X, y: Y };
      if (V.ang == null) return { tras: V.tras, corta: V.corta, lado: V.lado, dir: fl, x: X, y: Y + (o.b ? o.h * (V.lado ? o.b.fracLado : o.b.fracSenta) : 8) };
      const a = V.ang * Math.PI / 180, px = -Math.sin(a) * fl, py = Math.cos(a); // direção cabeça -> pés
      if (!o.b) return { dir: fl, x: X + px * Math.min(84, V.comp * .8), y: Y + py * Math.min(84, V.comp * .8) + o.h * .45 }; // bichinho deita em cima da coberta
      const P = sonos(V)[(o.sono || 0) % sonos(V).length];
      if (P.beira) return { dir: fl, x: m.x + fl * (V.beira.x - .5) * w, y: m.y - m.h * (1 - V.beira.y) + o.h * o.b.fracSenta };
      if (P.cob) { // quem é pequeno desce um pouco no travesseiro até a coberta chegar no peito
        const d = Math.max(0, dobra(V, m, 1) - (o.b.medida.meia + .13) * o.h); if (d) { X += px * d; Y += py * d; V = { ...V, x: V.x + Math.abs(px) * d / w, y: V.y + py * d / m.h, comp: V.comp - d }; } }
      const perfil = P.v === 'perfil', sobe = P.senta ? o.b.medida.corpo * o.h * (V.sobe || .33) : 0, dy = perfil && V.ang < -80 ? o.h * .03 : 0; // de barriga para cima a cabeça afunda um pouco mais no travesseiro
      return { ang: V.ang, P, V, fl, sobe, hx: X, hy: Y + dy - sobe, dy, dir: 1, x: X, y: Y + o.h * .8, enc: P.senta ? 1 : Math.min(1, V.comp / (o.b.medida.corpo * o.h)) };
    }
    // deitado: troca o boneco de pé pela foto do corpo, girada, com a cabeça no travesseiro
    function poeDeitado(o, v) {
      const m = o.em, un = o.h, ch = [o.sono || 0, m.look, m.giro, o.vg, v.enc.toFixed(2), JSON.stringify(o.cfg)].join('|');
      if (o.fotoCh !== ch || !o.foto || !o.foto.cv.isConnected) { o.el.querySelector('.mh-foto')?.remove(); const e = 1 / un, ate = v.P.cob ? dobra(v.V, m) : 1e9; const nu = document.createElement('div'), bd = BONECO.monta(nu, { ...o.cfg, sapato: 'descalco' }); let ft = bd.foto(v.P.v, v.enc); if (!ft) return false; if (v.P.cob) ft = bd.foto(v.P.v, v.enc, (ate + v.sobe) * ft.un / un, v.P.senta); // ninguém dorme de sapato
        ft.cv.className = 'mh-foto'; o.el.appendChild(ft.cv); o.foto = ft; o.fotoCh = ch; const c = cobs.get(m); if (c) c.ch = ''; }
      const F = o.foto, k = o.h / F.un * s, w = F.cv.width * k, h = F.cv.height * k, cx = F.cab[0] * k, cy = F.cab[1] * k;
      Object.assign(o.el.style, { left: v.hx * s - cx + 'px', top: v.hy * s - cy + 'px', width: w + 'px', height: h + 'px', transformOrigin: cx + 'px ' + cy + 'px', transform: (v.fl < 0 !== !!v.P.esp ? 'scaleX(-1) ' : '') + 'rotate(' + v.ang + 'deg)', zIndex: o.pega ? 9000 : Math.round(m.y) + (v.P.cob ? 1 : 3) + (o.vg || 0) });
      o.el.classList.add('mh-deita'); return true;
    }
    // distância (mundo) do centro da cabeça até a coberta, mais o tanto que fica escondido embaixo dela
    function dobra(V, m, so) { const P = COBERTA[V.cob], w = larg(m), h = m.h, a = V.ang * Math.PI / 180, dx = -Math.sin(a), dy = Math.cos(a), dentro = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
      for (let d = 10; d < 160; d += 2) if (dentro(V.x * 100 + dx * d / w * 100, V.y * 100 + dy * d / h * 100)) return so ? d : d + (V.ang ? 45 : 16); return 60; }
    // coberta por cima, com o volume do corpo, e a grade/escada na frente. Refeita só quando algo muda.
    const cobs = new Map(), figs = {};
    const fig = n => { if (!figs[n]) { const im = new Image(); im.onload = () => { im.ok = 1; }; im.src = IMGM + 'obj_mh_' + n + '.webp?v=2'; figs[n] = im; } return figs[n].ok ? figs[n] : null; };
    function cobertas() {
      for (const [m, c] of cobs) if (!objs.includes(m)) { c.a.remove(); c.g.remove(); cobs.delete(m); }
      for (const m of objs) { if (!m.cat || !(vagas(m)[0] || {}).cob) continue; const q = objs.filter(o => o.em === m && !o.tw && o.b).map(o => ({ o, v: lugar(o) })).filter(e => e.v && e.v.ang != null), c = cobs.get(m); if (!q.length) { if (c) { c.a.remove(); c.g.remove(); cobs.delete(m); } continue; }
        const vm = vis(m), ch = [vm.v.img, ...q.map(({ o, v }) => [o.vg, o.sono, o.h | 0, v.enc.toFixed(2)].join())].join('|'), pos = [m.x, m.y, m.h, s, vm.flip].join(); if (c && c.ch === ch && c.pos === pos) continue;
        const im = fig(vm.v.img); if (!im) continue; let C = c; if (!C) { C = { a: el('canvas', 'mh-cob', mundo), g: el('canvas', 'mh-cob', mundo) }; cobs.set(m, C); }
        if (C.ch !== ch) { pintaCoberta(C.a, im, m, q); for (const e of q) if (e.v.P.cob && e.o.foto) apara(e, C.a, m); pintaGrade(C.g, im, GRADE[vm.v.img]); C.ch = ch; } C.pos = pos;
        for (const [e, z] of [[C.a, 2], [C.g, 6]]) Object.assign(e.style, { left: (m.x - larg(m) / 2) * s + 'px', top: (m.y - m.h) * s + 'px', width: larg(m) * s + 'px', height: m.h * s + 'px', zIndex: Math.round(m.y) + z + (z === 2 ? vagas(m).length - 1 : 0), transform: vm.flip ? 'scaleX(-1)' : '' }); }
    }
    // tira da pessoa o que passaria para fora da coberta (ombro/braço além da dobra)
    function apara({ o, v }, cob, m) {
      const F = o.foto, w = cob.width, h = cob.height, C = cob.getContext('2d').getImageData(0, 0, w, h).data, x = F.cv.getContext('2d'), W2 = F.cv.width, H2 = F.cv.height, id = x.getImageData(0, 0, W2, H2), p = id.data, e = o.h / F.un * w / larg(m), a = v.V.ang * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), hx = v.V.x * w, hy = v.V.y * h + (v.dy - v.sobe) * w / larg(m), esp = v.P.esp ? -1 : 1;
      const na = (X, Y) => { const u = (X - F.cab[0]) * e * esp, q = (Y - F.cab[1]) * e, i = Math.round(hx + u * cs - q * sn), j = Math.round(hy + u * sn + q * cs); return i >= 0 && j >= 0 && i < w && j < h ? C[(j * w + i) * 4 + 3] : 0; };
      const y0 = Math.round(F.cab[1] + F.meia * .4), dob = new Array(W2).fill(-1); for (let X = 0; X < W2; X++) for (let Y = y0; Y < H2; Y++) if (na(X, Y) > 128) { dob[X] = Y; break; }
      const c = Math.round(F.cab[0]); if (dob[c] < 0) return; for (let X = c + 1; X < W2; X++) if (dob[X] < 0) dob[X] = dob[X - 1]; for (let X = c - 1; X >= 0; X--) if (dob[X] < 0) dob[X] = dob[X + 1];
      for (let X = 0; X < W2; X++) for (let Y = Math.max(0, dob[X] - 1); Y < H2; Y++) if (na(X, Y) < 128) p[(Y * W2 + X) * 4 + 3] = 0; x.putImageData(id, 0, 0);
    }
    const caminho = (t, P, w, h) => { t.beginPath(); P.forEach(([x, y], i) => t[i ? 'lineTo' : 'moveTo'](x * w / 100, y * h / 100)); t.closePath(); };
    function pintaGrade(cv, im, G) { const w = cv.width = im.naturalWidth, h = cv.height = im.naturalHeight; if (!G) return; const t = cv.getContext('2d'); for (const P of G) { t.save(); caminho(t, P, w, h); t.clip(); t.clearRect(0, 0, w, h); t.drawImage(im, 0, 0); t.restore(); } }
    function pintaCoberta(cv, im, m, q) {
      const w = cv.width = im.naturalWidth, h = cv.height = im.naturalHeight, t = cv.getContext('2d', { willReadFrequently: true }), k = w / larg(m), lados = [...new Set(q.filter(e => e.v.P.cob).map(e => e.v.V.cob))]; if (!lados.length) return;
      const pega = fn => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x); return x.getImageData(0, 0, w, h).data; }, src = pega(x => { x.drawImage(im, 0, 0); if (GRADE[vis(m).v.img] && vis(m).v.img === 'beliche') { const H = v => v * h / 100, X = v => v * w / 100; // a coberta de cima sem a grade na frente
        for (let y = 14; y < 34; y++) { const de = y < 20.6 ? 17.6 : y > 23.7 && y < 29 ? 29 + (y % 4) : 0; if (!de) continue; x.drawImage(im, X(32), H(y < 20.6 ? 21 + (y % 2.6) : de), X(36), H(1) + 1, X(32), H(y), X(36), H(1) + 1); } x.drawImage(im, X(72.4), H(15), X(4.6), H(18.4), X(67.4), H(15), X(4.8), H(18.4)); } }), out = t.createImageData(w, h), O = out.data, sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
      for (const lado of lados) { const mk = pega(x => { x.fillStyle = '#fff'; caminho(x, COBERTA[lado], w, h); x.fill(); const b = { cama_diag: [60, 55.5], casal_diag: [48.2, 61] }[lado]; if (b) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(b[0] * w / 100, b[1] * h / 100, w * .042, 0, 7); x.fill(); } });
        const B = q.filter(e => e.v.P.cob && e.v.V.cob === lado).map(({ o, v }) => { const a = v.V.ang * Math.PI / 180, H = o.h * k, reto = v.V.ang === 0, pf = v.P.v === 'perfil'; return { x: v.V.x * w, y: v.V.y * h + v.dy * k, dx: -Math.sin(a), dy: Math.cos(a), q: o.b.medida.meia * H, c: Math.min(v.V.comp * k, o.b.medida.corpo * H) * (reto ? .8 : 1), amp: H * (reto ? .055 : pf ? .1 : v.V.ang < -80 ? .15 : .1), rs: reto ? H * .2 : v.V.ang < -80 ? 1e6 : H * .42, ri: reto ? H * .2 : H * .34 }; });
        const D = (x, y) => { let d = 0; for (const b of B) { const X = x - b.x, Y = y - b.y, al = X * b.dx + Y * b.dy, ac = Y * b.dx - X * b.dy; if (al < b.q * .5) continue; const f = (al - b.q) / b.c, A = sm((al - b.q * .5) / (b.q * .8)) * (1 - sm((f - .45) / .65)) * (1 - .25 * Math.max(0, Math.min(1, f))), r = ac < 0 ? b.rs : b.ri; d = Math.max(d, b.amp * A * (1 - sm(Math.abs(ac) / r))); } return d; };
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = D(x, y), sy = y + d, y0 = sy | 0; if (y0 >= h - 1) continue; const u = sy - y0, a = (y0 * w + x) * 4, b = a + w * 4, al = (mk[a + 3] * (1 - u) + mk[b + 3] * u) / 255; if (al < .02) continue; const i = (y * w + x) * 4;
          const lz = d > .05 || D(x, y + 3) > .05 ? Math.max(.84, Math.min(1.13, 1 + .3 * (D(x, y + 3) - D(x, y - 3)) / 6 + .28 * (D(x + 3, y) - D(x - 3, y)) / 6)) : 1; for (let n = 0; n < 3; n++) O[i + n] = (src[a + n] * (1 - u) + src[b + n] * u) * lz; O[i + 3] = al * (src[a + 3] * (1 - u) + src[b + 3] * u); } }
      t.putImageData(out, 0, 0);
    }
    function acomoda(o) { const v = lugar(o); if (!v) return false; o.x = v.x; o.y = v.y; if (o.b) { o.b.dir(v.dir); o.b.modo(v.banho ? (o.em.agua ? 'lava' : 'parado') : v.ang != null ? 'dorme' : v.lado ? 'sentalado' : 'senta'); } else o.flip = v.dir > 0; poe(o); return true; }
    // ================= FÍSICA: parede, móveis e objetos do cenário são sólidos =================
    const pePar = x => L.parede ? L.parede(x) : 0;
    const solido = m => m.tipo === 'movel' && !m.pega && !m.cat.parede && !m.cat.chao;
    const pegada = m => { const p = vis(m).v, w = larg(m) * (p.lc || .97) / 2; return [m.x - w, m.x + w, m.y - p.p, m.y]; }; // retângulo que o móvel ocupa no chão
    let blocos = null; const muda = () => { blocos = null; };
    const obst = () => blocos || (blocos = [...objs.filter(solido).map(pegada), ...(L.fixos || []).map(([a, b, y]) => [a, b, 0, y])]);
    const raio = o => o.tipo === 'gente' ? Math.min(30, 12 + o.h * .07) : 24;
    function livre(o, x, y) {
      if (x < 34 || x > L.w - 34 || y < L.chao[0] || y > L.chao[1] || y < pePar(x) + 5) return false; const R = raio(o);
      for (const [a, b, c, d] of obst()) if (x > a - R && x < b + R && y > c - 5 && y < d + 8) return false; return true;
    }
    const reta = (o, x0, y0, x1, y1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0) / 4, Math.abs(y1 - y0) / 1.5)); for (let i = 1; i <= n; i++) if (!livre(o, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
    const CX = 14, CY = 6;
    function pertoLivre(o, x, y) { if (livre(o, x, y)) return [x, y]; let best = null, bd = 1e9;
      for (let Y = L.chao[0]; Y <= L.chao[1]; Y += 4) for (let dx = 0; dx < 700 && dx < bd; dx += 7) for (const X of dx ? [x - dx, x + dx] : [x]) { const d = dx + Math.abs(Y - y) * 1.6; if (d < bd && livre(o, X, Y)) { bd = d; best = [X, Y]; } }
      return best || [x, y]; }
    // caminho que DÁ A VOLTA nos móveis (busca em grade); se não houver passagem, para no ponto mais perto
    function rota(o, tx, ty) {
      let [x0, y0] = pertoLivre(o, o.x, o.y); if (reta(o, x0, y0, tx, ty)) return x0 === o.x && y0 === o.y ? [[tx, ty]] : [[x0, y0], [tx, ty]];
      const nx = Math.ceil(L.w / CX), ny = Math.floor((L.chao[1] - L.chao[0]) / CY) + 1, px = i => (i % nx + .5) * CX, py = i => L.chao[0] + Math.floor(i / nx) * CY, N = nx * ny;
      const custo = new Float32Array(N).fill(1e9), pai = new Int32Array(N).fill(-1), ok = new Int8Array(N), heap = [];
      const L1 = i => ok[i] || (ok[i] = livre(o, px(i), py(i)) ? 1 : -1), est = i => Math.hypot(px(i) - tx, (py(i) - ty) * 1.5);
      const poeH = (c, i) => { heap.push([c, i]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
      const tira = () => { const t = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; let k = 0; for (;;) { let a = 2 * k + 1; if (a >= heap.length) break; if (a + 1 < heap.length && heap[a + 1][0] < heap[a][0]) a++; if (heap[k][0] <= heap[a][0]) break; [heap[a], heap[k]] = [heap[k], heap[a]]; k = a; } } return t; };
      const ci = Math.max(0, Math.min(nx - 1, Math.floor(x0 / CX))), cj = Math.max(0, Math.min(ny - 1, Math.round((y0 - L.chao[0]) / CY)));
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = ci + i, b = cj + j; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const n = b * nx + a; if (L1(n) > 0) { custo[n] = Math.hypot(px(n) - x0, py(n) - y0); poeH(custo[n] + est(n), n); } }
      let fim = -1, me = 1e9;
      while (heap.length) { const [c, i] = tira(), e = est(i); if (c > custo[i] + e + .01) continue; if (e < me) { me = e; fim = i; } if (e < CX) break; const a = i % nx, b = (i / nx) | 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const A = a + di, B = b + dj; if (A < 0 || B < 0 || A >= nx || B >= ny) continue; const n = B * nx + A; if (L1(n) < 0) continue; const k = custo[i] + Math.hypot(di * CX, dj * CY * 1.5); if (k < custo[n] - .01) { custo[n] = k; pai[n] = i; poeH(k + est(n), n); } } }
      if (fim < 0) return [[x0, y0]];
      let p = []; for (let i = fim; i >= 0; i = pai[i]) p.push([px(i), py(i)]); p.reverse(); if (livre(o, tx, ty) && reta(o, ...p.at(-1), tx, ty)) p.push([tx, ty]);
      const lim = [[x0, y0]]; for (let i = 0; i < p.length;) { let j = p.length - 1; while (j > i && !reta(o, ...lim.at(-1), ...p[j])) j--; lim.push(p[j]); i = j + 1; } // estica a corda: tira os zigue-zagues
      if (x0 === o.x && y0 === o.y) lim.shift(); return lim;
    }
    // móvel: não entra na parede nem em outro móvel; solto perto da parede, encosta nela
    function cabe(m, x, y) { const p = vis(m).v, w = larg(m) * (p.lc || .97) / 2, c = y - p.p; if (y > 636 || x - w < 20 || x + w > L.w - 20 || c < pePar(x - w) || c < pePar(x + w) || L.comodo && Math.floor((x - w + 13) / 944) !== Math.floor((x + w - 13) / 944) || L.comodo && ((x - w) % 944 < 13 || (x + w) % 944 > 931)) return false;
      for (const [a, b, d, e] of obst()) if (x + w > a + 3 && x - w < b - 3 && y > d + 2 && c < e - 2) return false; return true; }
    function ajeita(m) {
      m.x = Math.max(30, Math.min(L.w - 30, m.x)); const C = m.cat;
      if (C.parede) { const sl = Math.min(L.comodos.length - 1, Math.floor(m.x / 944)), w2 = larg(m) / 2, dentro = x => sl * 944 + Math.max(24 + w2, Math.min(920 - w2, x - sl * 944)); m.x = dentro(m.x);
        if (C.teto) { m.y = 84 + m.h; return; }
        const y = Math.max(140 + m.h, Math.min(452, m.y));
        if (C.troca === 'c') { const j = objs.filter(o => o !== m && o.cat && o.cat.troca === 'j' && Math.floor(o.x / 944) === sl && Math.abs(o.x - m.x) < 110).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0]; if (j) { m.x = dentro(j.x); m.y = Math.max(140 + m.h, Math.min(452, j.y - j.h - 20 + m.h)); return; } } // cortina se encaixa na janela mais perto
        m.y = y; if (C.aereo) encaixaAereo(m, sl); return; }
      if (C.chao) { const w = larg(m) / 2, sl = Math.min(L.comodos.length - 1, Math.floor(m.x / 944)); m.y = Math.max(486 + m.h, Math.min(638, m.y)); m.x = sl * 944 + Math.max(16 + w, Math.min(928 - w, m.x - sl * 944)); return; }
      if (C.linha && encaixaLinha(m)) { muda(); return; }
      blocos = [...objs.filter(o => o !== m && solido(o) && o.posto).map(pegada), ...(L.fixos || []).map(([a, b, y]) => [a, b, 0, y])];
      const p = vis(m).v.p, enc = pePar(m.x) + p + 1; let y = Math.min(636, m.y); if (y < enc + 26) y = enc;
      let best = null, bd = 1e9; for (let Y = 486 + p; Y <= 636; Y += Y < 487 + p ? 1 : 5) for (let dx = 0; dx < 1500 && dx < bd; dx += 6) for (const X of dx ? [m.x - dx, m.x + dx] : [m.x]) { const d = dx + Math.abs(Y - y) * 1.4; if (d < bd && cabe(m, X, Y)) { bd = d; best = [X, Y]; } }
      if (y === enc && cabe(m, m.x, enc)) best = [m.x, enc]; if (best) { m.x = best[0]; m.y = best[1]; } m.posto = 1;
      if (C.linha && naLinha(m)) { blocos = null; blocos = objs.filter(o => o !== m && solido(o) && o.posto).map(pegada); for (const o of objs) if (o !== m && o.posto && naLinha(o) && Math.floor(o.x / 944) === Math.floor(m.x / 944)) { const e = m.x > o.x ? 1 : -1, x = o.x + e * (lgL(o) + lgL(m)) / 2; if (Math.abs(x - m.x) < PERTO && cabe(m, x, m.y)) { m.x = x; break; } } } // cozinha cheia: ainda assim encosta no vizinho
      muda();
    }
    // ================= BANHO: entra no box, toca no botão, a porta fecha (só a cabeça aparece), cai água e a pessoa lava a cabeça =================
    const boxes = new Map(); let somAgua = 0;
    function abreAgua(m) { m.agua = !m.agua; const o = objs.find(q => q.em === m); som(m.agua ? 'splash' : 'pop'); if (o && !o.tw && o.b) o.b.modo(m.agua ? 'lava' : 'parado'); const B = boxes.get(m); if (B) B.el.classList.toggle('on', !!m.agua && !!o); if (B) B.el.classList.toggle('agua', !!m.agua); }
    function banhos(now) {
      for (const [m, B] of boxes) if (!objs.includes(m)) { B.el.remove(); boxes.delete(m); }
      for (const m of objs) { if (m.look !== 'chuveiro') continue; const o = objs.find(q => q.em === m && !q.tw && !q.pega); let B = boxes.get(m);
        if (m.agua && (edita || m.pega || B && B.quem && B.quem !== o)) abreAgua(m); // saiu do box ou foi arrumar a casa: desliga
        if (!B) { boxes.set(m, B = { el: el('div', 'mh-box', mundo), sig: '' }); B.el.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.reg')) abreAgua(m); }); }
        const sig = [o ? o.pid || o.nome : '', o ? o.h : 0, o && o.cfg ? o.cfg.pele : '', m.x | 0, m.y | 0, s].join('|'); B.el.style.zIndex = Math.round(m.y) + 4; B.el.hidden = !!m.pega || m.caindo || edita; B.quem = o;
        if (m.agua && now - somAgua > 1100) { somAgua = now; som('bolha'); }
        if (sig === B.sig) continue; B.sig = sig; const w = larg(m), h = m.h; Object.assign(B.el.style, { left: (m.x - w / 2) * s + 'px', top: (m.y - h) * s + 'px', width: w * s + 'px', height: h * s + 'px' });
        const pe = h * .935, H = o ? o.h : 180, topo = pe - H * (o && o.b ? 1 - o.b.cabeca[0] : 1), queixo = pe - H * (o && o.b ? 1 - o.b.cabeca[1] : .55), cx = w / 2, R = (queixo - topo) / 2, my = queixo + R * .16, pl = o && o.cfg ? BONECO.OPC.PELE[o.cfg.pele] : null, base = h * .945, a = w * .04, b = w * .96;
        const gota = Array.from({ length: 9 }, (_, i) => `<path d="M${cx - 30 + i * 7.5} ${h * .145} L${cx - 58 + i * 14.5} ${base}" style="animation-delay:-${(i * 37 % 60) / 100}s"/>`).join('');
        const mao = e => { const hx = cx + e * R * .62, hy = topo + R * .42, cv = `M${cx + e * R * 1.25} ${my + 14} Q${cx + e * R * 1.75} ${topo + R * 1.1} ${hx} ${hy}`; return `<g class="mao${e > 0 ? ' d' : ''}"><path d="${cv}" stroke="#4a2a14" stroke-width="${R * .36 + 3.4}"/><path d="${cv}" stroke="${pl}" stroke-width="${R * .36}"/><circle cx="${hx}" cy="${hy}" r="${R * .27}" fill="${pl}" stroke="#4a2a14" stroke-width="1.7"/></g>`; };
        const esp = [[-.75, .5, .26], [-.42, .2, .34], [0, .06, .38], [.42, .2, .34], [.75, .5, .26], [-.2, .34, .24], [.22, .36, .26]].map(([x, y, r], i) => `<circle cx="${cx + x * R}" cy="${topo + y * R}" r="${r * R}" style="animation-delay:-${i * .13}s"/>`).join('');
        B.el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%"><g class="jato">${gota}</g>${o ? `<g class="lava">${pl ? mao(-1) + mao(1) : ''}<g class="esp">${esp}</g></g><g class="porta"><rect x="${a}" y="${h * .03}" width="${b - a}" height="${my - h * .03}" fill="#dff3fb" opacity=".22"/><path d="M${a + 16} ${my - 8} L${a + 60} ${h * .05} M${a + 34} ${my - 8} L${a + 78} ${h * .05}" stroke="#fff" stroke-width="5" opacity=".4"/><rect x="${a}" y="${my}" width="${b - a}" height="${base - my}" fill="#cfeaf5"/><rect x="${a}" y="${my}" width="${b - a}" height="${base - my}" fill="url(#mhg)"/><path d="M${a} ${my} H${b}" stroke="#4a5a63" stroke-width="7"/><path d="M${a} ${my} H${b}" stroke="#c3ccd1" stroke-width="4"/><rect x="${a}" y="${h * .03}" width="${b - a}" height="${base - h * .03}" fill="none" stroke="#4a5a63" stroke-width="2"/><rect x="${a + 9}" y="${Math.min(my + 20, base - 50)}" width="7" height="36" rx="3.5" fill="#dfe5e8" stroke="#4a5a63" stroke-width="1.6"/>${[[.3, .3], [.62, .22], [.45, .62], [.75, .7], [.25, .8]].map(([x, y]) => `<circle cx="${a + (b - a) * x}" cy="${my + (base - my) * y}" r="${5 + x * 5}" fill="#fff" opacity=".5"/>`).join('')}</g>` : ''}
          <g class="reg"><circle cx="${w * .865}" cy="${h * .49}" r="30" fill="#0000"/><circle class="aro" cx="${w * .865}" cy="${h * .49}" r="17"/><path d="M${w * .865} ${h * .49 - 10} q8.5 10.5 8.5 14.5 a8.5 8.5 0 0 1 -17 0 q0 -4 8.5 -14.5z"/></g><defs><linearGradient id="mhg" x1="0" x2="1" y2=".6"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#8fc3da" stop-opacity=".3"/></linearGradient></defs></svg>`;
        B.el.classList.toggle('tem', !!o); B.el.classList.toggle('agua', !!m.agua); B.el.classList.toggle('on', !!m.agua && !!o); } }
    // ================= COZINHA PLANEJADA =================
    // geladeira, fogão, pia e balcão perto um do outro viram uma linha só: encostados na parede e um no outro, sem fresta.
    // Quem é solto no meio abre espaço; longe (> PERTO) fica solto. Vale para qualquer ordem e quantidade que caiba no cômodo.
    const PERTO = 64, naLinha = o => o.tipo === 'movel' && o.cat.linha && !o.pega && vis(o).v.k === 'f' && o.y - vis(o).v.p < 486 + 6, lgL = o => larg(o) - 2 * (o.cat.linha || 0);
    function encaixaLinha(m, mais) {
      const sl = Math.min(L.comodos.length - 1, Math.floor(m.x / 944)), x0 = sl * 944 + 15, x1 = (sl + 1) * 944 - 15, viz = objs.filter(o => o !== m && o.posto && naLinha(o) && Math.floor(o.x / 944) === sl);
      const junto = (a, b) => Math.abs(a.x - b.x) - (lgL(a) + lgL(b)) / 2 < PERTO; const G = [m, ...(mais || [])];
      if (m.y - vis(m).v.p > 486 + 62) return false; // longe da parede: fica onde soltou (ilha)
      if (vis(m).v.k !== 'f') { if (!m.solto || !viz.some(o => junto(m, o))) return false; m.giro = 0; mostraMovel(m); }
      for (let i = 0; i < G.length; i++) for (const o of viz) if (!G.includes(o) && junto(G[i], o)) G.push(o);
      G.sort((a, b) => a.x - b.x); const tot = G.reduce((n, o) => n + lgL(o), 0); if (tot > x1 - x0) return false;
      let c = 0; const rel = G.map(o => { const r = c + lgL(o) / 2; c += lgL(o); return r; }), fixos = G.map((o, i) => o === m && G.length > 1 ? null : o.x - rel[i]).filter(v => v != null).sort((a, b) => a - b);
      let ini = Math.max(x0, Math.min(x1 - tot, fixos[fixos.length >> 1])); if (ini - x0 < 46) ini = x0; else if (x1 - tot - ini < 46) ini = x1 - tot; // perto do canto: encosta no canto
      blocos = objs.filter(o => !G.includes(o) && solido(o) && o.posto).map(pegada);
      const da = v => v >= x0 - .5 && v <= x1 - tot + .5 && G.every((o, i) => cabe(o, v + rel[i], 487 + vis(o).v.p)); let ok = null; for (let d = 0; d < 460 && ok == null; d += 5) for (const v of [ini + d, ini - d]) if (da(v)) { ok = v; break; }
      if (ok == null) { blocos = null; return false; }
      const novos = viz.filter(o => !G.includes(o) && G.some((g, i) => Math.abs(ok + rel[i] - o.x) - (lgL(g) + lgL(o)) / 2 < PERTO)); if (novos.length && encaixaLinha(m, [...G.filter(o => o !== m), ...novos])) return true; // a linha nova chegou perto de outro: junta também
      G.forEach((o, i) => { const x = ok + rel[i], y = 487 + vis(o).v.p; if (o !== m && Math.abs(o.x - x) > 1.5) desliza(o, x, y); else { o.x = x; o.y = y; } o.posto = 1; if (o !== m) poe(o); });
      for (const a of objs) if (a.cat && a.cat.aereo && !a.pega && Math.floor(a.x / 944) === sl && G.some(g => g.y - g.h < a.y && Math.abs(g.x - a.x) < (lgL(g) + larg(a)) / 2 - 3)) { const x = a.x; encaixaAereo(a, sl); if (Math.abs(a.x - x) > 1.5) { const n = a.x; a.x = x; desliza(a, n, a.y); } poe(a); } // geladeira passou para baixo do armário: o armário vai para o lado
      return true;
    }
    function desliza(o, x, y) { const a = o.x; o.x = x; o.y = y; const de = (a - x) * s; o.el.animate([{ translate: de + 'px 0' }, { translate: '0 0' }], { duration: 240, easing: 'ease-out' }); }
    // armário de cima: mesma altura dos outros, encostado no armário vizinho ou alinhado com o móvel de baixo; não cobre janela nem geladeira
    function encaixaAereo(m, sl) {
      const w = larg(m), pt = objs.filter(o => o !== m && o.tipo === 'movel' && !o.pega && Math.floor(o.x / 944) === sl), A = pt.filter(o => o.cat.aereo), B = pt.filter(naLinha), lados = o => [o.x - (o.cat.linha ? lgL(o) : larg(o)) / 2, o.x + (o.cat.linha ? lgL(o) : larg(o)) / 2];
      const perto = [...A, ...B].filter(o => { const [a, b] = lados(o); return m.x + w / 2 > a - PERTO && m.x - w / 2 < b + PERTO; }); if (!perto.length || m.y > 400) return;
      const y = A.length ? A[0].y : 300, bloq = [...A, ...pt.filter(o => o.cat.troca === 'j' && o.y > y - m.h && o.y - o.h < y), ...B.filter(o => o.y - o.h < y)].map(lados), x0 = sl * 944 + 15 + w / 2, x1 = (sl + 1) * 944 - 15 - w / 2;
      const C = [m.x, x0, x1]; for (let x = x0; x < x1; x += 12) C.push(x); for (const o of [...A, ...B, ...pt.filter(o => o.cat.troca === 'j')]) { const [a, b] = lados(o); C.push(a - w / 2, b + w / 2, a + w / 2, b - w / 2, o.x); }
      const bom = C.filter(x => x >= x0 - 1 && x <= x1 + 1 && !bloq.some(([a, b]) => x + w / 2 > a + 2 && x - w / 2 < b - 2)).map(x => [Math.abs(x - m.x) + (x === m.x ? 40 : 0), x]).sort((a, b) => a[0] - b[0])[0];
      m.y = y; if (bom) m.x = bom[1];
    }
    // fundo de madeira atrás da linha: nenhuma fresta mostra a parede entre os gabinetes
    const arms = []; let armSig = '';
    function armacoes() { if (!L.comodo) return; const P = objs.filter(o => naLinha(o) && o.look !== 'geladeira').sort((a, b) => a.x - b.x), T = []; for (const o of P) { const a = o.x - lgL(o) / 2, b = o.x + lgL(o) / 2, u = T.at(-1); if (u && Math.abs(u[1] - a) < 3) { u[1] = b; u[2]++; } else T.push([a, b, 1]); }
      const R = T.filter(t => t[2] > 1), sig = s + JSON.stringify(R); if (sig === armSig) return; armSig = sig; while (arms.length) arms.pop().remove(); for (const [a, b] of R) { const e = el('div', 'mh-armacao', mundo); arms.push(e); Object.assign(e.style, { left: (a + 7) * s + 'px', width: (b - a - 14) * s + 'px', top: 404 * s + 'px', height: 104 * s + 'px', zIndex: 480 }); } }
    // depois de mexer num móvel: quem estava nele se acomoda (ou levanta) e quem ficou no caminho dá um passo para o lado
    function arruma(m, anima) { ajeita(m); poe(m); muda();
      for (const o of objs) if (o.tipo === 'gente' || o.tipo === 'bicho') { if (o.em === m) { if (!(o.vg < vagas(m).length && acomoda(o))) desce(o); } else if (!o.em && !o.tw && !livre(o, o.x, o.y)) { const [x, y] = pertoLivre(o, o.x, o.y); if (anima) pulinho(o, y, 260, 14, null, x); else { o.x = x; o.y = y; poe(o); } } } }
    function saida(o, m) { const fl = vis(m).flip ? -1 : 1, V = vagas(m)[o.vg || 0] || {}, w = larg(m); return pertoLivre(o, V.lado ? m.x + fl * (w / 2 + raio(o) + 4) : Math.max(m.x - w / 2, Math.min(m.x + w / 2, o.x)), V.lado ? m.y - 4 : m.y + 10); }
    function desce(o) { const m = o.em; o.em = null; const [x, y] = saida(o, m); if (o.b) o.b.modo('parado'); pulinho(o, y, 300, 16, () => guarda(), x); }
    const guarda = () => { D.lugares[k] = objs.filter(o => o.tipo !== 'bola').map(o => ({ tipo: o.tipo, look: o.look, pid: o.pid, nome: o.nome, cfg: o.pid ? undefined : o.cfg, mid: o.mid, sono: o.sono, v: 3,
      x: Math.round(o.x), y: Math.round(o.y), giro: o.giro || 0, flip: o.flip ? 1 : 0, em: o.em ? o.em.mid : undefined, vg: o.em ? o.vg || 0 : undefined })); salva(); };
    // ---- escolhido (anda quando toca no chão) ----
    let sel = null, edita = false;
    const escolhe = o => { if (sel) sel.el.classList.remove('sel'); sel = o; if (o) o.el.classList.add('sel'); const b = ladoBar.querySelector('[data-a=mudar]'); if (b) b.hidden = !o || o.tipo !== 'gente' && o.tipo !== 'bicho'; };
    const fala2 = o => { if (!o.nomeEl) return; o.el.classList.add('fala'); clearTimeout(o.tf); o.tf = setTimeout(() => o.el.classList.remove('fala'), 1600); };
    const toque = o => {
      if (o.look === 'chuveiro' && o.agua) { abreAgua(o); return; } if (o.em && o.em.agua) { som('bolha'); return; } // no banho: tocar no box desliga
      if (o.b && o.em && !o.tw && sel === o && (vagas(o.em)[o.vg || 0] || {}).cob) { { const n = sonos(vagas(o.em)[o.vg || 0]).length; o.sono = ((o.sono || 0) % n + 1) % n; } acomoda(o); som('pop'); guarda(); return; } // na cama: muda a posição
      if (o.tipo === 'gente' || o.tipo === 'bicho') { escolhe(o); fala2(o); fala(o.tipo === 'bicho' ? SOMBICHO[o.look] : sorte(['Oi! Eu sou ' + o.nome + '!', o.nome + '!', 'Vamos brincar!', 'Eu te amo!', 'Para onde eu vou?'])); som('pop'); }
      else if (o.tipo === 'movel' && !edita && vagas(o).length && sel && (sel.tipo === 'gente' || sel.tipo === 'bicho') && !sel.pega) {
        if (sel.em === o) { const [x, y] = saida(sel, o); vaiPara(sel, x, y); som('pop'); }
        else { const n = vagas(o).findIndex((_, i) => !objs.some(q => q !== sel && (q.em === o && q.vg === i || q.vaiSentar && q.vaiSentar.m === o && q.vaiSentar.vg === i)));
          if (n < 0) { fala('Já está cheio!'); som('pop'); return; }
          if (o.cat.bebe && sel.b && sel.cfg.idade !== 'bebe') { const [x, y] = saida(sel, o); vaiPara(sel, x, y); fala('O berço é do bebê!'); som('pop'); return; }
          const g = { em: o, vg: n }, V = vagas(o)[n], fl = vis(o).flip ? -1 : 1, w = larg(o), X = V.lado ? o.x + fl * (w / 2 + raio(sel) + 4) : o.x + fl * (V.x - .5) * w * (V.ang ? .4 : 1);
          const [x, y] = pertoLivre(sel, X, V.lado ? o.y - 4 : o.y + 10); vaiPara(sel, x, y); sel.vaiSentar = { m: g.em, vg: n }; fala2(sel); som('pop'); } }
      else if (o.tipo === 'movel' && !edita) { o.el.classList.remove('toc'); void o.el.offsetWidth; o.el.classList.add('toc'); som('pop'); }
      else if (o.tipo === 'movel' && o.cat.troca) { const T = MOVEIS.filter(M => M.troca === o.cat.troca), topo = o.y - o.h, meio = o.y - o.h / 2, t = o.cat.troca; o.cat = T[(T.indexOf(o.cat) + 1) % T.length]; o.look = o.cat.k; o.giro = 0; mostraMovel(o); o.y = t === 'j' ? meio + o.h / 2 : topo + o.h; o.el.classList.remove('gira'); void o.el.offsetWidth; o.el.classList.add('gira'); som('pop'); arruma(o, true); marca(o); guarda(); }
      else if (o.tipo === 'movel') { marca(o); if (o.cat.pos.length < 2) { o.el.classList.remove('toc'); void o.el.offsetWidth; o.el.classList.add('toc'); som('pop'); return; } o.giro = ((o.giro || 0) + 1) % o.cat.pos.length; mostraMovel(o); o.el.classList.remove('gira'); void o.el.offsetWidth; o.el.classList.add('gira'); som('pop'); arruma(o, true); guarda(); }
      else som('pop');
    };
    // ✖ em cima do móvel tocado/arrastado no modo móveis: tira da casa
    const xis = el('button', 'mh-xis', mundo); xis.textContent = '✖'; xis.hidden = true; let marcado = null;
    function marca(o) { if (marcado) marcado.el.classList.remove('mh-marca'); marcado = o && edita ? o : null; xis.hidden = !marcado; if (!marcado) return; o.el.classList.add('mh-marca'); poeXis(); }
    function poeXis() { if (!marcado) return; const r = marcado.el.getBoundingClientRect(), m = mundo.getBoundingClientRect(); xis.style.left = Math.max(cena.scrollLeft + 60, r.right - m.left - 20) + 'px'; xis.style.top = Math.max(r.top - m.top - 20, 56 - m.top) + 'px'; }
    for (const ev of ['pointerdown', 'click']) xis.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'click' && marcado) { som('pop'); tiraMovel(marcado); } });
    function tiraMovel(o) { if (marcado === o) marca(null); for (const q of objs) if (q.em === o) desce(q); else if (q.vaiSentar && q.vaiSentar.m === o) q.vaiSentar = null; o.caindo = false; o.el.remove(); const i = objs.indexOf(o); if (i >= 0) objs.splice(i, 1); muda(); if (sel === o) sel = null; guarda(); }
    const toqueSel = (p, m) => { const ant = sel; sel = p; toque(m); sel = ant === p ? p : ant; };
    // senta no móvel (mesma conta do soltar em cima)
    // sentar/levantar: pulinho suave (o.tw) em vez de teletransportar
    const pulinho = (o, y1, d, alt, fim, x1) => { o.tw = { y0: o.y, y1, x0: o.x, x1: x1 ?? o.x, t0: performance.now(), d, alt, fim }; };
    function senta(o, m, vg) { if (!objs.includes(m) || objs.some(q => q !== o && q.em === m && q.vg === vg)) return; o.em = m; o.vg = vg; const v = lugar(o); if (!v) { o.em = null; return; } if (o.b) { o.b.dir(v.dir); o.b.modo('parado'); }
      pulinho(o, v.y, 360, 24, () => { acomoda(o); som('pop'); if (v.ang != null) fala(sorte(['Boa noite!', 'Que soninho!', 'Bons sonhos!'])); guarda(); }, v.x); }
    // ---- andar até um ponto (desviando do que é sólido) ----
    function vaiPara(o, x, y) {
      o.vaiSentar = null; o.paraEm = 0;
      x = Math.max(40, Math.min(L.w - 40, x)); y = Math.max(L.chao[0], Math.min(L.chao[1], y)); o.quer = { x, y };
      if (o.em && !o.tw) { const [sx, sy] = saida(o, o.em); o.em = null; if (o.b) o.b.modo('parado'); // levanta: desce do assento para o chão ao lado do móvel e só então anda
        o.alvo = null; pulinho(o, sy, 300, 16, () => { const q = o.quer, vs = o.vaiSentar; if (q) { vaiPara(o, q.x, q.y); o.vaiSentar = vs; } }, sx); poe(o); return; }
      if (o.tw) return; // ainda levantando: o fim do pulinho começa a andar
      [x, y] = pertoLivre(o, x, y);
      if (!o.guia) for (let i = 0; i < 6 && objs.some(q => q !== o && !q.em && (q.tipo === 'gente' || q.tipo === 'bicho') && Math.abs(q.x - x) < 44 && Math.abs(q.y - y) < 12); i++) [x, y] = pertoLivre(o, x + (x >= o.x ? -48 : 48), y); // não para dentro de outra pessoa
      o.rota = rota(o, x, y); const [ax, ay] = o.rota.shift(); o.alvo = { x: ax, y: ay };
      if (o.b) { o.b.modo('anda'); if (Math.abs(ax - o.x) > 2) o.b.dir(ax >= o.x ? 1 : -1); } else o.flip = ax > o.x;
    }
    mundo.addEventListener('click', e => {
      if (e.target !== mundo || edita) return; // no modo móveis o chão não chama ninguém
      const r = mundo.getBoundingClientRect(); const x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
      if (!sel) { const f = objs.find(o => o.tipo === 'gente'); if (f) escolhe(f); }
      if (sel && (sel.tipo === 'gente' || sel.tipo === 'bicho')) { vaiPara(sel, x, Math.max(y, L.chao[0])); som('pop'); }
    });
    // ---- laço: andar e bichos pulando ----
    let raf = 0, t0 = performance.now(), passoT = 0;
    const loop = now => {
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now; cobertas(); armacoes(); banhos(now);
      for (const o of objs) {
        if (o.paraEm && now > o.paraEm) { o.paraEm = 0; if (!o.alvo && o.b) o.b.modo('parado'); }
        if (o.tw) { const k = Math.min(1, (now - o.tw.t0) / o.tw.d), e = k * k * (3 - 2 * k); o.y = o.tw.y0 + (o.tw.y1 - o.tw.y0) * e; o.x = o.tw.x0 + (o.tw.x1 - o.tw.x0) * e; o.el.style.translate = `0 ${-Math.sin(k * Math.PI) * o.tw.alt * s}px`;
          if (k >= 1) { const f = o.tw.fim; o.tw = null; o.el.style.translate = ''; f && f(); } poe(o); }
        else if (o.alvo && !o.pega) { const dx = o.alvo.x - o.x, dy = o.alvo.y - o.y, d = Math.hypot(dx, dy), v = (o.tipo === 'bicho' ? 190 : 150) * (o.guia ? Math.min(2.6, Math.max(1, Math.hypot(o.quer.x - o.x, o.quer.y - o.y) / 90)) : 1) * dt;
          if (Math.abs(dx) > 3) { if (o.b) o.b.dir(dx > 0 ? 1 : -1); else o.flip = dx > 0; }
          if (o.b && o.b.st.modo !== 'anda' && d > v) o.b.modo('anda');
          if (d <= v && o.rota && o.rota.length) { o.x = o.alvo.x; o.y = o.alvo.y; const [ax, ay] = o.rota.shift(); o.alvo = { x: ax, y: ay }; }
          else if (d <= v) { o.x = o.alvo.x; o.y = o.alvo.y; o.alvo = null; if (o.b) { if (o.guia) o.paraEm = now + 220; else o.b.modo('parado'); } o.el.style.translate = ''; if (o.vaiSentar) { const q = o.vaiSentar; o.vaiSentar = null; senta(o, q.m, q.vg); } else if (!o.guia) guarda(); }
          else { o.x += dx / d * v; o.y += dy / d * v; if (o.tipo === 'bicho') o.el.style.translate = `0 ${-Math.abs(Math.sin(now / 90)) * 10 * s}px`; if ((passoT += dt) > .28) { passoT = 0; som('step'); } }
          poe(o); if (o.tipo === 'gente') segueCamera(o); }
        if (o.b) o.b.quadro(now, dt);
      }
      raf = requestAnimationFrame(loop);
    };
    const segueCamera = o => { const sx = o.x * s - cena.scrollLeft, d = sx > innerWidth * .62 ? sx - innerWidth * .62 : sx < innerWidth * .38 ? sx - innerWidth * .38 : 0; if (d) cena.scrollLeft += d * .08 + Math.sign(d) * 1.5; }; // câmera suave: mantém quem anda no meio da tela
    // ---- arrastar ----
    const lixo = el('div', 'mh-lixo', tela); lixo.textContent = '🗑️';
    function arrasta(o) {
      let ini = null, mexeu = false, ult = [];
      const vivo = o.tipo === 'gente' || o.tipo === 'bicho';
      const pontoMundo = e => { const r = mundo.getBoundingClientRect(); return [(e.clientX - r.left) / s, (e.clientY - r.top) / s]; };
      o.el.addEventListener('pointerdown', e => {
        if (o.tipo === 'movel' && !edita) { ini = { fixo: true, cx: e.clientX, cy: e.clientY }; mexeu = false; return; } // móvel preso: só toque; arrastar rola a tela
        e.stopPropagation(); try { o.el.setPointerCapture(e.pointerId); } catch { } ini = { cx: e.clientX, cy: e.clientY, x: o.x, y: o.y, sl: cena.scrollLeft }; mexeu = false; ult = [{ t: performance.now(), x: e.clientX, y: e.clientY }];
        o.caindo = false; if (o.tipo === 'bola') o.vx = 0;
      });
      o.el.addEventListener('pointermove', e => {
        if (!ini) return;
        if (ini.fixo) { if (Math.hypot(e.clientX - ini.cx, e.clientY - ini.cy) > 8) mexeu = true; return; }
        const dx = (e.clientX - ini.cx + cena.scrollLeft - ini.sl) / s, dy = (e.clientY - ini.cy) / s;
        if (!mexeu && Math.hypot(dx, dy) < 6) return;
        if (vivo) { // segurar e arrastar o personagem = ele ANDA atrás do dedo (como tocar no chão), não sai voando
          if (!mexeu) { mexeu = true; o.guia = true; o.quer = null; o.caindo = false; lixo.classList.add('vis'); escolhe(o); const [fx, fy] = pontoMundo(e); ini.ox = o.x - fx; ini.oy = (o.em ? o.em.y + 10 : o.y) - fy; }
          const [fx, fy] = pontoMundo(e); const tx = fx + ini.ox, ty = fy + ini.oy;
          if (!o.quer || Math.hypot(o.quer.x - tx, o.quer.y - ty) > 2) { vaiPara(o, tx, ty); }
          const lr = lixo.getBoundingClientRect(); lixo.classList.toggle('em', e.clientX > lr.left - 10 && e.clientX < lr.right + 10 && e.clientY > lr.top - 10 && e.clientY < lr.bottom + 10);
          if (e.clientX > innerWidth - 50) cena.scrollLeft += 12; else if (e.clientX < 50) cena.scrollLeft -= 12;
          return; }
        if (!mexeu) { mexeu = true; o.pega = true; o.alvo = null; muda(); if (o.tipo === 'movel') { marca(null); o.leva = o.cat.troca === 'j' ? objs.filter(q => q.cat && q.cat.troca === 'c' && Math.abs(q.x - o.x) < 4) : null; } o.el.classList.add('pega'); if (o.tipo !== 'bola') lixo.classList.add('vis'); if (o.b) { o.b.modo('pega'); escolhe(o); } som('pop'); }
        if (o.tipo === 'bicho' && Math.abs(e.clientX - ult.at(-1).x) > 2) o.flip = e.clientX > ult.at(-1).x;
        o.x = Math.max(30, Math.min(L.w - 30, ini.x + dx)); o.y = Math.max(o.h * .6, Math.min(BGH - 4, ini.y + dy)); poe(o); if (o.leva) for (const q of o.leva) { q.x = o.x; q.y = o.y - o.h - 20 + q.h; poe(q); } if (o.tipo === 'movel') for (const q of objs) if (q.em === o) acomoda(q); // quem está no sofá vai junto
        ult.push({ t: performance.now(), x: e.clientX, y: e.clientY }); if (ult.length > 6) ult.shift();
        const lr = lixo.getBoundingClientRect(); lixo.classList.toggle('em', o.tipo !== 'bola' && e.clientX > lr.left - 10 && e.clientX < lr.right + 10 && e.clientY > lr.top - 10 && e.clientY < lr.bottom + 10);
        if (e.clientX > innerWidth - 50) cena.scrollLeft += 12; else if (e.clientX < 50) cena.scrollLeft -= 12;
      });
      const solta = e => {
        if (!ini) return; const fixo = ini.fixo; ini = null; o.pega = false; o.el.classList.remove('pega'); lixo.classList.remove('vis');
        if (fixo) { if (!mexeu) toque(o); return; }
        if (!mexeu) { toque(o); poe(o); return; }
        if (vivo) { o.guia = false;
          if (lixo.classList.contains('em')) { lixo.classList.remove('em'); som('pop'); o.el.remove(); objs.splice(objs.indexOf(o), 1); if (sel === o) sel = null; guarda(); return; }
          // soltou em cima de um sofá/cadeira: vai até lá e senta
          const [fx, fy] = pontoMundo(e), m = objs.filter(q => q.tipo === 'movel' && vagas(q).length && Math.abs(q.x - fx) < larg(q) * .45 && fy > q.y - q.h && fy < q.y + 10).sort((a, b) => (b.cat.chao ? 0 : b.y) - (a.cat.chao ? 0 : a.y))[0];
          if (m && !(m.cat.chao && !o.alvo)) { o.alvo = null; o.rota = null; if (o.em !== m) toqueSel(o, m); } else if (!o.alvo) guarda();
          return; }
        if (lixo.classList.contains('em')) { lixo.classList.remove('em'); som('pop'); if (o.tipo === 'movel') return tiraMovel(o); o.el.remove(); objs.splice(objs.indexOf(o), 1); if (sel === o) sel = null; guarda(); return; }
        if (o.tipo === 'movel') { cai(o); return; }
        if (o.tipo === 'bola') { const a = ult[0], b = ult.at(-1), dt = Math.max(16, b.t - a.t); o.vx = (b.x - a.x) / s / dt * 16; o.vy = (b.y - a.y) / s / dt * 16; o.mira = null; const v = Math.hypot(o.vx, o.vy); if (v > 34) { o.vx *= 34 / v; o.vy *= 34 / v; } }
        if (o.b) o.b.modo('parado');
        cai(o);
      };
      o.el.addEventListener('pointerup', solta); o.el.addEventListener('pointercancel', solta);
    }
    // gravidade: solto no ar, cai até o chão livre mais perto (quadro fica pendurado na parede; móvel acha um lugar onde cabe)
    function cai(o) {
      if (o.tipo === 'bola') { const [c0, c1] = L.chao; o.y = Math.max(c0 + 4, Math.min(c1, o.y)); poe(o); guarda(); return; }
      let ax, ay; const x0 = o.x, y0 = o.y;
      if (o.tipo === 'movel') { o.posto = 0; o.solto = 1; ajeita(o); o.solto = 0; ax = o.x; ay = o.y; o.x = x0; o.y = y0; } else { o.em = null; [ax, ay] = pertoLivre(o, o.x, Math.max(L.chao[0] + 4, Math.min(L.chao[1], o.y))); }
      const fim = () => { som('pop'); if (o.tipo === 'movel') { arruma(o, true); if (o.leva) { for (const q of o.leva) if (objs.includes(q)) { q.x = o.x; ajeita(q); poe(q); } o.leva = null; } if (edita) marca(o); } guarda(); }, d = Math.hypot(ax - x0, ay - y0);
      if (d < 3) { o.x = ax; o.y = ay; poe(o); fim(); return; }
      o.caindo = true; const t0 = performance.now(), T = Math.min(520, 120 + d * 1.6);
      const passo = now => { if (!o.caindo || !o.el.isConnected) return; const k = Math.min(1, (now - t0) / T); o.x = x0 + (ax - x0) * k; o.y = y0 + (ay - y0) * k * k; poe(o); if (k < 1) { requestAnimationFrame(passo); return; } o.caindo = false; fim(); };
      requestAnimationFrame(passo);
    }
    // casa decorada: [móvel, cômodo, x no cômodo, y, posição]
    // BASE = o que antes era pintado no fundo; casa salva antes de 21/12/2026 ganha estas peças uma vez (D.casaV)
    const BASE = [['jgrande', 0, 472, 390], ['crosa', 0, 472, 443], ['lcobre', 0, 472], ['qcolina', 0, 262, 306], ['qtulipa', 0, 280, 366], ['qcoracao', 0, 682, 318],
      ['balcaopia', 1, 562], ['armario3', 1, 340, 300], ['armario2', 1, 728, 300], ['jquadrada', 1, 562, 342], ['lpreta', 1, 472],
      ['jgrande', 2, 472, 390], ['claranja', 2, 472, 443], ['lcobre', 2, 472],
      ['jgrande', 3, 472, 390], ['cestrela', 3, 472, 443], ['lestrela', 3, 472], ['varal', 3, 262, 236], ['qamigos', 3, 264, 368], ['qcasinha', 3, 684, 340], ['qpapel', 3, 176, 356],
      ['jgrande', 4, 472, 390], ['claranja', 4, 472, 443], ['lcobre', 4, 472], ['pbrinquedo', 4, 264, 292], ['qfoguete', 4, 262, 400], ['qbolas', 4, 682, 340],
      ['banheira', 5, 346], ['pia', 5, 552, 452], ['espelho', 5, 552, 344], ['toalha', 5, 642, 440], ['jquadrada', 5, 720, 306], ['vaso', 5, 740], ['papelh', 5, 806, 430], ['lcobre', 5, 472]];
    const montaBase = () => { for (const [look, c, x, y] of BASE) if (CAT[look]) { const o = cria({ tipo: 'movel', look, x: c * 944 + x, y: y || 490, giro: 0 }); ajeita(o); poe(o); } };
    function casaPronta() { montaBase(); for (const [look, c, x, y, giro] of [
      ['guarda', 0, 130, 0, 0], ['casal', 0, 472, 0, 0], ['criado', 0, 290, 0, 0], ['criado', 0, 660, 0, 0], ['comoda', 0, 820, 0, 0], ['qflores', 0, 820, 300, 0],
      ['geladeira', 1, 100, 0, 0], ['balcao', 1, 240, 0, 0], ['fogao', 1, 380, 0, 0], ['mesaret', 1, 480, 624, 0], ['cadeira', 1, 312, 618, 1], ['cadeira', 1, 648, 618, 2], ['relogio', 1, 860, 300, 0],
      ['tapetefranja', 2, 472, 636, 0], ['sofa', 2, 472, 0, 0], ['estante', 2, 800, 0, 0], ['planta', 2, 276, 0, 0], ['mesinha', 2, 472, 606, 0], ['tv', 2, 134, 0, 0], ['poltrona', 2, 672, 0, 0], ['qarca', 2, 276, 312, 0], ['qbarco', 2, 655, 330, 0], ['qfamilia', 2, 130, 270, 0],
      ['tapetestar', 3, 520, 636, 0], ['cama', 3, 330, 0, 0], ['escrivaninha', 3, 560, 0, 0], ['bau', 3, 836, 0, 0], ['luminaria', 3, 720, 0, 0], ['prateleira', 3, 836, 300, 0],
      ['comoda', 4, 100, 0, 0], ['beliche', 4, 370, 0, 0], ['berco', 4, 660, 0, 0], ['pufe', 4, 640, 620, 0], ['tapete', 4, 470, 632, 0], ['cacto', 4, 860, 0, 0],
      ['chuveiro', 5, 112, 0, 0], ['tbanho', 5, 346, 600, 0], ['qflores', 5, 346, 300, 0], ['girassol', 5, 876, 0, 0]]) { if (!CAT[look]) continue; const o = cria({ tipo: 'movel', look, x: c * 944 + x, y: y || 490, giro }); ajeita(o); poe(o); } }
    // ---- montar o que estava salvo ----
    const pessoa = p => p.papel === 'bicho' ? { tipo: 'bicho', look: p.look, pid: p.id, nome: p.nome } : { tipo: 'gente', cfg: cfgDe(p), pid: p.id, nome: p.nome };
    const salvo = D.lugares[k];
    if (k === 'casa' && salvo && !(D.casaV >= 4)) { montaBase(); for (const d of salvo) if (d.look === 'fogao' && d.x > 1200 && d.x < 1560) d.x = 944 + 652; } 
    if (k === 'casa' && salvo && D.casaV !== 5) for (const d of salvo) if (d.tipo === 'movel' && d.giro && /^(guarda|tv|estante|comoda|bau|geladeira|fogao|escrivaninha)$/.test(d.look)) { const q = d.x % 944; if (q < 230 || q > 714) { d.giro = 0; d.y = 490; } } // antes encostava nas paredes laterais: agora encosta na do fundo
    if (k === 'casa' && salvo && D.casaV !== 5 && !salvo.some(d => d.look === 'chuveiro')) salvo.push({ tipo: 'movel', look: 'chuveiro', x: 5 * 944 + 112, y: 490, giro: 0, v: 3 });
    const velhaCasa = k === 'casa' && salvo && D.casaV !== 5; if (k === 'casa') D.casaV = 5;
    if (salvo) { const velho = {}; // primeiro os móveis (acham lugar), depois as pessoas
      for (const d of salvo) if (d.tipo === 'movel' && CAT[d.look]) { const o = cria({ ...d, h: undefined, giro: d.v ? d.giro : 0 }); ajeita(o); poe(o); if (o.mid) velho[o.mid] = o; }
      if (velhaCasa) for (const o of objs.filter(q => q.cat && q.cat.parede && !q.cat.fundo)) { // quadro que ficou por cima de outro (ou atrás de móvel alto) vai para o lado livre mais perto
        const outros = objs.filter(q => q !== o && q.cat && !q.cat.teto && !q.cat.chao), bate = x => outros.reduce((t, q) => t + Math.max(0, Math.min(x + larg(o) / 2, q.x + larg(q) / 2) - Math.max(x - larg(o) / 2, q.x - larg(q) / 2)) * Math.max(0, Math.min(o.y, q.y) - Math.max(o.y - o.h, q.y - q.h)), 0) / (larg(o) * o.h);
        const c = Math.floor(o.x / 944) * 944, m = larg(o) / 2 + 24; let mx = o.x, mb = bate(o.x); if (mb > .08) for (let p = 0; p < 900 && mb > .02; p += 12) for (const e of [-1, 1]) { const x = o.x + e * p; if (x < c + m || x > c + 944 - m) continue; const b = bate(x); if (b < mb - .02) { mb = b; mx = x; } } o.x = mx; poe(o); }
      for (const d of salvo) { if (d.tipo === 'movel') continue; let o; const e = d.em && velho[d.em], b = { ...d, em: null, sobre: 0 }; if (!d.v && d.sobre) b.y = 600;
        if (d.pid) { const p = D.familia.find(q => q.id === d.pid); if (!p) continue; o = cria({ ...b, ...pessoa(p) }); } else if (d.tipo === 'gente' && !d.cfg) continue; else o = cria(b);
        if (e && vagas(e)[d.vg || 0]) { o.em = e; o.vg = d.vg || 0; acomoda(o); } } }
    else {
      if (k === 'casa') casaPronta();
      if (k !== 'casa') ['amigo', 'amiga', 'amigo', 'amiga'].forEach((pp, i) => cria({ tipo: 'gente', cfg: BONECO.aleatorio(pp), nome: pp === 'amigo' ? 'Amigo' : 'Amiga', x: [520, 640, 900, 1020][i], y: L.chao[0] + 50 + (i % 2) * 40 }));
      const meio = L.comodo ? L.comodo * L.inicio : L.w / 2;
      D.familia.forEach((p, i) => cria({ ...pessoa(p), x: meio - 260 + (i % 6) * 110 + (i >= 6 ? 50 : 0), y: L.chao[0] + 50 + (i % 2) * 40 }));
      guarda();
    }
    for (const p of D.familia) if (!objs.find(o => o.pid === p.id)) cria({ ...pessoa(p), x: (L.comodo ? L.comodo * L.inicio : L.w / 2) + Math.random() * 300 - 150, y: L.chao[0] + 60 });
    if (L.abas.includes('bola')) criaBola();
    muda(); for (const o of objs) if ((o.tipo === 'gente' || o.tipo === 'bicho') && !o.em) [o.x, o.y] = pertoLivre(o, o.x, o.y);
    ajusta(); addEventListener('resize', ajusta);
    cena.scrollLeft = (L.comodo ? L.comodo * L.inicio : L.w / 2) * s - innerWidth / 2;
    raf = requestAnimationFrame(loop);
    // nome do cômodo ao rolar
    let comEl = null, comT = 0;
    if (L.comodos) { comEl = el('div', 'mh-comodo', tela); const mostra = () => { const i = Math.max(0, Math.min(L.comodos.length - 1, Math.floor((cena.scrollLeft + innerWidth / 2) / s / L.comodo))); if (comEl.textContent !== L.comodos[i]) { comEl.textContent = L.comodos[i]; } comEl.style.opacity = 1; clearTimeout(comT); comT = setTimeout(() => comEl.style.opacity = 0, 1500); };
      cena.addEventListener('scroll', mostra); mostra(); }
    fimLugar = () => { cancelAnimationFrame(raf); removeEventListener('resize', ajusta); };

    if (/[?&]debug/.test(location.search)) window.__mh = { objs, L, acomoda, poe, vagas, ajusta, vaiPara, toque, livre, pegada, abreAgua, larg, naLinha, lgL, quartos, tiraMovel, escolhe, cria, cai, arruma, modoMoveis: v => modoMoveis(v), get s() { return s; }, cena };
    // ---- bola (quadra) ----
    function criaBola() {
      const b = cria({ tipo: 'bola', look: 'bola', h: 46, x: L.w / 2, y: L.chao[0] + 40 }); b.ar = 1; b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0;
      b.el.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#3b2616" stroke-width="6"/><path d="M50 30 L66 42 L60 61 L40 61 L34 42 Z" fill="#3b2616"/><path d="M50 30 L50 6 M66 42 L90 36 M60 61 L74 84 M40 61 L26 84 M34 42 L10 36" stroke="#3b2616" stroke-width="5"/></svg>';
      let tb = performance.now(), rot = 0, gol = 0;
      const anda = now => {
        if (!b.el.isConnected) return; const dt = Math.min(40, now - tb) / 16; tb = now;
        if (!b.pega && (Math.abs(b.vx) > .05 || Math.abs(b.vy) > .05 || b.z > 0)) {
          b.x += b.vx * dt; b.y += b.vy * .35 * dt; b.vx *= Math.pow(.975, dt); b.vy *= Math.pow(.9, dt);
          b.vz -= .9 * dt; b.z = Math.max(0, b.z + b.vz * dt); if (b.z === 0 && b.vz < -2) b.vz = -b.vz * .45; else if (b.z === 0) b.vz = 0;
          if (b.mira != null) { b.y += (b.mira - b.y) * Math.min(1, .06 * dt); if (Math.abs(b.vx) < 2) b.mira = null; }
          const [c0, c1] = L.chao; if (b.y < c0 - 12) { b.y = c0 - 12; b.vy = -b.vy * .6; } if (b.y > c1) { b.y = c1; b.vy = -b.vy * .6; }
          for (const G of L.gols || []) { const passou = G.lado < 0 ? b.x < G.linha : b.x > G.linha;
            if (!passou) continue;
            if (!gol && b.y >= G.y0 && b.y <= G.y1 && b.z < 60) { gol = 1; b.mira = null; som('win'); fala(sorte(['Goooool!', 'Que golaço!', 'Gol!', 'É gol!']));
              const r = b.el.getBoundingClientRect(); brilho(r.left, r.top, raiz, 12);
              setTimeout(() => { b.x = L.w / 2; b.y = (L.chao[0] + L.chao[1]) / 2; b.vx = b.vy = b.vz = 0; b.z = 0; gol = 0; poe(b); b.el.style.translate = ''; }, 1900); }
            if (gol) { // dentro da rede: a rede segura a bola
              if (G.lado < 0 ? b.x < G.rede + 18 : b.x > G.rede - 18) { b.x = G.rede + (G.lado < 0 ? 18 : -18); b.vx = -b.vx * .15; } }
            else if (b.y < G.y0 - 4 || b.y > G.y1 + 4) { // fora da boca do gol: só passa a linha e bate no alambrado/lateral
              if (G.lado < 0 ? b.x < 34 : b.x > L.w - 34) { b.x = G.lado < 0 ? 34 : L.w - 34; b.vx = -b.vx * .5; } }
            else { b.x = G.linha + (G.lado < 0 ? 4 : -4); b.vx = -b.vx * .5; } } // bateu na trave
          if (b.x < 30 || b.x > L.w - 30) { b.x = Math.max(30, Math.min(L.w - 30, b.x)); b.vx = -b.vx * .5; }
          rot += b.vx * dt * 4; poe(b); b.el.style.translate = `0 ${-b.z * s}px`; b.el.firstChild.style.transform = `rotate(${rot}deg)`;
        }
        // quem anda ou é arrastado por cima da bola chuta
        for (const o of objs) if ((o.tipo === 'gente' || o.tipo === 'bicho') && !b.pega && (o.pega || o.alvo) && Math.abs(o.x - b.x) < 40 && Math.abs(o.y - b.y) < 30 && !gol) { const lado = b.x - o.x >= 0 ? 1 : -1; b.vx = lado * 19; b.vz = 9; som('pop');
          const G = (L.gols || []).find(g => g.lado === lado); if (G) b.mira = (G.y0 + G.y1) / 2 + (Math.random() - .5) * 70; }
        requestAnimationFrame(anda);
      };
      b.el.addEventListener('pointerup', () => { if (Math.hypot(b.vx, b.vy) > 1) b.vz = Math.min(8, Math.hypot(b.vx, b.vy) * .3); });
      requestAnimationFrame(anda);
    }

    // ---- topo, abas laterais e painel ----
    const topo = el('div', 'mh-topo', tela);
    const volta = el('button', 'mh-bt', topo); volta.textContent = '⬅ Meu Mundo'; volta.onclick = () => { som('pop'); mostraMeuMundo(false); };
    el('div', 'mh-tit', tela).textContent = L.nome;
    const dica = el('div', 'mh-dica', tela); dica.textContent = L.comodos ? '👆 Toque no chão para andar • toque no sofá para sentar e na cama para dormir' : '👆 Toque no chão para andar'; setTimeout(() => dica.style.opacity = 0, 4500);
    const ladoBar = el('div', 'mh-lado', tela), painel = el('div', 'mh-painel', tela);
    const NOMEABA = { familia: ['👨‍👩‍👧', 'Família'], moveis: ['🛋️', 'Móveis'], comodo: ['🎨', 'Cômodo'], amigos: ['🧒', 'Amigos'], bola: ['⚽', 'Bola'] };
    let abaOn = null, abaQ = 0;
    // MODO MÓVEIS (como o modo de decorar do Avatar World): só nele os móveis se mexem, giram ou vão para o lixo
    const editBar = el('div', 'mh-editbar', tela); editBar.innerHTML = '<span>🛋️ Arraste para mudar de lugar • toque para trocar • ✖ tira</span>'; const okB = el('button', '', editBar); okB.textContent = '✔ Pronto';
    const modoMoveis = on => { if (on && !edita) for (const o of objs) if ((o.tipo === 'gente' || o.tipo === 'bicho') && !o.tw) para(o); edita = on; tela.classList.toggle('mh-edita', on); if (!on) marca(null); const bt = ladoBar.querySelector('[data-a=moveis]'); if (bt) bt.classList.toggle('on', on); if (!on) guarda(); };
    okB.onclick = e => { e.stopPropagation(); som('pop'); modoMoveis(false); fechaPainel(); fala('Pronto! Os móveis ficaram no lugar.'); };
    let desfaz = null;
    const centro = () => (cena.scrollLeft + innerWidth / 2) / s;
    const fechaPainel = () => { abaOn = null; painel.classList.remove('aberto'); [...ladoBar.children].forEach(c => c.classList.toggle('on', c.dataset.a === 'moveis' && edita)); };
    function abreAba(a) {
      if (a === 'bola') { const b = objs.find(o => o.tipo === 'bola'); if (b) { b.x = centro(); b.y = L.chao[0] + 40; b.vx = b.vy = 0; poe(b); } fechaPainel(); return; }
      if (a !== 'moveis' && edita) modoMoveis(false);
      if (a === 'moveis' && !edita) { modoMoveis(true); fala('Arraste os móveis para arrumar a casa. Toque para trocar e no xis para tirar!'); }
      if (abaOn === a) { fechaPainel(); return; }
      abaOn = a; painel.innerHTML = ''; painel.classList.add('aberto'); [...ladoBar.children].forEach(c => c.classList.toggle('on', c.dataset.a === a));
      el('h3', '', painel).textContent = NOMEABA[a][1];
      if (a === 'familia') { const cr = el('button', 'grande', painel); cr.textContent = D.familia.length ? '✏️ Criar ou mudar' : '✏️ Criar personagem'; cr.onclick = () => { som('pop'); abreCriador(); }; }
      const lista = el('div', 'lista', painel);
      const item = (rot, fn) => { const it = el('button', 'mh-it', lista); el('small', '', it).textContent = rot; it.onclick = () => { som('pop'); fn(); }; return it; };
      if (a === 'familia') {
        for (const p of D.familia) { const it = item(p.nome, () => { let o = objs.find(q => q.pid === p.id); if (o) { o.x = centro(); o.y = L.chao[0] - 140; o.em = null; o.alvo = null; o.tw = null; if (o.b) o.b.modo('parado'); poe(o); cai(o); } else { o = cria({ ...pessoa(p), x: centro(), y: L.chao[0] - 140 }); cai(o); } escolhe(o); fala2(o); });
          if (p.papel === 'bicho') it.style.backgroundImage = `url(${IMGM}obj_mh_${p.look}.webp?v=2)`; else { const m = el('div', 'mini', it); boneco(m, cfgDe(p), 62 * BONECO.altura(p.cfg) / 250, false); m.style.height = 'auto'; }
          const lp = el('span', 'mh-lapis', it); lp.textContent = '✏️'; lp.onclick = e => { e.stopPropagation(); som('pop'); const o = objs.find(q => q.pid === p.id); if (o) { para(o); escolhe(o); } abreCriador(p); }; }
        if (!D.familia.length) fala('Toque em criar personagem para fazer a sua família!');
      }
      if (a === 'moveis') { lista.classList.add('mov');
        const cp = el('button', 'mh-it larga', lista), rot = () => { cp.textContent = desfaz ? '↩ Desfazer' : '✨ Casa decorada'; }; rot();
        cp.onclick = () => { som('win'); marca(null); for (const o of objs) { o.caindo = false; o.leva = null; o.vaiSentar = null; } const era = objs.filter(o => o.tipo === 'movel'), volta = desfaz; const novo = era.map(o => ({ tipo: 'movel', look: o.look, x: o.x, y: o.y, giro: o.giro })); for (const q of objs) if (q.em) { q.em = null; if (q.b) q.b.modo('parado'); }
          for (const o of era) { o.el.remove(); objs.splice(objs.indexOf(o), 1); } muda(); if (volta) { for (const d of volta) { const o = cria(d); ajeita(o); poe(o); } desfaz = null; } else { casaPronta(); desfaz = novo; }
          muda(); for (const q of objs) if (q.tipo === 'gente' || q.tipo === 'bicho') { [q.x, q.y] = pertoLivre(q, q.x, Math.max(L.chao[0], Math.min(L.chao[1], q.y))); poe(q); } guarda(); rot(); };
        let gr = ''; for (const M of MOVEIS) { if (M.g !== gr) { gr = M.g; el('div', 'mh-gr', lista).textContent = gr; }
          const it = item(M.nome, () => { const h = M.pos[0].v.h, n = cria({ tipo: 'movel', look: M.k, x: centro() + Math.random() * 40 - 20, y: M.parede ? 300 : 470, giro: 0 }); cai(n); }); it.style.backgroundImage = `url(${IMGM}obj_mh_${M.pos[0].v.img}.webp?v=2)`; } }
      if (a === 'comodo') { const qual = () => Math.max(0, Math.min(quartos.length - 1, Math.floor(centro() / 944))), i0 = qual(); painel.querySelector('h3').textContent = L.comodos[i0]; let q = abaQ;
        const tabs = el('div', 'mh-tabs'); painel.insertBefore(tabs, lista); lista.classList.add('mh-cores');
        const enche = () => { lista.innerHTML = ''; [...tabs.children].forEach((b, j) => b.classList.toggle('on', j === q)); for (const [ch, nome] of [COMODO.PAREDES, COMODO.CHAOS, COMODO.TETOS][q]) { const it = item(nome, () => { quartos[i0][q] = ch; pintaQuarto(i0); [...lista.children].forEach(c => c.classList.toggle('on', c === it)); guarda(); }); const cv = document.createElement('canvas'); COMODO.mini(cv, q, ch); it.prepend(cv); it.classList.toggle('on', quartos[i0][q] === ch); } lista.scrollTop = 0; };
        ['Parede', 'Chão', 'Teto'].forEach((n, j) => { const b = el('button', '', tabs); b.textContent = n; b.onclick = () => { som('pop'); q = abaQ = j; enche(); }; }); enche(); }
      if (a === 'amigos') for (const pp of ['amigo', 'amiga', 'amigo', 'amiga', 'amigo', 'amiga']) { const cfg = BONECO.aleatorio(pp); const it = item(pp === 'amigo' ? 'Amigo' : 'Amiga', () => { const n = cria({ tipo: 'gente', cfg, nome: pp === 'amigo' ? 'Amigo' : 'Amiga', x: centro(), y: L.chao[0] - 140 }); cai(n); escolhe(n); abreAba('amigos'); abreAba('amigos'); });
        const m = el('div', 'mini', it); boneco(m, cfg, 62 * BONECO.altura(cfg) / 250, false); }
    }
    for (const a of L.abas) { const b = el('button', 'mh-ladobt', ladoBar); b.dataset.a = a; b.innerHTML = `${NOMEABA[a][0]}<small>${NOMEABA[a][1]}</small>`; b.onclick = () => { som('pop'); abreAba(a); }; }
    { const b = el('button', 'mh-ladobt', ladoBar); b.dataset.a = 'mudar'; b.innerHTML = '👕<small>Mudar</small>'; b.hidden = true; b.onclick = () => { som('pop'); mudaSel(); }; } // troca a roupa de quem está escolhido (seta amarela)
    cena.addEventListener('pointerdown', () => { if (abaOn) fechaPainel(); });
    const primeiro = objs.find(o => o.tipo === 'gente' && D.familia.find(p => p.id === o.pid && p.papel === 'eu')) || objs.find(o => o.tipo === 'gente'); if (primeiro) escolhe(primeiro);
  }

  // abrir direto pelo link: ?minha=1 (mapa), ?minha=casa|escola|quadra, ?minha=criar
  const q = new URLSearchParams(location.search).get('minha');
  if (q) addEventListener('load', () => setTimeout(async () => { $m('#start') && ($m('#start').hidden = true); mapaHist.hidden = true; raiz.hidden = false; await carrega();
    if (LUGARES[q]) abreLugar(q); else if (q === 'criar') escolheQuem( () => mostraMeuMundo(false)); else mostraMeuMundo(true); }, 300));
})();
