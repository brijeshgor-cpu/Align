// Personal routines use timestamp IDs outside the built-in ID range.
const running=[6,0,18,7,34,61,20,59,55,6,53,23,60,21,22,5,64,67,62,6]
const choices={
 'Type':{
  'Static stretching':[2,3,4,9,11,12,14,15,31,47,52,57,68,81,84,86,100,101,106,112,117,118,120,121,122,123,125,126,127,129,131,132,135,136,137,138,140,141,144,145,147,150,151,153,164,165,169,170],
  'Dynamic stretching':[0,1,5,7,8,10,13,18,22,30,33,34,35,50,51,53,66,69,73,76,85,87,89,91,111,113,114,115,119,128,154,155,156,157,163,166],
  'Mobility':[0,1,2,7,10,15,16,17,18,19,22,24,26,27,28,29,32,33,35,36,37,38,39,40,41,42,43,44,48,49,51,53,55,59,69,73,76,78,87,88,90,92,93,94,95,96,97,98,99,112,113,114,115,116,118,119,123,128,133,143,146,157,163,166,167,168,170],
  'Strength':[5,20,21,23,25,44,46,54,56,58,60,63,70,71,72,74,75,77,79,80,82,83,102,103,104,105,107,108,109,110,111,124,130,133,134,139,142,148,149,152,155,160,161,162,168],
  'Balance':[53,60,64,65,77,100,102,105,110,158,159,160],
  'Yoga':[9,10,11,12,13,81,84,85,86,88,90,101,112,116,126,127,129,147,154],
  'Cardio':[6,45,61,62,67]
 },
 // v98 (owner): each exercise has one position, the one its video shows (sitting on the mat counts as Floor; hand and foot
 // close-ups as Seated). Before, moves that can be done either way were listed as both, so Seated showed standing videos.
 'Position':{
  Standing:[0,1,2,3,4,5,6,7,14,17,18,19,20,21,22,23,30,31,32,33,34,35,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,100,103,104,105,106,110,111,112,135,136,137,140,152,154,155,156,157,158,159,160],
  Seated:[15,16,27,28,29,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,92,93,94,95,96,97,98,99,101,118,119,120,121,122,123,124,125,128,130,131,132,142,143,144,145,149,150,161,162,163,164,165,166,167,168,169,170],
  Floor:[8,9,10,11,12,13,24,25,26,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,102,107,108,109,113,114,115,116,117,126,127,129,133,134,138,139,141,146,147,148,151,153]
 },
 // v98: plus whole-body warm-ups and balance, so every exercise belongs to at least one area
 'Area':{...Object.fromEntries(groups.slice(0,9)),'Whole body & balance':groups.find(g=>g[0]==='Standing warm-ups')[1]}
}
let custom=[],draft
function safeText(value){
 const el=document.createElement('div')
 el.textContent=value
 return el.innerHTML
}
function restoreCustom(){
 custom=read('custom')
 for(const item of custom)routines[item.id]=[safeText(item.name),item.steps]
}
function duration(n){
 return timeText(n*defaultSeconds())
}
function customSection(){
 return `<button class="create" onclick="buildRoutine()"><b>＋</b> ${prefs.name?safeText(prefs.name)+', create':'Create'} your own routine</button>
 <div class="bar"><small>My routines</small><button onclick="buildRoutine('running')">Try Running · 10 min</button></div>
 <div class="tools"><button onclick="pasteRoutine()">Add a shared routine</button></div>
 ${custom.length?'<label>'+icon('Search')+'<input id="mineQuery" placeholder="Find my routines" type="search" oninput="customCards()"></label><select id="mineArea" aria-label="Filter my routines" onchange="customCards()"><option value="">All areas</option>'+Object.keys(choices.Area).map(n=>'<option>'+n+'</option>').join('')+'</select>':''}
 <div id="mine"></div>`
}
function customCards(){
 const q=document.querySelector('#mineQuery')?.value||''
 const area=choices.Area[document.querySelector('#mineArea')?.value]
 const list=custom.filter(r=>(!area||r.steps.some(i=>area.includes(i)))&&r.name.toLowerCase().includes(q.toLowerCase().trim()))
 document.querySelector('#mine').innerHTML=list.map(({id,name,steps,seconds})=>
  `<button class="card personal" onclick="detail(${id})"><div class="cluster">${steps.slice(0,3).map(art).join('')}</div><h2>${safeText(name)}</h2><small>${timeText(routineSeconds(steps,seconds||defaultSeconds()))}</small></button>`
 ).join('')||'<p>'+(custom.length?'No matching routines.':'Your routines will be saved on this device.')+'</p>'
}
function buildRoutine(id,duplicate=false){
 if(!needPlus('custom'))return
 const base=id==='running'?{name:'Running',steps:running}:custom.find(r=>r.id===id)
 draft={id:duplicate?undefined:base?.id,name:duplicate?base.name.slice(0,41)+' (copy)':base?.name||'',seconds:base?.seconds||(id==='running'?30:defaultSeconds()),steps:[...(base?.steps||[])],q:'',filters:{},onlySaved:false}
 draft.times=base?.times?[...base.times]:draft.steps.map(()=>draft.seconds)
 if(base)review()
 else picker()
}
function cancelBuild(){
 if((draft.steps.length||draft.name)&&!confirm('Discard unsaved changes?'))return
 if(draft.id)detail(draft.id)
 else show(6)
}
function picker(){
 main.innerHTML=`<header>${btn('Close','cancelBuild()')}<h2>Select exercises</h2></header>
 <label>${icon('Search')}<input type="search" id="find" placeholder="Search by name" oninput="draft.q=this.value;matchesList()"></label>
 <div class="tools"><button onclick="filterPanel()" id="filters"></button><button id="only" onclick="draft.onlySaved=!draft.onlySaved;matchesList()">Saved only</button></div>
 <div class="bar"><small id="total"></small><button onclick="draft.q='';draft.filters={};draft.onlySaved=false;picker()">Clear filters</button></div>
 <div class="pick" id="items"></div><div class="dock"><button class="cta" id="next" onclick="review()"></button></div>`
 document.querySelector('#find').value=draft.q
 matchesList()
 scrollTo(0,0)
}
function matchesList(){
 const list=moves.map((_,i)=>i).filter(i=>
  (!draft.onlySaved||saved.includes(singleStart+i))&&moves[i][0].toLowerCase().includes(draft.q.trim().toLowerCase())&&
  matchesFilters(i,draft.filters))
 const count=Object.values(draft.filters).flat().length
 document.querySelector('#filters').textContent='Filters'+(count?' · '+count:'')
 document.querySelector('#only').setAttribute('aria-pressed',draft.onlySaved)
 document.querySelector('#total').textContent=list.length+' matches'
 document.querySelector('#items').innerHTML=list.map(i=>`<button onclick="toggleMove(${i})" aria-pressed="${draft.steps.includes(i)}">${art(i)}${moves[i][0]}</button>`).join('')||'<p>No matches. Try fewer filters or save individual exercises first.</p>'
 const next=document.querySelector('#next')
 next.disabled=!draft.steps.length
 next.textContent=next.disabled?'Select exercises':'Review · '+draft.steps.length+' selected · '+timeText(draftTotal())
}
function toggleMove(i){
 draftTimes()
 if(draft.steps.includes(i)){draft.times=draft.times.filter((_,k)=>draft.steps[k]!==i);draft.steps=draft.steps.filter(n=>n!==i)}
 else{draft.steps.push(i);draft.times.push(draft.seconds)}
 matchesList()
}
function matchesFilters(i,selected){return Object.entries(selected).every(([category,names])=>!names.length||names.some(n=>choices[category][n].includes(i)))}
function filterPanel(state=draft,refresh=matchesList){
 const panel=document.createElement('dialog')
 panel.innerHTML=`<header><h2>Filter exercises</h2><button class="round" onclick="this.closest('dialog').close()">✕</button></header>
 <p>Match any option within a group and all groups you choose.</p>
 ${Object.entries(choices).map(([key,options])=>`<h3>${key}</h3><div class="chips">${Object.keys(options).map(n=>`<button data-group="${key}" aria-pressed="${state.filters[key]?.includes(n)||false}" onclick="this.ariaPressed=this.ariaPressed!=='true'">${n}</button>`).join('')}</div>`).join('')}
 <div class="tools"><button id="reset">Reset</button><button id="apply">Apply filters</button></div>`
 main.append(panel)
 panel.onclose=()=>panel.remove()
 panel.querySelector('#reset').onclick=()=>panel.querySelectorAll('[data-group]').forEach(b=>b.ariaPressed='false')
 panel.querySelector('#apply').onclick=()=>{
  state.filters={}
  for(const b of panel.querySelectorAll('[aria-pressed=true]'))(state.filters[b.dataset.group]??=[]).push(b.textContent)
  panel.close()
  refresh()
 }
 panel.showModal()
}
function changeStep(i,action){
 const steps=draft.steps,t=draftTimes()
// v42: "Add again" puts a copy at the end of the routine (same length), e.g. a calf stretch to start and finish;
 // the arrows move it anywhere else.
 if(action==='repeat'){steps.push(steps[i]);t.push(t[i]);draft.added=steps.length-1}
 else if(action==='remove'){steps.splice(i,1);t.splice(i,1)}
 else{[steps[i],steps[i+action]]=[steps[i+action],steps[i]];[t[i],t[i+action]]=[t[i+action],t[i]]}
 review(true)
}
// v39: each exercise in your own routine has its own length (− / + in 15-second steps, 15 s to 5 min). "Set all"
// gives every exercise the same length. A routine whose lengths are all equal is stored without times, so Smart hold
// times still apply to it; with different lengths, the player uses them exactly (sided moves switch halfway).
function draftTimes(){
 const t=draft.times||[]
 draft.times=draft.steps.map((_,k)=>t[k]??draft.seconds)
 return draft.times
}
const draftTotal=()=>draftTimes().reduce((a,b)=>a+b,0)
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
function stepTime(k,d){
 const t=draftTimes()
 t[k]=Math.min(300,Math.max(15,t[k]+d))
 const row=document.querySelector(`[data-st="${k}"]`)
 if(row){row.querySelector('b').textContent=clock(t[k]);row.querySelector('[data-d="-1"]').disabled=t[k]<=15;row.querySelector('[data-d="1"]').disabled=t[k]>=300}
 const sum=document.querySelector('#draftSum');if(sum)sum.textContent=draft.steps.length+' exercises · '+timeText(draftTotal())
}
function setAllTimes(v){if([15,30,45,60].includes(v))draft.seconds=v;draft.times=draft.steps.map(()=>v);review(true)}
function review(keep=false){
 const steps=draft.steps
 main.innerHTML=`<header>${btn('Close','cancelBuild()')}<h2>${draft.id?'Edit':'New'} routine</h2></header>
 <label><input id="title" maxlength="48" placeholder="Routine name" aria-label="Routine name" oninput="draft.name=this.value"></label>
 <select aria-label="Set every exercise to" onchange="setAllTimes(+this.value)"><option value="" selected disabled>Set all exercises to…</option>${[15,30,45,60,90,120].map(n=>`<option value="${n}">${clock(n)} each</option>`).join('')}</select>
 <div class="bar"><small id="draftSum">${steps.length} exercises · ${timeText(draftTotal())}</small><button onclick="picker()">Select exercises</button></div>
 ${steps.map((m,i)=>`<div class="step">${art(m)}<div><div class="sname">${i+1}. ${moves[m][0]}<span class="stime" data-st="${i}"><button aria-label="Shorter" data-d="-1" ${draft.times[i]<=15?'disabled':''} onclick="stepTime(${i},-15)">−</button><b>${clock(draft.times[i])}</b><button aria-label="Longer" data-d="1" ${draft.times[i]>=300?'disabled':''} onclick="stepTime(${i},15)">+</button></span></div><div class="tools">
 <button aria-label="Move up" ${i?'':'disabled'} onclick="changeStep(${i},-1)">↑</button>
 <button aria-label="Move down" ${i===steps.length-1?'disabled':''} onclick="changeStep(${i},1)">↓</button>
 <button onclick="changeStep(${i},'repeat')">Add again</button><button onclick="changeStep(${i},'remove')">Remove</button></div></div></div>`).join('')}
 ${draft.id?'<button class="danger" onclick="removeRoutine()">Delete routine</button>':''}
 <div class="dock"><button class="cta" onclick="storeRoutine()" ${steps.length?'':'disabled'}>Save routine</button></div>`
 document.querySelector('#title').value=draft.name
 if(!keep)scrollTo(0,0)
 if(draft.added!=null){const row=document.querySelectorAll('.step')[draft.added];draft.added=null;if(row){row.classList.add('added');row.scrollIntoView({block:'center',behavior:'smooth'})}}
}
function persist(list){
 try{localStorage['align.custom']=JSON.stringify(list)}
 catch{alert('Storage unavailable. Your changes have not been saved.');return false}
 restoreCustom()
 return true
}
function storeRoutine(){
 const name=draft.name.trim()
 if(!name){document.querySelector('#title').focus();return}
 const id=draft.id||Date.now()
 mark('custom',id,false)
 const times=draftTimes(),ok=n=>[15,30,45,60].includes(n)
 const item={id,name,steps:draft.steps,seconds:ok(draft.seconds)?draft.seconds:30}
 if(times.every(t=>t===times[0])&&ok(times[0]))item.seconds=times[0]
 else item.times=[...times]
 if(!persist([item,...custom.filter(r=>r.id!==id)]))return
 page=6
 detail(id)
}
function removeRoutine(){
 if(!confirm('Delete this routine from this device?'))return
 mark('custom',draft.id,true)
 if(!persist(custom.filter(r=>r.id!==draft.id)))return
 saved=saved.filter(i=>i!==draft.id)
 localStorage['align.saved']=JSON.stringify(saved)
 delete routines[draft.id]
 show(6)
}

function saveQuick(){
 draft={name:routines[9000]?.[0]||'My stretch',steps:[...sequence()],seconds:chosen,q:'',filters:{},onlySaved:false}
 review()
}
