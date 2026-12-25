// Owner, 17 December 2026: the version people see is APP_VERSION, v1.0 from build 136, then v1.1, v1.2 … one step
// every release (after v1.9 comes v1.10; v2.0 only when the owner says). BUILD is the internal release number that ?v=, the service worker's
// cache and the anonymous usage stats use; it still goes up by one every release.
const BUILD='175',APP_VERSION='1.39'
const releaseLabel='Align v'+APP_VERSION+' · Updated <time datetime="2026-12-17">17 December 2026</time>'
const prefs=JSON.parse(localStorage.getItem('align.preferences')||'{}')
function preference(key,value){
 prefs[key]=value
 localStorage.setItem('align.preferences',JSON.stringify(prefs))
 applyAppearance()
}
// v23 brand: accents Terracotta (default), Sea, Sage, Sun; older accents map across. Theme Auto follows the phone.
const tintMap={Lavender:'Terracotta',Peach:'Terracotta',Mint:'Sage',Sky:'Sea'}
const darkMQ=matchMedia('(prefers-color-scheme: dark)')
function applyAppearance(){
 const t=prefs.theme||'Auto',light=t==='Light'||t==='Auto'&&!darkMQ.matches
 document.body.classList.toggle('light',light)
 document.body.dataset.tint=tintMap[prefs.tint]||prefs.tint||'Terracotta'
 document.body.classList.toggle('bigtext',!!prefs.bigtext) // v135: Large text while stretching
 document.querySelector('meta[name=theme-color]').content=light?'#F5EEE4':'#0F1C1D'
}
darkMQ.addEventListener?.('change',()=>{if((prefs.theme||'Auto')==='Auto')applyAppearance()})
const defaultSeconds=()=>prefs.seconds||30
function timeText(seconds){
 const m=Math.floor(seconds/60),s=seconds%60
 return [m?m+' min':'',s?s+' sec':''].filter(Boolean).join(' ')
}
function selectPref(label,key,values,fallback){
 return `<label class="setting">${label}<select onchange="preference('${key}',${typeof fallback==='number'?'+':''}this.value);show(3);document.querySelector('#settings').open=true">${values.map(v=>`<option value="${v}" ${v===(prefs[key]??fallback)?'selected':''}>${v}${['seconds','rest'].includes(key)?' sec':key==='goal'?' min':''}</option>`).join('')}</select></label>`
}
// Settings as grouped lists (v22): one card per group, rows divided by hairlines, toggles for on/off settings.
const toggle=(key,label)=>`<label class="setting">${label}<input type="checkbox" role="switch" class="switch" ${(key==='voice'?prefs.voice:enabled(key))?'checked':''} onchange="${key==='voice'?"preference('voice',this.checked)":"localStorage.setItem('align."+key+"',this.checked)"}"></label>`
const group=(title,rows,note='')=>`<h4 class="gcap">${title}</h4><div class="group">${rows}</div>${note?`<p class="gnote">${note}</p>`:''}`
function settings(){
 return `<details id="settings"><summary>Settings</summary>
 ${plusSettingHTML()}
 ${group('You',`<label class="setting">Name<input type="text" maxlength="32" placeholder="Your name" value="${safeText(prefs.name||'').replaceAll('"','&quot;')}" onchange="preference('name',this.value.trim())"></label>${selectPref('Daily goal','goal',[2,5,10,15,20,30,45,60],10)}`)}
 ${group('Sessions',selectPref('Exercise length','seconds',[15,30,45,60],30)+selectPref('Rest','rest',[0,5,10,15,30],0)+toggle('prep','5 sec preparation')+toggle('countdown','3-2-1 countdown')+toggle('breath','Breathing pace')+toggle('holds','Smart hold times'),'The countdown beeps before each exercise ends and before switching sides (with Timer sounds on). Breathing pace guides 4 seconds in, 6 out during held stretches (8 out in Sleep Ready). Smart hold times give long holds more time and quick moves less.')}
 ${group('Sound & motion',toggle('sound','Timer sounds')+`<label class="setting test"><button type="button" class="pill" aria-label="Test sound" onclick="testSound(this)">Test sound</button><span class="tstat" aria-live="polite">Plays the countdown beeps</span></label>`+toggle('silentbeep','Beep in silent mode')+toggle('flash','Screen flash')+toggle('voice','Voice cues')+toggle('animation','Animations'),'Beep in silent mode plays timer sounds even with the ringer off (iPhone), and may pause music while you stretch. Screen flash pulses the screen at 3-2-1 and at each new move. Voice depends on your device. Reduced Motion also limits animation.')}
 ${group('Appearance',selectPref('Theme','theme',['Auto','Light','Dark'],'Auto')+selectPref('Accent','tint',['Terracotta','Sea','Sage','Sun'],tintMap[prefs.tint]||'Terracotta')+`<label class="setting">Large text while stretching<input type="checkbox" role="switch" class="switch" ${prefs.bigtext?'checked':''} onchange="preference('bigtext',this.checked)"></label>`,'Large text makes the move name and instructions bigger still, for reading with the phone further away.')}
 <h4 class="gcap">Daily reminder</h4>${reminderPanel()}
 ${group('Backup & sync',syncRows()+'<button class="setting" onclick="exportData()">Export backup file<span>›</span></button><button class="setting" onclick="document.querySelector(\'#restore\').click()">Restore from file<span>›</span></button>','Cloud backup is end-to-end encrypted with your sync code and works across your devices. A backup file saves the same data on this device; keep it private.')}
 <input type="file" hidden id="restore" accept=".json,application/json" onchange="restoreData(this.files[0]);this.value=''">
 ${group('About',`<button class="setting" onclick="openSite('about/')">About Align<span>›</span></button><button class="setting" onclick="helpGuide()">How Align works<span>›</span></button><button class="setting" onclick="privacy()">Privacy<span>›</span></button>`+toggle('usage','Share anonymous usage')+`<div class="setting">Version<span class="val">${releaseLabel.replace(/^Align /,'').replace(' · Updated',' ·')}</span></div>${appNative()?'':`<button class="setting" onclick="checkUpdate(this.querySelector('span'))">Check for updates<span>›</span></button>`}`)}
 ${devMode()?group('Testing',`<button class="setting" onclick="replayWelcome()">Show welcome screen again<span>›</span></button><button class="setting" onclick="resetScore()">Reset score<span>›</span></button><button class="setting" onclick="localStorage.setItem('align.dev','0');show()">Turn testing tools off<span>›</span></button>`):''}
 </details>`
}
async function checkUpdate(b){
 try{
  b.textContent='Checking…'
  const reg=await navigator.serviceWorker.getRegistration()
  if(!reg)throw Error()
  await reg.update()
  b.textContent=reg.installing||reg.waiting?'Updating…':'Up to date'
 }catch{b.textContent='Check online again'}
}
function download(name,type,text){
 if(appNative()){const file=new File([text],name,{type});if(navigator.canShare?.({files:[file]})){navigator.share({files:[file]}).catch(()=>{});return}}
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type}))
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
function calendarFile(){
 const time=document.querySelector('#alarm').value
 if(!time)return
 const date=new Date()
 date.setHours(...time.split(':').map(Number),0,0)
 if(date<=new Date())date.setDate(date.getDate()+1)
 const start=new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,19).replace(/[-:]/g,'')
 download('Align-daily.ics','text/calendar',[
 'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Align//Daily//EN','BEGIN:VEVENT','UID:align-daily-'+Date.now()+'@align',
 'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+start,'DURATION:PT'+(prefs.goal||10)+'M','RRULE:FREQ=DAILY','SUMMARY:Daily stretch with Align','URL:'+appURL(),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Time to stretch','TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'))
}
const challenges=[
 ['Morning stretch',7,[1,6,1,0]],['Posture reset',14,[0,1000,6,9]],['Flexibility',30,[7,2003,11,12,2002]],['Runner’s mobility',14,[3000,3001,13,11,3002]]
]
function progress(c){
 if(!c)return 0
 const plan=challenges[c.number]
 return new Set(historyLog.filter(x=>x.date>=c.start&&plan[2].includes(x.id)).map(x=>day(new Date(x.date)))).size
}
function challengeCards(){
 const log=prefs.plans||{}
 return challenges.map(([title,n,keys],i)=>{
  const c=log[i],days=progress(c)
  const played=c&&historyLog.some(x=>x.date>=c.start&&keys.includes(x.id)&&day(new Date(x.date))===day(new Date()))
  const next=keys[days%keys.length]
  return `<div class="plan"><strong>${title}</strong><p>${days>=n?'★ Completed':c?days+' / '+n+' days · '+(played?'Done today':routines[next][0]):n+' days'}</p>
  ${days<n&&!played?`<button class="pill" onclick="joinPlan(${i},${next})">${c?'Continue':'Join'}</button>`:''}</div>`
 }).join('')
}
function joinPlan(number,id){
 const log=prefs.plans||{}
 log[number]??={number,start:Date.now()}
 preference('plans',log)
 detail(id)
}
function achievements(){
 const badges=[[historyLog.length>=1,'First session'],[historyLog.length>=10,'10 sessions'],[historyLog.length>=50,'50 sessions'],[streak()>=7,'7-day streak'],[custom.length>0,'Routine creator'],...pointBadges().map(b=>[b[2],b[1]])]
 return `<details class="card-d"><summary>Challenges & badges<small>${badges.filter(b=>b[0]).length}/${badges.length} badges</small></summary><p class="gnote">Finish a programme routine on separate days. Rest days won’t erase progress.</p><div class="group">${challengeCards()}</div><h4 class="gcap">Badges</h4><div class="badges">${badges.map(([won,title])=>`<span class="${won?'won':''}">${won?'★':'○'} ${title}</span>`).join('')}</div></details>`
}
// v30/v31: a 3-minute routine on Home that fits the time of day: Wake Up 4am–noon, Sleep Ready 6pm–4am, neither in
// the afternoon (both stay in Explore). One tap on Start begins it; after a session that day it shows "Done today ✓".
// v50: the one "do this now" card on Home. Morning: Wake Up; evening: Sleep Ready; afternoon: today's pick. It
// carries the greeting (the date line and the "Today ·" line are gone).
// v52: once the morning or afternoon card's routine is done, it gives way to the next routine in today's order not yet
// done today ("Next ·"); once Sleep Ready is done (or everything is), a slim "Done for today" line.
// Build 126 (owner: Home should feel new each day): the morning card rotates daily between Wake Up, First Light, Morning
// Flow and Wake Up in Bed, the evening card between Sleep Ready, Bedtime Floor and Unwind (Wake Up and Sleep Ready come
// round most often). Morning ones only 4am–noon, bedtime ones only 6pm–4am. Once one of them is done, the card moves on.
const MORNING_ROT=[2004,1,2014,2004,2026],EVENING_ROT=[2005,2015,2005,2003] // Wake Up, First Light, Morning Flow, Wake Up in Bed; Sleep Ready, Bedtime Floor, Unwind
// build 142 (owner): no daytime main card any more ("Up next" / "Today · theme"); the day's themed routine leads
// Today's picks instead (before 6pm), tagged with the theme. themeNext() is the same choice the card made.
function themeNext(d=new Date(),forPicks=false,skip=new Set()){
 const today=new Set(historyLog.filter(x=>day(new Date(x.date))===day(d)).map(x=>x.id)),wkend=[0,6].includes(d.getDay())
 const order=deckOrder(d),[lead,...rest]=forPicks?order.slice(0,dayTheme(d)[1].length):order // picks: only the theme's own routines
 return [...(wkend&&lead!==2&&(!forPicks||dayTheme(d)[1].includes(2))?[2]:[]),lead,...rest].find(id=>routines[id]&&!skip.has(id)&&(forPicks||!today.has(id))&&!offHours(id,d.getHours())&&(!forPicks||pickFits(id,d)&&!MORNING_IDS.includes(id)&&!EVENING_IDS.includes(id)&&([0,6].includes(d.getDay())||pickMins(id)<=8)))
}
function topPick(){
 const now=new Date(),hour=now.getHours(),slot=slotOf(hour),morning=slot==='morning',evening=slot==='evening'
 const since=new Date();if(hour<4)since.setDate(since.getDate()-1);since.setHours(morning?4:evening?18:0,0,0,0)
 const doneAny=ids=>historyLog.some(x=>ids.includes(x.id)&&x.date>=+since)
 const today=new Set(historyLog.filter(x=>day(new Date(x.date))===day(now)).map(x=>x.id))
 const [lead,...rest]=deckOrder(),wkend=[0,6].includes(now.getDay()),n=dayNum(hour<4?new Date(+now-864e5):now)
 // v68: weekends offer the longer Head to Toe first; build 125: no carousel on Home now, so today's themed lead comes first
 const next=[...(wkend&&lead!==2?[2]:[]),lead,...rest].find(id=>!today.has(id)&&!offHours(id))
 if(evening){const id=EVENING_ROT[n%EVENING_ROT.length];return doneAny(EVENING_IDS)?{finished:true}:{id,time:true,slot}}
 if(morning&&!doneAny(MORNING_IDS))return {id:MORNING_ROT[n%MORNING_ROT.length],time:true,slot}
 return next==null?{finished:true}:{id:next,next:morning||today.size>0,weekend:wkend&&next===2}
}
// v58: anyone without a check-in gets this card in the top spot until they do it (then never again). Not now hides it
// for 7 days ('align.scoreLater').
const scoreInvite=()=>!flexChecks().length&&Date.now()-(+localStorage.getItem('align.scoreLater')||0)>7*864e5
function scoreLater(){localStorage.setItem('align.scoreLater',Date.now());show(0)}
// v59 (owner): while the invite shows, it shares the top spot with the routine card as a swipe (invite first, the
// routine card peeking at the side, dots under).
// v68: milestones celebrated once each on Home: streaks of 7/30/100/365 days, 10/50/100/250 days stretched, and a
// check-in that beats the one before ('align.celebrated').
function milestone(){
 const seen=JSON.parse(localStorage.getItem('align.celebrated')||'[]'),st=streak(),days=new Set(historyLog.map(x=>day(new Date(x.date)))).size,c=flexChecks()
 const list=[...[365,100,30,7].filter(n=>st>=n).slice(0,1).map(n=>['streak'+n,n+'-day streak','You’ve stretched '+n+' days in a row. Keep it going!']),
  ...[250,100,50,10].filter(n=>days>=n).slice(0,1).map(n=>['days'+n,n+' days stretched','That’s '+n+' days you’ve made time for yourself.'])]
 if(c.length>1){const t=x=>x.s.reduce((a,b)=>a+b,0),a=t(c.at(-1)),b=t(c.at(-2));if(a>b)list.push(['score'+c.at(-1).date,'Flexibility up '+(a-b),'Your check-in went from '+b+'/20 to '+a+'/20. The stretching is working.'])}
 return list.find(([k])=>!seen.includes(k))
}
function celebrate(){
 const m=milestone();if(page!==0||!m||document.querySelector('dialog[open]'))return
 const seen=JSON.parse(localStorage.getItem('align.celebrated')||'[]');seen.push(m[0]);localStorage.setItem('align.celebrated',JSON.stringify(seen))
 const d=modal('',`<div class="celebrate">${animate()?'<div class="confetti">'+Array.from({length:24},(_,k)=>`<i style="--x:${(k*37)%100}%;--d:${(k%6)*.12}s;--c:${['#E07A5F','#3BA99B','#F2C14E','#9CC5A1'][k%4]}"></i>`).join('')+'</div>':''}<b>${m[1]}</b><p>${m[2]}</p><button class="pill" onclick="this.closest('dialog').close()">Nice!</button></div>`)
 d.classList.add('cele')
}
// v64: the top spot is a swipe when there's something to set up: a name card (until a name is saved or skipped,
// 'align.nameAsked'), the score invite (until the first check-in), then the routine card.
// v65: ", Bobby" after a line when a name is set, else nothing.
const nameTag=()=>prefs.name?', '+safeText(prefs.name):''
const nameInvite=()=>!prefs.name&&!localStorage.getItem('align.nameAsked')
function nameCard(){return `<form class="wake am invite name" onsubmit="event.preventDefault();saveName(this.n.value)"><span><small>Welcome to Align</small><b>What should we call you?</b><input name="n" type="text" maxlength="32" placeholder="Your first name" autocomplete="given-name" enterkeyhint="done"></span><div class="ibtn"><button class="pill">Save</button><button type="button" class="later" onclick="saveName('')">Skip</button></div></form>`}
function saveName(v){v=v.trim();if(v)preference('name',v);localStorage.setItem('align.nameAsked','1');show(0)}
// v70: an install card for anyone using Align in the browser (first in the top swipe). On iPhone the Home Screen app
// keeps its own history, separate from Safari's, so it says to add it now. Not now hides it for 14 days.
const samsung=()=>/SamsungBrowser/.test(navigator.userAgent)
const standalone=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches||!!window.Capacitor?.isNativePlatform?.()
const installInvite=()=>!standalone()&&Date.now()-(+localStorage.getItem('align.installLater')||0)>14*864e5
let installEvent=null
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;wlInstall()})
// Chrome offers its install prompt a moment after the page loads, usually after the welcome screen is up: swap the
// written steps for the Install Align button then, and say so once it's installed.
function wlInstall(done){const w=document.getElementById('welcome');if(!w)return
 const el=w.querySelector('.wlway, .wlinst');
 if(done){if(el)el.outerHTML='<p class="wlok">✓ Installed. Open Align from your Home Screen: your name is saved.</p>';w.dataset.inst='1';wlUpdate();return}
 if(installEvent&&el?.classList.contains('wlway'))el.outerHTML='<button class="pill wlinst" onclick="installHow()">Install Align</button>'}
addEventListener('appinstalled',()=>{installEvent=null;wlInstall(true)})
function installLater(){localStorage.setItem('align.installLater',Date.now());show(0)}
function installHow(){
 track('tap','install')
 if(installEvent){installEvent.prompt();installEvent.userChoice.then(()=>{installEvent=null;show(0)});return}
 // v72: steps for both iPhone and Android, the reader's own phone first
 const ios=/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&'ontouchend' in document
 const iphone=`<h3 class="ih">iPhone or iPad (Safari)</h3><ol class="steps"><li>Tap <b>Share</b> <span aria-hidden="true">⬆︎</span> in Safari’s toolbar (on newer iPhones, tap ••• first).</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>, then open Align from your Home Screen.</li></ol><p class="gnote">The Home Screen app keeps its own history, separate from Safari’s, so start your routines there. Already stretched in Safari? Turn on Backup &amp; sync in Settings and restore it with your code in the app.</p>`
 const android=`<h3 class="ih">Android (Chrome)</h3><ol class="steps"><li>Tap the menu <b>⋮</b> at the top right.</li><li>Tap <b>Add to Home screen</b> (or <b>Install app</b>), then <b>Install</b>.</li><li>Open Align from your Home screen or app drawer.</li></ol><p class="gnote">Samsung Internet: tap the menu <b>≡</b> at the bottom, then <b>Add page to</b> → <b>Home screen</b>. On Android the app shares your history with the browser, so nothing is lost.</p>`
 const sam=`<h3 class="ih">Samsung Internet</h3><ol class="steps"><li>Tap the menu <b>≡</b> at the bottom right.</li><li>Tap <b>Add page to</b>, then <b>Home screen</b>, then <b>Add</b>.</li><li>Open Align from your Home screen or apps.</li></ol><p class="gnote">Or tap the install icon in the address bar if it shows. The app shares your history with Samsung Internet, so nothing is lost.</p>`
 modal('Add to Home Screen',samsung()?sam+android:ios?iphone+android:android+iphone)
}
// v70: on Mondays a recap of last week (days, minutes, best run of days) leads the top swipe until you stretch or close it.
function weekStats(w){
 const days=new Set(),secs=[0]
 for(const x of historyLog){const n=dayNum(new Date(x.date));if(Math.floor((n+3)/7)===w){days.add(n);secs[0]+=sessionSeconds(x)}}
 let best=0,run=0;for(let k=0;k<7;k++){const n=w*7-3+k;run=days.has(n)?run+1:0;best=Math.max(best,run)}
 return {days:days.size,mins:Math.round(secs[0]/60),best}
}
const thisWeek=()=>Math.floor((dayNum(new Date())+3)/7)
const recapInvite=()=>new Date().getDay()===1&&weekStats(thisWeek()-1).days>0&&+localStorage.getItem('align.recapSeen')!==thisWeek()&&!historyLog.some(x=>day(new Date(x.date))===day(new Date()))
function recapCard(){
 const w=thisWeek(),a=weekStats(w-1),b=weekStats(w-2),diff=a.days-b.days
 const vs=b.days?diff>0?`${diff} more day${diff>1?'s':''} than the week before`:diff<0?`${-diff} fewer than the week before`:'Same as the week before':'Your first full week'
 const d=pointsData(),lp=d.P[w-1]||0,lt=d.T[w-1]
 return `<div class="wake am invite recap"><span><small>Last week</small><b>${a.days} day${a.days>1?'s':''} · ${lp} points${lt&&lp>=lt?' ★':''}</b>${lt?`${lp>=lt?'Target beaten':lp+' of '+lt+' target'} · this week’s is ${d.target}<br>`:''}${a.best>1?`Best run ${a.best} days · `:''}${vs}</span><div class="ibtn"><button class="pill" onclick="localStorage.setItem('align.recapSeen',${w});detail(deckOrder()[0]);start()">Start the week</button><button class="later" onclick="localStorage.setItem('align.recapSeen',${w});show(0)">Close</button></div></div>`
}
// v103: the greeting on its own line under the logo, above the first card.
function greetLine(){
 const h=new Date().getHours()
 return `<p class="greet">Good ${h>=4&&h<12||h<4?'morning':h>=18?'evening':'afternoon'}${prefs.name?', '+safeText(prefs.name):''}</p>`
}
// Home redesign (build 125, owner: "the user should not feel overwhelmed"): one main card, at most one reminder, up to
// three rows of "More for today", three "where are you" buttons and two links. No carousels on Home. Body map,
// Programmes, Quick Stretch and the body-area chips live in Explore.
function homeGoal(){
 const goal=(prefs.goal||10)*60,done=historyLog.filter(x=>day(new Date(x.date))===day(new Date())).reduce((a,x)=>a+sessionSeconds(x),0),m=Math.round(done/60)
 if(done<=0)return ''
 return `<div class="goalline${done>=goal?' met':''}"><span>${done>=goal?`Daily goal reached ✓ · ${m} min today`:`${m} of ${goal/60} min today<b>${Math.max(1,Math.ceil((goal-done)/60))} min to go</b>`}</span><i style="--p:${Math.min(100,Math.round(done/goal*100))}%"></i></div>`
}
// The main card: the Reset in its window (or its ✓ line), otherwise the routine for now (heroCard).
// A routine you haven't done in 30 days (never-done ones first), right for the time of day, different each day.
function newPick(rows=[],d=new Date()){
 const last={};for(const x of historyLog)last[x.id]=Math.max(last[x.id]||0,x.date)
 const hero=topPick().id,slot=slotOf(d.getHours()),wk=[0,6].includes(d.getDay()),lively=[2001,4,BAL_ID,2024,2016,1],mins=id=>routineSeconds(routines[id][1],30)/60
 // build 126: nothing energetic in the evening; on weekdays nothing over 8 minutes before the evening
 const picks=todayPicks(d),pool=deckIds.filter(id=>routines[id]&&id!==hero&&!picks.includes(id)&&!offHours(id,d.getHours())&&!(slot==='evening'&&lively.includes(id))&&!(slot!=='evening'&&!wk&&mins(id)>8)&&!(last[id]>+d-30*864e5)&&!rows.some(r=>r.includes(`detail(${id})`)||r.includes(`(${id});start`)))
 if(!pool.length)return null
 const never=pool.filter(id=>!last[id]),list=seededShuffle(never.length?never:pool,dayNum(d)*31+7)
 return list[0]
}
// Build 127 (owner): a quote under the greeting, about moving, stretching and slowing down, that changes every 2 hours.
// 200 original lines written for Align (no attributions), in three sets for the time of day: morning (4am–noon,
// energising), day (noon–6pm, desk breaks) and evening (6pm–4am, calm). Each set is shuffled once (fixed seed) and walked
// in order, one per 2-hour block of its slot, so nothing repeats until the set is used up (about 16, 23 and 13 days).
// It replaces build 126's theme-and-tip line (dayLine), which the owner removed.
const QUOTES={"morning":["Small moves, often, add up to a body that feels free.","Reach high, breathe deep, and let the day begin.","A good day starts with a long, slow reach.","Stretch first. Rush later.","Stretch your arms wide and greet the morning.","Open your arms wide: today is worth greeting.","Your body has been still all night. Let it move.","Start where you are. Reach a little further.","The day is new, and so is every stretch.","Roll your shoulders back and step into today.","A loose body makes for a lighter morning.","Before the coffee kicks in, let your spine wake up.","Rise, reach, breathe. The rest can follow.","Two minutes of stretching sets you up for the day.","Roll your neck slowly and let the morning start calm.","Move gently now so you can move freely later.","One stretch, one breath, one good start.","Stand tall. You have a whole day to fill.","Shake off the night and let your body catch up.","Today’s energy begins with this morning’s movement.","Reach for the ceiling, then reach for your goals.","Your best posture starts before your first meeting.","Unfold slowly. The day can wait two minutes.","Wake up the muscles you’ll rely on all day.","A few deep breaths and a stretch: the best alarm clock.","A morning stretch makes every step after it easier.","Wake up your spine with a slow forward fold.","Circle your shoulders and feel the morning arrive.","Begin with movement and the rest feels easier.","Loosen up now, thank yourself at lunchtime.","The kettle can boil while you stretch.","Feel your feet on the floor and hold your head high.","Every reach this morning makes room for a better day.","Stretch before you scroll.","Two minutes of movement, a day of difference.","Ease in. Your body wakes up one stretch at a time.","Breathe in the morning, stretch out the night.","Bend, reach and twist: three moves to start the day.","Stand tall, reach high, and let today start well.","Let your first win of the day be a stretch.","Morning moves are a promise to yourself.","Lift your chest, soften your shoulders, begin.","A body that moves early feels lighter all day.","Shake out your hands. Today is ready for you.","A slow side bend is a great way to say good morning.","Stretch out the yawns and step into the day.","Moving now is an investment in this afternoon.","Morning movement is the warm-up for everything else.","Light movement, clear head, good day.","Lift your arms, lengthen your back, take on the day.","Reach up, fold down, start fresh.","Start moving now. Momentum builds from here.","The first move is the hardest. Make it a small one.","Greet the day standing tall.","A stretch is a small way of saying yes to today.","Your first stretch of the day is the most important one.","Loosen your shoulders before the day leans on them.","Strong days start with loose shoulders.","Stretch gently this morning and move freely all day.","Reach for the sky. Then go and make today count.","Each morning stretch makes the next one easier.","Stand up, reach out, smile. You’ve started.","Move your body first. Your mind will catch up.","Begin today with a little movement and a lot of breath.","The sun is up. Your shoulders can come down.","Let today begin with a reach, not a rush.","A two-minute stretch is the easiest win of the morning.","A gentle twist wakes up a sleepy back.","Plant your feet. Lift your chest. Hello, today.","Point your toes, flex your feet, wake your legs.","Stretch now, glide through the morning.","Your muscles remember yesterday. Give them a fresh start.","A morning stretch is coffee for your joints.","Breathe deep enough to feel your ribs move.","Morning stretches turn a slow start into a good one.","Wiggle your toes. You’re officially awake.","Today is a blank page. Stretch the margins.","Your shoulders don’t need to carry today yet.","Stand up, stretch out, step forward.","Warm your muscles before the world warms up.","Reach both arms up and let the yawn happen.","Let your neck turn freely before the day turns busy.","One good stretch now is worth a dozen later.","Early movement is the quiet kind of productivity.","Wake your back with a gentle twist each way.","Stretch, smile and start. In that order.","Stretch into the day instead of stumbling into it.","Every morning you move is a morning well spent.","Let a slow stretch be your first good decision today.","Every day you move, tomorrow gets a little easier.","Roll down through your spine, then roll up ready.","Get your blood flowing with a few easy moves.","Lengthen your spine and lift your day.","Movement before messages.","Morning moves build the strength for long days.","Reach for your toes, or just towards them.","Stretch out your arms. Today is within reach.","A loose back is a good mood’s best friend.","Make movement the first thing you tick off today.","Today’s first rep: getting out of bed. Now stretch.","A little stretch now keeps you moving well all day.","Bright morning, open chest, deep breath.","Lengthen your neck, lift your chin, own the morning.","Unroll from the bed, then unroll your spine.","This morning, choose movement over hurry.","Small stretches make big mornings.","Lift your arms and your mood comes too.","Let your back feel as rested as you do.","Shrug, roll, release. Your shoulders are ready.","Start the day by stretching towards something good.","Two minutes of movement before breakfast. You’ve got this.","You’ve got this day. Start by stretching into it.","A quick stretch beats a long snooze.","Your calves walked you through yesterday. Wake them up.","A morning stretch is a deposit for later.","Swing your arms, wake your body, start your day.","Ready, steady, stretch.","Each slow reach this morning wakes another muscle.","Stand up straight and let the morning in.","Stretch now and your legs will carry you further today.","Today starts with one long, lovely stretch.","Clear the cobwebs with a little movement.","Move like you mean it this morning.","The day starts the moment you start moving.","Stretching first thing is a habit you’ll never regret.","Little movements, wide-awake feeling.","Wake up your legs with a few slow lunges.","Mornings feel brighter after a stretch.","Stretch your calves and step out with energy.","Morning stretch: done. Day: ready.","Your morning, your pace, your stretch.","Free shoulders, clear head, full day ahead.","Reach one arm, then the other, and you’re up and running."],"day":["Your desk will wait two minutes. Your back has waited all day.","Sitting still is hard work. Give your body a break.","Stand up. Your best ideas might be waiting there.","Stretch at your desk and feel the difference.","Every hour deserves a stretch.","Your neck didn’t sign up for that many emails.","Move a little, think a little clearer.","A short stretch now beats a sore back tonight.","Busy is when stretching matters most.","Small breaks keep big days moving.","Roll your shoulders. Unclench your jaw. Carry on.","Get up from your chair and stretch to the ceiling.","Look up, roll your shoulders, reset.","Beat the afternoon slump with a quick stretch.","A stretch is the fastest pick-me-up there is.","Between meetings is the perfect time to move.","Stand up and stretch. The work will still be there.","Stand up while the kettle boils. It all counts.","Your body is built to move, not to sit for hours.","Stretch little and often to feel good all day.","Movement is the best break from the screen.","Shake off the last meeting before the next one.","Reset your posture, reset your focus.","Every stretch is a small act of self-respect.","A loose body helps a busy mind.","When in doubt, stand up and reach.","Give your eyes a rest and your spine a stretch.","Breathe deeply and stretch your arms overhead.","Lunchtime is a great time to get moving.","Two minutes won’t break your day. It might make it.","Moving well is part of working well.","Stretch now and your evening self will thank you.","Look after your body: stand up and stretch.","Your back called. It would like a break.","Move before you need to.","Short breaks, long-lasting difference.","A good stretch can turn the afternoon around.","Make the next two minutes about moving.","A quick stretch now saves an ache later.","Swap a scroll for a stretch.","Stand tall, even at your desk.","Two minutes of movement beats twenty minutes of slouching.","Your wrists work hard. Show them some care.","Pause, stretch, then carry on stronger.","It’s not a break from work. It’s part of good work.","Get up, loosen up, look up.","A stretch break is the meeting you never regret.","Keep calm and roll your shoulders.","Give your chair a rest and your legs a stretch.","Even two minutes of movement can change your afternoon.","Your to-do list includes a stretch.","Flexibility builds quietly, one stretch at a time.","Free your neck and your thoughts will follow.","The busiest people need short breaks the most.","Step away from the screen. Step back into yourself.","Every time you stand up, your body says thanks.","Movement is a habit made of tiny moments.","Notice where you feel tight, then stretch it out.","Halfway through the day? Time to stand and stretch.","Stretch the body, refresh the mind.","A two-minute stretch is still progress.","The work matters. So does moving the body doing it.","Desk life is better with a few stretches in it.","Small stretches, big difference.","Uncurl. Breathe. Go again.","The best time for a break was an hour ago. The next best is now.","Sit less, move more, feel more like yourself.","Reach up and leave the stress behind for a moment.","Stretch out the afternoon ache before it settles in.","Feel better by the end of the day, one stretch at a time.","Busy day? Fit in a stretch anyway.","Five breaths and a stretch, then back to it.","A desk break is fuel, not a distraction.","Your lower back would love a quick reach right now.","Stretch between tasks, not just after them.","Lift your gaze from the screen and roll your neck.","Standing up is the simplest reset there is.","Your focus comes back faster when your body moves.","Breathe slowly and stretch like you’re not in a hurry.","Your shoulders have crept up. Let them drop.","Every break you take is one your body keeps.","Long day? Short stretch.","Open your chest. You’ve been hunched over that keyboard.","Waiting for a call? Stretch through the hold music.","Rested muscles make for a sharper afternoon.","Stand, reach, twist, breathe. Back to work.","Pause the work and stretch your body.","Give your eyes the window and your body a stretch.","Stand up, step away from the screen and stretch.","Move once an hour and the afternoon feels shorter.","A tight neck makes a tired mind. Loosen up.","Two minutes of stretching is never wasted time.","Every stretch break is a reset for your focus.","The best productivity hack is a stretch.","Shake out your arms and your stress goes with it.","Roll your wrists and stretch your fingers. They’ve earned it.","Stretch your legs. A short walk counts too.","Your posture is a habit. Reset it now.","Breaks keep the good work coming.","A few minutes of movement makes the afternoon fly."],"evening":["Stretch slowly and let the day go.","A gentle evening stretch helps your mind unwind too.","The day is done. Your shoulders can be too.","Slow stretches, quiet mind.","Rest is earned. Stretching helps you enjoy it.","Breathe out and ease into a slow stretch.","Gentle stretches now. You’ve done enough for today.","Every slow stretch is a step towards a restful night.","Leave the to-do list for tomorrow. Stretch tonight.","A calm stretch makes for a calm evening.","Stretch out on the floor and take your time.","Stretch, breathe, unwind.","Your body carried you all day. Thank it with a stretch.","Tonight, move slowly and kindly.","Wind down with a slow stretch, not just a screen.","The best end to a busy day is a slow stretch.","Lengthen your breath and let your body follow.","A good evening stretch leads to a better tomorrow.","An evening stretch is a gift to tomorrow’s you.","Two slow minutes of stretching can change your evening.","Melt into the stretch. There’s nowhere to be.","Let your muscles relax with every slow stretch.","Quiet moves for a quieter mind.","Let your shoulders fall away from your ears.","Stretch slowly enough to feel each breath.","Rock gently from side to side and loosen your back.","Stretch, sigh, settle.","Stretching tonight helps your body recover.","Close the day with a slow, gentle stretch.","Let go of the day, one muscle at a time.","Make the evening a little softer with a stretch.","Stretch out the knots the day tied.","You’ve earned this stretch.","Long exhale, longer stretch.","Let a gentle stretch quiet a busy mind.","A gentle forward fold helps the evening wind down.","Calm starts with a slow stretch and a long breath.","Breathe slowly, stretch gently, rest well.","Leave the screen behind and come back to your body.","An easy stretch for an easier night.","Let your back sink into the floor.","The best stretches before bed are slow ones.","Settle in with a gentle stretch.","Let your breathing slow as you stretch.","Calm is a skill. Practise it with a slow stretch.","Give tonight two minutes of gentle movement.","A gentle stretch is a goodnight to your muscles.","Ease your neck, ease your thoughts.","Ease into stillness with one last stretch.","Your muscles know how to relax. Give them a stretch.","Stretch out today so tomorrow starts lighter.","Unhurried movement, restful evening.","Slow breath in, gentle stretch out.","Softer muscles, softer mood.","The evening is for stretching out the day.","A kind stretch for a body that worked hard today.","End the day feeling looser than you started it.","Let the evening slow your movements down.","Rest well. You’ll move better tomorrow.","Hang up the day and stretch out your back.","Loosen the day’s grip on your shoulders.","Breathe into the stretch and let it do the work.","No more rushing. Just slow, easy stretches.","Nothing to fix. Just stretch and breathe.","A body that has moved today is ready to rest.","Roll your shoulders slowly and let the evening in.","Darker outside, slower stretches inside.","Exhale slowly as you ease into the stretch.","Leave the day behind with a slow stretch.","Your muscles have worked hard. Let them rest.","Stretching is part of resting well.","Hug your knees in and give your lower back a rest.","A slow stretch tells your body the day is over.","Ease your back and the night gets easier.","Slow side stretches help your breathing settle.","Drop your shoulders. Lower your voice. Slow down.","Let your evening stretch be soft and unhurried.","Put your phone down and give your back a stretch.","A long, slow stretch is a good end to the day.","Ease your body into evening with a gentle stretch.","Let your jaw go loose and your forehead soften.","Evening stretches undo the day’s sitting.","A quiet stretch before a quiet night.","Stretch your quads gently after a day on your feet.","A slow stretch helps your body switch off.","Untwist the day, gently.","Hold the stretch. Let go of the day.","Sleep comes easier to a body that has stretched.","Gentle movement calms body and mind.","Gentle movement now, deep rest later.","Unwinding is a skill. Every evening stretch is practice.","Feel the stretch, then feel the calm.","Make your last move of the day a slow one.","Stretch gently and let your thoughts settle.","Rest your eyes, stretch your back, quiet your mind.","Each slow stretch brings a little more calm.","Ease a little further into the stretch with every breath.","Wind down slowly with a gentle stretch.","Let the day’s tension stretch away.","Two minutes of stretching, a better night’s sleep.","Stretch away the hours you spent sitting.","You moved enough today. Now stretch and rest.","Let your breath be the only thing that moves fast.","A slow stretch is the simplest way to relax.","Let tonight be easy on your body. Stretch gently.","Ease your neck from side to side and let it go.","No goals tonight. Just a gentle stretch.","The day was long. The stretch can be slow.","Stretch your side body and take a long breath.","Stretch out your chest and let your breath fill it.","Lower the pace. Lower the shoulders.","Let your muscles soften as you stretch.","Stillness after a stretch is a kind of strength.","Stretch your hands and fingers. Let the day go.","Switch off the screens and stretch out your back.","Circle your ankles and let tired feet relax.","Gentle stretches, gentle thoughts.","Hold still and let your muscles soften.","The day is done. Stretch like it.","An evening stretch resets body and mind.","A soft stretch makes a soft landing into sleep.","Stretch slowly and let your heart rate settle.","Your body has done its job. Stretch it out.","Slow stretches are the right speed tonight.","Give your muscles a slow stretch before you rest.","Every slow stretch lets a little more of the day go.","Breathe deeply as you stretch and feel yourself relax.","The gentler the stretch, the better you’ll sleep.","Rest starts with a slow stretch.","Tonight’s stretch is tomorrow’s easy morning.","Reach your arms long and let your shoulders drop.","Slow your movements. Your body is listening.","Release your back one breath at a time.","Late night? Two gentle minutes of stretching still help.","Quiet moves, deep breaths, early night.","Stretch slowly and let your body know it can rest.","Drift into the stretch. Drift into the night.","Stretch now. Tomorrow is a fresh start.","Gentle stretches tonight, fresh legs tomorrow.","Count four breaths in and six out as you stretch.","Unwind your spine and your thoughts slow down.","Find a quiet spot and stretch for two minutes.","Let your mind slow down as your muscles loosen.","The kindest thing you can do tonight is stretch slowly.","Gentle moves, quiet thoughts, good night.","Hold a gentle stretch and listen to your breath.","Long stretches for long, easy breaths.","Calm muscles help a calm mind rest.","Stretch, breathe deep, and let the day settle.","Stretch your hamstrings gently and let the day go.","Ease your hip flexors after a long day of sitting.","Slow neck stretches help a busy head unwind.","A gentle twist to wring out the day.","Stretch your back slowly. Let the floor support you.","Loosen up and let the evening be easy.","Still awake? A slow stretch can help you settle.","Ease out the shoulders that carried today’s stress.","A slow stretch on the floor is time well spent.","Ease every muscle that worked hard today.","Roll your wrists gently. They worked hard today.","Stretch your calves. They walked you through today.","Gentle stretches help tired legs recover.","One last stretch, then rest.","Stretch your arms overhead, then let them float down.","Move slowly tonight and let your body recover.","Point and flex your feet slowly to settle for the night.","End today with a stretch you’ll look forward to tomorrow."]}
const LATE_Q=/late night|before bed|sleep|goodnight|good night|early night|into the night|for the night|restful night|rest well|a quiet night|an easier night/i
function quoteNow(d=new Date()){
 const h=d.getHours(),slot=slotOf(h),start={morning:4,day:12,evening:18}[slot],per={morning:4,day:3,evening:5}[slot]
 // build 145 (owner): bedtime-flavoured evening quotes (late night, before bed, sleep, goodnight…) wait for the late
 // evening. The evening list is split once into two pools that never share a quote: 6–10pm (two 2-hour blocks, 2/5 of the
 // quotes, none bedtime-flavoured) and 10pm–4am (three blocks, the rest), so neither repeats for about a month.
 const base=h<4?new Date(+d-864e5):d,j=Math.floor(((h-start+24)%24)/2)
 if(slot==='evening'){
  const all=QUOTES.evening,nl=seededShuffle(all.filter(q=>!LATE_Q.test(q)),31),E=Math.floor(all.length*2/5)
  const early=j<2,pool=early?nl.slice(0,E):[...all.filter(q=>LATE_Q.test(q)),...nl.slice(E)],order=seededShuffle(pool.map((_,k)=>k),early?303:308)
  return pool[order[(dayNum(base)*(early?2:3)+(early?j:j-2))%pool.length]]
 }
 const list=QUOTES[slot],order=seededShuffle(list.map((_,k)=>k),{morning:101,day:202}[slot])
 return list[order[(dayNum(base)*per+j)%list.length]]
}
function quoteLine(){return `<figure class="qt"><q>${quoteNow()}</q></figure>`}
// Build 137 (owner): "Today's picks", five big routine cards to swipe, near the top of Home (the old carousel, back).
// The week (Monday to Sunday) has a plan of 35 different routines, five a day, so nothing repeats within a week; a new
// shuffle every week. Only calm routines that suit any time of day are in it (PICK_POOL), so a morning or bedtime
// routine, or an energetic one, never shows at the wrong time: those stay in the main card and More for today.
// Monday to Friday get routines of 8 minutes or less (at 30 s an exercise); Saturday and Sunday get the longer ones.
// The main card's routine is never repeated in the deck (a spare from outside this week's plan takes its place);
// routines done today move to the end with a ✓.
const PICK_POOL=[0,2,5,6,7,8,9,10,11,12,13,14,15,1000,1001,1002,1003,1004,1005,1006,1008,1009,2002,2006,2007,2008,2009,2010,2012,2013,2040,2041,2042,2043,2044,2045,2046,2047,2048,2049,2050,2051,2052,2053,2054,2055,2056,2057,2058,2059,2060,2061,2062,2063,2064,2065,2066,2067,2068,2069,2070,2071,2072,2073,2074,2075,2076,2077,2078,2079,2080,2081,2082,2083,2084,2085,2086,2087,2088,2089,2103,2104,2105,2106,2107,2108,2109,2110,2111,2112,2113,2114,2115,2116,2117,2118,2119,2120,2121,2122,2123,2124]
const pickMins=id=>routineSeconds(routines[id][1],30)/60
// build 139: with 80 routines in the pool the deal covers a fortnight (Monday to the Sunday after): 70 picks, none repeated.
function weekPlan(d=new Date()){
 const n=dayNum(d),f=Math.floor((n+3)/14),order=seededShuffle(PICK_POOL.filter(id=>routines[id]),f*97+13)
 const short=order.filter(id=>pickMins(id)<=8),long=order.filter(id=>pickMins(id)>8),days=[]
 for(let k=0;k<14;k++){
  if(k%7<5)days.push(short.splice(0,5))
  else{const t=long.splice(0,k<7?1:long.length);days.push([...t,...short.splice(0,5-t.length)])} // weekends: the longer ones, spread out
 }
 return {days,spare:[...long,...short]}
}

// build 141 (owner: While Dinner Cooks showed at 11:57): routines tied to a time of day or the working week have a
// window [from hour, to hour, 'wd' = Monday–Friday only]; outside it a pick swaps for a spare that fits now, and inside it
// moves to the front (it's the timely one). Routines not listed fit any time. check.cjs makes sure any routine whose name
// or line mentions a time-bound word (dinner, meeting, commute, nap…) has a window here.
const PICK_WHEN={2103:[5,11],2104:[5,11],2105:[5,11],2106:[7,11,'wd'],2108:[13,18],2111:[17,24],2113:[19,24],2114:[9,18,'wd'],2115:[9,18,'wd'],2116:[9,18,'wd'],2117:[9,18,'wd'],2118:[18,24],2119:[17,24],2052:[16,21],2057:[17,24],2086:[13,19],2066:[8,17,'wd'],2062:[9,18,'wd'],2069:[9,18,'wd'],2047:[8,18,'wd'],
 2046:[9,19,'wd'],2071:[11,20,'wd'],2067:[9,19,'wd'],2068:[8,21,'wd'],2006:[9,19,'wd'],2065:[11,22],2070:[15,22],2079:[9,17],
 2074:[9,18],2061:[8,16],2045:[11,20],2075:[14,22],2078:[14,24],2077:[6,15],2050:[10,22],2072:[10,21],2053:[10,21],2055:[11,21],
 6:[11,20],2073:[9,20],2080:[9,19],2063:[9,20],2064:[12,23],2058:[12,24],2084:[14,24],2085:[14,24],2089:[7,17],2083:[8,20],
 7:[12,24],2:[5,13]}
function pickFits(id,d=new Date()){
 const w=PICK_WHEN[id];if(!w)return true
 const h=d.getHours(),wkend=d.getDay()%6===0
 return h>=w[0]&&h<w[1]&&!(w[2]==='wd'&&wkend)
}
const PICK_CACHE={}
function fortnightAt(d){ // every day's 5 at this hour, with swaps that avoid anything already used in the fortnight
 const n=dayNum(d),f=Math.floor((n+3)/14),h=d.getHours(),key=f+':'+h
 if(PICK_CACHE[key])return PICK_CACHE[key]
 const {days,spare}=weekPlan(d),out=[],dayAt=k=>{const at=new Date(d);at.setDate(d.getDate()-((n+3)%14)+k);at.setHours(h,0,0,0);return at}
 // build 142: each day's themed routine leads its picks, so it's kept out of the dealing for the whole fortnight
 const themes=[] // no themed routine twice in a week (theme lists overlap: Seated Stretch leads two days)
 for(let k=0;k<14;k++)themes.push(slotOf(h)!=='evening'?themeNext(dayAt(k),true,new Set(themes.slice(k<7?0:7))):null)
 const reserved=new Set(themes.filter(x=>x!=null))
 const used=new Set([...days.flat(),...reserved])
 for(let k=0;k<14;k++){
  const at=dayAt(k)
  const wkend=at.getDay()%6===0,fits=id=>pickFits(id,at)&&(wkend||pickMins(id)<=8)
  const cur=[],wk=k<7?0:7
  for(const id of days[k]){
   if(pickFits(id,at)&&!reserved.has(id)){cur.push(id);continue}
   const sub=[...spare,...PICK_POOL].find(x=>routines[x]&&!used.has(x)&&fits(x))
   if(sub!=null){used.add(sub);cur.push(sub);continue}
   // pool used up: repeat one from the other week of the fortnight, never one already in this week
   const inWeek=new Set([...days.slice(wk,wk+7).flat(),...out.slice(wk).flat(),...cur])
   const shown=new Set([...out.slice(wk).flat(),...cur,...themes.slice(wk,wk+7)])
   const rep=days.slice(7-wk,14-wk).flat().find(x=>!inWeek.has(x)&&!reserved.has(x)&&fits(x))
    ??PICK_POOL.find(x=>routines[x]&&!shown.has(x)&&fits(x)) // anything not shown this week
    ??PICK_POOL.find(x=>routines[x]&&!cur.includes(x)&&x!==themes[k]&&fits(x)) // last resort: a repeat, never an empty slot
   if(rep!=null)cur.push(rep)
  }
  out.push(cur)
  out[k].theme=themes[k]
 }
 return PICK_CACHE[key]=out
}
function todayPicks(d=new Date()){
 const tp=topPick(),hero=tp.time?tp.id:null,k=(dayNum(d)+3)%14,all=fortnightAt(d),list=all[k].slice()
 if(list.includes(hero)){const used=new Set(all.flat()),wkend=d.getDay()%6===0
  const ok=x=>routines[x]&&x!==hero&&pickFits(x,d)&&(wkend||pickMins(x)<=8),wk=k<7?0:7,inWeek=new Set(all.slice(wk,wk+7).flat())
  const sub=PICK_POOL.find(x=>!used.has(x)&&ok(x))??all.slice(7-wk,14-wk).flat().find(x=>!inWeek.has(x)&&ok(x))
  list.splice(list.indexOf(hero),1,...(sub!=null?[sub]:[]))}
 const done=doneToday(),timely=id=>PICK_WHEN[id]?0:1
 const th=all[k].theme??null
 let live=list.filter(id=>!done.has(id)&&id!==th).sort((a,b)=>timely(a)-timely(b))
 const fin=[...(th!=null&&th!==hero&&done.has(th)?[th]:[]),...list.filter(id=>done.has(id)&&id!==th)]
 if(th!=null&&th!==hero&&!done.has(th))live=[th,...live]
 return [...live.slice(0,Math.max(0,5-fin.length)),...fin].slice(0,5) // the theme leads; done ones (with ✓) go last
}
function homePicks(){
 const list=todayPicks(),done=doneToday(),th=(fortnightAt(new Date())[(dayNum(new Date())+3)%14].theme)??null
 if(!list.length)return ''
 const cards=list.map(i=>{const [name,data]=routines[i],a=[...new Set(data)],dn=done.has(i)
  return `<button class="card pick${dn?' isdone':''}" onclick="track('tap','pick:${i}');detail(${i})"><small>${dn?'<em class="dtag">✓ Done</em>':''}${i===th?`<em class="ttag pkth">${dayTheme()[0]}</em>`:''}${duration(data.length)}</small><h1>${name}</h1><p class="why">${leadWhy[i]||a.length+' moves, one after another'}</p><div class="pkart">${a.slice(0,4).map(art).join('')}</div></button>`}).join('')
 return `<h3 class="nh">Today’s picks</h3><div class="deck picks" onscroll="picksDots(this)">${cards}</div><div class="dots pdots">${list.map((id,k)=>`<button aria-label="${routines[id][0]}" onclick="picksGo(${k})"${k?'':' class="on"'}><i></i></button>`).join('')}</div>`
}
function picksGo(k){const d=document.querySelector('.deck.picks');if(d)d.scrollTo({left:k*(d.firstElementChild.offsetWidth+14),behavior:'smooth'})}
function picksDots(d){const k=Math.round(d.scrollLeft/(d.firstElementChild.offsetWidth+14));document.querySelectorAll('.pdots button').forEach((b,j)=>b.classList.toggle('on',j===k))}
function homeHero(){const r=resetCard();return r||heroCard()}
function heroCard(){
 const hour=new Date().getHours(),morning=hour>=4&&hour<12,evening=hour>=18||hour<4,t=topPick()
 if(!t.time&&!(t.finished&&evening))return '' // build 142: the main card is only the morning and bedtime routines (and the Reset)
 if(t.finished)return `<div class="wake done-day"><span><small>Today</small><b>Done for today ✓</b>${evening?'See you tomorrow.':'Nice work.'}</span></div>`
 const id=t.id,list=routines[id][1],st=streak(),stretched=historyLog.some(x=>day(new Date(x.date))===day(new Date()))
 const label=t.time?(t.slot==='morning'?'This morning':'Tonight'):t.next?'Up next':`<em class="ttag">Today · ${dayTheme()[0]}</em>`
 const sub=evening&&!stretched&&st>0?`Keep your ${st}-day streak going tonight`:id===WAKE_ID?'6 standing moves, no mat':id===SLEEP_ID?'6 slow moves, on the bed is fine':t.weekend?list.length+' moves · a longer one for the weekend':`${list.length} moves${leadWhy[id]?' · '+leadWhy[id]:''}`
 const pics=[...new Set(list)].slice(0,4)
 return `<section class="wake hero${evening?' pm':''}"><button class="wtap" onclick="detail(${id})"><small>${label}</small><b>${routines[id][0]} · ${duration(list.length)}</b><span>${sub}</span><div class="hpics">${pics.map(art).join('')}</div></button><button class="hgo" onclick="track('tap','hero:${id}');detail(${id});start()">▶&nbsp; Start</button></section>`
}
// One reminder at a time, in this order: name, install, backup, Align score, Monday recap. Each is one slim line
// (the name one keeps its box to type in) and can be dismissed.
function homeNudge(){
 const line=(cls,ic,text,act,go,no)=>`<div class="nudge ${cls}" role="region" aria-label="Reminder"><span aria-hidden="true">${ic}</span><p>${text}</p><button class="ngo" onclick="${act}">${go}</button>${no?`<button class="nno" aria-label="Not now" onclick="${no}">×</button>`:''}</div>`
 if(nameInvite())return nameCard()
 if(installInvite())return line('install','📲','<b>Use Align like an app</b>','installHow()',installEvent?'Install':'Show me','installLater()')
 if(backupDue()){const s=streak();return line('backup','☁️',`<b>Back up your ${s>=3?s+'-day streak':historyLog.length+' sessions'}</b>`,'backupYes()','Turn on','backupNo()')}
 if(scoreInvite())return line('score','📏','<b>Get your Align score</b> · 2 min','checkIn()','Start','scoreLater()')
 if(recapInvite()){const w=thisWeek(),a=weekStats(w-1),d=pointsData(),lp=d.P[w-1]||0,lt=d.T[w-1];return line('recap','📅',`<b>Last week: ${a.days} day${a.days>1?'s':''} · ${lp} points${lt&&lp>=lt?' ★':''}</b>`,`localStorage.setItem('align.recapSeen',${w});actTab=0;show(3)`,'See','localStorage.setItem(\'align.recapSeen\','+w+');show(0)')}
 return ''
}
// Up to three rows: resume, programme, today's routine (when the Reset has the main card), still tight, monthly
// check-in, do again.
function homeMore(){
 const rows=[]
 // v1.33 (owner): rows with rm can be swiped left to remove (resume: forget the paused session; programme: end it).
 const row=(cls,pic,name,sub,act,btn='Start',rm='')=>`<div class="nrow ${cls}${rm?' swr':''}"${rm?` data-rm="${rm}"`:''}><div class="nsw"><button class="ntap" onclick="${act}"><span class="t">${pic}</span><span class="nt"><b>${name}</b><small>${sub}</small></span></button><button class="nbtn" onclick="${act}">${btn}</button></div>${rm?`<button class="nrm" onclick="${rm}" aria-label="Remove ${name}">Remove</button>`:''}</div>`
 const last=readResume()
 if(last)rows.push(row('resume',art(last.steps[last.index]??last.steps[0]),routines[last.id][0],`Resume · ${last.index+1} of ${last.steps.length}`,'resumeLast()','Resume','rmResume()'))
 const p=readProg()
 if(p){const x=programmes[p.g],done=progDone(p),total=progTotal(p)
  if(done>=total)rows.push(row('prog on',art(1),x.name+' complete ★','See your progress','progOverview()','Open','rmProg()'))
  else if(!progSessions(p).some(s=>day(new Date(s.date))===day(new Date()))){const plan=progPlan(p);rows.push(row('prog on',art(x.cover??1),x.name,`Day ${plan.d+1} of ${total} · ${plan.minutes} min`,'progOpen()','Start','rmProg()'))}}
 if(flexDue()&&flexChecks().length&&!(Date.now()-(+localStorage.getItem('align.flexHide')||0)<28*864e5))rows.push(row('flex','<i class="art"></i>','Monthly check-in','2 minutes, 4 questions','checkIn()','Start','rmFlex()'))
 if(!rows.length)return ''
 // build 138 (owner): no heading and no suggestion rows (Still tight, New for you, Do again overlapped Today's picks);
 // only things waiting for you: resume, programme session, check-in. Build 140 (owner): nothing else, so most days it's empty
 // (the "today's routine" row went: it showed Wake Up in Bed at 11:49 during the mid-morning Reset).
 return `<div class="nlist tasks">${rows.slice(0,3).join('')}</div>`
}
function homeMoreDraw(){const e=document.querySelector('main .nlist.tasks');if(!e)return show(0);const h=homeMore();if(h){e.outerHTML=h;wireRowSwipe()}else e.remove()}
// v1.34 (owner): the check-in row can be swiped away too: hidden on Home for 28 days (still in Activity → Stats).
function rmFlex(){track('tap','rm:flex');localStorage.setItem('align.flexHide',Date.now());homeMoreDraw()}
function rmResume(){track('tap','rm:resume');localStorage.removeItem('align.resume');homeMoreDraw()}
function rmProg(){const p=readProg();if(!p)return homeMoreDraw()
 const done=progDone(p)>=progTotal(p)
 if(!done&&!confirm(`Remove ${programmes[p.g].name}? This ends the programme. Sessions you’ve done stay in your history.`)){rowClose();return}
 track('tap','rm:prog');saveProg(null);homeMoreDraw()}
let SW_OPEN=null
function rowClose(){if(SW_OPEN){SW_OPEN.style.transform='';SW_OPEN.closest('.nrow').style.setProperty('--rv','0px');SW_OPEN.closest('.nrow').classList.remove('open');SW_OPEN=null}}
function wireRowSwipe(){
 document.querySelectorAll('main .nrow.swr').forEach(r=>{const s=r.querySelector('.nsw');if(s.dataset.w)return;s.dataset.w=1
  let x0,y0,dx=0,mode=null,base=0
  const set=v=>{s.style.transform=v?`translateX(${v}px)`:'';r.style.setProperty('--rv',Math.max(0,-v)+'px')}
  s.addEventListener('pointerdown',e=>{if(e.button)return;x0=e.clientX;y0=e.clientY;dx=0;mode=null;base=r.classList.contains('open')?-96:0;s.style.transition='none';r.classList.add('dg')})
  s.addEventListener('pointermove',e=>{if(x0==null)return;const mx=e.clientX-x0,my=e.clientY-y0
   if(!mode){if(Math.abs(mx)<8&&Math.abs(my)<8)return;mode=Math.abs(mx)>Math.abs(my)*1.2?'x':'y';if(mode==='x'){if(SW_OPEN&&SW_OPEN!==s)rowClose();try{s.setPointerCapture(e.pointerId)}catch{}}}
   if(mode!=='x')return;dx=Math.min(0,base+mx);set(dx)})
  const end=()=>{if(x0==null)return;x0=null;s.style.transition='';r.classList.remove('dg');if(mode!=='x')return
   r.dataset.drag=1;setTimeout(()=>delete r.dataset.drag,350)
   if(dx<-Math.min(180,r.offsetWidth*.55)){set(-r.offsetWidth);setTimeout(()=>Function(r.dataset.rm)(),180);return}
   if(dx<-48){set(-96);r.classList.add('open');SW_OPEN=s}else{set(0);r.classList.remove('open');if(SW_OPEN===s)SW_OPEN=null}}
  s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end)
  s.addEventListener('click',e=>{if(r.dataset.drag||r.classList.contains('open')){e.stopPropagation();e.preventDefault();if(!r.dataset.drag)rowClose()}},true)
 })
}
document.addEventListener('pointerdown',e=>{if(SW_OPEN&&!e.target.closest('.nrow.open'))rowClose()},true)
function homeSpots(){
 const spots=[[2020,'At my desk','<path d="M5 21v-6h14v6M7 15V9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6M5 12h2m10 0h2"/>'],[2021,'Standing','<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v7m0 0-3 6.5m3-6.5 3 6.5M7 10.5l5-2 5 2"/>'],[2022,'On the floor','<circle cx="5" cy="13" r="2"/><path d="M7.5 14h7l4 3.5M3 19h18M11 14l3-3"/>']]
 return `<h3 class="nh">Got 2 minutes?</h3><div class="spots">${spots.map(([id,l,d])=>`<button onclick="track('tap','spot:${id}');detail(${id})"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${l}</button>`).join('')}</div>`+homeTight()
}
// build 146 (owner: no text links on Home): "What feels tight?" is a 3×3 grid of body areas (areas you've said still feel
// tight get a dot). Tapping one opens up to three routines for it underneath: the area's own routine, then the two built-in
// routines whose moves work that area most (half or more of their moves), that suit the time of day. More areas opens the
// Body Areas page. "Explore all" went: Explore is in the tab bar.
const TIGHT_CHIPS=['Neck','Shoulders','Upper back','Lower back','Hips','Hamstrings','Wrists','Calves']
// build 151: a small figure on each chip with the area marked (front view; back areas marked on the trunk)
const BODY_FIG='<circle cx="12" cy="4" r="2.4"/><path d="M12 6.4V8M7.5 9h9M8.6 9l-.2 9h7.2l-.2-9M7.5 9 5.6 17M16.5 9l1.9 8M10 18l-.4 11.5M14 18l.4 11.5"/>'
const TIGHT_ICON={Neck:'<rect class="hf" x="10.2" y="6" width="3.6" height="3.6" rx="1.4"/>',Shoulders:'<path class="hl" d="M6.8 9.4 8.4 9M17.2 9.4 15.6 9"/><circle class="hd" cx="7.4" cy="9.6" r="1.5"/><circle class="hd" cx="16.6" cy="9.6" r="1.5"/>',
 'Upper back':'<rect class="hf" x="9" y="9.6" width="6" height="3.8" rx="1"/>','Lower back':'<rect class="hf" x="9" y="13.8" width="6" height="3.6" rx="1"/>',
 Hips:'<ellipse class="hf" cx="12" cy="18.4" rx="4" ry="1.7"/>',Hamstrings:'<path class="hl" d="M10 19.5 9.8 24.4M14 19.5l.2 4.9"/>',
 Wrists:'<circle class="hd" cx="5.6" cy="17" r="1.5"/><circle class="hd" cx="18.4" cy="17" r="1.5"/>',Calves:'<path class="hl" d="M9.8 25.2 9.6 29M14.2 25.2l.2 3.8"/>'}
// v1.29 (owner): Explore → Areas uses a figure for every area.
Object.assign(TIGHT_ICON,{Chest:'<rect class="hf" x="9.3" y="9.7" width="5.4" height="2.8" rx="1.3"/>',Core:'<rect class="hf" x="10" y="12.9" width="4" height="4.2" rx="1.3"/>',
 Arms:'<path class="hl" d="M7.3 10 6 15.4M16.7 10l1.3 5.4"/>',Hands:'<circle class="hd" cx="5.4" cy="18.5" r="1.5"/><circle class="hd" cx="18.6" cy="18.5" r="1.5"/>',
 'Inner thighs':'<path class="hl" d="M11.1 19.2 11.3 23.4M12.9 19.2l-.2 4.2"/>',Glutes:'<circle class="hd" cx="10.5" cy="18.4" r="1.5"/><circle class="hd" cx="13.5" cy="18.4" r="1.5"/>',
 Quads:'<path class="hl" d="M9.9 19.4 9.8 23.6M14.1 19.4l.1 4.2"/>',Knees:'<circle class="hd" cx="9.8" cy="24.6" r="1.4"/><circle class="hd" cx="14.2" cy="24.6" r="1.4"/>',
 'Feet & ankles':'<circle class="hd" cx="9.6" cy="29.4" r="1.4"/><circle class="hd" cx="14.4" cy="29.4" r="1.4"/>'})
const tightIcon=n=>`<svg class="bfig" viewBox="0 0 24 32" aria-hidden="true">${BODY_FIG}${TIGHT_ICON[n]||''}</svg>`
let tightOpen=null
// build 147 (owner: no repetition on Home): the two suggestions rotate daily. Each area's routines (a third or more of their
// moves in the area, 2+ moves) are shuffled once and the list moves on two places a day, skipping any that don't suit the
// time, are in today's picks or were done today, so you work through all of them before any comes back.
const TIGHT_MEMO={}
function tightRecs(name,d=new Date()){
 const ai=focusAreas.findIndex(f=>f[0]===name),a=focusAreas[ai];if(!a)return []
 const S=new Set(a[2]),h=d.getHours(),wkend=[0,6].includes(d.getDay())
 const pool=seededShuffle(routines.map((r,id)=>[r,id]).filter(([r,id])=>r&&id!==a[1]&&!isArea(id)&&!(id>=singleStart&&id<singleStart+moves.length)&&id<3000&&!RESET_IDS.includes(id)&&id!==9000&&id!==PROG_ID)
  .filter(([r])=>{const u=[...new Set(r[1])],n=u.filter(m=>S.has(m)).length;return n>=2&&n/u.length>=.3}).map(([,id])=>id).sort((x,y)=>x-y),ai*41+7)
 const skip=new Set([...todayPicks(d),...doneToday()])
 // walk the days of this 4-week block in order, so each day continues where the day before stopped and never repeats it
 const n=dayNum(d),b0=n-((n+3)%28),key=name+':'+b0+':'+h,memo=TIGHT_MEMO[key]||(TIGHT_MEMO[key]={})
 let cur=0,prev=[]
 for(let day=b0;day<=n;day++){
  if(memo[day]){({cur,out:prev}=memo[day]);continue}
  const at=new Date(d);at.setDate(d.getDate()-(n-day));const wk=[0,6].includes(at.getDay())
  const ok=id=>!offHours(id,h)&&pickFits(id,at)&&(wk||routineSeconds(routines[id][1],30)/60<=8)&&!prev.includes(id)&&(day!==n||!skip.has(id))
  const out=[];let k=0
  for(;k<pool.length&&out.length<2;k++){const id=pool[(cur+k)%pool.length];if(ok(id))out.push(id)}
  if(!out.length){const again=pool.find(id=>ok(id)||prev.includes(id)&&!offHours(id,h)&&pickFits(id,at)&&(wk||routineSeconds(routines[id][1],30)/60<=8)&&(day!==n||!skip.has(id)));if(again!=null)out.push(again)} // tiny pools (Hamstrings): repeat rather than nothing
  cur=(cur+k)%(pool.length||1);memo[day]={cur,out};prev=out
 }
 return [a[1],...prev].filter(id=>routines[id])
}
function homeTight(){
 const tight=new Set(tightAreas().map(k=>focusAreas[k][0]))
 const chips=TIGHT_CHIPS.map(n=>`<button class="${n===tightOpen?'open ':''}${tight.has(n)?'on':''}" aria-expanded="${n===tightOpen}" onclick="tightToggle('${n}')">${tightIcon(n)}<span>${n}</span></button>`).join('')+`<button class="more" onclick="track('tap','tight:more');show(4)"><svg class="bfig" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 11v10M7 16h10"/></svg><span>More areas</span></button>`
 let recs=''
 if(tightOpen){const list=tightRecs(tightOpen)
  recs=`<div class="nlist tightrecs">${list.map((id,k)=>{const r=routines[id],sub=(k?(leadWhy[id]||'Works your '+tightOpen.toLowerCase()):'All '+tightOpen.toLowerCase()+' moves')+' · '+(k?'2 min':timeText(areaPick[id]??120))
   return `<div class="nrow"><button class="ntap" onclick="track('tap','tight:${id}');${k?`shortGo(${id},'${tightOpen}')`:`detail(${id})`}"><span class="t">${art(covers[id]??r[1][0])}</span><span class="nt"><b>${r[0]}</b><small>${sub}</small></span></button><button class="nbtn" onclick="track('tap','tight:${id}');${k?`shortGo(${id},'${tightOpen}')`:`detail(${id})`}">Go</button></div>`}).join('')}</div>`}
 return `<section id="tightbox"><h3 class="nh">What feels tight?</h3><div class="tightchips home">${chips}</div>${recs}</section>`
}
function tightToggle(n){tightOpen=tightOpen===n?null:n;track('tap','tight:'+n);const e=document.getElementById('tightbox');if(e)e.outerHTML=homeTight();else show(0)}
// build 144 (owner): Desk Reset 11am–1pm (seated, desk areas) and Get Up & Move 3–5pm; headlines rotate daily (resetHead).
// Align Reset (build 124, owner): a compact card on Home in three windows of the day (mid-morning, afternoon, early
// evening). One tap starts a 2-minute, 4-move break chosen for the window: one move from each focus area, in one place
// (chair, standing, floor), no strength, cardio or balance moves, and none from the last two days' resets. The picks
// are fixed for that window today (seeded by date and window). Done turns it into a one-line ✓; Not now hides it until
// the next window ('align.rstSkip' = day + window). Routines 2030–2032 are rebuilt for today on each Home draw.
const RESET=[
 {k:'mid',id:2030,from:11*60,to:13*60,label:'Desk reset',name:'Desk Reset',head:['Loosen up from the desk.','Undo the screen hunch.','Sit tall again.','Neck and wrists, sorted.','Unknot your shoulders.'],where:'at your desk',pos:'Seated',pick:[[16,28,29,128,131,125,130],[15,145,144,41,27,43,36,40,143],[164,170,168,163,167,165],[118,119,120,123,50,51,124]]},
 // build 144 (owner): the afternoon one is 'get up and move': one move from each of four lively standing groups
 // (march, arms, legs, spine), so it's not limited to calm stretches.
 {k:'aft',id:2031,from:15*60,to:17*60,label:'Move break',name:'Get Up & Move',head:['Get up and move.','Shake off the sitting.','Get the blood flowing.','Up you get.','Wake your legs up.'],where:'on your feet',pos:'Standing',pick:[[6,67,61,64,62],[18,33,34,0,19,32],[21,20,156,23,59,152,63],[157,22,66,4,1,7,137,31]]},
 {k:'eve',id:2032,from:17*60+30,to:19*60+30,label:'Evening reset',name:'Evening Reset',head:'Shake off the day.',where:'on the floor',pos:'Floor',areas:['Hips & glutes','Back & core','Hamstrings','Chest & upper back'],days:'we'},
 // build 145 (owner): on weekdays the evening one is a standing Evening move (after a day of sitting), gentler than the
 // 3pm Move break (no jacks); the floor Evening reset stays for Saturday and Sunday.
 {k:'evm',id:2033,from:17*60+30,to:19*60+30,days:'wd',label:'Evening move',name:'Evening Move',head:['Walk it off.','Move before you settle.','Get up off the sofa.','Shake off the day.','Loosen up for the evening.'],where:'on your feet',pos:'Standing',pick:[[6,61,67,64],[18,0,33,19,34],[20,21,23,59,156],[157,4,1,7,22,137]]}
]
const RESET_IDS=RESET.map(r=>r.id)
const resetHead=(r,d=new Date())=>Array.isArray(r.head)?r.head[dayNum(d)%r.head.length]:r.head
const resetOnDay=(r,d=new Date())=>!r.days||(r.days==='we')===(d.getDay()%6===0)
function resetNow(d=new Date()){const m=d.getHours()*60+d.getMinutes();return RESET.find(r=>m>=r.from&&m<r.to&&resetOnDay(r,d))||null}
function resetMoves(r,d=new Date()){
 const T=choices.Type,no=new Set([...T.Strength,...T.Cardio,...T.Balance]),place=new Set(choices.Position[r.pos])
 const since=d.getTime()-2*864e5,recent=new Set(historyLog.filter(x=>RESET_IDS.includes(x.id)&&x.date>=since&&day(new Date(x.date))!==day(d)).flatMap(x=>x.mv||[]))
 let h=(d.getFullYear()*372+d.getMonth()*31+d.getDate())*7+r.id;const rnd=()=>(h=(h*1103515245+12345)%2147483648)/2147483648
 const ok=m=>place.has(m)&&!no.has(m)&&hasVideo(m)&&moves[m],out=[]
 if(r.pick){ // one move from each group, in the right place: each group is shuffled once and rotates a step a day, so
  // no move comes back the next day and every move gets a turn (group sizes differ, so whole cards rarely recur); one from your last resets is skipped for the next.
  r.pick.forEach((g,gi)=>{const l=seededShuffle(g.filter(m=>hasVideo(m)&&moves[m]&&place.has(m)),r.id*7+gi);if(!l.length)return
   let i=(dayNum(d)+gi*2)%l.length;if(l.length>2&&recent.has(l[i]))i=(i+1)%l.length;out.push(l[i])})
  return out}
 for(const a of r.areas){
  const list=(groups.find(g=>g[0]===a)?.[1]||[]).filter(m=>ok(m)&&!out.includes(m)),fresh=list.filter(m=>!recent.has(m)),pool=fresh.length?fresh:list
  if(pool.length)out.push(pool[Math.floor(rnd()*pool.length)])
 }
 const spare=choices.Position[r.pos].filter(m=>ok(m)&&!out.includes(m)&&!recent.has(m))
 while(out.length<4&&spare.length)out.push(spare.splice(Math.floor(rnd()*spare.length),1)[0])
 return out
}
function resetPrep(d=new Date()){for(const r of RESET){const list=resetMoves(r,d);routines[r.id]=[r.name,list];covers[r.id]=list[0];leadWhy[r.id]='Two minutes '+r.where+', chosen for you'}}
// build 143: always 12-hour ("2pm", "5:30pm"); the locale format gave "14" on UK phones
const clock12=m=>{const h=m/60|0,mm=m%60;return (h%12||12)+(mm?':'+String(mm).padStart(2,'0'):'')+(h<12?'am':'pm')}
function resetCard(){
 const r=resetNow();if(!r)return ''
 resetPrep()
 const today=day(new Date()),done=historyLog.some(x=>x.id===r.id&&day(new Date(x.date))===today)
 if(done){const nx=RESET.find(x=>x.from>r.to&&resetOnDay(x)),at=nx?clock12(nx.from):''
  return `<div class="rst rst-done"><div class="ok" aria-hidden="true">✓</div><div><b>${r.label} done</b><span>${nx?`Nice. Your ${nx.label.toLowerCase()} is ready from ${at}.`:'Nice. See you tomorrow.'}</span></div></div>`}
 if(localStorage.getItem('align.rstSkip')===today+':'+r.k)return ''
 const names=routines[r.id][1].map(m=>moves[m][0].replace(/^(Standing|Seated|Lying|Chair|Supine|Kneeling) /,'').toLowerCase())
 return `<section class="rst" role="region" aria-label="${r.label}"><div class="rst-top"><small>${r.label}</small><button class="rst-x" onclick="resetSkip('${r.k}')">Not now</button></div><div class="rst-row"><div class="rst-ring" aria-hidden="true">${logoSvg()}</div><div><h2>${resetHead(r)}</h2><p>2 minutes ${r.where}: ${names.slice(0,-1).join(', ')} and ${names.at(-1)}.</p></div></div><button class="rst-go" onclick="track('tap','reset:${r.k}');detail(${r.id});start()">▶&nbsp; 2-minute reset</button></section>`
}
function resetSkip(k){localStorage.setItem('align.rstSkip',day(new Date())+':'+k);track('tap','reset-no:'+k);document.querySelector('.rst')?.remove()}
// Backup prompt (build 118): on Home once someone has a 3-day streak or 3 sessions, while cloud backup is off.
// Not now hides it for 7 days, then it asks once more; turning backup off later counts as one Not now.
// State in 'align.bkNudge' ({n: times dismissed, t: when}). It never shows once backup is on.
const BK_WEEK=7*864e5
function bkNudge(){return JSON.parse(localStorage.getItem('align.bkNudge')||'{"n":0,"t":0}')}
function backupDue(){
 if(syncInfo()||devMode())return false
 const n=bkNudge()
 if(n.n>=2||n.n===1&&Date.now()-n.t<BK_WEEK)return false
 return streak()>=3||historyLog.length>=3
}
async function backupYes(){track('tap','backup-yes');await syncStart();if(syncInfo())document.querySelector('.nudge.backup')?.remove()}
function backupNo(){const n=bkNudge();localStorage.setItem('align.bkNudge',JSON.stringify({n:n.n+1,t:Date.now()}));track('tap','backup-no');document.querySelector('.nudge.backup')?.remove()}
// v50: the header's status pill: streak, then the Align score; the ring around it fills with today's minutes.
function statusPill(){
 ptsInit()
 const d=pointsData(),won=d.pts>=d.target
 return `<div class="status${won?' gold':''}" style="--done:${Math.min(360,d.pts/d.target*360)}deg"><div><button onclick="actTab=0;show(3)" aria-label="Streak ${streak()} days">${icon('Streak')} ${streak()}</button><i></i><button class="sc" onclick="actTab=0;show(3);setTimeout(()=>document.getElementById('ptsCard')?.scrollIntoView({block:'start'}),50)" aria-label="${d.pts} of ${d.target} Movement points this week">${d.pts}<small>${won?'★':'/'+d.target}</small></button></div></div>`
}
function sessionSeconds(x){return x.seconds??(x.steps??(x.name?0:routines[x.id]?.[1].length||0))*30}
// v50: small buttons under the carousel.
function appURL(){return location.origin+location.pathname}
function shareRoutine(){
 const [title,steps]=routines[current]
 const name=custom.find(r=>r.id===current)?.name||title
 const times=custom.find(r=>r.id===current)?.times
 const url=appURL()+'#routine='+encodeURIComponent(JSON.stringify({name,steps,seconds:chosen,...(times?{times}:{})}))
 const panel=modal('Share routine',`<p>Anyone with this link can see the routine name, exercise order and timing.</p><textarea readonly></textarea>
 <div class="tools"><button id="copy">Copy link</button>${navigator.share?'<button id="send">Share…</button>':''}</div><a href="https://wa.me/?text=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>`)
 panel.querySelector('textarea').value=url
 panel.querySelector('#copy').onclick=async e=>{
  const button=e.currentTarget
  try{await navigator.clipboard.writeText(url);button.textContent='Copied'}catch{panel.querySelector('textarea').select();button.textContent='Select and copy'}
 }
 const send=panel.querySelector('#send')
 if(send)send.onclick=()=>navigator.share({title:name,url}).catch(()=>{})
}
const validSeconds=n=>[15,30,45,60].includes(n)
function validRoutine(r){
 return r&&typeof r.name==='string'&&r.name.trim()&&r.name.length<=48&&Array.isArray(r.steps)&&r.steps.length>0&&r.steps.length<=500&&r.steps.every(n=>Number.isInteger(n)&&n>=0&&n<moves.length)&&(!('seconds' in r)||validSeconds(r.seconds))&&(!('times' in r)||Array.isArray(r.times)&&r.times.length===r.steps.length&&r.times.every(t=>Number.isInteger(t)&&t>=10&&t<=600))
}
// v41: on iPhone a link opens in Safari, whose storage is separate from the Home Screen app, so the app also takes a
// pasted link (Custom → Add a shared routine).
function pasteRoutine(){
 const d=modal('Add a shared routine',`<p>Paste an Align routine link. On iPhone, links open in Safari, which keeps its own copy of Align, so paste them here to save them in this app.</p><textarea id="routineLink" placeholder="https://…#routine=…"></textarea><button class="cta" id="addLink">Add routine</button>`)
 d.querySelector('#addLink').onclick=()=>{
  const t=d.querySelector('#routineLink').value.trim(),k=t.indexOf('#routine=')
  if(k<0){alert('That isn’t an Align routine link.');return}
  d.close();importLink(t.slice(k))
 }
}
function importLink(hash=location.hash){
 if(!hash.startsWith('#routine='))return
 try{
  const item=JSON.parse(decodeURIComponent(hash.slice(9)))
  if(!validRoutine(item))throw Error()
  const d=modal('Shared routine',`<h3>${safeText(item.name)}</h3><p>${item.steps.length} exercises · ${timeText(item.times?item.times.reduce((a,b)=>a+b,0):item.steps.length*(item.seconds||30))}</p><button id="import" class="cta">Save a copy</button>${item.steps.map(i=>`<div class="row"><div class="thumb">${art(i)}</div>${moves[i][0]}</div>`).join('')}`)
  d.querySelector('#import').onclick=()=>{
   draft={name:item.name,steps:item.steps,seconds:item.seconds||30,...(item.times?{times:item.times}:{})}
   d.close();storeRoutine()
  }
 }catch{alert('This Align link is incomplete or invalid.')}
 history.replaceState(null,'',location.pathname+location.search)
}
const backupKeys=['saved','sessions','custom','preferences','animation','sound','prep','countdown','breath','silentbeep','flash','checks','checksReset','levels','programme','marks']
function snapshot(){return Object.fromEntries(backupKeys.map(k=>[k,localStorage.getItem('align.'+k)]))}
function exportData(){
 download('Align-backup.json','application/json',JSON.stringify({align:1,data:snapshot()}))
}
function writeBackup(data){
 for(const key of backupKeys){
  if(data[key]===undefined)continue
  if(data[key]===null)localStorage.removeItem('align.'+key)
  else localStorage.setItem('align.'+key,data[key])
 }
}
async function restoreData(file){
 if(!file)return
 try{
  const {align,data}=JSON.parse(await file.text())
  const validId=n=>Number.isSafeInteger(n)&&n>=0
  const list=key=>JSON.parse(data[key]||'[]')
  const profile=JSON.parse(data.preferences||'{}')
  if(align!==1||!backupKeys.every(k=>data[k]==null||typeof data[k]==='string')||
   !list('checks').every(x=>validId(x.date)&&Array.isArray(x.s)&&x.s.length===flexTests.length&&x.s.every(n=>Number.isInteger(n)&&n>=1&&n<=5))||
   !(()=>{try{const v=JSON.parse(data.levels||'{}');return v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,l])=>guidance[k]&&[0,2].includes(l))}catch{return false}})()||
   !(()=>{try{const g=JSON.parse(data.programme||'null');return g===null||(g.ended===undefined||validId(g.ended))&&Number.isInteger(g.g)&&!!programmes[g.g]&&validId(g.start)&&[3,5,7].includes(g.days)&&typeof g.floor==='boolean'&&(g.base===null||Array.isArray(g.base)&&g.base.length===flexTests.length&&g.base.every(n=>Number.isInteger(n)&&n>=1&&n<=5))}catch{return false}})()||
   !(()=>{try{const m=JSON.parse(data.marks||'{}');return m&&typeof m==='object'&&!Array.isArray(m)&&Object.values(m).every(o=>o&&typeof o==='object'&&Object.values(o).every(t=>Array.isArray(t)&&t.length===2&&t.every(n=>Number.isFinite(n))))}catch{return false}})()||
   !list('custom').every(r=>validRoutine(r)&&validId(r.id)&&r.id>1e10)||
   !list('saved').every(validId)||!list('sessions').every(x=>validId(x.id)&&validId(x.date)&&(!x.steps||validId(x.steps))&&(!x.seconds||validId(x.seconds))&&(!x.name||typeof x.name==='string'))||
   !profile||typeof profile!=='object'||Array.isArray(profile)||
   (profile.seconds!==undefined&&!validSeconds(profile.seconds))||
   ![undefined,0,5,10,15,30].includes(profile.rest)||![undefined,2,5,10,15,20,30,45,60].includes(profile.goal)||
   (profile.plans!==undefined&&(!profile.plans||typeof profile.plans!=='object'||!Object.entries(profile.plans).every(([k,c])=>Number.isInteger(c.number)&&String(c.number)===k&&challenges[c.number]&&validId(c.start)))))throw Error()
  if(!confirm('Replace this device’s Align data with '+list('custom').length+' routines and '+list('sessions').length+' sessions? Export a backup first to keep the current data.'))return
  const previous=snapshot()
  try{writeBackup(data)}catch(error){writeBackup(previous);throw error}
  localStorage.removeItem('align.resume')
  location.reload()
 }catch{alert('Could not restore this backup. Check the file and available storage.')}
}

