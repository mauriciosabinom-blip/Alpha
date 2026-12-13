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
  const fala = t => { if (emLugar) return; try { VOICE.say(t); } catch { } };
  const sorte = a => a[Math.floor(Math.random() * a.length)];

  // ---------- catálogo ----------
  const PAPEIS = [['eu', 'Eu', '⭐'], ['papai', 'Papai', '👨'], ['mamae', 'Mamãe', '👩'], ['irmao', 'Irmão', '👦'], ['irma', 'Irmã', '👧'], ['bebe', 'Bebê', '👶'],
    ['vovo', 'Vovó', '👵'], ['vovô', 'Vovô', '👴'], ['amigo', 'Amigo', '🧒'], ['amiga', 'Amiga', '👧'], ['bicho', 'Bichinho', '🐶']];
  const NOMEPAPEL = Object.fromEntries(PAPEIS.map(p => [p[0], p[1]]));
  const BICHOS = ['cachorro1', 'cachorro2', 'gato1', 'gato2', 'coelho', 'papagaio'];
  const ALTBICHO = { cachorro1: 112, cachorro2: 86, gato1: 86, gato2: 86, coelho: 74, papagaio: 104 };
  const SOMBICHO = { cachorro1: 'Au au!', cachorro2: 'Au au!', gato1: 'Miau!', gato2: 'Miau!', coelho: 'Nhac nhac!', papagaio: 'Currupaco!' };
  const P = (k, h, nome) => ({ k, h, nome });
  const MOVEIS = [P('sofa', 140, 'Sofá'), P('poltrona', 128, 'Poltrona'), P('tv', 165, 'TV'), P('mesa', 104, 'Mesa'), P('cadeira', 126, 'Cadeira'), P('cama', 172, 'Cama'),
    P('berco', 130, 'Berço'), P('geladeira', 228, 'Geladeira'), P('fogao', 136, 'Fogão'), P('bau', 100, 'Baú'), P('tapete', 50, 'Tapete'), P('planta', 160, 'Planta')];
  const ASSENTO = { sofa: .5, poltrona: .52, cadeira: .52, cama: .45, tapete: .6, bau: .2 };
  const LADO = {}; // móveis que têm desenho de lado (img/obj_mh_<k>_lado.webp) — preenchido ao carregar
  const BGH = 640;
  const LUGARES = {
    casa: { nome: 'Minha Casa', bg: 'mh_bg_casa2.webp', w: 5663, chao: [520, 630], comodo: 944, inicio: 2.5, abas: ['familia', 'moveis'],
      comodos: ['Quarto do papai e da mamãe', 'Cozinha', 'Sala', 'Meu quarto', 'Quarto dos irmãos', 'Banheiro'] },
    escola: { nome: 'Minha Escola', bg: 'mh_bg_escola.webp', w: 1493, chao: [430, 628], vista: 1000, abas: ['familia', 'amigos'] },
    quadra: { nome: 'A Quadra', bg: 'mh_bg_quadra.webp', w: 1493, chao: [462, 632], vista: 1000,
      // traves desenhadas no fundo: boca do gol (x da linha do gol, x do fundo da rede, faixa de profundidade y)
      gols: [{ lado: -1, linha: 240, rede: 120, y0: 446, y1: 500 }, { lado: 1, linha: 1253, rede: 1373, y0: 446, y1: 500 }], abas: ['familia', 'amigos', 'bola'] },
    praca: { nome: 'A Praça', bg: 'mh_bg_praca.webp', w: 1493, chao: [492, 628], vista: 1000, abas: ['familia', 'amigos', 'bola'] },
    igreja: { nome: 'A Igreja', bg: 'mh_bg_igreja.webp', w: 1493, chao: [535, 630], vista: 1000, abas: ['familia', 'amigos'] },
    sorveteria: { nome: 'A Sorveteria', bg: 'mh_bg_sorveteria.webp', w: 1493, chao: [520, 630], vista: 1000, abas: ['familia', 'amigos'] },
  };
  const SIZE = {};
  const carregaImg = n => new Promise(res => { const im = new Image(); im.onload = () => { SIZE[n] = [im.naturalWidth, im.naturalHeight]; res(true); }; im.onerror = () => res(false); im.src = IMGM + 'obj_mh_' + n + '.webp'; });
  let prontos = null;
  const carrega = () => prontos || (prontos = Promise.all([BONECO.pronto, ...BICHOS.map(carregaImg), ...MOVEIS.map(m => carregaImg(m.k))]));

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
.mh-cena { position: absolute; inset: 0; overflow-x: auto; overflow-y: hidden; touch-action: pan-x; scrollbar-width: none; }
.mh-cena::-webkit-scrollbar { display: none; }
.mh-mundo { position: absolute; left: 0; background-size: 100% 100%; }
.mh-obj { position: absolute; background-size: 100% 100%; background-repeat: no-repeat; touch-action: none; cursor: grab; transform-origin: 50% 100%; }
.mh-obj[data-t=movel] { touch-action: pan-x; cursor: pointer; } .mh-edita .mh-obj[data-t=movel] { touch-action: none; cursor: grab; }
.mh-obj.pega { filter: drop-shadow(0 10px 8px #0005); cursor: grabbing; }
.mh-obj.gira { animation: mhgira .35s; }
.mh-obj.toc { animation: mhtoc .32s; transform-origin: 50% 100%; }
@keyframes mhtoc { 30% { scale: 1.04 .95; } 65% { scale: .98 1.03; } }
.mh-edita .mh-obj[data-t=movel] { outline: 3px dashed #fff9; outline-offset: -4px; border-radius: 14px; }
.mh-editbar { position: absolute; left: 50%; bottom: 12px; translate: -50% 0; z-index: 40; display: none; gap: 10px; align-items: center; background: #fff; border-radius: 999px; padding: 6px 8px 6px 16px; font: 700 clamp(12px, 2.2vw, 16px) system-ui; color: #a0521c; box-shadow: 0 4px 14px #0003; white-space: nowrap; }
.mh-edita .mh-editbar { display: flex; }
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
.mh-painel .lista { flex: 1; overflow-y: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 6px 8px 10px; align-content: start; scrollbar-width: thin; }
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
#mh-cr .cr-redondo.on { background: radial-gradient(circle at 40% 35%, #fffbe0, #ffd35c); }
/* guarda-roupa */
#mh-cr .cr-guarda { position: absolute; left: 45.5%; right: 10px; top: 58px; bottom: 10px; border-radius: 26px 26px 16px 16px; padding: 30px 10px 10px; display: flex; gap: 8px; text-shadow: none; }
#mh-cr .cr-guarda::before { content: '❦ ✦ ❦'; position: absolute; left: 50%; top: 2px; transform: translateX(-50%); color: #ffe7a8; font-size: 18px; letter-spacing: .3em; text-shadow: 0 2px 0 #7a4a22; }
#mh-cr .cr-cats { flex: none; width: 64px; display: flex; flex-direction: column; gap: 6px; overflow-y: auto; scrollbar-width: none; padding: 2px; background: #a8683366; border-radius: 14px; }
#mh-cr .cr-cat { flex: none; width: 58px; height: 58px; border-radius: 14px; border: 3px solid #e8c89a; background: #fff3dc; padding: 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #4a2a12; font-weight: 900; font-size: 9.5px; line-height: 1; }
#mh-cr .cr-cat canvas { width: 36px; height: 36px; object-fit: contain; }
#mh-cr .cr-cat .em { font-size: 24px; line-height: 36px; }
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
    const criar = el('button', 'mh-bt ama mh-criar', tela); criar.textContent = '✏️ Criar personagem'; criar.onclick = async () => { som('pop'); await carrega(); criador(null, () => mostraMeuMundo(false)); };
  }

  // ---------- 2. CRIADOR DE PERSONAGEM — tela própria (v4: espelho + guarda-roupa, só o personagem) ----------
  const CATS = [['corpo', 'Corpo'], ['pele', 'Pele'], ['rosto', 'Rosto'],
    ['cabelo', 'Cabelo'], ['barba', 'Barba'], ['blusa', 'Blusa'], ['baixo', 'Calça/Saia'], ['sapato', 'Sapatos']];
  const ICONE_EM = { corpo: '🧍', pele: '🎨' };
  function criador(editar, fim, papelIni) {
    document.getElementById('mh-cr')?.remove();
    const O = BONECO.OPC;
    const ov = el('div', '', document.body); ov.id = 'mh-cr';
    let atual = editar ? JSON.parse(JSON.stringify(editar)) : { id: null, papel: papelIni || 'eu', nome: '', cfg: BONECO.aleatorio(papelIni || 'eu') };
    if (atual.papel !== 'bicho') atual.cfg = BONECO.normaliza(atual.cfg || BONECO.aleatorio(atual.papel));
    let cat = 'corpo', ctrlPrev = null, andando = false, virado = 1;
    const sai = () => { som('pop'); ov.remove(); fim && fim(); };
    const volta = el('button', 'madeira cr-volta', ov); volta.textContent = '⬅'; volta.onclick = sai;
    el('div', 'madeira cr-placa', ov).textContent = 'CRIAR PERSONAGEM';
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
    sort.onclick = () => { som('pop'); if (atual.papel === 'bicho') atual.look = sorte(BICHOS); else atual.cfg = BONECO.aleatorio(atual.papel); desenha(); gaveta(); };
    // ---- guarda-roupa ----
    const gu = el('div', 'madeira cr-guarda', ov), cats = el('div', 'cr-cats', gu), gav = el('div', 'cr-gaveta', gu);
    const pronto = el('button', 'cr-pronto', ov); pronto.textContent = '✔ Pronto!';
    pronto.onclick = () => {
      atual.nome = (nome.value.trim() || NOMEPAPEL[atual.papel] || 'Amigo').slice(0, 16);
      if (atual.id) { const i = D.familia.findIndex(p => p.id === atual.id); if (i >= 0) D.familia[i] = atual; else D.familia.push(atual); }
      else { atual.id = 'p' + (uid++); D.familia.push(atual); }
      salva(); som('win'); const r = bon.getBoundingClientRect(); brilho(r.left + r.width / 2, r.top + 40, ov, 10);
      fala(atual.nome + (editar ? ' ficou lindo!' : ' entrou na família!'));
      setTimeout(sai, 900);
    };
    function desenha() {
      bon.innerHTML = ''; ctrlPrev = null;
      const hMax = Math.max(120, bon.clientHeight);
      if (atual.papel === 'bicho') { atual.look = atual.look || BICHOS[0]; const im = el('img', '', bon); im.src = IMGM + 'obj_mh_' + atual.look + '.webp'; im.style.height = Math.min(hMax, hMax * ALTBICHO[atual.look] / 150) + 'px'; return; }
      const h = Math.min(hMax, hMax * (BONECO.altura(atual.cfg) + 30) / 270); const b = boneco(bon, atual.cfg, h); ctrlPrev = b.ctrl;
      if (andando) ctrlPrev.modo('anda'); ctrlPrev.dir(virado);
    }
    // ---- quem é (papéis) + família salva para editar ----
    function papeis() {
      pap.innerHTML = '';
      for (const [k, n, ic] of PAPEIS) { const b = el('button', 'cr-papel' + (!atual.id && atual.papel === k ? ' on' : ''), pap);
        if (k === 'bicho') el('span', 'em', b).textContent = ic; else { const cv = BONECO.peca('rosto', null, BONECO.padrao(k)); if (cv) b.appendChild(cv); else el('span', 'em', b).textContent = ic; }
        el('span', '', b).textContent = n;
        b.onclick = () => { som('pop'); atual = { id: null, papel: k, nome: '', cfg: k === 'bicho' ? null : BONECO.aleatorio(k) }; if (k === 'bicho') atual.look = BICHOS[0]; editar = null; nome.value = ''; tudo(); fala(n + '!'); }; }
      if (D.familia.length) el('div', 'cr-sep', pap);
      for (const p of D.familia) { const b = el('button', 'cr-papel salvo' + (atual.id === p.id ? ' on' : ''), pap);
        if (p.papel === 'bicho') { const im = el('img', '', b); im.src = IMGM + 'obj_mh_' + p.look + '.webp'; im.style.cssText = 'width:40px;height:40px;object-fit:contain'; }
        else { const cv = BONECO.peca('rosto', null, cfgDe(p)); if (cv) b.appendChild(cv); }
        el('span', '', b).textContent = (p.nome || '').slice(0, 7);
        b.onclick = () => { som('pop'); atual = JSON.parse(JSON.stringify(p)); if (atual.cfg) atual.cfg = BONECO.normaliza(atual.cfg); editar = p; nome.value = atual.nome; tudo(); }; }
    }
    // ---- categorias (ícones desenhados com as próprias peças) ----
    function categorias() {
      cats.innerHTML = ''; cats.style.display = atual.papel === 'bicho' ? 'none' : '';
      if (atual.papel === 'bicho') return;
      for (const [k, n] of CATS) { const b = el('button', 'cr-cat' + (cat === k ? ' on' : ''), cats);
        const cv = !ICONE_EM[k] && BONECO.icone(k, atual.cfg); if (cv) b.appendChild(cv); else el('span', 'em', b).textContent = ICONE_EM[k] || '•';
        el('span', '', b).textContent = n; b.onclick = () => { som('pop'); cat = k; categorias(); gaveta(); }; }
    }
    function gaveta() {
      gav.innerHTML = '';
      if (atual.papel === 'bicho') { el('div', 'cr-titulo', gav).textContent = 'Escolha o bichinho'; const g = el('div', 'cr-grade', gav);
        for (const b of BICHOS) { const o = el('button', 'cr-op' + (atual.look === b ? ' on' : ''), g); const im = el('img', '', o); im.src = IMGM + 'obj_mh_' + b + '.webp'; o.onclick = () => { som('pop'); atual.look = b; fala(SOMBICHO[b]); desenha(); gaveta(); }; }
        return; }
      const c = atual.cfg, titulo = CATS.find(x => x[0] === cat)[1];
      el('div', 'cr-titulo', gav).textContent = titulo;
      const muda = (campo, v) => { c[campo] = v; som('pop'); desenha(); gaveta(); if (['olhos', 'boca', 'nariz', 'sobr', 'rosto', 'cabelo', 'barba', 'blusa', 'baixo', 'sapato', 'pele', 'corCabelo'].includes(campo)) categorias(); };
      const cores = (campo, lista) => { const g = el('div', 'cr-cores', gav); lista.forEach((cor, i) => { const o = el('button', 'cr-cor' + (c[campo] === i ? ' on' : ''), g); o.style.background = cor; o.onclick = () => muda(campo, i); }); };
      const CORCAMPO = { sobr: ['corCabelo', O.CABELO], cabelo: ['corCabelo', O.CABELO], barba: ['corCabelo', O.CABELO], blusa: ['corBlusa', O.ROUPA], baixo: ['corBaixo', O.ROUPA], sapato: ['corSapato', O.ROUPA] }[cat];
      if (CORCAMPO) cores(...CORCAMPO);
      const grade = el('div', 'cr-grade', gav);
      const sub = t => { el('div', 'cr-sub', grade).textContent = t; };
      const pecas = (tipo, lista) => { for (const [v, n] of lista) { const o = el('button', 'cr-op' + (c[tipo] === v ? ' on' : ''), grade);
        const cv = BONECO.peca(tipo, v, c); if (cv) o.appendChild(cv); else o.append(v === 'descalco' ? '🦶' : '🚫');
        el('small', '', o).textContent = n; o.onclick = () => muda(tipo, v); } };
      const corpos = (campo, lista) => { for (const [v, n] of lista) { const o = el('button', 'cr-op cr-corpo' + (c[campo] === v ? ' on' : ''), grade);
        const cc = Object.assign({}, c, { [campo]: v }); const m = el('div', 'mini', o); requestAnimationFrame(() => { const h = Math.max(50, m.clientHeight) * (BONECO.altura(cc) + 30) / 270; boneco(m, cc, h, false); });
        el('small', '', o).textContent = n; o.onclick = () => muda(campo, v); } };
      if (cat === 'corpo') { sub('Idade'); corpos('idade', O.idade); if (c.idade !== 'bebe') { sub('Altura'); corpos('altura', O.altura); } sub('Corpo'); corpos('corpo', O.corpo); }
      if (cat === 'pele') { O.PELE.forEach((cor, i) => { const o = el('button', 'cr-op' + (c.pele === i ? ' on' : ''), grade); o.style.background = `radial-gradient(circle at 40% 35%, #ffffff80, ${cor} 55%)`; o.onclick = () => muda('pele', i); }); }
      if (cat === 'rosto') pecas('rosto', O.rosto);
      if (cat === 'olhos') pecas('olhos', O.olhos);
      if (cat === 'sobr') pecas('sobr', O.sobr);
      if (cat === 'nariz') pecas('nariz', O.nariz);
      if (cat === 'boca') pecas('boca', O.boca);
      if (cat === 'cabelo') pecas('cabelo', O.cabelo);
      if (cat === 'barba') pecas('barba', O.barba);
      if (cat === 'blusa') pecas('blusa', O.blusa);
      if (cat === 'baixo') pecas('baixo', O.baixo);
      if (cat === 'sapato') pecas('sapato', O.sapato);
    }
    function tudo() { papeis(); categorias(); gaveta(); desenha(); }
    papeis(); categorias(); gaveta(); requestAnimationFrame(desenha);
    addEventListener('resize', function rz() { if (!ov.isConnected) return removeEventListener('resize', rz); desenha(); });
    if (!editar) fala('Vamos criar um personagem! Escolha quem é, e monte do seu jeito.');
  }
  // ---------- 3. um lugar (casa / escola / quadra) ----------
  async function abreLugar(k) {
    await carrega(); const L = LUGARES[k]; limpa(); emLugar = true; try { VOICE.stop && VOICE.stop(); } catch { }
    const tela = el('div', '', raiz); tela.style.cssText = 'position:absolute;inset:0';
    const cena = el('div', 'mh-cena', tela), mundo = el('div', 'mh-mundo', cena);
    mundo.style.backgroundImage = `url(${IMGM}${L.bg})`;
    let s = 1; const objs = [];
    const ajusta = () => { s = L.comodo ? Math.max(innerHeight / BGH, innerWidth / (L.comodo * 1.12)) : L.vista ? Math.max(innerHeight / BGH, innerWidth / L.vista) : innerHeight / BGH;
      mundo.style.width = L.w * s + 'px'; mundo.style.height = BGH * s + 'px'; mundo.style.top = (innerHeight - BGH * s) + 'px'; for (const o of objs) poe(o); };
    fala(L.nome + '!');
    // ---- objetos ----
    function cria(d) {
      const o = { ...d }; o.el = el('div', 'mh-obj', mundo); o.el.dataset.t = o.tipo;
      if (o.tipo === 'gente') { o.h = BONECO.altura(o.cfg) * 1.04; o.ar = BONECO.proporcao(o.cfg); o.b = BONECO.monta(o.el, o.cfg); }
      else if (o.tipo === 'bicho') { o.h = ALTBICHO[o.look] || 90; const z = SIZE[o.look] || [1, 1]; o.ar = z[0] / z[1]; o.el.style.backgroundImage = `url(${IMGM}obj_mh_${o.look}.webp)`; }
      else if (o.tipo === 'movel') { mostraMovel(o); }
      if (o.nome) { o.nomeEl = el('div', 'mh-nome', o.el); o.nomeEl.textContent = o.nome; }
      objs.push(o); poe(o); arrasta(o); return o;
    }
    function mostraMovel(o) { const lado = o.giro % 2 === 1 && LADO[o.look]; const n = lado ? o.look + '_lado' : o.look; const z = SIZE[n] || [1, 1]; o.ar = z[0] / z[1]; o.el.style.backgroundImage = `url(${IMGM}obj_mh_${n}.webp)`; }
    function poe(o) {
      const h = o.h * s, w = h * o.ar, flip = o.tipo === 'movel' ? (LADO[o.look] ? o.giro >= 2 : o.giro % 2 === 1) : o.flip;
      Object.assign(o.el.style, { left: (o.x * s - w / 2) + 'px', top: (o.y * s - h) + 'px', width: w + 'px', height: h + 'px',
        zIndex: o.pega ? 9000 : o.tipo === 'bola' ? 8000 : o.sobre ? Math.round(o.sobre) + 3 : Math.round(o.y) + (o.tipo === 'movel' ? (o.look === 'tapete' ? -400 : 0) : 2) });
      if (o.tipo !== 'gente') o.el.style.transform = flip ? 'scaleX(-1)' : '';
      if (o.nomeEl) o.nomeEl.style.transform = flip && o.tipo !== 'gente' ? 'translateX(-50%) scaleX(-1)' : '';
    }
    const guarda = () => { D.lugares[k] = objs.filter(o => o.tipo !== 'bola').map(o => ({ tipo: o.tipo, look: o.look, pid: o.pid, nome: o.nome, cfg: o.pid ? undefined : o.cfg, h: o.tipo === 'movel' ? o.h : undefined,
      x: Math.round(o.x), y: Math.round(o.y), giro: o.giro || 0, flip: o.flip ? 1 : 0, sobre: o.sobre || 0 })); salva(); };
    // ---- escolhido (anda quando toca no chão) ----
    let sel = null, edita = false;
    const escolhe = o => { if (sel) sel.el.classList.remove('sel'); sel = o; if (o) o.el.classList.add('sel'); };
    const fala2 = o => { if (!o.nomeEl) return; o.el.classList.add('fala'); clearTimeout(o.tf); o.tf = setTimeout(() => o.el.classList.remove('fala'), 1600); };
    const toque = o => {
      if (o.tipo === 'gente' || o.tipo === 'bicho') { escolhe(o); fala2(o); fala(o.tipo === 'bicho' ? SOMBICHO[o.look] : sorte(['Oi! Eu sou ' + o.nome + '!', o.nome + '!', 'Vamos brincar!', 'Eu te amo!', 'Para onde eu vou?'])); som('pop'); }
      else if (o.tipo === 'movel' && !edita && ASSENTO[o.look] != null && sel && (sel.tipo === 'gente' || sel.tipo === 'bicho') && !sel.pega) {
        if (sel.sobre === o.y && Math.abs(sel.x - o.x) < o.h * o.ar * .5) { vaiPara(sel, sel.x, o.y + 14); som('pop'); }
        else { const w = o.h * o.ar, vagas = (o.look === 'sofa' || o.look === 'cama') ? [0, -.24, .24] : [0];
          const dx = vagas.map(f => f * w).find(f => !objs.some(q => q !== sel && q.sobre === o.y && Math.abs(q.x - (o.x + f)) < w * .12)) ?? 0;
          vaiPara(sel, o.x + dx, o.y + 14); sel.vaiSentar = { m: o, x: o.x + dx }; fala2(sel); som('pop'); } }
      else if (o.tipo === 'movel' && !edita) { o.el.classList.remove('toc'); void o.el.offsetWidth; o.el.classList.add('toc'); som('pop'); }
      else if (o.tipo === 'movel') { o.giro = ((o.giro || 0) + 1) % (LADO[o.look] ? 4 : 2); mostraMovel(o); o.el.classList.remove('gira'); void o.el.offsetWidth; o.el.classList.add('gira'); som('pop'); poe(o); guarda();
        for (const q of objs) if (q.sobre && Math.abs(q.x - o.x) < o.h * o.ar * .5) { q.sobre = 0; q.y = Math.min(L.chao[1], o.y + 20); if (q.b) q.b.modo('parado'); poe(q); } }
      else som('pop');
    };
    const toqueSel = (p, m) => { const ant = sel; sel = p; toque(m); sel = ant === p ? p : ant; };
    // senta no móvel (mesma conta do soltar em cima)
    // sentar/levantar: pulinho suave (o.tw) em vez de teletransportar
    const pulinho = (o, y1, d, alt, fim) => { o.tw = { y0: o.y, y1, t0: performance.now(), d, alt, fim }; };
    function senta(o, m) { const assento = m.y - m.h * (1 - ASSENTO[m.look]), y1 = assento + (o.tipo === 'gente' ? o.h * (o.b ? o.b.fracSenta : .2) : 6);
      o.sobre = m.y; if (o.b) { o.b.dir(1); o.b.modo('parado'); } poe(o);
      pulinho(o, y1, 340, 22, () => { if (o.b) o.b.modo('senta'); som('pop'); guarda(); }); }
    // ---- andar até um ponto ----
    function vaiPara(o, x, y) {
      o.vaiSentar = null; o.paraEm = 0;
      o.alvo = { x: Math.max(40, Math.min(L.w - 40, x)), y: Math.max(L.chao[0], Math.min(L.chao[1], y)) };
      if (o.sobre && !o.tw) { const m = o.sobre; o.sobre = 0; if (o.b) o.b.modo('parado'); // levanta: desce do assento para o chão na frente do móvel e só então anda
        pulinho(o, Math.max(L.chao[0], Math.min(L.chao[1], m + 14)), 300, 16, () => { if (o.alvo && o.b) { o.b.modo('anda'); o.b.dir(o.alvo.x >= o.x ? 1 : -1); } }); poe(o); return; }
      if (o.tw) return; // ainda levantando: o fim do pulinho começa a andar
      if (o.b) { o.b.modo('anda'); o.b.dir(o.alvo.x >= o.x ? 1 : -1); } else o.flip = o.alvo.x > o.x;
    }
    mundo.addEventListener('click', e => {
      if (e.target !== mundo) return; const r = mundo.getBoundingClientRect(); const x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
      if (!sel) { const f = objs.find(o => o.tipo === 'gente'); if (f) escolhe(f); }
      if (sel && (sel.tipo === 'gente' || sel.tipo === 'bicho')) { vaiPara(sel, x, Math.max(y, L.chao[0])); som('pop'); }
    });
    // ---- laço: andar e bichos pulando ----
    let raf = 0, t0 = performance.now(), passoT = 0;
    const loop = now => {
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
      for (const o of objs) {
        if (o.paraEm && now > o.paraEm) { o.paraEm = 0; if (!o.alvo && o.b) o.b.modo('parado'); }
        if (o.tw) { const k = Math.min(1, (now - o.tw.t0) / o.tw.d), e = k * k * (3 - 2 * k); o.y = o.tw.y0 + (o.tw.y1 - o.tw.y0) * e; o.el.style.translate = `0 ${-Math.sin(k * Math.PI) * o.tw.alt * s}px`;
          if (k >= 1) { const f = o.tw.fim; o.tw = null; o.el.style.translate = ''; f && f(); } poe(o); }
        else if (o.alvo && !o.pega) { const dx = o.alvo.x - o.x, dy = o.alvo.y - o.y, d = Math.hypot(dx, dy), v = (o.tipo === 'bicho' ? 190 : 150) * (o.guia ? Math.min(2.6, Math.max(1, d / 90)) : 1) * dt;
          if (Math.abs(dx) > 3) { if (o.b) o.b.dir(dx > 0 ? 1 : -1); else o.flip = dx > 0; }
          if (o.b && o.b.st.modo !== 'anda' && d > v) o.b.modo('anda');
          if (d <= v) { o.x = o.alvo.x; o.y = o.alvo.y; o.alvo = null; if (o.b) { if (o.guia) o.paraEm = now + 220; else o.b.modo('parado'); } o.el.style.translate = ''; if (o.vaiSentar) { senta(o, o.vaiSentar.m); o.vaiSentar = null; } else if (!o.guia) guarda(); }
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
          if (!mexeu) { mexeu = true; o.guia = true; o.caindo = false; lixo.classList.add('vis'); escolhe(o); const [fx, fy] = pontoMundo(e); ini.ox = o.x - fx; ini.oy = (o.sobre ? o.sobre + 14 : o.y) - fy; }
          const [fx, fy] = pontoMundo(e); const tx = fx + ini.ox, ty = fy + ini.oy;
          if (!o.alvo || Math.hypot(o.alvo.x - tx, o.alvo.y - ty) > 2) { vaiPara(o, tx, ty); }
          const lr = lixo.getBoundingClientRect(); lixo.classList.toggle('em', e.clientX > lr.left - 10 && e.clientX < lr.right + 10 && e.clientY > lr.top - 10 && e.clientY < lr.bottom + 10);
          if (e.clientX > innerWidth - 50) cena.scrollLeft += 12; else if (e.clientX < 50) cena.scrollLeft -= 12;
          return; }
        if (!mexeu) { mexeu = true; o.pega = true; o.alvo = null; o.sobre = 0; o.el.classList.add('pega'); if (o.tipo !== 'bola') lixo.classList.add('vis'); if (o.b) { o.b.modo('pega'); escolhe(o); } som('pop'); }
        if (o.tipo === 'bicho' && Math.abs(e.clientX - ult.at(-1).x) > 2) o.flip = e.clientX > ult.at(-1).x;
        o.x = Math.max(30, Math.min(L.w - 30, ini.x + dx)); o.y = Math.max(o.h * .6, Math.min(BGH - 8, ini.y + dy)); poe(o);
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
          const [fx, fy] = pontoMundo(e), m = objs.find(q => q.tipo === 'movel' && ASSENTO[q.look] != null && Math.abs(q.x - fx) < q.h * q.ar * .45 && fy > q.y - q.h && fy < q.y + 10);
          if (m) { o.alvo = null; toqueSel(o, m); } else if (!o.alvo) guarda();
          return; }
        if (lixo.classList.contains('em')) { lixo.classList.remove('em'); som('pop'); o.el.remove(); objs.splice(objs.indexOf(o), 1); if (sel === o) sel = null; guarda(); return; }
        if (o.tipo === 'bola') { const a = ult[0], b = ult.at(-1), dt = Math.max(16, b.t - a.t); o.vx = (b.x - a.x) / s / dt * 16; o.vy = (b.y - a.y) / s / dt * 16; o.mira = null; const v = Math.hypot(o.vx, o.vy); if (v > 34) { o.vx *= 34 / v; o.vy *= 34 / v; } }
        if (o.b) o.b.modo('parado');
        cai(o);
      };
      o.el.addEventListener('pointerup', solta); o.el.addEventListener('pointercancel', solta);
    }
    // física: cai até o chão; personagem solto em cima de móvel de sentar, senta
    function cai(o) {
      const [c0, c1] = L.chao; let alvo = Math.max(c0 + 4, Math.min(c1, o.y));
      if (o.tipo === 'gente' || o.tipo === 'bicho') {
        const m = objs.find(q => q.tipo === 'movel' && ASSENTO[q.look] != null && Math.abs(q.x - o.x) < q.h * q.ar * .42 && o.y > q.y - q.h - 10 && o.y < q.y + 6);
        if (m) { const assento = m.y - m.h * (1 - ASSENTO[m.look]); alvo = assento + (o.tipo === 'gente' ? o.h * (o.b ? o.b.fracSenta : .2) : 6); o.sobre = m.y; } else o.sobre = 0;
        if (o.y > alvo && !o.sobre) { o.y = alvo; poe(o); guarda(); return; }
      } else if (o.y > alvo) { o.y = alvo; poe(o); guarda(); return; }
      if (o.tipo === 'bola') { guarda(); return; }
      o.caindo = true; let v = 0, t = performance.now();
      const passo = now => { if (!o.caindo) return; const dt = Math.min(40, now - t) / 16; t = now; v += 1.6 * dt; o.y += v * dt;
        if (o.y >= alvo) { o.y = alvo; o.caindo = false; poe(o); if (o.b && o.sobre) o.b.modo('senta'); som('pop'); guarda(); return; }
        poe(o); requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
    // ---- montar o que estava salvo ----
    const pessoa = p => p.papel === 'bicho' ? { tipo: 'bicho', look: p.look, pid: p.id, nome: p.nome } : { tipo: 'gente', cfg: cfgDe(p), pid: p.id, nome: p.nome };
    const salvo = D.lugares[k];
    if (salvo) for (const d of salvo) { if (d.pid) { const p = D.familia.find(q => q.id === d.pid); if (!p) continue; const o = cria({ ...d, ...pessoa(p) }); if (o.sobre && o.b) o.b.modo('senta'); } else if (d.tipo === 'gente' && !d.cfg) continue; else { const o = cria(d); if (o.sobre && o.b) o.b.modo('senta'); } }
    else {
      if (k === 'casa') for (const [look, x, y] of [['cama', 470, 610], ['geladeira', 1150, 560], ['fogao', 1290, 575], ['sofa', 2250, 600], ['tv', 2480, 556], ['tapete', 2360, 624], ['planta', 2080, 556], ['cama', 3290, 610], ['bau', 3080, 600], ['cama', 4200, 610], ['berco', 4420, 600]]) { const M = MOVEIS.find(m => m.k === look); cria({ tipo: 'movel', look, h: M.h, x, y, giro: 0 }); }
      if (k !== 'casa') ['amigo', 'amiga', 'amigo', 'amiga'].forEach((pp, i) => cria({ tipo: 'gente', cfg: BONECO.aleatorio(pp), nome: pp === 'amigo' ? 'Amigo' : 'Amiga', x: [520, 640, 900, 1020][i], y: L.chao[0] + 50 + (i % 2) * 40 }));
      const meio = L.comodo ? L.comodo * L.inicio : L.w / 2;
      D.familia.forEach((p, i) => cria({ ...pessoa(p), x: meio - 260 + (i % 6) * 110 + (i >= 6 ? 50 : 0), y: L.chao[0] + 50 + (i % 2) * 40 }));
      guarda();
    }
    for (const p of D.familia) if (!objs.find(o => o.pid === p.id)) cria({ ...pessoa(p), x: (L.comodo ? L.comodo * L.inicio : L.w / 2) + Math.random() * 300 - 150, y: L.chao[0] + 60 });
    if (L.abas.includes('bola')) criaBola();
    ajusta(); addEventListener('resize', ajusta);
    cena.scrollLeft = (L.comodo ? L.comodo * L.inicio : L.w / 2) * s - innerWidth / 2;
    raf = requestAnimationFrame(loop);
    // nome do cômodo ao rolar
    let comEl = null, comT = 0;
    if (L.comodos) { comEl = el('div', 'mh-comodo', tela); const mostra = () => { const i = Math.max(0, Math.min(L.comodos.length - 1, Math.floor((cena.scrollLeft + innerWidth / 2) / s / L.comodo))); if (comEl.textContent !== L.comodos[i]) { comEl.textContent = L.comodos[i]; } comEl.style.opacity = 1; clearTimeout(comT); comT = setTimeout(() => comEl.style.opacity = 0, 1500); };
      cena.addEventListener('scroll', mostra); mostra(); }
    fimLugar = () => { cancelAnimationFrame(raf); removeEventListener('resize', ajusta); };

    if (/[?&]debug/.test(location.search)) window.__mh = { objs, L, vaiPara, get s() { return s; }, cena };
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
    const dica = el('div', 'mh-dica', tela); dica.textContent = L.comodos ? '👆 Toque no chão para andar • toque no sofá para sentar' : '👆 Toque no chão para andar'; setTimeout(() => dica.style.opacity = 0, 4500);
    const ladoBar = el('div', 'mh-lado', tela), painel = el('div', 'mh-painel', tela);
    const NOMEABA = { familia: ['👨‍👩‍👧', 'Família'], moveis: ['🛋️', 'Móveis'], amigos: ['🧒', 'Amigos'], bola: ['⚽', 'Bola'] };
    let abaOn = null;
    // MODO MÓVEIS (como o modo de decorar do Avatar World): só nele os móveis se mexem, giram ou vão para o lixo
    const editBar = el('div', 'mh-editbar', tela); editBar.innerHTML = '<span>🛋️ Modo móveis</span>'; const okB = el('button', '', editBar); okB.textContent = '✔ Pronto';
    const modoMoveis = on => { edita = on; tela.classList.toggle('mh-edita', on); const bt = ladoBar.querySelector('[data-a=moveis]'); if (bt) bt.classList.toggle('on', on); if (!on) guarda(); };
    okB.onclick = e => { e.stopPropagation(); som('pop'); modoMoveis(false); fechaPainel(); fala('Pronto! Os móveis ficaram no lugar.'); };
    const centro = () => (cena.scrollLeft + innerWidth / 2) / s;
    const fechaPainel = () => { abaOn = null; painel.classList.remove('aberto'); [...ladoBar.children].forEach(c => c.classList.toggle('on', c.dataset.a === 'moveis' && edita)); };
    function abreAba(a) {
      if (a === 'bola') { const b = objs.find(o => o.tipo === 'bola'); if (b) { b.x = centro(); b.y = L.chao[0] + 40; b.vx = b.vy = 0; poe(b); } fechaPainel(); return; }
      if (a === 'moveis' && !edita) { modoMoveis(true); fala('Modo móveis: arraste e arrume a casa do seu jeito!'); }
      if (abaOn === a) { fechaPainel(); return; }
      abaOn = a; painel.innerHTML = ''; painel.classList.add('aberto'); [...ladoBar.children].forEach(c => c.classList.toggle('on', c.dataset.a === a));
      el('h3', '', painel).textContent = NOMEABA[a][1];
      if (a === 'familia') { const cr = el('button', 'grande', painel); cr.textContent = '✏️ Criar personagem'; cr.onclick = () => { som('pop'); guarda(); criador(null, () => abreLugar(k)); }; }
      const lista = el('div', 'lista', painel);
      const item = (rot, fn) => { const it = el('button', 'mh-it', lista); el('small', '', it).textContent = rot; it.onclick = () => { som('pop'); fn(); }; return it; };
      if (a === 'familia') {
        for (const p of D.familia) { const it = item(p.nome, () => { let o = objs.find(q => q.pid === p.id); if (o) { o.x = centro(); o.y = L.chao[0] - 140; o.sobre = 0; if (o.b) o.b.modo('parado'); poe(o); cai(o); } else { o = cria({ ...pessoa(p), x: centro(), y: L.chao[0] - 140 }); cai(o); } escolhe(o); fala2(o); });
          if (p.papel === 'bicho') it.style.backgroundImage = `url(${IMGM}obj_mh_${p.look}.webp)`; else { const m = el('div', 'mini', it); boneco(m, cfgDe(p), 62 * BONECO.altura(p.cfg) / 250, false); m.style.height = 'auto'; }
          it.ondblclick = () => criador(p, () => abreLugar(k)); }
        if (!D.familia.length) fala('Toque em criar personagem para fazer a sua família!');
      }
      if (a === 'moveis') for (const M of MOVEIS) { const it = item(M.nome, () => { const n = cria({ tipo: 'movel', look: M.k, h: M.h, x: centro() + Math.random() * 80 - 40, y: L.chao[0] - 160, giro: 0 }); cai(n); }); it.style.backgroundImage = `url(${IMGM}obj_mh_${M.k}.webp)`; }
      if (a === 'amigos') for (const pp of ['amigo', 'amiga', 'amigo', 'amiga', 'amigo', 'amiga']) { const cfg = BONECO.aleatorio(pp); const it = item(pp === 'amigo' ? 'Amigo' : 'Amiga', () => { const n = cria({ tipo: 'gente', cfg, nome: pp === 'amigo' ? 'Amigo' : 'Amiga', x: centro(), y: L.chao[0] - 140 }); cai(n); escolhe(n); abreAba('amigos'); abreAba('amigos'); });
        const m = el('div', 'mini', it); boneco(m, cfg, 62 * BONECO.altura(cfg) / 250, false); }
    }
    for (const a of L.abas) { const b = el('button', 'mh-ladobt', ladoBar); b.dataset.a = a; b.innerHTML = `${NOMEABA[a][0]}<small>${NOMEABA[a][1]}</small>`; b.onclick = () => { som('pop'); abreAba(a); }; }
    cena.addEventListener('pointerdown', () => { if (abaOn) fechaPainel(); });
    const primeiro = objs.find(o => o.tipo === 'gente' && D.familia.find(p => p.id === o.pid && p.papel === 'eu')) || objs.find(o => o.tipo === 'gente'); if (primeiro) escolhe(primeiro);
  }

  // abrir direto pelo link: ?minha=1 (mapa), ?minha=casa|escola|quadra, ?minha=criar
  const q = new URLSearchParams(location.search).get('minha');
  if (q) addEventListener('load', () => setTimeout(async () => { $m('#start') && ($m('#start').hidden = true); mapaHist.hidden = true; raiz.hidden = false; await carrega();
    if (LUGARES[q]) abreLugar(q); else if (q === 'criar') criador(null, () => mostraMeuMundo(false)); else mostraMeuMundo(true); }, 300));
})();
