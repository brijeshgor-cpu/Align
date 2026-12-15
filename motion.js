// The session clock drives each pose, so pausing also freezes the demonstration.
function demonstrate(id,seconds) {
 const slot=document.querySelector('.ring .art')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const flip=switches.includes(id)&&seconds>=15
 slot.style.transform=flip?'scaleX(-1)':'none'
 const t=seconds%15
 const ease=x=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,x))))/2
 const hold=ease(Math.min(t,15-t)/2.6)
 if(id===2){
  const pose=Math.round(24*(reduced?1:hold))
  slot.classList.add('neck')
  slot.style.backgroundImage='url(neck.webp)'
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
 g.setTransform(canvas.width/300,0,0,canvas.height/300,0,0)
 const palette=['b7a2e5','81d7ce','','ffe29b','9dc5eb','f6aac9','aadfb5','c1b2ed','ffdb91','99dace','ffaf99','9dc8ed','f2b1c7','b1dfbd','c4b3eb','93d8d5']
 g.fillStyle='#'+(palette[id%16]||'f9d98a');g.fillRect(0,0,300,300)
 const hair='#251c39',skin='#ed9765',shade='#c77650',top='#e74162',pants='#232747',far='#393e66'
 const {sin,cos,PI}=Math
 const cycle=seconds*2*PI/5
 const p=(1-cos(cycle))/2
 const h=[3,4,9,14,15,23,26].includes(id)?hold:p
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
 if(id>=28){
  // Leave room for extended limbs inside the circular crop.
  if([57,70,73,77,78,79,80,83].includes(id)){
   g.translate(24,24)
   g.scale(.84,.84)
  }
  const wave=sin(cycle),left=Math.max(0,wave),right=Math.max(0,-wave)
  const reach=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
  const sides=[-1,1]
  const hand=(a,b)=>line(skin,8,a,b)
  const support=(x,y,end)=>line('#00000040',7,[x,y],[x,end])
  if(id<36||id===42||id===43){
   g.translate(150,150);g.scale(1.42,1.42);g.translate(-150,-116)
   line(pants,32,[150,172],[150,230])
   if(id<30){
    line(top,35,[150,172],[150,103])
    dot([150,172],16,pants)
    const q=[150,78+4*p*(id===28)]
    line(skin,14,[150,103],q)
    if(id===28)head(q,.45*p,true)
    else{
     dot(q,15,hair);dot([150+6*wave,79],11,skin)
     for(const j of sides)dot([150+8*wave+j*4,79],1,hair)
     line(hair,5,[141+6*wave,73],[151+6*wave,69],[158+6*wave,73])
    }
   }else torso([150,172],[150,103],0,false)
   for(const j of sides){
    const a=[150+j*19,104],u=j===1?left:right
    let b=[150+j*23,137],c=[150+j*23,166]
    switch(id){
     case 30:b=[150+j*(47-45*p),111+6*j];c=[150+j*(66-81*p),99+6*j];break
     case 31:
      b=at(a,j*(1.65+1.39*hold),32)
      c=j===1?at(b,-.51*hold,30):reach([100,133],[165,70],hold)
      if(j===-1)b=reach([105,104],[136,62],hold)
      break
     case 32:b=[150+j*(22+8*p),133];c=[150+j*(9+43*p),117];break
     case 33:b=at(a,j*(.16+2.77*p),32);c=at(b,j*(.16+3.12*p),29);break
     case 34:b=at(a,j*(1.5+1.5*u),32);c=at(b,j*(2.7+.58*u),29);break
     case 35:b=[150+j*(48-40*p),104];c=[b[0],75];break
     case 42:c=at(b,-j*2.86*p,30);break
     case 43:b=[150+j*44,124+9*p];c=[150+j*4,110+18*p];hand(c,[c[0],c[1]-15]);break
    }
    limb(a,b,c,11,j===1?skin:shade)
   }
   return
  }
  if(id<42){
   line(shade,56,[150,310],[150,183])
   g.translate(150,178)
   if(id===40)g.rotate(.36*wave)
   if(id===41){g.rotate(.32*wave);g.scale(1,.87+.13*cos(cycle))}
   line(skin,88,[0,-22],[0,-62])
   for(let i=0;i<4;i++){
    const a=[(i-1.5)*22,-86],d=[59,72,65,49][i]
    const angle=(i-1.5)*(id===36?.31*p:.065)
    const fold=id===38||id===39?p:id===37?.38:0
    const b=at(a,PI-angle,d*.5*(1-(id===38?1.6:0)*fold))
    const c=at(b,PI-angle,d*.5*(1-2*fold))
    line(skin,19,a,b)
    line(fold>.5?shade:skin,18,b,c)
    if(fold<.5)dot(c,6,'#ffccb2')
   }
   const target=id===37?[(1.5-3*p)*20,-123-15*sin(p*PI)]:[83,-79]
   const end=id===37?target:reach(target,[-4,-48],id===38?p:0)
   line(shade,23,[30,-16],reach([66,-40],[42,-67],id===37?1:p),end)
   dot(end,7,'#ffccb2')
   return
  }
  if(id<52||id===98||id===99){
   mat(243)
   support(78,175,240);support(133,175,240)
   line(far,7,[77,106],[77,177],[139,177])
   const rise=id===46?p:0
   const hip=[104+55*rise,161-26*rise]
   const a=({46:.44*sin(PI*p),47:.52*hold,50:.81*p,51:.25*p})[id]||0
   const s=at(hip,PI-a,61)
   for(const j of sides){
    const lift=id===45?(j===1?left:right)*23:0
    const k=[163+6*rise,171-lift+(id===46?15*rise:0)]
    const heel=id===48?p:id===98?left:0
    const toes=id===49?p:id===98?right:0
    const extension=j===1?(id===44?1.5*p:id===47?.97:id===99?.68*p:0):0
    const ankle=at(k,extension,65)
    if(id!==44||j!==1)ankle[1]=236-16*heel-lift
    if(id===47&&j===1)ankle[0]=218
    const angle=PI/2-.9*heel+.98*toes+(id===47&&j===1?1.38:extension)
    leg(hip,k,ankle,at(ankle,angle,19),j===1?pants:far)
   }
   torso(hip,s,a)
   if(id===51)limb(s,[s[0]+19+10*p,s[1]+20-15*p],[s[0]+24+35*p,s[1]+5],11)
   else limb(s,[s[0]+15,s[1]+27],[s[0]+36,s[1]+43],11)
   return
  }
  if(id<60){
   mat(240)
   support(219,68,236)
   let hip=[140,141],a=0,k=[140,184],foot=[140,234]
   if(id===55){hip=[128+19*p,147+7*p];k=[184+16*p,185]}
   if(id===56){a=.38+.23*p;hip=at([93,234],PI-a,99);k=at([93,234],PI-a,49);foot=[93,234]}
   if(id===57){hip=[114-35*hold,143];a=.79+.71*hold;foot=[99,234];k=[101,186]}
   if(id===58){hip=[135,132+23*p];k=[178+9*p,176+9*p];foot=[182,234]}
   const s=at(hip,PI-a,62)
   if(id===55||id===58)leg(hip,[97+12*p,184+14*p],[81,223],[96,236],far)
   leg(hip,k,foot,at(foot,PI/2+(id===59?p:0),18))
   let wrist=[212,97]
   if(id===59)wrist=[211,99]
   if(id===52){
    const ankle=at(k,-1.93*hold,48)
    leg(hip,k,ankle,at(ankle,1.57-1.93*hold,16),far)
    limb(s,[173,109],wrist,10,shade)
    wrist=reach([138,144],ankle,hold)
   }
   if(id===53||id===54){
    const angle=id===53?.47*wave:-.31*p
    const b=at(hip,angle,45),c=at(b,angle,46)
    leg(hip,b,c,at(c,1.57+angle,17),far)
   }
   torso(hip,s,a)
   if(id===58)wrist=[s[0]+26,s[1]+19]
   if(id===57)wrist=[214,111+28*hold]
   if(id===56)wrist=[215,103]
   const elbow=reach(s,wrist,.5)
   elbow[1]+=id===56?15+23*p:id===52?0:12
   limb(s,elbow,wrist,11)
   return
  }
  if(id<68){
   mat(243)
   const shift=id===61?25*wave:0
   const hip=[150+shift,144+(id===63?22*p:0)]
   const a=id===66?.33*wave:0,s=at(hip,PI-a,62)
   if([60,64,65].includes(id))support(70,102,239)
   for(const j of sides){
    const u=j===1?right:left
    let x=150+j*18,y=236
    if(id===60&&j===1){x+=39*p;y-=15*p}
    if(id===61)x+=shift+j*22*Math.abs(sin(2*cycle))
    if(id===62)x+=j*43*u
    if(id===63)x+=j*39
    if(id===64&&j===1)x+=40*p
    if(id===65&&j===1)y-=30*hold
    if(id===67)y-=47*u
    const knee=[(hip[0]+x)/2+j*(id===63?22:4),hip[1]+45-(id===67?46*u:0)]
    leg([hip[0]+j*8,hip[1]],knee,[x,y],[x+j*11,y+1])
   }
   torso(hip,s,a,false)
   for(const j of sides){
    const arm=[s[0]+j*20,s[1]]
    if([60,64,65].includes(id)&&j===-1)limb(arm,[102,106],[70,103],10)
    else if(id===67)line(skin,10,arm,[150+j*(25-44*(j===1?left:right)),145])
    else line(skin,10,arm,at(arm,j*(.15+(id===62?2.61*Math.abs(wave):id===63?1.25*p:0)),62))
   }
   return
  }
  if(id<76){
   mat(199)
   const hip=[141,id===74?155:183],s=[83,183]
   for(const j of sides){
    const u=j===1?left:right
    let a=.58,b=2.56
    if(id===68&&j===1){a-=1.36*hold;b-=1.12*hold}
    if(id===69&&j===1){a=-.18;b=1.68-1.42*p}
    if(id===70&&j===1){a=b=1.52-.8*p}
    if(id===71){a-=.58*u;b-=.82*u}
    if(id===72){a=.78*u;b=PI/2+.78*u}
    if(id===75&&j===1){a=.86*p;b=PI/2-.71*p}
    let k=at(hip,PI-a,54),ankle=at(k,PI-b,54)
    if(id===74){k=[184,125];ankle=[210,192-14*p]}
    leg(hip,k,ankle,at(ankle,PI*1.5-b+(id===74?p:0),16),j===1?pants:far)
   }
   torso(hip,s,-PI/2)
   if(id===73)line(skin,10,s,at(s,PI+1.36*p,64))
   else if(id===68||id===69)limb(s,[107,151],id===69?[138,146]:reach([139,161],[111,155],hold),11)
   else line(skin,10,s,[141,192])
   return
  }
  if(id<84){
   mat(212)
   if(id<=80){
    const back=id===76?31*p:0
    const hip=[113-back,142+.55*back],s=[184-back,142]
    leg(hip,[112,201],[67,205],[53,206],far)
    limb(s,[186,171],[184,205],10,shade)
    if([77,79,80].includes(id)){
     const b=at(hip,-p*1.57,54)
     const c=at(b,-PI/2-(id===80?1.48*p:0),46)
     leg(hip,b,c,at(c,-PI/2,14))
    }
    torso(hip,s,1.57)
    const angle=[77,78].includes(id)?1.56*p:0
    const end=id===76?[187,205]:at(s,angle,62)
    line(skin,10,s,end);hand(end,[end[0]+12,end[1]])
   }else{
    const hip=[133,192],s=[201,194-(id===81?34*hold:0)]
    leg(hip,[88,198],[46,205],[32,205],far)
    if(id>81){
     const k=[88,198-(id===83?10*p:0)]
     const c=at(k,-PI/2-(id===82?1.95:.34)*p,45)
     leg(hip,k,c,[c[0]-12,c[1]+2])
    }
    torso(hip,s,id===81?1.5-.59*hold:1.6)
    limb(s,[203,205],[238,205],10)
   }
   return
  }
  if(id<92){
   mat(225)
   const hip=[150,202],a=[84,86].includes(id)?.49*hold:0
   const s=at(hip,PI-a,64-(id===85?19*p:0))
   for(const j of sides){
    const wide=[85,86].includes(id)
    const knee=[150+j*54,207-(id===87?30*p:0)]
    const foot=wide?[150+j*98,218]:[150+j*(id===87?7:-16),218]
    leg(hip,knee,foot,[foot[0],foot[1]-(wide?17:0)])
   }
   torso(hip,s,a,false)
   for(const j of sides){
    const arm=[s[0]+19*j,s[1]]
    let elbow=at(arm,.43*j,31),wrist=at(elbow,.43*j,32)
    if(id===84||id===86){
     if(j===-1){
      elbow=at(arm,-.78-2.79*hold,34);wrist=at(elbow,-.56-3.65*hold,31)
     }else wrist=[211,201]
    }
    if(id===85)wrist=[150+j*22,191+34*p]
    if(id===87)wrist=[150+j*9,207]
    if(id===88){elbow=at(arm,j*(1.57-.85*p),33);wrist=at(elbow,PI,30)}
    if(id===89){elbow=at(arm,j*(.4+2.07*(j===1?right:left)),32);wrist=at(elbow,j*(.4+2.07*(j===1?right:left)),30)}
    if(id===90){elbow=[150-j*5,159-21*p+j*6];wrist=[150+j*7,elbow[1]-31]}
    if(id===91){elbow=at(arm,j*(.12+.86*p),32);wrist=at(elbow,j*(.12+.86*p),30)}
    limb(arm,elbow,wrist,10,j===1?skin:shade)
   }
   return
  }
  // Foot viewed from above
  line(shade,69,[150,311],[150,199])
  g.translate(150,202)
  if(id===92){g.rotate(.38*wave);g.scale(1,.88+.12*cos(cycle))}
  if(id===93){g.rotate(.28*wave);g.scale(.94+.06*cos(2*cycle),1)}
  line(skin,73,[0,2],[0,-91])
  line(skin,53,[-26,-85],[26,-78])
  for(let i=0;i<5;i++){
   const lift=(id===96?i===0:id===97&&i!==0)?p:0
   const curl=id===95?p:0
   const x=[-35,-11,9,27,43][i]
   const y=-130+6*i+22*curl-13*lift
   const tip=[x+(id===94?x*.39*p:0),y]
   const r=[12,9,8,7,6][i]
   line(shade,r*2+2,[x*.83,-82],tip)
   dot(tip,r,skin)
   dot([tip[0],y+3],r*.57,'#ffccb2')
  }
  return
 }
 // Upper body and wrist mobility
 if(id===16 || id===27){
  g.translate(150,150);g.scale(1.8,1.8);g.translate(-150,-115)
  const x=id===16?148:115
  line(top,34,[x,106],[x,210])
  const q=[x+(id===16?8-9*p:0),78]
  line(skin,14,[x,106],q)
  head(q,0,true)
  if(id===16)limb([x,106],[x,139],[x,172],12)
  else{
   limb([x,104],[x+29,110],[x+62,110],11)
   line(skin,8,[x+62,110],at([x+62,110],.75+1.64*p,17))
  }
  return
 }
 if([17,18,19].includes(id)){
  g.translate(150,150);g.scale(1.48,1.48);g.translate(-150,-120)
  line(pants,32,[150,173],[150,232])
  torso([150,177],[150,106],0,false)
  for(const j of [-1,1]){
   const s=[150+j*19,105]
   if(id===17){
    const a=[s[0],105-11*p]
    line(top,17,[150,105],a)
    limb(a,at(a,.1*j,33),at(a,.1*j,66),11)
   }
   if(id===18)line(skin,11,s,[150+j*(80+3*sin(cycle)),105+15*cos(cycle)])
   if(id===19){
    const elbow=at(s,j*(1.32+1.19*p),32)
    limb(s,elbow,at(elbow,j*(PI+.36*p),29),11)
   }
  }
  return
 }
 if([20,21,22,23].includes(id)){
  mat(247)
  const rise=id===20?13*p:0
  const bend=id===21?25*p:id===22?6*p:0
  const hip=[143-(bend?26*p:0),146+ bend-rise]
  const tilt=id===22?.98*p:id===21?.48*p:0
  const s=at(hip,PI-tilt,62)
  if(id===20||id===23)line('#00000030',7,[211,89],[211,242])
  leg(hip,[143+bend*.65,194+bend*.44-rise],[143,240-rise],[161,242],far)
  if(id===23){
   const ankle=at([143,194],-1.19*p,46)
   leg(hip,[143,194],ankle,at(ankle,PI/2-1.19*p,18))
  }
  torso(hip,s,tilt)
  if(id===21)line(skin,11,s,at(s,.25+1.25*p,60))
  else if(id===22)line(skin,11,s,at(s,0,60))
  else limb(s,[172,109-rise*.4],[205,98],11)
  return
 }
 if(id===24){
  mat(210)
  leg([90,193],[148,195],[204,202],at([204,202],2.05+1.21*p,23))
  torso([90,193],[90,130])
  limb([90,130],[79,165],[74,202],11)
  return
 }
 if(id===25||id===26){
  mat(200)
  const lift=id===25?31*p:0
  const hip=[151-lift*.22,184-lift]
  const shoulder=[85,184]
  leg(hip,[170+lift*.22,136-lift*.3],[202,193],[218,194],far)
  if(id===26){
   const heel=[202+48*p,193]
   const knee=[(151+heel[0])/2,188-Math.sqrt(55**2-((heel[0]-151)/2)**2)]
   leg(hip,knee,heel,at(heel,1.5+1.3*p,17))
  }
  torso(hip,shoulder,-PI/2)
  line(skin,10,shoulder,[143,194])
  return
 }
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
