// R8 (v28): cloud backup and sync, end-to-end encrypted, no account.
// A sync code (16 characters, 80 bits) is the only key. From it the app derives the record id and an access token
// (SHA-256, sent to the align-push Worker) and an AES-GCM key (PBKDF2, never leaves the device). The Worker stores only
// ciphertext (worker/push.js, sync()). Each sync downloads, merges, encrypts and uploads; a 409 means another device
// wrote in between, so it merges again. Merge rules (mergeData): sessions and check-ins are combined (same date = same
// entry, fields combined); favourites and personal routines follow the newest add or remove ('align.marks' keeps the
// times, so a removal on one device sticks); per-exercise levels, settings and switches keep this device's values over
// the other's; the programme with the later start or end wins. The code is kept in 'align.sync' (never in backups).
const SYNC_KEYS=['saved','sessions','custom','preferences','animation','sound','prep','countdown','breath','silentbeep','flash','checks','checksReset','levels','programme','marks']
const CODE_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const syncInfo=()=>JSON.parse(localStorage.getItem('align.sync')||'null')
const setSyncInfo=v=>v?localStorage.setItem('align.sync',JSON.stringify(v)):localStorage.removeItem('align.sync')
const readMarks=()=>JSON.parse(localStorage.getItem('align.marks')||'{"saved":{},"custom":{}}')
// Remember when a favourite or personal routine was added (0) or removed (1), for merging across devices.
function mark(kind,id,removed){
 const m=readMarks()
 m[kind]??={}
 const t=m[kind][id]||[0,0]
 t[removed?1:0]=Date.now()
 m[kind][id]=t
 localStorage.setItem('align.marks',JSON.stringify(m))
}
function newCode(){
 const r=crypto.getRandomValues(new Uint8Array(16))
 return [...r].map(b=>CODE_ALPHABET[b%32]).join('').replace(/(.{4})(?=.)/g,'$1-')
}
const cleanCode=s=>String(s||'').toUpperCase().replace(/O/g,'0').replace(/[^A-Z0-9]/g,'').replace(/[01I]/g,'')
const prettyCode=c=>cleanCode(c).replace(/(.{4})(?=.)/g,'$1-')
const hexOf=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('')
const syncKeyCache={}
async function syncKeys(code){
 const c=cleanCode(code)
 if(syncKeyCache[c])return syncKeyCache[c]
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:new TextEncoder().encode('align-sync-v1'),iterations:150000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 return syncKeyCache[c]={id:await hexOf('align-sync-id:'+c),tok:await hexOf('align-sync-tok:'+c),key}
}
const toB64=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
const fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function seal(key,obj){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=new TextEncoder().encode(JSON.stringify(obj))
 return toB64(iv)+'.'+toB64(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data))
}
async function unseal(key,text){
 const [iv,ct]=text.split('.')
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64(iv)},key,fromB64(ct))))
}
async function syncCall(path,body){
 const r=await fetch(PUSH_API+'/sync/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 return {status:r.status,body:await r.json().catch(()=>({}))}
}
const localData=()=>Object.fromEntries(SYNC_KEYS.map(k=>[k,localStorage.getItem('align.'+k)]))
const parsed=(v,fallback)=>{try{return v==null?fallback:JSON.parse(v)}catch{return fallback}}
// Combine this device's data (a) with the cloud copy (b). Both are {key: stored string or null}.
function mergeData(a,b){
 const out={...a}
 const A=k=>parsed(a[k],null),B=k=>parsed(b[k],null)
 // Sessions and check-ins: union by date; the same entry keeps every field (e.g. feedback added later).
 const reset=Math.max(+A('checksReset')||0,+B('checksReset')||0);if(reset)out.checksReset=String(reset)
 for(const k of ['sessions','checks']){
  const map=new Map()
  for(const x of [...(B(k)||[]),...(A(k)||[])])if(x&&Number.isFinite(x.date))map.set(x.date,{...map.get(x.date),...x})
  if(k==='checks')for(const d of [...map.keys()])if(d<=reset)map.delete(d)
  out[k]=map.size?JSON.stringify([...map.values()].sort((x,y)=>x.date-y.date)):k==='checks'&&reset?'[]':a[k]??b[k]
 }
 // Add/remove times for favourites and personal routines: newest wins.
 const ma=A('marks')||{},mb=B('marks')||{},marks={saved:{},custom:{}}
 for(const kind of ['saved','custom'])for(const src of [mb[kind]||{},ma[kind]||{}])for(const [id,[add,rem]] of Object.entries(src)){
  const t=marks[kind][id]||[0,0];marks[kind][id]=[Math.max(t[0],add||0),Math.max(t[1],rem||0)]
 }
 out.marks=JSON.stringify(marks)
 const keep=(kind,id)=>{const t=marks[kind][id];return !t||t[0]>=t[1]}
 const savedList=[...new Set([...(A('saved')||[]),...(B('saved')||[])])].filter(id=>keep('saved',id))
 out.saved=JSON.stringify(savedList)
 const ca=A('custom')||[],cb=B('custom')||[],byId=new Map()
 for(const r of cb)byId.set(r.id,r)
 for(const r of ca)byId.set(r.id,r)
 // When both have a routine, the copy edited more recently wins (only this device's copy has a newer local mark).
 for(const r of cb){const t=(mb.custom||{})[r.id],u=(ma.custom||{})[r.id];if(ca.some(x=>x.id===r.id)&&t&&(!u||t[0]>u[0]))byId.set(r.id,r)}
 out.custom=JSON.stringify([...byId.values()].filter(r=>keep('custom',r.id)).sort((x,y)=>y.id-x.id))
 out.levels=JSON.stringify({...(B('levels')||{}),...(A('levels')||{})})
 out.preferences=JSON.stringify({...(B('preferences')||{}),...(A('preferences')||{})})
 for(const k of ['animation','sound','prep','countdown','breath','silentbeep','flash'])out[k]=a[k]??b[k]
 const pa=A('programme'),pb=B('programme'),when=p=>p?Math.max(p.start||0,p.ended||0):-1
 out.programme=when(pb)>when(pa)?b.programme:a.programme
 return out
}
function applyData(data){
 const before=JSON.stringify(localData())
 for(const k of SYNC_KEYS){
  if(data[k]==null)localStorage.removeItem('align.'+k)
  else localStorage.setItem('align.'+k,data[k])
 }
 if(JSON.stringify(localData())===before)return false
 historyLog=read('sessions');saved=read('saved');restoreCustom()
 for(const k of Object.keys(prefs))delete prefs[k]
 Object.assign(prefs,parsed(localStorage.getItem('align.preferences'),{}))
 applyAppearance()
 if(main.querySelector('nav')&&!document.querySelector('dialog[open]'))show()
 return true
}
let syncing=null,lastSynced=''
// Download, merge, upload. Returns 'ok', 'new' (nothing in the cloud yet, uploaded), or throws.
async function syncNow(code=syncInfo()?.code,{create=false}={}){
 if(!code)return
 if(syncing)return syncing
 syncing=(async()=>{
  const {id,tok,key}=await syncKeys(code)
  for(let attempt=0;attempt<3;attempt++){
   const got=await syncCall('get',{id,tok})
   if(got.status===403)throw Error('This code is already used with a different key.')
   if(got.status===404&&!create&&!syncInfo())throw Error('No backup found for this code. Check it and try again.')
   if(got.status!==200&&got.status!==404)throw Error('Cloud backup is unavailable. Try again later.')
   const remote=got.status===200?await unseal(key,got.body.data).catch(()=>{throw Error('This code can’t open that backup.')}):null
   const merged=remote?mergeData(localData(),remote):localData()
   const put=await syncCall('put',{id,tok,data:await seal(key,merged),prev:got.body.t})
   if(put.status===409)continue
   if(put.status!==200)throw Error('Cloud backup is unavailable. Try again later.')
   applyData(merged)
   setSyncInfo({code:cleanCode(code),last:Date.now()})
   lastSynced=JSON.stringify(localData())
   return remote?'ok':'new'
  }
  throw Error('Another device kept changing the backup. Try again.')
 })()
 try{return await syncing}finally{syncing=null}
}
// Background: on open, when the app goes to the background, and when local data changed (checked every 20 s).
function syncQuietly(){if(syncInfo()&&navigator.onLine)syncNow().catch(()=>{})}
setTimeout(syncQuietly,2500)
setInterval(()=>{if(syncInfo()&&!document.querySelector('.player')&&JSON.stringify(localData())!==lastSynced)syncQuietly()},20000)
document.addEventListener('visibilitychange',()=>{if(document.hidden)syncQuietly()})

function syncRows(){
 const s=syncInfo()
 if(!s)return `<button class="setting accent" onclick="syncStart()">Turn on cloud backup<span>›</span></button><button class="setting" onclick="syncLinkForm()">Use a sync code from another device<span>›</span></button>`
 const ago=Date.now()-s.last,when=ago<6e4?'just now':ago<36e5?Math.round(ago/6e4)+' min ago':new Date(s.last).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 return `<div class="setting">Cloud backup<span class="val" id="syncState">On · ${when}</span></div><button class="setting" onclick="syncButton(this)">Back up now<span>›</span></button><button class="setting" onclick="syncShowCode()">Show sync code<span>›</span></button><button class="setting danger" onclick="syncOff()">Turn off cloud backup</button>`
}
async function syncButton(b){
 const s=b.querySelector('span');s.textContent='Syncing…'
 try{await syncNow();s.textContent='Done ✓';const st=document.querySelector('#syncState');if(st)st.textContent='On · just now'}catch(e){s.textContent='';alert(e.message)}
}
async function syncStart(){
 const code=newCode()
 try{await syncNow(code,{create:true});syncShowCode(true)}
 catch(e){alert(e.message)}
}
function syncShowCode(fresh=false){
 const s=syncInfo();if(!s)return
 const code=prettyCode(s.code)
 const d=modal('Your sync code',`${fresh?'<p><b>Cloud backup is on.</b> Align backs up after changes and when you close it.</p>':''}
 <p class="code">${code}</p><div class="tools"><button id="copyCode">Copy</button>${navigator.share?'<button id="shareCode">Save to…</button>':''}</div>
 <p>Enter this code on another device to restore or sync your Align. Keep it somewhere safe, like your password manager or Notes. It can’t be recovered: your data is encrypted with it, so no one else can read it.</p>`)
 d.querySelector('#copyCode').onclick=async e=>{try{await navigator.clipboard.writeText(code);e.target.textContent='Copied'}catch{e.target.textContent='Select and copy'}}
 d.querySelector('#shareCode')?.addEventListener('click',()=>navigator.share({title:'Align sync code',text:'Align sync code: '+code}).catch(()=>{}))
}
function syncLinkForm(){
 const d=modal('Use a sync code',`<p>Enter the code shown on your other device (Settings → Backup & sync → Show sync code). What’s on this device is combined with the backup, so nothing is lost.</p>
 <label><input id="syncCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24"></label>
 <p id="syncIssue" role="alert"></p><button class="cta" id="syncGo">Link and sync</button>`)
 d.querySelector('#syncGo').onclick=async e=>{
  const code=cleanCode(d.querySelector('#syncCode').value),issue=d.querySelector('#syncIssue')
  if(code.length!==16)return issue.textContent='The code has 16 letters and numbers.'
  e.target.disabled=true;e.target.textContent='Syncing…'
  try{await syncNow(code);d.close();show(3);document.querySelector('#settings').open=true}
  catch(err){issue.textContent=err.message;e.target.disabled=false;e.target.textContent='Link and sync'}
 }
}
async function syncOff(){
 const s=syncInfo();if(!s)return
 if(!confirm('Turn off cloud backup on this device? Your data stays on this device.'))return
 if(confirm('Also delete the cloud copy? Other devices using this code will stop syncing. Cancel keeps it.')){
  try{const {id,tok}=await syncKeys(s.code);await syncCall('del',{id,tok})}catch{alert('Couldn’t delete the cloud copy now. It stays encrypted.')}
 }
 setSyncInfo(null)
 {const n=bkNudge();if(n.n<1)localStorage.setItem('align.bkNudge',JSON.stringify({n:1,t:Date.now()}))}
 show(3);document.querySelector('#settings').open=true
}
