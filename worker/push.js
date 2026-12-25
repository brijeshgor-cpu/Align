// Align reminders (roadmap R4): a Cloudflare Worker that stores Web Push subscriptions and sends each one a
// daily reminder at its chosen local time. Deployed as "align-push" (see worker/wrangler.toml).
// Pushes carry an encrypted payload (RFC 8291, aes128gcm) when the subscription's keys are stored: iOS can drop
// empty pushes (v21). Without keys it falls back to an empty push and the service worker's default text.
// Secret: VAPID_PRIVATE (the private key as JWK JSON). KV: SUBS (one entry per subscription).
const ORIGINS = ['https://aligntoday.uk', 'https://www.aligntoday.uk', 'https://brijeshgor-cpu.github.io', 'http://localhost:8091', 'capacitor://localhost']
const PUBLIC_KEY = 'BKMRFZXM0NFoelyUbyUWNAosWgSxJCzednl59nnylahmzWmncULA5IulJMW2_45LQyVryGagTBNIssNU20a8_IE'
const SUBJECT = 'https://aligntoday.uk/'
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

const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o }
async function hkdf(salt, ikm, info, bits) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, bits))
}
// RFC 8291 / 8188: one aes128gcm record.
async function encrypt(keys, text) {
  const ua = unb64u(keys.p256dh), auth = unb64u(keys.auth)
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey))
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256))
  const ikm = await hkdf(auth, shared, cat(enc('WebPush: info\0'), ua, as), 256)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const cek = await hkdf(salt, ikm, enc('Content-Encoding: aes128gcm\0'), 128)
  const nonce = await hkdf(salt, ikm, enc('Content-Encoding: nonce\0'), 96)
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt'])
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc(text), new Uint8Array([2]))))
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), as, ct)
}

async function send(sub, env, msg) {
  const headers = { Authorization: await vapidHeader(sub.endpoint, env), TTL: '3600', Urgency: 'high' }
  let body = null
  if (sub.keys?.p256dh && sub.keys?.auth) {
    body = await encrypt(sub.keys, JSON.stringify(msg || {}))
    Object.assign(headers, { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream' })
  } else headers['Content-Length'] = '0'
  const r = await fetch(sub.endpoint, { method: 'POST', headers, body })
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

// R8 (v28): end-to-end encrypted cloud backup. The app derives id and tok from the user's sync code and encrypts the
// data itself, so this only ever sees ciphertext. Records: ALIGN_SYNC[id] = {h: SHA-256(tok), t: version time, data}.
// put takes prev (the version the device merged into); a different stored version answers 409 so the device merges again.
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc(s)))].map(b => b.toString(16).padStart(2, '0')).join('')
async function sync(req, env, path, body) {
  const { id, tok } = body || {}
  if (!/^[0-9a-f]{64}$/.test(id) || !/^[0-9a-f]{64}$/.test(tok)) return json(req, { error: 'bad code' }, 400)
  const rec = await env.ALIGN_SYNC.get(id, 'json'), h = await hex(tok)
  if (rec && rec.h !== h) return json(req, { error: 'forbidden' }, 403)
  if (path === '/sync/get') return rec ? json(req, { t: rec.t, data: rec.data }) : json(req, { error: 'none' }, 404)
  if (path === '/sync/put') {
    if (typeof body.data !== 'string' || body.data.length > 2e6) return json(req, { error: 'bad data' }, 400)
    if (rec && body.prev !== rec.t) return json(req, { error: 'conflict', t: rec.t }, 409)
    const t = Date.now()
    await env.ALIGN_SYNC.put(id, JSON.stringify({ h, t, data: body.data }))
    return json(req, { ok: true, t })
  }
  if (path === '/sync/del') { if (rec) await env.ALIGN_SYNC.delete(id); return json(req, { ok: true }) }
  return json(req, { error: 'not found' }, 404)
}

// v84: anonymous usage counts (Workers Analytics Engine dataset align_usage). One data point per event: event, item
// (a routine/page key), phone type, app version; doubles: a count (steps, minutes) and seconds. No IP, no ID is stored.
const EVENTS = ['open', 'view', 'start', 'resume', 'done', 'quit', 'tap']
const PLATFORMS = ['ios-app', 'ios-web', 'android-app', 'android-web', 'desktop', 'ios-native']
function usage(req, env, b) {
  if (!ORIGINS.includes(req.headers.get('Origin'))) return json(req, { error: 'forbidden' }, 403)
  const item = typeof b?.i === 'string' ? b.i : ''
  if (!EVENTS.includes(b?.e) || !PLATFORMS.includes(b?.pl) || !/^[\w:.\- ]{0,40}$/.test(item) || !/^\d{1,4}$/.test(String(b?.v))) return json(req, { error: 'bad event' }, 400)
  const num = x => Number.isFinite(+x) ? Math.max(0, Math.min(100000, +x)) : 0
  env.USAGE?.writeDataPoint({ blobs: [b.e, item, b.pl, 'v' + b.v], doubles: [num(b.n), num(b.s)], indexes: [b.e] })
  return cors(req, new Response(null, { status: 204 }))
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return cors(req, new Response(null, { status: 204 }))
    const path = new URL(req.url).pathname
    if (req.method !== 'POST') return json(req, { ok: true, service: 'align-push' })
    let body
    try { body = await req.json() } catch { return json(req, { error: 'bad json' }, 400) }
    if (path.startsWith('/sync/')) return sync(req, env, path, body)
    if (path === '/u') return usage(req, env, body)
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
      const k = body?.subscription?.keys
      const keys = k && typeof k.p256dh === 'string' && typeof k.auth === 'string' && k.p256dh.length < 200 && k.auth.length < 50 ? { p256dh: k.p256dh, auth: k.auth } : old?.keys
      // A new time or days clears today's "sent" mark, so a reminder set for later today still fires (v21 fix).
      const same = old && old.time === time && old.tz === tz && String(old.days) === String(days)
      await env.SUBS.put(key, JSON.stringify({ endpoint, keys, time, tz, days, last: same ? old.last || '' : '' }))
      return json(req, { ok: true, time, tz, days })
    }
    if (path === '/unsubscribe') { await env.SUBS.delete(key); return json(req, { ok: true }) }
    if (path === '/test') {
      const sub = await env.SUBS.get(key, 'json')
      if (!sub) return json(req, { error: 'not subscribed' }, 404)
      const status = await send(sub, env, { title: 'Align test', body: 'Reminders are working. You’ll get one at ' + sub.time + '.' })
      return json(req, { ok: status < 300, status, payload: !!sub.keys }, status < 300 ? 200 : 502)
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
      const status = await send(sub, env)
      if (status === 404 || status === 410) await env.SUBS.delete(name)
      else if (status < 300) await env.SUBS.put(name, JSON.stringify({ ...sub, last: now.day }))
    }
  }
}
