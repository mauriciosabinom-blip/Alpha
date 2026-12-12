/* ==========================================================================
   MINHA HISTÓRIA (11/12/2026) — o mundinho do dia a dia da criança.
   No mapa das histórias, a seta ➜ "Minha História" gira o mundo e mostra a ilha "Meu Mundo"
   (casa, escola, quadra; praça/igreja/sorveteria em breve). A criança CRIA a família (papai, mamãe,
   irmãos, bebê, avós, bichinhos e ela mesma) escolhendo o visual e o nome, monta a casa com os móveis
   e brinca na escola (sala de aula, amiguinhos) e na quadra (bola com gol).
   Personagens e móveis: folhas do Gemini no estilo do jogo (brincar_imgtool/raw/mh_*.png -> img/obj_mh_*.webp).
   Tudo fica salvo no aparelho (localStorage 'mh_v1').
   Física: o que a criança solta cai até o chão; personagem solto em cima de sofá/cadeira/cama senta nele.
   ========================================================================== */
(() => {
  const IMGM = 'img/';
  const $m = s => document.querySelector(s);
  const el = (tag, cls, pai) => { const e = document.createElement(tag); if (cls) e.className = cls; if (pai) pai.appendChild(e); return e; };
  const som = n => { try { SFX.play(n); } catch { } };
  const fala = t => { try { VOICE.say(t); } catch { } };
  const sorte = a => a[Math.floor(Math.random() * a.length)];

  // ---------- catálogo (alturas em px do cenário, que tem 640 de altura) ----------
  const P = (k, h, nome) => ({ k, h, nome, src: IMGM + 'obj_mh_' + k + '.webp' });
  const GENTE = {
    eu: { nome: 'Eu', ic: '⭐', looks: ['menino1', 'menino2', 'menino3', 'menina1', 'menina2', 'menina3'] },
    papai: { nome: 'Papai', ic: '👨', looks: ['pai1', 'pai2', 'pai3'] },
    mamae: { nome: 'Mamãe', ic: '👩', looks: ['mae1', 'mae2', 'mae3'] },
    irmao: { nome: 'Irmão', ic: '👦', looks: ['menino1', 'menino2', 'menino3', 'adolescente'] },
    irma: { nome: 'Irmã', ic: '👧', looks: ['menina1', 'menina2', 'menina3'] },
    bebe: { nome: 'Bebê', ic: '👶', looks: ['bebe1', 'bebe2'] },
    vovo: { nome: 'Vovó', ic: '👵', looks: ['avo1', 'avo3'] },
    vovô: { nome: 'Vovô', ic: '👴', looks: ['avo2'] },
    bicho: { nome: 'Bichinho', ic: '🐶', looks: ['cachorro1', 'cachorro2', 'gato1', 'gato2', 'coelho', 'papagaio'] },
  };
  const ALT = { pai1: 250, pai2: 250, pai3: 250, mae1: 236, mae2: 240, mae3: 240, menino1: 172, menino2: 172, menino3: 172, menina1: 166, menina2: 166, menina3: 170,
    adolescente: 222, avo1: 232, avo2: 240, avo3: 234, bebe1: 92, bebe2: 78, cachorro1: 112, cachorro2: 86, gato1: 86, gato2: 86, coelho: 74, papagaio: 104 };
  const NOMEBICHO = { cachorro1: 'Au au!', cachorro2: 'Au au!', gato1: 'Miau!', gato2: 'Miau!', coelho: 'Nhac nhac!', papagaio: 'Currupaco!' };
  const MOVEIS = [P('sofa', 140, 'Sofá'), P('poltrona', 128, 'Poltrona'), P('tv', 165, 'TV'), P('mesa', 104, 'Mesa'), P('cadeira', 126, 'Cadeira'), P('cama', 172, 'Cama'),
    P('berco', 130, 'Berço'), P('geladeira', 228, 'Geladeira'), P('fogao', 136, 'Fogão'), P('bau', 100, 'Baú'), P('tapete', 50, 'Tapete'), P('planta', 160, 'Planta')];
  const ASSENTO = { sofa: .5, poltrona: .52, cadeira: .52, cama: .45, tapete: .6, bau: .2 }; // onde senta (fração da altura, de cima)
  const LUGARES = {
    casa: { nome: 'Minha Casa', bg: 'mh_bg_casa.webp', chao: [440, 628], abas: ['familia', 'moveis'] },
    escola: { nome: 'Minha Escola', bg: 'mh_bg_escola.webp', chao: [430, 628], abas: ['familia', 'amigos'] },
    quadra: { nome: 'A Quadra', bg: 'mh_bg_quadra.webp', chao: [548, 632], abas: ['familia', 'amigos', 'bola'] },
  };
  const BGW = 1493, BGH = 640;
  // tamanhos das imagens (proporção certa)
  const SIZE = { bola: [1, 1] };
  const todas = [...new Set([...Object.values(GENTE).flatMap(g => g.looks), 'adolescente', ...MOVEIS.map(m => m.k)])];
  const prontos = Promise.all(todas.map(n => new Promise(res => { const im = new Image(); im.onload = () => { SIZE[n] = [im.naturalWidth, im.naturalHeight]; res(); }; im.onerror = res; im.src = IMGM + 'obj_mh_' + n + '.webp'; })));


  // ---------- dados salvos ----------
  const CHAVE = 'mh_v1';
  let D; try { D = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { D = {}; }
  D.familia = D.familia || []; D.lugares = D.lugares || {};
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch { } };
  let uid = Date.now() % 100000;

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
.mh-tit { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); z-index: 30; background: #fff; border-radius: 999px; padding: .3em 1em; font-weight: 800; color: #3b2616; font-size: clamp(14px, 2.4vw, 20px); box-shadow: 0 3px 0 #0003; white-space: nowrap; }
/* lugar */
.mh-cena { position: absolute; inset: 0; overflow-x: auto; overflow-y: hidden; touch-action: pan-x; scrollbar-width: none; }
.mh-cena::-webkit-scrollbar { display: none; }
.mh-mundo { position: relative; height: 100%; background-size: 100% 100%; }
.mh-obj { position: absolute; background-size: 100% 100%; background-repeat: no-repeat; touch-action: none; cursor: grab; transform-origin: 50% 100%; }
.mh-obj.pega { filter: drop-shadow(0 10px 8px #0005); cursor: grabbing; }
.mh-obj.pula { animation: mhpula .45s; }
@keyframes mhpula { 40% { translate: 0 -22px; } }
.mh-nome { position: absolute; left: 50%; bottom: 100%; transform: translateX(-50%); background: #fff; color: #3b2616; font-weight: 800; border-radius: 999px; padding: .1em .6em; font-size: 13px; white-space: nowrap; box-shadow: 0 2px 0 #0002; pointer-events: none; opacity: 0; transition: opacity .3s; }
.mh-obj.fala .mh-nome { opacity: 1; }
.mh-bandeja { position: absolute; left: 0; right: 0; bottom: 0; z-index: 25; display: flex; flex-direction: column; pointer-events: none; }
.mh-abas { display: flex; gap: 6px; padding: 0 10px; pointer-events: auto; }
.mh-aba { border: 0; border-radius: 14px 14px 0 0; background: #fff9; font-weight: 800; color: #3b2616; padding: .3em .8em; font-size: 15px; cursor: pointer; }
.mh-aba.on { background: #fff; }
.mh-itens { display: flex; gap: 8px; overflow-x: auto; background: #fff; padding: 6px 10px; pointer-events: auto; min-height: 64px; align-items: center; scrollbar-width: none; }
.mh-itens.fechada { display: none; }
.mh-it { flex: none; width: 58px; height: 58px; border: 3px solid #ffd35c; border-radius: 14px; background: #fff8e6 center/contain no-repeat; cursor: pointer; position: relative; }
.mh-it.mais { display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 900; color: #3b2616; background: #ffd35c; }
.mh-it small { position: absolute; left: 0; right: 0; bottom: -2px; font-size: 10px; text-align: center; font-weight: 800; color: #3b2616; background: #fffc; border-radius: 6px; }
.mh-lixo { position: absolute; right: 12px; top: 58px; z-index: 26; width: 54px; height: 54px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 28px; box-shadow: 0 3px 0 #0003; transition: transform .2s; pointer-events: none; opacity: 0; }
.mh-lixo.vis { opacity: 1; } .mh-lixo.em { transform: scale(1.3); background: #ff8a80; }
/* criar personagem */
.mh-estudio { position: absolute; inset: 0; z-index: 40; background: linear-gradient(#bff0ff, #fff4d6); display: flex; flex-direction: column; align-items: center; padding: 56px 12px 12px; gap: 10px; overflow-y: auto; }
.mh-estudio h2 { margin: 0; color: #3b2616; font-size: clamp(18px, 3vw, 26px); }
.mh-grade { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 900px; }
.mh-card { border: 0; background: #fff; border-radius: 18px; box-shadow: 0 4px 0 #0002; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 6px; font-weight: 800; color: #3b2616; font-size: 15px; }
.mh-card.papel { width: 92px; height: 108px; font-size: 14px; } .mh-card.papel i { display: block; width: 100%; flex: 1; background: center top/auto 100% no-repeat; margin-bottom: 2px; }
.mh-card.look { width: 110px; height: 150px; background: #fff center 30%/auto 78% no-repeat; }
.mh-card.on { outline: 5px solid #ffd35c; }
.mh-previa { width: 150px; height: min(230px, 62vh); background: center bottom/contain no-repeat; animation: mhpulsa2 2s ease-in-out infinite; }
.mh-nomein { font: inherit; font-size: 22px; font-weight: 800; text-align: center; border: 3px solid #ffd35c; border-radius: 16px; padding: .3em .6em; width: min(320px, 80vw); color: #3b2616; }
.mh-fam { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.mh-fam .mh-card { width: 84px; height: 110px; background: #fff center 25%/auto 70% no-repeat; position: relative; font-size: 12px; }
.mh-fam .x { position: absolute; right: -6px; top: -6px; width: 26px; height: 26px; border-radius: 50%; border: 0; background: #ff6b6b; color: #fff; font-weight: 900; cursor: pointer; }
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
  let tela = null; // div da tela atual
  const limpa = () => { raiz.innerHTML = ''; tela = null; cancelAnimationFrame(rafBola); };
  const brilho = (x, y, pai = raiz, n = 5) => { for (let i = 0; i < n; i++) { const b = el('div', 'mh-brilho', pai); b.textContent = sorte(['✨', '⭐', '💛']); b.style.left = (x + Math.random() * 60 - 30) + 'px'; b.style.top = (y + Math.random() * 40 - 20) + 'px'; b.style.animationDelay = i * 80 + 'ms'; setTimeout(() => b.remove(), 1200); } };

  // seta no mapa das histórias -> gira o mundo
  const mapaHist = $m('#mapa');
  const seta = el('button', '', mapaHist); seta.id = 'mh-seta'; seta.innerHTML = 'Minha<br>História ➜';
  seta.onclick = e => { e.stopPropagation(); try { SFX.unlock(); } catch { } som('pop'); giraPara(true); };
  function giraPara(meu) {
    const sai = meu ? $m('#mapimg') : raiz.querySelector('.mh-mapimg');
    if (sai) sai.classList.add('mh-gira-sai');
    setTimeout(() => {
      if (sai) sai.classList.remove('mh-gira-sai');
      if (meu) { mapaHist.hidden = true; raiz.hidden = false; mostraMeuMundo(true); fala('Este é o meu mundo! Escolha um lugar para brincar.'); }
      else { limpa(); raiz.hidden = true; mapaHist.hidden = false; const mi = $m('#mapimg'); mi.classList.add('mh-gira-entra'); setTimeout(() => mi.classList.remove('mh-gira-entra'), 900); }
    }, 650);
  }

  // ---------- 1. mapa "Meu Mundo" ----------
  const MAPA = { w: 1344, h: 756, pontos: [
    { k: 'casa', nome: '🏠 Minha Casa', x: .21, y: .45 }, { k: 'escola', nome: '🏫 Escola', x: .74, y: .27 }, { k: 'quadra', nome: '⚽ Quadra', x: .76, y: .66 },
    { nome: '🛝 Praça', x: .48, y: .47, breve: 1 }, { nome: '⛪ Igreja', x: .37, y: .2, breve: 1 }, { nome: '🍦 Sorveteria', x: .35, y: .74, breve: 1 } ] };
  function mostraMeuMundo(gira) {
    limpa(); tela = el('div', 'mh-mapa', raiz);
    const mi = el('div', 'mh-mapimg', tela); mi.style.backgroundImage = `url(${IMGM}mapa_meumundo.webp)`;
    const ajusta = () => { const a = innerWidth / MAPA.w, c = innerHeight / MAPA.h, s = Math.min(Math.max(a, c), Math.min(a, c) * 1.12); mi.style.width = MAPA.w * s + 'px'; mi.style.height = MAPA.h * s + 'px'; };
    ajusta(); addEventListener('resize', ajusta);
    if (gira) { mi.classList.add('mh-gira-entra'); setTimeout(() => mi.classList.remove('mh-gira-entra'), 900); }
    for (const p of MAPA.pontos) {
      const b = el('button', 'mh-lugar ' + (p.breve ? 'breve' : 'ok'), mi); b.textContent = p.nome; b.style.left = p.x * 100 + '%'; b.style.top = p.y * 100 + '%';
      b.onclick = e => { e.stopPropagation(); som('pop'); if (p.breve) { fala(p.nome.slice(2) + ': vem em breve!'); return; } abreLugar(p.k); };
    }
    const topo = el('div', 'mh-topo', tela);
    const volta = el('button', 'mh-bt', topo); volta.textContent = '⬅ Histórias da Bíblia'; volta.onclick = () => { som('pop'); giraPara(false); };
    el('div', 'mh-tit', tela).textContent = '🌎 Meu Mundo';
    const criar = el('button', 'mh-bt ama mh-criar', tela); criar.textContent = '✏️ Criar minha família'; criar.onclick = () => { som('pop'); estudio(() => mostraMeuMundo(false)); };
  }

  // ---------- 2. criar personagem (estilo Avatar World: escolhe quem é, o visual e o nome) ----------
  function estudio(fim) {
    const ov = el('div', 'mh-estudio', raiz);
    const topo = el('div', 'mh-topo', ov); const ok = el('button', 'mh-bt ama', topo); ok.textContent = '✔ Pronto'; ok.onclick = () => { som('pop'); ov.remove(); fim && fim(); };
    const h = el('h2', '', ov), corpo = el('div', '', ov); corpo.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
    function passo1() {
      h.textContent = 'Quem você quer criar?'; corpo.innerHTML = ''; corpo.style.flexDirection = 'column';
      const g = el('div', 'mh-grade', corpo);
      for (const [k, G] of Object.entries(GENTE)) { const c = el('button', 'mh-card papel', g); c.innerHTML = `<i style="background-image:url(${IMGM}obj_mh_${G.looks[0]}.webp)"></i>${G.nome}`; c.onclick = () => { som('pop'); passo2(k); }; }
      if (D.familia.length) {
        el('h2', '', corpo).textContent = 'Minha família';
        const f = el('div', 'mh-fam', corpo);
        for (const p of D.familia) { const c = el('div', 'mh-card', f); c.style.backgroundImage = `url(${IMGM}obj_mh_${p.look}.webp)`; c.textContent = p.nome;
          const x = el('button', 'x', c); x.textContent = '×'; x.onclick = () => { som('pop'); D.familia = D.familia.filter(q => q !== p); for (const L in D.lugares) D.lugares[L] = D.lugares[L].filter(o => o.pid !== p.id); salva(); passo1(); }; }
      }
      fala('Quem você quer criar?');
    }
    function passo2(papel) {
      const G = GENTE[papel]; h.textContent = 'Escolha o jeitinho do ' + G.nome; corpo.innerHTML = ''; corpo.style.flexDirection = 'column';
      const g = el('div', 'mh-grade', corpo);
      for (const look of G.looks) { const c = el('button', 'mh-card look', g); c.style.backgroundImage = `url(${IMGM}obj_mh_${look}.webp)`; c.onclick = () => { som('pop'); passo3(papel, look); }; }
      const v = el('button', 'mh-bt', corpo); v.textContent = '⬅ Voltar'; v.onclick = () => { som('pop'); passo1(); };
    }
    function passo3(papel, look) {
      const G = GENTE[papel]; h.textContent = 'Qual é o nome?'; corpo.innerHTML = '';
      corpo.style.flexDirection = 'row'; corpo.style.justifyContent = 'center';
      const pv = el('div', 'mh-previa', corpo); pv.style.backgroundImage = `url(${IMGM}obj_mh_${look}.webp)`;
      const col = el('div', '', corpo); col.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px';
      const inp = el('input', 'mh-nomein', col); inp.maxLength = 16; inp.placeholder = G.nome; inp.value = '';
      const bts = el('div', '', col); bts.style.cssText = 'display:flex;gap:10px';
      const v = el('button', 'mh-bt', bts); v.textContent = '⬅ Trocar'; v.onclick = () => { som('pop'); passo2(papel); };
      const s = el('button', 'mh-bt ama', bts); s.textContent = '💛 Salvar';
      s.onclick = () => {
        const nome = (inp.value.trim() || G.nome).slice(0, 16);
        D.familia.push({ id: 'p' + (uid++), papel, look, nome }); salva(); som('win');
        const r = pv.getBoundingClientRect(); brilho(r.left + r.width / 2, r.top + 40, raiz, 8); fala(nome + ' entrou na família!');
        setTimeout(passo1, 900);
      };
    }
    passo1();
  }

  // ---------- 3. um lugar (casa / escola / quadra) ----------
  let rafBola = 0;
  async function abreLugar(k) {
    await prontos; const L = LUGARES[k]; limpa();
    tela = el('div', '', raiz); tela.style.cssText = 'position:absolute;inset:0';
    const cena = el('div', 'mh-cena', tela), mundo = el('div', 'mh-mundo', cena);
    mundo.style.backgroundImage = `url(${IMGM}${L.bg})`;
    let s = innerHeight / BGH;
    const ajusta = () => { s = innerHeight / BGH; mundo.style.width = BGW * s + 'px'; for (const o of objs) poe(o); };
    const objs = [];
    fala(L.nome + '!');
    // objeto no mundo (x, y = pés, em px do cenário)
    function cria(d) {
      const o = { ...d }; o.el = el('div', 'mh-obj', mundo); o.el.style.backgroundImage = `url(${IMGM}obj_mh_${o.look}.webp)`;
      const ar = (SIZE[o.look] || [1, 1]); o.ar = ar[0] / ar[1];
      o.nomeEl = el('div', 'mh-nome', o.el); o.nomeEl.textContent = o.nome || '';
      objs.push(o); poe(o); arrasta(o); return o;
    }
    function poe(o) { const h = o.h * s, w = h * o.ar; Object.assign(o.el.style, { left: (o.x * s - w / 2) + 'px', top: (o.y * s - h) + 'px', width: w + 'px', height: h + 'px', zIndex: o.pega ? 9000 : o.sobre ? Math.round(o.sobre) + 3 : Math.round(o.y) + (o.tipo === 'movel' ? (o.look === 'tapete' ? -400 : 0) : 2), transform: o.flip ? 'scaleX(-1)' : '' }); o.nomeEl.style.transform = o.flip ? 'translateX(-50%) scaleX(-1)' : ''; }
    const guarda = () => { D.lugares[k] = objs.filter(o => o.tipo !== 'bola').map(o => ({ tipo: o.tipo, look: o.look, pid: o.pid, nome: o.nome, h: o.h, x: Math.round(o.x), y: Math.round(o.y), flip: o.flip ? 1 : 0, sobre: o.sobre || 0 })); salva(); };
    const toque = o => {
      o.el.classList.remove('pula'); void o.el.offsetWidth; o.el.classList.add('pula');
      if (o.tipo === 'gente') { o.el.classList.add('fala'); clearTimeout(o.tf); o.tf = setTimeout(() => o.el.classList.remove('fala'), 1600);
        const bicho = NOMEBICHO[o.look]; fala(bicho || sorte(['Oi! Eu sou ' + o.nome + '!', o.nome + '!', 'Vamos brincar!', 'Eu te amo!'])); som('pop'); }
      else som('pop');
    };
    // arrastar com o dedo; soltou: cai até o chão (ou senta no móvel embaixo)
    const lixo = el('div', 'mh-lixo', tela); lixo.textContent = '🗑️';
    function arrasta(o) {
      let ini = null, mexeu = false, ult = [];
      o.el.addEventListener('pointerdown', e => {
        e.stopPropagation(); o.el.setPointerCapture(e.pointerId); ini = { cx: e.clientX, cy: e.clientY, x: o.x, y: o.y }; mexeu = false; ult = [{ t: performance.now(), x: e.clientX, y: e.clientY }];
        o.caindo = false; if (o.tipo === 'bola') o.vx = 0;
      });
      o.el.addEventListener('pointermove', e => {
        if (!ini) return; const dx = (e.clientX - ini.cx) / s, dy = (e.clientY - ini.cy) / s;
        if (!mexeu && Math.hypot(dx, dy) < 6) return;
        if (!mexeu) { mexeu = true; o.pega = true; o.sobre = 0; o.el.classList.add('pega'); if (o.tipo !== 'bola') { lixo.classList.add('vis'); } som('pop'); }
        if (NOMEBICHO[o.look] && Math.abs(e.clientX - ult.at(-1).x) > 2) o.flip = e.clientX > ult.at(-1).x; // bichinho de lado vira para onde vai
        o.x = Math.max(30, Math.min(BGW - 30, ini.x + dx)); o.y = Math.max(o.h * .6, Math.min(BGH - 8, ini.y + dy)); poe(o);
        ult.push({ t: performance.now(), x: e.clientX, y: e.clientY }); if (ult.length > 6) ult.shift();
        const lr = lixo.getBoundingClientRect(); lixo.classList.toggle('em', o.tipo !== 'bola' && e.clientX > lr.left - 10 && e.clientX < lr.right + 10 && e.clientY > lr.top - 10 && e.clientY < lr.bottom + 10);
        // empurra a tela quando chega na borda
        if (e.clientX > innerWidth - 50) cena.scrollLeft += 12; else if (e.clientX < 50) cena.scrollLeft -= 12;
      });
      const solta = e => {
        if (!ini) return; ini = null; o.pega = false; o.el.classList.remove('pega'); lixo.classList.remove('vis');
        if (!mexeu) { toque(o); poe(o); return; }
        if (lixo.classList.contains('em')) { lixo.classList.remove('em'); som('pop'); o.el.remove(); objs.splice(objs.indexOf(o), 1); guarda(); return; }
        if (o.tipo === 'bola') { const a = ult[0], b = ult.at(-1), dt = Math.max(16, b.t - a.t); o.vx = (b.x - a.x) / s / dt * 16; o.vy = (b.y - a.y) / s / dt * 16; }
        cai(o);
      };
      o.el.addEventListener('pointerup', solta); o.el.addEventListener('pointercancel', solta);
    }
    // física: cai com gravidade até o chão; se estiver em cima de um móvel de sentar, senta
    function cai(o) {
      const [c0, c1] = L.chao; let alvo = Math.max(c0 + 4, Math.min(c1, o.y));
      if (o.tipo === 'gente') {
        const m = objs.find(q => q.tipo === 'movel' && ASSENTO[q.look] != null && Math.abs(q.x - o.x) < q.h * q.ar * .42 && o.y > q.y - q.h - 10 && o.y < q.y + 6);
        if (m) { alvo = m.y - m.h * (1 - ASSENTO[m.look]) + 4; o.sobre = m.y; } else o.sobre = 0; // sobre = linha do móvel (para ficar na frente dele)
        if (o.y > alvo && !o.sobre) { o.y = alvo; poe(o); guarda(); return; } // soltou mais pra frente: só ajusta
      } else if (o.y > alvo) { o.y = alvo; poe(o); guarda(); return; }
      if (o.tipo === 'bola') { guarda(); return; }
      o.caindo = true; let v = 0, t0 = performance.now();
      const passo = now => { if (!o.caindo) return; const dt = Math.min(40, now - t0) / 16; t0 = now; v += 1.6 * dt; o.y += v * dt;
        if (o.y >= alvo) { o.y = alvo; o.caindo = false; poe(o); o.el.classList.remove('pula'); void o.el.offsetWidth; o.el.classList.add('pula'); som('pop'); guarda(); return; }
        poe(o); requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
    // ---- o que já estava salvo; da 1ª vez, a casa já vem com alguns móveis e a família ----
    const salvo = D.lugares[k];
    if (salvo) for (const d of salvo) { if (d.tipo === 'gente' && d.pid && !D.familia.find(p => p.id === d.pid)) continue; cria(d); }
    else {
      if (k === 'casa') for (const [look, x, y] of [['geladeira', 110, 560], ['fogao', 250, 580], ['sofa', 700, 600], ['tv', 860, 560], ['tapete', 760, 625], ['cama', 1280, 615], ['planta', 520, 560]]) { const M = MOVEIS.find(m => m.k === look); cria({ tipo: 'movel', look, h: M.h, x, y }); }
      if (k !== 'casa') { const am = ['menino2', 'menina3', 'menino3', 'menina1'], xs = [520, 640, 900, 1020]; am.forEach((a, i) => cria({ tipo: 'gente', look: a, nome: sorte(['Amigo', 'Amiga']).replace('Amigo', a.startsWith('menina') ? 'Amiga' : 'Amigo'), h: ALT[a], x: xs[i], y: L.chao[0] + 50 + (i % 2) * 40 })); }
      const XS = k === 'casa' ? [330, 450, 560, 990, 1090, 1180, 400, 520, 1010, 1130] : [300, 400, 1150, 1250, 350, 1200, 450, 1100, 250, 1300]; // lugares livres (sem móvel na frente)
      D.familia.forEach((p, i) => cria({ tipo: 'gente', look: p.look, pid: p.id, nome: p.nome, h: ALT[p.look], x: XS[i % XS.length], y: L.chao[0] + 110 + (i % 2) * 40 }));
      guarda();
    }
    // família nova que ainda não está neste lugar
    for (const p of D.familia) if (!objs.find(o => o.pid === p.id) && !(salvo || []).find(o => o.pid === p.id)) cria({ tipo: 'gente', look: p.look, pid: p.id, nome: p.nome, h: ALT[p.look], x: 300 + Math.random() * 600, y: L.chao[0] + 80 });
    if (k === 'quadra') criaBola();
    ajusta(); addEventListener('resize', ajusta);
    cena.scrollLeft = (BGW * s - innerWidth) / 2;

    // ---- bola (quadra): chuta arrastando e soltando; gol nas traves das pontas ----
    function criaBola() {
      const b = cria({ tipo: 'bola', look: 'bola', h: 46, x: BGW / 2, y: L.chao[0] + 40 });
      b.el.style.backgroundImage = 'none'; b.ar = 1; b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0;
      b.el.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#3b2616" stroke-width="6"/><path d="M50 30 L66 42 L60 61 L40 61 L34 42 Z" fill="#3b2616"/><path d="M50 30 L50 6 M66 42 L90 36 M60 61 L74 84 M40 61 L26 84 M34 42 L10 36" stroke="#3b2616" stroke-width="5"/></svg>';
      let t0 = performance.now(), rot = 0, gol = 0;
      const anda = now => {
        const dt = Math.min(40, now - t0) / 16; t0 = now;
        if (!b.pega && (Math.abs(b.vx) > .05 || Math.abs(b.vy) > .05 || b.z > 0)) {
          b.x += b.vx * dt; b.y += b.vy * .35 * dt; b.vx *= Math.pow(.975, dt); b.vy *= Math.pow(.9, dt);
          b.vz -= .9 * dt; b.z = Math.max(0, b.z + b.vz * dt); if (b.z === 0 && b.vz < -2) b.vz = -b.vz * .45; else if (b.z === 0) b.vz = 0;
          const [c0, c1] = L.chao; if (b.y < c0 + 6) { b.y = c0 + 6; b.vy = -b.vy * .6; } if (b.y > c1) { b.y = c1; b.vy = -b.vy * .6; }
          // gol: passou da linha das traves (x < 95 ou x > BGW-95) na altura do gol
          if (!gol && (b.x < 95 || b.x > BGW - 95)) { gol = 1; som('win'); fala(sorte(['Goooool!', 'Que golaço!', 'Gol!'])); const r = b.el.getBoundingClientRect(); brilho(r.left, r.top, raiz, 10); objs.filter(o => o.tipo === 'gente').forEach(o => { o.el.classList.remove('pula'); void o.el.offsetWidth; o.el.classList.add('pula'); }); setTimeout(() => { b.x = BGW / 2; b.y = L.chao[0] + 40; b.vx = b.vy = 0; gol = 0; poe(b); }, 1800); }
          if (b.x < 30 || b.x > BGW - 30) { b.x = Math.max(30, Math.min(BGW - 30, b.x)); b.vx = -b.vx * .5; }
          rot += b.vx * dt * 4;
          poe(b); b.el.style.translate = `0 ${-b.z * s}px`; b.el.firstChild.style.transform = `rotate(${rot}deg)`;
          // personagem que encosta empurra a bola
        }
        for (const o of objs) if (o.tipo === 'gente' && !b.pega && Math.abs(o.x - b.x) < 40 && Math.abs(o.y - b.y) < 30 && o.pega) { b.vx = (b.x - o.x >= 0 ? 1 : -1) * 14; b.vz = 9; som('pop'); }
        rafBola = requestAnimationFrame(anda);
      };
      b.el.addEventListener('pointerup', () => { if (Math.hypot(b.vx, b.vy) > 1) b.vz = Math.min(14, Math.hypot(b.vx, b.vy) * .5); });
      rafBola = requestAnimationFrame(anda);
    }

    // ---- topo e bandeja ----
    const topo = el('div', 'mh-topo', tela);
    const volta = el('button', 'mh-bt', topo); volta.textContent = '⬅ Meu Mundo'; volta.onclick = () => { som('pop'); removeEventListener('resize', ajusta); mostraMeuMundo(false); };
    el('div', 'mh-tit', tela).textContent = L.nome;
    const band = el('div', 'mh-bandeja', tela), abas = el('div', 'mh-abas', band), itens = el('div', 'mh-itens fechada', band);
    const NOMEABA = { familia: '👨‍👩‍👧 Família', moveis: '🛋️ Móveis', amigos: '🧒 Amigos', bola: '⚽ Bola' };
    let abaOn = null;
    const centro = () => (cena.scrollLeft + innerWidth / 2) / s;
    function mostraAba(a) {
      itens.innerHTML = ''; if (abaOn === a) { abaOn = null; itens.classList.add('fechada'); [...abas.children].forEach(c => c.classList.remove('on')); return; }
      abaOn = a; itens.classList.remove('fechada'); [...abas.children].forEach(c => c.classList.toggle('on', c.dataset.a === a));
      const add = (img, rot, fn) => { const it = el('button', 'mh-it', itens); it.style.backgroundImage = `url(${IMGM}obj_mh_${img}.webp)`; el('small', '', it).textContent = rot; it.onclick = () => { som('pop'); fn(); }; };
      if (a === 'familia') {
        for (const p of D.familia) add(p.look, p.nome, () => { const o = objs.find(q => q.pid === p.id); if (o) { o.x = centro(); o.y = L.chao[0] - 120; poe(o); cai(o); toque(o); } else { const n = cria({ tipo: 'gente', look: p.look, pid: p.id, nome: p.nome, h: ALT[p.look], x: centro(), y: L.chao[0] - 120 }); cai(n); } });
        const mais = el('button', 'mh-it mais', itens); mais.textContent = '+'; el('small', '', mais).textContent = 'Criar'; mais.onclick = () => { som('pop'); estudio(() => abreLugar(k)); };
        if (!D.familia.length) fala('Toque no mais para criar a sua família!');
      }
      if (a === 'moveis') for (const M of MOVEIS) add(M.k, M.nome, () => { const n = cria({ tipo: 'movel', look: M.k, h: M.h, x: centro() + Math.random() * 80 - 40, y: L.chao[0] - 160 }); cai(n); });
      if (a === 'amigos') for (const look of ['menino1', 'menino2', 'menino3', 'menina1', 'menina2', 'menina3', 'adolescente']) add(look, look.startsWith('menina') ? 'Amiga' : 'Amigo', () => { const n = cria({ tipo: 'gente', look, nome: look.startsWith('menina') ? 'Amiga' : 'Amigo', h: ALT[look], x: centro(), y: L.chao[0] - 120 }); cai(n); });
      if (a === 'bola') { const b = objs.find(o => o.tipo === 'bola'); if (b) { b.x = centro(); b.y = L.chao[0] + 40; b.vx = b.vy = 0; poe(b); } }
    }
    for (const a of L.abas) { const b = el('button', 'mh-aba', abas); b.dataset.a = a; b.textContent = NOMEABA[a]; b.onclick = () => { som('pop'); mostraAba(a); }; }
  }

  // abrir direto pelo link: ?minha=1 (mapa) ou ?minha=casa|escola|quadra
  const q = new URLSearchParams(location.search).get('minha');
  if (q) addEventListener('load', () => setTimeout(() => { $m('#start') && ($m('#start').hidden = true); mapaHist.hidden = true; raiz.hidden = false; if (LUGARES[q]) abreLugar(q); else mostraMeuMundo(true); }, 300));
})();
