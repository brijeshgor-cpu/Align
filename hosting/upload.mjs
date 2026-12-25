// Uploads public/ to the Workers KV namespace the site Worker reads (only files whose content changed),
// then purges Cloudflare's cache for aligntoday.uk. Run: node build.mjs && node upload.mjs
// Uses api.cloudflare.com with the account's token (CLOUDFLARE_API_TOKEN, or one injected by a proxy).
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
const ACC = '32d4d4bcdb3511c48210e711f67006e0', NS = 'e4ebf052efca4596aa3193d2f9889e11', ZONE = process.env.ZONE_ID || ''
const API = `https://api.cloudflare.com/client/v4/accounts/${ACC}/storage/kv/namespaces/${NS}`
const H = { 'Content-Type': 'application/json', ...(process.env.CLOUDFLARE_API_TOKEN ? { Authorization: 'Bearer ' + process.env.CLOUDFLARE_API_TOKEN } : {}) }
const pub = new URL('public', import.meta.url).pathname
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk(pub).map(p => { const b = readFileSync(p); return { key: relative(pub, p), b, h: createHash('sha1').update(b).digest('hex').slice(0, 16) } })
const old = await fetch(API + '/values/__manifest', { headers: H }).then(r => r.ok ? r.json() : {}).catch(() => ({}))
const changed = files.filter(f => old[f.key] !== f.h)
console.log(files.length + ' files, ' + changed.length + ' changed')
let batch = [], size = 0
const send = async () => {
  if (!batch.length) return
  const r = await fetch(API + '/bulk', { method: 'PUT', headers: H, body: JSON.stringify(batch) }).then(r => r.json())
  if (!r.success) throw Error(JSON.stringify(r.errors)); console.log('  uploaded ' + batch.length); batch = []; size = 0
}
for (const f of changed) {
  batch.push({ key: f.key, value: f.b.toString('base64'), base64: true, metadata: { h: f.h } }); size += f.b.length
  if (size > 15e6 || batch.length >= 500) await send()
}
await send()
const manifest = Object.fromEntries(files.map(f => [f.key, f.h]))
await fetch(API + '/bulk', { method: 'PUT', headers: H, body: JSON.stringify([{ key: '__manifest', value: JSON.stringify(manifest) }]) }).then(r => r.json()).then(r => { if (!r.success) throw Error('manifest') })
const gone = Object.keys(old).filter(k => !manifest[k])
if (gone.length) { await fetch(API + '/bulk/delete', { method: 'POST', headers: H, body: JSON.stringify(gone) }); console.log('removed ' + gone.length) }
if (ZONE) { const r = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE}/purge_cache`, { method: 'POST', headers: H, body: JSON.stringify({ purge_everything: true }) }).then(r => r.json()); console.log('cache purged: ' + r.success) }
