// Stable IDs keep sports sessions addressable in local history.
const sports = [
 ['Running', [['Pre-run',[6,20,152,55,53,23,61,67,6]],['Post-run',[6,14,151,52,47,9,13]],['Long Run Recovery',[48,49,47,26,68,24,12,11]],['Runner Strength',[105,110,111,103,109,107,108,102]],['Shin & Calf Care',[152,151,153,106,14,105,24]]]],
 ['Football',[['Match Warm-up',[6,61,64,53,5,21,67,62]],['Groin & Hip Mobility',[64,5,9,150,13,87,85,147]]]],
 ['Cycling',[['Hip Flexors',[6,54,58,9,25,68]],['Lower Back Recovery',[10,76,11,26,68,12]],['Pre-ride',[6,22,53,5,0,34,21,67]],['Post-ride',[52,54,14,106,9,117,11,12]],['Neck & Shoulders',[16,130,2,29,0,32,7,135]]]],
 ['Gym',[['Upper Body',[0,18,32,19,7,56]],['Lower Body',[6,20,22,21,58,23]],['Full Body Warm-up',[6,18,34,21,22,5,56,67]],['Before Legs',[6,53,55,22,21,112,111,114,113]],['Before Upper Body',[18,0,19,33,34,56,139,32,116,115]],['After Legs',[52,106,14,151,101,13,147,117,9,69,11,12]],['After Upper Body',[7,135,3,31,140,57,116,81,11]]]],
 ['Golf',[['Shoulder Mobility',[0,32,18,7,35,3]],['Torso Mobility',[34,66,4,157,10,77,11]],['Pre-round Warm-up',[6,18,34,66,22,53,4,67]],['After the Round',[7,135,3,31,57,4,145,52,14,11]]]],
 ['Walking',[['Morning Walk',[6,20,59,158,61,67,6]],['After Walking',[14,153,52,151,47,48,49,24]]]],
 ['Padel & Tennis',[['Shoulders & Wrists',[0,18,19,42,41,27,36,15,144,145]],['Calves & Footwork',[6,20,152,55,61,64,62,6,14]]]],
 // v84: Travel (new sports are appended and new sessions added at the end of a sport, so existing ids keep their history)
 ['Travel',[['In Your Seat',[16,128,131,125,130,163,143,118,120,122,45,48,49,51]],['After a Long Trip',[6,22,54,52,14,4,157,7,57,21]],['Hotel Room Reset',[6,154,0,22,9,11,10,12,69,81]]]]
]
function addSports(){
 sports.forEach(([sport,list],s)=>{
  const keys=list.map(([title,steps],j)=>{
   const id=3000+10*s+j
   routines[id]=[title,steps]
   return id
  })
  collections.push([sport,s===0?[2000,...keys]:keys])
 })
}
function modal(title,content){
 const d=document.createElement('dialog')
 d.innerHTML=`<header><h2>${safeText(title)}</h2><button aria-label="Close panel" class="round" onclick="this.closest('dialog').close()">✕</button></header>${content}`
 main.append(d)
 d.onclose=()=>d.remove()
 d.showModal()
 return d
}
// v77: the 18 exercises added in v44 (100–117) had no target areas, so Quick Stretch and the Body map never used them.
const focusAreas=[
 ['Neck',8,[2,16,28,29,0,17,125,128,130,131,132,133,134,163],'Neck and upper trapezius','Gentle neck control','Keep the shoulders down and avoid forcing end range.','Use a smaller nod with back support.'],
 ['Shoulders',9,[0,1,3,17,18,19,31,32,33,34,42,78,88,89,90,116,126,132,135,136,137,139,141,142,146,154,155,156,163,164,165,166,167,168,169],'Deltoids, triceps and shoulder stabilisers','Shoulder and arm mobility','Avoid flaring your ribs or shrugging toward your ears.','Lower the elbows and shorten the reach.'],
 ['Chest',14,[7,30,35,43,56,73,91,115,135,136,137,138,139,140,141,164,167,170],'Pectorals and front shoulders','Control through the upper body','Avoid arching your lower back.','Reduce the arm travel and keep elbows soft.'],
 ['Upper back',1000,[30,32,51,57,76,81,10,114,115,116,118,119,129,134,137,138,157,163,165,166,167,168,170],'Upper back and shoulder blades','Upper spine mobility','Avoid pulling on the neck.','Stay more upright and shorten the movement.'],
 ['Lower back',10,[10,11,12,50,68,76,81,26,4,22,100,102,119,120,122,123,129,157,166],'Spinal stabilisers and hips','Gentle lumbar and hip movement','Avoid pushing through pain or locking your breath.','Use a smaller range with a cushion for support.'],
 ['Core',1007,[4,66,67,71,72,74,75,77,84,86,102,108,118,120,124,139,155],'Abdominals, obliques and spinal stabilisers','Trunk control','Avoid twisting suddenly or holding your breath.','Shorten the lever by bending your limbs.'],
 ['Arms',1008,[3,31,42,56,15,27,139,140,141,142,143,144,145,169],'Biceps, triceps and forearms','Arm mobility and control','Avoid locking the elbows.','Reduce the reach.'],
 ['Hands',1006,[36,37,38,39,40,41,43,143,144,145,146],'Finger and forearm muscles','Finger coordination','Avoid squeezing hard.','Rest your forearm and move slowly.'],
 ['Wrists',15,[15,27,36,37,38,39,40,41,43,143,144,145,146],'Wrist flexors and extensors','Wrist mobility','Avoid forcing the wrist with your other hand.','Support your forearm on a table.'],
 ['Hips',11,[9,13,22,53,54,60,64,65,68,76,80,85,87,100,101,107,112,113,114,117,121,122,127,129,147,148,150,158,159,160],'Hip flexors and gluteal muscles','Hip mobility and balance','Keep the pelvis steady.','Shorten your range and use stable support.'],
 ['Inner thighs',1002,[5,13,63,85,86,87,104,112,147,148,149,150],'Hip adductors','Inner thigh mobility','Avoid pressing the knees outward.','Narrow your stance or soften your knees.'],
 ['Glutes',1003,[21,22,25,46,54,58,60,63,74,79,80,83,100,101,103,104,107,109,110,111,113,122,127,129,156,160,161],'Gluteals and hip stabilisers','Hip stability','Avoid arching the back to gain height.','Reduce the lift or bend.'],
 ['Quads',1001,[21,44,46,52,58,63,70,82,103,104,111,112,117,121,156,162],'Quadriceps','Control at the front of the thigh','Keep the knees aligned without forcing a bend.','Use a shallower bend or a smaller lift.'],
 ['Knees',1004,[21,26,44,45,46,52,58,70,82,99,103,111,149,162],'Quadriceps and hamstrings','Knee mobility','Avoid snapping the knee straight.','Move through a smaller arc.'],
 ['Hamstrings',12,[8,22,23,47,53,69,70,82,85,109,110,114,123,126,153,154,155],'Hamstrings','Back-of-thigh mobility','Avoid rounding your back to reach further.','Bend your knee slightly more.'],
 ['Calves',13,[14,20,24,48,49,55,59,98,105,106,126,151,152,153],'Calf and shin muscles','Ankle mobility and calf control','Avoid bouncing at the end of a stretch.','Reduce the heel or toe lift.'],
 ['Feet & ankles',1005,[24,48,49,55,59,92,93,94,95,96,97,98,105,106,151,152,153,158,159,160],'Foot and lower-leg muscles','Foot coordination and ankle movement','Keep movements small without gripping hard.','Sit down and move one foot at a time.'],
 ['Whole body',2,[6,45,61,62,67,154,155,156,157,158],'Hips, legs and trunk','General warm-up','Avoid rushing or landing heavily.','Slow down and take smaller steps.']
]
function info(m){
 if(document.querySelector('.player')&&!paused)toggleTimer()
 const [, , ,muscles,benefit,mistake,easier]=focusAreas.find(a=>a[2].includes(m))||focusAreas.at(-1)
 const level=[5,9,21,25,46,52,53,56,58,60,62,63,65,67,72,74,75,77,80].includes(m)?'Moderate':'Gentle'
 // v78 (owner): "Do this one" opens the exercise on its own, where you set the time and start. Not shown during a
 // session, or when you're already on that exercise's own page.
 const solo=!document.querySelector('.player')&&!(current===singleStart+m&&main.querySelector('#timing'))
 const d=modal(moves[m][0],`<div class="guide">${previewArt(m)}<small>${level} · 30 sec ${switches.includes(m)?'· 15 per side':''}</small>
 <p>${moves[m][1]}</p>${solo?`<button class="cta solo" onclick="track('tap','solo');this.closest('dialog').close();detail(${singleStart+m})">Do this one</button>`:''}${guidance[m]?`<h3>Why this helps</h3><p>${guidance[m][0]}</p>`:''}<h3>Target muscles</h3>${hasVideo(m)?`<img class="musc" src="muscles/${m}.webp" alt="Line drawing with the target muscles shaded" loading="lazy" width="600" height="600">`:''}<p>${muscleText[m]||muscles}</p>
 <h3>Form check</h3><p>${mistake}</p>${guidance[m]?`<h3>Make it easier</h3><p>${guidance[m][1]}</p><h3>Make it harder</h3><p>${guidance[m][2]}</p>`:`<h3>Easier option</h3><p>${easier}</p>`}
 <h3>Safety</h3><p>Move gently and breathe normally. Stop for pain, numbness or dizziness. Use sturdy support for balance.</p></div>`)
 playPreviews(d)
}
function bodyMap(back=false){
 const spots=back?[[0,50,18],[3,50,28],[4,50,42],[11,50,53],[14,37,64],[15,35,83],[16,65,94]]:
 [[0,50,17],[1,26,24],[2,53,28],[6,20,39],[5,50,40],[8,81,47],[7,14,54],[9,65,50],[10,50,58],[12,32,62],[13,64,72],[16,35,92]]
 const d=modal('Body map',`<div class="segments"><button aria-pressed="${!back}" onclick="this.closest('dialog').close();bodyMap()">Front</button><button aria-pressed="${back}" onclick="this.closest('dialog').close();bodyMap(true)">Back</button></div>
 <div class="anatomy"><svg viewBox="0 0 200 360" aria-hidden="true"><g fill="var(--sea)" stroke="none"><ellipse cx="100" cy="33" rx="20" ry="25"/><path d="M89 48V64L55 78Q43 84 42 114L26 183Q20 211 34 204L59 131L66 111Q81 130 67 178L58 247L60 325L48 342Q46 351 77 345L84 269L100 209L116 269L123 345Q154 351 152 342L140 325L142 247L133 178Q119 130 134 111L141 131L166 204Q180 211 174 183L158 114Q157 84 145 78L111 64V48Z"/></g><path stroke="var(--line)" d="${back?'M100 66V169M71 93L92 117M129 93L108 117M72 187Q89 199 100 183Q111 199 128 187':'M68 91Q100 115 132 91M100 102V161M74 138H126M77 155H123'}"/></svg>
 ${spots.map(([i,x,y])=>`<button style="left:${x}%;top:${y}%" aria-label="${focusAreas[i][0]}" onclick="pickArea(${i})">+</button>`).join('')}</div>
 <p>Tap a point or select an area.</p><div class="chips">${spots.map(([i])=>`<button onclick="pickArea(${i})">${focusAreas[i][0]}</button>`).join('')}</div>`)
 d.classList.add('map')
}
function pickArea(i){
 const [label,id,list]=focusAreas[i]
 document.querySelector('dialog[open]').close()
 modal(label,rows([id])+sectionTitle('Exercises')+exerciseTiles(list.map(m=>m+singleStart)))
}
const supportMoves=[9,14,20,23,36,37,38,39,40,41,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,64,65,84,92,93,94,95,96,97,98,99,118,119,120,121,122,123,124,125,135,136,138,140,142,147,149,150,152,153,161,162,163,164,165,166,167,168,169,170]
let quick
// v76 (owner): Quick Stretch filters as you choose. Position is a row of buttons; only areas with matching moves for
// that position and equipment show (each with its count); an area that drops out is unselected; a live line says what
// you'll get, and the button can't build an empty routine. "Active minutes" is now "How long have you got?".
// v77: with Seated, sitting on a chair doesn't count as equipment, so No equipment keeps the chair moves.
const quickMatch=m=>{const P=choices.Position
 return (!quick.free||!supportMoves.includes(m)||quick.position==='Seated'&&P.Seated.includes(m))&&(quick.position==='Any'||(quick.position==='No floor'?!P.Floor.includes(m):P[quick.position].includes(m)))&&!(quick.position==='Seated'&&P.Floor.includes(m))}
