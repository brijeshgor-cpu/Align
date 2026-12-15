// The session clock drives each pose, so pausing also freezes the demonstration.
function demonstrate(id,seconds,mirror=seconds>=15,sideDuration=15) {
 const slot=document.querySelector('.ring .art')
 const flip=switches.includes(id)&&mirror
 slot.style.transform=flip?'scaleX(-1)':'none'
 // The still card mirrors for the second side too; only the animation needs drawing.
 if(slot.dataset.still)return
 if(slot.dataset.frames)return playFrames(slot,id,seconds)
 const reduced=!enabled('animation')||matchMedia('(prefers-reduced-motion: reduce)').matches
 const t=seconds%sideDuration
 const ease=x=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,x))))/2
 const hold=ease(Math.min(t,sideDuration-t)/2.6)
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
 g.fillStyle=backgrounds[id];g.fillRect(0,0,300,300)
 const hair='#242643',pants='#292e55',far='#454a71'
 const shortHair=men.has(id)
 const skin=deep.has(id)?'#b96842':'#ffb67a',shade=deep.has(id)?'#985137':'#df8857'
 const top=fabrics[shirts[id]]||'#2977c7'
 const {sin,cos,PI}=Math
 const cycle=seconds*2*PI/5
 const p=(1-cos(cycle))/2
 if([0,16,28].includes(id))return portrait(g,id,p,cycle)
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
 function shape(fill,d){
  g.fillStyle=fill;g.fill(new Path2D(d))
 }
 // Local coordinates run from one joint down to the next.
 function segment(a,b,width,endWidth,color,calf=false){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
  if(l<1)return
  g.save();g.translate(...a);g.rotate(Math.atan2(-dx,dy))
  const r=width/2,u=endWidth/2
  g.scale(1,l/100)
  shape(color,`M${-r} 0Q${-r*(calf?1.4:1.1)} 35 ${-u} 100H${u}Q${r*1.03} 32 ${r} 0Z`)
  shape('#24194524',`M${-r} 0Q${-r*(calf?1.4:1.1)} 35 ${-u} 100H${-u*.54}Q${-r*.8} 40 ${-r} 0`)
  g.restore();dot(a,r,color);dot(b,u,color)
 }
 function limb(a,b,c,w,color=skin){
  const arm=color===skin||color===shade
  segment(a,b,w*1.15,w*.75,color)
  segment(b,c,w*.75,w*.48,color,true)
  if(arm){
   const angle=Math.atan2(c[0]-b[0],c[1]-b[1])
   segment(c,at(c,angle,w*.67),w*.56,w*.44,color)
   line(color,w*.22,at(c,angle,w*.22),at(c,angle+.55,w*.58))
  }
 }
 function leg(a,b,c,d,color=pants){
  limb(a,b,c,20,color)
  segment(c,d,10,7,'#fff5e6')
  line('#474572',1.7,[c[0],c[1]+4],[d[0],d[1]+3])
 }
 function head(q,a=0,profile=false){
  g.save();g.translate(...q);g.rotate(a)
  if(shortHair){
   for(let j=0;j<8;j++)dot(at([0,-4],1.68+j*.42,10),4.6,hair)
  }else{
   dot([-9,-14],6.7,hair)
   line(top,2,[-13,-9],[-4,-15])
  }
  dot([0,-3],13.6,hair)
  if(profile){
   shape(skin,'M-6 -3Q4 -5 6 -12Q13 -12 13 0L16 4L13 5Q14 13 10 13Q-4 12 -6 -3')
   dot([-4,3],3.2,skin)
   shape(hair,'M5 -3Q9 -7 12 -4Q9 -5 5 -3M6 0L12 -2Q11 3 9 1L9 0Z')
   line('#99483e',.8,[9,7],[12,7])
  }else{
   shape(skin,'M-11 -4Q-9 12 0 13Q11 10 11 -6Q6 -6 2 -11Q-1 -6 -11 -4')
   for(const j of [-1,1]){
    dot([j*10,1],2,skin)
    line(hair,.85,[j*3,-2],[j*7,-3])
    dot([j*5,1],.94,hair)
   }
   shape('#9a493f','M-3 7Q0 8 3 7Q0 10 -3 7')
   shape('#813d372e','M0 1L-1.6 5H1Z')
  }
  g.restore()
 }
 function torso(hip,s,a=0,profile=true){
  const q=at(s,PI-a,24)
  line(skin,12,s,q)
  g.save();g.translate(...s)
  g.rotate(Math.atan2(s[0]-hip[0],hip[1]-s[1]))
  g.scale(profile?.82:1,Math.hypot(hip[0]-s[0],hip[1]-s[1])/62)
  shape(pants,'M-16 40H16Q24 65 13 71Q0 79 -14 71Q-23 62 -16 40')
  shape(top,'M-24 6Q-24 -3 -7 -6Q0 2 7 -6Q25 -3 24 7L17 31Q15 39 18 48Q0 52 -18 48Q-14 35 -19 22Z')
  shape('#21154432','M-21 5Q-14 27 -6 32L-13 33Q-16 39 -10 49L-18 48Q-15 35 -21 5')
  shape('#ffffff25','M6 27L18 18L16 29Z')
  g.restore()
  if(id!==29)head(q,a,profile)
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
   g.translate(150,150)
  const zoom=[33,34].includes(id)?1.55:id===30?1.85:2.12
   g.scale(zoom,zoom);g.translate(-150,-104)
   line(pants,32,[150,172],[150,230])
   torso([150,172],[150,103],0,false)
   if(id===29){
    dot([150,76],14,hair)
    g.save()
    g.translate(150+4*wave,78)
    g.scale(1-.18*Math.abs(wave),1)
    head([0,0],0,false)
    g.restore()
   }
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
 if(id===27){
  g.translate(150,150);g.scale(1.8,1.8);g.translate(-150,-115)
  torso([115,178],[115,106])
  limb([115,106],[145,109],[177,110],12)
  line(skin,8,[177,110],at([177,110],.75+1.64*p,17))
  return
 }
 if([17,18,19].includes(id)){
  g.translate(150,150)
  const zoom=id===17?2.45:id===18?1.62:1.86
  g.scale(zoom,zoom);g.translate(-150,-108)
  line(pants,32,[150,173],[150,232])
  torso([150,177],[150,106],0,false)
  for(const j of [-1,1]){
   const s=[150+j*19,105]
   if(id===17){
    const a=[s[0],105-11*p]
    line(top,17,[150,105],a)
    limb(a,at(a,.1*j,33),at(a,.1*j,66),11)
   }
   if(id===18)limb(s,[150+j*47,105+7*cos(cycle)],[150+j*(75+3*sin(cycle)),105+15*cos(cycle)],11)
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
 if([3,7,15].includes(id)){
  g.translate(150,162);g.scale(2.05,2.05);g.translate(-150,-119)
  const s=[150,102]
  if(id===15){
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
  dot(hip,16,pants);head(q,1.25+.85*h,true)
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

// Profile portrait in the 288-unit coordinate system of the Chin Tucks card.
// Skull translates independently of the ribcage and the neck joins both.
function portrait(g,id,p,cycle){
 const tuck=id===16?13*p:0
 const nod=id===28?.42*p:0
 const roll=id===0?1:0
 const dx=roll*8*Math.sin(cycle),dy=roll*9*Math.cos(cycle)
 const dark='#222441',light='#323454',skin='#ffb67a',shadow='#d78556'
 const fabric=id===28?'#f17c68':'#784999'
 const paint=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))}
 g.save()
 g.scale(300/288,300/288)
 const x=139-tuck
 paint(skin,`M${x} 88 L${x+31} 95 Q167 139 172 145 L194 167 L177 202 L125 181 Q136 143 ${x} 88`)
 paint(shadow,`M${x} 85 L${x+31} 98 L${x+31} 122 Q${x+12} 120 ${x} 99`)
 paint(skin,'M126 170L150 146L195 168L197 271H142Z')
 paint(fabric,'M126 157Q133 122 169 145L197 169Q220 198 200 215L199 233Q161 242 134 231Z')
 paint(skin,'M143 139Q163 140 194 169L165 152Z')
 paint('#311a5440','M200 215Q184 222 171 212Q194 216 206 205L200 216L199 233L193 234Z')
 paint('#323459','M139 257L198 257L199 295H141Z')
 g.save()
 g.translate(141-tuck,102);g.rotate(nod);g.translate(-141,-102)
 paint(dark,'M116 65C91 41 62 82 79 120Q96 158 75 153Q82 159 90 154C79 171 88 187 106 186C90 172 123 153 119 128C116 105 90 85 116 65')
 paint(light,'M103 63Q73 72 87 115Q98 138 90 148Q108 129 92 99Q90 76 103 63M112 121Q117 143 99 165Q120 147 112 121')
 paint(dark,'M140 115C102 105 94 57 133 42C157 32 182 42 182 71L156 103Z')
 paint(light,'M109 69Q122 34 165 44Q134 44 109 69M111 79Q122 101 142 96Q120 94 111 79')
 paint(skin,'M140 99Q131 101 132 87Q134 74 147 84L152 86L153 77Q163 70 165 57Q169 46 177 53Q185 64 184 76L193 86Q195 90 187 91L188 96L185 99L188 101L186 105Q191 118 180 116Q157 116 147 100Z')
 paint(shadow,'M136 91Q134 79 144 87Q139 85 139 93L143 96Q136 96 136 91M149 100Q161 115 182 116Q158 118 149 100')
 paint(dark,'M166 71Q175 61 182 66L181 68Q175 66 166 71M170 77L182 72L180 76Q180 84 177 81L176 76Z')
 paint('#fff6e4','M171 77L176 76L176 81Z')
 paint('#a0504c','M177 97Q183 98 188 96Q187 101 177 97')
 g.restore()
 g.translate(dx,dy)
 paint('#582e66','M126 155Q137 120 170 151L183 166L167 209L167 258L137 255Z')
 paint(fabric,'M121 173Q122 126 156 138Q183 151 183 184L161 216L129 206Z')
 paint(skin,'M140 289L135 225C133 210 108 160 133 144C157 128 191 162 173 194Q168 200 167 230L165 289Z')
 paint(shadow,'M166 240Q169 202 172 177Q176 194 171 201Z M124 176Q126 192 133 213Q123 195 124 176')
 g.restore()
 g.restore()
}

const fabrics={p:'#744d9f',b:'#2376c4',g:'#26836e',y:'#ffbd37',c:'#f87569',n:'#26395d',o:'#f59038',t:'#13999b'}
const shirts=['pbcgytgo','bcgycggb','pbcgbtgo','gybbpocg','obccgggb','obgcbygg','bgcocbgg','gbboytbg','ccygocgg','cocbgbcb','coggyybg','ybgogbbg','oogg'].join('')
const men=new Set([1,3,5,7,8,10,13,15,17,19,21,25,27,29,31,33,35,42,44,46,49,53,55,57,59,61,63,65,67,68,70,72,74,77,79,81,85,87,89,91,99])
const deep=new Set([4,7,12,17,20,23,32,35,45,47,54,58,60,62,66,71,74,78,80,85,88,92])
const backgrounds=["#D2BBF3", "#9DE1DC", "#FDE7A1", "#FEBCAB", "#A4C9FA", "#F8B8D4", "#B4E4BA", "#CFBCF3", "#FDE7A0", "#9AE1DC", "#FDBEAF", "#9FC9FD", "#D0BCF5", "#B2E5B9", "#F5BAD7", "#FCE6A2", "#D5BBF6", "#97E3E0", "#FDE8A2", "#FCBEB5", "#A9CBFC", "#F9B6DA", "#B3ECC2", "#CFBBF8", "#FDE8A0", "#9AE5E3", "#F8B9CF", "#A4CCFC", "#CFBAF6", "#9FE7E5", "#FBE5A0", "#FBBCB4", "#B4BFF6", "#C7C9D9", "#D3E5B0", "#E2B8D4", "#FCE79E", "#9CE5E4", "#FCBCBB", "#A7CAFB", "#D4BAFA", "#9AE9E3", "#FCE7A1", "#FDBEB5", "#A6CCFC", "#FDB6D8", "#B2ECC6", "#D5BBF9", "#FDE8A0", "#9CE7E3", "#FCB5D6", "#AACEFD", "#D0BCF4", "#94E5E3", "#FBE59B", "#FBBAB5", "#A9CCFC", "#FBB5D8", "#B1EABE", "#CCBAF5", "#FCE69B", "#9DE7D7", "#FCBBD9", "#FDE99D", "#D2BDF7", "#A6E6E7", "#FCE7A3", "#FCBDB7", "#A9D1FC", "#FCB6DB", "#B2ECC9", "#D1C1F8", "#FDE8A4", "#A2E5E7", "#FDB8D7", "#FDE9A6", "#D5BCF3", "#9EE7DF", "#FCE7A4", "#FDC4B8", "#A8D1FC", "#FAB5DC", "#BAECC1", "#D5C1F5", "#FCE7A3", "#A8ECE3", "#FABBD3", "#BEECCC", "#D4BBF6", "#9EEAE5", "#FCE7A2", "#FCBDB6", "#A2D0FC", "#FAB8D7", "#B6ECC0", "#D5BBF7", "#FDE8A2", "#9CE8E3", "#FCB5D4", "#D0F3BD"]

// Illustrated motion: four frames in a 2x2 sprite, cross-faded on the session clock (5 s a cycle),
// so pausing freezes the picture. Ping-pong for out-and-back moves, a loop for circles and alternating moves.
const framesIds=new Set([0,1,5,6,7,10,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48,49,50,51,53,54,55,56,58,59,60,61,62,63,64,66,67,69,70,71,72,73,74,75,76,77,78,79,80,82,83,85,87,88,89,91,92,93,94,95,97,98,99])
const framesLoop=new Set([0,18,41,92,6,34,45,61,62,66,67,71,72,89,29,5,37,98])
function hasFrames(id){return framesIds.has(id)}
function playFrames(slot,id,seconds){
 const order=framesLoop.has(id)?[0,1,2,3]:[0,1,2,3,2,1]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const pos=reduced?0:(seconds%5)/5*order.length
 const k=Math.floor(pos),t=pos-k
 const fade=Math.min(1,Math.max(0,(t-0.3)/0.4))
 const [a,b]=slot.children
 const at=f=>(f%2)*100+'% '+Math.floor(f/2)*100+'%'
 a.style.backgroundPosition=at(order[k])
 b.style.backgroundPosition=at(order[(k+1)%order.length])
 b.style.opacity=fade
}

// Load motion frames before they're needed: the routine's frames when its page opens, and the next exercise's
// while the current one plays. Decoded images stay in memory, so the player never waits on the network.
const framesLoaded={}
function preloadFrames(list){
 for(const id of list)if(hasFrames(id)&&!framesLoaded[id]){
  const img=new Image()
  img.decoding='async'
  img.src='motion/'+id+'.webp'
  framesLoaded[id]=img
 }
}
