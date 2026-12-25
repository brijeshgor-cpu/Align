const main=document.querySelector('main')
const moves=[
['Standing Shoulder Rolls','Relax your arms. Slowly circle both shoulders up, back and down.'],
['Overhead Reach','Reach up as you inhale. Lower your arms as you exhale. Keep your ribs relaxed.'],
['Neck Tilt','Ease one ear toward your shoulder without pulling. Keep both shoulders low.'],
['Cross-body Stretch','Guide one arm across your chest, supporting it above the elbow.'],
['Standing Side Bend','Reach one arm overhead and lean gently to the opposite side. Keep your feet planted.'],
['Side Lunges','Take a wide stance. Shift slowly from side to side, bending one knee over the toes.'],
['March in Place','Lift alternating knees at a comfortable pace. Swing your arms naturally.'],
['Chest Opener','Open your arms wide, then bring them forward. Repeat without arching your back.'],
['Seated Forward Fold','Sit tall with soft knees. Hinge forward from your hips until you feel a gentle stretch.'],
['Low Lunge','Pad your back knee. Keep your torso tall and shift your hips forward slightly.'],
['Cat Stretch','On hands and knees, round your back as you exhale. Return to neutral as you inhale.'],
['Child’s Pose','Kneel and ease your hips toward your heels. Rest your forehead on a cushion if needed.'],
['Knees to Chest','Lie on your back. Gently draw both knees in, holding behind your thighs.'],
['Butterfly Stretch','Sit tall with soles together. Let your knees relax outward without pressing down.'],
['Wall Calf Stretch','Lean against a wall. Keep the back leg straight with its heel on the floor.'],
['Wrist Stretch','Extend one arm palm down. Gently guide the fingers down with your other hand.']]
moves.push(
 ['Chin Tucks','Keep your eyes level. Glide your chin straight back a little, then release.'],
 ['Shoulder Shrugs','Lift both shoulders toward your ears, then slowly relax them down.'],
 ['Arm Circles','Reach out to the sides. Trace small, comfortable circles with your hands.'],
 ['Goalpost Reach','Bend your elbows with palms forward. Slide your arms up and down without arching your back.'],
 ['Heel Raises','Hold a stable support. Lift both heels slowly, then lower with control.'],
 ['Mini Squats','Sit your hips back a little. Keep heels down and knees tracking over toes, then stand tall.'],
 ['Hip Hinges','Soften your knees and push your hips back. Keep a long spine as you tip forward and return.'],
 ['Standing Hamstring Curls','Hold a stable support. Bend one knee, lifting the heel behind you, then lower slowly.'],
 ['Seated Ankle Pumps','Sit tall with legs extended and heels resting down. Point both feet gently, then draw toes toward you.'],
 ['Glute Bridges','Lie on your back, knees bent and feet planted. Squeeze your glutes and lift your hips without arching, then lower.'],
 ['Heel Slides','Lie on your back with knees bent. Slowly slide one heel away along the floor, then draw it back.'],
 ['Wrist Waves','Extend both forearms with palms down. Slowly bend your wrists up and down in a comfortable range.']
)
moves.push(...additions)
const routines=[
['Stand Tall',[0,2,3,1,4,7,15,16]],
['First Light',[6,0,1,4,7,5,20,3,17,18]],
['Head to Toe',[6,0,7,1,4,5,21,22,14,3,15,2,9,10,11,10,9,13,8,12,25,26,24,1]],
['Lights Out',[0,2,3,4,1,13,8,13,10,11,138,129,8,13,24,8,11,26,12,12]],
['Ready to Move',[6,0,7,1,4,18,5,21,156,23,22,155,20,6]],
['Cool Down',[0,3,2,4,14,9,10,11,13,8,126,129]],
['Desk Undo',[16,130,131,163,15,144,27,167]],
['Slow Tide',[6,6,0,7,4,5,14,3,2,15,9,10,11,10,9,13,8,13,8,12,12,10,11,11,13,8,13,8,12,12]],
['Neck',[128,2,16,130,131,132,0,133]],['Shoulders',[3,0,1,7,18,17,135,136,163,165]],['Lower Back',[119,10,11,26,25,129,12]],['Hips',[9,13,121,127,25,26,12]],['Hamstrings',[22,23,126,153,8,24]],['Calves',[6,14,152,20,151,153,24]],['Chest',[7,0,19,135,137,136,138,1,164]],['Wrists',[143,15,27,144,145,41,146]]]
const icons={
Explore:'M12 2a10 10 0 1 0 .01 0M16 8l-2.5 5.5L8 16l2.5-5.5Z',
Custom:'M12 2a10 10 0 1 0 .01 0M7 12h10M12 7v10',
Saved:'M12 21L3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z',
Activity:'M4 20v-6M12 20V4M20 20V9',
Home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
Search:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',Back:'M15 5l-7 7 7 7',Next:'M9 5l7 7-7 7',Close:'M5 5l14 14M19 5L5 19',Pause:'M8 5v14M16 5v14',Play:'M6 4l13 8-13 8Z',Streak:'M11 2Q12 10 16 11L18 7C29 27 -4 27 5 10Q7 6 11 2Z'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
function art(i){
 if(hasVideo(i))return stillArt(i)
 return '<i class="art"></i>'
}
const btn=(k,action,cls='round')=>'<button class="'+cls+'" aria-label="'+k+'" onclick="'+action+'">'+icon(k)+'</button>'
const ids=routines.map((_,i)=>i)
const singleStart=routines.length
moves.forEach(([name],i)=>routines.push([name,[i]]))
const singles=moves.map((_,i)=>singleStart+i)
// Keep area sessions out of the numeric range reserved for individual exercises.
extraSessions.forEach((session,i)=>{
 ids.push(1000+i)
 routines[1000+i]=session
})
routines[2000]=['Running',running]
routines[2001]=['Strength Warm Up',[6,0,18,19,155,22,21,156,58,56,20,5,67,6]]
routines[2002]=['Recovery',[0,3,14,52,151,9,10,11,126,68,24,129,12]]
routines[2003]=['Unwind',[28,2,30,4,84,87,11,133,129,12]]
// v30: a 3-minute standing wake-up, gentle to energising. Always 30 s a move so it stays 3 minutes; one tap from Home.
const WAKE_ID=2004
routines[WAKE_ID]=['Wake Up',[1,0,29,4,22,6]]
// v31: its evening partner, 3 calm minutes ending lying down (can be done on the bed).
const SLEEP_ID=2005
routines[SLEEP_ID]=['Sleep Ready',[2,90,84,13,11,12]]
// v43: short routines on the Home carousel (owner asked for Desk Stretch and Tech Neck; Lower Back Relief and Tight
// Hips added for desk days). Each runs standing → seated → floor.
const DESK_ID=2006,NECK_ID=2007,BACK_ID=2008,HIPS_ID=2009
// v68: one line on the day's lead card saying why it's worth doing
const leadWhy={0:'Good for posture after sitting',2:'A full-body reset, top to bottom',2006:'A break from sitting at a desk',2007:'Eases a stiff neck from screens',2008:'Gentle relief for a tight lower back',2009:'Opens hips that sit all day',2010:'Every move done in your chair',2011:'Builds steadiness and helps prevent falls',2012:'Undoes the hunch from screens and sitting',2013:'Eases wrists after typing and phone use',2014:'A flowing yoga start to the day',2015:'Calm moves you can do on the bed or floor',2016:'Keeps legs strong, all from a chair',2020:'Two minutes without leaving your chair',2021:'Two minutes on your feet',2022:'Two minutes on the floor or bed',2023:'Two minutes for a screen-tired neck and wrists',2024:'Two minutes to wake up your body',2025:'Two minutes while the kettle boils',2026:'Two minutes before you get up',2027:'Two minutes to open your hips',2028:'Two minutes for a stiff back',2002:'Helps you recover after exercise',2001:'Gets you ready before a workout',2003:'A slow wind-down for the evening',1:'Gets your whole body moving',3:'Long, slow stretches before bed',4:'Warms you up before activity',5:'Eases muscles after exercise',6:'Undoes a morning hunched at a screen',7:'A long, gentle session for a slow day',9:'Loosens tight shoulders',10:'Eases a stiff lower back',1000:'Opens up the upper back'}
routines[DESK_ID]=['Desk Stretch',[17,3,135,31,15,144,51,47,101]]
routines[NECK_ID]=['Tech Neck',[128,16,130,131,132,29,168,167,164]]
routines[BACK_ID]=['Lower Back Relief',[22,10,76,11,25,68,129,12]]
routines[HIPS_ID]=['Tight Hips',[100,101,13,9,117,113,11]]
// v87 (owner): a whole routine in the chair, head to hips, from the v85–v86 seated moves; a Home lead card.
const CHAIR_ID=2010
routines[CHAIR_ID]=['Seated Stretch',[128,125,163,164,119,118,170,120,124,122,121,123]]
// v91 (owner): standing balance, from easiest to hardest, using the v89 balance moves. In the Home carousel (not a lead).
const BAL_ID=2011
routines[BAL_ID]=['Steady Balance',[6,158,159,64,65,160,100,105,110]]
// v53 (owner): seven lead routines, one per day, each once a week (Monday to Sunday) in a new random order every week;
// the lead is always the carousel's first card. First Light and Lights Out stay in the carousel but don't lead (their
// times are covered by Wake Up and Sleep Ready). The rest of the carousel is reshuffled daily; routines done today go last.
const LEADS=[0,2,DESK_ID,NECK_ID,BACK_ID,HIPS_ID,CHAIR_ID,2002,2001,2003] // v55: + Strength Warm Up, Unwind; v87: + Seated Stretch; a week uses 7 of the 10
// v92: routines built from the new exercises
const POSTURE_ID=2012,WRIST_ID=2013,FLOW_ID=2014,BEDFLOOR_ID=2015,CHAIRSTR_ID=2016
routines[POSTURE_ID]=['Posture Fix',[16,130,135,137,32,19,140,134,133]]
routines[WRIST_ID]=['Wrists & Forearms',[143,41,144,145,15,27,36,146]]
routines[FLOW_ID]=['Morning Flow',[154,157,155,126,114,127,129,11]]
routines[BEDFLOOR_ID]=['Bedtime Floor',[133,138,12,129,13,69,11]]
routines[CHAIRSTR_ID]=['Chair Strength',[46,45,162,161,149,44,48,49,142]]
// Build 137 (owner): twelve themed routines from existing exercises, so Home's "Today's picks" has 35+ calm routines for
// a week without repeats. Each is calm enough for any time of day.
const NEW_THEMES=[[2040,'At the Wall',[14,57,135,136,140,55,56],'Every move uses a wall: no mat needed'],
 [2041,'Side Body',[1,4,57,34,3,31],'Lengthens the sides of your body'],
 [2042,'Spine Flow',[10,116,115,76,81,11,129],'Gently moves your back in every direction'],
 [2043,'Breathe Easy',[7,1,137,30,4,19],'Opens your chest so breathing feels easier'],
 [2044,'Sofa Stretch',[163,128,118,122,101,47,92],'All from a seat: the sofa is fine'],
 [2045,'After Gardening',[22,157,4,15,144,52,7],'Eases back, wrists and legs after bending and digging'],
 [2046,'Standing Desk',[0,22,14,106,52,59,20],'For legs and back after standing to work'],
 [2047,'Video Call Reset',[16,17,168,120,49,48,36],'Small seated moves, fine on camera'],
 [2048,'Lift & Carry Relief',[22,32,135,10,25,11],'For backs that lift children, shopping or boxes'],
 [2049,'Easy Full Body',[0,128,4,22,52,14],'Six gentle standing moves, head to calves'],
 [2050,'After Driving',[118,121,16,7,52,106,22],'Undoes a long drive: start in the seat, finish standing'],
 [2051,'Chair Shoulders',[163,164,165,169,167,125],'Shoulders and upper back, all from a chair']]
NEW_THEMES.forEach(([id,name,list,why])=>{routines[id]=[name,list];leadWhy[id]=why})
// build 139 (owner): Everyday life grows to 50 routines in four groups (At home, Work days, Out & about, Feel better), all
// calm and fine at any time of day, so they join Today's picks. Explore shows the groups with a picker, like Sports.
const MORE_LIFE=[[2052,'While Dinner Cooks',[0,52,14,20,59,157,100],'Stretch at the counter while it cooks'],
 [2053,'After Housework',[157,22,137,3,4,52,106],'Eases back and shoulders after hoovering and tidying'],
 [2054,'Laundry Day',[1,34,22,157,32,7],'For lots of bending down and reaching up'],
 [2055,'After DIY',[18,3,128,15,145,144,41],'Hands, wrists and shoulders after a job round the house'],
 [2056,'Floor Play',[13,11,10,129,12,25],'For time on the floor with children: hips and back'],
 [2057,'Ad Break',[166,120,118,122,48,49,92],'Seated moves from the sofa, one per ad break'],
 [2058,'Gaming Break',[16,163,145,144,36,118,121],'Hands, neck and hips after a long session'],
 [2059,'Rainy Day In',[1,4,7,22,21,20,52],'Stuck indoors? A gentle stand-up for the whole body'],
 [2060,'After Ironing',[0,17,2,135,22,14],'Neck and shoulders after standing over the board'],
 [2061,'Before Gardening',[0,18,22,157,52,100],'Warms back and legs before digging and weeding'],
 [2062,'Between Meetings',[16,163,118,46,1,4],'From chair to standing before the next call'],
 [2063,'Long Phone Call',[20,59,14,100,22,54],'Legs only: your hands stay free for the phone'],
 [2064,'Laptop on the Sofa',[16,131,170,164,118,121],'Undoes looking down at a laptop on your lap'],
 [2065,'After Typing',[27,43,36,145,144,35,31],'Fingers, wrists and forearms after a lot of typing'],
 [2066,'Before You Present',[30,7,0,17,1,20],'Loosens shoulders and steadies your breathing'],
 [2067,'Deadline Calm',[128,125,163,164,120,118],'Neck and shoulders, where stress collects'],
 [2068,'After the Commute',[0,52,14,106,22,7],'Legs and back after the train, bus or car'],
 [2069,'Meeting Room',[24,48,49,161,162,168,16],'Small moves under the table nobody will notice'],
 [2070,'On Your Feet All Day',[14,106,55,52,22,4],'For a shift on your feet: calves, ankles and back'],
 [2071,'Mouse Arm',[165,141,169,145,144,43],'For the arm that holds the mouse all day'],
 [2072,'After Shopping',[17,0,32,15,22,7],'Shoulders and hands after carrying bags'],
 [2073,'In the Queue',[20,59,17,16,32,30],'Small standing moves nobody will notice'],
 [2074,'Park Bench',[166,120,118,101,47,92],'Seated stretches for a bench on your walk'],
 [2075,'After a Day Out',[14,106,52,92,93,95],'Tired legs and feet after sightseeing'],
 [2076,'New Parent',[32,135,7,22,157,17,1],'For backs and shoulders that carry a baby'],
 [2077,'Before a Long Drive',[0,22,52,14,7,4],'Loosen up before hours in the car'],
 [2078,'Gig & Match Day',[14,106,22,4,20,0],'Legs and back after standing in a crowd'],
 [2079,'Waiting Room',[24,48,49,16,163,118],'Quiet seated moves while you wait'],
 [2080,'Pushing a Buggy',[7,135,22,52,14,15],'Opens chest and wrists after pushing a buggy'],
 [2081,'One-Shoulder Bag',[17,0,128,3,4,32],'Evens out your shoulders after a bag on one side'],
 [2082,'Calm Down',[30,7,128,11,12,129],'Slow moves and long breaths when you feel wound up'],
 [2083,'Clear Your Head',[1,34,4,157,22,7],'Big, easy movement to reset your focus'],
 [2084,'Heavy Legs',[12,70,26,71,92,24],'Gentle leg moves lying down for tired, heavy legs'],
 [2085,'Tired Feet',[92,93,94,95,96,98,14],'Ankles, toes and soles after a lot of walking'],
 [2086,'After a Nap',[133,26,12,129,10,11],'Wakes the body gently after a lie-down'],
 [2087,'Gentle Chair',[163,166,120,118,44,24,48],'All seated and slow: an easy place to start'],
 [2088,'Open Up',[16,135,19,33,32,7],'Brings your shoulders back after a hunched day'],
 [2089,'Reach & Lift',[1,34,33,19,18,20],'Big, easy reaching moves to wake you up a bit']]
MORE_LIFE.forEach(([id,name,list,why])=>{routines[id]=[name,list];leadWhy[id]=why})
// build 146: Hamstrings had no routine besides its area one and Morning Flow (morning only), so What feels tight? had nothing to suggest
routines[2090]=['Tight Hamstrings',[22,23,47,123,8,69,153]];leadWhy[2090]='Back of the legs: standing, then a chair, then the floor'
// build 149 (owner): more routines for the tight spots with the fewest, so What feels tight? has more to rotate
const TIGHT_MORE=[[2091,'Hamstrings at Your Desk',[53,22,154,23,123,47],'Back of the legs without getting on the floor',123],
 [2092,'Hamstrings on the Floor',[69,70,8,85,126,153],'Slow hamstring stretches lying and sitting down',69],
 [2093,'Hamstring Strength',[23,110,155,82,109,70],'Strong hamstrings stay supple: gentle strength moves',109],
 [2094,'Loose Legs Flow',[154,155,126,114,85,8],'A flowing sequence for the backs of the legs',126],
 [2095,'Desk Hips',[22,100,121,122,101,150],'Opens hips that sit all day, mostly from your chair',101],
 [2096,'Hip Openers on the Floor',[76,113,127,13,147,68,129],'Deeper hip stretches on a mat or rug',113],
 [2097,'Phone Hands',[36,37,39,38,27,144,15],'Fingers, thumbs and wrists after a lot of scrolling',37],
 [2098,'Wrist Warm-up',[38,41,40,43,143,145,146],'Readies the wrists for push-ups, yoga or the gym',41]]
TIGHT_MORE.forEach(([id,name,list,why])=>{routines[id]=[name,list];leadWhy[id]=why})
// build 158 (owner): balance routines for Posture & balance (there was only Steady Balance); standing moves near a chair first
const BALANCE_MORE=[[2099,'Chair-Supported Balance',[20,59,53,60,64,65,46],'Hold the back of a chair: steadier legs and ankles',65],
 [2100,'Steady Feet',[55,20,158,159,98,92,96],'Ankles and feet that keep you upright',158],
 [2101,'Balance Builder',[6,65,105,160,110,100,77],'A step up once the easy ones feel steady',160],
 [2102,'Up From the Chair',[21,20,54,60,46,44,162],'Legs that get you out of a chair with ease',46]]
BALANCE_MORE.forEach(([id,name,list,why])=>{routines[id]=[name,list];leadWhy[id]=why})
// build 172 (owner): more 2-minute routines, four 30-second moves done in one place
const TWO_MORE=[[2103,'Out of Bed',[34,4,157,20],'Two minutes standing by the bed to switch on',34],
 [2104,'While the Kettle Boils',[55,7,22,0],'Loosen up while you wait for the kettle',7],
 [2105,'Morning Floor Wake',[12,129,10,11],'Ease a stiff back awake on the floor',10],
 [2106,'Wake Up at Your Desk',[166,118,45,119],'A seated start before the first email',118],
 [2107,'Quick Spark',[62,67,18,21],'Get the heart going in two minutes',62],
 [2108,'Afternoon Lift',[6,34,61,20],'Beat the 3pm dip on your feet',61],
 [2109,'Chair Charge',[45,46,167,166],'Perk up tired legs without leaving the chair',46],
 [2110,'Shake Off the Slump',[53,0,64,156],'Loose limbs and a lighter head',156],
 [2111,'Two-Minute Unwind',[11,12,129,13],'Slow down on the floor after a long day',11],
 [2112,'Slow Breath Chair',[164,120,50,170],'Breathe out the day in your chair',50],
 [2113,'Before Bed',[13,69,129,12],'Settle your body for sleep',129],
 [2114,'Typing Hands',[36,39,41,144],'Fingers and wrists after a lot of typing',144],
 [2115,'Meeting Gap',[16,165,167,118],'Reset your neck and shoulders between calls',167],
 [2116,'Long Call Stretch',[7,57,4,22],'Stand up while you listen in',7],
 [2117,'Neck Break',[29,28,168,169],'Ease the neck after staring at a screen',168],
 [2118,'Commercial Break',[52,63,4,100],'Up off the sofa till the show comes back',63],
 [2119,'Couch Hips',[101,121,122,124],'Hips that have sat too long',101],
 [2120,'Doorway Pause',[135,14,56,57],'A wall or doorway is all you need',135],
 [2121,'Low Back Easer',[76,25,77,11],'Gentle floor moves for an achy lower back',25],
 [2122,'Stiff Neck Fix',[130,131,132,16],'Seated relief for a stiff neck',131],
 [2123,'Stand Up Straight',[33,19,32,65],'Undo the slouch: shoulders back, stand tall',33],
 [2124,'Before a Walk',[55,53,23,20],'Ready the legs before you head out',53]]
TWO_MORE.forEach(([id,name,list,why])=>{routines[id]=[name,list];leadWhy[id]=why})
const LIFE=[['At home',[2044,2045,2040,2052,2053,2054,2055,2056,2057,2058,2059,2060,2061]],
 ['Work days',[2046,2047,2051,2062,2063,2064,2065,2066,2067,2068,2069,2070,2071]],
 ['Out & about',[2050,2048,2072,2073,2074,2075,2076,2077,2078,2079,2080,2081]],
 ['Feel better',[2049,2043,2041,2042,2082,2083,2084,2085,2086,2087,2088,2089]]]
// v93 (owner): the app's niche is short bursts in a busy day. 2-minute breaks, each done in one place (chair, standing, floor),
// on Home ("Got 2 minutes?") and first in Explore. Four moves at 30 s = 2 min.
const BREAKS=[[2020,'Chair Break','At my desk',[128,118,119,101]],[2021,'Standing Break','Standing',[0,7,4,22]],[2022,'Floor Break','On the floor',[10,11,129,12]],
 [2023,'Screen Break','Neck & wrists',[16,131,144,145]],[2024,'Energy Boost','Need energy',[6,18,156,62]],[2025,'Kitchen Counter','Kettle’s on',[52,14,100,157]],
 // v95 (owner): more floor-only breaks; in Explore and the Where are you? filter, not Home's chips (it keeps six)
 [2026,'Wake Up in Bed','In bed',[133,26,12,129]],[2027,'Floor Hips','Hips on the floor',[13,113,127,147]],[2028,'Floor Back','Back on the floor',[81,76,25,68]]]
const HOME_BREAKS=BREAKS.slice(0,6)
BREAKS.forEach(([id,name,,list])=>{routines[id]=[name,list]})
// v94 (owner): one break suggested for the time of day (Assumption: mornings want energy, working hours a chair, evenings the floor;
// weekends standing), and a different one offered when a break finishes so short bursts can add up.
function breakNow(d=new Date()){const h=d.getHours(),wk=d.getDay()%6===0;return h>=5&&h<11?2024:h>=17||h<5?2022:wk?2021:h>=14?2023:2020}
// v101 (owner): three breaks a day to swipe between: the one for the time of day first, then two others picked at random
// but fixed for the day (seeded by the date, so they don't reshuffle on every visit).
function breakPicks(d=new Date()){
 const now=breakNow(d),rest=BREAKS.map(b=>b[0]).filter(id=>id!==now&&!(id===2026&&d.getHours()>=11)) // Wake Up in Bed only in the morning
 let h=d.getFullYear()*372+d.getMonth()*31+d.getDate();const rnd=()=>(h=(h*1103515245+12345)%2147483648)/2147483648
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
 return [now,rest[0],rest[1]]
}
const BREAK_NEXT={2020:2023,2023:2020,2021:2025,2025:2024,2024:2021,2022:2027,2027:2028,2028:2022,2026:2022}
// v94: where a routine is done, for the Explore filter
const POS_OPTS=[['Any',''],['Chair',' · In a chair'],['Standing',' · Standing'],['Floor',' · On the floor']]
let posPick=+localStorage.getItem('align.pos')||0
function posSet(i){posPick=i;localStorage.setItem('align.pos',i);track('tap','pos:'+POS_OPTS[i][0]);results()}
// v102 (owner): a theme for each day of the week. The day's routines come first, led by a different one each week (the
// theme's list rotates by week number); the rest of the carousel is a daily shuffle of everything else. Unwind still only
// leads in the evening. LEADS and weekLeads are kept for reference but no longer pick the lead.
const THEMES=[ // Monday … Sunday
 ['Desk reset',[DESK_ID,CHAIR_ID,POSTURE_ID,NECK_ID,WRIST_ID,6]],
 ['Neck & shoulders',[NECK_ID,0,POSTURE_ID,6,9]],
 ['Hips & lower back',[HIPS_ID,BACK_ID,FLOW_ID,CHAIRSTR_ID,10]],
 ['Upper body & posture',[0,POSTURE_ID,WRIST_ID,CHAIR_ID,1000]],
 ['Energy & strength',[2001,1,BAL_ID,CHAIRSTR_ID,4]],
 ['Longer full body',[2,FLOW_ID,7,5]],
 ['Recover & unwind',[2002,2003,BEDFLOOR_ID,3,5]]
]
const deckIds=[...new Set([...LEADS,1,3,BAL_ID,...THEMES.flatMap(t=>t[1])])]
function dayTheme(d=new Date()){return THEMES[(dayNum(d)+3)%7]}
function seededShuffle(list,seed){let a=seed*2654435761>>>0;const r=()=>(a=a+0x6D2B79F5>>>0,((a^a>>>15)*(a|1)>>>0)/4294967296),l=[...list];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
const dayNum=d=>Math.floor((+d-d.getTimezoneOffset()*6e4)/864e5) // local days since 1 Jan 1970 (a Thursday)
function weekLeads(w){ // Monday … Sunday of week w; Monday never repeats the previous Sunday
 const l=seededShuffle(LEADS,w*7919+17),prev=seededShuffle(LEADS,(w-1)*7919+17)
 if(l[0]===prev[6])[l[0],l[1]]=[l[1],l[0]]
 return l // [0..6] Monday … Sunday, [7] and [8] the week's spares
}
const UNWIND_ID=2003
// Build 126 (owner): morning routines only in the morning (4am–noon), bedtime routines only in the evening (6pm–4am),
// everywhere on Home (main card, More for today, the day's lead).
const MORNING_IDS=[2004,FLOW_ID,1,2026],EVENING_IDS=[2005,UNWIND_ID,BEDFLOOR_ID,3]
const slotOf=(h=new Date().getHours())=>h>=4&&h<12?'morning':h>=18||h<4?'evening':'day'
const offHours=(id,h=new Date().getHours())=>MORNING_IDS.includes(id)&&slotOf(h)!=='morning'||EVENING_IDS.includes(id)&&slotOf(h)!=='evening'
function deckOrder(d=new Date()){
 const n=dayNum(d),w=Math.floor((n+3)/7),h=d.getHours(),list=THEMES[(n+3)%7][1],k=w%list.length
 let theme=[...list.slice(k),...list.slice(0,k)]
 // v56 (owner): Unwind leads only in the evening (6pm–4am); in the day it moves behind the next routine of the theme.
 // v102: likewise Morning Flow only leads before noon.
 // build 126: every routine of the wrong time of day moves behind the others (it used to be only the first)
 theme=[...theme.filter(i=>!offHours(i,h)),...theme.filter(i=>offHours(i,h))]
 return [...theme,...seededShuffle(deckIds.filter(i=>!theme.includes(i)),n)]
}
// v57 (owner): the date back above the header, e.g. "Wednesday 16th December".
function longDate(d=new Date()){const n=d.getDate(),o=n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th';return d.toLocaleDateString('en-GB',{weekday:'long'})+' '+n+o+' '+d.toLocaleDateString('en-GB',{month:'long'})}
// v61: owner-only testing tools stay hidden unless turned on: tap the version line 5 times within 3 s (or open the site
// with ?dev=1; ?dev=0 turns them off). Stored in 'align.dev' on this device only; never synced, and usage isn't counted
// while on. Removed in build 108, back in build 111 (owner, to test the welcome screen): Reset score, Show welcome again.
const devMode=()=>localStorage.getItem('align.dev')==='1'
{const q=new URLSearchParams(location.search).get('dev');if(q!==null)localStorage.setItem('align.dev',q==='1'?'1':'0')}
let devTaps=[]
function devTap(){const t=Date.now();devTaps=[...devTaps.filter(x=>t-x<3000),t];if(devTaps.length<5)return;devTaps=[];localStorage.setItem('align.dev',devMode()?'0':'1');alert('Testing tools '+(devMode()?'on':'off'));show()}
// v67 (owner): the logo's figure does a side stretch (reach up, bend left, centre, bend right, rest; 3.5 s): once when
// the app opens (or comes back after a minute away) and on a tap. Off with Animations off or Reduce Motion (animate()).
function logoPose(t){
 const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x))),seg=(a,b)=>ease((t-a)/(b-a))
 const up=seg(.05,.2)-seg(.84,.98),bend=-15*(seg(.22,.37)-seg(.41,.53))+15*(seg(.53,.67)-seg(.71,.83))
 const spread=44-18*up,lift=1.2*up,r=d=>d*Math.PI/180,wy=50-lift*.4,f=n=>n.toFixed(2)
 const along=(len,ang)=>[32+len*Math.sin(r(ang)),wy-len*Math.cos(r(ang))]
 const [sx,sy]=along(9+lift,bend),[cx,cy]=along(9+lift+19.5,bend*1.15),arm=a=>[sx+16.6*Math.sin(r(a)),sy-16.6*Math.cos(r(a))]
 const [lx,ly]=arm(bend*1.5-spread),[rx,ry]=arm(bend*1.5+spread)
 return {cx:f(cx),cy:f(cy),d:`M32 60L32 ${f(wy)}L${f(sx)} ${f(sy)}M${f(sx)} ${f(sy)}L${f(lx)} ${f(ly)}M${f(sx)} ${f(sy)}L${f(rx)} ${f(ry)}`}
}
function logoSvg(){const p=logoPose(0);return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 60V31a23 23 0 0 1 46 0v29" style="fill:none;stroke:#E07A5F;stroke-width:6.5;stroke-linecap:round"/><circle class="lh" cx="${p.cx}" cy="${p.cy}" r="5.5" style="fill:#3BA99B;stroke:none"/><path class="lb" d="${p.d}" style="fill:none;stroke:#3BA99B;stroke-width:5.5;stroke-linecap:round;stroke-linejoin:round"/></svg>`}
let logoRun=0,logoPlayed=false,hiddenAt=0
function stretchLogo(){
 if(typeof animate==='function'&&!animate())return
 const run=++logoRun,t0=performance.now()
 const frame=now=>{
  if(run!==logoRun)return
  const svg=document.querySelector('.brand .logo svg');if(!svg)return
  const t=Math.min(1,(now-t0)/3500),p=logoPose(t)
  const h=svg.querySelector('.lh'),b=svg.querySelector('.lb');h.setAttribute('cx',p.cx);h.setAttribute('cy',p.cy);b.setAttribute('d',p.d)
  if(t<1)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function logoOnOpen(){if(!logoPlayed&&document.querySelector('.brand .logo')){logoPlayed=true;setTimeout(stretchLogo,350)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>6e4){logoPlayed=false;if(page===0)logoOnOpen()}})
const doneToday=()=>new Set(historyLog.filter(x=>day(new Date(x.date))===day(new Date())).map(x=>x.id))
const read=k=>JSON.parse(localStorage.getItem('align.'+k)||'[]')
let saved=read('saved'),historyLog=read('sessions'),page=0,current=0,slide=0
const day=d=>d.toDateString()
function streak(){
 let d=new Date(),n=0
 const days=new Set(historyLog.map(x=>day(new Date(x.date))))
 if(!days.has(day(d))) d.setDate(d.getDate()-1)
 while(days.has(day(d))){n++;d.setDate(d.getDate()-1)}
 return n
}
// v93: say where a routine is done when every move fits one place (seated moves can also be done standing, so chair wins)
function posTag(list){const P=choices.Position,all=k=>list.length&&list.every(m=>P[k].includes(m));return all('Seated')?' · In a chair':all('Standing')?' · Standing':all('Floor')?' · On the floor':''}
const covers={2099:65,2100:158,2101:160,2102:46,2091:123,2092:69,2093:109,2094:126,2095:101,2096:113,2097:37,2098:41,2090:47,2052:52,2053:157,2054:34,2055:145,2056:13,2057:120,2058:145,2059:1,2060:135,2061:22,2062:46,2063:100,2064:170,2065:36,2066:30,2067:125,2068:106,2069:161,2070:55,2071:141,2072:32,2073:20,2074:101,2075:93,2076:135,2077:22,2078:4,2079:24,2080:7,2081:3,2082:11,2083:34,2084:70,2085:94,2086:129,2087:166,2088:19,2089:33,2040:57,2041:4,2042:116,2043:7,2044:118,2045:22,2046:14,2047:16,2048:10,2049:0,2050:121,2051:164,2026:133,2027:127,2028:81,2020:118,2021:7,2022:129,2023:144,2024:156,2025:52,2016:46,2015:138,2014:154,2013:144,2012:135,2011:160,2010:118,2004:1,2005:11,2006:51,2007:16,2008:10,2009:117,0:0,1:1,2:5,3:12,4:18,5:14,6:16,7:8,1009:44,2000:6,2001:21,2002:11,2003:84}
TWO_MORE.forEach(x=>covers[x[0]]=x[4])
function rows(list,exercise=false,play=false){
 return list.map((i,k)=>{
 const [name,data]=exercise?moves[i]:routines[i]
 const tag=exercise?'div':'button'
 return '<'+tag+(exercise?' role="button" tabindex="0" aria-label="About '+name+'" onclick="info('+i+')"':' onclick="detail('+i+')"')+' class="row'+(exercise?' tapx':'')+'"><div class="thumb">'+art(exercise?i:(covers[i]??data[0]))+'</div><span>'+name+(exercise?'':plusTag(i))+(exercise?'<small data-k="'+k+'">'+stepSeconds(list,k)+' sec':'<small>'+timeText(Math.max(60,Math.round(routineSeconds(data,custom.find(r=>r.id===i)?.seconds||defaultSeconds())/60)*60))+posTag(data))+'</small></span>'+(exercise?btn('Saved','event.stopPropagation();save('+(singleStart+i)+')',saved.includes(singleStart+i)?'round marked':'round'):play?'<span class="rplay" role="button" aria-label="Start '+name+'" onclick="event.stopPropagation();detail('+i+');start()">Start</span>':icon('Next'))+'</'+tag+'>'
 }).join('')
}
function home(){
 return '<p class="hdate"><span>'+longDate()+'</span><button class="qhelp" aria-label="How Align works" onclick="helpGuide()">?</button></p><header class="home"><h1 class="brand"><button class="logo" aria-label="Align logo" onclick="stretchLogo()">'+logoSvg()+'</button>Align<span class="tagline">Move well.<br>Feel aligned.</span></h1>'+statusPill()+'</header>'+greetLine()+quoteLine()+homeGoal()+homeHero()+homePicks()+homeNudge()+homeMore()+homeSpots()
}
// R5: routines grouped by goal; sports have their own section with a picker (addSports adds them).
const collections=[
 ['Got 2 minutes?',BREAKS.map(b=>b[0])],
 ['Start your day',[WAKE_ID,1,FLOW_ID,2]],
 ['At your desk',[DESK_ID,CHAIR_ID,NECK_ID,POSTURE_ID,WRIST_ID,BACK_ID,HIPS_ID,6,0,CHAIRSTR_ID,1009]],
 ['Before & after exercise',[4,5,2001,BAL_ID,2093,2098]],
 ['Tight spots',[2090,2091,2092,2094,2095,2096,2097]],
 ['Wind down & recover',[SLEEP_ID,3,BEDFLOOR_ID,2003,2002,7]],
 ...LIFE
]
const lifeNames=LIFE.map(l=>l[0])
let lifePick=localStorage.getItem('align.life')||lifeNames[0]
let sportPick=localStorage.getItem('align.sport')||'Running'
// build 158 (owner): Explore → Routines is three picks, What for? / How long? / Where?, with the list underneath, shortest
// first. Categories are what people come for, not the app's old lists; a routine can be in more than one.
const WF_ICON={All:'<path d="M12 3l2 6 6 .5-4.6 4 1.5 6.5L12 17l-4.9 3 1.5-6.5L4 9.5 10 9z"/>',Wake:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
 Desk:'<path d="M3 9h18M5 9v10M19 9v10M9 5h6v4H9z"/>',Aches:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',Energy:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
 Calm:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',Sport:'<path d="M4 10v4M20 10v4M7 8v8M17 8v8M7 12h10"/>',Posture:'<circle cx="12" cy="4" r="2"/><path d="M12 6v8M8 9h8M12 14l-3 6M12 14l3 6"/>',
 Home:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>'}
const WF_EXTRA={Wake:['Out of Bed','While the Kettle Boils','Morning Floor Wake','Wake Up at Your Desk','Wake Up in Bed','Two minutes to wake up your body'],Aches:['Low Back Easer','Stiff Neck Fix','Floor Back','Floor Hips','Tech Neck','Wrists & Forearms','Lower Back Relief','Tight Hips','After Gardening','After Housework','Lift & Carry Relief','Mouse Arm','After DIY','Heavy Legs','Tired Feet','After Driving','Spine Flow'],
 Energy:['Quick Spark','Afternoon Lift','Chair Charge','Shake Off the Slump','Side Body','Energy Boost','Clear Your Head','Reach & Lift','After a Nap','Standing Break','Wake Up','Ready to Move'],Calm:['Two-Minute Unwind','Slow Breath Chair','Before Bed','Floor Break','Breathe Easy','Calm Down','Unwind','Deadline Calm','Before You Present','Gentle Chair','Slow Tide','Easy Full Body'],
 Desk:['Typing Hands','Meeting Gap','Long Call Stretch','Neck Break','Wake Up at Your Desk'],Home:['Commercial Break','Couch Hips','Doorway Pause','Before a Walk','While the Kettle Boils'],
 Posture:['Stand Up Straight','Posture Fix','Stand Tall','Open Up','Desk Undo','Steady Balance','Chair-Supported Balance','Steady Feet','Balance Builder','Up From the Chair','Chair Strength']}
const WF_NAMES=[['All','All'],['Wake','Wake up'],['Desk','Desk & work'],['Aches','Aches & stiffness'],['Energy','Energy boost'],['Calm','Calm & sleep'],['Sport','Exercise & sport'],['Posture','Posture & balance'],['Home','Home & on the go']]
const WF_LENS=[['Any',()=>true],['2 min',m=>m<=2],['Up to 5',m=>m<=5],['5–10',m=>m>5&&m<=10],['10+',m=>m>10]]
const WF_PLACES=[['Any',''],['Sitting',' · In a chair'],['Standing',' · Standing'],['Floor',' · On the floor']]
const WF_PICON={Sitting:'<path d="M7 4h10v8H7zM6 12h12M8 12v8M16 12v8"/>',Standing:'<circle cx="12" cy="4" r="2"/><path d="M12 6v7M8 9h8M12 13l-3 7M12 13l3 7"/>',Floor:'<circle cx="5" cy="13" r="2"/><path d="M7 14h12M3 18h18M9 14l3-3h4"/>',Any:'<path d="M4 7h11l-3-3M15 7l-3 3M20 17H9l3-3M9 17l3 3"/>'}
let WF=(()=>{try{const w={g:'All',t:'Any',p:'Any',s:'All',...JSON.parse(localStorage.getItem('align.wf')||'{}')};if(!WF_PLACES.some(x=>x[0]===w.p))w.p='Any';return w}catch{return {g:'All',t:'Any',p:'Any',s:'All'}}})()
let WF_CACHE=null
function wfCats(){
 if(WF_CACHE)return WF_CACHE
 const col=t=>collections.find(c=>c[0]===t)?.[1]||[],byName={};routines.forEach((r,id)=>{if(r&&!(r[0] in byName))byName[r[0]]=id})
 const ex=k=>(WF_EXTRA[k]||[]).map(n=>byName[n]??Object.keys(leadWhy).map(Number).find(id=>leadWhy[id]===n)).filter(id=>id!=null)
 const sportNames=sports.map(x=>x[0]).filter(n=>n!=='Travel')
 const C={Wake:[...col('Start your day'),...ex('Wake')],Desk:[...col('At your desk'),...col('Work days'),2020,2023,...ex('Desk')],Aches:[...col('Tight spots'),...ex('Aches')],Energy:ex('Energy'),
  Calm:[...col('Wind down & recover'),...ex('Calm')],Sport:[...col('Before & after exercise'),...sportNames.flatMap(col)],Posture:ex('Posture'),Home:[...col('At home'),...col('Out & about'),...col('Travel'),2025,...ex('Home')]}
 for(const k in C)C[k]=[...new Set(C[k])].filter(id=>routines[id])
 C.All=[...new Set([...collections.flatMap(c=>c[1]),...Object.values(C).flat()])].filter(id=>routines[id])
 return WF_CACHE=C
}
const wfMins=id=>Math.max(60,Math.round(routineSeconds(routines[id][1],defaultSeconds())/60)*60)/60
const wfPlace=id=>posTag(routines[id][1])||'mixed'
function wfSet(k,v){WF[k]=WF[k]===v&&k!=='g'?'Any':v;if(k==='g')WF.s='All';localStorage.setItem('align.wf',JSON.stringify(WF));track('tap','wf:'+k+':'+v);results()}
function wfDock(){const d=document.getElementById('wfdock'),e=document.getElementById('wfend');if(!d||!e)return;const on=e.getBoundingClientRect().top<40;d.classList.toggle('on',on);d.setAttribute('aria-hidden',!on)}
function wfTop(){const s=document.getElementById('wfsteps');if(s)scrollTo({top:Math.max(0,s.getBoundingClientRect().top+scrollY-12),behavior:'smooth'})}
addEventListener('scroll',wfDock,{passive:true})
function wfList(){
 const C=wfCats(),sportNames=sports.map(x=>x[0]).filter(n=>n!=='Travel')
 let list=WF.g==='Sport'&&WF.s!=='All'?(WF.s==='Before & after'?collections.find(c=>c[0]==='Before & after exercise')[1]:collections.find(c=>c[0]===WF.s)?.[1]||[]):C[WF.g]||C.All
 const len=WF_LENS.find(x=>x[0]===WF.t)[1],pl=WF_PLACES.find(x=>x[0]===WF.p)[1]
 return list.filter(id=>routines[id]&&len(wfMins(id))&&(!pl||wfPlace(id)===pl)).sort((a,b)=>wfMins(a)-wfMins(b)||a-b)
}
function wfHTML(){
 const sportNames=sports.map(x=>x[0]).filter(n=>n!=='Travel'),C=wfCats()
 const grid=WF_NAMES.map(([k,n])=>`<button aria-pressed="${WF.g===k}" onclick="wfSet('g','${k}')"><svg viewBox="0 0 24 24" aria-hidden="true">${WF_ICON[k]}</svg>${n.replace('&','&amp;')}</button>`).join('')
 const sub=WF.g==='Sport'?`<div class="wfsub">${['All','Before & after',...sportNames].map(n=>`<button aria-pressed="${WF.s===n}" onclick="WF.s='${n}';localStorage.setItem('align.wf',JSON.stringify(WF));results()">${n.replace('&','&amp;')}</button>`).join('')}</div>`:''
 const lens=WF_LENS.map(([n])=>`<button aria-pressed="${WF.t===n}" onclick="wfSet('t','${n}')">${n}</button>`).join('')
 const places=WF_PLACES.map(([n])=>`<button aria-pressed="${WF.p===n}" onclick="wfSet('p','${n}')"><svg viewBox="0 0 24 24" aria-hidden="true">${WF_PICON[n]}</svg>${n}</button>`).join('')
 const list=wfList(),picked=[WF.g!=='All'&&['g',WF_NAMES.find(x=>x[0]===WF.g)[1]+(WF.g==='Sport'&&WF.s!=='All'?' · '+WF.s:'')],WF.t!=='Any'&&['t',WF.t==='2 min'?'2 min':WF.t+' min'],WF.p!=='Any'&&['p',WF.p]].filter(Boolean)
 const chips=picked.length?`<div class="wfchips">${picked.map(([k,n])=>`<button onclick="wfSet('${k}',${k==='g'?"'All'":`WF.${k}`})" aria-label="Remove ${n}">${n.replace('&','&amp;')} ✕</button>`).join('')}</div>`:''
 const fixes=[WF.p!=='Any'&&['p','Any place'],WF.t!=='Any'&&['t','Any length'],WF.g!=='All'&&['g','All routines']].filter(Boolean)
 const empty=`<div class="wfempty"><p>No routines match all three.</p>${fixes.map(([k,n])=>`<button class="pill" onclick="wfSet('${k}','${k==='g'?'All':'Any'}')">${n}</button>`).join('')}</div>`
 const dock=`<div class="wfdock" id="wfdock" aria-hidden="true"><b>${list.length}</b><div class="wfdchips">${picked.length?picked.map(([k,n])=>`<button onclick="wfSet('${k}',${k==='g'?"'All'":`WF.${k}`})" aria-label="Remove ${n}">${n.replace('&','&amp;')} ✕</button>`).join(''):'<span>All routines</span>'}</div><button class="pill sm wfdchg" onclick="wfTop()">Change</button></div>`
 return dock+`<div class="wfstep" id="wfsteps"><h4><i>1</i>What for?</h4><div class="wfgrid">${grid}</div>${sub}</div>
 <div class="wfstep"><h4><i>2</i>How long?</h4><div class="wflen">${lens}</div></div>
 <div class="wfstep"><h4><i>3</i>Where?</h4><div class="wfplace">${places}</div></div>
 <div class="wfhead"><b>${list.length} routine${list.length===1?'':'s'}</b>${picked.length?'<button class="pill sm" onclick="WF={g:\'All\',t:\'Any\',p:\'Any\',s:\'All\'};localStorage.setItem(\'align.wf\',JSON.stringify(WF));results()">Clear</button>':'<small>Shortest first</small>'}</div>${chips}<i id="wfend"></i>
 ${list.length?'<div class="group">'+rows(list)+'</div>':empty}`
}
const regions=[
 ['Upper Body',[8,9,14,1008,1000]],
 ['Core & Back',[1007,10]],
 ['Lower Body',[11,1003,1001,12,1002,1004,13]],
 ['Hands & Feet',[1006,15,1005]]
]
const routes={0:'Home',1:'Explore',2:'Saved',3:'Activity',4:'Body Areas',5:'Exercises',6:'Custom',7:'Build',8:'Programmes'}
const exploreTabs=[7,1,8,4,5]
// v1.30 (owner): one line under the tabs saying what each Explore section is for.
const XLEAD={7:'Make your own routine: choose how long, where you are and which areas. Every build is different.',
 1:'Ready-made routines for every part of your day. Pick what it’s for, how long you have and where you are.',
 8:'Plans of 1 to 4 weeks, with a short session most days. Each adapts to how sessions feel and the days you miss.',
 4:'Where do you feel it? Tap an area for a stretch made for it, plus the routines, programmes and moves that work it.',
 5:'Every single move, with a video and tips. Filter by area, position or type, and heart the ones you like.'}
const category=id=>custom.some(r=>r.id===id)?2:singles.includes(id)?1:0
const names=['Routines','Exercises','Custom']
const filters={filters:{}}
let savedTab=0,query='',returnY=0
const opened=new Set(['Upper Body'])
const sectionTitle=(title,link='')=>`<div class="bar"><h3>${title}</h3>${link}</div>`
// v70: one "Quick start" with tabs (Mine, Do again, Favourites; empty ones left out; the last tab used is remembered on
// this device) replaces the three lists, and "What feels tight?" chips replace the Browse by area tiles (areas you
// marked tight after a session this week are highlighted).
// v74 (owner): Mine and Favourites were much the same list, so Mine is now routines you made plus ones you've hearted
// (up to 4, recently used first), and Do again leaves out anything already in Mine. Tapping a tab redraws only this
// box (v70 redrew the page, which jumped to the top).
// v1.29 (owner: Areas looked dull and its purpose unclear). Explore → Areas: "Where do you feel it?" A tile per area with a
// figure showing the area; tapping one opens that area's page (AREA_OPEN): the area routine at 2/4/6 min, routines that
// work it, programmes for it and its moves.
let AREA_OPEN=null
const areaIdx=name=>focusAreas.findIndex(f=>f[0]===name)
function areaRoutines(i){const S=new Set(focusAreas[i][2]),own=focusAreas[i][1]
 return routines.map((r,id)=>[r,id]).filter(([r,id])=>r&&id!==own&&id<3000&&!(id>=singleStart&&id<singleStart+moves.length)&&!RESET_IDS.includes(id)&&id!==9000&&id!==PROG_ID)
  .map(([r,id])=>{const u=[...new Set(r[1])],n=u.filter(m=>S.has(m)).length;return [id,n,n/u.length]}).filter(([,n,f])=>n>=2&&f>=.3).sort((a,b)=>b[2]-a[2]||b[1]-a[1]).map(x=>x[0])}
function areaOpen(i){AREA_OPEN=i;track('tap','area:'+focusAreas[i][0]);results();scrollTo(0,0)}
function areaBuild(i){quickInit();quick.areas=[i];track('tap','area-build:'+focusAreas[i][0]);show(7)}
function areaGo(id,t){if(t>120&&!needPlus('area'))return;areaPick[id]=t;detail(id)}
function areasHTML(){
 if(AREA_OPEN!=null)return areaPageHTML(AREA_OPEN)
 const tight=new Set(tightAreas())
 return regions.map(([t,ids])=>`<h3 class="nh">${t}</h3><div class="argrid">${ids.map(id=>{const i=focusAreas.findIndex(f=>f[1]===id);if(i<0)return '';const n=focusAreas[i][0]
  return `<button class="artile${tight.has(i)?' on':''}" onclick="areaOpen(${i})">${tightIcon(n)}<b>${n}</b><small>${focusAreas[i][2].filter(m=>moves[m]).length} moves</small></button>`}).join('')}</div>`).join('')
}
function areaPageHTML(i){
 const [n,own,list,muscles]=focusAreas[i],tight=tightAreas().includes(i),rs=areaRoutines(i),ps=programmes.map((x,g)=>[x,g]).filter(([x])=>x.areas.includes(n)).sort(([a],[b])=>a.areas.indexOf(n)/a.areas.length-b.areas.indexOf(n)/b.areas.length||a.areas.length-b.areas.length).slice(0,3)
 const mv=list.filter(m=>moves[m])
 return `<button class="arback" onclick="AREA_OPEN=null;results()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>All areas</button>
 <div class="arhero">${tightIcon(n)}<div><h2>${n}</h2><p>${muscles}</p>${tight?'<i class="ptag">Felt tight recently</i>':''}</div></div>
 <div class="wfstep"><h4>Stretch your ${n.toLowerCase()}</h4><div class="arlens">${AREA_LENS.map(t=>`<button onclick="areaGo(${own},${t})"><b>${t/60} min</b><small>${t===120?'Quick':t===240?'Steady':'Deeper'}</small></button>`).join('')}</div><p class="gnote">A routine of ${n.toLowerCase()} moves that changes every day.</p><button class="arcust" onclick="areaBuild(${i})"><span><b>Customise in Build</b><small>Pick the length, where you are and more areas</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></div>
 ${rs.length?`<h3 class="nh">Routines that work it</h3><div class="group">${rows(rs.slice(0,6))}</div>`:''}
 ${ps.length?`<h3 class="nh">Programmes for it</h3><div class="pglist">${ps.map(([x,g])=>`<button class="pgcard sm" onclick="progAbout(${g})"><div class="thumb">${art(x.cover)}</div><span><b>${x.name}</b><em>${x.weeks}-week plan</em></span></button>`).join('')}</div>`:''}
 <h3 class="nh">${mv.length} moves for your ${n.toLowerCase()}</h3>${exerciseTiles(mv.map(m=>m+singleStart))}`
}
function breaksAll(){WF={g:'All',t:'2 min',p:'Any',s:'All'};localStorage.setItem('align.wf',JSON.stringify(WF));show(1)}
function segments(labels,active,action){
 return '<div class="segments">'+labels.map((name,i)=>`<button aria-pressed="${active===i}" onclick="${action}(${i})">${name}</button>`).join('')+'</div>'
}
function explore(index){show(exploreTabs[index])}
// v1.31 (owner): the Explore tab opens on the section you used last.
// v1.31 (owner): Exercises uses numbered picks like the other tabs (Which area? · Where? · What kind?) instead of a Filters panel.
const XF_TYPES=[['Any',''],['Stretch','Static stretching'],['Dynamic','Dynamic stretching'],['Mobility','Mobility'],['Strength','Strength'],['Balance','Balance'],['Yoga','Yoga'],['Cardio','Cardio']]
let XF=(()=>{try{return {a:-1,p:'Any',t:'Any',...JSON.parse(localStorage.getItem('align.xf')||'{}')}}catch{return {a:-1,p:'Any',t:'Any'}}})()
function xfSet(k,v){XF[k]=k==='a'||XF[k]!==v?v:'Any';localStorage.setItem('align.xf',JSON.stringify(XF));track('tap','xf:'+k+':'+v);results()}
function xfList(match){const P=choices.Position,T=XF_TYPES.find(x=>x[0]===XF.t)?.[1],A=XF.a>=0?new Set(focusAreas[XF.a][2]):null
 return singles.filter(id=>{const m=id-singleStart;return match(id)&&(!A||A.has(m))&&(XF.p==='Any'||P[XF.p==='Sitting'?'Seated':XF.p].includes(m))&&(!T||choices.Type[T].includes(m))})}
function exHTML(match){
 const list=xfList(match),areas=focusAreas.slice(0,-1).map(([n],i)=>`<button aria-pressed="${XF.a===i}" onclick="xfSet('a',${XF.a===i?-1:i})">${tightIcon(n)}<span>${n}</span></button>`).join('')
 const places=WF_PLACES.map(([n])=>`<button aria-pressed="${XF.p===n}" onclick="xfSet('p','${n}')"><svg viewBox="0 0 24 24" aria-hidden="true">${WF_PICON[n]}</svg>${n}</button>`).join('')
 const types=XF_TYPES.map(([n])=>`<button aria-pressed="${XF.t===n}" onclick="xfSet('t','${n}')">${n}</button>`).join('')
 const any=XF.a>=0||XF.p!=='Any'||XF.t!=='Any'
 return `<div class="wfstep"><h4><i>1</i>Which area?</h4><div class="xfareas"><button aria-pressed="${XF.a<0}" onclick="xfSet('a',-1)"><svg class="bfig" viewBox="0 0 24 32" aria-hidden="true">${BODY_FIG}</svg><span>Any</span></button>${areas}</div></div>
 <div class="wfstep"><h4><i>2</i>Where?</h4><div class="wfplace">${places}</div></div>
 <div class="wfstep"><h4><i>3</i>What kind?</h4><div class="xftypes">${types}</div></div>
 <div class="wfhead"><b>${list.length} exercise${list.length===1?'':'s'}</b>${any?'<button class="pill sm" onclick="XF={a:-1,p:\'Any\',t:\'Any\'};localStorage.setItem(\'align.xf\',JSON.stringify(XF));results()">Clear</button>':''}</div>
 ${list.length?exerciseTiles(list):`<div class="wfempty"><p>No exercises match all three.</p>${XF.t!=='Any'?`<button class="pill" onclick="xfSet('t','Any')">Any kind</button>`:''}${XF.p!=='Any'?`<button class="pill" onclick="xfSet('p','Any')">Any place</button>`:''}${XF.a>=0?`<button class="pill" onclick="xfSet('a',-1)">Any area</button>`:''}</div>`}`
}
// v1.32 (owner): a started programme shows on Home and in Programmes only, so this strip is no longer drawn.
function progStrip(){const p=readProg();if(!p)return '';const done=progDone(p),total=progTotal(p);if(done>=total)return ''
 const plan=progPlan(p),today=progSessions(p).some(x=>day(new Date(x.date))===day(new Date()))
 return `<div class="xprog"><button class="xpgo" onclick="progOverview()"><small>Your programme</small><b>${programmes[p.g].name} · Day ${plan.d+1} of ${total}</b></button>${today?'<span class="xpok">Done today ✓</span>':'<button class="pill sm" onclick="progOpen()">Continue</button>'}</div>`}
function exploreLast(){const t=+localStorage.getItem('align.xtab');show(exploreTabs.includes(t)?t:1)}
function savedView(index){savedTab=index;show(2)}
function toggleHeart(id,button){
 mark('saved',id,saved.includes(id))
 saved=saved.includes(id)?saved.filter(i=>i!==id):[...saved,id]
 localStorage['align.saved']=JSON.stringify(saved)
 if(button)button.setAttribute('aria-pressed',saved.includes(id))
}
function exerciseTiles(list){
 return '<div class="gallery">'+list.map(id=>`<article>
 <button class="pose" onclick="detail(${id})">${art(id-singleStart)}${routines[id][0]}</button>
 <button class="heart" aria-label="Favourite ${routines[id][0]}" aria-pressed="${saved.includes(id)}" onclick="toggleHeart(${id},this);if(page===2)show(2)">${icon('Saved')}</button></article>`).join('')+'</div>'
}
function results(){
 const q=query.trim().toLowerCase()
 const posOk=id=>page!==1||!posPick||posTag(routines[id][1])===POS_OPTS[posPick][1]
 const match=id=>routines[id][0].toLowerCase().includes(q)&&posOk(id)
 let html=''
 if(page===5){
  html=exHTML(match);document.querySelector('#results').innerHTML=html;{const r=document.querySelector('.xfareas'),b=r?.querySelector('[aria-pressed=true]');if(r&&b)r.scrollLeft=b.offsetLeft-r.clientWidth/2+b.offsetWidth/2}return
 }else{
  if(page===1&&!q){
   html=wfHTML()
   document.querySelector('#results').innerHTML=html;wfDock();return
  }
  if(page===1){const list=wfCats().All.filter(match)
   document.querySelector('#results').innerHTML=(programmes.some(x=>x.name.toLowerCase().includes(q))?sectionTitle('Programmes')+progRows(q):'')+(list.length?sectionTitle(list.length+' routine'+(list.length===1?'':'s'))+'<div class="group">'+rows(list)+'</div>':'<p>No matches. Try another search.</p>');return}
  if(page===4){document.querySelector('#results').innerHTML=areasHTML();return}
  if(!q)html='<button class="cta" onclick="bodyMap()">Open body map</button>'
  const sportNames=sports.map(([name])=>name)
  for(const [title,items] of page===4?regions:collections){
   const list=items.filter(id=>match(id)||posOk(id)&&title.toLowerCase().includes(q))
   if(!list.length&&!(page===1&&!q&&(title===sports[0][0]||title===lifeNames[0])))continue
   if(page===1){
    if(lifeNames.includes(title)){
     if(q)html+=sectionTitle(title)+rows(list)
     else if(title===lifeNames[0])html+='<h3 id="life">Everyday life</h3><div class="lifepick">'+lifeNames.map(n=>`<button aria-pressed="${n===lifePick}" onclick="lifePick='${n}';localStorage.setItem('align.life',lifePick);results()">${n.replace('&','&amp;')}</button>`).join('')+'</div>'+(()=>{const l=LIFE.find(([t])=>t===lifePick)[1].filter(match);return l.length?rows(l):'<p class="muted">None of these are done only '+POS_OPTS[posPick][1].slice(3).toLowerCase()+'.</p>'})()
    }
    else if(!sportNames.includes(title))html+=sectionTitle(title)+rows(list)
    else if(q)html+=sectionTitle(title)+rows(list)
    else if(title===sportNames[0])html+='<h3 id="sports">Sports</h3><div class="sportpick">'+sportNames.map(n=>`<button aria-pressed="${n===sportPick}" onclick="sportPick='${n}';localStorage.setItem('align.sport',sportPick);results()">${n}</button>`).join('')+'</div>'+(()=>{const l=collections.find(([t])=>t===sportPick)[1].filter(match);return l.length?rows(l):'<p class="muted">No '+sportPick+' routines done only '+POS_OPTS[posPick][1].slice(3).toLowerCase()+'.</p>'})()
   }
   else html+=`<details ${q||opened.has(title)?'open':''}><summary>${title}<small>${list.length}</small></summary>
   <div class="grid mini">${list.map(id=>`<button class="tile" onclick="detail(${id})">${art(routines[id][1][0])}${routines[id][0]}</button>`).join('')}</div></details>`
  }
 }
 const area=document.querySelector('#results')
 area.innerHTML=html||'<p>No matches. Try another search.</p>'
 area.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{
  if(!q&&d.isConnected){
   const title=d.querySelector('summary').firstChild.textContent
   if(d.open)opened.add(title)
   else opened.delete(title)
  }
 })
}
function savedSection(){
 const list=saved.filter(id=>category(id)===savedTab)
 const tabs=segments(names,savedTab,'savedView')
 if(!list.length)return tabs+`<div class="empty">${icon('Saved')}<h3>No saved ${['routines','exercises','custom routines'][savedTab]} yet${nameTag()}</h3><p>Tap the heart on a ${['routine','movement','personal routine'][savedTab]} to keep it here.</p><button class="pill" onclick="show(${[1,5,6][savedTab]})">${['Explore routines','Browse exercises','Go to Custom'][savedTab]}</button></div>`
 return tabs+(savedTab===1?exerciseTiles(list):rows(list))
}
// v47: Activity in two tabs (owner's request, from Bend's dashboard): Stats (Align score gauge, six tiles, check-in,
// badges) and History (a month calendar you can browse, tap a day for its sessions, then the session list).
let actTab=0,calMonth=null,calDay=null,histAll=false
function actView(i){actTab=i;calDay=null;histAll=false;show(3)}
function longestStreak(){
 const days=[...new Set(historyLog.map(x=>{const d=new Date(x.date);d.setHours(12,0,0,0);return +d}))].sort((a,b)=>a-b)
 let best=0,run=0
 days.forEach((d,k)=>{run=k&&Math.round((d-days[k-1])/864e5)===1?run+1:1;best=Math.max(best,run)})
 return best
}
function shortDate(t){
 const d=new Date(t),y=new Date();y.setDate(y.getDate()-1)
 return day(d)===day(new Date())?'Today':day(d)===day(y)?'Yesterday':d.toLocaleDateString('en-GB',{day:'numeric',month:'short',...(d.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})})
}
function scoreGauge(){
 const sc=alignScore(),v=sc?sc.total:0,a0=-120,sweep=240,r=84,c=100
 const pt=a=>{const t=(a-90)*Math.PI/180;return [(c+r*Math.cos(t)).toFixed(1),(c+r*Math.sin(t)).toFixed(1)]}
 const arc=(from,to)=>{const [x1,y1]=pt(from),[x2,y2]=pt(to);return `M${x1} ${y1}A${r} ${r} 0 ${to-from>180?1:0} 1 ${x2} ${y2}`}
 const end=a0+sweep*v/100,[dx,dy]=pt(end)
 const doneToday=historyLog.some(x=>day(new Date(x.date))===day(new Date()))
 const hint=!sc?'':doneToday?'Stretched today ✓':sc.days<10?'Stretch today: <b>+3</b>':'Consistency full: keep it going'
 return `<div class="gauge"><svg viewBox="0 0 200 170" aria-hidden="true"><path d="${arc(a0,a0+sweep)}" class="gtrack"/>${v?`<path d="${arc(a0,end)}" class="gfill"/>`:''}<circle cx="${dx}" cy="${dy}" r="9" class="gdot"/></svg>
 <div class="gin"><button class="glabel" onclick="scoreInfo()">Align score <span aria-label="About the score">ⓘ</span></button><b>${sc?v:'–'}</b>${sc?`<small>${hint}</small>`:'<button class="pill" onclick="checkIn()">Get your score</button>'}</div></div>`
}
// v130 (owner): the big gauge was too prominent; the score now sits small at the top of the Flexibility check-in
// section, beside the check-in it mostly comes from. scoreGauge() is kept for reference but no longer drawn.
function scoreMini(){
 const sc=alignScore();if(!sc)return ''
 const doneToday=historyLog.some(x=>day(new Date(x.date))===day(new Date()))
 const hint=doneToday?'Stretched today ✓':sc.days<10?'Stretch today: <b>+3</b>':'Consistency full: keep it going'
 return `<div class="smini"><div class="dn">${donut([[sc.flex,'var(--c1)'],[sc.cons,'var(--c2)']],100,76,9)}<span><b>${sc.total}</b></span></div><span><button class="glabel" onclick="scoreInfo()">Align score ${sc.total}/100 <span aria-label="About the score">ⓘ</span></button><ul class="dleg"><li><i style="background:var(--c1)"></i>Flexibility<b>${sc.flex}/70</b></li><li><i style="background:var(--c2)"></i>Consistency<b>${sc.cons}/30</b></li></ul><em>${hint}</em></span></div>`
}
function scoreInfo(){
 const sc=alignScore()
 modal('Align score',`<p>Out of 100. Your monthly flexibility check-in gives up to 70; stretching on 10 of the last 14 days gives the other 30, 3 points a day.</p>${sc?`<p>Now: flexibility ${sc.flex}/70, consistency ${sc.cons}/30 (${sc.days} active day${sc.days===1?'':'s'} in 14).</p>`:''}<p class="hint">Re-check your flexibility any time in Stats.</p>`)
}
function statTiles(){
 const days=new Set(historyLog.map(x=>day(new Date(x.date)))).size,mins=Math.round(historyLog.reduce((a,b)=>a+sessionSeconds(b),0)/60),st=streak()
 const t=[['Current streak',st?st+' day'+(st===1?'':'s'):'–'],['Longest streak',longestStreak()?longestStreak()+' day'+(longestStreak()===1?'':'s'):'–'],['Days stretched',days],['Last stretch',historyLog.length?shortDate(historyLog.at(-1).date):'–'],['Minutes',mins],['Sessions',historyLog.length]]
 return '<div class="tiles">'+t.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')+'</div>'
}
function sessionName(x){return x.name?safeText(x.name):routines[x.id]?.[0]||'Custom routine'}
function sessionArt(x){const m=covers[x.id]??(Array.isArray(x.steps)?x.steps[0]:null)??routines[x.id]?.[1]?.[0];return m!=null&&moves[m]?art(m):'<i class="art"></i>'}
function calendar(){
 const now=new Date(),m=calMonth||new Date(now.getFullYear(),now.getMonth(),1)
 const first=new Date(m.getFullYear(),m.getMonth(),1),len=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),lead=(first.getDay()+6)%7
 const count={};historyLog.forEach(x=>{const k=day(new Date(x.date));count[k]=(count[k]||0)+1})
 const earliest=historyLog.length?new Date(historyLog[0].date):now,canBack=first>new Date(earliest.getFullYear(),earliest.getMonth(),1),canFwd=first<new Date(now.getFullYear(),now.getMonth(),1)
 const cells=Array.from({length:lead},()=>'<span></span>').concat(Array.from({length:len},(_,i)=>{const d=new Date(m.getFullYear(),m.getMonth(),i+1),k=day(d),n=count[k]
  return `<button class="${n?'done':''}${k===day(now)?' today':''}${calDay===k?' sel':''}" ${n?`onclick="pickDay('${k}')" aria-label="${k}: ${n} session${n===1?'':'s'}"`:'disabled'}>${i+1}</button>`}))
 const active=Object.keys(count).filter(k=>{const d=new Date(k);return d.getMonth()===m.getMonth()&&d.getFullYear()===m.getFullYear()}).length
 return `<div class="cal"><div class="calhead"><button aria-label="Previous month" ${canBack?'onclick="calMove(-1)"':'disabled'}>‹</button><b>${m.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><button aria-label="Next month" ${canFwd?'onclick="calMove(1)"':'disabled'}>›</button></div>
 <div class="calgrid">${['M','T','W','T','F','S','S'].map(d=>`<i>${d}</i>`).join('')}${cells.join('')}</div><p>${active} active day${active===1?'':'s'} this month</p></div>`
}
// build 150 (owner): Week / Month / Year bar charts above the calendar, in Movement points or minutes.
let chView=0,chOff=0,chUnit=localStorage.getItem('align.chUnit')||'p'
function chSet(v,o,u){if(v!=null){chView=v;chOff=0}if(o!=null)chOff=o;if(u){chUnit=u;localStorage.setItem('align.chUnit',u)}show(3)}
function chMonth(y,m){calMonth=new Date(y,m,1);calDay=null;show(3)}
function histChart(){
 if(!historyLog.length)return ''
 if(!plusOpen())return `<div class="plock"><b>Week, month and year charts</b><small>See your points and minutes over time with Align Plus.</small><button class="pill sm on" onclick="paywall('history')">See Plus</button></div>`
 const now=new Date(),d=pointsData(),pts=chUnit==='p',nd=dayNum(now),dOf=n=>{const x=new Date(now);x.setDate(now.getDate()-(nd-n));return x}
 const val=x=>pts?(d.per.get(x.date)||0):sessionSeconds(x)/60,fmt=v=>Math.round(v).toLocaleString('en-GB')
 const first=new Date(Math.min(...historyLog.map(x=>x.date)))
 let bars=[],title,big,unit,vs='',tiles,prev=false,next=false,line=null,hint=''
 const stats=list=>{const days=new Set(list.map(x=>day(new Date(x.date)))).size,secs=list.reduce((a,x)=>a+sessionSeconds(x),0),p=list.reduce((a,x)=>a+(d.per.get(x.date)||0),0);return {days,n:list.length,mins:Math.round(secs/60),p}}
 if(chView===0){
  const w=wkOf(nd)+chOff,n0=w*7-3,list=historyLog.filter(x=>wkOf(dayNum(new Date(x.date)))===w)
  for(let k=0;k<7;k++){const n=n0+k,dt=dOf(n),l=list.filter(x=>dayNum(new Date(x.date))===n),v=l.reduce((a,x)=>a+val(x),0)
   bars.push({v:n>nd?null:v,lab:'MTWTFSS'[k],cur:n===nd,tap:l.length?`calMonth=new Date(${dt.getFullYear()},${dt.getMonth()},1);calDay=null;pickDay('${day(dt)}')`:'',aria:dt.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})})}
  const a=dOf(n0),b=dOf(n0+6),st=stats(list),tot=bars.reduce((s,x)=>s+(x.v||0),0)
  title=a.getMonth()===b.getMonth()?`${a.getDate()} – ${b.getDate()} ${b.toLocaleDateString('en-GB',{month:'short'})}`:`${a.getDate()} ${a.toLocaleDateString('en-GB',{month:'short'})} – ${b.getDate()} ${b.toLocaleDateString('en-GB',{month:'short'})}`
  big=fmt(tot)
  if(pts){const t=d.T[w];unit=t?`of ${t} target`:'points';if(t){line=[t/7,'daily pace'];vs=tot>=t?'Target beaten ★':''}}
  else{unit='minutes';line=[prefs.goal||10,'daily goal']}
  if(!vs&&w>d.first){const part=chOff===0,pl=historyLog.filter(x=>{const n=dayNum(new Date(x.date));return wkOf(n)===w-1&&(!part||n<=nd-7)}).reduce((a,x)=>a+val(x),0),df=Math.round(tot-pl),wh=' vs last week';vs=df?(df>0?'▲ ':'<span class="dn">▼ ')+Math.abs(df)+wh+(df>0?'':'</span>'):'Same as last week'}
  tiles=[[st.days,'active day'+(st.days===1?'':'s')],[st.n,'session'+(st.n===1?'':'s')],pts?[st.mins,'minutes']:[fmt(st.p),'points']]
  prev=w>wkOf(dayNum(first));next=chOff<0;hint=list.length?'Tap a bar to see that day’s sessions.':''
 }else if(chView===1){
  const y=now.getFullYear()+chOff,list=historyLog.filter(x=>new Date(x.date).getFullYear()===y)
  for(let m=0;m<12;m++){const l=list.filter(x=>new Date(x.date).getMonth()===m),fut=y>now.getFullYear()||(y===now.getFullYear()&&m>now.getMonth())
   const pre=new Date(y,m+1,1)<=new Date(first.getFullYear(),first.getMonth(),1)
   bars.push({pre,v:fut?null:l.reduce((a,x)=>a+val(x),0),lab:'JFMAMJJASOND'[m],cur:y===now.getFullYear()&&m===now.getMonth(),tap:`chMonth(${y},${m})`,aria:new Date(y,m,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'})})}
  const st=stats(list),tot=bars.reduce((s,x)=>s+(x.v||0),0),live=bars.filter(x=>x.v!=null&&!x.pre)
  const best=bars.reduce((b,x,i)=>x.v>(bars[b].v||0)?i:b,0)
  title=String(y);big=fmt(tot);unit=(pts?'points':'minutes')+' in '+y;vs=live.length>1&&bars[best].v?'Best month: '+new Date(y,best,1).toLocaleDateString('en-GB',{month:'short'}):''
  const cm=y===now.getFullYear()?now.getMonth():11
  tiles=[[fmt(bars[cm].v||0),(y===now.getFullYear()?new Date(y,cm,1).toLocaleDateString('en-GB',{month:'long'})+' so far':'December')],[st.days,'active day'+(st.days===1?'':'s')],[fmt(tot/Math.max(1,live.length)),'monthly average']]
  prev=y>first.getFullYear();next=chOff<0;hint='Tap a month to open it in the calendar.'
 }else{
  const ys=[];for(let y=first.getFullYear();y<=now.getFullYear();y++)ys.push(y)
  for(const y of ys){const l=historyLog.filter(x=>new Date(x.date).getFullYear()===y);bars.push({v:l.reduce((a,x)=>a+val(x),0),lab:String(y),cur:y===now.getFullYear(),tap:'',aria:String(y)})}
  const st=stats(historyLog),tot=bars.reduce((s,x)=>s+x.v,0),best=bars.reduce((b,x,i)=>x.v>bars[b].v?i:b,0)
  title='All time';big=fmt(tot);unit=(pts?'points':'minutes')+' in total';vs=bars.length>1?'Best year: '+bars[best].lab:''
  tiles=[[st.days,'active day'+(st.days===1?'':'s')],[st.n,'session'+(st.n===1?'':'s')],pts?[st.mins>=120?Math.round(st.mins/60)+' h':st.mins+' min','stretching']:[fmt(st.p),'points']]
  if(first.getMonth()>0||first.getDate()>1)hint=`${first.getFullYear()} is short: you started on ${first.toLocaleDateString('en-GB',{day:'numeric',month:'long'})}.`
 }
 const mx=Math.max(1,...bars.map(x=>x.v||0),line?line[0]:0),h=v=>Math.max(3,v/mx*100).toFixed(1)
 const col=bars.map(x=>{const a=`${x.aria}: ${x.v==null?'still to come':fmt(x.v)+(pts?' points':' minutes')}`
  if(x.pre)return `<div class="chb pre" aria-label="${x.aria}: before you started"><em></em><i></i></div>`
  if(x.v==null)return `<div class="chb fut" aria-label="${a}"><em></em><i style="height:24%"></i></div>`
  const tag=x.tap&&x.v?'button':'div'
  return `<${tag} class="chb${x.cur?' cur':''}${x.v?'':' zero'}" aria-label="${a}"${tag==='button'?` onclick="${x.tap}"`:''}><em>${fmt(x.v)}</em><i style="height:${x.v?h(x.v):0}%"></i></${tag}>`}).join('')
 const lab=bars.map(x=>`<span${x.cur?' class="cur"':''}>${x.lab}</span>`).join('')
 const ln=line?`<div class="chline" style="bottom:calc((100% - 18px) * ${(h(line[0])/100).toFixed(3)})"><span>${line[1]}</span></div>`:''
 return `<div class="cal chart"><div class="chtabs">${['Week','Month','Year'].map((t,i)=>`<button aria-pressed="${chView===i}" onclick="chSet(${i})">${t}</button>`).join('')}</div>
 <div class="chunit"><button aria-pressed="${pts}" onclick="chSet(null,null,'p')">Points</button><button aria-pressed="${!pts}" onclick="chSet(null,null,'m')">Minutes</button></div>
 <div class="calhead"><button aria-label="Previous" ${prev?`onclick="chSet(null,${chOff-1})"`:'disabled'}>${chView===2?'':'‹'}</button><b>${title}</b><button aria-label="Next" ${next?`onclick="chSet(null,${chOff+1})"`:'disabled'}>${chView===2?'':'›'}</button></div>
 <div class="chsum"><span><b>${big}</b> ${unit}</span>${vs?`<em>${vs}</em>`:''}</div>
 <div class="chbars${bars.length>8?' many':''}">${ln}${col}</div><div class="chlabs${bars.length>8?' many':''}">${lab}</div>
 <div class="chtiles">${tiles.map(([v,k])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>${hint?`<p>${hint}</p>`:''}</div>`
}
function calMove(d){const now=new Date(),m=calMonth||new Date(now.getFullYear(),now.getMonth(),1);calMonth=new Date(m.getFullYear(),m.getMonth()+d,1);calDay=null;show(3)}
function pickDay(k){calDay=calDay===k?null:k;show(3)}
function historyList(){
 let list=historyLog.slice().reverse()
 if(calDay)list=list.filter(x=>day(new Date(x.date))===calDay)
 const total=list.length;if(!calDay&&!histAll)list=list.slice(0,20)
 if(!total)return '<p class="gnote">Completed sessions will appear here.</p>'
 return `${sectionTitle(calDay?new Date(calDay).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}):'Your sessions',calDay?'<button onclick="pickDay(calDay)">Show all</button>':'')}<div class="group hlist">${list.map(x=>`<div class="hrow">${sessionArt(x)}<span>${sessionName(x)}<small>${shortDate(x.date)} · ${new Date(x.date).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}${sessionSeconds(x)?' · '+Math.max(1,Math.round(sessionSeconds(x)/60))+' min':''}</small></span></div>`).join('')}</div>${total>list.length?`<button class="pill more" onclick="histAll=true;show(3)">Show all ${total} sessions</button>`:''}`
}
function activity(){
 const lengths=historyLog.map(x=>x.steps??(x.name?null:routines[x.id]?.[1].length))
 const body=actTab===0?`${pointsCard()}${statTiles()}${lengths.includes(null)?'<p class="gnote">Minutes exclude older custom sessions without recorded durations.</p>':''}${flexSection()}${achievements()}`
  :`${histChart()}${calendar()}${historyList()}`
 return `<div class="act">${segments(['Stats','History'],actTab,'actView')}${body}${settings()}</div>`
}
// Settings that start off (v32); every other on/off setting starts on.
const offByDefault=['silentbeep']
function enabled(key){const v=localStorage.getItem('align.'+key);return v===null?!offByDefault.includes(key):v!=='false'}
function show(i=page){
 areaDaily();shortOff()
 const back=arguments.length===0
 if(!back&&i!==page)track('view',routes[i]||String(i))
 if(!back){
  returnY=0;query='';AREA_OPEN=null
  if(i===2&&page!==2&&saved.length)savedTab=category(saved[0])
}
 page=i
 if(exploreTabs.includes(i))localStorage.setItem('align.xtab',i)
 const active=exploreTabs.includes(i)?1:i
 let html=i===0?home():'<header><h1>'+routes[active]+'</h1></header>'
 if(active===1){
  const labels=['Build','Routines','Programmes','Areas','Exercises']
  html+=segments(labels,exploreTabs.indexOf(i),'explore').replace('class="segments"','class="segments xtabs"')+`<p class="xlead">${XLEAD[i]}</p>`+(i===7?buildPage():i===8?progPage():i===4?'<section id="results"></section>':
   `<label>${icon('Search')}<input type="search" placeholder="Search ${labels[exploreTabs.indexOf(i)].toLowerCase()}" oninput="query=this.value;results()"></label><section id="results"></section>`)
 }
 if(i===2)html+=savedSection()
 if(i===3)html+=activity()
 if(i===6)html+=customSection()
 const nav=[0,1,6,2,3].map(j=>`<button aria-label="${routes[j]}" class="${active===j?'active':''}" onclick="${j===1?'exploreLast()':`show(${j})`}">${icon(routes[j])}<span>${routes[j]}</span></button>`).join('')
 main.innerHTML=html+'<footer onclick="devTap()">'+releaseLabel+'<br>Developed by BG27</footer><nav>'+nav+'</nav>'
 if(i===0){logoOnOpen();setTimeout(celebrate,900);wireRowSwipe()}
 if(i===4)results()
 if(active===1&&i!==7&&i!==8&&i!==4){document.querySelector('input').value=query;results()}
 if(i===6)customCards()
 scrollTo(0,returnY)
}
function detail(i){
 if(main.querySelector('nav'))returnY=scrollY
 current=i
 if(isArea(i))areaApply(i,areaPick[i]??(areaOptions(i),120))
 if(SHORT&&SHORT.id!==i)shortOff()
 if(SHORT)shortApply()
 const [name,data]=routines[i]
 preloadVideos(data)
 chosen=isArea(i)?areaSecs:SHORT&&!SHORT.full?30:i===9000||i===WAKE_ID||i===SLEEP_ID||RESET_IDS.includes(i)?30:i===PROG_ID?progSeconds:custom.find(r=>r.id===i)?.seconds||defaultSeconds()
 if(singles.includes(i))chosen=Math.max(30,chosen)
 main.innerHTML='<header>'+btn('Back','show()')+'<h1>'+name+'</h1>'+(i===9000||i===PROG_ID?'':btn('Saved','save()',saved.includes(i)?'round marked':'round'))+'</header>'+(i===PROG_ID?progWhy():'')+(singles.includes(i)?'<div class="preview">'+previewArt(data[0])+'</div>':'')+'<div id="timing">'+timing(data.length)+'</div>'+(i===PROG_ID?'':feelHint(i))+'<button class="cta" onclick="start()">Start</button><p>Move gently within a comfortable range. Stop if you feel pain or dizziness. Pause to change positions.</p>'+(data.length===1?'<div class="row"><div class="thumb">'+art(data[0])+'</div><span>'+moves[data[0]][1]+'</span></div>':rows(data,true))
 // v83 (owner): Share only on routines you made and Quick Stretch; built-in, area and single-exercise pages don't have it
 const tools=(data.length===1?'<button onclick="info(sequence()[0])">Exercise guide</button>':'')+
  (i===9000?'<button onclick="show(7)">Change</button><button onclick="quickForm();generateQuick()">Shuffle</button><button onclick="saveQuick()">Save</button>':'')+
  (i===9000||custom.some(r=>r.id===i)?'<button onclick="shareRoutine()">Share</button>':'')
 if(tools)main.querySelector('.cta').insertAdjacentHTML('afterend',`<div class="tools">${tools}</div>`)
 if(singles.includes(i))playPreviews(main)
 if(custom.some(r=>r.id===i))main.querySelector('.cta').insertAdjacentHTML('afterend','<div class="tools"><button onclick="buildRoutine(current)">Edit routine</button><button onclick="buildRoutine(current,true)">Duplicate</button></div>')
 scrollTo(0,0)
}
function save(id=current){
 const previous=scrollY,seconds=chosen
 const original=current
 current=id
 toggleHeart(current)
 detail(original);setTiming(seconds)
 scrollTo(0,previous)
}
let index,remaining,end,interval,paused,lock,audio,completed,second
async function awake(){
 try{lock=await navigator.wakeLock.request('screen')}catch{}
}
// v29: beeps. A short low beep for each of the last 3 seconds and a higher "go" beep when the next part starts.
function beep(freq=440,len=.45,vol=.3){
 if(!enabled('sound'))return
 if(!audio)unlockAudio()
 const play=()=>{
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+.01
  osc.type='triangle';osc.frequency.value=freq
  osc.connect(gain).connect(audio.destination)
  gain.gain.setValueAtTime(vol,t)
  gain.gain.exponentialRampToValueAtTime(.001,t+len)
  osc.start(t);osc.stop(t+len+.05)
 }
 // v35: on iPhones a playing video can leave the page's Web Audio suspended, 'interrupted' or silent with no error,
 // so the beep plays as a short sound file (unlocked on the Start tap), which iOS keeps playing next to a muted
 // video. Web Audio is the fallback when the file can't play.
 const state=audio?.state,file=beepFiles[freq>700?'go':'tick']
 const viaAudio=why=>{
  soundLog(freq+' Hz · Web Audio ('+(audio?.state||'none')+')'+(why?' · '+why:''))
  if(!audio)return
  if(audio.state==='running')play()
  else audio.resume().then(()=>{if(audio.state==='running')play()},()=>{})
 }
 if(file?.ready){file.currentTime=0;file.play().then(()=>soundLog(freq+' Hz · file (audio '+(state||'none')+')'),e=>viaAudio('file '+e.name))}
 else viaAudio(file?'file not unlocked':'')
}
// Two beep sounds as WAV files (triangle wave with a fade), made in the page.
function beepWav(freq,len,vol){
 const rate=22050,n=Math.floor(rate*len),b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)))
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true)
 v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true)
 for(let i=0;i<n;i++){const ph=(i*freq/rate)%1,tri=4*Math.abs(ph-.5)-1,env=Math.min(1,i/80)*Math.exp(-5*i/n);v.setInt16(44+i*2,tri*env*vol*32767,true)}
 return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))
}
const beepFiles={}
function unlockBeepFiles(){
 if(beepFiles.tick)return
 for(const [k,f,l] of [['tick',520,.16],['go',880,.5]]){
  const a=new Audio(beepWav(f,l,.9));a.preload='auto'
  a.muted=true;a.play().then(()=>{a.pause();a.currentTime=0;a.muted=false;a.ready=true},()=>{a.muted=false})
  beepFiles[k]=a
 }
}
// ?sounddebug shows the last few sound events in a box during a session (off with ?sounddebug=0).
if(/[?&]sounddebug=0/.test(location.search))localStorage.removeItem('align.sounddebug')
else if(/[?&]sounddebug/.test(location.search))localStorage.setItem('align.sounddebug','1')
const soundLines=[]
function soundLog(t){
 if(!localStorage.getItem('align.sounddebug'))return
 soundLines.push(new Date().toTimeString().slice(3,8)+' '+t);soundLines.splice(0,soundLines.length-7)
 let box=document.querySelector('#sdbg')
 if(!box){box=document.createElement('pre');box.id='sdbg';box.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:60;margin:0;padding:8px;font:11px/1.4 ui-monospace,Menlo,monospace;background:#000c;color:#9f9;border-radius:8px;pointer-events:none;white-space:pre-wrap';document.body.append(box)}
 box.textContent=soundLines.join('\n')
}
// v34: iPhones only let a page make sound once a tap has started it. unlockAudio() runs inside the tap (Start, play,
// Test sound): it creates or resumes the audio and plays a silent sample, which is what actually unlocks it. With
// 'Beep in silent mode' it also loops a silent <audio> track for the session, the older way to make iOS treat the
// page as media (older iPhones lack navigator.audioSession). iOS can suspend audio in the background, so it's resumed
// when the page comes back and before every beep.
let silentTrack
function silentUrl(){
 const n=8000,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)))
 w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true)
 v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true)
 for(let i=0;i<n;i++)v.setUint8(44+i,128)
 return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))
}
function unlockAudio(){
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC)return
 try{
  audio??=new AC()
  audio.resume().catch(()=>{})
  audio.onstatechange??=()=>soundLog('audio is now '+audio.state)
  const src=audio.createBufferSource();src.buffer=audio.createBuffer(1,1,22050);src.connect(audio.destination);src.start(0)
 }catch{}
 unlockBeepFiles()
 if(enabled('silentbeep')&&enabled('sound')){
  silentTrack??=Object.assign(new Audio(silentUrl()),{loop:true})
  silentTrack.play().catch(()=>{})
 }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&audio&&audio.state!=='running')audio.resume().catch(()=>{})})
