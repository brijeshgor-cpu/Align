const main=document.querySelector('main')
const moves=[
['Standing Shoulder Rolls','Relax your arms. Slowly circle both shoulders up, back and down.'],
['Overhead Reach','Reach up as you inhale. Lower your arms as you exhale. Keep your ribs relaxed.'],
['Neck Tilt','Ease one ear toward your shoulder without pulling. Keep both shoulders low.'],
['Cross-body Stretch','Guide one arm across your chest, supporting it above the elbow.'],
['Standing Side Bend','Reach one arm overhead and lean gently to the opposite side. Keep your feet planted.'],
['Side Lunges','Take a wide stance. Shift slowly from side to side, bending one knee over the toes.'],
['March in Place','Lift alternating knees at a comfortable pace. Swing your arms naturally.'],
['Chest Opener','Open your arms wide, then bring them forward. Repeat without arching your back.'],
['Seated Forward Fold','Sit tall with soft knees. Hinge forward from your hips until you feel a gentle stretch.'],
['Low Lunge','Pad your back knee. Keep your torso tall and shift your hips forward slightly.'],
['Cat Stretch','On hands and knees, round your back as you exhale. Return to neutral as you inhale.'],
['Child’s Pose','Kneel and ease your hips toward your heels. Rest your forehead on a cushion if needed.'],
['Knees to Chest','Lie on your back. Gently draw both knees in, holding behind your thighs.'],
['Butterfly Stretch','Sit tall with soles together. Let your knees relax outward without pressing down.'],
['Wall Calf Stretch','Lean against a wall. Keep the back leg straight with its heel on the floor.'],
['Wrist Stretch','Extend one arm palm down. Gently guide the fingers down with your other hand.']]
moves.push(
 ['Chin Tucks','Keep your eyes level. Glide your chin straight back a little, then release.'],
 ['Shoulder Shrugs','Lift both shoulders toward your ears, then slowly relax them down.'],
 ['Arm Circles','Reach out to the sides. Trace small, comfortable circles with your hands.'],
 ['Goalpost Reach','Bend your elbows with palms forward. Slide your arms up and down without arching your back.'],
 ['Heel Raises','Hold a stable support. Lift both heels slowly, then lower with control.'],
 ['Mini Squats','Sit your hips back a little. Keep heels down and knees tracking over toes, then stand tall.'],
 ['Hip Hinges','Soften your knees and push your hips back. Keep a long spine as you tip forward and return.'],
 ['Standing Hamstring Curls','Hold a stable support. Bend one knee, lifting the heel behind you, then lower slowly.'],
 ['Seated Ankle Pumps','Sit tall with legs extended and heels resting down. Point both feet gently, then draw toes toward you.'],
 ['Glute Bridges','Lie on your back, knees bent and feet planted. Squeeze your glutes and lift your hips without arching, then lower.'],
 ['Heel Slides','Lie on your back with knees bent. Slowly slide one heel away along the floor, then draw it back.'],
 ['Wrist Waves','Extend both forearms with palms down. Slowly bend your wrists up and down in a comfortable range.']
)
moves.push(...additions)
const routines=[
['Posture Reset',[0,2,3,1,4,7,15,16]],
['Wake Up',[6,0,1,4,7,5,20,3,17,18]],
['Full Body',[6,0,7,1,4,5,21,22,14,3,15,2,9,10,11,10,9,13,8,12,25,26,24,1]],
['Sleep',[0,2,3,4,1,13,8,13,10,11,10,11,8,13,24,8,11,26,12,12]],
['Pre-Workout',[6,0,7,1,4,18,5,21,23,22,20,6]],
['Post-Workout',[0,3,2,4,14,9,10,11,13,8]],
['Desk Break',[16,2,17,15,27,19]],
['Deep Stretch',[6,6,0,7,4,5,14,3,2,15,9,10,11,10,9,13,8,13,8,12,12,10,11,11,13,8,13,8,12,12]],
['Neck',[2,0,16,2]],['Shoulders',[3,0,1,7,18,17]],['Lower Back',[10,11,26,25,12,12]],['Hips',[9,13,25,26,12,12]],['Hamstrings',[22,23,8,24]],['Calves',[14,6,20,24]],['Chest',[7,0,19,1]],['Wrists',[15,27,15,27]]]
const icons={
Explore:'M12 2a10 10 0 1 0 .01 0M16 8l-2.5 5.5L8 16l2.5-5.5Z',
Custom:'M12 2a10 10 0 1 0 .01 0M7 12h10M12 7v10',
Saved:'M12 21L3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z',
Activity:'M4 20v-6M12 20V4M20 20V9',
Home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
Search:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',Back:'M15 5l-7 7 7 7',Next:'M9 5l7 7-7 7',Close:'M5 5l14 14M19 5L5 19',Pause:'M8 5v14M16 5v14',Play:'M6 4l13 8-13 8Z',Streak:'M11 2Q12 10 16 11L18 7C29 27 -4 27 5 10Q7 6 11 2Z'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
function art(i){
 const original=i<16
 const tile=original?i:(i-16)%12
 const sheet=original?'poses.webp':'poses-'+Math.floor((i-16)/12)+'.webp'
 const rows=original?4:3
 const x=tile%4*100/3,y=Math.floor(tile/4)*100/(rows-1)
 return '<i class="art" style="background-image:url('+sheet+');background-size:400% '+rows*100+'%;background-position:'+x+'% '+y+'%"></i>'
}
const btn=(k,action,cls='round')=>'<button class="'+cls+'" aria-label="'+k+'" onclick="'+action+'">'+icon(k)+'</button>'
const ids=routines.map((_,i)=>i)
const singleStart=routines.length
moves.forEach(([name],i)=>routines.push([name,[i]]))
const singles=moves.map((_,i)=>singleStart+i)
// Keep area sessions out of the numeric range reserved for individual exercises.
extraSessions.forEach((session,i)=>{
 ids.push(1000+i)
 routines[1000+i]=session
})
routines[2000]=['Running',running]
routines[2001]=['Strength Warm Up',[6,0,18,19,22,21,58,56,20,5,67,6]]
routines[2002]=['Recovery',[0,3,14,52,9,10,11,68,24,12]]
routines[2003]=['Unwind',[28,2,30,4,84,87,11,12]]
const read=k=>JSON.parse(localStorage.getItem('align.'+k)||'[]')
let saved=read('saved'),historyLog=read('sessions'),page=0,current=0,slide=0
const day=d=>d.toDateString()
function streak(){
 let d=new Date(),n=0
 const days=new Set(historyLog.map(x=>day(new Date(x.date))))
 if(!days.has(day(d))) d.setDate(d.getDate()-1)
 while(days.has(day(d))){n++;d.setDate(d.getDate()-1)}
 return n
}
const covers={0:0,1:1,2:5,3:12,4:18,5:14,6:16,7:8,1009:44,2000:6,2001:21,2002:11,2003:84}
function rows(list,exercise=false){
 return list.map(i=>{
 const [name,data]=exercise?moves[i]:routines[i]
 const tag=exercise?'div':'button'
 return '<'+tag+(exercise?'':' onclick="detail('+i+')"')+' class="row"><div class="thumb">'+art(exercise?i:(covers[i]??data[0]))+'</div><span>'+name+'<small>'+(exercise||data.length===1?'30 sec':duration(data.length))+'</small></span>'+(exercise?btn('Saved','save('+(singleStart+i)+')',saved.includes(singleStart+i)?'round marked':'round'):icon('Next'))+'</'+tag+'>'
 }).join('')
}
function homeAreas(){
 return '<div class="grid mini">'+[11,10,8,9,12,13].map(i=>'<button class="tile" onclick="detail('+i+')">'+art(routines[i][1][0])+routines[i][0]+'</button>').join('')+'</div>'
}
function home(){
 return '<header><div><small>'+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</small><h1 class="brand"><img src="logo.svg" alt="">Align</h1></div><button class="pill" aria-label="Activity streak" onclick="show(3)">'+icon('Streak')+' '+streak()+'</button></header><div class="deck">'+routines.slice(0,4).map(([name,data],i)=>{
 const a=[...new Set(data)].slice(0,8)
 return '<button class="card" onclick="detail('+i+')"><small>'+data.length/2+' minutes</small><h1>'+name+'</h1>'+[a.slice(0,3),a.slice(3,6),a.slice(6)].map(g=>'<div class="cluster">'+g.map(art).join('')+'</div>').join('')+'</button>'
 }).join('')+'</div><div class="dots">'+ids.slice(0,4).map(i=>'<button aria-label="'+routines[i][0]+'" onclick="go('+i+')"><i></i></button>').join('')+'</div>'
}
function go(i){
 const deck=document.querySelector('.deck')
 const step=deck.firstChild.offsetWidth+14
 deck.onscroll=()=>{
 slide=Math.round(deck.scrollLeft/step)
 document.querySelectorAll('.dots button').forEach((b,j)=>b.classList.toggle('active',j===slide))
 }
 deck.scrollLeft=i*step
 deck.onscroll()
}
const collections=[
 ['Daily Essentials',[1,2,0,6,1009]],
 ['Sport & Fitness',[4,5,2000,2001]],
 ['Relax & Recover',[3,7,2002,2003]]
]
const regions=[
 ['Upper Body',[8,9,14,1008,1000]],
 ['Core & Back',[1007,10]],
 ['Lower Body',[11,1003,1001,12,1002,1004,13]],
 ['Hands & Feet',[1006,15,1005]]
]
const routes={0:'Home',1:'Explore',2:'Saved',3:'Activity',4:'Body Areas',5:'Exercises',6:'Custom'}
const exploreTabs=[1,4,5]
const category=id=>custom.some(r=>r.id===id)?2:singles.includes(id)?1:0
const names=['Routines','Exercises','Custom']
const filters={filters:{}}
let savedTab=0,query='',returnY=0
const opened=new Set(['Upper Body'])
const sectionTitle=(title,link='')=>`<div class="bar"><h3>${title}</h3>${link}</div>`
function homeSections(){
 const recent=[...new Set(historyLog.slice().reverse().map(s=>s.id))].filter(id=>routines[id]&&!singles.includes(id)).slice(0,2)
 const favourites=saved.filter(id=>!singles.includes(id)).slice(0,2)
 return (recent.length?sectionTitle('Recently completed')+rows(recent):'')+
  (favourites.length?sectionTitle('Favourite routines','<button onclick="show(2);savedView(category('+favourites[0]+'))">See all ›</button>')+rows(favourites):'')+
  sectionTitle('Browse by area','<button onclick="show(4)">See all ›</button>')+homeAreas()
}
function segments(labels,active,action){
 return '<div class="segments">'+labels.map((name,i)=>`<button aria-pressed="${active===i}" onclick="${action}(${i})">${name}</button>`).join('')+'</div>'
}
function explore(index){show(exploreTabs[index])}
function savedView(index){savedTab=index;show(2)}
function toggleHeart(id,button){
 saved=saved.includes(id)?saved.filter(i=>i!==id):[...saved,id]
 localStorage['align.saved']=JSON.stringify(saved)
 if(button)button.setAttribute('aria-pressed',saved.includes(id))
}
function exerciseTiles(list){
 return '<div class="gallery">'+list.map(id=>`<article>
 <button class="pose" onclick="detail(${id})">${art(id-singleStart)}${routines[id][0]}</button>
 <button class="heart" aria-label="Favourite ${routines[id][0]}" aria-pressed="${saved.includes(id)}" onclick="toggleHeart(${id},this);if(page===2)show(2)">${icon('Saved')}</button></article>`).join('')+'</div>'
}
function results(){
 const q=query.trim().toLowerCase()
 const match=id=>routines[id][0].toLowerCase().includes(q)
 let html=''
 if(page===5){
  const list=singles.filter(id=>match(id)&&matchesFilters(id-singleStart,filters.filters))
  const n=Object.values(filters.filters).flat().length
  html=sectionTitle(list.length+' exercises',`<button class="pill" onclick="filterPanel(filters,results)">Filters${n?' · '+n:''}</button>`)+
   (list.length?exerciseTiles(list):'<p>No matches. Try another search or reset your filters.</p>')
 }else{
  for(const [title,items] of page===4?regions:collections){
   const list=items.filter(id=>match(id)||title.toLowerCase().includes(q))
   if(!list.length)continue
   if(page===1)html+=sectionTitle(title)+rows(list)
   else html+=`<details ${q||opened.has(title)?'open':''}><summary>${title}<small>${list.length}</small></summary>
   <div class="grid mini">${list.map(id=>`<button class="tile" onclick="detail(${id})">${art(routines[id][1][0])}${routines[id][0]}</button>`).join('')}</div></details>`
  }
 }
 const area=document.querySelector('#results')
 area.innerHTML=html||'<p>No matches. Try another search.</p>'
 area.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{
  if(!q&&d.isConnected){
   const title=d.querySelector('summary').firstChild.textContent
   if(d.open)opened.add(title)
   else opened.delete(title)
  }
 })
}
function savedSection(){
 const list=saved.filter(id=>category(id)===savedTab)
 const tabs=segments(names,savedTab,'savedView')
 if(!list.length)return tabs+`<div class="empty">${icon('Saved')}<h3>No saved ${['routines','exercises','custom routines'][savedTab]} yet</h3><p>Tap the heart on a ${['routine','movement','personal routine'][savedTab]} to keep it here.</p><button class="pill" onclick="show(${[1,5,6][savedTab]})">${['Explore routines','Browse exercises','Go to Custom'][savedTab]}</button></div>`
 return tabs+(savedTab===1?exerciseTiles(list):rows(list))
}
function activity(){
 const days=new Set(historyLog.map(x=>day(new Date(x.date))))
 const week=Array.from({length:7},(_,i)=>{
  const date=new Date()
  date.setDate(date.getDate()-6+i)
  const done=days.has(day(date))
  return `<div aria-label="${day(date)} ${done?'completed':''}">${date.toLocaleDateString('en-GB',{weekday:'short'})}<b class="${done?'done':''}">${date.getDate()}</b></div>`
 }).join('')
 const lengths=historyLog.map(x=>x.steps??(x.name?null:routines[x.id]?.[1].length))
 const mins=lengths.reduce((a,b)=>a+(b||0),0)/2
 return `<div class="stats"><div><b>${streak()}</b>Day streak</div><div><b>${mins}</b>Minutes</div><div><b>${historyLog.length}</b>Sessions</div></div>
 ${lengths.includes(null)?'<p>Minutes exclude older custom sessions without recorded durations.</p>':''}
 ${sectionTitle('Last 7 days')}<div class="week">${week}</div>
 <details><summary>Settings</summary>${[['sound','Timer sounds'],['animation','Animated demonstrations']].map(([key,name])=>`<label class="setting">${name}<input type="checkbox" ${enabled(key)?'checked':''} onchange="localStorage.setItem('align.${key}',this.checked)"></label>`).join('')}<p>Reduced Motion on your device also limits animations.</p></details>
 ${sectionTitle('History')}${historyLog.slice().reverse().map(x=>'<div class="bar">'+(x.name?safeText(x.name):routines[x.id]?.[0]||'Custom routine')+'<small>'+new Date(x.date).toLocaleDateString()+'</small></div>').join('')||'<p>Completed sessions will appear here.</p>'}`
}
function enabled(key){return localStorage.getItem('align.'+key)!=='false'}
function show(i=page){
 const back=arguments.length===0
 if(!back){
  returnY=0;query=''
  if(i===2&&page!==2&&saved.length)savedTab=category(saved[0])
}
 page=i
 const active=exploreTabs.includes(i)?1:i
 let html=i===0?home()+homeSections():'<header><h1>'+routes[active]+'</h1></header>'
 if(active===1){
  const labels=['Routines','Body Areas','Exercises']
  html+=segments(labels,exploreTabs.indexOf(i),'explore')+
   `<label>${icon('Search')}<input type="search" placeholder="Search ${labels[exploreTabs.indexOf(i)].toLowerCase()}" oninput="query=this.value;results()"></label><section id="results"></section>`
 }
 if(i===2)html+=savedSection()
 if(i===3)html+=activity()
 if(i===6)html+=customSection()
 const nav=[0,1,6,2,3].map(j=>`<button aria-label="${routes[j]}" class="${active===j?'active':''}" onclick="show(${j})">${icon(routes[j])}<span>${routes[j]}</span></button>`).join('')
 main.innerHTML=html+'<nav>'+nav+'</nav>'
 if(active===1){document.querySelector('input').value=query;results()}
 if(i===6)customCards()
 if(i===0)go(slide)
 scrollTo(0,returnY)
}
function detail(i){
 if(main.querySelector('nav'))returnY=scrollY
 current=i
 const [name,data]=routines[i]
 main.innerHTML='<header>'+btn('Back','show()')+'<h1>'+name+'</h1>'+btn('Saved','save()',saved.includes(i)?'round marked':'round')+'</header><small>'+(data.length===1?'30 seconds':data.length+' exercises · '+duration(data.length))+'</small><button class="cta" onclick="start()">Start</button><p>Move gently within a comfortable range. Stop if you feel pain or dizziness. Pause to change positions.</p>'+(data.length===1?'<div class="row"><div class="thumb">'+art(data[0])+'</div><span>'+moves[data[0]][1]+'</span></div>':rows(data,true))
 if(custom.some(r=>r.id===i))main.querySelector('.cta').insertAdjacentHTML('afterend','<div class="tools"><button onclick="buildRoutine(current)">Edit routine</button><button onclick="buildRoutine(current,true)">Duplicate</button></div>')
 scrollTo(0,0)
}
function save(id=current){
 const previous=scrollY
 const original=current
 current=id
 toggleHeart(current)
 detail(original)
 scrollTo(0,previous)
}
let index,remaining,end,interval,paused,lock,audio,completed,second
async function awake(){
 try{lock=await navigator.wakeLock.request('screen')}catch{}
}
function chime(){
 if(!audio||!enabled('sound'))return
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.connect(gain).connect(audio.destination)
 gain.gain.value=.15
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.45)
 osc.start();osc.stop(audio.currentTime+.5)
}
function start(){
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 completed=new Set()
 awake()
 step(0)
}
const sequence=()=>routines[current][1]
function step(i){
 clearInterval(interval)
 if(i===sequence().length){
  lock?.release()
  const full=completed.size===i
  if(full){
   historyLog.push({date:Date.now(),steps:i,id:current,name:custom.find(r=>r.id===current)?.name})
   localStorage['align.sessions']=JSON.stringify(historyLog)
  }
  main.innerHTML='<h1>'+(full?'Routine complete':'Session ended')+'</h1><p>'+completed.size+' of '+i+' exercises completed</p><button class="cta" onclick="show(0)">Done</button>'
  return
 }
 index=i
 second=false
 const m=sequence()[index]
 main.innerHTML='<div class="player"><header>'+btn('Close','exitSession()')+'<b>'+(i+1)+' of '+sequence().length+'</b><button class="round" aria-label="Show exercise card" onclick="toggleArt(this)">▧</button></header><div class="ring">'+art(m)+'</div><div><h2>'+moves[m][0]+'</h2><p>'+moves[m][1]+'</p><b id="side" aria-live="polite"></b></div><div id="time"></div><div class="controls">'+btn('Back','step(Math.max(0,index-1))')+'<button class="round" id="toggle" onclick="toggleTimer()"></button>'+btn('Next','step(index+1)')+'</div></div>'
 scrollTo(0,0)
 remaining=30000
 paused=true
 toggleTimer()
}
// Switch artwork without touching the session clock or pause state.
function toggleArt(button){
 const ring=document.querySelector('.ring')
 const still=!ring.firstChild.dataset.still
 ring.innerHTML=art(sequence()[index])
 if(still)ring.firstChild.dataset.still='true'
 else demonstrate(sequence()[index],(30000-remaining)/1000)
 button.textContent=still?'▶':'▧'
 button.ariaLabel=still?'Show animation':'Show exercise card'
}
function tick(){
 remaining=Math.max(0,end-Date.now())
 if(!remaining){completed.add(index);chime();step(index+1);return}
 demonstrate(sequence()[index],(30000-remaining)/1000)
 if(switches.includes(sequence()[index])){
 if(!second&&remaining<=15000){second=true;chime()}
 document.querySelector('#side').textContent=second?'Switch to the other side':'First side · switch halfway'
 }
 document.querySelector('#time').textContent='0:'+String(Math.ceil(remaining/1000)).padStart(2,'0')
 document.querySelector('.ring').style.setProperty('--progress',(1-remaining/30000)*360+'deg')
}
function toggleTimer(){
 paused=!paused
 const b=document.querySelector('#toggle')
 b.ariaLabel=paused?'Play':'Pause'
 b.innerHTML=icon(b.ariaLabel)
 if(paused){clearInterval(interval);remaining=Math.max(1,end-Date.now())}
 else{end=Date.now()+remaining;interval=setInterval(tick,50);tick()}
}
function exitSession(){clearInterval(interval);lock?.release();detail(current)}
document.addEventListener('visibilitychange',()=>{
 if(!document.querySelector('.player'))return
 if(document.hidden){if(!paused)toggleTimer()}
 else awake()
})
restoreCustom()
saved=saved.filter(id=>routines[id])
const views={home:0,routines:1,explore:1,saved:2,activity:3,areas:4,exercises:5,custom:6}
show(location.hash==='#exercises'?5:views[new URLSearchParams(location.search).get('view')]??0)
if('serviceWorker' in navigator && location.protocol!=='file:'){
 const workers=navigator.serviceWorker
 let controlled=!!workers.controller
 workers.addEventListener('controllerchange',()=>{
  if(controlled){
   const update=document.createElement('button')
   update.className='cta'
   update.textContent='Update available · Reload Align'
   update.onclick=()=>location.reload()
   document.body.prepend(update)
  }
  controlled=true
 })
 workers.register('./sw.js',{updateViaCache:'none'}).then(registration=>{
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden && navigator.onLine) registration.update().catch(()=>{})
  })
 }).catch(()=>{})
}
