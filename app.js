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
Exercises:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
Home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
Routines:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
Saved:'M5 21V4Q5 2 7 2H17Q19 2 19 4V21L12 16Z',
Activity:'M12 3a4 4 0 1 0 .01 0M4 21a8 7 0 0 1 16 0Z',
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
function rows(list,exercise=false){
 return list.map(i=>{
 const [name,data]=exercise?moves[i]:routines[i]
 const tag=exercise?'div':'button'
 return '<'+tag+(exercise?'':' onclick="detail('+i+')"')+' class="row"><div class="thumb">'+art(exercise?i:data[0])+'</div><span>'+name+'<small>'+(exercise||data.length===1?'30 sec':data.length/2+' minutes')+'</small></span>'+(exercise?btn('Saved','save('+(singleStart+i)+')',saved.includes(singleStart+i)?'round marked':'round'):icon('Next'))+'</'+tag+'>'
 }).join('')
}
function grid(mini=false){
 return '<div class="grid '+(mini?'mini':'')+'">'+(mini?[11,10,8,9,12,13]:ids.slice(8)).map(i=>'<button class="tile" onclick="detail('+i+')">'+art(routines[i][1][0])+routines[i][0]+'</button>').join('')+'</div>'
}
function home(){
 return '<header><div><small>'+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</small><h1 class="brand"><img src="logo.svg" alt="">Align</h1></div><button class="pill" aria-label="Activity streak" onclick="show(3)">'+icon('Streak')+' '+streak()+'</button></header><div class="deck">'+routines.slice(0,4).map(([name,data],i)=>{
 const a=[...new Set(data)].slice(0,8)
 return '<button class="card" onclick="detail('+i+')"><small>'+data.length/2+' minutes</small><h1>'+name+'</h1>'+[a.slice(0,3),a.slice(3,6),a.slice(6)].map(g=>'<div class="cluster">'+g.map(art).join('')+'</div>').join('')+'</button>'
 }).join('')+'</div><div class="dots">'+ids.slice(0,4).map(i=>'<button aria-label="'+routines[i][0]+'" onclick="go('+i+')"><i></i></button>').join('')+'</div><label>'+icon('Search')+'<input type="search" placeholder="Search routines or exercises" oninput="search(this.value)"></label><section></section>'
}
function search(value){
 const q=value.toLowerCase().trim()
 document.querySelector('section').innerHTML=q?rows([...custom.map(r=>r.id),...singles,...ids].filter(i=>routines[i][0].toLowerCase().includes(q)||routines[i][1].some(m=>moves[m][0].toLowerCase().includes(q))))||'<p>No routines found</p>':'<div class="bar"><small>Browse by area</small><button onclick="show(4)">See all ›</button></div>'+grid(true)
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
function libraryLink(){
 return '<button class="cta" onclick="show(5)">All '+moves.length+' exercises</button>'
}
let group=-1,query='',libraryScroll=0
function filterLibrary(){
 const list=group<0?singles:groups[group][1].map(i=>singleStart+i)
 const filtered=list.filter(i=>routines[i][0].toLowerCase().includes(query.toLowerCase().trim()))
 document.querySelector('#count').textContent=filtered.length
 document.querySelector('#results').innerHTML=rows(filtered)||'<p>No matches. Try another name or area.</p>'
}
function show(i=page){
 const returning=i===5&&page===5
 if(i===5&&!returning){group=-1;query='';libraryScroll=0}

 page=i
 const tabs=['Home','Routines','Saved','Activity','Areas','Exercises']
 let html='<header>'+(i===4?btn('Back','show(0)'):'')+'<h1>'+(i===4?'Browse by Area':tabs[i])+'</h1></header>'
 if(!i)html=home()
 if(i===5)html='<header>'+btn('Back','show(1)')+'<h1>Exercises</h1><small id="count">'+moves.length+'</small></header><label>'+icon('Search')+'<input type="search" placeholder="Search exercises" oninput="query=this.value;filterLibrary()"></label><select aria-label="Exercise group" onchange="group=Number(this.value);filterLibrary()"><option value="-1">All exercises</option>'+groups.map(([name],j)=>'<option value="'+j+'">'+name+'</option>').join('')+'</select><section id="results"></section>'
 if(i===1)html+=customSection()+rows(ids.slice(0,8))+libraryLink()+'<button class="cta" onclick="show(4)">Browse by Area</button>'
 if(i===2)html+=rows(saved)||'<p>Tap the bookmark on a routine or stretch to save it here.</p>'
 if(i===3)html+='<h2>'+streak()+' day streak</h2><p>'+historyLog.length+' sessions completed on this device</p>'+historyLog.slice().reverse().map(x=>'<div class="bar">'+(x.name?safeText(x.name):routines[x.id]?.[0]||'Custom routine')+'<small>'+new Date(x.date).toLocaleDateString()+'</small></div>').join('')
 if(i===4)html+=libraryLink()+'<small>'+ids.slice(8).length+' areas</small>'+grid()
 const nav=[0,1,5,2,3].map(j=>{
  const active=j===(i===4?1:i)
  return '<button aria-label="'+tabs[j]+'" class="'+(active?'active':'')+'" onclick="show('+j+')">'+icon(tabs[j])+'<span>'+tabs[j]+'</span></button>'
 }).join('')
 main.innerHTML=html+'<nav>'+nav+'</nav>'
 if(i===1)customCards()
 if(i===5){
  document.querySelector('select').value=group
  document.querySelector('input').value=query
  filterLibrary()
  scrollTo(0,libraryScroll)
  return
 }
 if(!i){search('');go(slide)}
 scrollTo(0,0)
}
function detail(i){
 if(page===5&&document.querySelector('#results'))libraryScroll=scrollY
 current=i
 const [name,data]=routines[i]
 main.innerHTML='<header>'+btn('Back','show()')+'<h1>'+name+'</h1>'+btn('Saved','save()',saved.includes(i)?'round marked':'round')+'</header><small>'+(data.length===1?'30 seconds':data.length+' exercises · '+data.length/2+' minutes')+'</small><button class="cta" onclick="start()">Start</button><p>Move gently within a comfortable range. Stop if you feel pain or dizziness. Pause to change positions.</p>'+(data.length===1?'<div class="row"><div class="thumb">'+art(data[0])+'</div><span>'+moves[data[0]][1]+'</span></div>':rows(data,true))
 if(custom.some(r=>r.id===i))main.querySelector('.cta').insertAdjacentHTML('afterend','<button class="pill" onclick="buildRoutine(current)">Edit routine</button>')
 scrollTo(0,0)
}
function save(id=current){
 const previous=scrollY
 const original=current
 current=id
 saved=saved.includes(current)?saved.filter(i=>i!==current):[...saved,current]
 localStorage['align.saved']=JSON.stringify(saved)
 detail(original)
 scrollTo(0,previous)
}
let index,remaining,end,interval,paused,lock,audio,completed,second
async function awake(){
 try{lock=await navigator.wakeLock.request('screen')}catch{}
}
function chime(){
 if(!audio)return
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
   historyLog.push({date:Date.now(),id:current,name:custom.find(r=>r.id===current)?.name})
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
show(new URLSearchParams(location.search).get('view')==='routines'?1:location.hash==='#exercises'||new URLSearchParams(location.search).get('view')==='exercises'?5:0)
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
