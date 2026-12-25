// Copies what aligntoday.uk serves into public/ (everything GitHub Pages used to serve, minus development files).
import { cpSync, rmSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const root = new URL('..', import.meta.url).pathname, out = new URL('public', import.meta.url).pathname
const skip = new Set(['.git', '.github', '.gitignore', 'native', 'hosting', 'node_modules', 'docs', 'tools', 'worker', 'file:', 'codemagic.yaml', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'LICENSE', 'CNAME'])
rmSync(out, { recursive: true, force: true }); mkdirSync(out)
let n = 0
for (const f of readdirSync(root)) { if (skip.has(f) || /^[a-z]+\d*(-[a-z]+)?\.png$/.test(f) && f !== 'icon.png') continue; cpSync(join(root, f), join(out, f), { recursive: true }); n++ }
console.log('public: ' + n + ' entries')
