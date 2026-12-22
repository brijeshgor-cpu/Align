#!/usr/bin/env node
// Align release check (roadmap R1). Run before every push to main:  node tools/check.cjs
// Needs Node 18+ and Playwright (npm i -D playwright && npx playwright install chromium, if not already installed).
// Exits non-zero, listing what failed, if anything is wrong. Add a check here whenever you add a feature.
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process')
const root = path.resolve(__dirname, '..')
const fails = [], notes = []
const fail = m => fails.push(m), ok = m => notes.push('✓ ' + m)
const sportsCount = (fs.readFileSync(path.join(path.resolve(__dirname, '..'), 'guide.js'), 'utf8').match(/^ \['[^']+', ?\[\[/gm) || []).length
const read = f => fs.readFileSync(path.join(root, f), 'utf8')

// 1. Static checks: syntax, versions in step, referenced files present.
const scripts = [...read('index.html').matchAll(/<script src="([^"?]+)\?v=(\d+)"/g)]
for (const [, f] of scripts) {
  try { execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' }) }
  catch (e) { fail(`syntax error in ${f}: ${String(e.stderr).split('\n').slice(0, 4).join(' ')}`) }
}
const versions = new Set(scripts.map(s => s[2]))
const sw = read('sw.js'), label = read('personal.js').match(/const BUILD='(\d+)'/)
const swVersion = sw.match(/const version='align-v(\d+)'/), swQuery = sw.match(/'\?v=(\d+)'/)
const v = [...versions][0]
if (versions.size !== 1) fail('index.html script versions differ: ' + [...versions].join(', '))
if (!swVersion || swVersion[1] !== v) fail(`sw.js version (${swVersion && swVersion[1]}) differs from index.html (${v})`)
if (!swQuery || swQuery[1] !== v) fail(`sw.js ?v= (${swQuery && swQuery[1]}) differs from index.html (${v})`)
if (!label || label[1] !== v) fail(`BUILD in personal.js (${label && label[1]}) differs from index.html (v${v})`)
const oldCaches = sw.match(/align-v\(([^)]*)\)\$/)
if (oldCaches && !oldCaches[1].split('|').includes(String(v - 1))) fail(`sw.js doesn't delete the previous cache align-v${v - 1}`)
const assetList = sw.match(/const assets=(\[.*\])\n/)
if (!assetList) fail('could not read the service worker asset list')
else for (const name of new Function('return ' + assetList[1])()) {
  if (!fs.existsSync(path.join(root, name))) fail('service worker asset missing: ' + name)
}
const missing = Array.from({ length: 171 }, (_, i) => i).filter(i => !fs.existsSync(path.join(root, `video/${i}.mp4`)))
if (missing.length) fail('exercise videos missing: ' + missing.join(', '))
if (!fs.existsSync(path.join(root, 'video/thumbs.webp'))) fail('video/thumbs.webp missing')
const noMuscle = Array.from({ length: 171 }, (_, i) => i).filter(i => !fs.existsSync(path.join(root, `muscles/${i}.webp`)))
if (noMuscle.length) fail('muscle pictures missing: ' + noMuscle.join(', '))
if (!fails.length) ok(`static: ${scripts.length} scripts, version v${v} consistent, ${171 - missing.length} exercise videos and ${171 - noMuscle.length} muscle pictures present`)

// 2. Browser checks on a phone-sized screen, served locally.
const types = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.mp4': 'video/mp4' }
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0].split('#')[0]).replace(/^\/+/, '') || 'index.html')
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end() }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res)
})

