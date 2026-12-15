// The session clock drives each pose, so pausing also freezes the demonstration.
function demonstrate(id,seconds) {
 const slot=document.querySelector('.ring .art')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const flip=[2,3,4,9,14,15].includes(id)&&seconds>=15
 slot.style.transform=flip?'scaleX(-1)':'none'
 const t=seconds%15
 const ease=x=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,x))))/2
 const hold=ease(Math.min(t,15-t)/2.6)
 if(id===2){
  const pose=Math.round(24*(reduced?1:hold))
  slot.classList.add('neck')
  slot.style.backgroundPosition=(pose%5)*25+'% '+Math.floor(pose/5)*25+'%'
  return
 }
 if(reduced){slot.replaceChildren();return}
 let canvas=slot.firstChild
 if(!canvas){
  canvas=document.createElement('canvas')
  canvas.width=canvas.height=600
  canvas.style.cssText='width:100%;height:100%;display:block;border-radius:50%'
  slot.append(canvas)
 }
 const g=canvas.getContext('2d')
 g.setTransform(2,0,0,2,0,0)
 const palette=['b7a2e5','81d7ce','','ffe29b','9dc5eb','f6aac9','aadfb5','c1b2ed','ffdb91','99dace','ffaf99','9dc8ed','f2b1c7','b1dfbd','c4b3eb','93d8d5']
 g.fillStyle='#'+palette[id];g.fillRect(0,0,300,300)
 const hair='#251c39',skin='#ed9765',shade='#c77650',top='#e74162',pants='#232747',far='#393e66'
 const {sin,cos,PI}=Math
 const cycle=seconds*2*PI/5
 const p=(1-cos(cycle))/2
 const h=[3,4,9,14,15].includes(id)?hold:p
 function dot([x,y],r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
 }
 function line(color,w,...points){
  g.lineCap=g.lineJoin='round';g.strokeStyle=color;g.lineWidth=w;g.beginPath()
  for(const a of points)g.lineTo(...a)
  g.stroke()
 }
 function at([x,y],a,d){return [x+d*sin(a),y+d*cos(a)]}
 function limb(a,b,c,w,color=skin){
  line(color,w,a,b);line(color,w*.8,b,c)
 }
 function leg(a,b,c,d,color=pants){
  line(skin,9,c,d);limb(a,b,c,20,color)
 }
 function head(q,a=0,profile=false){
  g.save();g.translate(...q);g.rotate(a)
  dot([-9,-13],7,hair);dot([0,-3],14,hair)
  dot([profile?4:0,1],11,skin)
  if(profile)dot([14,3],2.3,skin)
  line(hair,5,[-10,-2],[1,-9],[10,-8])
  if(profile)dot([-5,1],6,hair)
  for(const x of profile?[10]:[-5,5])line(hair,1.3,[x-1,1],[x+1,1])
  line('#ad5053',1.2,[profile?9:-2,7],[profile?12:2,7])
  g.restore()
 }
 function torso(hip,s,a=0,profile=true){
  const q=at(s,PI-a,24)
  line(skin,13,s,q)
  line(top,profile?30:35,hip,s)
  if(!profile)line(top,21,[s[0]-16,s[1]],[s[0]+16,s[1]])
  if(![0,3,7,15].includes(id))dot(hip,16,pants)
  head(q,a,profile)
 }
 function mat(y){line('#00000025',6,[150-Math.sqrt(145**2-(y-150)**2),y],[150+Math.sqrt(145**2-(y-150)**2),y])}
 // Upper-body views
 if([0,3,7,15].includes(id)){
  g.translate(150,162);g.scale(2.05,2.05);g.translate(-150,-119)
  const s=[150,102]
  if(id===0){
   torso([150,175],s,0,true)
   const x=149+6*sin(cycle),y=105+6*cos(cycle)
   limb([x,y],[x+2,y+32],[x+1,y+61],12)
   dot([x,y],9,top)
   g.save();g.translate(150,105);g.rotate(-cycle)
   g.strokeStyle='white';g.lineWidth=2;g.beginPath();g.arc(0,0,18,0,1.9);g.stroke()
   line('white',2,[14,4],[18,0],[21,5]);g.restore()
  }else if(id===15){
   torso([118,171],[118,102])
   line(skin,11,[118,104],[180,106])
   const fingers=at([180,106],1.4-h*1.18,15)
   limb([120,110],[144,136],fingers,9,shade)
   line(skin,7,[180,106],fingers)
  }else{
   torso([150,173],s,0,false)
   if(id===3){
    const elbow=at([130,103],.95+.59*h,34)
    const wrist=at(elbow,1.15+.61*h,31)
    limb([130,103],elbow,wrist,11)
    limb([170,103],[175,135],[elbow[0]-4,elbow[1]+2],10,shade)
   }else for(const j of [-1,1]){
    const reach=40-24*p
    limb([150+j*19,102],[150+j*(19+reach*.57),105+7*p],[150+j*(59-56*p),102+9*p],11)
   }
  }
  return
 }
 if(id===6){
  mat(256)
  const phase=sin(seconds*PI)
  const hip=[133,154-4*phase*phase],s=[133,hip[1]-62]
  for(const j of [-1,1]){
   const lift=Math.max(0,j*phase)
   const knee=at(hip,1.42*lift,47)
   const ankle=at(knee,-.22*lift,48)
   leg(hip,knee,ankle,[ankle[0]+16,ankle[1]+1],j===1?pants:far)
  }
  const arm=(j,color)=>{
   const elbow=at(s,.8*j*phase,31)
   limb(s,elbow,at(elbow,1.25+.8*j*phase,29),10,color)
  }
  arm(1,shade)
  torso(hip,s)
  arm(-1,skin)
  return
 }
 if([1,4,5,13].includes(id)){
  const shift=id===5?40*sin(cycle):0
  const hip=[150+shift,id===13?203:154+(id===5?16*Math.abs(sin(cycle)):0)]
  const bend=id===4?.43*h:0
  const s=at(hip,PI-bend,62)
  mat(id===13?222:256)
  for(const j of [-1,1]){
   const x=150+j*(id===5?78:23)
   const k=id===5?[150+j*54+shift*.5,202]:[x,201]
   if(id===13)leg([150+j*8,202],[150+j*59,202-16*(1-h)],[150+j*8,218],[150,217])
   else leg([hip[0]+j*9,hip[1]],k,[x,249],[x+j*13,251])
  }
  torso(hip,s,bend,false)
  for(const j of [-1,1]){
   const a=[s[0]+j*20,s[1]]
   if(id===1){
    const b=at(a,j*(.2+p*2.72),31)
    limb(a,b,at(b,j*(.18+3.39*p),29),10)
   }
   if(id===4){
    const b=at(a,j===1?.26:-.3-2.98*h,32)
    limb(a,b,at(b,j===1?-.18:-.18-3.84*h,30),10)
   }
   if(id===5)limb(a,[a[0]+j*8,a[1]+28],[s[0],a[1]+19],10)
   if(id===13)limb(a,[150+j*34,176],[150+j*10,212],10)
  }
  return
 }
 // Side views for seated, kneeling and floor exercises
 if(id===8){
  mat(208)
  const hip=[88,191],a=.12+.82*h,s=at(hip,PI-a,65)
  leg(hip,[153,192],[215,200],[219,179])
  torso(hip,s,a)
  limb(s,[s[0]+30,s[1]+17],[s[0]+59,s[1]+29],11)
 }
 if(id===9){
  mat(237)
  const hip=[130+15*h,165+8*h],s=[hip[0],hip[1]-64]
  leg(hip,[197,173],[200,230],[217,231],far)
  leg(hip,[103,226],[54,229],[43,231])
  torso(hip,s)
  limb(s,[s[0]+10,s[1]+34],[187,165],11)
 }
 if(id===10){
  mat(211)
  const hip=[96,135],s=[192,135-7*h]
  leg(hip,[96,201],[48,204],[36,205])
  const q=[218-12*h,134+23*h]
  line(skin,13,s,q)
  g.beginPath();g.moveTo(...hip);g.quadraticCurveTo(143,136-52*h,...s)
  g.strokeStyle=top;g.lineWidth=32;g.stroke()
  if(![0,3,7,15].includes(id))dot(hip,16,pants);head(q,1.25+.85*h,true)
  limb(s,[193,169],[192,204],11)
  line(skin,8,[192,205],[207,205])
 }
 if(id===11){
  mat(206)
  const hip=[111-38*h,130+42*h],a=1.45+.28*h,s=at(hip,PI-a,77)
  leg(hip,[112,196],[59,199],[43,200])
  torso(hip,s,a)
  limb(s,[s[0]+26,(s[1]+200)/2],[s[0]+53,200],10)
  line(skin,7,[s[0]+53,200],[s[0]+64,200])
 }
 if(id===12){
  mat(207)
  const hip=[112,190],s=[194,189],k=at(hip,PI-.26-.75*h,61)
  const foot=at(k,-1.36-.48*h,58)
  torso(hip,s,PI/2)
  leg(hip,k,foot,[foot[0]-11,foot[1]-9])
  limb(s,[183,155],[k[0]-8,k[1]+6],11)
 }
 if(id===14){
  g.translate(15,6);g.scale(.93,.93);mat(245);line('#00000035',6,[224,63],[224,239])
  const hip=[119+16*h,149+7*h],s=[146+16*h,90+6*h]
  leg(hip,[174+12*h,178],[170,238],[186,239],far)
  leg(hip,[85+8*h,194+4*h],[51,238],[70,239])
  torso(hip,s,.38)
  limb(s,[185,103+17*h],[218,92],10)
  line(skin,7,[218,92],[218,78])
 }
}
