const releaseLabel='Align v19 · Updated <time datetime="2026-12-15">15 December 2026</time>'
const prefs=JSON.parse(localStorage.getItem('align.preferences')||'{}')
function preference(key,value){
 prefs[key]=value
 localStorage.setItem('align.preferences',JSON.stringify(prefs))
 applyAppearance()
}
function applyAppearance(){
 document.body.classList.toggle('light',prefs.theme==='Light')
 document.body.dataset.tint=prefs.tint||'Lavender'
 document.querySelector('meta[name=theme-color]').content=prefs.theme==='Light'?'#f7f6fb':'#000000'
}
const defaultSeconds=()=>prefs.seconds||30
function timeText(seconds){
 const m=Math.floor(seconds/60),s=seconds%60
 return [m?m+' min':'',s?s+' sec':''].filter(Boolean).join(' ')
}
function selectPref(label,key,values,fallback){
 return `<label class="setting">${label}<select onchange="preference('${key}',${typeof fallback==='number'?'+':''}this.value);show(3);document.querySelector('#settings').open=true">${values.map(v=>`<option value="${v}" ${v===(prefs[key]??fallback)?'selected':''}>${v}${['seconds','rest'].includes(key)?' sec':key==='goal'?' min':''}</option>`).join('')}</select></label>`
}
function settings(){
 return `<details id="settings"><summary>Settings</summary>
 <label class="setting">Name<input type="text" maxlength="32" placeholder="Your name" value="${safeText(prefs.name||'').replaceAll('"','&quot;')}" onchange="preference('name',this.value.trim())"></label>
 ${selectPref('Daily goal','goal',[2,5,10,15,20,30,45,60],10)}
 ${selectPref('Exercise length','seconds',[15,30,45,60],30)}
 ${selectPref('Rest','rest',[0,5,10,15,30],0)}
 ${selectPref('Appearance','theme',['Dark','Light'],'Dark')}
 ${selectPref('Accent','tint',['Lavender','Mint','Peach','Sky'],'Lavender')}
 ${[['sound','Timer sounds'],['animation','Animations'],['voice','Voice cues'],['prep','5 sec preparation'],['holds','Smart hold times']].map(([key,label])=>`<label class="setting">${label}<input type="checkbox" ${(key==='voice'?prefs.voice:enabled(key))?'checked':''} onchange="${key==='voice'?"preference('voice',this.checked)":"localStorage.setItem('align."+key+"',this.checked)"}"></label>`).join('')}
 <p>Voice availability depends on your device. Reduced Motion also limits animation.</p>
 <h3>Daily reminder</h3><label class="setting">Local time<input type="time" id="alarm" value="08:00"></label>
 <button class="pill" onclick="calendarFile()">Add to calendar</button><p>Import the event in your calendar to enable daily reminders.</p>
 <h3>${releaseLabel}</h3><button class="pill" onclick="checkUpdate(this)">Check for updates</button></details>
 <details><summary>Backup & restore</summary><p>Back up your routines, favourites, history, challenges and settings. Keep the file private. Restore it on another device to transfer your data.</p>
 <div class="tools"><button onclick="exportData()">Export backup</button><button onclick="document.querySelector('#restore').click()">Restore file</button></div>
 <input type="file" hidden id="restore" accept=".json,application/json" onchange="restoreData(this.files[0]);this.value=''"></details>`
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
 const badges=[[historyLog.length>=1,'First session'],[historyLog.length>=10,'10 sessions'],[historyLog.length>=50,'50 sessions'],[streak()>=7,'7-day streak'],[custom.length>0,'Routine creator']]
 return `<details><summary>Challenges & badges</summary><p>Finish a programme routine on separate days. Rest days won’t erase progress.</p>${challengeCards()}<h3>Badges</h3>${badges.map(([won,title])=>`<p>${won?'★':'○'} ${title}</p>`).join('')}</details>`
}
function sessionSeconds(x){return x.seconds??(x.steps??(x.name?0:routines[x.id]?.[1].length||0))*30}
function dashboard(){
 const now=new Date(),hour=now.getHours()
 const goal=(prefs.goal||10)*60
 const done=historyLog.filter(x=>day(new Date(x.date))===day(now)).reduce((s,x)=>s+sessionSeconds(x),0)
 const recommendation=hour<11?1:hour<16?0:hour<20?2:3
 const last=readResume()
 return `<div class="today"><div><small>Good ${hour<12?'morning':hour<18?'afternoon':'evening'}${prefs.name?', '+safeText(prefs.name):''}</small>
 <button onclick="detail(${recommendation})">Today · ${routines[recommendation][0]} ›</button>${tightAreas().length?`<button class="tightnote" onclick="detail(${focusAreas[tightAreas()[0]][1]})">Still tight: ${tightAreas().map(a=>focusAreas[a][0]).join(', ')} ›</button>`:''}</div>
 <button class="goal" style="--done:${Math.min(360,done/goal*360)}deg" onclick="show(3)" aria-label="Daily goal"><b>${Math.round(done/6)/10}/${goal/60}<br>min</b></button></div>
 <div class="tools actions"><button onclick="quickForm()">✦ Quick Stretch</button><button onclick="bodyMap()">Body map</button></div>
 ${last?`<button class="resume" onclick="resumeLast()">Resume ${routines[last.id][0]} · ${last.index+1}/${last.steps.length} ›</button>`:''}`
}
function appURL(){return location.origin+location.pathname}
function shareRoutine(){
 const [title,steps]=routines[current]
 const name=custom.find(r=>r.id===current)?.name||title
 const url=appURL()+'#routine='+encodeURIComponent(JSON.stringify({name,steps,seconds:chosen}))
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
 return r&&typeof r.name==='string'&&r.name.trim()&&r.name.length<=48&&Array.isArray(r.steps)&&r.steps.length>0&&r.steps.length<=500&&r.steps.every(n=>Number.isInteger(n)&&n>=0&&n<moves.length)&&(!('seconds' in r)||validSeconds(r.seconds))
}
function importLink(){
 if(!location.hash.startsWith('#routine='))return
 try{
  const item=JSON.parse(decodeURIComponent(location.hash.slice(9)))
  if(!validRoutine(item))throw Error()
  const d=modal('Shared routine',`<h3>${safeText(item.name)}</h3><p>${item.steps.length} exercises · ${timeText(item.steps.length*(item.seconds||30))}</p><button id="import" class="cta">Save a copy</button>${item.steps.map(i=>`<div class="row"><div class="thumb">${art(i)}</div>${moves[i][0]}</div>`).join('')}`)
  d.querySelector('#import').onclick=()=>{
   draft={name:item.name,steps:item.steps,seconds:item.seconds||30}
   d.close();storeRoutine()
  }
 }catch{alert('This Align link is incomplete or invalid.')}
 history.replaceState(null,'',location.pathname+location.search)
}
const backupKeys=['saved','sessions','custom','preferences','animation','sound','prep']
function snapshot(){return Object.fromEntries(backupKeys.map(k=>[k,localStorage.getItem('align.'+k)]))}
function exportData(){
 download('Align-backup.json','application/json',JSON.stringify({align:1,data:snapshot()}))
}
function writeBackup(data){
 for(const key of backupKeys){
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
  if(align!==1||!backupKeys.every(k=>data[k]===null||typeof data[k]==='string')||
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
