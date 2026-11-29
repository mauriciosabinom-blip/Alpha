/* Refrão — notificações de mensagem nova.
 * App fechado/tela bloqueada: notificação do sistema com o toque padrão do aparelho
 * (enviada pela função "notify" do Supabase — ver notify.ts e supabase.sql).
 * App aberto: um jingle musical curto (3 notas), gerado aqui mesmo, sem arquivo de áudio.
 * No iPhone/iPad, notificação de app web só funciona com o Refrão aberto pelo ícone
 * da Tela de Início (iOS 16.4+). Usa de app.js: sb, CFG, $, toast, getSession; Social. */
'use strict';

const Push = (() => {
  const FN = CFG.supabaseUrl ? CFG.supabaseUrl.replace(/\/$/, '') + '/functions/v1/notify' : null;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(navigator.userAgent);
  const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
  // silenciar: tira este aparelho da lista do servidor (para de chegar aviso) e corta o som dentro do app.
  // O aparelho continua inscrito no navegador, então reativar é instantâneo, sem pedir permissão de novo.
  const muteKey = () => `refrao.mute:${getSession()?.handle || ''}`;
  const muted = () => localStorage.getItem(muteKey()) === '1';
  async function currentSub() { try { const r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); } catch (e) { return null; } }

  // 'on' | 'off' | 'denied' | 'install' (iPhone fora do ícone) | 'unsupported' | 'nologin'
  async function state() {
    if (!sb || !getSession()) return 'nologin';
    if (isIOS && !standalone()) return 'install';
    if (!supported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'denied';
    return (Notification.permission === 'granted' && await currentSub()) ? 'on' : 'off';
  }
  const TEXT = {
    on: '✅ Ativadas — você recebe aviso de mensagem nova e, nos dias em que ainda não estudou, um lembrete para cantar.',
    off: 'Receba um aviso no celular quando chegar mensagem, mesmo com o app fechado.',
    denied: isAndroid
      ? '🚫 Bloqueadas. Para ativar: toque no cadeado 🔒 ao lado do endereço (ou ⋮ → Configurações do site) → Notificações → Permitir. Se instalou o app: Configurações do Android → Apps → Refrão → Notificações.'
      : isIOS ? '🚫 Bloqueadas nos ajustes do aparelho. Para ativar: Ajustes do iPhone → Notificações → Refrão.'
      : '🚫 Bloqueadas neste navegador. Clique no cadeado 🔒 ao lado do endereço e permita as notificações.',
    install: '📲 No iPhone/iPad, os avisos só funcionam com o Refrão instalado: toque em Compartilhar ⬆️ → “Adicionar à Tela de Início”, abra pelo ícone e entre na sua conta.',
    unsupported: isIOS ? 'Este aparelho não recebe notificações. No iPhone/iPad, use iOS 16.4 ou mais novo e o Refrão pelo ícone da Tela de Início.'
      : 'Este navegador não recebe notificações. No Android, use o Chrome (ou o app instalado).',
    nologin: ''
  };
  const BELL = '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>';
  const icon = m => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${BELL}${m ? '<path d="M3 3l18 18"/>' : ''}</svg>`;
  // sininhos discretos (tela inicial e tela de amigos): mesmo estado nos dois
  function renderMute() {
    const m = muted();
    document.querySelectorAll('[data-mute]').forEach(b => {
      b.innerHTML = icon(m);
      b.classList.toggle('on', m);
      b.title = b.ariaLabel = m ? 'Notificações silenciadas — toque para reativar' : 'Silenciar notificações';
    });
  }
  async function toggleMute() {
    if (!muted()) {
      localStorage.setItem(muteKey(), '1'); renderMute();
      const sub = await currentSub();
      if (sub && sb) { try { await sb.rpc('delete_push_subscription', { p_endpoint: sub.endpoint }); } catch (e) {} }
      toast('🔕 Notificações silenciadas', 2500);
    } else {
      localStorage.removeItem(muteKey()); renderMute();
      const sub = await currentSub();
      if (sub && sb && Notification.permission === 'granted') {
        const j = sub.toJSON();
        try { await sb.rpc('save_push_subscription', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }); } catch (e) {}
      }
      toast('🔔 Notificações de volta', 2500);
    }
    render();
  }
  async function render() {
    renderMute();
    const st = await state();
    if (st === 'on' && muted()) {
      $('pushBox').classList.remove('hidden'); $('pushBanner').classList.add('hidden');
      $('pushStatus').textContent = '🔕 Silenciadas neste aparelho (toque no 🔕 pequeno na tela de amigos para reativar).';
      $('pushBtn').classList.remove('hidden'); $('pushBtn').textContent = '🔔 Reativar avisos';
      return st;
    }
    $('pushBox').classList.toggle('hidden', st === 'nologin');
    $('pushStatus').textContent = TEXT[st];
    $('pushBtn').classList.toggle('hidden', !(st === 'on' || st === 'off'));
    $('pushBtn').textContent = st === 'on' ? '🔕 Desativar avisos' : '🔔 Ativar avisos de mensagem';
    // convite discreto na tela de amigos enquanto não estiver ativado
    $('pushBanner').classList.toggle('hidden', !(st === 'off' || st === 'install'));
    $('pushBannerText').textContent = st === 'install' ? 'Quer ser avisado de mensagens novas? Instale o Refrão na Tela de Início.' : 'Quer ser avisado quando chegar mensagem?';
    $('pushBannerBtn').textContent = st === 'install' ? 'Como instalar' : '🔔 Ativar';
    return st;
  }
  async function enable() {
    localStorage.removeItem(muteKey());
    const st = await state();
    if (st === 'install' || st === 'unsupported' || st === 'denied') { toast(TEXT[st], 7000); return; }
    // pedir permissão precisa ser direto no toque
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Sem permissão, não dá para avisar. Dá para mudar depois nos Ajustes do aparelho.', 5000); return render(); }
    try {
      const { publicKey } = await (await fetch(FN)).json();
      if (!publicKey) throw new Error('sem chave');
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(publicKey) });
      const j = sub.toJSON();
      const { error } = await sb.rpc('save_push_subscription', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
      if (error) throw error;
      toast('🔔 Pronto! Você vai ser avisado quando chegar mensagem.', 4000);
    } catch (e) {
      toast('Não consegui ativar os avisos agora. Verifique a internet e tente de novo.', 5000);
    }
    render();
  }
  async function disable() {
    const sub = await currentSub();
    if (sub) { try { await sb.rpc('delete_push_subscription', { p_endpoint: sub.endpoint }); } catch (e) {} try { await sub.unsubscribe(); } catch (e) {} }
    toast('🔕 Avisos de mensagem desativados'); render();
  }
  // ao sair da conta: este aparelho para de receber avisos dela
  async function forget() { const sub = await currentSub(); if (sub && sb) { try { await sb.rpc('delete_push_subscription', { p_endpoint: sub.endpoint }); } catch (e) {} } }

  /* ---------- jingle musical (app aberto) ---------- */
  let ac = null;
  const unlock = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
  document.addEventListener('pointerdown', unlock, { passive: true });
  function chime() {
    if (muted()) return;
    if (window.ChatPlus) return ChatPlus.playTone();
    if (!ac || ac.state !== 'running') return;
    const t0 = ac.currentTime + 0.02;
    // dó – mi – sol (oitava acima), como um acorde arpejado
    [[523.25, 0], [659.25, 0.11], [1046.5, 0.22]].forEach(([f, dt]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + dt); g.gain.linearRampToValueAtTime(0.18, t0 + dt + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dt + 0.5);
      o.connect(g).connect(ac.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.55);
    });
    navigator.vibrate?.(30);
  }

  /* ---------- abrir a conversa ao tocar na notificação ---------- */
  async function openChatWhenReady(id) {
    for (let i = 0; i < 40 && !window.Social?.me; i++) await new Promise(r => setTimeout(r, 250));
    if (!window.Social?.me) return;
    await Social.refresh().catch(() => {});
    Social.openChat(id);
  }
  async function openSocialWhenReady() {
    for (let i = 0; i < 40 && !window.Social?.me; i++) await new Promise(r => setTimeout(r, 250));
    if (window.Social?.me) Social.openSocial();
  }
  navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.openChat) openChatWhenReady(e.data.openChat); if (e.data?.openSocial) openSocialWhenReady(); });
  const qs = new URLSearchParams(location.search), startChat = qs.get('chat'), startSocial = qs.has('social');
  if (startChat || startSocial) history.replaceState(null, '', location.pathname);
  if (startChat && getSession()) openChatWhenReady(startChat);
  else if (startSocial && getSession()) openSocialWhenReady();
  // ao abrir o app, limpa o número do ícone e as notificações já vistas
  const clearBadge = () => { if (document.hidden) return; navigator.clearAppBadge?.().catch(() => {}); navigator.serviceWorker?.ready.then(r => r.getNotifications()).then(ns => ns.forEach(n => n.close())).catch(() => {}); };
  document.addEventListener('visibilitychange', clearBadge); clearBadge();

  /* ---------- convite (tela nossa antes da janela do iPhone, que só pode aparecer uma vez) ----------
   * 'start': logo depois de criar a conta / primeiro acesso nesta versão
   * 'friend': de novo, uma única vez, ao fazer o primeiro amigo — se antes a pessoa disse "Agora não" */
  const askKey = r => `refrao.notifAsk:${getSession()?.handle}:${r}`;
  async function maybeAsk(reason) {
    if (!sb || !getSession() || localStorage.getItem(askKey(reason))) return;
    if (reason === 'friend' && !localStorage.getItem(askKey('start'))) return;
    if ((typeof session !== 'undefined' && session) || !$('karaoke').classList.contains('hidden')) { setTimeout(() => maybeAsk(reason), 4000); return; } // não atrapalha o estudo
    const st = await state();
    if (st !== 'off' && st !== 'install') return;
    localStorage.setItem(askKey(reason), String(Date.now()));
    const install = st === 'install';
    $('notifIcon').textContent = install ? '📲' : '🔔🎵';
    $('notifTitle').textContent = install ? 'Instale o Refrão no seu iPhone' : reason === 'friend' ? 'Seu amigo pode te chamar!' : 'Quer ser avisado das mensagens?';
    $('notifText').textContent = install
      ? 'Assim ele vira um app de verdade na sua tela e pode te avisar quando chegar mensagem.'
      : 'Quando um amigo te mandar mensagem ou te chamar para cantar, o Refrão te avisa — mesmo com o app fechado.';
    $('notifSteps').classList.add('hidden');
    $('notifYes').textContent = install ? '📲 Mostrar como instalar' : '🔔 Ativar avisos';
    $('notifNo').classList.remove('hidden');
    $('notifSheet').dataset.mode = install ? 'install' : 'ask';
    $('notifSheet').classList.remove('hidden');
  }
  $('notifYes').onclick = () => { $('notifSheet').classList.add('hidden'); if ($('notifSheet').dataset.mode === 'ask') enable(); else install(); };
  $('notifNo').onclick = () => { $('notifSheet').classList.add('hidden'); toast('Tudo bem! Dá para ativar depois em ⚙️ Ajustes.', 3500); };

  /* ---------- instalar o app ----------
   * Android/Chrome: o próprio navegador oferece "Instalar app" (beforeinstallprompt).
   * iPhone/iPad: só pelo Safari → Compartilhar → Adicionar à Tela de Início (mostramos o passo a passo). */
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstall(); });
  window.addEventListener('appinstalled', () => { installEvt = null; renderInstall(); toast('📲 Refrão instalado! Abra pelo ícone na sua tela.', 4500); });
  // navegador de dentro de outro app (Instagram, Facebook, TikTok…): não instala, precisa abrir no Safari/Chrome
  const inApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|Snapchat|Pinterest|LinkedInApp/i.test(navigator.userAgent);
  const isIPad = /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const canInstall = () => !standalone() && (!!installEvt || isIOS || isAndroid);
  const DISMISS = 'refrao.installDismiss';
  function renderInstall() {
    $('installBox')?.classList.toggle('hidden', !canInstall());
    const snoozed = Date.now() - Number(localStorage.getItem(DISMISS) || 0) < 5 * 864e5; // "agora não" vale 5 dias
    $('installBar')?.classList.toggle('hidden', !canInstall() || snoozed);
  }
  async function install() {
    if (installEvt) { // Android/Chrome: um toque abre a confirmação do próprio celular
      installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null);
      if (r?.outcome === 'accepted') installEvt = null; renderInstall(); return;
    }
    openGuide(inApp ? 'inapp' : isIOS ? 'ios' : 'android');
  }
  /* ---------- guia passo a passo ---------- */
  let gKind = 'ios', gStep = 0, seqTimer = 0;
  // Safari 26 (iOS 26): endereço embaixo e "Compartilhar" dentro do menu ⋯ do canto de baixo à direita.
  // Safari 18 ou antes: botão Compartilhar no meio da barra de baixo. (O iOS 26 congela o "iPhone OS 18_x" no navegador; a versão do Safari é que conta.)
  const safariVer = Number((navigator.userAgent.match(/Version\/(\d+)/) || [])[1] || 0);
  const newSafari = isIOS && (safariVer >= 26 || !/Version\//.test(navigator.userAgent));
  function openGuide(kind) {
    gKind = kind; gStep = 0;
    document.querySelectorAll('#installGuide .ig-browser').forEach(b => b.textContent = isIOS ? 'Safari' : 'Chrome');
    // mostra só os passos do Safari deste aparelho
    document.querySelectorAll('#igSeq li[data-v]').forEach(li => li.classList.toggle('hidden', (li.dataset.v === 'new') !== (newSafari && !isIPad)));
    if (isIPad) document.querySelectorAll('#igSeq .ig-where2').forEach(e => e.textContent = 'no canto de cima, à direita');
    const g = $('installGuide');
    g.classList.toggle('ipad', isIPad); g.classList.toggle('new-safari', newSafari && !isIPad); g.classList.toggle('top', kind === 'ios');
    g.classList.remove('hidden'); showStep();
    // "vídeo" em repetição: destaca um passo de cada vez e a seta acompanha o 1º passo
    clearInterval(seqTimer);
    if (kind === 'ios') {
      const items = () => [...document.querySelectorAll('#igSeq li:not(.hidden)')];
      let i = 0; const tick = () => { items().forEach((li, j) => li.classList.toggle('cur', j === i)); $('igArrow').classList.toggle('hidden', i !== 0); i = (i + 1) % items().length; };
      tick(); seqTimer = setInterval(tick, 2200);
    }
  }
  function steps() { return [...document.querySelectorAll(`#installGuide .ig-step[data-g="${gKind}"]`)]; }
  function showStep() {
    const all = steps();
    document.querySelectorAll('#installGuide .ig-step').forEach(s => s.classList.remove('on'));
    all[gStep]?.classList.add('on');
    $('igDots').innerHTML = all.length > 1 ? all.map((_, i) => `<i class="${i === gStep ? 'on' : ''}"></i>`).join('') : '';
    $('igNext').textContent = gStep < all.length - 1 ? 'Próximo' : 'Entendi';
    // seta piscando apontando para onde tocar no navegador (só no 1º passo do iPhone)
    if (gKind !== 'ios') $('igArrow').classList.add('hidden');
  }
  const closeGuide = () => { clearInterval(seqTimer); $('installGuide').classList.add('hidden'); };
  $('igNext').onclick = () => { if (gStep < steps().length - 1) { gStep++; showStep(); } else closeGuide(); };
  $('igClose').onclick = closeGuide;
  $('igCopy').onclick = async () => {
    const url = location.origin + location.pathname;
    try { await navigator.clipboard.writeText(url); toast('🔗 Link copiado! Cole no ' + (isIOS ? 'Safari' : 'Chrome') + '.', 4000); }
    catch (e) { prompt('Copie o link:', url); }
  };
  if ($('installBtn')) $('installBtn').onclick = install;
  $('installBarBtn').onclick = install;
  $('installBarX').onclick = () => { localStorage.setItem(DISMISS, String(Date.now())); renderInstall(); toast('Tudo bem! Dá para instalar depois em ⚙️ Ajustes.', 3500); };
  renderInstall();

  $('pushBtn').onclick = async () => (muted() ? toggleMute() : (await state()) === 'on' ? disable() : enable());
  document.querySelectorAll('[data-mute]').forEach(b => b.onclick = toggleMute);
  renderMute();
  $('pushBannerBtn').onclick = enable;
  return { render, enable, forget, chime, state, muted, toggleMute, maybeAsk, install, openGuide, isAndroid, isIOS };
})();
window.Push = Push;
Push.render();
