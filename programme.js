// R9 (v27): adaptive programmes. One programme at a time, stored in 'align.programme' as
// {g: goal index, start, days: sessions a week (3/5/7), floor: floor exercises allowed, base: check-in scores at the start}.
// Each session is built when it's opened (routine id 9100) from the goal's areas and adapts to:
// - the week's phase (Foundation 6 min → Build 8 → Deepen/Consolidate 10, longer holds when deepening);
// - feedback on earlier programme sessions (each "Too easy" +1 level, "Too much" −1, levels −2…+2: ±2 min, 45 s holds above 0);
// - a lighter session every 4th time and after 4+ days off (missed days never break the plan);
// - extra moves for the weakest check-in test (if it's one of the goal's areas) and for areas marked still tight last time.
// Progress counts days with a finished programme session; a second session on the same day is extra practice.
const PROG_ID=9100
const programmes=[
 {name:'Touch Your Toes',about:'Loosen hamstrings, calves and lower back so you can fold further with less effort.',weeks:3,areas:['Hamstrings','Calves','Lower back'],test:0,cover:8},
 {name:'Open Hips',about:'Ease hips stiff from sitting, for easier squats, stairs and sitting cross-legged.',weeks:3,areas:['Hips','Inner thighs','Glutes'],test:2,cover:13},
 {name:'Desk Reset',about:'Undo hours at a desk: neck, upper back, chest, wrists, lower back and hips.',weeks:2,areas:['Neck','Upper back','Chest','Wrists','Lower back','Hips'],test:3,cover:19},
 {name:'Shoulder Freedom',about:'Reach overhead and behind your back more easily, without shrugging.',weeks:3,areas:['Shoulders','Chest','Upper back','Arms'],test:1,cover:31},
 {name:'Back Care',about:'Gentle mobility and core control for a calmer lower back.',weeks:3,areas:['Lower back','Core','Hips','Hamstrings'],test:null,cover:10},
 {name:'Whole Body Flow',about:'A balanced daily habit that reaches every major area.',weeks:4,areas:['Neck','Shoulders','Upper back','Lower back','Hips','Hamstrings','Calves','Core'],test:null,cover:4},
 // v84 (owner): a four-week morning habit
 {name:'Morning Mobility',about:'A morning habit to wake your body up: neck, shoulders, back, hips and legs.',weeks:4,areas:['Neck','Shoulders','Upper back','Lower back','Hips','Hamstrings','Calves'],test:null,cover:34},
 // v1.26 (owner): five one-week plans (added at the end so saved programmes keep their index). calm: gentle warm-up, no marching.
 {name:'Neck & Shoulder Relief',about:'A week to ease a stiff neck and tight shoulders from screens, phones and stress.',weeks:1,areas:['Neck','Shoulders','Upper back','Chest'],test:null,cover:132},
 {name:'Fresh Legs',about:'A week for legs that stand, walk or run a lot: calves, hamstrings, quads and feet.',weeks:1,areas:['Calves','Hamstrings','Quads','Hips','Feet & ankles'],test:null,cover:52},
 {name:'Hands & Wrists',about:'A week for hands and wrists that type, scroll and grip all day.',weeks:1,areas:['Hands','Wrists','Arms','Shoulders'],test:null,cover:144},
 {name:'Sleep Easy',about:'A calm week of evening sessions: slow stretches for the neck, back and hips to help you wind down.',weeks:1,areas:['Neck','Upper back','Lower back','Hips','Hamstrings'],test:null,cover:118,calm:true},
 {name:'Steady on Your Feet',about:'A week of balance and stability for ankles, calves, hips and core.',weeks:1,areas:['Feet & ankles','Calves','Glutes','Core'],test:null,cover:65},
 // v1.27 (owner): four more two-week plans (added at the end, so saved programmes keep their index).
 {name:'Stand Taller',about:'Two weeks to undo the slump: open the chest, wake up the upper back and switch on your core and glutes.',weeks:2,areas:['Upper back','Chest','Neck','Core','Glutes'],test:null,cover:33},
 {name:'Happy Knees',about:'Strength and mobility around the knee for easier stairs, squats and getting up from low seats.',weeks:2,areas:['Quads','Knees','Glutes','Hips','Calves'],test:null,cover:21},
 {name:'Better Rotation',about:'Turn more freely through your back and hips: for golf, racket sports, swimming and checking over your shoulder.',weeks:2,areas:['Upper back','Lower back','Hips','Shoulders','Core'],test:null,cover:114},
 {name:'Commuter Reset',about:'For long drives, trains and flights: ease stiff hips, a tired back, a heavy neck and swollen ankles.',weeks:2,areas:['Hips','Lower back','Neck','Calves','Feet & ankles'],test:null,cover:14}
]
const calmWarm=[2,28,0,163,30,16]
const phaseNames={1:['Foundation'],2:['Foundation','Deepen'],3:['Foundation','Build','Deepen'],4:['Foundation','Build','Deepen','Consolidate']}
const phaseText={Foundation:'learning the moves',Build:'a little more each time',Deepen:'longer holds',Consolidate:'making it stick'}
const phaseMinutes={Foundation:6,Build:8,Deepen:10,Consolidate:10}
const testAreas=['Hamstrings','Shoulders','Hips','Neck']
const areaAt=name=>focusAreas.findIndex(a=>a[0]===name)
const warmMoves=[6,0,18,1,7,34,22,61,33,5]
let progSeconds=30
// An ended programme is kept with its end time (v28), so ending it on one device also ends it on synced devices.
const readProg=()=>{try{const p=JSON.parse(localStorage.getItem('align.programme')||'null');return p&&!p.ended?p:null}catch{return null}}
function saveProg(p){
 if(p)return localStorage.setItem('align.programme',JSON.stringify(p))
 try{const old=JSON.parse(localStorage.getItem('align.programme')||'null');if(old)localStorage.setItem('align.programme',JSON.stringify({...old,ended:Date.now()}))}catch{localStorage.removeItem('align.programme')}
}
const progSessions=p=>p?historyLog.filter(x=>x.id===PROG_ID&&x.prog===p.g&&x.date>=p.start):[]
const progDone=p=>new Set(progSessions(p).map(x=>day(new Date(x.date)))).size
// v1.25 (owner): every programme runs 1–4 weeks, chosen when you start it (p.weeks; older plans use the programme's own length).
const progWeeks=p=>p.weeks||programmes[p.g].weeks
const progTotal=p=>progWeeks(p)*p.days
function progLevel(p){
 let L=0
 for(const x of progSessions(p))L=Math.max(-2,Math.min(2,L+(x.feel==='easy')-(x.feel==='hard')))
 return L
}
function seeded(s){
 return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
}
function weakestTest(){
 const c=flexChecks().at(-1)
 return c?c.s.indexOf(Math.min(...c.s)):null
}
// The next session for programme p (or the last one, once it's complete).
function progPlan(p=readProg()){
 const P=programmes[p.g],done=progDone(p),total=progTotal(p),d=Math.min(done,total-1)
 const W=progWeeks(p),week=Math.floor(d/p.days),phase=W===1?['Foundation','Build','Deepen'][Math.min(2,Math.floor(d*3/total))]:phaseNames[W][Math.min(week,W-1)]
 const sess=progSessions(p),last=sess.at(-1),L=progLevel(p)
 const gap=last?Math.floor((Date.now()-last.date)/864e5):0
 const back=gap>=4,light=(d+1)%4===0&&!back,deep=['Deepen','Consolidate'].includes(phase)
 const minutes=Math.max(4,Math.min(14,phaseMinutes[phase]+2*L-(back||light?2:0)))
 const seconds=back||light?30:Math.min(60,30+(L>0?15:0)+(deep?15:0))
 const why=[W===1?`Your one-week plan: ${phase}, ${phaseText[phase]}.`:`Week ${week+1} of ${W}: ${phase}, ${phaseText[phase]}.`]
 if(L>0)why.push('Longer and deeper: your sessions have felt too easy.')
 if(L<0)why.push('Gentler: a recent session felt like too much.')
 if(back)why.push(`Welcome back: a lighter session after ${gap} days off.`)
 if(light)why.push('Every 4th session is lighter, so you recover.')
 const goal=P.areas.map(areaAt).filter(i=>i>=0),extra=[]
 const w=weakestTest()
 if(w!==null&&goal.includes(areaAt(testAreas[w]))){extra.push(areaAt(testAreas[w]));why.push(`Extra ${testAreas[w].toLowerCase()}: your weakest check-in test (${flexTests[w][0].toLowerCase()}).`)}
 const tight=(last?.tight||[]).filter(a=>focusAreas[a]&&!extra.includes(a)).slice(0,2)
 if(tight.length){extra.push(...tight);why.push(`Extra ${tight.map(a=>focusAreas[a][0].toLowerCase()).join(' and ')}: still tight last time.`)}
 if(w===null)why.push('Do a flexibility check-in to tailor it further.')
 const ok=m=>p.floor||!choices.Position.Floor.includes(m)
 const rnd=seeded(p.start%1e9+d*7919)
 const mix=list=>{const a=[...new Set(list)].filter(ok);for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const n=Math.max(6,Math.round(minutes*60/seconds)),used=new Set()
 const warm=mix(P.calm?calmWarm:warmMoves).slice(0,n>=8?2:1)
 warm.forEach(m=>used.add(m))
 const pools=Object.fromEntries([...goal,...extra].map(a=>[a,mix(focusAreas[a][2])]))
 const cycle=[...extra,...goal].filter(a=>pools[a].length),main=[]
 for(let k=0;main.length<n-warm.length-1&&cycle.length;k++){
  const pool=pools[cycle[k%cycle.length]]
  const m=pool.find(x=>!used.has(x))??pool[k%pool.length]
  used.add(m);main.push(m)
 }
 const holds=mix([...goal,...extra].flatMap(a=>focusAreas[a][2]).filter(m=>longHolds.has(m)&&!used.has(m)))
 const cool=holds[0]??(p.floor?11:3)
 return {d,done,total,week,phase,minutes,seconds,why,light,back,steps:[...warm,...byPosition(main),cool]}
}
function progOpen(){
 const p=readProg()
 if(!p)return progList()
 const plan=progPlan(p)
 routines[PROG_ID]=[programmes[p.g].name+' · Day '+(plan.d+1),plan.steps]
 progSeconds=plan.seconds
 document.querySelector('dialog[open]')?.close()
 detail(PROG_ID)
}
function progWhy(){
 const p=readProg()
 if(!p)return ''
 const plan=progPlan(p)
 return `<div class="pwhy"><b>Why today looks like this</b><ul>${plan.why.map(t=>`<li>${t}</li>`).join('')}</ul><button class="link" onclick="progOverview()">Programme overview ›</button></div>`
}
function recommendedProg(){
 const w=weakestTest()
 if(w!==null)return programmes.findIndex(x=>x.test===w)
 const tight=tightAreas().map(a=>focusAreas[a][0])
 let best=5,score=0
 programmes.forEach((x,i)=>{const s=x.areas.filter(a=>tight.includes(a)).length;if(s>score){score=s;best=i}})
 return best
}
function progRows(q=''){
 const rec=recommendedProg(),active=readProg()
 return programmes.map((x,i)=>[x,i]).filter(([x])=>x.name.toLowerCase().includes(q)).map(([x,i])=>`<button class="row" onclick="progAbout(${i})"><div class="thumb">${art(x.cover)}</div><span>${x.name}<small>1–4 weeks · ${x.areas.slice(0,3).join(', ').toLowerCase()}${active?.g===i?' · <i class="ptag">Active</i>':i===rec?' · <i class="ptag">Suggested</i>':''}</small></span></button>`).join('')
}
function progList(){
 document.querySelector('dialog[open]')?.close()
 show(8)
}
// Explore → Programmes (v1.25): your programme, if you have one, then every plan.
function progPage(){
 const p=readProg(),rec=recommendedProg()
 const mine=p?`<h3 class="nh">Your programme</h3>${progCard()}`:''
 const card=i=>{const x=programmes[i]
 const tag=p?.g===i?'<i class="ptag">Active</i>':i===rec?'<i class="ptag">Suggested</i>':''
  return `<button class="pgcard" onclick="progAbout(${i})"><div class="thumb">${art(x.cover)}</div><span><b>${x.name}${tag}</b><small>${x.about}</small><em>${x.weeks} week${x.weeks>1?'s':''} · ${x.areas.slice(0,3).join(' · ')}${x.areas.length>3?' +'+(x.areas.length-3):''}</em></span></button>`}
 const ids=programmes.map((_,i)=>i).filter(i=>p?.g!==i),group=(t,l)=>l.length?`<h3 class="nh">${t}</h3><div class="pglist">${l.map(card).join('')}</div>`:''
 return `<p class="bdlead">Plans for 1 to 4 weeks that adapt to how each session feels, your check-ins and the days you miss. Each suggests a length; you can choose another.</p>${mine}${group('One-week plans',ids.filter(i=>programmes[i].weeks===1))}${group('Longer plans',ids.filter(i=>programmes[i].weeks>1).sort((a,b)=>programmes[a].weeks-programmes[b].weeks||a-b))}`
}
let progDraft
function progAbout(g){
 const p=readProg()
 if(p?.g===g)return progOverview()
 document.querySelector('dialog[open]')?.close()
 const x=programmes[g]
 progDraft={g,days:5,weeks:x.weeks,floor:true}
 modal(x.name,`<div class="flexart">${art(x.cover)}</div><p>${x.about}</p>
 <div class="chips static">${x.areas.map(a=>`<span>${a}</span>`).join('')}</div>
 <h3>How many weeks?</h3><div class="segments" id="pweeks">${[1,2,3,4].map(n=>`<button aria-pressed="${n===x.weeks}" onclick="progPick('weeks',${n},this)">${n}</button>`).join('')}</div>
 <h3>Sessions a week</h3><div class="segments" id="pdays">${[3,5,7].map(n=>`<button aria-pressed="${n===5}" onclick="progPick('days',${n},this)">${n}</button>`).join('')}</div>
 <p class="gnote" id="plen">${progLenText()}</p>
 <div class="group"><label class="setting">Include floor exercises<input type="checkbox" role="switch" class="switch" checked onchange="progDraft.floor=this.checked"></label></div>
 <h3>How it adapts</h3><ul class="pul"><li>Sessions grow from 6 to 10 minutes, with longer holds in the later weeks.</li><li>Tell it a session felt too easy or too much, and the next one changes.</li><li>Missed days don't break it; after a break you ease back in.</li><li>Your weakest check-in test and tight areas get extra moves.</li></ul>
 <button class="cta" onclick="startProg()">Start programme</button>`)
}
function progLenText(){const {g,weeks:w,days:d}=progDraft,x=programmes[g];return `${w*d} sessions over ${w} week${w>1?'s':''}`+(w===x.weeks?' · suggested':` · suggested ${x.weeks} weeks`)}
function progPick(k,n,b){progDraft[k]=n;b.parentNode.querySelectorAll('button').forEach(x=>x.ariaPressed=x===b);document.querySelector('#plen').textContent=progLenText()}
function startProg(){
 track('tap','prog-start')
 const p=readProg(),{g,days,weeks,floor}=progDraft
 if(p&&progDone(p)<progTotal(p)&&!confirm(`End ${programmes[p.g].name} and start ${programmes[g].name}? Your finished sessions stay in your history.`))return
 saveProg({g,start:Date.now(),days,weeks,floor,base:flexChecks().at(-1)?.s||null})
 progOverview()
}
function endProg(){
 const p=readProg()
 if(!p||!confirm(`End ${programmes[p.g].name}? Your finished sessions stay in your history.`))return
 saveProg(null)
 document.querySelector('dialog[open]')?.close()
 show(0)
}
function progOverview(){
 const p=readProg()
 if(!p)return progList()
 document.querySelector('dialog[open]')?.close()
 const x=programmes[p.g],plan=progPlan(p),done=progDone(p),total=progTotal(p),finished=done>=total,W=progWeeks(p)
 const today=progSessions(p).some(s=>day(new Date(s.date))===day(new Date()))
 const weeks=Array.from({length:W},(_,w)=>`<div class="pweek"><small>${W===1?'Foundation → Deepen':phaseNames[W][w]}</small><div>${Array.from({length:p.days},(_,k)=>{const n=w*p.days+k;return `<i class="${n<done?'done':n===done&&!finished?'next':''}"></i>`}).join('')}</div></div>`).join('')
 modal(x.name,`<div class="psum"><b>${finished?'Complete':'Day '+(plan.d+1)+' of '+total}</b><span>${done} session${done===1?'':'s'} done · ${W} week${W>1?'s':''} · ${p.days} a week${p.floor?'':' · no floor'}</span></div>
 <div class="pbar" style="--pct:${Math.round(done/total*100)}%"><i></i></div>${weeks}
 ${finished?progResult(p):`<h3>${today?'Next session':'Today'}: ${plan.minutes} min · ${plan.seconds} s holds</h3><ul class="pul">${plan.why.map(t=>`<li>${t}</li>`).join('')}</ul>
 <button class="cta" onclick="progOpen()">${today?'Do another session':'Start today’s session'}</button>`}
 <div class="tools"><button onclick="progList()">All programmes</button><button onclick="endProg()">${finished?'Clear':'End programme'}</button></div>`)
}
function progResult(p){
 const c=flexChecks().at(-1),sum=s=>s.reduce((a,b)=>a+b,0)
 const fresh=c&&c.date>p.start&&p.base
 return `<p>You finished ${programmes[p.g].name}. ${fresh?`Flexibility ${sum(c.s)}/20, ${sum(c.s)-sum(p.base)>=0?'+':''}${sum(c.s)-sum(p.base)} since you started.`:'Do a check-in to see how far you’ve come.'}</p>
 ${fresh?'':'<button class="cta" onclick="checkIn()">Check in now</button>'}<button class="pill" onclick="progList()">Choose your next programme</button>`
}
// Home card: the active programme, or an invitation.
function progCard(){
 const p=readProg()
 if(!p)return `<button class="prog" onclick="progList()"><span><b>Programmes</b>1–4 week plans that adapt as you go</span><em>›</em></button>`
 const x=programmes[p.g],done=progDone(p),total=progTotal(p)
 if(done>=total)return `<button class="prog" onclick="progOverview()"><span><b>${x.name} complete ★</b>See your progress and pick the next one</span><em>›</em></button>`
 const plan=progPlan(p),today=progSessions(p).some(s=>day(new Date(s.date))===day(new Date()))
 return `<div class="prog on"><button onclick="progOverview()"><span><small>${x.name} · Week ${plan.week+1}: ${plan.phase}</small><b>${today?'Done today ✓':'Day '+(plan.d+1)+' of '+total+' · '+plan.minutes+' min'}</b></span></button>
 <div class="pbar" style="--pct:${Math.round(done/total*100)}%"><i></i></div>
 ${today?'':`<button class="pill" onclick="progOpen()">Start</button>`}</div>`
}