const quickAreas=()=>focusAreas.slice(0,-1).map(([name,,list],i)=>[i,name,[...new Set(list)].filter(m=>moves[m]&&quickMatch(m)).length]).filter(a=>a[2]>0)
// v1.24 (owner): Quick Stretch became Explore's first tab, Build, laid out like Explore's picks.
const QPOS=[['Any','Any'],['Standing','Standing'],['Seated','Sitting'],['Floor','Floor'],['No floor','No floor']]
const QPICON={'No floor':'<circle cx="12" cy="4" r="2"/><path d="M12 6v7M8 9h8M12 13l-3 7M12 13l3 7M3 21L21 3"/>'}
function quickBody(){
 const areas=quickAreas(),open=new Set(areas.map(a=>a[0]))
 const dropped=quick.areas.filter(i=>!open.has(i)).map(i=>focusAreas[i][0]);quick.areas=quick.areas.filter(i=>open.has(i))
 const n=quick.minutes*2,pool=new Set((quick.areas.length?quick.areas.flatMap(i=>focusAreas[i][2]):moves.map((_,i)=>i)).filter(m=>moves[m]&&quickMatch(m)))
 const tooMany=quick.areas.length>n,none=!pool.size
 const what=quick.areas.length?quick.areas.map(i=>focusAreas[i][0]).join(', '):'a mix of areas'
 const note=none?'No moves match. Try another place or allow equipment.':tooMany?`Too many areas for ${quick.minutes} minutes: pick up to ${n}, or more time.`:`${n} moves of 30 sec · ${what}`+(pool.size<n?` · ${pool.size} different move${pool.size>1?'s':''}, so some repeat`:'')
 const gone=dropped.length?`<p class="qnote bad">${dropped.join(', ')} taken off: no ${quick.position==='Any'?'':quick.position.toLowerCase()+' '}moves${quick.free?' without equipment':''}.</p>`:''
 const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${QPICON[k]||WF_PICON[k==='Seated'?'Sitting':k]}</svg>`
 return `<p class="bdlead">A fresh routine from 30-second moves, built for you.</p>
 <div class="wfstep"><h4><i>1</i>How long?</h4><div class="wflen">${[2,5,10,15,20].map(m=>`<button aria-pressed="${quick.minutes===m}" onclick="quickSet('minutes',${m})">${m} min</button>`).join('')}</div></div>
 <div class="wfstep"><h4><i>2</i>Where?</h4><div class="wfplace bdpos">${QPOS.map(([k,l])=>`<button aria-pressed="${quick.position===k}" onclick="quickSet('position','${k}')">${ic(k)}${l}</button>`).join('')}</div>
 <label class="bdfree"><span>${quick.position==='Seated'?'No equipment (a chair is fine)':'No equipment or support'}</span><input type="checkbox" ${quick.free?'checked':''} onchange="quickSet('free',this.checked)"></label></div>
 <div class="wfstep"><h4><i>3</i>Which areas?<small>optional</small></h4><div class="bdareas">${areas.map(([i,name,c])=>`<button aria-pressed="${quick.areas.includes(i)}" onclick="quickArea(${i})">${name}<i>${c}</i></button>`).join('')}</div>${gone}</div>
 <p class="qnote${none||tooMany?' bad':''}" id="issue" role="status">${note}</p><button class="cta bdgo" onclick="generateQuick()" ${none||tooMany?'disabled':''}>Build ${quick.minutes}-minute routine</button>`
}
function quickDraw(){const b=document.getElementById('qbody');if(b)b.innerHTML=quickBody()}
function quickSet(k,v){quick[k]=v;quickDraw()}
function quickArea(i){quick.areas=quick.areas.includes(i)?quick.areas.filter(n=>n!==i):[...quick.areas,i];quickDraw()}
function quickInit(){
 quick??={minutes:5,position:'Any',free:false,areas:tightAreas()}
 if(quick.position&&!QPOS.some(x=>x[0]===quick.position))quick.position='Any'
}
function buildPage(){quickInit();return `<section id="qbody" class="build">${quickBody()}</section>`}
// Shuffle on a built routine calls quickForm() then generateQuick(): it only needs the settings ready.
function quickForm(){quickInit()}
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function generateQuick(){
 const positions=choices.Position
 const pools=(quick.areas.length?quick.areas.map(i=>focusAreas[i][2]):[moves.map((_,i)=>i)]).map(pool=>shuffle([...new Set(pool)].filter(m=>moves[m]&&quickMatch(m))))
 const issue=document.querySelector('#issue')
 const fail=message=>{if(!issue)return;issue.textContent=message;issue.scrollIntoView({block:'nearest'})}
 if(pools.some(pool=>!pool.length))return fail('No matching exercises for '+pools.map((pool,i)=>pool.length?'':focusAreas[quick.areas[i]][0]).filter(Boolean).join(', ')+'. Try another position or allow support.')
 const steps=[]
 const n=quick.minutes*2
 if(pools.length>n)return fail('Choose fewer areas or a longer duration.')
 for(let i=0;i<n;i++){
  const pool=pools[i%pools.length]
  if(pool.length>1&&pool[0]===steps.at(-1))pool.push(pool.shift())
  steps.push(pool.shift())
  pool.push(steps.at(-1))
 }
 // Standing, then seated, then floor: fewest position changes (R3).
 steps.splice(0,steps.length,...byPosition(steps))
 document.querySelector('dialog[open]')?.close()
 quick.steps=steps
 track('tap','quick-build',quick.minutes)
 routines[9000]=['Your '+quick.minutes+'-minute stretch',steps]
 detail(9000)
}

// R6: "How did it feel?" after each completed session. Stored on the session in history (feel: easy/right/hard,
// tight: focusAreas indices) and used for: Home's "Still tight" link, Quick Stretch's default areas, and a timing
// hint on a routine that last felt too easy or too much.
let feel={}
function feelForm(){
 feel={}
 return `<div class="feel"><h3>How did that feel?</h3><div class="segments">${[['easy','Too easy'],['right','Just right'],['hard','Too much']].map(([k,l])=>`<button aria-pressed="false" onclick="feel.how='${k}';this.parentNode.querySelectorAll('button').forEach(b=>b.ariaPressed=b===this)">${l}</button>`).join('')}</div>
 <h3>Anything still tight?</h3><div class="chips tight">${focusAreas.slice(0,-1).map(([name],i)=>`<button aria-pressed="false" onclick="feel.tight=feel.tight||[];feel.tight=feel.tight.includes(${i})?feel.tight.filter(n=>n!==${i}):[...feel.tight,${i}];this.ariaPressed=feel.tight.includes(${i})">${name}</button>`).join('')}</div></div>`
}
function saveFeel(){
 const last=historyLog.at(-1)
 if(!last||(!feel.how&&!feel.tight?.length))return
 if(feel.how)last.feel=feel.how
 if(feel.tight?.length)last.tight=feel.tight
 localStorage['align.sessions']=JSON.stringify(historyLog)
}
// Areas ticked as tight in the last 3 sessions with feedback (within 7 days), most often first.
// Finishing sessions without ticking them lets them drop off.
function tightAreas(){
 const week=Date.now()-7*864e5,count={}
 for(const x of historyLog.filter(x=>x.date>week&&(x.feel||x.tight)).slice(-3))for(const a of x.tight||[])count[a]=(count[a]||0)+1
 return Object.entries(count).sort((a,b)=>b[1]-a[1]).map(([a])=>+a).filter(a=>focusAreas[a]).slice(0,3)
}
function feelHint(id){
 const last=historyLog.filter(x=>x.id===id&&x.feel).at(-1)
 if(!last||last.feel==='right')return ''
 const options=[15,30,45,60],k=options.indexOf(chosen)
 const next=last.feel==='easy'?options[k+1]:options[k-1]
 if(!next)return ''
 return `<p class="hint">Last time this felt ${last.feel==='easy'?'too easy':'like too much'} · <button class="link" onclick="setTiming(${next});this.parentNode.remove()">try ${next}s</button></p>`
}
