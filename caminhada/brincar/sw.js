/* JOGAR SEM INTERNET (23/12/2026, pedido do usuário: "temos que ter a opção da criança poder jogar offline também").
   Guarda no aparelho tudo o que o jogo abre. O botão dos Ajustes (offline.js) baixa o resto de uma vez.
   - uma cópia por arquivo (a chave é o caminho, sem o ?v=); o ?v= da cópia fica no cabeçalho x-wb-q
   - página, código e listas (html, js, css, json): sempre a versão nova quando há internet; a cópia é a reserva
   - imagens e vozes: a cópia primeiro, para abrir na hora; se o ?v= mudou, busca a nova
   NUNCA apagar caches de outro nome: a Caminhada e o Refrão moram no mesmo endereço. */
const CACHE = 'brincar-jogo', FONTES = 'brincar-fontes', ESPERA = 5000;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const base = self.registration.scope;
const chave = u => { const p = u.origin + u.pathname; return p === base + 'index.html' ? base : p; };
async function guarda(k, q, res) {
  const h = new Headers(res.headers); h.set('x-wb-q', q); h.delete('content-encoding'); h.delete('content-length');
  const b = await res.blob(); h.set('content-length', b.size);
  try { await (await caches.open(CACHE)).put(k, new Response(b, { headers: h })); } catch { } // aparelho sem espaço: joga pela rede
}
const busca = async (k, q, url, opts) => { const r = await fetch(url, opts); if (r.status === 200) await guarda(k, q, r.clone()); return r; };
// o <audio> do iPhone pede pedaços do arquivo (Range) e só aceita resposta 206
async function pedaco(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || ''); if (!m || res.status !== 200) return res;
  const b = await res.blob(), n = b.size; let a = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], z = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'content-type': res.headers.get('content-type') || 'audio/mpeg', 'content-range': `bytes ${a}-${z}/${n}`, 'content-length': z - a + 1, 'accept-ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith((async () => { const c = await caches.open(FONTES), r = await c.match(req.url); if (r) return r; const n = await fetch(req); if (n.ok) e.waitUntil(c.put(req.url, n.clone())); return n; })()); return;
  }
  if (!u.href.startsWith(base) || /_teste|\/sw\.js$/.test(u.pathname)) return;
  const k = chave(u), q = u.search.slice(1), novo = /^o=/.test(q);
  if (req.mode === 'navigate' && k !== base) return;
  const lista = req.mode === 'navigate' || /\.(js|css|json|html)$/.test(u.pathname);
  e.respondWith((async () => {
    const tem = await (await caches.open(CACHE)).match(k), qt = tem && tem.headers.get('x-wb-q');
    if (novo) return busca(k, q, req.url, { cache: 'no-cache' }); // pedido do botão de baixar: sempre da rede
    if (lista) {
      if (tem && q && qt === q && !/^v=\d{12,}$/.test(q)) return tem; // mesmo ?v= : é o mesmo arquivo
      const rede = busca(k, q, req.mode === 'navigate' ? base : req.url, { cache: 'no-cache' });
      if (!tem) return rede;
      e.waitUntil(rede.catch(() => { }));
      return Promise.race([rede.then(r => r.ok ? r : tem, () => tem), new Promise(r => setTimeout(r, ESPERA, tem))]);
    }
    if (tem) {
      const baixado = /^o=/.test(qt), igual = qt === q;
      if (baixado || igual || !q) { if (!baixado && !q || /\.mp3$/.test(k) && !igual) e.waitUntil(busca(k, q, req.url.split('#')[0]).catch(() => { })); return pedaco(req, tem); }
      try { const r = await busca(k, q, req.url); return r.ok ? pedaco(req, r) : tem; } catch { return pedaco(req, tem); }
    }
    return pedaco(req, await busca(k, q, req.url));
  })());
});
