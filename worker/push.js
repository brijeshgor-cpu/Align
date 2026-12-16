// Align reminders (roadmap R4): a Cloudflare Worker that stores Web Push subscriptions and sends each one a
// daily reminder at its chosen local time. Deployed as "align-push" (see worker/wrangler.toml).
// The push carries no payload, so nothing needs encrypting: the app's service worker shows the notification text.
// Secret: VAPID_PRIVATE (the private key as JWK JSON). KV: SUBS (one entry per subscription).
const ORIGINS = ['https://brijeshgor-cpu.github.io', 'http://localhost:8091']
const PUBLIC_KEY = 'BKMRFZXM0NFoelyUbyUWNAosWgSxJCzednl59nnylahmzWmncULA5IulJMW2_45LQyVryGagTBNIssNU20a8_IE'
const SUBJECT = 'https://brijeshgor-cpu.github.io/Align/'
const PUSH_HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const enc = s => new TextEncoder().encode(s)

async function vapidHeader(endpoint, env) {
  const aud = new URL(endpoint).origin
  const header = b64u(enc(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))
  const claims = b64u(enc(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })))
  const key = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_PRIVATE), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc(header + '.' + claims))
  return `vapid t=${header}.${claims}.${b64u(sig)}, k=${PUBLIC_KEY}`
}

async function send(endpoint, env) {
  const r = await fetch(endpoint, { method: 'POST', headers: { Authorization: await vapidHeader(endpoint, env), TTL: '3600', Urgency: 'normal', 'Content-Length': '0' } })
  return r.status
}

const keyFor = async endpoint => b64u(await crypto.subtle.digest('SHA-256', enc(endpoint))).slice(0, 32)

function localNow(tz) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]))
  return { day: `${parts.year}-${parts.month}-${parts.day}`, minutes: +parts.hour * 60 + +parts.minute }
}

function cors(req, res) {
  const o = req.headers.get('Origin')
  if (ORIGINS.includes(o)) { res.headers.set('Access-Control-Allow-Origin', o); res.headers.set('Vary', 'Origin') }
  res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  return res
}
const json = (req, data, status = 200) => cors(req, new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } }))

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return cors(req, new Response(null, { status: 204 }))
    const path = new URL(req.url).pathname
    if (req.method !== 'POST') return json(req, { ok: true, service: 'align-push' })
    let body
    try { body = await req.json() } catch { return json(req, { error: 'bad json' }, 400) }
    const endpoint = body?.subscription?.endpoint || body?.endpoint
    let host
    try { host = new URL(endpoint).hostname } catch { return json(req, { error: 'bad endpoint' }, 400) }
    if (!PUSH_HOSTS.test(host) || endpoint.length > 1000) return json(req, { error: 'unknown push service' }, 400)
    const key = await keyFor(endpoint)
    if (path === '/subscribe') {
      const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(body.time) ? body.time : '08:00'
      let tz = 'Europe/London'
      try { new Intl.DateTimeFormat('en', { timeZone: body.tz }); tz = body.tz } catch {}
      const days = Array.isArray(body.days) && body.days.every(d => Number.isInteger(d) && d >= 0 && d <= 6) ? [...new Set(body.days)] : [0, 1, 2, 3, 4, 5, 6]
      const old = await env.SUBS.get(key, 'json')
      await env.SUBS.put(key, JSON.stringify({ endpoint, time, tz, days, last: old?.last || '' }))
      return json(req, { ok: true, time, tz, days })
    }
    if (path === '/unsubscribe') { await env.SUBS.delete(key); return json(req, { ok: true }) }
    if (path === '/test') {
      if (!await env.SUBS.get(key)) return json(req, { error: 'not subscribed' }, 404)
      const status = await send(endpoint, env)
      return json(req, { ok: status < 300, status }, status < 300 ? 200 : 502)
    }
    return json(req, { error: 'not found' }, 404)
  },

  // Every 5 minutes: send each subscription its reminder once a day, within 15 minutes after its time.
  async scheduled(_event, env) {
    const list = await env.SUBS.list()
    for (const { name } of list.keys) {
      const sub = await env.SUBS.get(name, 'json')
      if (!sub) continue
      const now = localNow(sub.tz)
      const [h, m] = sub.time.split(':').map(Number)
      const due = now.minutes >= h * 60 + m && now.minutes < h * 60 + m + 15
      const weekday = new Date(now.day + 'T12:00:00Z').getUTCDay()
      if (!due || sub.last === now.day || !sub.days.includes(weekday)) continue
      const status = await send(sub.endpoint, env)
      if (status === 404 || status === 410) await env.SUBS.delete(name)
      else if (status < 300) await env.SUBS.put(name, JSON.stringify({ ...sub, last: now.day }))
    }
  }
}