// R4: daily reminder notifications through Web Push. The align-push Worker (worker/push.js) keeps the
// subscription, time, time zone and days, and pushes once a day; the service worker shows the notification.
// iPhone only allows this for the Home Screen app. The calendar file stays as a fallback.
const PUSH_API='https://align-push.fc27-fpl.workers.dev'
const PUSH_KEY='BKMRFZXM0NFoelyUbyUWNAosWgSxJCzednl59nnylahmzWmncULA5IulJMW2_45LQyVryGagTBNIssNU20a8_IE'
// v84 (owner): anonymous usage counts, so improvements follow what people actually use. One small POST per event to
// the Worker's /u (Workers Analytics Engine): event, a routine or page key (custom routines are just "custom"), the
// app version and a phone type. No name, no ID, nothing stored on the device to link events. Off with Settings → About
// → Share anonymous usage; not sent from dev mode or outside the live site.
const appVersion=BUILD
function routineKey(id){return custom.some(r=>r.id===id)?'custom':id===9000?'quick':id===PROG_ID?'prog:'+(readProg()?.g??'-'):id>=singleStart&&id<singleStart+moves.length?'ex:'+(id-singleStart):'r:'+id}
function track(e,item='',n=0,secs=0){
 try{
  const nat=!!window.Capacitor?.isNativePlatform?.()
  if(!enabled('usage')||devMode()||!nat&&!/(\.github\.io|(^|\.)aligntoday\.uk)$/.test(location.hostname)||!navigator.sendBeacon)return
  const ios=/iPhone|iPad/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&'ontouchend' in document,android=/Android/.test(navigator.userAgent)
  const pl=nat?'ios-native':ios?(standalone()?'ios-app':'ios-web'):android?(standalone()?'android-app':'android-web'):'desktop'
  navigator.sendBeacon(PUSH_API+'/u',JSON.stringify({e,i:String(item).slice(0,40),n:Math.round(n)||0,s:Math.round(secs)||0,v:appVersion,pl}))
 }catch{}
}
function privacy(){
 track('tap','privacy')
 modal('Privacy',`<div class="privacy"><p><b>No account, no ads, nothing sold.</b> Align doesn’t track you across apps or websites.</p>
 <h3>On your phone</h3><p>Your history, routines, check-ins, name and settings are stored only on this device.</p>
 <h3>Cloud backup (if you turn it on)</h3><p>Your data is encrypted on your phone with your sync code before it’s sent. Our server only stores scrambled data it can’t read: without your code, nobody can, us included. You can delete it any time in Backup &amp; sync.</p>
 <h3>Reminders (if you turn them on)</h3><p>${appNative()?'In the app, reminders are scheduled on your phone: nothing about them is sent to our server.':`Our server keeps your phone’s notification address, reminder time, time zone and days, only to send the reminder. Turning reminders off deletes them.`}</p>
 <h3>Anonymous usage</h3><p>Align counts things like “a routine was started or finished” and “a page was opened”, with the app version and the type of device (iPhone, Android or computer). There’s no name, no ID and no IP address stored, and nothing links one count to another or to you. It only shows which parts of Align are used, so we know what to improve.</p>
 <label class="setting">Share anonymous usage<input type="checkbox" role="switch" class="switch" ${enabled('usage')?'checked':''} onchange="localStorage.setItem('align.usage',this.checked)"></label>
 <h3>Everything else</h3><p>Videos, pictures and fonts come from Align itself. There are no third-party trackers or analytics services.${appNative()?' Align Plus purchases are handled by Apple: Align only learns whether Plus is active.':''}</p>
 <button class="pill sm" onclick="openSite('privacy/')">Full privacy policy</button></div>`)
}
const reminder=()=>JSON.parse(localStorage.getItem('align.reminder')||'{"on":false,"time":"08:00","days":"all"}')
function reminderPanel(){
 const r=reminder(),supported=appNative()||'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
 const ios=/iPhone|iPad/.test(navigator.userAgent),home=navigator.standalone||matchMedia('(display-mode: standalone)').matches
 const rows=`<label class="setting">Time<input type="time" id="alarm" value="${r.time}"></label>
 <div class="setting">Repeat<div class="mini" id="remDays">${[['all','Every day'],['week','Weekdays']].map(([k,l])=>`<button aria-pressed="${r.days===k}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.ariaPressed=b===this)" data-k="${k}">${l}</button>`).join('')}</div></div>`
 let calendar=`<p class="gnote">Or <button class="link" onclick="calendarFile()">add a daily event to your calendar</button>.</p>`
 if(appNative())calendar=''
 if(!supported||ios&&!home&&!appNative())return `<div class="group">${rows}</div><p class="gnote">${ios?'To get notifications, add Align to your Home Screen (Share → Add to Home Screen) and open it from there.':'This browser can’t show notifications.'}</p>`+calendar
 return `<div class="group">${rows}${r.on?'<button class="setting" onclick="setReminder(true)">Save time<span>›</span></button><button class="setting" onclick="testReminder(this.querySelector(\'span\'))">Send a test<span>›</span></button><button class="setting danger" onclick="setReminder(false)">Turn off reminders</button>':'<button class="setting accent" onclick="setReminder(true)">Turn on reminders</button>'}</div>
 <p class="gnote" id="remState">${r.on?'On at '+r.time+(r.days==='week'?' on weekdays':' every day')+'. It can arrive a few minutes after the time.':'Get a notification at this time to stretch.'}</p>`+calendar
}
async function setReminder(on){
 if(appNative())return nativeSetReminder(on)
 const state=document.querySelector('#remState'),say=t=>{if(state)state.textContent=t}
 const time=document.querySelector('#alarm').value||'08:00',days=document.querySelector('#remDays [aria-pressed=true]')?.dataset.k||'all'
 try{
  const reg=await navigator.serviceWorker.ready
  let sub=await reg.pushManager.getSubscription()
  if(!on){
   if(sub){await fetch(PUSH_API+'/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})});await sub.unsubscribe()}
   localStorage.setItem('align.reminder',JSON.stringify({on:false,time,days}))
   return show(3)
  }
  if(await Notification.requestPermission()!=='granted')return say('Notifications are blocked. Allow them for Align in Settings → Notifications.')
  sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(PUSH_KEY.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))})
  const r=await fetch(PUSH_API+'/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subscription:sub,time,tz:Intl.DateTimeFormat().resolvedOptions().timeZone,days:days==='week'?[1,2,3,4,5]:[0,1,2,3,4,5,6]})})
  if(!r.ok)throw Error()
  localStorage.setItem('align.reminder',JSON.stringify({on:true,time,days}))
  show(3);document.querySelector('#settings').open=true
 }catch{say('Couldn’t set the reminder. Check your connection and try again.')}
}
// v21: re-send the subscription (with its encryption keys) once per load while reminders are on, so older
// subscriptions stored without keys get payload pushes, and a subscription iOS renewed is picked up.
async function syncReminder(){
 const r=reminder();if(!r.on||appNative()||!('serviceWorker' in navigator))return
 try{
  const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription()
  if(sub)await fetch(PUSH_API+'/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subscription:sub,time:r.time,tz:Intl.DateTimeFormat().resolvedOptions().timeZone,days:r.days==='week'?[1,2,3,4,5]:[0,1,2,3,4,5,6]})})
 }catch{}
}
setTimeout(syncReminder,2000)
async function testReminder(button){
 if(appNative())return nativeTestReminder(button)
 button.textContent='Sending…'
 try{
  const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription()
  const r=sub&&await fetch(PUSH_API+'/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})})
  const j=r&&await r.json().catch(()=>({}))
  button.textContent=!sub?'Not subscribed: turn reminders off and on':r.ok?'Sent ✓':'Didn’t send ('+(j.status||r.status)+')'
 }catch{button.textContent='Didn’t send'}
}

// R7: monthly flexibility check-in. Four self-scored tests (1–5), stored in 'align.checks' as {date, s:[…]}
// and included in backups. Activity shows the trend; Home nudges when one is due (28 days, or never after 3 sessions).
const flexTests=[
 ['Sit and reach',8,'Sit with legs straight and reach toward your toes without bouncing. Where do your fingertips reach?',['Knees','Mid-shin','Ankles','Toes','Past toes'],12],
 ['Shoulder reach',31,'Reach one hand down your back from above and the other up from below. Score the tighter side.',['Hand-width gap','Few cm gap','Fingertips touch','Fingers overlap','Hands overlap'],9],
 ['Hip opening',13,'Sit with soles together and heels close. How far are your knees from the floor?',['Above hips','Two fists','One fist','A few fingers','On the floor'],11],
 ['Neck turn',29,'Sit tall and turn your head as far as is comfortable. Where does your chin reach? Score the tighter side.',['Barely turns','Halfway','Nearly to shoulder','Over shoulder','Past shoulder'],8]
]
// v46: routines that work on each test (built-in Neck 8, Shoulders 9, Hips 11, Hamstrings 12 and the v43 short ones).
const flexHelp=[[12,2008],[9,2006],[11,2009],[8,2007]]
// v60: Reset score sets 'align.checksReset'; check-ins from before it are ignored (and dropped by cloud sync).
function resetScore(){
 if(!confirm('Reset your Align score? Your check-in answers are cleared and you start again with the 4 questions. Sessions and streaks are kept.'))return
 localStorage.setItem('align.checksReset',Date.now());localStorage.setItem('align.checks','[]');localStorage.removeItem('align.scoreLater')
 if(typeof syncQuietly==="function")syncQuietly();show(0)
}
// Testing: show the welcome screen again (the name is kept unless a new one is typed; sessions are kept).
function replayWelcome(){localStorage.removeItem('align.welcomed');localStorage.removeItem('align.installLater');show(0);showWelcome()}
const flexChecks=()=>{const r=+localStorage.getItem('align.checksReset')||0;return JSON.parse(localStorage.getItem('align.checks')||'[]').filter(x=>x.date>r)}
// Align score (v24), 0–100 as of a moment: flexibility up to 70 (latest check-in total, 4 tests × 1–5, ÷ 20) plus
// consistency up to 30 (days with a session in the 14 days before, 10 or more scores full). Needs a check-in.
function alignScore(at=Date.now()){
 const c=flexChecks().filter(x=>x.date<=at).at(-1)
 if(!c)return null
 const flex=Math.round(c.s.reduce((a,b)=>a+b,0)/20*70)
 const days=new Set(historyLog.filter(x=>x.date<=at&&x.date>at-14*864e5).map(x=>day(new Date(x.date)))).size
 const cons=Math.round(Math.min(days,10)/10*30)
 return {total:flex+cons,flex,cons,days}
}
function scoreCard(){
 const now=alignScore()
 if(!now)return `<button class="score" onclick="checkIn()"><div class="sv">–<small>ALIGN</small></div><span><b>Get your Align score</b>A 2-minute flexibility check-in, then it tracks your progress.</span></button>`
 const before=alignScore(Date.now()-7*864e5),d=before?now.total-before.total:null
 return `<button class="score" onclick="actTab=0;show(3);setTimeout(()=>document.querySelector('#flex')?.scrollIntoView({block:'start'}),50)"><div class="sv">${now.total}<small>ALIGN</small></div><span><b>Align score${d?` <i>${d>0?'▲ '+d:'▼ '+-d} this week</i>`:''}</b>Flexibility ${now.flex}/70 · Consistency ${now.cons}/30 (${now.days} active day${now.days===1?'':'s'} in 14)</span></button>`
}
const flexDue=()=>{const c=flexChecks();return c.length?Date.now()-c.at(-1).date>28*864e5:historyLog.length>=3}
function checkIn(k=0,answers=[]){
 document.querySelector('dialog[open]')?.close()
 if(k===flexTests.length){
  const list=flexChecks()
  if(list.length&&day(new Date(list.at(-1).date))===day(new Date()))list.pop() // a re-check on the same day replaces that day's
  list.push({date:Date.now(),s:answers})
  localStorage.setItem('align.checks',JSON.stringify(list))
  actTab=0;show(3);setTimeout(()=>document.querySelector('#flex')?.scrollIntoView({block:'start'}),50)
  return
 }
 const [name,move,how,levels]=flexTests[k]
 modal(`${name} · ${k+1} of ${flexTests.length}`,`<div class="flexart">${art(move)}</div><p>${how}</p>
 <div class="flexopts">${levels.map((l,i)=>`<button onclick="checkIn(${k+1},${JSON.stringify([...answers,i+1])})"><b>${i+1}</b>${l}</button>`).join('')}</div>
 <p class="hint">Warm up first, move slowly and stop before it hurts.</p>`)
}
// v46: how to raise the score. The two weakest tests under 5/5 get two routines each; consistency shows the points
// still available from active days (3 a day, up to 10 days in 14).
function flexImprove(last){
 const sc=alignScore(),order=last.s.map((v,i)=>[v,i]).filter(x=>x[0]<5).sort((a,b)=>a[0]-b[0]).slice(0,2)
 const cons=sc&&sc.days<10?`<div class="flexhelp"><span><b>Consistency +${(10-sc.days)*3}</b><em>Stretch on ${10-sc.days} more day${10-sc.days===1?'':'s'} in the next 2 weeks (any routine, even 3 minutes)</em></span><button class="pill" onclick="detail(${WAKE_ID})">${routines[WAKE_ID][0]}</button></div>`:''
 if(!order.length&&!cons)return ''
 return `<h3 class="flexh">Raise your score</h3>${order.map(([v,i])=>`<div class="flexhelp"><span><b>${flexTests[i][0]} ${v}/5</b><em>Next level: ${flexTests[i][3][v].toLowerCase()}</em></span>${flexHelp[i].map(r=>`<button class="pill" onclick="detail(${r})">${routines[r][0]}</button>`).join('')}</div>`).join('')}${cons}`
}
function flexSection(){
 const c=flexChecks()
 if(!c.length)return `<div id="flex">${sectionTitle('Flexibility check-in')}<p>Four quick tests, about 2 minutes, once a month. See your flexibility improve over time.</p><button class="pill" onclick="checkIn()">Start check-in</button></div>`
 const last=c.at(-1),first=c[0],total=x=>x.s.reduce((a,b)=>a+b,0)
 const next=new Date(last.date+28*864e5)
 const spark=i=>{const v=c.slice(-6).map(x=>x.s[i]);if(v.length<2)return '';const w=60,h=18;return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${v.map((n,j)=>(j*w/(v.length-1)).toFixed(1)+','+(h-2-(n-1)*(h-4)/4).toFixed(1)).join(' ')}"/></svg>`}
 return `<div id="flex">${sectionTitle('Flexibility check-in',`<button onclick="checkIn()">${flexDue()?'Check in now':'Re-check'}</button>`)}
 ${scoreMini()}<p class="gnote" style="margin:0 0 8px">This check-in gives up to 70 of your score, and stretching on 10 of the last 14 days gives the other 30.</p><div class="flexsum"><b>${total(last)}/20</b><span>${c.length>1?(total(last)-total(first)>=0?'+':'')+(total(last)-total(first))+' since your first check-in':'Your starting point'}<br><small>${flexDue()?'Due now':'Next check-in '+next.toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</small></span></div>
 <div class="group">${flexTests.map(([name,,,levels],i)=>`<div class="flexrow"><span>${name}<small>${levels[last.s[i]-1]}</small></span>${spark(i)}<b>${last.s[i]}/5</b></div>`).join('')}</div>
 ${flexImprove(last)}
 <p class="gnote flexnext">${devMode()?'<button class="linkbtn" onclick="resetScore()">Reset score (testing)</button> · ':''}${flexDue()?'Your check-in is due: the same four questions again, about 2 minutes. Nothing is lost if you leave it; your score keeps your last answers until you do it.':`On ${next.toLocaleDateString('en-GB',{day:'numeric',month:'long'})} Home and this page ask you the same four questions again. If you miss it, it stays due until you do it, and your score keeps your last answers. You can re-check any time with Re-check.`}</p></div>`
}
// v104 (owner): Movement points, a weekly target to reach and beat, in the header pill next to the streak (the Align
// score moved out of the pill; it stays in Activity). Points reward short, frequent bursts: 1 a minute, +5 a session,
// +5 for a session 2+ hours after the last that day (3 a day), +10 for the day's minutes goal, +2 a move never done
// before (10 a session), +5 for the day's theme routine (once a day), at most 60 a day. Weeks start on Monday.
// Target: 70 in the first week, then 110% of the last 2 weeks' average, rounded to 5, between 60 and 250, falling at
// most 15% and rising at most 30% a week, so a missed week only lowers it a little.
const PT={min:1,done:5,spread:5,goal:10,newMv:2,newCap:10,theme:5,day:60,start:70,lo:60,hi:250}
const wkOf=n=>Math.floor((n+3)/7)
const r5=v=>Math.round(v/5)*5
function movesOf(x){return x.mv||(x.id!==9000&&x.id!==PROG_ID&&routines[x.id]?.[1]?.length===x.steps?routines[x.id][1]:null)}
let PTS=null
function pointsData(){
 const now=new Date(),key=historyLog.length+'|'+(historyLog.at(-1)?.date||0)+'|'+dayNum(now)+'|'+(prefs.goal||10)
 if(PTS?.key===key)return PTS
 const goal=(prefs.goal||10)*60,log=[...historyLog].sort((a,b)=>a.date-b.date),seen=new Set(),per=new Map(),P={},B={},days=new Map()
 let total=0,spreadDay=0
 for(const x of log){const n=dayNum(new Date(x.date));if(!days.has(n))days.set(n,[]);days.get(n).push(x)}
 for(const [n,list] of days){
  const w=wkOf(n),b=B[w]??={min:0,done:0,spread:0,goal:0,newMv:0,theme:0,cap:0}
  let tot=0,secs=0,spread=0,last=null,theme=false,hit=false
  for(const x of list){
   const s=sessionSeconds(x),parts={min:Math.round(s/60)*PT.min,done:PT.done,spread:0,goal:0,newMv:0,theme:0};secs+=s
   if(last!==null&&x.date-last>=2*36e5&&spread<3){parts.spread=PT.spread;spread++}
   last=x.date
   let nm=0;for(const m of movesOf(x)||[])if(!seen.has(m)){seen.add(m);nm++}
   parts.newMv=Math.min(PT.newCap,nm*PT.newMv)
   if(!theme&&dayTheme(new Date(x.date))[1].includes(x.id)){parts.theme=PT.theme;theme=true}
   if(!hit&&secs>=goal){parts.goal=PT.goal;hit=true}
   const raw=Object.values(parts).reduce((a,v)=>a+v,0),p=Math.max(0,Math.min(raw,PT.day-tot))
   for(const k in parts)b[k]+=parts[k];b.cap+=p-raw
   tot+=p;per.set(x.date,p)
  }
  spreadDay=Math.max(spreadDay,spread)
  P[w]=(P[w]||0)+tot;total+=tot
 }
 const cur=wkOf(dayNum(now)),first=log.length?wkOf(dayNum(new Date(log[0].date))):cur,T={}
 for(let w=first;w<=cur;w++){
  if(w===first){T[w]=PT.start;continue}
  const a=P[w-1]||0,b=w-2>=first?P[w-2]||0:a
  T[w]=Math.min(Math.max(r5(1.1*(a+b)/2),PT.lo,r5(.85*T[w-1])),PT.hi,r5(1.3*T[w-1]))
 }
 let run=0;for(let w=P[cur]>=T[cur]?cur:cur-1;w>=first&&(P[w]||0)>=T[w];w--)run++
 const beaten=Object.keys(T).filter(w=>(P[w]||0)>=T[w]).length
 return PTS={key,week:cur,pts:P[cur]||0,target:T[cur],brk:B[cur]||{},P,T,first,per,total,run,beaten,moves:seen.size,spreadDay}
}
// Milestone badges for points; each is celebrated once (keys in 'align.celebrated', prefixed pb:).
function pointBadges(d=pointsData()){
 return [...[100,500,1000,2500,5000,10000].map(n=>['pts'+n,n.toLocaleString('en-GB')+' points',d.total>=n,'You’ve earned '+n.toLocaleString('en-GB')+' Movement points.']),
  ['beat1','Target beaten',d.beaten>=1,'You beat your weekly target. Next week’s goes up a little.'],
  ['beat3','3 weeks in a row',d.run>=3,'Three weekly targets beaten in a row.'],
  ['beat10','10 targets beaten',d.beaten>=10,'Ten weeks over target. That’s a habit.'],
  ['spread','Spread it out',d.spreadDay>=2,'Three short sessions spread through one day: the best way to stretch.'],
  ...[50,100].map(n=>['moves'+n,n+' different moves',d.moves>=n,'You’ve tried '+n+' different moves.'])]
}
function newPointBadges(){
 const seen=JSON.parse(localStorage.getItem('align.celebrated')||'[]'),won=pointBadges().filter(b=>b[2])
 const fresh=won.filter(b=>!seen.includes('pb:'+b[0]))
 if(fresh.length)localStorage.setItem('align.celebrated',JSON.stringify([...seen,...fresh.map(b=>'pb:'+b[0])]))
 return fresh
}
// The first time v104 runs, badges already earned from past sessions are marked as seen without a celebration.
function ptsInit(){if(!localStorage.getItem('align.ptsInit')){newPointBadges();localStorage.setItem('align.ptsInit','1')}}
function confetti(){return animate()?'<div class="confetti">'+Array.from({length:24},(_,k)=>`<i style="--x:${(k*37)%100}%;--d:${(k%6)*.12}s;--c:${['#E07A5F','#3BA99B','#F2C14E','#9CC5A1'][k%4]}"></i>`).join('')+'</div>':''}
// After a finished session: the line on the completion screen, and a celebration for a beaten target or a new badge.
function pointsAfter(before){
 const d=pointsData(),left=6-((dayNum(new Date())+3)%7),gain=d.pts-before,crossed=before<d.target&&d.pts>=d.target,fresh=newPointBadges()
 const line=`<p class="ptsgain"><b>+${gain} point${gain===1?'':'s'}</b> · ${d.pts} of ${d.target} this week${d.pts>=d.target?' ★':''}</p>`
 const ev=[...(crossed?[['Weekly target beaten!',`${d.pts} of ${d.target} points${left?` with ${left} day${left>1?'s':''} to go. Everything from here is a bonus.`:'. Next week’s target goes up a little.'}`]]:[]),...fresh.map(b=>['New badge: '+b[1],b[3]])]
 if(crossed)track('tap','wktarget')
 if(ev.length)setTimeout(()=>{if(document.querySelector('dialog[open]'))return
  const d2=modal('',`<div class="celebrate">${confetti()}<b>${ev[0][0]}</b><p>${ev[0][1]}</p>${ev.slice(1).map(e=>`<p class="more">★ ${e[0]}</p>`).join('')}<button class="pill" onclick="this.closest('dialog').close()">Nice!</button></div>`);d2.classList.add('cele')},400)
 return line
}
// Activity → Stats: this week's points, where they came from, the last 8 weeks against their targets, and badges.
// v131 (owner): split rings. donut(segs,total,size,width) draws a ring of coloured segments ([value, css colour])
// over a track, each value as its share of total, with a 2px gap between segments.
function donut(segs,total,size,w){
 const r=(size-w)/2,c=size/2,C=2*Math.PI*r,live=segs.filter(x=>x[0]>0),gap=live.length>1?2:0;let off=0
 return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle class="dtrk" cx="${c}" cy="${c}" r="${r}" stroke-width="${w}"/>${live.map(([v,col])=>{const len=Math.max(1.5,v/total*C-gap),el=`<circle cx="${c}" cy="${c}" r="${r}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;off+=v/total*C;return el}).join('')}</svg>`
}
function pointsCard(){
 const d=pointsData(),b=d.brk,left=6-((dayNum(new Date())+3)%7),over=d.pts-d.target
 const rows=[['Minutes moved',b.min],['Sessions finished',b.done],['Spread through the day',b.spread],['Daily goal reached',b.goal],['New moves tried',b.newMv],['Today’s theme',b.theme],['Daily limit (60)',b.cap]].filter(r=>r[1])
 const ws=Array.from({length:8},(_,k)=>d.week-7+k).filter(w=>w>=d.first),mx=Math.max(...ws.map(w=>Math.max(d.P[w]||0,d.T[w]||0)),1)
 return `<section class="ptscard" id="ptsCard"><small>Movement points · this week</small>${ptsRing(d,b,over,left)}
 ${rows.length?'':'<p class="gnote">Finish any routine to start earning. A 2-minute break is worth 7 points.</p>'}
 ${ws.length>1?`<div class="ptsweeks">${ws.map(w=>{const p=d.P[w]||0,t=d.T[w];return `<div title="${p} of ${t}"><span style="height:${p/mx*100}%" class="${p>=t?'won':''}${w===d.week?' now':''}"></span><i style="bottom:${t/mx*100}%"></i></div>`}).join('')}</div><div class="ptslabels">${ws.map(w=>`<span${w===d.week?' class="now"':''}>${w===d.week?'Now':new Date(1970,0,1+w*7-3).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</span>`).join('')}</div><p class="gnote">Weeks starting Monday · line = target${d.run>1?' · '+d.run+' weeks in a row beaten':''}</p>`:''}
 <details class="ptshow"><summary>How points work</summary><dl class="ptsrules"><dt>Each minute moved</dt><dd>+1</dd><dt>Each session you finish</dt><dd>+5</dd><dt>A session 2+ hours after your last one<small>Up to 3 a day</small></dt><dd>+5</dd><dt>Reaching your daily minutes goal</dt><dd>+10</dd><dt>Each move you’ve never done before<small>Up to 10 a session</small></dt><dd>+2</dd><dt>Today’s theme routine</dt><dd>+5</dd><dt>Most points in one day</dt><dd>60</dd></dl><p class="ptsnote"><b>Your target</b> is your last two weeks’ average plus 10%, so it grows with you. A quiet week only lowers it a little.</p></details></section>`
}
// The points ring: three groups so it never gets too many colours. Minutes (coral), sessions (finishing + spreading them
// through the day, teal) and bonuses (daily goal, new moves, today's theme, amber). The daily limit is a negative entry, so
// segments are scaled to the real total. The ring is out of the target, or the total once the target is beaten.
function ptsRing(d,b,over,left){
 const sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)
 const parts=(list)=>list.filter(x=>x[1]).map(x=>x[0]+' '+sign(x[1])).join(' · ')
 const g=[['Minutes moved',b.min,'var(--c1)',[]],['Sessions',b.done+b.spread,'var(--c2)',[['finished',b.done],['spread out',b.spread]]],['Bonuses',b.goal+b.newMv+b.theme,'var(--c3)',[['daily goal',b.goal],['new moves',b.newMv],['theme',b.theme]]]]
 const pos=g.reduce((a,x)=>a+x[1],0),k=pos?d.pts/pos:0,tot=Math.max(d.target,d.pts)
 const legend=g.filter(x=>x[1]).map(([n,v,col,sub])=>{const sp=sub.filter(x=>x[1]);return `<li><i style="background:${col}"></i>${n}<b>+${v}</b>${sp.length>1||sp.length===1&&n==='Bonuses'?`<small>${parts(sp)}</small>`:''}</li>`}).join('')
 const cap=b.cap?`<li><i></i>Daily limit (60)<b>${sign(b.cap)}</b></li>`:''
 const foot=over>=0?`<span class="pleft gold">★ ${over?'+'+over+' over target':'Target reached'}</span>`:`<span class="pleft">${-over} to go · ${left?left+' day'+(left>1?'s':'')+' left':'last day'}</span>`
 return `<div class="ptsdn"><div class="dn">${donut(g.map(x=>[x[1]*k,x[2]]),tot,122,14)}<span><b>${d.pts}</b><small>of ${d.target}</small></span></div><ul class="dleg">${legend}${cap}${foot}</ul></div>`
}
// Welcome screen (owner, 16 December 2026, before the first testers): shown on first open; Open Align only once the name
// is in and Align is installed, so testers use the Home Screen app. By where it's opened (welcomeMode()):
// - 'ios' (iPhone/iPad browser): only the install steps. The Home Screen app has its own storage, so the name is asked there.
// - 'app' (opened from the Home Screen): name, step 2 ✓, Open Align once a name is typed.
// - 'android' (Chrome or Samsung Internet): name (saved as typed, so the installed app opens straight to Home), then
//   Install Align (or the written steps); "Install Align to continue" until the install is reported.
// - 'inapp' (WhatsApp, Instagram, Facebook… built-in browsers can't install): "Open this link in Safari/Chrome", Copy link.
// - 'other' (computer, other browsers): name, install steps, and "Can't install? Continue in the browser".
// Never shown once 'align.welcomed' is set, with any session, or to users asked for a name before (the old name card).
const INAPP=[[/FBAN\/Messenger|FB_IAB\/MESSENGER|MessengerForiOS/,'Messenger'],[/WhatsApp/i,'WhatsApp'],[/Instagram/,'Instagram'],[/FBAN|FBAV|FB_IAB/,'Facebook'],[/LinkedInApp/,'LinkedIn'],[/GSA\//,'The Google app'],[/Snapchat/,'Snapchat'],[/musical_ly|TikTok|BytedanceWebview/,'TikTok'],[/Twitter/,'X'],[/Line\//,'LINE']]
const inAppName=()=>(INAPP.find(([r])=>r.test(navigator.userAgent))||[])[1]
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&'ontouchend' in document
function welcomeMode(){
 if(standalone())return 'app'
 if(inAppName())return 'inapp'
 if(isIOS())return 'ios'
 if(/Android/.test(navigator.userAgent)&&/Chrome|SamsungBrowser/.test(navigator.userAgent)&&!/Firefox|OPR|Opera|EdgA/.test(navigator.userAgent))return 'android'
 return 'other'
}
function welcomeDue(){
 if(localStorage.getItem('align.welcomed')||historyLog.length||localStorage.getItem('align.nameAsked'))return false
 // Android: the name typed in the browser is shared with the installed app, which then goes straight to Home
 if(standalone()&&prefs.name){localStorage.setItem('align.welcomed','1');localStorage.setItem('align.nameAsked','1');return false}
 return true
}
// Build 123: picture steps for adding Align to the Home Screen (iPhone Safari, Android Chrome), swiped sideways.
const WL_PICS={ios:['Tap Share','Tap Add to Home Screen','Tap Add','Open Align from its icon'],and:['Open the ⋮ menu','Tap Install app','Tap Install','Open Align from its icon']}
// k 'crios' (Chrome on iPhone): its own first picture (Share in the address bar), then the iPhone share-sheet pictures.
function wlPics(k){return `<div class="wlpics" aria-label="Step by step pictures">${WL_PICS[k==='crios'?'ios':k].map((t,i)=>`<img src="welcome/${k==='crios'&&i?'ios':k}${i+1}.webp" width="400" height="560" alt="Step ${i+1}: ${t}">`).join('')}</div><p class="wlswipe">Swipe for each step →</p>`}
function showWelcome(){
 if(document.getElementById('welcome'))return
 const mode=welcomeMode(),ios=isIOS(),br=ios?'Safari':'Chrome'
 const head=`<div class="wlbrand">${logoSvg()}Align</div><h1>Welcome to Align</h1><p class="wllead">Short, guided stretches you can do in 2 minutes, wherever you are.</p>`
 const name=n=>`<section class="wlstep" id="wlS1"><i>${n}</i><div><b>What should we call you?</b><input id="wlName" type="text" maxlength="32" placeholder="Your first name" autocomplete="given-name" enterkeyhint="done" value="${safeText(prefs.name||'').replaceAll('"','&quot;')}"><small>Only used for your greeting. It stays on this phone.</small></div></section>`
 const tries=n=>`<section class="wlstep"><i>${n}</i><div><b>Try these first</b><ul><li><b>Align Reset:</b> one tap for a 2-minute break, mid-morning, afternoon and evening</li><li><b>Got 2 minutes?</b> on Home: a break for your desk, standing or the floor</li><li><b>Your weekly target:</b> earn points for every break, beat it and collect badges</li></ul></div></section>`
 const go=`<p class="wllock" id="wlLock"></p><button class="cta wlgo" id="wlGo" hidden onclick="closeWelcome()">Open Align</button>`
 let body=''
 if(mode==='inapp'){
  const app=inAppName(),link=location.origin+location.pathname
  body=`<section class="wlstep"><i>!</i><div><b>Open this link in ${br}</b><p>${app}’s built-in browser can’t add Align to your Home Screen.</p><ol class="wlbig"><li>Tap <b>•••</b> or the ${ios?'compass':'⋮'} icon</li><li>Choose <b>Open in ${br}</b>${ios?'':' (or Open in browser)'}</li></ol><button class="pill wlcopy" onclick="navigator.clipboard?.writeText('${link}').then(()=>{this.textContent='Link copied ✓'},()=>{this.textContent='${link.replace(/^https:\/\//,'')}'})">Copy link</button><p class="wlhint">Or copy the link and paste it into ${br}.</p></div></section>`
 }else if(mode==='ios'){
  body=`<section class="wlstep"><i>1</i><div><b>Add Align to your Home Screen</b><p><b>Do it now, from this page.</b> It then works like an app: full screen, offline and with reminders.</p>${/FxiOS|EdgiOS/.test(navigator.userAgent)?'':wlPics(/CriOS/.test(navigator.userAgent)?'crios':'ios')}<${/FxiOS|EdgiOS/.test(navigator.userAgent)?'div':'details class="wltxt"><summary>Prefer text steps?</summary'}><ol class="wlbig"><li>On this page, tap <b>Share</b> (the square with an arrow)${/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent)?' in the address bar':' at the bottom (on some iPhones, tap ••• first)'}</li><li>Scroll down, tap <b>Add to Home Screen</b>, then <b>Add</b></li><li>Open <b>Align</b> from your Home Screen</li></ol></${/FxiOS|EdgiOS/.test(navigator.userAgent)?'div':'details'}>${/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent)?'<p class="wlhere">Start here: <b>Share</b> is in the address bar at the top <span class="up" aria-hidden="true">↑</span><br>Can’t see it? Open this page in Safari.</p>':'<p class="wlhere">Start here: Safari’s <b>Share</b> button is at the bottom of your screen <span aria-hidden="true">↓</span></p>'}<p class="wlhint">Then open Align from your Home Screen to set your name and start.</p></div></section>`
 }else if(mode==='app'){
  body=name(1)+`<section class="wlstep"><i class="ok">✓</i><div><b>Add it to your Home Screen</b><p class="wlok">✓ Done. You’re using the Home Screen app.</p></div></section>`+tries(3)+go
 }else{
  const steps=mode==='android'?(samsung()?[['Samsung Internet','Tap the ≡ menu at the bottom, then <b>Add page to</b> → <b>Home screen</b>.'],['Using Chrome?','Tap the ⋮ menu at the top, then <b>Install app</b>.']]:[['Chrome','Tap the ⋮ menu at the top, then <b>Install app</b> (or <b>Add to Home screen</b>).'],['Samsung Internet','Tap the ≡ menu at the bottom, then <b>Add page to</b> → <b>Home screen</b>.']])
   :[['Chrome or Edge','Click the install icon ⊕ at the right of the address bar, then <b>Install</b>.'],['On a phone?','Open this link in Safari (iPhone) or Chrome (Android) to add it to your Home Screen.']]
  body=name(1)+`<section class="wlstep"><i>2</i><div><b>${mode==='android'?'Add it to your Home Screen':'Install Align'}</b><p>${mode==='android'?'<b>Do it now, from this page.</b> It then works':'It works'} like an app: full screen, offline and with reminders.</p>${installEvent?'<button class="pill wlinst" onclick="installHow()">Install Align</button>':`<div class="wlway">${mode==='android'&&!samsung()?wlPics('and')+`<details class="wltxt"><summary>Prefer text steps?</summary><div class="wlos"><div><span class="wlh">${steps[0][0]}</span>${steps[0][1]}</div></div></details><div class="wlos wlone"><div><span class="wlh">${steps[1][0]}</span>${steps[1][1]}</div></div>`:`<div class="wlos">${steps.map(s=>`<div><span class="wlh">${s[0]}</span>${s[1]}</div>`).join('')}</div>`}${mode==='android'?(samsung()?'<p class="wlhere">Start here: Samsung Internet’s <b>≡</b> menu is at the bottom of your screen <span aria-hidden="true">↓</span></p>':'<p class="wlhere">Start here: Chrome’s <b>⋮</b> menu is at the top right of your screen <span class="up" aria-hidden="true">↑</span></p>'):''}</div>`}${mode==='android'?'<p class="wlhint">Then open Align from your Home Screen. Your name is saved.</p>':''}</div></section>`+tries(3)+go+(mode==='other'?'<button class="wlskip" onclick="this.closest(\'#welcome\').dataset.inst=\'1\';this.remove();wlUpdate()">Can’t install? Continue in the browser</button>':'')
 }
 const d=document.createElement('div');d.id='welcome';d.dataset.mode=mode;d.setAttribute('role','dialog');d.setAttribute('aria-label','Welcome to Align')
 d.innerHTML=`<div class="wl">${head}${body}<p class="wlfine">No account needed. Your data stays on your phone.</p></div>`
 document.body.append(d);document.body.classList.add('wlopen')
 const inp=d.querySelector('#wlName')
 if(inp){inp.addEventListener('input',()=>{const v=inp.value.trim();if(mode==='android'&&v)preference('name',v);wlUpdate()});inp.addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()})}
 wlUpdate()
}
// Ticks step 1 once a name is typed; Open Align shows once the name is in and Align is installed (or the app is open).
function wlUpdate(){
 const w=document.getElementById('welcome');if(!w)return
 const mode=w.dataset.mode,named=!!(w.querySelector('#wlName')?.value.trim()),inst=mode==='app'||w.dataset.inst==='1'
 const i=w.querySelector('#wlS1>i');if(i){i.textContent=named?'✓':'1';i.classList.toggle('ok',named)}
 const go=w.querySelector('#wlGo'),lock=w.querySelector('#wlLock');if(!go)return
 go.hidden=!(named&&inst);lock.hidden=!go.hidden
 lock.textContent=!named?'Type your name to continue':mode==='android'?'Install Align to continue':'Install Align to continue'
}
function closeWelcome(){
 const v=(document.getElementById('wlName')?.value||'').trim()
 if(v)preference('name',v);localStorage.setItem('align.nameAsked','1');localStorage.setItem('align.welcomed','1')
 if(!standalone()&&!localStorage.getItem('align.installLater'))localStorage.setItem('align.installLater',Date.now()-13*864e5) // the welcome just showed the steps: the Home install card waits a day
 document.getElementById('welcome')?.remove();document.body.classList.remove('wlopen');scrollTo(0,0)
 track('tap','welcome');show()
}