function testSound(button){
 audioMode(true);unlockAudio()
 beep(520,.14,.3)
 setTimeout(()=>{
  audioMode(false);silentTrack?.pause()
  const st=audio?audio.state:'not available',el=button.parentElement.querySelector('.tstat')
  if(el)el.textContent=!enabled('sound')?'Timer sounds is off.':st==='running'?'Played. Nothing heard? Turn up the media volume (play a video and press volume up), or turn on Beep in silent mode.':'Sound is blocked ('+st+'). Close Align fully and reopen it, then try again.'
 },1600)
}
const chime=()=>{beep(880,.45,.36);nudge(true)}
// v63 (owner): one beep per change. If the countdown beeped at 1, the change itself is silent (flash only); parts too
// short for a countdown, or with the countdown off, still get the chime.
function goCue(){const beeped=countLast===1;countLast=0;beeped?nudge(true):chime()}
// v32: silent alerts: a screen flash at 3-2-1 and at each new part. (Vibration was removed in v36: iPhones don't let
// web apps vibrate, and the switch-toggle haptic trick didn't fire from a timer on the owner's iPhone.)
// 'Beep in silent mode' asks Safari to play the session's sound like media (audioSession 'playback'), off by default
// because it can pause other audio.
function nudge(go){
 if(enabled('flash')){
  let f=document.querySelector('#flash')
  if(!f){f=document.createElement('i');f.id='flash';f.setAttribute('aria-hidden','true');document.body.append(f)}
  f.className='';void f.offsetWidth;f.className=go?'go':'on'
 }
}
function audioMode(on){
 try{if(navigator.audioSession)navigator.audioSession.type=on&&enabled('silentbeep')&&enabled('sound')?'playback':'auto'}catch{}
}
// 3-2-1 (one beep, at 1) before the end of each part (exercise, Prepare, Rest) and before switching sides. The number pulses over the
// video; beeps follow the Timer sounds setting. Settings → '3-2-1 countdown' turns it off.
let countLast=0
function countdown(msLeft,span){
 const el=document.querySelector('#cd')
 const s=Math.ceil(msLeft/1000)
 if(!enabled('countdown')||span<4500||s>3||s<1){if(el?.textContent){el.textContent='';el.className=''}return}
 if(s===countLast)return
 countLast=s
 if(s===1)beep(520,.14,.3) // v62 (owner): one beep at 1, not at 3 and 2; the numbers still show
 nudge(false)
 const ring=document.querySelector('.ring')
 let b=el
 if(!b&&ring){b=document.createElement('b');b.id='cd';b.setAttribute('aria-hidden','true');ring.append(b)}
 if(b){b.textContent=s;b.className='';void b.offsetWidth;b.className='pop'}
}
let chosen,phase,total,elapsedByStep,checkpoint
// R3: deep static stretches hold longer and small hand, foot and neck moves are shorter. The chosen seconds are the
// routine's average, so its total time stays the same. Settings can turn this off ('Smart hold times').
const longHolds=new Set([2,3,4,8,9,11,12,13,14,15,31,47,52,57,68,81,84,86,90,101,106,112,117,121,126,127,129,135,136,138,147,153,164,170])
const shortMoves=new Set([16,17,24,27,28,29,36,37,38,39,40,41,42,43,48,49,59,92,93,94,95,96,97,98])
const holdWeight=m=>!enabled('holds')?1:longHolds.has(m)?1.5:shortMoves.has(m)?0.75:1
// build 155 (owner: "4 min" showed 4 min 10 sec): holds are still weighted by move, but rounded so they add up to
// exactly moves × seconds (largest remainder, 5-sec steps, 10 sec minimum)
const HOLD_MEMO=new WeakMap()
function holdTimes(list,base){
 const key=base+'|'+list.join(),hit=HOLD_MEMO.get(list);if(hit?.key===key)return hit.t
 const mean=list.reduce((a,m)=>a+holdWeight(m),0)/list.length,raw=list.map(m=>base*holdWeight(m)/mean),t=raw.map(x=>Math.max(10,Math.round(x/5)*5))
 let diff=Math.round(list.length*base/5)*5-t.reduce((a,b)=>a+b,0),guard=200
 while(diff&&guard--){
  let j=-1;for(let i=0;i<t.length;i++){const r=raw[i]-t[i];if(diff>0?(j<0||r>raw[j]-t[j]):(t[i]>10&&(j<0||r<raw[j]-t[j])))j=i}
  if(j<0)break;t[j]+=diff>0?5:-5;diff+=diff>0?-5:5}
 HOLD_MEMO.set(list,{key,t});return t
}
function stepSeconds(list,k,base=chosen){
 const own=custom.find(r=>r.steps===list)?.times
 if(own?.length===list.length)return own[k]
 return holdTimes(list,base)[k]
}
const routineSeconds=(list,base=chosen)=>list.reduce((a,_,k)=>a+stepSeconds(list,k,base),0)
function byPosition(list){
 const P=choices.Position,rank=m=>P.Standing.includes(m)?0:P.Seated.includes(m)?1:2
 return list.map((m,k)=>[m,k]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).map(([m])=>m)
}
// v80 (owner): area routines (What feels tight?, Body map) choose a total length instead of seconds per exercise.
// Longer adds more moves for that area (its own moves first, then the area's others, ordered standing → seated →
// floor); only when the area runs out of moves does each hold get longer (lengths needing over 60 sec a hold aren't offered). Single exercises: 30 sec–2 min.
// v81 (owner): the length question uses the person's name when we have it
const askLong=()=>'How long have you got'+(prefs.name?', '+safeText(prefs.name):'')+'?'
const isArea=i=>focusAreas.some(a=>a[1]===i&&i!==2)
const areaBase={},areaPick={}
let areaSecs=30
// build 155 (owner): every area routine offers 2, 4 and 6 min (4, 8 and 12 moves at 30 sec); 4 min is the day's set.
// build 156 (owner): they open at 2 min
const AREA_LENS=[120,240,360],AREA_N=8
// build 157 (owner): the related routines under What feels tight? open as a 2-min version (4 moves at 30 sec, the ones
// that work that area most), with Full routine one tap away. Only while opened from there; Explore shows them in full.
var SHORT=null,SHORT_ORIG={}
function shortGo(id,area){SHORT={id,area,full:false};detail(id)}
function shortList(id,area){
 const all=SHORT_ORIG[id],a=focusAreas.find(f=>f[0].toLowerCase()===area.toLowerCase()),S=new Set(a?a[2]:[])
 if(all.length<=4)return all.slice()
 const pick=[...all.filter(m=>S.has(m)),...all.filter(m=>!S.has(m))].slice(0,4)
 return all.filter(m=>pick.includes(m))
}
function shortApply(){const id=SHORT.id;SHORT_ORIG[id]??=routines[id][1].slice();routines[id][1]=SHORT.full?SHORT_ORIG[id].slice():shortList(id,SHORT.area)}
function shortOff(){if(SHORT&&SHORT_ORIG[SHORT.id])routines[SHORT.id][1]=SHORT_ORIG[SHORT.id].slice();SHORT=null}
function shortSet(full){if(!SHORT)return;SHORT.full=full;track('tap','short:'+(full?'full':'2'));const y=scrollY;detail(SHORT.id);scrollTo(0,y)}
function areaOptions(i){areaBase[i]??=routines[i][1].slice();return AREA_LENS}
// build 148 (owner: keep them fresh): each area routine gets a new set of moves every day, the same number as its original,
// drawn from the original moves plus the area's others (no cardio or balance), ordered standing → seated → floor. Each
// area's moves are shuffled once and each day takes the next block, so consecutive days share no moves when the area has
// at least twice as many (Hands, Inner thighs and Arms have fewer, so a few repeat). Longer lengths still add more.
const AREA_ORIG={};let AREA_DAY=null
function areaDaily(d=new Date()){
 const n=dayNum(d);if(AREA_DAY===n)return;AREA_DAY=n
 const T=choices.Type,no=new Set([...T.Cardio,...T.Balance])
 for(const a of focusAreas){const id=a[1];if(id===2||!routines[id])continue
  const base=AREA_ORIG[id]??=routines[id][1].slice(),N=AREA_N
  const pool=seededShuffle([...new Set([...base,...a[2]])].filter(m=>moves[m]&&hasVideo(m)&&!no.has(m)).sort((x,y)=>x-y),id*13+5)
  if(pool.length<=N)continue
  const start=(n*N)%pool.length,list=[];for(let k=0;k<N;k++)list.push(pool[(start+k)%pool.length])
  routines[id][1]=byPosition(list);delete areaBase[id]}
}
function areaApply(i,t){
 const base=areaBase[i]??=routines[i][1].slice(),n=Math.round(t/30)
 if(n<=base.length){routines[i][1]=n===base.length?base.slice():Array.from({length:n},(_,k)=>base[Math.floor(k*base.length/n)]);areaSecs=30;return} // shorter: a spread of the day's moves
 const T=choices.Type,no=new Set([...T.Cardio,...T.Balance]),area=focusAreas.find(a=>a[1]===i)
 const extra=seededShuffle([...new Set([...(AREA_ORIG[i]||[]),...area[2]])].filter(m=>moves[m]&&hasVideo(m)&&!no.has(m)&&!base.includes(m)).sort((x,y)=>x-y),i*7+dayNum(new Date()))
 const list=[...base,...extra].slice(0,n)
 routines[i][1]=byPosition(list)
 areaSecs=list.length>=n?30:Math.min(120,Math.round(t/list.length/5)*5)
}
function setAreaLen(t){
 if(t>120&&!needPlus('area'))return
 track('tap','len:'+routineKey(current),t)
 areaPick[current]=t;const y=scrollY;detail(current);scrollTo(0,y)
}
function timing(n){
 const own=custom.find(r=>r.id===current)?.times
 if(own?.length===sequence().length)return `<div class="bar"><small>Your exercise times</small><b id="length">${timeText(routineSeconds(sequence()))}</b></div>
 <div class="tools"><button onclick="buildRoutine(current)">Change times</button></div>`
 if(SHORT?.id===current){const full=SHORT_ORIG[current]
  return `<div class="bar"><small>${askLong()}</small><b id="length">${timeText(routineSeconds(sequence()))}</b></div>
 <div class="segments"><button aria-pressed="${!SHORT.full}" onclick="shortSet(false)">2 min</button><button aria-pressed="${!!SHORT.full}" onclick="shortSet(true)">Full · ${timeText(full.length*defaultSeconds())}</button></div><p class="gnote alen">${SHORT.full?`All ${full.length} moves`:`4 of its ${full.length} moves, the ones for your ${SHORT.area.toLowerCase()} first`}</p>`}
 if(isArea(current)){const pick=areaPick[current]??(areaOptions(current),120),n=sequence().length
  return `<div class="bar"><small>${askLong()}</small><b id="length">${timeText(routineSeconds(sequence()))}</b></div>
 <div class="segments">${areaOptions(current).map(t=>`<button aria-pressed="${t===pick}" onclick="setAreaLen(${t})">${timeText(t)}</button>`).join('')}</div><p class="gnote alen">${n} moves · about ${chosen} sec each</p>`}
 return `<div class="bar"><small>${singles.includes(current)?'How long':'Seconds per exercise'}</small><b id="length">${timeText(routineSeconds(sequence()))}</b></div>
 <div class="segments">${(singles.includes(current)?[30,45,60,90,120]:[15,30,45,60]).map(s=>`<button aria-pressed="${s===chosen}" onclick="setTiming(${s})">${s<90?s+'s':s===90?'90s':'2 min'}</button>`).join('')}</div>`
}
// v82 (owner): the Easier / Standard / Harder difficulty was removed: following the videos, it added nothing.
function setTiming(value){
 chosen=value
 document.querySelector('#timing').innerHTML=timing(sequence().length)
 document.querySelectorAll('.row small[data-k]').forEach(el=>el.textContent=stepSeconds(sequence(),+el.dataset.k)+' sec')
}
const sequence=()=>routines[current][1]
function speak(text){
 if(!prefs.voice||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return
 speechSynthesis.cancel()
 const msg=new SpeechSynthesisUtterance(text)
 msg.lang='en-GB'
 speechSynthesis.speak(msg)
}
function saveResume(){
 localStorage.setItem('align.resume',JSON.stringify({id:current,index,seconds:chosen,steps:sequence(),completed:[...completed],elapsed:elapsedByStep}))
}
function readResume(){
 const data=JSON.parse(localStorage.getItem('align.resume')||'null')
 if(!data)return null
 if(data.id===9000)routines[9000]=[data.name||'Your stretch',data.steps]
 if(data.id===PROG_ID)routines[PROG_ID]=[(programmes[readProg()?.g]?.name||'Programme')+' session',data.steps]
 if(isArea(data.id)&&routines[data.id]){areaBase[data.id]??=routines[data.id][1].slice();routines[data.id][1]=data.steps;return data}
 if(JSON.stringify(data.steps)===JSON.stringify(routines[data.id]?.[1]))return data
 return null
}
function resumeLast(){
 const data=readResume()
 if(!data)return show(0)
 current=data.id
 chosen=data.seconds
 start(data)
}
function start(data=null){
 if(!plusFree(current))return needPlus(current===PROG_ID?'prog':current===9000?'build':custom.some(r=>r.id===current)?'custom':current>=singleStart&&current<singleStart+moves.length?'exercise':isArea(current)?'area':'routine')
 track(data?'resume':'start',routineKey(current),sequence().length,routineSeconds(sequence()))
 audioMode(true)
 unlockAudio()
 completed=new Set(data?.completed)
 elapsedByStep=data?.elapsed||{}
 awake()
 preloadVideos(sequence())
 step(data?.index||0,enabled('prep')?'Prepare':'Move')
}
function step(i,mode='Move'){
 clearInterval(interval)
 window.speechSynthesis?.cancel()
 if(i===sequence().length){
  lock?.release();audioMode(false);silentTrack?.pause()
  localStorage.removeItem('align.resume')
  const full=completed.size===i
  if(full){
   const seconds=Object.values(elapsedByStep).reduce((a,b)=>a+b,0)
   const ptsBefore=pointsData().pts
   historyLog.push({date:Date.now(),steps:i,seconds,id:current,mv:sequence().slice(0,i),name:current===9000?routines[9000][0]:current===PROG_ID?routines[PROG_ID][0]:custom.find(r=>r.id===current)?.name,...(current===PROG_ID&&readProg()?{prog:readProg().g}:{})})
   localStorage['align.sessions']=JSON.stringify(historyLog)
   track('done',routineKey(current),i,seconds)
   var ptsLine=pointsAfter(ptsBefore)
  }
  main.innerHTML='<h1>'+(full?'Routine complete':'Session ended')+'</h1><p>'+completed.size+' of '+i+' exercises completed</p>'+(full?ptsLine:'')+(full&&current===PROG_ID&&readProg()?`<p class="pdone">${progDone(readProg())>=progTotal(readProg())?'Programme complete ★':'Day '+progDone(readProg())+' of '+progTotal(readProg())+' done.'} Your answers below shape the next session.</p>`:'')+(full?feelForm():'')+(full&&BREAK_NEXT[current]?'<button class="cta again2" onclick="track(\'tap\',\'again2\');saveFeel();detail('+BREAK_NEXT[current]+');start()">Another 2 minutes? '+routines[BREAK_NEXT[current]][0]+'</button>':'')+'<button class="'+(full&&BREAK_NEXT[current]?'cta quiet':'cta')+'" onclick="'+(full?'saveFeel();':'')+'show(0)">Done</button>'
  return
 }
 index=i
 phase=mode
 second=false
 countLast=0
 saveResume()
 const m=sequence()[index],moving=mode==='Move'
 const next=sequence()[i+1]
 total=remaining=1000*(moving?stepSeconds(sequence(),i):mode==='Prepare'?5:prefs.rest)
 checkpoint=total/2
 // Prepare and Move show the same exercise: keep its clip running across the change instead of restarting it.
 const keep=document.querySelector('.ring .art[data-video="'+m+'"] video')
 main.innerHTML=`<div class="player"><header>${btn('Close','exitSession()')}<b>${i+1} of ${sequence().length}</b>
 <button class="round" aria-label="Exercise information" onclick="info(${m})">ⓘ</button>
 ${hasVideo(m)?(cardMode()?'<button class="round" aria-label="Show movement" onclick="toggleArt(this)">▶</button>':'<button class="round" aria-label="Show still picture" onclick="toggleArt(this)">▧</button>'):''}</header>
 <div class="ring">${playerArt(m)}<div id="breath" hidden aria-hidden="true"><i></i><span></span></div></div><div><small>${moving?'':mode+' · Up next'}</small><h2>${moves[m][0]}</h2><p id="moveText"${moveText(m).replace(/<[^>]+>/g,'').length>130?' class="long"':''}>${moveText(m)}</p><b id="side" aria-live="polite"></b></div>
 <div><div id="time"></div>${moving?'<button class="pill" onclick="extend()">+10 sec</button>':'<button class="pill" onclick="step(index)">Start now</button>'}</div>
 <div class="controls">${btn('Back','step(Math.max(0,index-1))')}<button class="round" id="toggle" onclick="toggleTimer()"></button>${btn('Next',moving?'step(index+1)':'step(index)')}</div>
 ${moving&&next!==undefined?`<div class="nextMove">${art(next)}<div><small>Up next</small><br>${moves[next][0]}</div></div>`:''}</div>`
 if(keep)document.querySelector('.ring video')?.replaceWith(keep)
 scrollTo(0,0)
 speak(moving?moves[m][0]:mode+'. Up next, '+moves[m][0])
 paused=true
 toggleTimer()
}
function extend(){
 total+=10000
 remaining+=10000
 if(!second)checkpoint=total/2
 if(!paused)end+=10000
 paintTimer()
}
// Preserve the movement speed when duration changes. Only the hold length varies.
// Prepare and Rest show the coming exercise moving too; the clip carries on into the timed part (see step()).
function drawMovement(){
 const elapsed=total-remaining
 if(phase!=='Move')return demonstrate(sequence()[index],elapsed/1000,false,total/1000)
 const opposite=second&&switches.includes(sequence()[index])
 const sideSpan=opposite?total-checkpoint:checkpoint
 demonstrate(sequence()[index],Math.max(0,elapsed-(opposite?checkpoint:0))/1000,opposite,sideSpan/1000)
}
function tick(){
 remaining=Math.max(0,end-Date.now())
 if(!remaining){
  goCue()
  if(phase!=='Move')return step(index)
  completed.add(index)
  elapsedByStep[index]=total/1000
  return step(index+1,prefs.rest?'Rest':'Move')
 }
 if(phase==='Move'){
  if(switches.includes(sequence()[index])){
   if(!second&&total-remaining>=checkpoint){second=true;goCue();countdown(0,0);speak('Switch sides')}
   const side=document.querySelector('#side')
   const text=second?'Switch to the other side':'First side · switch halfway'
   if(side.textContent!==text)side.textContent=text
  }
  drawMovement()
 }else drawMovement()
 const toSwitch=phase==='Move'&&!second&&switches.includes(sequence()[index])?checkpoint-(total-remaining):Infinity
 breathe(Math.min(remaining,toSwitch))
 countdown(Math.min(remaining,toSwitch),toSwitch<remaining?checkpoint:total)
 paintTimer()
}
// v44: breathing pace on held stretches: 4 s in, 6 s out (about 6 breaths a minute; the long breath out helps muscles
// let go). A dot over the video grows and shrinks with "Breathe in / out". Hidden on moving exercises, Prepare and Rest,
// and in the last 3.5 s before a change so it never competes with the 3-2-1. Settings → Sessions → 'Breathing pace'.
const holdMoves=new Set([...choices.Type['Static stretching'],...longHolds,102,103,104,108])
function breathe(left){
 const el=document.querySelector('#breath')
 if(!el)return
 const on=phase==='Move'&&enabled('breath')&&holdMoves.has(sequence()[index])&&left>3500
 if(!on){if(!el.hidden)el.hidden=true;return}
 // v45: Sleep Ready breathes slower, 4 in and 8 out (5 breaths a minute), to calm down before bed.
 const out=current===SLEEP_ID?8000:6000,t=(total-remaining)%(4000+out),inhale=t<4000
 const k=inhale?t/4000:1-(t-4000)/out,ease=.5-Math.cos(Math.PI*k)/2
 el.hidden=false
 el.querySelector('i').style.transform='scale('+(.45+.55*ease).toFixed(3)+')'
 const text=inhale?'Breathe in':'Breathe out'
 const sp=el.querySelector('span');if(sp.textContent!==text)sp.textContent=text
}
function paintTimer(){
 const s=Math.ceil(remaining/1000)
 document.querySelector('#time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 {const r=document.querySelector('.ring');if(r)r.style.setProperty('--progress',(1-remaining/total)*360+'deg');if(r)r.style.setProperty('--pct',(1-remaining/total)*100+'%')}
}
// Every exercise has a looping video (video/{index}.mp4) over its still; it plays by default and the
// still-picture choice is remembered.
function cardMode(){return localStorage.getItem('align.playerArt')==='still'}
function playerArt(m){
 preloadVideos([m,sequence()[index+1]])
 if(hasVideo(m))return videoArt(m,cardMode())
 return art(m).replace('<i ','<i data-still="true" ')
}
// Switch artwork without touching the session clock or pause state.
function toggleArt(button){
 const ring=document.querySelector('.ring')
 const still=!cardMode()
 localStorage.setItem('align.playerArt',still?'still':'move')
 ring.innerHTML=playerArt(sequence()[index])
 drawMovement()
 button.textContent=still?'▶':'▧'
 button.ariaLabel=still?'Show movement':'Show still picture'
}
function toggleTimer(){
 paused=!paused
 const b=document.querySelector('#toggle')
 b.ariaLabel=paused?'Play':'Pause'
 b.innerHTML=icon(b.ariaLabel)
 if(paused){document.querySelector('.ring video')?.pause();window.speechSynthesis?.cancel();clearInterval(interval);remaining=Math.max(1,end-Date.now())}
 else{unlockAudio();end=Date.now()+remaining;interval=setInterval(tick,33);tick()}
}
function exitSession(){track('quit',routineKey(current),index);window.speechSynthesis?.cancel();clearInterval(interval);lock?.release();audioMode(false);silentTrack?.pause();const length=chosen;detail(current);setTiming(length)}
document.addEventListener('visibilitychange',()=>{
 if(!document.querySelector('.player'))return
 if(document.hidden){if(!paused)toggleTimer()}
 else awake()
})
addSports()
// R3: built-in routines run standing, then seated, then on the floor (stable, so the designed order holds
// within each group). Custom routines keep the order their owner chose.
resetPrep() // Align Reset routines (2030–2032) exist from the start, so Activity and history can name them
Object.keys(routines).forEach(k=>{if(+k<singleStart||+k>=1000&&+k<9000)routines[k][1]=byPosition(routines[k][1])})
applyAppearance()
restoreCustom()
saved=saved.filter(id=>routines[id])
const views={home:0,routines:1,explore:1,saved:2,activity:3,areas:4,exercises:5,custom:6}
show(location.hash==='#exercises'?5:views[new URLSearchParams(location.search).get('view')]??0)
if(welcomeDue())showWelcome() // first open only
importLink()
window.addEventListener('hashchange',()=>importLink())
if('serviceWorker' in navigator && location.protocol!=='file:' && !appNative()){
 const workers=navigator.serviceWorker
 let controlled=!!workers.controller
 workers.addEventListener('controllerchange',()=>{
  if(controlled){
   const update=document.createElement('button')
   update.className='cta'
   update.textContent='Update available · Reload Align'
   update.onclick=()=>location.reload()
   document.body.prepend(update)
  }
  controlled=true
 })
 workers.register('./sw.js',{updateViaCache:'none'}).then(registration=>{
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden && navigator.onLine) registration.update().catch(()=>{})
  })
 }).catch(()=>{})
}
setTimeout(()=>track('open'),1500) // v84: one count per app load
