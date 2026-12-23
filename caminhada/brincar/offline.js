/* JOGAR SEM INTERNET (23/12/2026): botão dos Ajustes que baixa o jogo inteiro no idioma escolhido. Quem guarda é o sw.js.
   A lista de arquivos é offline.json, feita por tools/offline_lista.mjs (rodar sempre que entrar ou mudar imagem). As vozes vêm do
   falas.json, então gravação nova entra sozinha. No computador de desenvolvimento só liga com ?sw=1, para não atrapalhar os testes. */
const OFFLINE = (() => {
  const local = /^(localhost|127\.)/.test(location.hostname), pode = 'serviceWorker' in navigator && 'caches' in window && (!local || /[?&]sw=1/.test(location.search));
  const CACHE = 'brincar-jogo', MARCA = 'brincar.offline', $q = s => document.querySelector(s);
  let rodando = false, parar = false;
  const le = () => { try { return JSON.parse(localStorage.getItem(MARCA)) || {}; } catch { return {}; } };
  const jota = u => fetch(u, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  // tudo o que o jogo usa no idioma: { caminho: resumo } + tamanho
  async function lista(lang) {
    const L = await jota('offline.json'), f = {}; let bytes = 0;
    for (const p in L.arquivos) { const [n, h] = L.arquivos[p]; f[p] = [n, h]; }
    const dir = lang === 'pt' ? 'audio/' : `audio/${lang}/`, falas = await jota(dir + 'falas.json');
    for (const m of new Set(Object.values(falas))) f[dir + m] = [L.voz[lang] || 25000, 'a'];
    for (const p in f) bytes += f[p][0];
    return { f, bytes };
  }
  async function faltam(f) {
    const c = await caches.open(CACHE), tem = new Map(), raiz = new URL('./', location.href).href, m = le().arq || {};
    for (const r of await c.keys()) tem.set(r.url, 1);
    return Object.keys(f).filter(p => !tem.has(new URL(p, raiz).href) || m[p] !== f[p][1]);
  }
  const controle = async () => { await navigator.serviceWorker.ready; for (let i = 0; i < 50 && !navigator.serviceWorker.controller; i++) await new Promise(r => setTimeout(r, 100)); if (!navigator.serviceWorker.controller) throw new Error('sem controle'); };
  async function baixa(lang, quieto) {
    if (rodando) return; rodando = true; parar = false; const t = quieto ? () => { } : tela;
    try {
      t('baixando', 0); await controle(); try { navigator.storage?.persist?.(); } catch { }
      const { f } = await lista(lang), falta = await faltam(f), marca = le(), arq = marca.arq || {}; let feitos = 0, erros = 0; const total = falta.length, fila = [...falta];
      // página, código e estilo pelo endereço exato que o jogo usa
      for (const u of ['./', 'manifest.json', ...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => e.src || e.href)]) await fetch(u).catch(() => { erros++; });
      const um = async () => { while (fila.length && !parar) { const p = fila.shift(); let ok = false;
        for (let i = 0; i < 3 && !ok && !parar; i++) { try { const r = await fetch(p + '?o=' + f[p][1]); ok = r.ok; if (ok) await r.arrayBuffer(); else if (r.status === 404) break; } catch { } if (!ok) await new Promise(r => setTimeout(r, 800 * (i + 1))); }
        if (ok) arq[p] = f[p][1]; else erros++; feitos++; t('baixando', feitos / total); if (feitos % 25 === 0) localStorage.setItem(MARCA, JSON.stringify({ ...marca, arq })); } };
      await Promise.all(Array.from({ length: 6 }, um));
      const falta2 = await faltamCom(f, arq), langs = new Set(marca.langs || []); if (!falta2 && !erros && !parar) langs.add(lang); else if (!quieto) langs.delete(lang);
      localStorage.setItem(MARCA, JSON.stringify({ arq, langs: [...langs] }));
      rodando = false; if (!quieto) t(langs.has(lang) ? 'pronto' : parar ? 'inicio' : 'erro');
    } catch (e) { console.info('offline:', e.message); rodando = false; t('erro'); }
  }
  async function faltamCom(f, arq) { localStorage.setItem(MARCA, JSON.stringify({ ...le(), arq })); return (await faltam(f)).length; }
  function tela(modo, k) {
    const b = $q('#offbaixa'), x = $q('#offapaga'), m = $q('#offmsg'), p = $q('#offbarra'); if (!b) return;
    p.hidden = modo !== 'baixando'; if (k != null) { p.firstElementChild.style.width = Math.round(k * 100) + '%'; $q('#offpct').textContent = Math.round(k * 100) + '%'; }
    $q('#offpct').hidden = modo !== 'baixando'; b.hidden = modo === 'pronto'; x.hidden = modo !== 'pronto'; b.dataset.modo = modo;
    b.textContent = modo === 'baixando' ? '✋ Parar' : modo === 'erro' ? '🔄 Continuar de onde parou' : '⬇️ Baixar o jogo';
    m.textContent = modo === 'pronto' ? '✅ Tudo pronto! Pode jogar sem internet.' : modo === 'baixando' ? 'Baixando… deixe esta tela aberta.' : modo === 'erro' ? 'A internet falhou. O que já baixou está guardado.' : 'Baixe uma vez e jogue sem internet, no carro ou no avião. São cerca de 50 MB: prefira o Wi-Fi.';
  }
  const estado = () => tela(rodando ? 'baixando' : (le().langs || []).includes(LANG) ? 'pronto' : 'inicio');
  function inicia() {
    if (!pode) { $q('#offbox')?.remove(); return; }
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { });
    $q('#offbaixa').onclick = e => { e.stopPropagation(); try { SFX.play('pop'); } catch { } if (rodando) { parar = true; return; } baixa(LANG); };
    $q('#offapaga').onclick = async e => { e.stopPropagation(); try { SFX.play('pop'); } catch { } await caches.delete(CACHE); localStorage.removeItem(MARCA); estado(); };
    // já baixado: a cada abertura com internet, busca em silêncio só o que mudou no jogo
    if (navigator.onLine) setTimeout(() => { for (const l of le().langs || []) if (l === LANG) baixa(l, true); }, 8000);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', inicia) : inicia();
  return { estado, baixa, lista, faltam };
})();
