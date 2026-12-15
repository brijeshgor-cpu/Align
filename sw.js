const version='align-v4'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','app.js','motion.js','library.js','poses.webp','neck.webp','logo.svg','icon.png','app.webmanifest'])))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(version).then(async c=>await c.match(e.request)||fetch(e.request)))
}
