// Copies the web app (the parent folder, the same files aligntoday.uk serves) into www/ for the iPhone app.
// Only what the app needs: no docs, tools, worker, service worker or screenshots.
import { cpSync, rmSync, mkdirSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
const root = new URL('..', import.meta.url).pathname, out = new URL('www', import.meta.url).pathname
rmSync(out, { recursive: true, force: true }); mkdirSync(out)
const files = ['index.html', 'app.webmanifest', 'logo.svg', 'icon.png', ...readdirSync(root).filter(f => f.endsWith('.js') && f !== 'sw.js')]
const dirs = ['fonts', 'video', 'welcome', 'help', 'muscles', 'about', 'privacy']
for (const f of files) cpSync(join(root, f), join(out, f))
for (const d of dirs) if (existsSync(join(root, d))) cpSync(join(root, d), join(out, d), { recursive: true })
console.log('www: ' + files.length + ' files, ' + dirs.length + ' folders')
