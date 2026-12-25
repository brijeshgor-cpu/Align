// aligntoday.uk on Cloudflare (moved from GitHub Pages, 25 December 2026, after the repository went private).
// The site's files live in Workers KV (FILES, uploaded by upload.mjs); this Worker serves them like GitHub Pages did:
// "/" and "/folder/" serve that folder's index.html (no /index.html → / redirect, so the service worker's cached
// index.html keeps working offline), http and www go to https://aligntoday.uk, video answers byte ranges (Safari),
// and responses are kept in Cloudflare's edge cache to save KV reads (upload.mjs purges it after each upload).
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', ico: 'image/x-icon', xml: 'application/xml' }
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url)
    if (url.hostname === 'www.aligntoday.uk' || (url.protocol === 'http:' && url.hostname !== 'localhost')) {
      url.hostname = url.hostname.replace(/^www\./, ''); url.protocol = 'https:'; return Response.redirect(url.href, 301)
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 })
    let path = decodeURIComponent(url.pathname).replace(/^\/+/, '')
    if (path === '' || path.endsWith('/')) path += 'index.html'
    else if (!path.split('/').pop().includes('.')) { url.pathname += '/'; return Response.redirect(url.href, 301) }
    const range = req.headers.get('range')
    const cache = caches.default, key = new Request(url.origin + '/' + path + url.search)
    let res = await cache.match(key)
    if (!res) {
      const { value, metadata } = await env.FILES.getWithMetadata(path, { type: 'arrayBuffer' })
      if (value === null) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } })
      const ext = path.split('.').pop().toLowerCase()
      res = new Response(value, { headers: {
        'content-type': TYPES[ext] || 'application/octet-stream',
        'cache-control': path === 'sw.js' ? 'no-cache' : 'public, max-age=600',
        'etag': '"' + (metadata?.h || '') + '"', 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff' } })
      ctx.waitUntil(cache.put(key, res.clone()))
    }
    if (req.headers.get('if-none-match') && req.headers.get('if-none-match') === res.headers.get('etag')) return new Response(null, { status: 304, headers: res.headers })
    const m = range && /bytes=(\d*)-(\d*)/.exec(range)
    if (m) {
      const body = await res.arrayBuffer(), size = body.byteLength
      let from = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1])
      let to = m[1] === '' || m[2] === '' ? size - 1 : Math.min(size - 1, Number(m[2]))
      if (from >= size) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + size } })
      const h = new Headers(res.headers); h.set('content-range', `bytes ${from}-${to}/${size}`); h.set('content-length', String(to - from + 1))
      return new Response(req.method === 'HEAD' ? null : body.slice(from, to + 1), { status: 206, headers: h })
    }
    return req.method === 'HEAD' ? new Response(null, { headers: res.headers }) : res
  }
}