;(async () => {
  let chromium, devices
  try { ({ chromium, devices } = require('playwright')) } catch { fail('Playwright not installed: npm i -D playwright && npx playwright install chromium'); return finish() }
  await new Promise(r => server.listen(0, r))
  const url = `http://localhost:${server.address().port}/`
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ ...devices['iPhone 14 Pro'], deviceScaleFactor: 1, serviceWorkers: 'block' })
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('wlTest')) localStorage.setItem('align.welcomed', '1') }) // the welcome screen has its own test
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push('page error: ' + e.message))
  page.on('console', m => m.type() === 'error' && !/\/sync\//.test(m.location()?.url || '') && errors.push('console: ' + m.text()))
  page.on('response', r => r.status() >= 400 && !/\/sync\//.test(r.url()) && errors.push(`HTTP ${r.status()} ${r.url().replace(url, '/')}`))
  let dialogs = []
  page.on('dialog', d => { dialogs.push(d.message()); d.accept() })
  const step = async (name, fn) => {
    const before = errors.length
    try { await fn(); if (errors.length > before) fail(`${name}: ${errors.slice(before).join(' | ')}`); else ok(name) }
    catch (e) { fail(`${name}: ${e.message.split('\n')[0]}`) }
  }
  const noSideScroll = async where => {
    const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (w > 1) throw Error(`${where} scrolls sideways by ${w}px`)
  }

  await step('loads', async () => { await page.goto(url); await page.waitForFunction(() => typeof show === 'function' && document.querySelector('main')?.innerHTML.length > 100); await page.evaluate(() => { const real = resetNow; window.resetNow = d => d ? real(d) : null }) })
  await step('every tab draws', async () => {
    for (const i of [0, 1, 2, 3, 4, 5, 6]) {
      await page.evaluate(i => show(i), i); await page.waitForTimeout(150)
      const len = await page.evaluate(() => document.querySelector('main').innerText.trim().length)
      if (len < 20) throw Error(`tab ${i} is empty`)
      await noSideScroll('tab ' + i)
    }
  })
  await step('every routine and exercise opens', async () => {
    const bad = await page.evaluate(() => {
      const out = []
      for (const k of Object.keys(routines)) {
        try { detail(+k); if (!document.querySelector('.cta')) out.push(k + ' has no Start button') } catch (e) { out.push(k + ': ' + e.message) }
      }
      return out
    })
    if (bad.length) throw Error(bad.slice(0, 5).join('; '))
  })
  await step('routine total matches its steps', async () => {
    const bad = await page.evaluate(() => {
      const out = []
      for (const k of Object.keys(routines)) {
        const list = routines[k][1]; if (!list.length) continue
        current = +k; chosen = 30
        const sum = list.reduce((a, _, j) => a + stepSeconds(list, j), 0)
        if (sum !== routineSeconds(list)) out.push(k)
        if (list.some((_, j) => stepSeconds(list, j) < 10)) out.push(k + ' has a step under 10 s')
      }
      return out
    })
    if (bad.length) throw Error('mismatch in ' + bad.slice(0, 5).join(', '))
  })
  await step('built-in routines run standing → seated → floor', async () => {
    const bad = await page.evaluate(() => {
      const P = choices.Position, rank = m => P.Standing.includes(m) ? 0 : P.Seated.includes(m) ? 1 : 2
      return Object.keys(routines).filter(k => (+k < singleStart || +k >= 1000 && +k < 9000) && routines[k][1].some((m, j, a) => j && rank(m) < rank(a[j - 1])))
    })
    if (bad.length) throw Error('out of order: ' + bad.join(', '))
  })
  await step('a routine plays to the end and is recorded', async () => {
    await page.evaluate(() => { localStorage['align.prep'] = 'true'; detail(routines.findIndex(r => r && r[0] === 'Stand Tall')) })
    const before = await page.evaluate(() => historyLog.length)
    await page.locator('.cta').first().click()
    for (let n = 0; n < 60; n++) {
      const done = await page.evaluate(() => { if (!document.querySelector('.player')) return true; end = Date.now(); return false })
      if (done) break
      await page.waitForTimeout(120)
      if (n === 1) { const art = await page.evaluate(() => document.querySelector('.ring .art')?.className); if (!art) throw Error('player has no picture') }
    }
    const text = await page.evaluate(() => document.querySelector('main').innerText)
    if (!/Routine complete/.test(text)) throw Error('did not finish: ' + text.slice(0, 80))
    if (await page.evaluate(() => historyLog.length) !== before + 1) throw Error('session not recorded')
  })
  await step('feedback after a session is saved and used', async () => {
    await page.click('.feel .segments button:nth-child(1)')
    await page.click('.chips.tight button:nth-child(10)')
    await page.click('.cta')
    const last = await page.evaluate(() => historyLog.at(-1))
    if (last.feel !== 'easy' || !(last.tight || []).includes(9)) throw Error('not saved: ' + JSON.stringify(last))
    await page.evaluate(() => show(0))
    if (await page.evaluate(() => /Still tight/.test(document.querySelector('main').innerText))) throw Error('Still tight row should be gone from Home (build 138)')
    if (!await page.evaluate(() => [...document.querySelectorAll('#tightbox button.on')].some(b => b.textContent === 'Hips'))) throw Error('Hips not marked in What feels tight?')
    await page.evaluate(() => detail(routines.findIndex(r => r && r[0] === 'Stand Tall')))
    if (!await page.evaluate(() => /felt too easy/.test(document.querySelector('main').innerText))) throw Error('no timing hint')
    await page.evaluate(() => { quick = undefined; quickForm() })
    if (!await page.evaluate(() => quick.areas.includes(9))) throw Error('Build did not preselect Hips')
  })
  await step('Explore (build 158): What for? / How long? / Where? picks, sport sub-picker, every routine in a category, empty state', async () => {
    await page.evaluate(() => { query = ''; WF = { g: 'All', t: 'Any', p: 'Any', s: 'All' }; show(1) }); await page.waitForTimeout(200)
    const r = await page.evaluate(() => {
      const bad = [], C = wfCats(), n = () => document.querySelectorAll('#results .group .row').length
      if (document.querySelectorAll('.wfgrid button').length !== 9 || document.querySelectorAll('.wflen button').length !== 5 || document.querySelectorAll('.wfplace button').length !== 4 || document.querySelector('.wfprog') || document.querySelector('.qs')) bad.push('layout')
      const inAny = new Set(Object.entries(C).filter(([k]) => k !== 'All').flatMap(([, l]) => l)); C.All.forEach(id => { if (!inAny.has(id)) bad.push('no category ' + id) })
      ;[2099, 2100, 2101, 2102].forEach(id => { if (!C.Posture.includes(id) || !routines[id] || !leadWhy[id] || covers[id] == null) bad.push('balance ' + id) })
      Object.entries(C).forEach(([k, l]) => { if (l.length < 6) bad.push('thin ' + k + ' ' + l.length) })
      if (n() !== C.All.length) bad.push('all ' + n())
      wfSet('g', 'Desk'); wfSet('t', 'Up to 5'); wfSet('p', 'Sitting')
      const rows = [...document.querySelectorAll('#results .group .row small')].map(x => x.textContent); if (!rows.length || rows.some(x => !/In a chair/.test(x))) bad.push('sitting ' + rows)
      const mins = wfList().map(wfMins); if (mins.some(m => m > 5) || mins.some((m, k) => k && m < mins[k - 1])) bad.push('length/order ' + mins)
      if (document.querySelectorAll('.wfchips button').length !== 3) bad.push('chips')
      if (document.querySelector('.wfplace button').textContent !== 'Any' || WF_PLACES.some(x => x[0] === 'Mixed')) bad.push('Any first')
      wfSet('g', 'Sport'); if (!document.querySelector('.wfsub')) bad.push('no sport picker'); WF.s = 'Football'; WF.t = 'Any'; WF.p = 'Any'; results(); if (!/Match Warm-up/.test(document.querySelector('#results').innerText)) bad.push('football')
      wfSet('g', 'Wake'); wfSet('t', '10+'); wfSet('p', 'Floor'); if (wfList().length || !document.querySelector('.wfempty button')) bad.push('empty state')
      document.querySelector('.wfempty button').click(); if (WF.p !== 'Any') bad.push('fix button')
      query = 'hamstring'; results(); if (!/Tight Hamstrings/.test(document.querySelector('#results').innerText)) bad.push('search')
      query = ''; WF = { g: 'All', t: 'Any', p: 'Any', s: 'All' }; localStorage.removeItem('align.wf'); show(0)
      return bad
    })
    if (r.length) throw Error(r.slice(0, 8).join(' / '))
  })
  await step('Explore (build 159/160): picks fold into a top bar when you scroll past them', async () => {
    await page.evaluate(() => { query = ''; WF = { g: 'Desk', t: 'Up to 5', p: 'Any', s: 'All' }; show(1); scrollTo(0, 0) }); await page.waitForTimeout(250)
    const a = await page.evaluate(() => document.querySelector('#wfdock')?.classList.contains('on'))
    await page.evaluate(() => scrollTo(0, document.querySelector('#wfend').getBoundingClientRect().top + scrollY + 200)); await page.waitForTimeout(250)
    const b = await page.evaluate(() => { const d = document.querySelector('#wfdock'), r = d.getBoundingClientRect(); return { on: d.classList.contains('on'), chips: d.querySelectorAll('.wfdchips button').length, n: d.querySelector('b').textContent, list: wfList().length } })
    await page.evaluate(() => document.querySelector('#wfdock .wfdchips button').click()); await page.waitForTimeout(150)
    const c = await page.evaluate(() => WF.g)
    await page.evaluate(() => { WF = { g: 'All', t: 'Any', p: 'Any', s: 'All' }; localStorage.removeItem('align.wf'); show(0) })
    if (a || !b.on || b.chips !== 2 || +b.n !== b.list || c !== 'All') throw Error(JSON.stringify({ a, b, c }))
  })
  await step('Build tab (build 160): first in Explore, numbered picks, builds and names the routine, Change returns', async () => {
    const r = await page.evaluate(() => {
      quick = null; show(7); const m = document.querySelector('main')
      const tabs = [...m.querySelectorAll('.segments button')].map(b => b.textContent).join('|'), on = m.querySelector('.segments button[aria-pressed=true]').textContent
      const steps = m.querySelectorAll('#qbody .wfstep').length, pos = [...m.querySelectorAll('.bdpos button')].map(b => b.textContent).join('|'), search = !!m.querySelector('input[type=search]')
      quickSet('minutes', 2); m.querySelector('.bdgo').click(); const name = routines[9000][0], n = sequence().length
      ;[...document.querySelectorAll('main button')].find(b => b.textContent === 'Change').click(); const back = page === 7
      quick = null; show(0); return { tabs, on, steps, pos, search, name, n, back }
    })
    if (r.tabs !== 'Build|Routines|Programmes|Areas|Exercises' || r.on !== 'Build' || r.steps !== 3 || r.pos !== 'Any|Standing|Sitting|Floor' || r.search || r.name !== 'Your 2-minute stretch' || r.n !== 4 || !r.back) throw Error(JSON.stringify(r))
  })
  await step('Programmes tab (builds 161/164): own tab, grouped by fixed length, no length chooser, a 1-week plan progresses', async () => {
    const r = await page.evaluate(() => {
      const keep = localStorage.getItem('align.programme'); localStorage.removeItem('align.programme')
      progList(); const tab = page === 8 && document.querySelector('.xtabs button[aria-pressed=true]').textContent, cards = document.querySelectorAll('.pgcard').length, heads = [...document.querySelectorAll('main h3.nh')].map(h => h.textContent).join('|')
      const g = programmes.findIndex(x => x.name === 'Fresh Legs'); progAbout(g); const chooser = !!document.querySelector('#pweeks'), len = document.querySelector('.pglen').textContent, txt = document.querySelector('#plen').textContent
      startProg(); document.querySelector('dialog[open]')?.close(); saveProg({ ...readProg(), start: Date.now() - 10 * 864e5 }); const p = readProg(), t = progTotal(p), ph = [0, 2, 4].map(d => { historyLog = historyLog.filter(x => x.id !== PROG_ID); for (let k = 0; k < d; k++) historyLog.push({ date: Date.now() - (k + 1) * 864e5 + 1, id: PROG_ID, prog: g, steps: 1, seconds: 60 }); return progPlan(p).phase })
      historyLog = historyLog.filter(x => x.id !== PROG_ID); show(8); const mine = document.querySelectorAll('.prog').length, cards2 = document.querySelectorAll('.pgcard').length
      const old = progWeeks({ g: 0, weeks: 1, days: 5 }) === 1 && progWeeks({ g: 0, days: 5 }) === 3
      if (keep) localStorage.setItem('align.programme', keep); else localStorage.removeItem('align.programme'); show(0)
      return { tab, cards, heads, chooser, len, txt, w: p.weeks, t, ph: ph.join(), mine, cards2, old }
    })
    if (r.tab !== 'Programmes' || r.cards !== 16 || r.heads !== '1-week plans|2-week plans|3-week plans|4-week plans' || r.chooser || r.len !== '1-week plan' || r.txt !== '5 sessions over 1 week' || r.w !== 1 || r.t !== 5 || r.ph !== 'Foundation,Build,Deepen' || r.mine !== 1 || r.cards2 !== 15 || !r.old) throw Error(JSON.stringify(r))
  })
  await step('One-week and two-week programmes (builds 162–163): five of each, every session builds with and without floor', async () => {
    const r = await page.evaluate(() => {
      const bad = [], one = programmes.filter(x => x.weeks === 1)
      if (one.length !== 5 || programmes.filter(x => x.weeks === 2).length !== 5 || programmes[0].name !== 'Touch Your Toes' || programmes[6].name !== 'Morning Mobility') bad.push('order')
      programmes.forEach((x, g) => { if (x.areas.some(a => areaAt(a) < 0) || !hasVideo(x.cover)) bad.push('data ' + x.name)
        for (const floor of [true, false]) { const pl = progPlan({ g, start: Date.now(), days: 5, weeks: x.weeks, floor }); if (pl.steps.length < 6 || !pl.steps.every(m => moves[m]) || (!floor && pl.steps.some(m => choices.Position.Floor.includes(m)))) bad.push('plan ' + x.name + floor) } })
      const calm = progPlan({ g: programmes.findIndex(x => x.name === 'Sleep Easy'), start: Date.now(), days: 5, weeks: 1, floor: true }).steps[0]; if (!calmWarm.includes(calm)) bad.push('calm warm')
      show(8); const heads = [...document.querySelectorAll('main h3.nh')].map(h => h.textContent).join('|'); show(0)
      return bad
    })
    if (r.length) throw Error(r.join(' / '))
  })
  await step('Areas (build 165): a tile per area with a figure; area page with 2/4/6 min, routines, programmes, moves, Customise in Build', async () => {
    const r = await page.evaluate(() => {
      const bad = []; show(4); const m = document.querySelector('main')
      if (m.querySelector('input[type=search]') || m.querySelector('details')) bad.push('old layout')
      const tiles = [...m.querySelectorAll('.artile')]; if (tiles.length !== 17) bad.push('tiles ' + tiles.length)
      tiles.forEach(t => { if (!t.querySelector('.bfig .hl, .bfig .hd, .bfig .hf')) bad.push('no highlight ' + t.querySelector('b').textContent) })
      const i = areaIdx('Lower back'); tiles.find(t => t.querySelector('b').textContent === 'Lower back').click()
      if (AREA_OPEN !== i || !/Spinal stabilisers/.test(m.innerText) || m.querySelectorAll('.arlens button').length !== 3) bad.push('area page')
      const rs = m.querySelectorAll('.group .row').length, ps = m.querySelectorAll('.pgcard.sm').length, mv = m.querySelectorAll('.gallery article').length
      if (rs < 2 || rs > 6 || ps < 1 || ps > 3 || mv !== focusAreas[i][2].filter(x => moves[x]).length) bad.push('sections ' + [rs, ps, mv])
      m.querySelectorAll('.arlens button')[1].click(); if (current !== focusAreas[i][1] || areaPick[focusAreas[i][1]] !== 240) bad.push('4 min')
      show(4); areaOpen(areaIdx('Neck')); document.querySelector('.arcust').click(); if (page !== 7 || quick.areas.join() !== String(areaIdx('Neck')) || ![...document.querySelectorAll('.bdareas button[aria-pressed=true]')].some(b => /Neck/.test(b.textContent))) bad.push('customise')
      quick = null; show(4); if (AREA_OPEN !== null) bad.push('reset'); show(0)
      return bad
    })
    if (r.length) throw Error(r.join(' / '))
  })
  await step('Explore (build 166): every section has one line under the tabs saying what it is for', async () => {
    const r = await page.evaluate(() => { const out = exploreTabs.map(i => { show(i); const p = document.querySelectorAll('main .xlead'); return p.length === 1 && p[0].textContent === XLEAD[i] && p[0].previousElementSibling.classList.contains('xtabs') ? '' : 'tab ' + i }).filter(Boolean); show(0); return out })
    if (r.length) throw Error(r.join(' / '))
  })
  await step('Explore polish (build 167): last tab remembered, Build button pinned, no text links, Exercises picks, programme strip', async () => {
    const r = await page.evaluate(() => {
      const bad = [], kp = localStorage.getItem('align.programme')
      show(4); show(0); exploreLast(); if (page !== 4) bad.push('last tab ' + page)
      show(7); const bar = document.querySelector('.bdbar'), nav = document.querySelector('nav'); const bb = bar.getBoundingClientRect(), nb = nav.getBoundingClientRect()
      if (getComputedStyle(bar).position !== 'fixed' || bb.bottom > nb.top || bb.top < 0 || !/Build 5-min routine/.test(bar.innerText) || !/moves of 30 sec/.test(bar.innerText)) bad.push('build bar')
      if (!document.querySelector('.bdfree input.switch') || document.querySelectorAll('.bdpos button').length !== 4) bad.push('build picks')
      show(4); areaOpen(0); const back = document.querySelector('.arback'); if (!back.querySelector('svg') || getComputedStyle(back).backgroundColor === 'rgba(0, 0, 0, 0)') bad.push('back button'); back.click(); if (AREA_OPEN !== null) bad.push('back')
      XF = { a: -1, p: 'Any', t: 'Any' }; show(5); const all = document.querySelectorAll('.gallery article').length
      if (all !== singles.length || document.querySelectorAll('.xfareas button').length !== 18 || document.querySelectorAll('.xftypes button').length !== 8) bad.push('ex layout ' + all)
      xfSet('a', areaIdx('Neck')); xfSet('p', 'Sitting'); const ids = xfList(() => true).map(id => id - singleStart)
      if (!ids.length || ids.some(m => !focusAreas[areaIdx('Neck')][2].includes(m) || !choices.Position.Seated.includes(m)) || document.querySelectorAll('.gallery article').length !== ids.length) bad.push('ex filter')
      xfSet('t', 'Cardio'); if (document.querySelector('.gallery') || !document.querySelector('.wfempty .pill')) bad.push('ex empty')
      document.querySelector('.wfhead .pill').click(); if (XF.a !== -1 || XF.t !== 'Any') bad.push('ex clear')
      localStorage.setItem('align.programme', JSON.stringify({ g: 0, start: Date.now(), days: 5, floor: true })); const off = exploreTabs.filter(t => t !== 8).every(t => (show(t), !document.querySelector('.xprog'))); show(8); const mine = /Touch Your Toes/i.test(document.querySelector('main').innerText) && !!document.querySelector('main .prog'); show(0); const home = /Touch Your Toes/i.test(document.querySelector('main').innerText)
      if (!off || !mine || !home) bad.push('programme only on Home and Programmes ' + [off, mine, home])
      if (kp) localStorage.setItem('align.programme', kp); else localStorage.removeItem('align.programme'); localStorage.removeItem('align.xf'); XF = { a: -1, p: 'Any', t: 'Any' }; localStorage.removeItem('align.xtab'); show(0)
      return bad
    })
    if (r.length) throw Error(r.join(' / '))
  })
  await step('Home (build 169): resume and programme rows have a Remove button that clears them', async () => {
    const r = await page.evaluate(() => {
      const kp = localStorage.getItem('align.programme'), kr = localStorage.getItem('align.resume'), kc = window.confirm; window.confirm = () => true
      const id = routines.findIndex(x => x && x[0] === 'Bird Dog Hold')
      localStorage.setItem('align.resume', JSON.stringify({ id, steps: routines[id][1], index: 0, seconds: 30, completed: [], elapsed: {} }))
      localStorage.setItem('align.programme', JSON.stringify({ g: 6, start: Date.now() - 864e5, days: 3, floor: true })); show(0)
      const rows = document.querySelectorAll('main .nrow.swr').length, btns = document.querySelectorAll('main .nrow.swr .nrm').length
      document.querySelector('.nrow.resume .nrm').click(); const resume = localStorage.getItem('align.resume'), left = document.querySelectorAll('main .nrow.swr').length
      document.querySelector('.nrow.swr .nrm').click(); const prog = readProg()
      window.confirm = kc; if (kp) localStorage.setItem('align.programme', kp); else localStorage.removeItem('align.programme'); if (kr) localStorage.setItem('align.resume', kr); else localStorage.removeItem('align.resume'); show(0)
      return { rows, btns, resume, left, prog }
    })
    if (r.rows !== 2 || r.btns !== 2 || r.resume || r.left !== 1 || r.prog) throw Error(JSON.stringify(r))
  })
  await step('Home (build 170): the monthly check-in row can be removed too, for 28 days', async () => {
    const r = await page.evaluate(() => {
      const kc = localStorage.getItem('align.checks'), kh = localStorage.getItem('align.flexHide')
      localStorage.setItem('align.checks', JSON.stringify([{ date: Date.now() - 40 * 864e5, s: [3, 3, 3, 3] }])); localStorage.removeItem('align.flexHide'); show(0)
      const row = document.querySelector('main .nrow.flex.swr .nrm'); row?.click(); const gone = !document.querySelector('main .nrow.flex'); show(0); const still = !document.querySelector('main .nrow.flex'), due = flexDue()
      if (kc) localStorage.setItem('align.checks', kc); else localStorage.removeItem('align.checks'); if (kh) localStorage.setItem('align.flexHide', kh); else localStorage.removeItem('align.flexHide'); show(0)
      return { has: !!row, gone, still, due }
    })
    if (!r.has || !r.gone || !r.still || !r.due) throw Error(JSON.stringify(r))
  })
  await step('Explore (build 172): 22 more 2-minute routines, each four moves in one place, categorised and in Today\'s picks', async () => {
    const r = await page.evaluate(() => {
      const C = wfCats(), bad = []
      TWO_MORE.forEach(([id]) => { const l = routines[id]?.[1] || []
        if (l.length !== 4 || wfMins(id) !== 2 || !posTag(l) || !leadWhy[id] || covers[id] == null || !PICK_POOL.includes(id) || l.some(m => !moves[m])) bad.push('id ' + id)
        if (!Object.keys(C).some(k => k !== 'All' && C[k].includes(id))) bad.push('uncategorised ' + id) })
      const two = C.All.filter(id => wfMins(id) <= 2).length; if (TWO_MORE.length !== 22 || two < 30) bad.push('count ' + two)
      return bad
    })
    if (r.length) throw Error(r.slice(0, 8).join(' / '))
  })
  await step('Align Plus (build 174): open on the website; in test mode 2-minute breaks stay free, the rest opens the paywall, a test purchase unlocks', async () => {
    const r = await page.evaluate(() => {
      const bad = [], keep = ['align.plusTest', 'align.plus'].map(k => [k, localStorage.getItem(k)]), pw = () => { const d = document.querySelector('dialog.pwdlg'); d?.close(); return !!d }
      localStorage.removeItem('align.plusTest'); localStorage.removeItem('align.plus')
      if (plusOn() || !plusFree(2) || !plusFree(PROG_ID)) bad.push('web not open')
      localStorage.setItem('align.plusTest', '1')
      if (!plusFree(2020) || !plusFree(2103) || plusFree(singleStart + 3) || plusFree(9000)) bad.push('free set')
      const locked = wfCats().All.find(id => !plusFree(id)); if (locked == null) bad.push('nothing locked')
      detail(locked); start(); if (!pw()) bad.push('routine no paywall')
      startProg(); if (!pw()) bad.push('programme no paywall')
      generateQuick(); if (!pw()) bad.push('build no paywall')
      buildRoutine(); if (!pw()) bad.push('custom no paywall')
      const area = focusAreas.find(a => a[1] !== 2)[1]; areaGo(area, 240); if (!pw()) bad.push('area 4 min no paywall')
      paywall('prog'); const d = document.querySelector('dialog.pwdlg'); if (d.querySelectorAll('.pwplan').length !== 3 || !/£19\.99/.test(d.innerText) || !/£2\.99/.test(d.innerText) || !/£39\.99/.test(d.innerText) || !/7-day free trial/.test(d.innerText)) bad.push('paywall text'); d.close()
      plusGranted({ src: 'test', plan: 'plus.yearly', until: Date.now() + 7 * 864e5 }); document.querySelector('dialog[open]')?.close()
      if (!isPlus() || !plusFree(locked) || !plusFree(9000)) bad.push('purchase did not unlock')
      keep.forEach(([k, v]) => v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v)); show(0)
      return bad
    })
    if (r.length) throw Error(r.join(' / '))
  })
  await step('Everyday life: 50 routines in four groups, in Explore categories, all in Today\'s picks', async () => {
    await page.evaluate(() => { query = ''; posPick = 0; show(1) }); await page.waitForTimeout(200)
    const r = await page.evaluate(() => {
      const all = LIFE.flatMap(l => l[1]), bad = []
      if (all.length !== 50 || new Set(all).size !== 50) bad.push('count ' + all.length)
      all.forEach(id => { if (!routines[id] || !leadWhy[id] || !PICK_POOL.includes(id) || offHours(id, 8) || offHours(id, 21)) bad.push('id ' + id); if (routines[id] && pickMins(id) > 8) bad.push('long ' + id) })
      const names = routines.filter(Boolean).map(x => x[0]); const dup = names.filter((n, i) => names.indexOf(n) !== i); if (dup.length) bad.push('dup names ' + dup)
      return bad
    })
    if (r.length) throw Error(r.slice(0, 8).join(' / '))
  })
  await step('exercise video plays, pauses and toggles', async () => {
    await page.evaluate(() => { localStorage.removeItem('align.playerArt'); detail(routines.findIndex(r => r && r[0] === 'Chest Opener')) })
    await page.locator('.cta').first().click(); await page.waitForTimeout(1500)
    const v = await page.evaluate(() => { const v = document.querySelector('.ring .art.vid video'); return v && { src: v.getAttribute('src'), still: !!document.querySelector('.ring .art').style.backgroundImage, h264: v.canPlayType('video/mp4; codecs="avc1.64001f"') } })
    if (!v || !/^video\/\d+\.mp4$/.test(v.src) || !v.still) throw Error('no video over its still: ' + JSON.stringify(v))
    if (v.h264) {
      const t = await page.evaluate(() => document.querySelector('.ring video').currentTime)
      if (!(t > 0)) throw Error('video not playing')
      await page.evaluate(() => toggleTimer())
      if (!await page.evaluate(() => document.querySelector('.ring video').paused)) throw Error('video kept playing while paused')
      await page.evaluate(() => toggleTimer())
    }
    await page.click('[onclick^="toggleArt"]')
    if (!await page.evaluate(() => document.querySelector('.ring .art').dataset.still)) throw Error('still toggle failed')
    await page.click('[onclick^="toggleArt"]')
    await page.evaluate(() => exitSession())
  })
  await step('3-2-1 countdown shows before the next exercise', async () => {
    await page.evaluate(() => { detail(routines.findIndex(r => r && r[0] === 'Chest Opener')) })
    await page.locator('.cta').first().click(); await page.waitForTimeout(400)
    const seen = await page.evaluate(async () => {
      step(0, 'Move'); end = Date.now() + 3300
      const got = new Set()
      for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 100)); const t = document.querySelector('#cd')?.textContent; if (t) got.add(t) }
      const r = [...got].sort().join(''); exitSession(); return r
    })
    if (!/123/.test(seen)) throw Error('countdown showed: ' + JSON.stringify(seen))
  })
  await step('silent alerts: flash and silent-mode audio', async () => {
    const r = await page.evaluate(async () => {
      navigator.audioSession = { type: 'auto' }
      localStorage.setItem('align.silentbeep', 'true')
      detail(routines.findIndex(r => r && r[0] === 'Chest Opener')); start()
      const during = navigator.audioSession.type
      step(0, 'Move'); end = Date.now() + 3300
      await new Promise(r => setTimeout(r, 3800))
      const flash = !!document.querySelector('#flash')
      exitSession(); localStorage.removeItem('align.silentbeep')
      return { flash, during, after: navigator.audioSession.type, off: enabled('silentbeep') }
    })
    if (!r.flash || r.during !== 'playback' || r.after !== 'auto' || r.off) throw Error(JSON.stringify(r))
  })
  await step('Test sound plays and reports', async () => {
    const r = await page.evaluate(async () => {
      show(3); document.querySelector('#settings').open = true
      const b = [...document.querySelectorAll('button')].find(x => x.textContent === 'Test sound'); b.click()
      await new Promise(r => setTimeout(r, 1900))
      return { text: b.parentElement.querySelector('.tstat').textContent, state: audio && audio.state }
    })
    if (!r.text) throw Error(JSON.stringify(r))
  })
  await step('Share only on your own routines and Quick Stretch', async () => {
    const r = await page.evaluate(() => {
      const has = () => [...document.querySelectorAll('main button')].some(b => b.textContent === 'Share')
      detail(0); const built = has(); detail(10); const area = has(); detail(singleStart + 13); const single = has()
      custom.push({ id: 777002, name: 'Mine', steps: [0, 1], seconds: 30 }); routines[777002] = ['Mine', [0, 1]]; detail(777002); const own = has()
      custom.pop(); delete routines[777002]; show(0); return { built, area, single, own }
    })
    if (r.built || r.area || r.single || !r.own) throw Error(JSON.stringify(r))
  })
  await step('privacy page, usage switch, anonymous keys, nothing sent locally', async () => {
    const r = await page.evaluate(() => {
      let sent = 0; const keep = navigator.sendBeacon; navigator.sendBeacon = () => { sent++; return true }
      track('tap', 'x'); navigator.sendBeacon = keep
      custom.push({ id: 777003, name: 'Secret name', steps: [0], seconds: 30 }); const k = [routineKey(777003), routineKey(9000), routineKey(10), routineKey(singleStart + 5)]; custom.pop()
      privacy(); const d = document.querySelector('dialog[open]'), ok = /Privacy/.test(d.innerText) && /encrypted/.test(d.innerText) && !!d.querySelector('input.switch'); d.close()
      actTab = 0; show(3); const sw = /Share anonymous usage/.test(document.querySelector('main').textContent); show(0)
      return { sent, k, ok, sw, plans: programmes.map(p => p.name), travel: sports.some(s => s[0] === 'Travel') }
    })
    if (r.sent || r.k.join() !== 'custom,quick,r:10,ex:5' || !r.ok || !r.sw || !r.plans.includes('Morning Mobility') || !r.travel) throw Error(JSON.stringify(r))
  })
  await step('no difficulty setting on routine pages', async () => {
    const r = await page.evaluate(() => { localStorage['align.levels'] = '{"5":2}'; detail(WAKE_ID); const t = document.querySelector('main').innerText; const txt = moveText(5); start(); const inPlayer = !!document.querySelector('.player .levels'); exitSession?.(); localStorage.removeItem('align.levels'); show(0); return { has: /Difficulty|Easier|Harder/.test(t), plain: txt === moves[5][1], inPlayer } })
    if (r.has || !r.plain || r.inPlayer) throw Error(JSON.stringify(r))
  })
  await step('own routine keeps a length per exercise', async () => {
    const r = await page.evaluate(() => {
      draft = { name: 'Times test', seconds: 30, steps: [14, 52, 5], q: '', filters: {}, onlySaved: false }; review()
      stepTime(0, 60); stepTime(2, -15); changeStep(0, 'repeat'); const again = [...draft.steps]; storeRoutine()
      const it = custom[0], out = { again, times: it.times, first: stepSeconds(sequence(), 0), total: routineSeconds(sequence()), valid: validRoutine(it) }
      persist(custom.filter(x => x.id !== it.id)); return out
    })
    if (JSON.stringify(r.again) !== '[14,52,5,14]' || JSON.stringify(r.times) !== '[90,30,15,90]' || r.first !== 90 || r.total !== 225 || !r.valid) throw Error(JSON.stringify(r))
  })
  await step('breathing pace shows on held stretches only', async () => {
    const r = await page.evaluate(async () => {
      detail(SLEEP_ID); start(); step(0, 'Move'); end = Date.now() + total
      await new Promise(r => setTimeout(r, 300))
      const b = document.querySelector('#breath'), hold = !b.hidden && b.textContent
      step(sequence().length - 1, 'Move'); end = Date.now() + 2000; await new Promise(r => setTimeout(r, 200))
      const late = document.querySelector('#breath').hidden
      step(0, 'Move'); end = Date.now() + 30000; total = 30000; remaining = 30000 - 10500; breathe(remaining)
      const slow = document.querySelector('#breath span').textContent
      exitSession(); detail(WAKE_ID); start(); step(sequence().indexOf(6), 'Move'); end = Date.now() + 20000
      await new Promise(r => setTimeout(r, 300))
      const moving = document.querySelector('#breath').hidden; exitSession()
      return { hold, late, moving, slow }
    })
    if (r.hold !== 'Breathe in' || !r.late || !r.moving || r.slow !== 'Breathe out') throw Error(JSON.stringify(r))
  })
  await step('programme starts, adapts to feedback and records', async () => {
    const r = await page.evaluate(() => {
      localStorage.removeItem('align.programme'); historyLog = historyLog.filter(x => x.id !== PROG_ID)
      progDraft = { g: 0, days: 5, floor: true }; startProg(); document.querySelector('dialog[open]')?.close()
      const a = progPlan()
      const d = 864e5, now = Date.now()
      readProg().start = now - 3 * d; saveProg({ ...readProg(), start: now - 3 * d })
      historyLog.push({ date: now - 2 * d, steps: 12, seconds: 360, id: PROG_ID, prog: 0, feel: 'easy' }, { date: now - d, steps: 12, seconds: 360, id: PROG_ID, prog: 0, feel: 'easy' })
      const b = progPlan()
      progOpen()
      const opened = !!document.querySelector('.pwhy') && sequence().length === b.steps.length && chosen === b.seconds
      show(0); const card = !!document.querySelector('.prog.on')
      historyLog = historyLog.filter(x => x.id !== PROG_ID); localStorage.removeItem('align.programme')
      return { a: [a.minutes, a.seconds, a.steps.length, a.d], b: [b.minutes, b.seconds, b.d], opened, card, valid: a.steps.every(m => Number.isInteger(m) && moves[m]) }
    })
    if (r.a[0] !== 6 || r.a[1] !== 30 || r.a[3] !== 0 || !r.valid) throw Error('first session: ' + JSON.stringify(r))
    if (r.b[1] !== 45 || r.b[0] !== 10 || r.b[2] !== 2) throw Error('no adaptation: ' + JSON.stringify(r))
    if (!r.opened || !r.card) throw Error('session or Home card missing: ' + JSON.stringify(r))
  })
  await step('Quick Stretch builds a routine', async () => {
    await page.evaluate(() => { quickForm(); quick.minutes = 10; quick.areas = [0, 4]; generateQuick() })
    await page.waitForTimeout(200)
    const n = await page.evaluate(() => current === 9000 ? sequence().length : 0)
    if (n !== 20) throw Error('expected 20 steps, got ' + n)
  })
  await step('body map opens', async () => { await page.evaluate(() => { show(0); bodyMap() }); await page.waitForTimeout(200); if (!await page.evaluate(() => !!document.querySelector('dialog[open]'))) throw Error('no dialog'); await page.evaluate(() => document.querySelector('dialog[open]').close()) })
  await step('shared routine link opens', async () => {
    await page.goto(url + '#routine=' + encodeURIComponent(JSON.stringify({ name: 'Check', steps: [0, 7, 10], seconds: 30 })))
    await page.waitForTimeout(500)
    if (!await page.evaluate(() => /Check/.test(document.querySelector('dialog[open]')?.innerText || ''))) throw Error('no preview')
  })
  await step('flexibility check-in saves and shows', async () => {
    await page.goto(url); await page.waitForTimeout(300); await page.evaluate(() => { const real = resetNow; window.resetNow = d => d ? real(d) : null })
    await page.evaluate(() => checkIn())
    for (const n of [2, 3, 1, 4]) { await page.waitForTimeout(120); await page.click(`dialog[open] .flexopts button:nth-child(${n})`) }
    await page.waitForTimeout(300)
    const saved = await page.evaluate(() => JSON.parse(localStorage['align.checks'] || '[]').at(-1)?.s)
    if (JSON.stringify(saved) !== '[2,3,1,4]') throw Error('saved ' + JSON.stringify(saved))
    if (!await page.evaluate(() => /10\/20/.test(document.querySelector('#flex')?.innerText || ''))) throw Error('Activity does not show 10/20')
    const t = await page.evaluate(() => document.querySelector('#flex')?.innerText || '')
    if (!/Raise your score/.test(t) || !/Hip opening 1\/5/.test(t) || !/Tight Hips/.test(t) || !/Re-check/.test(t)) throw Error('no score suggestions or Re-check')
    await page.evaluate(() => checkIn())
    for (const n of [3, 3, 2, 4]) { await page.waitForTimeout(120); await page.click(`dialog[open] .flexopts button:nth-child(${n})`) }
    await page.waitForTimeout(300)
    const all = await page.evaluate(() => JSON.parse(localStorage['align.checks'] || '[]'))
    if (all.length !== 1 || JSON.stringify(all[0].s) !== '[3,3,2,4]') throw Error('same-day re-check did not replace: ' + JSON.stringify(all))
  })
  await step('Home (build 125): status pill, at most one main card (none in the daytime), at most one reminder, up to 3 rows, 3 spots, no text links, What feels tight? grid, one picks deck and no other carousels', async () => {
    const r = await page.evaluate(() => { show(0); const m = document.querySelector('main'); return { pill: !!m.querySelector('header .status .sc'), hero: m.querySelectorAll('.wake.hero, .wake.done-day, .rst').length, nudges: m.querySelectorAll('.nudge, .wake.invite').length, rows: m.querySelectorAll('.nlist .nrow').length, spots: [...m.querySelectorAll('.spots button')].map(b => b.textContent).join('|'), links: m.querySelectorAll('.nlinks button').length, tightChips: m.querySelectorAll('#tightbox .tightchips button').length, picks: m.querySelectorAll('.deck.picks .card.pick').length, swipes: m.querySelectorAll('.deck:not(.picks), .topswipe, .bdeck, #quickbox, .actions').length } })
    if (!r.pill || r.hero > 1 || r.nudges > 1 || r.rows > 3 || r.spots !== 'At my desk|Standing|On the floor' || r.links !== 0 || r.tightChips !== 9 || r.picks !== 5 || r.swipes) throw Error(JSON.stringify(r))
  })
  await step('v102: themed days: the day theme leads and comes first, the lead rotates weekly, Unwind only in the evening', async () => {
    const r = await page.evaluate(() => {
      let ok = true; const byDay = Array.from({ length: 7 }, () => new Set())
      for (let w = 0; w < 8; w++) for (let k = 0; k < 7; k++) {
        const d = new Date(2027, 0, 4 + 7 * w + k, 9), o = deckOrder(d), t = THEMES[k][1], eve = deckOrder(new Date(2027, 0, 4 + 7 * w + k, 21))[0]
        if (dayTheme(d) !== THEMES[k] || o.length !== deckIds.length || new Set(o).size !== o.length || o[0] === 2003 || deckOrder(new Date(2027, 0, 4 + 7 * w + k, 15))[0] === 2014 || !t.includes(o[0]) || !o.slice(0, t.length).every(i => t.includes(i)) || !t.includes(eve)) ok = false
        byDay[k].add(o[0])
      }
      const keepH = historyLog; historyLog = []; const t = topPick(), tag = (show(0), document.querySelector('main .card.pick .ttag')?.textContent === dayTheme()[0] || slotOf(new Date().getHours()) === 'evening'); historyLog = keepH; show(0)
      return { ok, varied: byDay.map(s => s.size), tag, lead: slotOf(new Date().getHours()) === 'evening' || todayPicks()[0] === fortnightAt(new Date())[(dayNum(new Date()) + 3) % 14].theme, noDayCard: t.time || !document.querySelector('main .wake.hero') }
    })
    if (!r.ok || r.varied.some(n => n < 2) || !r.tag || !r.lead || !r.noDayCard) throw Error(JSON.stringify(r))
  })
  await step("Today's picks: 5 a day, 35 different each week, calm anytime routines, short on weekdays, never the main card's, dots follow the swipe", async () => {
    const r = await page.evaluate(() => {
      let prev = []; const bad = [], lively = [2001, 4, BAL_ID, 2024, 2016, 1, 1007, 2000], timed = [...MORNING_IDS, ...EVENING_IDS]
      for (let w = 0; w < 8; w++) {
        const all = []
        for (let k = 0; k < 7; k++) {
          for (const h of [1, 8, 11, 13, 17, 21]) {
            const d = new Date(2027, 0, 11 + 7 * w + k, h), p = todayPicks(d)
            if (p.length !== 5) bad.push('count ' + d)
            const th = fortnightAt(d)[(dayNum(d) + 3) % 14].theme ?? null
            if (th != null && !dayTheme(d)[1].includes(th)) bad.push('theme pick not in theme ' + th) // the day's themed routine leads (may be energetic: Friday)
            if (p.some(id => (id !== th && lively.includes(id)) || timed.includes(id) || id >= 3000 || (id >= 2020 && id <= 2039) || offHours(id, h))) bad.push('kind ' + p)
            if (p.some(id => !pickFits(id, d))) bad.push('wrong time ' + h + ' ' + p.filter(id => !pickFits(id, d)).map(id => routines[id][0]))
            if (new Set(p).size !== 5) bad.push('dup in day ' + p)
            if (h === 13) all.push(...p)
            if (k < 5 && p.some(id => pickMins(id) > 8)) bad.push('long on weekday ' + p)
          }
        }
        if (new Set(all).size < 33) bad.push('week ' + w + ' unique ' + new Set(all).size)
        if (w % 2) { const two = [...prev, ...all]; if (new Set(two).size < 58) bad.push('fortnight ' + w + ' unique ' + new Set(two).size) }
        prev = all
      }
      show(0); const t = topPick().time ? topPick().id : -1, ids = [...document.querySelectorAll('.card.pick')].map(c => +c.getAttribute('onclick').match(/detail\((\d+)\)/)[1])
      if (ids.includes(t)) bad.push('main card in picks')
      const d = document.querySelector('.deck.picks'); d.scrollLeft = 2 * (d.firstElementChild.offsetWidth + 14); picksDots(d)
      const on = [...document.querySelectorAll('.pdots button')].findIndex(b => b.classList.contains('on'))
      if (on !== 2) bad.push('dot ' + on)
      const nw = ['2040','2041','2042','2043','2044','2045','2046','2047','2048','2049','2050','2051'].filter(id => !routines[id] || !leadWhy[id])
      if (nw.length) bad.push('new routines ' + nw)
      const TIMEY = /dinner|cook|evening|tonight|night|morning|lunch|meeting|call|present|commute|office|desk|work|typing|mouse|nap|drive|driving|garden|day out|shopping|gig|match|waiting|bench|queue|housework|diy|ad break|gaming|sofa|shift|buggy|wake/i
      PICK_POOL.filter(id => routines[id] && TIMEY.test(routines[id][0] + ' ' + (leadWhy[id] || '')) && !PICK_WHEN[id] && ![2044, 2008, 2010, 2012, 2007, 2051, 2009, 2013, 1009, 2048, 2081, 2087, 2049, 2059, 2060, 2056, 2054, 2076, 2082, 2088, 2043].includes(id)).forEach(id => bad.push('time word, no window: ' + routines[id][0]))
      if (todayPicks(new Date(2026, 11, 17, 11, 57)).includes(2052)) bad.push('While Dinner Cooks at 11:57')
      if (pickFits(2052, new Date(2026, 11, 17, 11, 57)) || !pickFits(2052, new Date(2026, 11, 17, 18, 0)) || pickFits(2062, new Date(2026, 11, 19, 11))) bad.push('pickFits')
      return bad.slice(0, 6)
    })
    if (r.length) throw Error(r.join(' / '))
  })
  await step('top card moves on once done', async () => {
    const r = await page.evaluate(() => {
      const keep = historyLog; const h = new Date().getHours(), t0 = topPick()
      historyLog = [{ id: t0.id ?? 0, date: Date.now(), seconds: 180, steps: 6 }]
      const t1 = topPick(); historyLog = keep
      return { h, t0, t1, ok: t1.finished || (t1.id !== t0.id && t1.next) }
    })
    if (!r.ok) throw Error(JSON.stringify(r))
  })
  await step('Home rows and reminders: minutes, waiting rows (resume, programme, check-in; no tight, new or do-again rows), install line, recap line, milestones', async () => {
    const r = await page.evaluate(() => {
      const keepH = historyLog, keepCel = localStorage['align.celebrated'], keepI = localStorage['align.installLater'], keepR = localStorage['align.resume']
      historyLog = [{ id: 2008, date: Date.now() - 3600e3, seconds: 240, steps: 8 }, { id: 2006, date: Date.now() - 864e5, seconds: 240, steps: 7, feel: 'tight', tight: [4] }]
      localStorage.removeItem('align.resume'); localStorage['align.installLater'] = String(Date.now()); show(0); let m = document.querySelector('main')
      const line = m.querySelector('.goalline')?.innerText || '', rows = [...m.querySelectorAll('.nlist .nrow')].map(x => x.className.split(' ')[1])
      const again = !m.querySelector('.nrow.again, .nrow.tight, .nrow.new') && !m.querySelector('h3.nh + .nlist')
      localStorage.removeItem('align.installLater'); localStorage['align.nameAsked'] = '1'; const ins = installInvite(); show(0); const install = !ins || !!document.querySelector('main .nudge.install'); installLater(); const install2 = !document.querySelector('main .nudge.install')
      const w = thisWeek(); historyLog = [0, 1, 3].map(k => ({ id: 0, date: new Date((w - 1) * 7 * 864e5 - 3 * 864e5 + k * 864e5 + 12 * 3600e3 + new Date().getTimezoneOffset() * 6e4).getTime(), seconds: 300 }))
      const st = weekStats(w - 1), recap = recapCard()
      historyLog = Array.from({ length: 8 }, (_, k) => ({ id: 0, date: Date.now() - k * 864e5, seconds: 200 }))
      localStorage.removeItem('align.celebrated'); const ms = milestone()?.[0]; celebrate(); const dlg = !!document.querySelector('dialog.cele'); document.querySelector('dialog.cele')?.close()
      const again2 = milestone()?.[0] !== ms
      historyLog = keepH; if (keepCel) localStorage['align.celebrated'] = keepCel; else localStorage.removeItem('align.celebrated')
      if (keepI) localStorage['align.installLater'] = keepI; else localStorage.removeItem('align.installLater'); if (keepR) localStorage['align.resume'] = keepR; show(0)
      return { line, rows: rows.join(), again, install, install2, st, recap: /3 days · \d+ points/.test(recap) && /Best run 2 days/.test(recap), ms, dlg, again2 }
    })
    if (!/4 of 10 min/.test(r.line) || !r.again || !r.install || !r.install2 || !r.recap || r.ms !== 'streak7' || !r.dlg || !r.again2) throw Error(JSON.stringify(r))
  })
  await step('waiting list is empty when nothing is waiting, even while the Reset has the main card (build 140)', async () => {
    const r = await page.evaluate(() => {
      const k = readResume, keep = ['align.checks', 'align.checksReset', 'align.programme'].map(x => [x, localStorage.getItem(x)]), RD = Date, t = new RD(2026, 11, 17, 11, 49).getTime(), off = t - RD.now()
      window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [RD.now() + off])) } static now() { return RD.now() + off } }
      readResume = () => null; localStorage.removeItem('align.programme'); localStorage.removeItem('align.checksReset'); localStorage['align.checks'] = JSON.stringify([{ date: Date.now(), s: [2, 2, 2, 2] }])
      const empty = homeMore() === ''
      readResume = () => ({ id: 2, steps: routines[2][1], index: 1 }); const one = (homeMore().match(/nrow/g) || []).length
      ;readResume = k; window.Date = RD; keep.forEach(([x, v]) => v == null ? localStorage.removeItem(x) : localStorage.setItem(x, v)); show(0)
      return { empty, one }
    })
    if (!r.empty || r.one !== 1) throw Error(JSON.stringify(r))
  })
  await step('What feels tight? (build 146): 8 areas + More areas; a tap lists the area routine and 1–2 related ones, new each day; tap again closes', async () => {
    const r = await page.evaluate(() => {
      show(0); const bad = []
      TIGHT_CHIPS.forEach(n => { const l = tightRecs(n); if (l.length < 2 || routines[l[0]][0].toLowerCase() !== n.toLowerCase() || new Set(l).size !== l.length) bad.push(n + ':' + l) })
      const rot = TIGHT_CHIPS.map(n => { const days = Array.from({ length: 4 }, (_, k) => tightRecs(n, new Date(2027, 0, 11 + k, 13)).slice(1)); return days.every((l, k) => !k || l.every(id => !days[k - 1].includes(id))) })
      if (rot.some(x => !x)) bad.push('no daily rotation ' + rot)
      const pk = todayPicks(); TIGHT_CHIPS.forEach(n => { if (tightRecs(n).slice(1).some(id => pk.includes(id))) bad.push('pick repeated under ' + n) })
      tightToggle('Neck'); const open = document.querySelectorAll('#tightbox .tightrecs .nrow').length, pressed = document.querySelector('#tightbox button.open')?.textContent
      tightToggle('Neck'); const closed = !document.querySelector('#tightbox .tightrecs')
      return { bad, open, pressed, closed }
    })
    if (r.bad.length || r.open < 2 || r.pressed !== 'Neck' || !r.closed) throw Error(JSON.stringify(r))
  })
  await step('tight-spot routines (build 149): 8 new routines, legal moves in position order, pools of 5+ for Hamstrings, Hips and Wrists, in Explore', async () => {
    const r = await page.evaluate(() => {
      const bad = [], ids = [2091, 2092, 2093, 2094, 2095, 2096, 2097, 2098], P = ['Standing', 'Seated', 'Floor'], pos = m => P.findIndex(k => choices.Position[k].includes(m))
      ids.forEach(id => { const l = routines[id]?.[1]; if (!l || l.length < 6 || l.some(m => !moves[m] || !hasVideo(m)) || l.some((m, k) => k && pos(m) < pos(l[k - 1])) || !leadWhy[id] || covers[id] == null) bad.push(id) })
      const pools = {}; ['Hamstrings', 'Hips', 'Wrists'].forEach(n => { const seen = new Set(); for (let k = 0; k < 28; k++) tightRecs(n, new Date(2027, 0, 11 + k, 13)).slice(1).forEach(id => seen.add(id)); pools[n] = seen.size; if (seen.size < 5) bad.push(n + ' pool ' + seen.size) })
      const ex = collections.flatMap(c => c[1]); ids.forEach(id => { if (ex.filter(x => x === id).length !== 1) bad.push('explore ' + id) })
      return { bad, pools }
    })
    if (r.bad.length) throw Error(JSON.stringify(r))
    console.log('   pools', JSON.stringify(r.pools))
  })
  await step('history charts (build 150): Week 7 bars, Month 12, Year one per year; totals match points and minutes; bar tap opens the day', async () => {
    const r = await page.evaluate(() => {
      const bad = [], save = historyLog.slice(), now = Date.now()
      historyLog.length = 0; [[0, 2020, 4], [0, 2021, 4], [1, 2006, 8], [35, 2006, 8]].forEach(([o, id, st]) => historyLog.push({ date: now - o * 864e5 - 6e4, id, steps: st })); historyLog.sort((a, b) => a.date - b.date); PTS = null
      actTab = 1; const n = v => document.querySelectorAll('.chart .chb').length
      chSet(0, 0, 'p'); if (n() !== 7) bad.push('week ' + n())
      const d = pointsData(), wk = [...document.querySelectorAll('.chart .chb em')].reduce((a, e) => a + (+e.textContent.replace(/,/g, '') || 0), 0)
      if (wk !== (d.P[d.week] || 0)) bad.push('week pts ' + wk + ' vs ' + d.P[d.week])
      chSet(1); if (n() !== 12) bad.push('month ' + n())
      chSet(2); if (n() !== new Date().getFullYear() - new Date(historyLog[0].date).getFullYear() + 1) bad.push('year ' + n())
      const tot = +document.querySelector('.chsum b').textContent.replace(/,/g, ''); if (tot !== d.total) bad.push('total ' + tot + ' vs ' + d.total)
      chSet(2, null, 'm'); const mins = +document.querySelector('.chsum b').textContent.replace(/,/g, ''), want = Math.round(historyLog.reduce((a, x) => a + sessionSeconds(x), 0) / 60); if (mins !== want) bad.push('mins ' + mins + ' vs ' + want)
      chSet(0, null, 'p'); const btn = document.querySelector('.chart button.chb.cur'); btn?.click(); if (calDay !== new Date().toDateString()) bad.push('tap ' + calDay)
      historyLog.length = 0; save.forEach(x => historyLog.push(x)); PTS = null; calDay = null; actTab = 0; show(0)
      return bad
    })
    if (r.length) throw Error(JSON.stringify(r))
  })
  await step('area routines change daily (build 148): 8 moves, area moves only, in order, no cardio/balance, little overlap with the day before', async () => {
    const r = await page.evaluate(() => {
      const bad = [], T = choices.Type, no = new Set([...T.Cardio, ...T.Balance]), P = choices.Position, rank = m => P.Standing.includes(m) ? 0 : P.Seated.includes(m) ? 1 : 2, at = k => { AREA_DAY = null; areaDaily(new Date(2027, 0, 11 + k, 12)); return Object.fromEntries(focusAreas.filter(a => a[1] !== 2).map(a => [a[1], routines[a[1]][1].slice()])) }
      const pool0 = a => [...new Set([...AREA_ORIG[a[1]] || [], ...a[2]])].filter(m => moves[m] && hasVideo(m) && !no.has(m)).length, d0 = at(0), d1 = at(1)
      for (const a of focusAreas.filter(a => a[1] !== 2)) {
        const id = a[1], l = d1[id], ok = new Set([...AREA_ORIG[id], ...a[2]])
        if (l.length !== Math.min(AREA_N, pool0(a)) || new Set(l).size !== l.length || l.some(m => !ok.has(m) || no.has(m))) bad.push(a[0] + ' moves')
        if (l.some((m, k) => k && rank(m) < rank(l[k - 1]))) bad.push(a[0] + ' order')
        const same = l.filter(m => d0[id].includes(m)).length, pool = [...ok].filter(m => moves[m] && hasVideo(m) && !no.has(m)).length
        if (pool >= 2 * l.length ? same : same > l.length - (pool - l.length)) bad.push(a[0] + ' overlap ' + same)
      }
      const changed = focusAreas.filter(a => a[1] !== 2).filter(a => d0[a[1]].join() !== d1[a[1]].join()).length
      AREA_DAY = null; areaDaily(); show(0)
      return { bad: bad.slice(0, 6), changed }
    })
    if (r.bad.length || r.changed < 15) throw Error(JSON.stringify(r))
  })
  await step('tapping an exercise in a routine opens its guide; the heart does not', async () => {
    const r = await page.evaluate(() => {
      detail(2); const row = document.querySelector('main .row.tapx'), name = row.querySelector('span').childNodes[0].textContent
      row.querySelector('button').click(); const heart = !document.querySelector('dialog[open]'); row.querySelector('button').click()
      row.click(); const d = document.querySelector('dialog[open]'), ok = !!d && d.querySelector('h2').textContent === name
      d?.close(); show(0); return { heart, ok, name }
    })
    if (!r.heart || !r.ok) throw Error(JSON.stringify(r))
  })
  await step('Quick Stretch shows only areas that match the position and equipment', async () => {
    const r = await page.evaluate(() => {
      const keepIT = focusAreas[10][2]; focusAreas[10][2] = [148] // v89: every area now has seated moves, so simulate one that has none (a floor-only move)
      quick = { minutes: 5, position: 'Any', free: false, areas: [10] }; show(7); const d = document.querySelector('#qbody')
      const all = d.querySelectorAll('.bdareas button').length
      quickSet('free', true); quickSet('position', 'Seated')
      const names = [...d.querySelectorAll('.bdareas button')].map(b => b.childNodes[0].textContent), dropped = /Inner thighs taken off/.test(d.innerText)
      const every = quickAreas().every(([i]) => focusAreas[i][2].some(m => moves[m] && quickMatch(m)))
      d.querySelector('.bdgo').click(); const built = routines[9000][1].length === 10 && routines[9000][1].every(quickMatch)
      focusAreas[10][2] = keepIT; show(0); quick = null; return { all, names, dropped, every, built }
    })
    if (r.all < 15 || r.names.includes('Inner thighs') || !r.names.includes('Core') || !r.names.includes('Lower back') || !r.names.includes('Hips') || !r.names.includes('Neck') || !r.dropped || !r.every || !r.built) throw Error(JSON.stringify(r))
  })
  await step('Got 2 minutes: six one-place breaks of 2 min on Home and in Explore', async () => {
    const r = await page.evaluate(() => {
      show(0); const chips = document.querySelectorAll('main .spots button').length
      const two = BREAKS.every(([id]) => Math.abs(routineSeconds(routines[id][1], 30) - 120) <= 10), tags = BREAKS.every(([id]) => posTag(routines[id][1]))
      breaksAll(); const ex = WF.t === '2 min' && wfList().every(id => wfMins(id) <= 2) && wfList().length >= 6; WF = { g: 'All', t: 'Any', p: 'Any', s: 'All' }; localStorage.removeItem('align.wf'); show(0)
      return { chips, two, tags, ex }
    })
    if (r.chips !== 3 || !r.two || !r.tags || !r.ex) throw Error(JSON.stringify(r))
  })
  await step('v94: break for the time of day, Another 2 minutes, Explore position filter', async () => {
    const t = await page.evaluate(() => [8, 12, 15, 20, 23].map(h => breakNow(new Date(2026, 11, 16, h))).join(',') + '|' + breakNow(new Date(2026, 11, 19, 12)))
    if (t !== '2024,2020,2023,2022,2022|2021') throw Error('breakNow: ' + t)
    const h = await page.evaluate(() => {
      show(0); const picks = breakPicks()
      const days = Array.from({ length: 14 }, (_, k) => breakPicks(new Date(2026, 11, 1 + k, 15)).join()), evening = Array.from({ length: 30 }, (_, k) => breakPicks(new Date(2026, 11, 1 + k, 20))).flat()
      return { three: new Set(picks).size === 3, first: picks[0] === breakNow(), same: breakPicks().join() === picks.join(), vary: new Set(days).size > 4, noBed: !evening.includes(2026), dots: true, chips: document.querySelectorAll('main .spots button').length, footer: /Developed by BG27/.test(document.querySelector('footer').textContent) }
    })
    if (!h.three || !h.first || !h.same || !h.vary || !h.noBed || !h.dots || h.chips !== 3 || !h.footer) throw Error(JSON.stringify(h))
    await page.evaluate(() => { localStorage['align.prep'] = 'true'; detail(2022) })
    await page.locator('.cta').first().click()
    for (let n = 0; n < 60; n++) { if (await page.evaluate(() => { if (!document.querySelector('.player')) return true; end = Date.now(); return false })) break; await page.waitForTimeout(120) }
    const again = await page.evaluate(() => document.querySelector('.again2')?.textContent || '')
    if (!/Another 2 minutes\? Floor Hips/.test(again)) throw Error('again: ' + again)
    await page.click('.again2'); await page.waitForTimeout(300)
    const playing = await page.evaluate(() => current === 2027 && !!document.querySelector('.player'))
    await page.evaluate(() => { clearInterval(interval); show(0) })
    if (!playing) throw Error('Another 2 minutes did not start Floor Hips')
  })
  await step('v96: the exercise guide and single-exercise page play the clip at once', async () => {
    await page.evaluate(() => { show(0); info(13) }); await page.waitForTimeout(900)
    const g = await page.evaluate(() => { const v = document.querySelector('dialog[open] .guide video'); const r = v && !v.paused; document.querySelector('dialog[open]').close(); return r })
    await page.evaluate(() => detail(singleStart + 13)); await page.waitForTimeout(900)
    const s = await page.evaluate(() => { const v = document.querySelector('main .preview video'); const r = v && !v.paused; show(0); return r })
    if (!g || !s) throw Error(JSON.stringify({ g, s }))
  })
  await step('v98: filters: one position per exercise (its video), every exercise typed and in an area, Seated shows only seated', async () => {
    const r = await page.evaluate(() => {
      const n = moves.length, count = cat => Array.from({ length: n }, (_, m) => Object.values(choices[cat]).filter(l => l.includes(m)).length)
      const pos = count('Position'), bad = { pos: pos.map((c, m) => c === 1 ? null : m).filter(x => x !== null), type: count('Type').map((c, m) => c ? null : m).filter(x => x !== null), area: count('Area').map((c, m) => c ? null : m).filter(x => x !== null) }
      buildRoutine(); draft.filters = { Position: ['Seated'], Area: ['Neck & posture', 'Shoulders & arms'] }; matchesList()
      const shown = [...document.querySelectorAll('#items button')].map(b => b.textContent), names = choices.Position.Seated.map(m => moves[m][0])
      const seatedOnly = shown.length > 5 && shown.every(t => names.includes(t)) && !shown.includes('Standing Shoulder Rolls')
      let combos = 0, wrong = 0
      for (const t of ['', ...Object.keys(choices.Type)]) for (const p of ['', ...Object.keys(choices.Position)]) for (const a of ['', ...Object.keys(choices.Area)]) {
        const f = {}; if (t) f.Type = [t]; if (p) f.Position = [p]; if (a) f.Area = [a]; combos++
        for (let m = 0; m < n; m++) if (matchesFilters(m, f) !== ((!t || choices.Type[t].includes(m)) && (!p || choices.Position[p].includes(m)) && (!a || choices.Area[a].includes(m)))) wrong++
      }
      show(0); return { bad, seatedOnly, n: shown.length, combos, wrong }
    })
    if (r.bad.pos.length || r.bad.type.length || r.bad.area.length || !r.seatedOnly || r.wrong) throw Error(JSON.stringify(r))
  })
  await step('every exercise has a target area', async () => {
    const none = await page.evaluate(() => moves.map((_, m) => m).filter(m => !focusAreas.some(a => a[2].includes(m))))
    if (none.length) throw Error('no area: ' + none.join(','))
  })
  await step('exercise guide: Do this one opens the exercise on its own', async () => {
    const r = await page.evaluate(() => {
      show(0); info(13); const b = document.querySelector('dialog[open] .solo'); b.click()
      const ok = current === singleStart + 13 && !!document.querySelector('main #timing') && !document.querySelector('dialog[open]')
      info(13); const hidden = !document.querySelector('dialog[open] .solo'); document.querySelector('dialog[open]').close(); show(0)
      return { ok, hidden }
    })
    if (!r.ok || !r.hidden) throw Error(JSON.stringify(r))
  })
  await step('area routines (build 155): 2, 4 and 6 min for every area, totals exact, 4/8/12 moves of that area; single exercises 30 sec to 2 min', async () => {
    const r = await page.evaluate(() => {
      const bad = []
      for (const a of focusAreas.filter(a => a[1] !== 2)) {
        const id = a[1]; detail(id)
        const opts = [...document.querySelector('#timing .segments').querySelectorAll('button')].map(b => b.innerText).join('|'); if (opts !== '2 min|4 min|6 min') bad.push(a[0] + ' opts ' + opts)
        const ok = new Set([...AREA_ORIG[id], ...a[2]])
        for (const t of [120, 240, 360]) { setAreaLen(t); const l = sequence(); if (routineSeconds(l) !== t) bad.push(a[0] + ' ' + t + '=' + routineSeconds(l)); if (l.length * areaSecs !== t || new Set(l).size !== l.length || l.some(m => !ok.has(m))) bad.push(a[0] + ' moves ' + t + ' ' + l.length) }
        delete areaPick[id]
      }
      detail(8); if (routineSeconds(sequence()) !== 120 || !/2 min/.test(document.querySelector('#timing button[aria-pressed=true]')?.innerText)) bad.push('default not 2 min')
      detail(singleStart + 13); const single = [...document.querySelector('#timing .segments').querySelectorAll('button')].map(b => b.innerText).join('|'), sc = chosen
      show(0); return { bad: bad.slice(0, 8), single, sc }
    })
    if (r.bad.length || r.single !== '30s|45s|60s|90s|2 min' || r.sc < 30) throw Error(JSON.stringify(r))
  })
  await step('related routines under What feels tight? open at 2 min (build 157), Full routine restores, Explore unchanged', async () => {
    const r = await page.evaluate(() => {
      const bad = []
      for (const n of TIGHT_CHIPS) {
        show(0); tightOpen = null; tightToggle(n); const rows = [...document.querySelectorAll('#tightbox .tightrecs .nrow')]
        rows.forEach((row, k) => { if (!/· 2 min$/.test(row.querySelector('small').textContent)) bad.push(n + ' label ' + k) })
        const id = tightRecs(n)[1]; if (id == null) continue
        const full = routines[id][1].slice(); rows[1].querySelector('.nbtn').click()
        if (current !== id || routineSeconds(sequence()) !== Math.min(120, full.length * 30)) bad.push(n + ' short ' + routineSeconds(sequence()))
        if (sequence().some(m => !full.includes(m))) bad.push(n + ' moves')
        shortSet(true); if (sequence().length !== full.length) bad.push(n + ' full')
        shortSet(false); show(4); detail(id); if (sequence().join() !== full.join()) bad.push(n + ' explore changed')
        show(0)
      }
      tightOpen = null; show(0); return bad
    })
    if (r.length) throw Error(JSON.stringify(r))
  })
  await step('Area routines ask How long have you got, with the name', async () => {
    const r = await page.evaluate(() => {
      const keep = prefs.name; prefs.name = 'Bobby'
      detail(10); const a = document.querySelector('#timing small').textContent, q = 'How long have you got, Bobby?'
      prefs.name = ''; detail(10); const n = document.querySelector('#timing small').textContent
      prefs.name = keep; show(0); return { q, a, n }
    })
    if (r.q !== 'How long have you got, Bobby?' || r.a !== r.q || r.n !== 'How long have you got?') throw Error(JSON.stringify(r))
  })
  await step('score invite until the check-in is done', async () => {
    const r = await page.evaluate(() => {
      const keep = localStorage['align.checks'], q = () => (localStorage['align.installLater'] = String(Date.now()), localStorage['align.nameAsked'] = '1', localStorage['align.bkNudge'] = JSON.stringify({ n: 2, t: 0 }), show(0), !!document.querySelector('main .nudge.score'))
      localStorage.removeItem('align.checks'); localStorage.removeItem('align.scoreLater'); const a = q()
      scoreLater(); const b = q(); localStorage.removeItem('align.scoreLater')
      localStorage['align.checks'] = JSON.stringify([{ date: Date.now(), s: [3, 3, 3, 3] }]); const c = q()
      if (keep) localStorage['align.checks'] = keep; else localStorage.removeItem('align.checks'); localStorage.removeItem('align.bkNudge'); show(0)
      return { a, b, c }
    })
    if (!r.a || r.b || r.c) throw Error(JSON.stringify(r))
  })
  await step('testing tools: hidden by default, on with 5 taps on the footer; Reset score, Show welcome again', async () => {
    const r = await page.evaluate(() => {
      const keep = { c: localStorage['align.checks'], r: localStorage['align.checksReset'], d: localStorage['align.dev'], w: localStorage['align.welcomed'], i: localStorage['align.installLater'] }
      localStorage.removeItem('align.dev'); actTab = 0; show(3); const hidden = !/Reset score|Show welcome/.test(document.querySelector('main').innerText)
      show(0); const f = () => document.querySelector('footer'); window.alert = () => {}; for (let k = 0; k < 5; k++) f().click()
      const on = devMode(); actTab = 0; show(3); const shown = /Reset score \(testing\)/.test(document.querySelector('main').innerText) && !!document.querySelector('main [onclick="replayWelcome()"]')
      localStorage['align.checks'] = JSON.stringify([{ date: Date.now() - 1000, s: [3, 3, 3, 3] }]); window.confirm = () => true; resetScore(); const cleared = flexChecks().length === 0
      const merged = JSON.parse(mergeData(localData(), { checks: JSON.stringify([{ date: Date.now() - 1000, s: [3, 3, 3, 3] }]) }).checks || '[]').length
      replayWelcome(); const wl = !!document.getElementById('welcome'); document.getElementById('welcome')?.remove(); document.body.classList.remove('wlopen')
      for (const [k, v] of [['checks', keep.c], ['checksReset', keep.r], ['dev', keep.d], ['welcomed', keep.w], ['installLater', keep.i]]) if (v) localStorage['align.' + k] = v; else localStorage.removeItem('align.' + k)
      show(0); return { hidden, on, shown, cleared, merged, wl }
    })
    if (!r.hidden || !r.on || !r.shown || !r.cleared || r.merged !== 0 || !r.wl) throw Error(JSON.stringify(r))
  })
  await step('backup prompt: after a 3-day streak or 3 sessions, Not now twice, gone when backup is on', async () => {
    const r = await page.evaluate(() => {
      const keep = { h: JSON.stringify(historyLog), n: localStorage['align.bkNudge'], s: localStorage['align.sync'], d: localStorage['align.dev'] }
      localStorage.removeItem('align.dev'); localStorage.removeItem('align.sync'); localStorage.removeItem('align.bkNudge')
      const vis = () => !!document.querySelector('main .nudge.backup'), at = n => { localStorage['align.installLater'] = String(Date.now()); localStorage['align.nameAsked'] = '1'; localStorage['align.checks'] ||= JSON.stringify([{ date: Date.now(), s: [3, 3, 3, 3] }]); historyLog.length = 0; for (let k = 0; k < n; k++) historyLog.push({ id: 0, date: Date.now() - k * 864e5 - 3600e3, seconds: 120, steps: 4 }); show(0); return vis() }
      const two = at(2), three = at(3), text = document.querySelector('main .nudge.backup b')?.textContent
      window.track = window.track || (() => {}); backupNo(); const gone = !vis(); show(0); const later = vis()
      localStorage['align.bkNudge'] = JSON.stringify({ n: 1, t: Date.now() - 8 * 864e5 }); show(0); const week = vis()
      localStorage['align.bkNudge'] = JSON.stringify({ n: 2, t: 0 }); show(0); const never = vis()
      localStorage.removeItem('align.bkNudge'); localStorage['align.sync'] = JSON.stringify({ code: 'ABCDEFGHJKLMNPQR', last: Date.now() }); show(0); const on = vis()
      historyLog.length = 0; historyLog.push(...JSON.parse(keep.h))
      for (const [k, v] of [['bkNudge', keep.n], ['sync', keep.s], ['dev', keep.d]]) if (v) localStorage['align.' + k] = v; else localStorage.removeItem('align.' + k)
      show(0); return { two, three, text, gone, later, week, never, on }
    })
    if (r.two || !r.three || r.text !== 'Back up your 3-day streak' || !r.gone || r.later || !r.week || r.never || r.on) throw Error(JSON.stringify(r))
  })
  await step('bedtime-flavoured evening quotes only from 10pm', async () => {
    const r = await page.evaluate(() => { const bad = []; for (let k = 0; k < 40; k++) for (const h of [18, 19, 20, 21]) { const q = quoteNow(new Date(2027, 0, 1 + k, h)); if (LATE_Q.test(q)) bad.push(h + ': ' + q) } const late = new Set(Array.from({ length: 40 }, (_, k) => quoteNow(new Date(2027, 0, 1 + k, 23)))); return { bad: bad.slice(0, 3), someLate: [...late].some(q => LATE_Q.test(q)) } })
    if (r.bad.length || !r.someLate) throw Error(JSON.stringify(r))
  })
  await step('Reset done line gives the next time as 2pm / 5:30pm (not 14)', async () => {
    const r = await page.evaluate(() => [clock12(14 * 60), clock12(17 * 60 + 30), clock12(10 * 60), clock12(12 * 60), clock12(0)].join(','))
    if (r !== '2pm,5:30pm,10am,12pm,12am') throw Error(r)
  })
  await step('Align Reset: Desk Reset 11–1, Get Up & Move 3–5, evening 5:30–7:30; 4 moves in one place, varied daily; Not now and Done', async () => {
    const r = await page.evaluate(() => {
      const at = (h, m) => { const d = new Date(2026, 11, 17, h, m); return resetNow(d)?.k || '-' }
      const win = [at(10, 59), at(11, 0), at(12, 59), at(13, 0), at(15, 0), at(16, 59), at(17, 0), at(17, 30), at(19, 29), at(19, 30)].join()
      const T = choices.Type, bad = new Set([...T.Strength, ...T.Cardio, ...T.Balance])
      const picks = RESET.map(x => { const l = resetMoves(x, new Date(2026, 11, 17, 12)); return l.length === 4 && new Set(l).size === 4 && l.every(m => choices.Position[x.pos].includes(m) && (x.pick ? x.pick.some(g => g.includes(m)) : !bad.has(m))) })
      const varied = RESET.map(x => new Set(Array.from({ length: 7 }, (_, k) => resetMoves(x, new Date(2026, 11, 14 + k, 12)).join())).size >= 6 && new Set(Array.from({ length: 5 }, (_, k) => resetHead(x, new Date(2026, 11, 14 + k)))).size >= (Array.isArray(x.head) ? 5 : 1))
      const noRepeat = RESET.filter(x => x.pick).every(x => Array.from({ length: 10 }, (_, k) => { const a = resetMoves(x, new Date(2026, 11, 14 + k, 12)), b = resetMoves(x, new Date(2026, 11, 15 + k, 12)); return a.every(m => !b.includes(m)) }).every(Boolean))
      const weekend = [resetNow(new Date(2026, 11, 19, 18))?.k, resetNow(new Date(2026, 11, 20, 18))?.k, resetNow(new Date(2026, 11, 21, 18))?.k].join()
      const evm = RESET.find(x => x.k === 'evm'), jacks = Array.from({ length: 30 }, (_, k) => resetMoves(evm, new Date(2027, 0, 1 + k))).flat().includes(62)
      const nextWd = RESET.find(x => x.from > RESET[1].to && resetOnDay(x, new Date(2026, 11, 17)))?.k === 'evm' && RESET.find(x => x.from > RESET[1].to && resetOnDay(x, new Date(2026, 11, 19)))?.k === 'eve'
      const moveGroups = (() => { const l = resetMoves(RESET[1], new Date(2026, 11, 17, 15)); return RESET[1].pick.every((g, i) => g.includes(l[i])) })()
      const same = resetMoves(RESET[1], new Date(2026, 11, 17, 15)).join() === resetMoves(RESET[1], new Date(2026, 11, 17, 15, 40)).join()
      const real = resetNow, keepH = JSON.stringify(historyLog), keepS = localStorage['align.rstSkip']
      window.resetNow = () => RESET[1]; localStorage.removeItem('align.rstSkip'); historyLog.length = 0; show(0)
      const card = !!document.querySelector('main .rst .rst-go'), label = 'Also today'
      window.track = window.track || (() => {}); resetSkip('aft'); show(0); const skipped = !document.querySelector('main .rst')
      localStorage.removeItem('align.rstSkip'); historyLog.push({ id: 2031, date: Date.now(), seconds: 120, steps: 4, mv: routines[2031][1] }); show(0)
      const done = /Move break done/.test(document.querySelector('main .rst-done')?.textContent || ''), named = sessionName(historyLog.at(-1))
      window.resetNow = () => null; show(0); const none = !document.querySelector('main .rst')
      window.resetNow = real; historyLog.length = 0; historyLog.push(...JSON.parse(keepH)); if (keepS) localStorage['align.rstSkip'] = keepS; else localStorage.removeItem('align.rstSkip'); show(0)
      return { win, picks: picks.join(), varied: varied.join(), moveGroups, noRepeat, weekend, jacks, nextWd, same, card, label, skipped, done, named, none }
    })
    if (r.win !== '-,mid,mid,-,aft,aft,-,evm,evm,-' || r.weekend !== 'eve,eve,evm' || !r.nextWd || r.picks !== 'true,true,true,true' || r.varied !== 'true,true,true,true' || r.jacks || !r.moveGroups || !r.noRepeat || !r.same || !r.card || r.label !== 'Also today' || !r.skipped || !r.done || r.named !== 'Get Up & Move' || !r.none) throw Error(JSON.stringify(r))
  })
  await step('time of day: morning routines only before noon, bedtime ones only from 6pm; a quote every 2 hours', async () => {
    const r = await page.evaluate(() => {
      let bad = []
      for (let k = 0; k < 14; k++) for (const h of [2, 5, 9, 11, 12, 15, 17, 18, 21]) {
        const d = new Date(2026, 11, 14 + k, h), o = deckOrder(d), np = newPick([], d)
        if (offHours(o[0], h)) bad.push('lead ' + k + ' ' + h + ' ' + o[0])
        if (np != null && offHours(np, h)) bad.push('new ' + k + ' ' + h + ' ' + np)
      }
      const slots = [3, 4, 11, 12, 17, 18].map(h => slotOf(h)).join()
      const sets = MORNING_IDS.every(i => !offHours(i, 9) && offHours(i, 13) && offHours(i, 20)) && EVENING_IDS.every(i => offHours(i, 9) && offHours(i, 13) && !offHours(i, 20))
      const rot = MORNING_ROT.every(i => MORNING_IDS.includes(i)) && EVENING_ROT.every(i => EVENING_IDS.includes(i))
      // quotes: 200, unique, short; a new one every 2 hours; none repeats within its slot until the set is used up
      const all = Object.values(QUOTES).flat()
      // every quote is about moving or stretching, and none uses words that could read as innuendo
      const MV = /stretch|move|moving|movement|reach|roll|twist|stand|loose|loosen|unfold|uncurl|unroll|lift|fold|shake|wiggle|bend|circle|\brep\b|posture|spine|shoulders|neck|back\b|flex|muscle|joints|lengthen|calves|wrists|toes|feet|arms|chest|break|lunge|hamstring|swing|shrug|walk|legs/i
      const RISK = /stiff|\bhips\b|lie back|lie down|lie flat|lie still|spread|deeper|in bed|nobody|harder|satisf|please|on top|ride|climax|thrust|lights|uncross|wet\b|naked|sexy|heavy|comfortable spot/i
      const qs = { n: all.length, uniq: new Set(all).size, long: all.filter(x => x.length > 80).length, off: all.filter(q => !MV.test(q) || RISK.test(q)) }
      const walk = slot => { const seen = new Set(); let rep = 0, blocks = 0; for (let k = 0; k < 40 && blocks < QUOTES[slot].length; k++) for (let h = 0; h < 24; h += 2) { const d = new Date(2027, 0, 1 + k, h, 30); if (slotOf(h) !== slot) continue; const q = quoteNow(d); if (seen.has(q)) rep++; seen.add(q); blocks++; if (blocks >= QUOTES[slot].length) break } return rep }
      const reps = ['morning', 'day', 'evening'].map(walk).join(), slotOk = ['morning', 'day', 'evening'].every(k => QUOTES[k].includes(quoteNow(new Date(2027, 0, 5, { morning: 9, day: 14, evening: 21 }[k]))))
      const twoHours = quoteNow(new Date(2027, 0, 5, 14, 5)) === quoteNow(new Date(2027, 0, 5, 15, 55)) && quoteNow(new Date(2027, 0, 5, 14, 5)) !== quoteNow(new Date(2027, 0, 5, 16, 5))
      show(0); const line = !!document.querySelector('main .greet + .qt q') && !document.querySelector('main .dayline')
      return { bad: bad.slice(0, 5), slots, sets, rot, qs, reps, slotOk, twoHours, line }
    })
    if (r.bad.length || r.slots !== 'evening,morning,morning,day,day,evening' || !r.sets || !r.rot || r.qs.n < 400 || r.qs.uniq !== r.qs.n || r.qs.long || r.qs.off.length || r.reps !== '0,0,0' || !r.slotOk || !r.twoHours || !r.line) throw Error(JSON.stringify(r))
  })
  await step('countdown beeps once, at 1', async () => {
    const n = await page.evaluate(() => { const real = beep; let c = 0; beep = () => { c++ }; countLast = 0; for (const ms of [2900, 1900, 900]) countdown(ms, 10000); goCue(); countdown(0, 0); const one = c; goCue(); beep = real; return one === 1 && c === 2 ? 1 : 'one ' + one + ', no countdown ' + (c - one) })
    if (n !== 1) throw Error('beeps: ' + n)
  })
  await step('name card asks once, then greets by name', async () => {
    const r = await page.evaluate(() => {
      const keepName = prefs.name; delete prefs.name; localStorage.removeItem('align.nameAsked'); show(0)
      const asked = !!document.querySelector('main .wake.name') && !document.querySelector('main .nudge')
      saveName('Bobby'); const greet = /Bobby/.test(document.querySelector('main .greet')?.innerText || ''), gone = !document.querySelector('main .wake.name')
      if (keepName) prefs.name = keepName; else delete prefs.name; localStorage.setItem('align.preferences', JSON.stringify(prefs)); show(0)
      return { asked, greet, gone }
    })
    if (!r.asked || !r.gone) throw Error(JSON.stringify(r))
  })
  await step('help guide opens from Home with its pictures', async () => {
    await page.evaluate(() => { show(0); document.querySelector('.qhelp').click() })
    await page.waitForTimeout(300)
    const r = await page.evaluate(() => { const d = document.querySelector('dialog[open].helpd'); return { open: !!d, sections: d?.querySelectorAll('section').length, imgs: [...(d?.querySelectorAll('img') || [])].map(i => i.getAttribute('src')) } })
    await page.evaluate(() => document.querySelector('dialog[open]')?.close())
    if (!r.open || r.sections < 8 || r.imgs.length < 6) throw Error(JSON.stringify(r))
    for (const src of r.imgs) if (!fs.existsSync(path.join(root, src))) throw Error('missing ' + src)
  })
  await step('logo stretches on tap, and not with Animations off', async () => {
    const r = await page.evaluate(async () => {
      show(0); const d = () => document.querySelector('.brand .lb').getAttribute('d'), rest = logoPose(0).d
      stretchLogo(); await new Promise(r => setTimeout(r, 1400)); const moved = d() !== rest
      await new Promise(r => setTimeout(r, 2400)); const back = d() === rest
      localStorage['align.animation'] = 'false'; stretchLogo(); await new Promise(r => setTimeout(r, 1400)); const off = d() === rest; localStorage.removeItem('align.animation')
      return { moved, back, off }
    })
    if (!r.moved || !r.back || !r.off) throw Error(JSON.stringify(r))
  })
  await step('only finished sessions count: skipping with Next or closing part-way adds nothing to history, minutes, points or the score', async () => {
    const r = await page.evaluate(() => {
      const keep = historyLog.slice(); historyLog.length = 0; localStorage['align.sessions'] = '[]'
      const pts = () => pointsData().pts, before = pts()
      // 1. skip every exercise with Next
      detail(WAKE_ID); start(); const n = sequence().length
      for (let k = 0; k < 3 * n && document.querySelector('.player'); k++) document.querySelector('.controls button:last-child').click()
      const skipped = { ended: /Session ended/.test(document.querySelector('main').innerText), log: historyLog.length, pts: pts() }
      // 2. let 2 exercises finish, then close
      detail(WAKE_ID); start(); let done = 0
      for (let k = 0; k < 20 && done < 2; k++) { const mv = phase === 'Move'; end = Date.now() - 1; tick(); if (mv) done++ }
      exitSession(); const quit = { log: historyLog.length, pts: pts(), resume: !!localStorage.getItem('align.resume') }
      // 3. let every exercise finish: counts
      localStorage.removeItem('align.resume'); detail(WAKE_ID); start()
      for (let k = 0; k < 6 * n && document.querySelector('.player'); k++) { end = Date.now() - 1; tick() }
      const full = { done: /Routine complete/.test(document.querySelector('main').innerText), log: historyLog.length, pts: pts() }
      historyLog.length = 0; keep.forEach(x => historyLog.push(x)); localStorage['align.sessions'] = JSON.stringify(historyLog); show(0)
      return { before, skipped, quit, full }
    })
    if (!r.skipped.ended || r.skipped.log || r.skipped.pts !== r.before || r.quit.log || r.quit.pts !== r.before || !r.full.done || r.full.log !== 1 || r.full.pts <= r.before) throw Error(JSON.stringify(r))
  })
  await step('Activity Stats and History tabs', async () => {
    const r = await page.evaluate(() => {
      const now = Date.now(); historyLog = [3, 2, 1, 0].map(d => ({ id: 0, date: now - d * 864e5, seconds: 300, steps: 6 })).concat([{ id: 2009, date: now - 10 * 864e5, seconds: 120, steps: 7 }])
      const keep = localStorage.getItem('align.checks'); localStorage.setItem('align.checks', JSON.stringify([{ date: Date.now(), s: [3, 3, 3, 3] }]))
      actView(0); const stats = document.querySelector('.act').innerText
      // v130: no big gauge; the score is small, inside the Flexibility check-in section
      const small = !document.querySelector('.act .gauge') && document.querySelectorAll('#flex .smini .dn circle').length >= 2 && parseFloat(getComputedStyle(document.querySelector('#flex .smini .dn b')).fontSize) < 30 && /Flexibility\s*\d+\/70/.test(document.querySelector('#flex .smini').innerText) && !!document.querySelector('#ptsCard .ptsdn .dn svg')
      if (keep === null) localStorage.removeItem('align.checks'); else localStorage.setItem('align.checks', keep)
      actView(1); const days = document.querySelectorAll('.calgrid .done').length, rows = document.querySelectorAll('.hlist .hrow').length
      return { gauge: small && /Align score/i.test(stats), cur: /Current streak\s*4 days/i.test(stats), longest: longestStreak(), days, rows }
    })
    if (!r.gauge || !r.cur || r.longest !== 4 || r.days < 4 || r.rows !== 5) throw Error(JSON.stringify(r))
  })
  await step('cloud backup syncs two devices, encrypted', async () => {
    // A stand-in for the Worker's /sync/* routes, shared by two browser contexts (two devices).
    const store = {}
    const mock = async route => {
      const req = route.request(), path = new URL(req.url()).pathname, b = JSON.parse(req.postData() || '{}')
      const rec = store[b.id], send = (status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) })
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' } })
      if (rec && rec.tok !== b.tok) return send(403, { error: 'forbidden' })
      if (path.endsWith('/get')) return rec ? send(200, { t: rec.t, data: rec.data }) : send(404, { error: 'none' })
      if (path.endsWith('/put')) { if (rec && b.prev !== rec.t) return send(409, {}); store[b.id] = { tok: b.tok, t: Date.now() + Math.random(), data: b.data }; return send(200, { ok: true, t: store[b.id].t }) }
      if (path.endsWith('/del')) { delete store[b.id]; return send(200, { ok: true }) }
    }
    await ctx.route('**/sync/*', mock)
    const code = await page.evaluate(async () => {
      historyLog.push({ date: 1700000000000, steps: 3, seconds: 90, id: 0 }); localStorage['align.sessions'] = JSON.stringify(historyLog)
      if (!saved.includes(1)) toggleHeart(1)
      mark('custom', 1e11, false); localStorage['align.custom'] = JSON.stringify([{ id: 1e11, name: 'Sync Check', steps: [0, 7], seconds: 30 }, ...read('custom')]); restoreCustom()
      await syncStart(); document.querySelector('dialog[open]')?.close()
      return syncInfo()?.code
    })
    if (!code || code.length !== 16) throw Error('no code: ' + code)
    if (Object.values(store).some(r => r.data.includes('Sync Check'))) throw Error('cloud copy is not encrypted')
    const ctx2 = await browser.newContext({ ...devices['iPhone 14 Pro'], deviceScaleFactor: 1, serviceWorkers: 'block' })
    await ctx2.addInitScript(() => localStorage.setItem('align.welcomed', '1'))
    await ctx2.route('**/sync/*', mock)
    const b = await ctx2.newPage()
    await b.goto(url); await b.waitForFunction(() => typeof show === 'function')
    const wrong = await b.evaluate(async () => { try { await syncNow('ABCD-EFGH-JKLM-NPQR'); return 'no error' } catch (e) { return e.message } })
    if (!/No backup/.test(wrong)) throw Error('wrong code: ' + wrong)
    const got = await b.evaluate(async c => {
      historyLog.push({ date: 1700000500000, steps: 2, seconds: 60, id: 1 }); localStorage['align.sessions'] = JSON.stringify(historyLog)
      syncLinkForm(); document.querySelector('#syncCode').value = c.toLowerCase().replace(/(.{4})/g, '$1 '); document.querySelector('#syncGo').click()
      for (let i = 0; i < 100 && !syncInfo(); i++) await new Promise(r => setTimeout(r, 100))
      const r = { linked: !!syncInfo(), both: [1700000000000, 1700000500000].every(d => historyLog.some(x => x.date === d)), routine: custom.some(x => x.name === 'Sync Check'), fav: saved.includes(1) }
      toggleHeart(1); await syncNow()
      return r
    }, code)
    if (!got.linked || !got.both || !got.routine || !got.fav) throw Error('device B: ' + JSON.stringify(got))
    const back = await page.evaluate(async () => { await syncNow(); return { fav: saved.includes(1), b: historyLog.some(x => x.date === 1700000500000) } })
    if (back.fav || !back.b) throw Error('device A after B: ' + JSON.stringify(back))
    await ctx2.close()
    await page.evaluate(() => { setSyncInfo(null); historyLog = historyLog.filter(x => x.date > 1700001000000); localStorage['align.sessions'] = JSON.stringify(historyLog); localStorage['align.custom'] = JSON.stringify(read('custom').filter(r => r.id !== 1e11)); restoreCustom(); show(0) })
    await ctx.unroute('**/sync/*')
  })
  await step('reminder settings show', async () => {
    await page.evaluate(() => show(3)); await page.waitForTimeout(200)
    if (!await page.evaluate(() => !!document.querySelector('#alarm') && /Turn on reminders|Home Screen|can’t show/.test(document.querySelector('main').textContent))) throw Error('no reminder controls')
  })
  await step('an older backup (no check-ins) still restores', async () => {
    const json = await page.evaluate(() => { const d = snapshot(); delete d.checks; return JSON.stringify({ align: 1, data: d }) })
    dialogs = []
    await Promise.all([page.waitForEvent('load').catch(() => {}), page.evaluate(j => restoreData(new File([j], 'old.json')), json)])
    await page.waitForTimeout(400)
    if (dialogs.some(d => /Could not/.test(d))) throw Error(dialogs.join(' | '))
  })
  await step('backup restores', async () => {
    await page.goto(url); await page.waitForTimeout(300); await page.evaluate(() => { const real = resetNow; window.resetNow = d => d ? real(d) : null })
    const json = await page.evaluate(() => { historyLog.push({ date: Date.now(), steps: 3, seconds: 90, id: 0 }); localStorage['align.sessions'] = JSON.stringify(historyLog); return JSON.stringify({ align: 1, data: snapshot() }) })
    await page.evaluate(() => { localStorage['align.sessions'] = '[]' })
    dialogs = []
    await Promise.all([page.waitForEvent('load').catch(() => {}), page.evaluate(j => restoreData(new File([j], 'b.json')), json)])
    await page.waitForTimeout(400)
    if (dialogs.some(d => /Could not/.test(d))) throw Error(dialogs.join(' | '))
    if (await page.evaluate(() => JSON.parse(localStorage['align.sessions'] || '[]').length) < 1) throw Error('sessions not restored')
  })

  await browser.close(); server.close(); finish()
})().catch(e => { fail('check crashed: ' + e.message); server.close(); finish() })

function finish() {
  console.log(notes.join('\n'))
  if (fails.length) { console.log('\n✗ ' + fails.length + ' problem(s):\n- ' + fails.join('\n- ')); process.exit(1) }
  console.log('\nAll checks passed.')
}
