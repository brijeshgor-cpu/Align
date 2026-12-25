// build 174 (owner): Align Plus. Free keeps every 2-minute break, everything on Home today, the 2-minute area routines,
// the monthly check-in, streaks and points. Plus adds programmes, Build, custom routines, every other routine and single
// exercise, 4- and 6-minute area routines and the history charts. Prices: £2.99 a month or £19.99 a year (both with a
// 7-day free trial) or £39.99 once.
// The paywall is only on in the App Store app (Capacitor) or in test mode (?plus=test, off with ?plus=off). On the website
// everything stays open, because the website can't take payments yet.
const PLUS_PLANS=[
 {id:'plus.yearly',name:'Yearly',price:'£19.99',per:'a year',note:'7 days free, then £1.67 a month',trial:true,best:true},
 {id:'plus.monthly',name:'Monthly',price:'£2.99',per:'a month',note:'7 days free, then £2.99 a month',trial:true},
 {id:'plus.lifetime',name:'Lifetime',price:'£39.99',per:'once',note:'Pay once, keep Plus for good',trial:false}]
;(()=>{const q=new URLSearchParams(location.search).get('plus');if(q==='test')localStorage.setItem('align.plusTest','1');if(q==='off'){localStorage.removeItem('align.plusTest');localStorage.removeItem('align.plus')}})()
const plusNative=()=>!!window.Capacitor?.isNativePlatform?.()
const plusTest=()=>localStorage.getItem('align.plusTest')==='1'
const plusOn=()=>plusNative()||plusTest()
function plusState(){try{return JSON.parse(localStorage.getItem('align.plus'))||{}}catch{return {}}}
const isPlus=()=>{const s=plusState();return s.tier==='plus'&&(!s.until||s.until>Date.now())}
const plusOpen=()=>!plusOn()||isPlus()
// what free users can start
function plusFree(id){
 if(plusOpen())return true
 if(id==null)return true
 if(id===PROG_ID||id===9000||custom.some(r=>r.id===id))return false
 if(id>=singleStart&&id<singleStart+moves.length)return false
 if(isArea(id))return (areaPick[id]??120)<=120
 if(RESET_IDS.includes(id)||[2020,2021,2022,2023].includes(id))return true
 if(routines[id]&&wfMins(id)<=2)return true
 try{if(topPick().id===id||todayPicks().includes(id))return true}catch{}
 return false
}
const plusTag=id=>plusFree(id)?'':'<i class="plk" aria-label="Align Plus">Plus</i>'
// returns true if the feature can be used; otherwise opens the paywall
function needPlus(why){if(plusOpen())return true;track('tap','paywall:'+why);paywall(why);return false}
const PLUS_WHY={routine:'This routine is part of Align Plus',exercise:'Single exercises are part of Align Plus',prog:'Programmes are part of Align Plus',
 build:'Building your own routine is part of Align Plus',custom:'Your own routines are part of Align Plus',area:'4- and 6-minute area routines are part of Align Plus',
 history:'History charts are part of Align Plus',settings:'Align Plus'}
