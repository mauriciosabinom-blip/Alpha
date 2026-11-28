/* =========================================================
   INSTALAR — igual ao Refrão: aviso no topo, botão e passo a passo
   (Android/computador instala direto; iPhone e navegadores de apps têm guia)
   ========================================================= */
const INSTALL = (() => {
  const $ = s => document.querySelector(s);
  let deferred = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const inFrame = (() => { try { return window.top !== window.self; } catch { return true; } })();
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const inApp = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\/|TikTok|Snapchat|LinkedInApp/i.test(ua);
  const iosSafari = ios && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua) && !inApp;
  const android = /Android/i.test(ua);
  const KEY = 'caminhada.banner';

  function guide() {
    if (inApp) return { t: 'Abra no navegador', time: 'É rapidinho', s: [['Toque nos <b>três pontinhos</b> (⋯ ou ⋮)', 'Fica no canto de cima da tela.'], ['Escolha <b>Abrir no navegador</b>', ios ? 'Ele vai abrir no Safari.' : 'Ele vai abrir no Chrome.'], ['Depois toque em <b>Instalar</b>', 'Ou copie o link abaixo e cole no navegador.']], copy: true };
    if (ios && !iosSafari) return { t: 'Instalar no iPhone', time: 'Abra no Safari primeiro', s: [['Copie o link abaixo', ''], ['Abra o <b>Safari</b> e cole o link', 'No iPhone, só o Safari instala apps assim.'], ['Toque em <b>Compartilhar</b> → <b>Adicionar à Tela de Início</b>', '']], copy: true };
    if (ios) return { t: 'Instalar no iPhone', time: 'leva 10 segundos', s: [['Toque em <b>Compartilhar</b>', 'O quadrado com a setinha para cima, embaixo da tela.'], ['Escolha <b>Adicionar à Tela de Início</b>', 'Se não aparecer, role a lista para baixo.'], ['Toque em <b>Adicionar</b>', 'Pronto! Abra pelo novo ícone da Caminhada.']] };
    if (android) return { t: 'Instalar no Android', time: 'leva 10 segundos', s: [['Toque nos <b>três pontinhos ⋮</b>', 'No canto de cima, à direita do Chrome.'], ['Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>', ''], ['Confirme', 'Pronto! Abra pelo novo ícone da Caminhada.']] };
    return { t: 'Instalar no computador', time: 'leva 10 segundos', s: [['Clique no ícone de <b>instalar</b> na barra de endereço', 'Ou no menu do navegador → "Instalar A Grande Caminhada".'], ['Confirme', 'O app abre numa janela própria.']] };
  }
  function openGuide() {
    const g = guide();
    $('#ins-title').textContent = g.t; $('#ins-time').textContent = g.time;
    $('#ins-steps').innerHTML = g.s.map(([t, d], i) => `<li><span class="n">${i + 1}</span><div><p>${t}</p>${d ? `<small>${d}</small>` : ''}</div></li>`).join('');
    $('#ins-copy').hidden = !g.copy;
    const w = $('#install-wrap'); w.hidden = false; requestAnimationFrame(() => w.classList.add('open'));
  }
  function closeGuide() { const w = $('#install-wrap'); w.classList.remove('open'); setTimeout(() => { w.hidden = true; }, 260); }
  async function install() {
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice.catch(() => null); deferred = null; if (r?.outcome === 'accepted') hideAll(); return; }
    openGuide();
  }
  function hideAll() { $('#install').hidden = true; $('#ibanner').hidden = true; }
  function showBanner() {
    let last = 0; try { last = +localStorage.getItem(KEY) || 0; } catch { }
    if (Date.now() - last > 3 * 864e5) $('#ibanner').hidden = false;
  }
  function init() {
    if ('serviceWorker' in navigator && !inFrame && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
    if (standalone() || inFrame) return hideAll();
    $('#install').hidden = false; showBanner();
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
    window.addEventListener('appinstalled', () => { deferred = null; hideAll(); closeGuide(); });
    $('#install').onclick = install; $('#ib-go').onclick = install;
    $('#ib-x').onclick = () => { $('#ibanner').hidden = true; try { localStorage.setItem(KEY, Date.now()); } catch { } };
    $('#ins-close').onclick = closeGuide; $('#ins-ok').onclick = closeGuide;
    $('#ins-copy').onclick = async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); $('#ins-copy').textContent = 'Link copiado!'; } catch { $('#ins-copy').textContent = location.href.split('#')[0]; } };
    $('#install-wrap').addEventListener('click', e => { if (e.target.id === 'install-wrap') closeGuide(); });
  }
  return { init };
})();
INSTALL.init();
