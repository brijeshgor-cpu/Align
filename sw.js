const version='align-v24'
const assets=['index.html','app.js','motion.js','library.js','custom.js','guide.js','content.js','personal.js','poses.webp',...Array.from({length:7},(_,i)=>'poses-'+i+'.webp'),'neck.webp','motion/thumbs.webp','logo.svg','fonts/fraunces.woff2','icon.png','app.webmanifest']
const scope=self.registration.scope
self.oninstall=event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await Promise.all(assets.map(async file=>{
  const url=new URL(file,scope)
  const response=await fetch(url.href+'?v=24',{cache:'reload'})
  if(!response.ok)throw Error(file)
  await cache.put(url.href,response)
 }))
 await self.skipWaiting()
})())
self.onactivate=event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys()){
  if(/^align-v([1-9]|10|11|12|13|14|15|16|17|18|19|20|21|22|23)$/.test(key))await caches.delete(key)
 }
})())
// The page asks for this once it has loaded: store every motion sprite in the background (about 1.8 MB once),
// so each exercise starts instantly and works offline. Indices without frames return 404 and are skipped.
self.onmessage=event=>{
 if(event.data!=='cache-motion')return
 event.waitUntil((async()=>{
  const motion=await caches.open('align-motion-1')
  for(let i=0;i<100;i++){
   const url=new URL('motion/'+i+'.webp',scope).href
   if(await motion.match(url))continue
   try{const response=await fetch(url);if(response.ok)await motion.put(url,response)}catch{}
  }
 })())
}
self.onfetch=event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(scope))return
 const path=request.url.slice(scope.length).split('?')[0]||'index.html'
 // Motion frames are cached the first time each one is shown, so they work offline afterwards.
 if(/^motion\/\d+\.webp$/.test(path))return event.respondWith((async()=>{
  const cache=await caches.open('align-motion-1')
  const hit=await cache.match(request.url)
  if(hit)return hit
  const response=await fetch(request)
  if(response.ok)cache.put(request.url,response.clone())
  return response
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
