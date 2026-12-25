// build 175 (owner, App Store step 2): what Align does differently inside the iPhone/iPad app (Capacitor). On the website
// none of this runs. The native plugins are reached through window.Capacitor.Plugins, so no bundler is needed.
// - Purchases: RevenueCat (StoreKit underneath). RC_IOS_KEY is RevenueCat's public iOS key (safe to publish). The
//   entitlement "plus" unlocks Align Plus; plus.js calls window.AlignStore.buy(id) / .restore().
// - Prices on the paywall come from the App Store in the person's own currency, not the £ prices in plus.js.
// - Reminders: local notifications scheduled on the phone (no server, no web push), the next 28 days at a time with
//   varied wording, refreshed each time the app opens.
const appNative=()=>!!window.Capacitor?.isNativePlatform?.()
const RC_IOS_KEY='' // paste RevenueCat's public Apple key (starts appl_) here
const PLUS_ENT='plus'
const openSite=path=>window.open((appNative()?'https://aligntoday.uk/':'')+path,'_blank')
const NativeP=()=>window.Capacitor?.Plugins||{}
let RC_READY=null,RC_PRODUCTS={}
function rcApply(ci){
 const e=ci?.entitlements?.active?.[PLUS_ENT],s=plusState()
 if(e)localStorage.setItem('align.plus',JSON.stringify({tier:'plus',src:'apple',plan:e.productIdentifier,until:e.expirationDateMillis||null,renews:!!e.willRenew,trial:e.periodType==='TRIAL',at:Date.now()}))
 else if(s.src==='apple')localStorage.removeItem('align.plus')
}
async function rcInit(){
 const P=NativeP().Purchases;if(!P||!RC_IOS_KEY)return false
 await P.configure({apiKey:RC_IOS_KEY})
 try{rcApply((await P.getCustomerInfo()).customerInfo)}catch{}
 P.addCustomerInfoUpdateListener(ci=>{const was=isPlus();rcApply(ci);if(was!==isPlus())show(page)}).catch(()=>{})
 try{
  const subs=(await P.getProducts({productIdentifiers:['plus.monthly','plus.yearly'],type:'SUBSCRIPTION'})).products||[]
  const once=(await P.getProducts({productIdentifiers:['plus.lifetime'],type:'NON_SUBSCRIPTION'})).products||[]
  for(const p of [...subs,...once]){RC_PRODUCTS[p.identifier]=p;const plan=PLUS_PLANS.find(x=>x.id===p.identifier);if(!plan)continue
   plan.price=p.priceString
   if(p.identifier==='plus.yearly')plan.note='7 days free, then '+(p.pricePerMonthString||p.priceString)+(p.pricePerMonthString?' a month':' a year')
   if(p.identifier==='plus.monthly')plan.note='7 days free, then '+p.priceString+' a month'}
 }catch{}
 return true
}
function rcReady(){return RC_READY??=rcInit().catch(()=>false)}
const rcOk=ci=>{const e=ci?.entitlements?.active?.[PLUS_ENT];return e?{ok:true,plan:e.productIdentifier,until:e.expirationDateMillis||null}:{ok:false}}
if(appNative()){
 window.AlignStore={
  async buy(id){
   if(!await rcReady())throw Error('store not ready')
   const product=RC_PRODUCTS[id];if(!product)throw Error('no product')
   try{const r=await NativeP().Purchases.purchaseStoreProduct({product});rcApply(r.customerInfo);return rcOk(r.customerInfo)}
   catch(e){if(e?.userCancelled||e?.code==='1'||/cancel/i.test(e?.message||''))return {ok:false,cancelled:true};throw e}
  },
  async restore(){if(!await rcReady())return {ok:false};const r=await NativeP().Purchases.restorePurchases();rcApply(r.customerInfo);return rcOk(r.customerInfo)}
 }
 rcReady()
}
// reminders
const REM_LINES=['Two minutes for your body. Your shoulders will thank you.','Time for a stretch: one move at a time.','Got 2 minutes? A quick reset is waiting.',
 'Stand up, reach up, breathe out.','Loosen up: your 2-minute stretch is ready.','A short stretch now makes the rest of the day easier.','Unclench your jaw, drop your shoulders, stretch for 2 minutes.']
async function nativeReminders(r){
 const L=NativeP().LocalNotifications;if(!L)return false
 const pending=(await L.getPending()).notifications||[]
 if(pending.length)await L.cancel({notifications:pending.map(n=>({id:n.id}))})
 if(!r.on)return true
 const [h,m]=r.time.split(':').map(Number),list=[],now=new Date()
 for(let k=0;k<28&&list.length<28;k++){
  const d=new Date(now);d.setDate(now.getDate()+k);d.setHours(h,m,0,0)
  if(d<=now||(r.days==='week'&&[0,6].includes(d.getDay())))continue
  list.push({id:1000+k,title:'Align',body:REM_LINES[(dayNum(d))%REM_LINES.length],schedule:{at:d,allowWhileIdle:true}})
 }
 await L.schedule({notifications:list});return true
}
async function nativeSetReminder(on){
 const state=document.querySelector('#remState'),say=t=>{if(state)state.textContent=t}
 const time=document.querySelector('#alarm')?.value||'08:00',days=document.querySelector('#remDays [aria-pressed=true]')?.dataset.k||'all'
 const L=NativeP().LocalNotifications
 try{
  if(on){let p=await L.checkPermissions();if(p.display!=='granted')p=await L.requestPermissions();if(p.display!=='granted')return say('Notifications are off for Align. Turn them on in Settings → Notifications → Align.')}
  await nativeReminders({on,time,days})
  localStorage.setItem('align.reminder',JSON.stringify({on,time,days}))
  show(3);document.querySelector('#settings').open=true
 }catch{say('Couldn’t set the reminder. Try again.')}
}
async function nativeTestReminder(button){
 try{const L=NativeP().LocalNotifications;let p=await L.checkPermissions();if(p.display!=='granted')p=await L.requestPermissions()
  if(p.display!=='granted'){button.textContent='Notifications are off';return}
  await L.schedule({notifications:[{id:999,title:'Align',body:'This is how your reminder will look.',schedule:{at:new Date(Date.now()+5000)}}]});button.textContent='Arriving in 5 seconds ✓'}
 catch{button.textContent='Didn’t send'}
}
if(appNative())setTimeout(()=>{try{const r=reminder();if(r.on)nativeReminders(r)}catch{}},1500)
