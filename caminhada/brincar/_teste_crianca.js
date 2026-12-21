// "criança" robô: toca, arrasta e aperta tudo com eventos de ponteiro de verdade e confere as regras do jogo depois de cada gesto
window.crianca = async (n, semente, foco) => {
  let r = semente; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, el = a => a[Math.floor(R() * a.length)], z = ms => new Promise(k => setTimeout(k, ms));
  const erros = []; const oe = e => erros.push('JS ' + (e.message || e.reason && (e.reason.stack || e.reason.message) || e.reason)); addEventListener('error', oe); addEventListener('unhandledrejection', oe);
  const ev = (t, tipo, x, y) => t.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true, button: 0 }));
  const toca = async (x, y) => { const t = document.elementFromPoint(x, y); if (!t) return; ev(t, 'pointerdown', x, y); await z(10); ev(t, 'pointerup', x, y); t.click ? t.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })) : 0; return t; };
  const arrasta = async (x, y, X, Y) => { const t = document.elementFromPoint(x, y); if (!t) return; ev(t, 'pointerdown', x, y); for (let i = 1; i <= 6; i++) { ev(t, 'pointermove', x + (X - x) * i / 6, y + (Y - y) * i / 6); await z(12); } ev(t, 'pointerup', X, Y); };
  const log = [], conta = {}; const diz = m => { log.push(m); if (log.length > 5) log.shift(); };
  for (let i = 0; i < n; i++) { const M = window.__mh; if (!M || !document.querySelector('.mh-mundo')) { erros.push('sumiu a cena: ' + log.join(' > ')); break; }
    const W = innerWidth, H = innerHeight, cr = document.getElementById('mh-cr'), ed = document.querySelector('.mh-edita'); let a;
    if (cr) { const p = R(), bs = [...cr.querySelectorAll('button')].filter(b => b.offsetParent && !b.classList.contains('cr-volta')); a = 'criador'; if (p < .3 && cr.querySelector('.cr-pronto')) { a = 'salvar'; cr.querySelector('.cr-pronto').click(); await z(1250); } else if (p < .36) { a = 'voltar'; cr.querySelector('.cr-volta').click(); await z(60); } else if (bs.length) { const b = el(bs); if (!b.classList.contains('cr-pronto')) { a = 'cr:' + b.textContent.slice(0, 14); b.click(); } } await z(40); }
    else if (foco === 'moveis' && !ed && R() < .5) { a = 'lado moveis'; document.querySelector('[data-a=moveis]').click(); await z(40); }
    else { const p = R(); const gente = M.objs.filter(o => o.b).map(o => [o.x, o.y].join()).join('|');
      if (p < (foco ? .05 : .12)) { const b = el([...document.querySelectorAll('.mh-ladobt')].filter(b => b.offsetParent)); a = 'lado ' + b.dataset.a; b.click(); await z(60); }
      else if (p < (foco ? .3 : .22) && document.querySelector('.mh-painel.aberto')) { const b = el([...document.querySelectorAll('.mh-painel.aberto button, .mh-painel.aberto .mh-lapis')]); a = 'painel ' + b.textContent.slice(0, 16); if (M.objs.length < 170 || !b.classList.contains('mh-it')) b.click(); await z(80); }
      else if (p < (foco ? .32 : .27) && ed) { a = 'pronto'; document.querySelector('.mh-editbar button').click(); }
      else if (p < (foco ? .42 : .33) && ed && !document.querySelector('.mh-xis').hidden) { a = 'xis'; const q = M.objs.length; document.querySelector('.mh-xis').click(); if (M.objs.length !== q - 1) erros.push('xis não tirou'); }
      else if (p < (foco ? .47 : .4)) { a = 'rola'; M.cena.scrollLeft = R() * M.L.w * M.s; await z(20); }
      else if (p < .7) { const x = 90 + R() * (W - 100), y = 70 + R() * (H - 80); a = 'toca'; await toca(x, y); }
      else { const x = 90 + R() * (W - 100), y = 70 + R() * (H - 80); a = 'arrasta'; await arrasta(x, y, p > .95 ? W - 38 : R() * W, p > .95 ? 84 : R() * H); }
      if (ed && document.querySelector('.mh-edita') && /toca|arrasta/.test(a)) { await z(30); const g2 = M.objs.filter(o => o.b).map(o => !!o.alvo); if (g2.some(Boolean)) erros.push('pessoa andou no modo móveis: ' + log.join(' > ')); } }
    conta[a.split(' ')[0].split(':')[0]] = (conta[a.split(' ')[0].split(':')[0]] || 0) + 1; diz(a);
    if (i % 5 === 4 && !document.getElementById('mh-cr')) { await z(650); const O = window.__mh.objs; for (const o of O) { if (!isFinite(o.x) || !isFinite(o.y) || !isFinite(o.h) || !(o.ar > 0)) erros.push('posição inválida ' + (o.look || o.nome)); if (!o.el.isConnected) erros.push('objeto fantasma ' + (o.look || o.nome)); if (o.tipo === 'movel' && !o.pega && !o.caindo && (o.x < 0 || o.x > M.L.w || o.y > 645 || o.y < 100)) erros.push('móvel fora: ' + o.look + ' ' + o.x + ',' + o.y); if (o.em && !O.includes(o.em)) erros.push('sentado em móvel que não existe'); if (o.b && !o.em && !o.tw && !o.alvo && !o.caindo && !M.livre(o, o.x, o.y)) erros.push('pessoa dentro de móvel ' + o.nome + ' ' + (o.x | 0) + ',' + (o.y | 0) + ' [' + log.join(' > ') + ']'); }
      const ids = O.filter(o => o.pid).map(o => o.pid); if (new Set(ids).size !== ids.length) erros.push('personagem duplicado: ' + log.join(' > ')); if (O.length !== document.querySelectorAll('.mh-obj').length) erros.push('sobrou desenho na tela ' + O.length + '/' + document.querySelectorAll('.mh-obj').length); }
  }
  removeEventListener('error', oe); removeEventListener('unhandledrejection', oe); return { erros: [...new Set(erros)].slice(0, 12), total: erros.length, conta, objs: window.__mh.objs.length };
};