let PLUS_PICK='plus.yearly'
function paywall(why='settings'){
 document.querySelector('dialog[open]')?.close()
 const nR=wfCats().All.length,nM=moves.length,nP=programmes.length
 const d=modal('Align Plus',`<div class="pw"><p class="pwwhy">${PLUS_WHY[why]||PLUS_WHY.settings}</p>
 <ul class="pwlist"><li>All ${nP} programmes, 1 to 4 weeks</li><li>Build your own routines, any length</li><li>All ${nR} routines and ${nM} exercises</li><li>Areas at 4 and 6 minutes</li><li>Week, month and year history charts</li></ul>
 <div class="pwplans" role="radiogroup" aria-label="Choose a plan">${PLUS_PLANS.map(p=>`<button role="radio" aria-checked="${p.id===PLUS_PICK}" class="pwplan${p.best?' best':''}" onclick="plusPick('${p.id}')">${p.best?'<em>Best value</em>':''}<span><b>${p.name}</b><small>${p.note}</small></span><span class="pwp"><b>${p.price}</b><small>${p.per}</small></span></button>`).join('')}</div>
 <div class="pwbar"><button class="cta pwgo" onclick="plusBuy()">${plusCta()}</button>
 <p class="pwfine" id="pwfine">${plusFine()}</p></div>
 <p class="pwfree">Free stays free: every 2-minute break, today's cards on Home, your streak and points.</p>
 <div class="pwmore"><button class="pill sm" onclick="plusRestore()">Restore purchases</button><button class="pill sm" onclick="open('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/','_blank')">Terms of use</button><button class="pill sm" onclick="openSite('privacy/')">Privacy</button></div></div>`)
 d.classList.add('pwdlg');return d
}
const plusPlan=()=>PLUS_PLANS.find(p=>p.id===PLUS_PICK)
const plusCta=()=>plusPlan().trial?'Start 7-day free trial':'Buy lifetime · '+plusPlan().price
function plusFine(){const p=plusPlan();return p.trial?`Free for 7 days, then ${p.price} ${p.per}. Renews automatically until you cancel. Cancel any time in your Apple ID settings, at least 24 hours before the trial ends, and you won't be charged.`:`One payment of ${p.price}. No subscription.`}
function plusPick(id){PLUS_PICK=id;document.querySelectorAll('.pwplan').forEach(b=>b.ariaChecked=String(b.getAttribute('onclick').includes(id)));document.querySelector('.pwgo').textContent=plusCta();document.querySelector('#pwfine').textContent=plusFine()}
async function plusBuy(){
 const p=plusPlan();track('tap','plus-buy:'+p.id)
 if(plusNative()&&window.AlignStore){try{const r=await AlignStore.buy(p.id);if(r?.ok)plusGranted({src:'apple',plan:p.id,until:r.until||null})}catch(e){alert('The purchase didn’t go through. Nothing was charged.')}return}
 if(plusTest()&&confirm(`Test mode: pretend to buy ${p.name} (${p.price})? Nothing is charged.`))plusGranted({src:'test',plan:p.id,until:p.trial?Date.now()+7*864e5:null})
}
async function plusRestore(){
 if(plusNative()&&window.AlignStore){try{const r=await AlignStore.restore();if(r?.ok){plusGranted({src:'apple',plan:r.plan,until:r.until||null});return}}catch{}alert('No Align Plus purchase was found for this Apple ID.');return}
 alert(isPlus()?'Align Plus is already on.':'No Align Plus purchase was found.')
}
function plusGranted(s){const prev=plusState();localStorage.setItem('align.plus',JSON.stringify({...(prev.src===s.src?prev:{}),tier:'plus',...s,at:Date.now()}));track('tap','plus-on:'+s.plan);document.querySelector('dialog[open]')?.close();show(page);setTimeout(()=>alert('Align Plus is on. Enjoy every routine.'),50)}
function plusReset(){localStorage.removeItem('align.plus');show(page)}
// Activity → Settings row (only where the paywall is on)
function plusSettingHTML(){
 if(!plusOn())return ''
 const s=plusState(),on=isPlus(),plan=PLUS_PLANS.find(p=>p.id===s.plan),dt=s.until?new Date(s.until).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):''
 const what=!on?'Programmes, Build and every routine':s.trial?'Free trial · ends '+dt+(plan?', then '+plan.name.toLowerCase():''):(plan?plan.name:'On')+(dt?(s.renews?' · renews ':' · until ')+dt:'')+(s.src==='test'?' · test':'')
 const btn=!on?'<button class="pill sm on" onclick="paywall(\'settings\')">See Plus</button>':plusTest()&&s.src==='test'?'<button class="pill sm" onclick="plusReset()">Back to free (test)</button>':plusNative()&&s.until?'<button class="pill sm" onclick="window.open(\'https://apps.apple.com/account/subscriptions\',\'_blank\')">Manage</button>':''
 return `<div class="plusrow"><span><b>Align Plus</b><small>${what}</small></span>${btn}</div>`
}
