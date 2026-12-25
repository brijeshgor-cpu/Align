const version='align-v175'
const assets=['index.html','app.js','motion.js','library.js','custom.js','guide.js','content.js','programme.js','sync.js','help.js','personal.js','plus.js','native.js','video/thumbs.webp','logo.svg','fonts/fraunces.woff2','icon.png','app.webmanifest','welcome/ios1.webp','welcome/crios1.webp','welcome/ios2.webp','welcome/ios3.webp','welcome/ios4.webp','welcome/and1.webp','welcome/and2.webp','welcome/and3.webp','welcome/and4.webp']
const scope=self.registration.scope
self.oninstall=event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await Promise.all(assets.map(async file=>{
  const url=new URL(file,scope)
  const response=await fetch(url.href+'?v=175',{cache:'reload'})
  if(!response.ok)throw Error(file)
  await cache.put(url.href,response)
 }))
 await self.skipWaiting()
})())
self.onactivate=event=>event.waitUntil((async()=>{
 await self.clients.claim()
 // Clips remade since they were first cached (v33: March in Place and Cross Body March now alternate knees).
 const clips=await caches.open('align-video-1')
 // Build 120: 33 more clips (slight jumps) remade the same way; 41 crossfaded.
 // Build 119: 28 clips remade to loop smoothly (there and back; 0 and 158 crossfaded), so phones fetch them again.
 // Build 123: the welcome help picture was retaken with the step pictures.
 // v69 and v71: the Home help picture was retaken after Home changed (deleted on every update, so it stays fresh).
 for(const file of ['video/6.mp4','video/67.mp4','video/4.mp4','video/13.mp4','video/31.mp4','video/35.mp4','video/37.mp4','video/38.mp4','video/41.mp4','video/43.mp4','video/57.mp4','video/63.mp4','video/78.mp4','video/85.mp4','video/95.mp4','video/105.mp4','video/106.mp4','video/113.mp4','video/114.mp4','video/118.mp4','video/120.mp4','video/125.mp4','video/131.mp4','video/135.mp4','video/138.mp4','video/139.mp4','video/143.mp4','video/144.mp4','video/145.mp4','video/147.mp4','video/148.mp4','video/152.mp4','video/157.mp4','video/167.mp4','video/0.mp4','video/2.mp4','video/14.mp4','video/25.mp4','video/28.mp4','video/30.mp4','video/39.mp4','video/40.mp4','video/53.mp4','video/55.mp4','video/56.mp4','video/81.mp4','video/84.mp4','video/86.mp4','video/90.mp4','video/93.mp4','video/97.mp4','video/102.mp4','video/109.mp4','video/122.mp4','video/124.mp4','video/128.mp4','video/150.mp4','video/156.mp4','video/158.mp4','video/159.mp4','video/160.mp4','video/165.mp4','help/home.webp','help/home2.webp','help/exercise.webp','help/routine.webp','help/player.webp','help/welcome.webp','help/welcome2.webp','welcome/ios1.webp','welcome/and1.webp'])await clips.delete(new URL(file,scope).href)
 for(const key of await caches.keys()){
  if(/^align-v([1-9]|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31|32|33|34|35|36|37|38|39|40|41|42|43|44|45|46|47|48|49|50|51|52|53|54|55|56|57|58|59|60|61|62|63|64|65|66|67|68|69|70|71|72|73|74|75|76|77|78|79|80|81|82|83|84|85|86|87|88|89|90|91|92|93|94|95|96|97|98|99|100|101|102|103|104|105|106|107|108|109|110|111|112|113|114|115|116|117|118|119|120|121|122|123|124|125|126|127|128|129|130|131|132|133|134|135|136|137|138|139|140|141|142|143|144|145|146|147|148|149|150|151|152|153|154|155|156|157|158|159|160|161|162|163|164|165|166|167|168|169|170|171|172|173|174)$/.test(key)||key==='align-motion-1')await caches.delete(key)
 }
})())
self.onfetch=event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(scope))return
 const path=request.url.slice(scope.length).split('?')[0]||'index.html'
 // v25 exercise clips (and v26 muscle pictures): kept the first time each one is played (about 140 KB each), so they work offline after.
 // Safari asks for video in byte ranges, so a cached clip is answered with the part it asks for (206).
 if(/^(video\/\d+\.mp4|muscles\/\d+\.webp|help\/\w+\.webp)$/.test(path))return event.respondWith((async()=>{
  const cache=await caches.open('align-video-1')
  const key=new URL(path,scope).href
  let hit=await cache.match(key)
  if(!hit){
   try{
    const response=await fetch(key)
    if(!response.ok)return response
    await cache.put(key,response.clone())
    hit=response
   }catch{return fetch(request)}
  }
  const range=/bytes=(\d*)-(\d*)/.exec(request.headers.get('range')||'')
  if(!range)return hit
  const body=await hit.clone().arrayBuffer(),size=body.byteLength
  let from=range[1]===''?Math.max(0,size-Number(range[2])):Number(range[1])
  let to=range[1]===''||range[2]===''?size-1:Math.min(size-1,Number(range[2]))
  if(from>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
  return new Response(body.slice(from,to+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':'bytes '+from+'-'+to+'/'+size,'Content-Length':String(to-from+1),'Accept-Ranges':'bytes'}})
 })())
 if(!assets.includes(path))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const cached=await cache.match(new URL(path,scope).href)
  if(request.mode==='navigate'){
   try{
    const response=await fetch(request,{cache:'no-store'})
    if(response.ok)return response
   }catch{}
  }
  if(request.mode!=='navigate'&&new URL(request.url).searchParams.get('v')!==version.slice(7)&&new URL(request.url).searchParams.has('v')){
   try{return await fetch(request)}catch{}
  }
  return cached||fetch(request)
 })())
}

// R4: reminder pushes carry an encrypted JSON payload ({title, body}, both optional; v21). Without one the text
// follows the time of day (same picks as Home's "Today").
self.onpush=event=>{
 let d={}
 try{d=event.data?.json()||{}}catch{}
 const hour=new Date().getHours()
 const pick=hour<11?'First Light':hour<16?'Stand Tall':hour<20?'Head to Toe':'Lights Out'
 event.waitUntil(self.registration.showNotification(d.title||'Time to stretch',{body:d.body||'Today: '+pick+'. A few minutes makes a difference.',icon:'icon.png',badge:'icon.png',tag:'align-reminder'}))
}
self.onnotificationclick=event=>{
 event.notification.close()
 event.waitUntil((async()=>{
  const all=await clients.matchAll({type:'window',includeUncontrolled:true})
  const open=all.find(c=>c.url.startsWith(scope))
  if(open)return open.focus()
  return clients.openWindow(scope)
 })())
}
