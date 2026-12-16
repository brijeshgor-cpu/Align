// v25: every exercise has a short looping clay video (video/{index}.mp4, 720px square, about 140 KB) and a
// still in video/thumbs.webp (10 columns x 12 rows from v40, 240px tiles). The video sits on top of its still, so the still
// shows while the clip loads, offline before it was ever played, and in still-picture mode.
function hasVideo(id){return Number.isInteger(id)&&id>=0&&id<EXERCISES}
const EXERCISES=163,ROWS=17
function stillArt(id){
 return '<i class="art" style="background-image:url(video/thumbs.webp);background-size:1000% '+ROWS*100+'%;background-position:'+(id%10)*100/9+'% '+Math.floor(id/10)*100/(ROWS-1)+'%"></i>'
}
function videoArt(id,still){
 return stillArt(id).replace('class="art"','class="art vid"'+(still?' data-still="true"':' data-video="'+id+'"'))
  .replace('></i>','><video src="video/'+id+'.mp4" muted playsinline loop preload="auto" disablepictureinpicture disableremoteplayback aria-hidden="true"></video></i>')
}
// v96 (owner): opening an exercise plays its clip straight away, as a glimpse of the move (a still when animation is off).
function previewArt(id){return hasVideo(id)?videoArt(id,!animate()):art(id)}
function playPreviews(root=document){root.querySelectorAll('.art.vid[data-video] video').forEach(v=>{if(!v.closest('.ring'))v.play().catch(()=>{})})}
function animate(){return enabled('animation')&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
// Called on every clock tick: mirror for the second side, and keep the clip playing only while the
// session runs (pausing the session freezes the demonstration).
function demonstrate(id,seconds,mirror=seconds>=15) {
 const slot=document.querySelector('.ring .art')
 if(!slot)return
 const flip=switches.includes(id)&&mirror
 slot.style.transform=flip?'scaleX(-1)':'none'
 const v=slot.querySelector('video')
 if(!v||slot.dataset.still)return
 if(!paused&&animate()){if(v.paused)v.play().catch(()=>{})}
 else if(!v.paused)v.pause()
}
// Warm the next clips so each exercise starts at once (the service worker keeps them for offline use).
const videoLoaded={}
function preloadVideos(list){
 for(const id of list)if(hasVideo(id)&&!videoLoaded[id]){
  videoLoaded[id]=1
  fetch('video/'+id+'.mp4').catch(()=>{videoLoaded[id]=0})
 }
}
