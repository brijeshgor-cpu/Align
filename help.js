// v66: "How Align works": a help guide opened from the ? at the top of Home and from Settings → About. Plain words,
// one section per part of the app, with screenshots (help/*.webp, taken from the app itself; refresh them when a
// screen changes a lot).
const helpSections=[
 ['What Align is','',`<p>Align gives you short, guided stretching routines you can follow anywhere, with a video of every move. A few minutes a day loosens tight spots, helps posture and keeps you moving well.</p>`],
 ['Getting started','welcome,welcome2',`<p>The first time you open Align, a welcome screen helps you set it up:</p>
<ul><li><b>In Safari on iPhone</b> it shows how to add Align to your Home Screen, right there from the welcome page, with a picture for each step (swipe sideways): Share → Add to Home Screen → Add, then open Align from there. Chrome on iPhone gets the same pictures, starting with Share in its address bar. Tap <b>Prefer text steps?</b> for the same steps in words. The Home Screen app keeps its own data, separate from Safari’s, so you start there.</li>
<li><b>From the Home Screen</b> it asks your first name (only used for your greeting) and shows <b>Open Align</b> once you’ve typed it.</li>
<li><b>On Android</b> type your name, then, on the same page, tap <b>Install Align</b> (or swipe through the pictures for Chrome; Samsung Internet has its own steps), then open Align from your Home Screen. Your name comes with you.</li>
<li>Opened the link inside WhatsApp, Instagram or another app? Their built-in browsers can’t install Align: open the link in Safari or Chrome, or use <b>Copy link</b>.</li></ul>`],
 ['The about page','about,about2',`<p><b>aligntoday.uk/about</b> is a one-page introduction to Align: what it’s for, the benefits of a short stretch, a look at the app, and a <b>Get started</b> guide (open Align, add it to your Home Screen, open it from there and enter your name).</p>
<ul><li>Open it from <b>Settings → About → About Align</b>.</li>
<li>It’s the page to <b>share with friends</b>: the link shows a picture preview in WhatsApp and Messages, and its <b>Open Align</b> button takes them straight to the app.</li></ul>`],
 ['Home','home',`<p>Home keeps it simple: <b>one main card</b> (morning, Reset times and evening) for what to do now, at most one reminder, and a few quick options.</p>
<p><b>The main card.</b> Three times a day it’s an <b>Align Reset</b>: one tap on <b>2-minute reset</b> starts four 30-second moves. <b>Desk Reset</b> (11am–1pm) is done at your desk: neck, wrists, upper back and spine. <b>Move break</b> (3–5pm) gets you on your feet: a march or step, an arm move, a leg move and a spine move. From 5:30 to 7:30pm it’s an <b>Evening move</b> on weekdays (standing and gentle, after a day of sitting) and the <b>Evening reset</b> on the floor at weekends. The moves and headline change every day and no move comes back the next day. When it’s done the card shows a ✓ and the time of the next one, and <b>Not now</b> hides it until the next one. In the morning (until noon) the main card is a wake-up routine that changes daily (Wake Up, First Light, Morning Flow or Wake Up in Bed) until you’ve done one, and in the evening (from 6pm) a bedtime one (Sleep Ready, Bedtime Floor or Unwind), then “Done for today ✓”. At other times there’s no main card: Home starts with Today’s picks, led by the day’s themed routine (Monday desk reset, Tuesday neck &amp; shoulders, Wednesday hips &amp; lower back, Thursday upper body &amp; posture, Friday energy &amp; strength, Saturday a longer full-body session, Sunday recover &amp; unwind), marked with the theme.</p>
<p><b>Today’s picks</b>, under the main card, are five routines to swipe through, with dots to jump between them. They change every day, and none comes back within two weeks: 70 different ones from one Monday to the Sunday after. They’re calm routines (wake-up, bedtime and energetic ones stay in the main card), 3–8 minutes on weekdays, with the longer ones at the weekend. Ones that suit a time only show then: <b>While Dinner Cooks</b> from 4pm to 9pm, <b>Ad Break</b> in the evening, <b>After a Nap</b> in the afternoon, and work ones like <b>Between Meetings</b> in working hours on weekdays. Outside its time a card swaps for another, and in its time it comes first. Ones you’ve done today move to the end with a ✓.</p>
<p><b>Under the greeting</b> a short quote about moving and stretching changes every 2 hours: energising in the morning, desk-break ones in the afternoon and calming ones in the evening (bedtime ones only from 10pm). There are 400, written for Align, and none comes back for about a month. Morning routines never show after noon and bedtime ones never before 6pm, anywhere on Home.</p>
<p><b>Today’s minutes</b> show as a thin bar under the greeting once you’ve stretched today.</p>
<p><b>One reminder at a time</b>, as a slim line you can close with ×: your name, adding Align to your Home Screen, <b>backing up your streak</b> (after a 3-day streak or 3 sessions while backup is off; Not now hides it for a week, and it asks once more), getting your Align score, and on Mondays last week’s recap.</p>
<p><b>The pill at the top right</b> shows your streak (🔥, days in a row) and your Movement points this week against your target. Its outline fills as you earn points and turns gold when you beat the target. Tap it for the details.</p>`],
 ['Further down Home','home2,swipe',`<p><b>Waiting for you.</b> Under Today’s picks, a short list appears only when something is waiting: a routine to <b>resume</b>, your programme’s session for today or the monthly check-in. If none of those apply, nothing shows.</p>
<p><b>Removing one.</b> Swipe a row to the left and tap the red <b>Remove</b> button (or swipe all the way across):</p>
<ul><li><b>A routine to resume:</b> Align forgets where you stopped. The routine is still in Explore.</li>
<li><b>Your programme:</b> it asks first, then ends the programme. Sessions you’ve done stay in your history.</li>
<li><b>Monthly check-in:</b> hidden from Home for four weeks. You can still do it any time in Activity → Stats.</li></ul>
<p><b>Got 2 minutes?</b> starts a two-minute break for your desk, standing or the floor. When a break ends, <b>Another 2 minutes?</b> starts a different one, so short breaks can add up.</p>
<p><b>What feels tight?</b> has buttons for eight common areas, each with a small figure showing the area. Tap one and up to three routines for it open underneath: that area’s own routine, then two others that work it and suit the time of day. Those two change every day and don’t repeat the day before or today’s picks; tap the area again to close. Areas you said still feel tight after a session have a dot, and <b>More areas</b> opens Explore → Areas. <b>Explore</b> (in the tab bar) has everything else: Build (make your own stretch), Routines, Programmes, Areas and Exercises, including all the 2-minute breaks and every routine. When you open one of those two from here it starts as a <b>2-minute version</b> (4 of its moves, that area’s first), with <b>Full</b> one tap away; in Explore it’s the full routine.</p>`],
 ['Getting around Explore','',`<p>Explore has five tabs: <b>Build</b>, <b>Routines</b>, <b>Programmes</b>, <b>Areas</b> and <b>Exercises</b>. A line under the tabs says what each one is for, and Explore opens on the tab you used last.</p>
<p>A programme you’ve started shows on <b>Home</b> and at the top of <b>Programmes</b>.</p>`],
 ['Finding a routine','explore',`<p><b>Explore → Routines</b> asks three things, and the list underneath updates as you choose, shortest first:</p>
<ul><li><b>What for?</b> Wake up, Desk &amp; work, Aches &amp; stiffness, Energy boost, Calm &amp; sleep, Exercise &amp; sport, Posture &amp; balance, or Home &amp; on the go. A routine can be in more than one. Exercise &amp; sport has a row of sports (Running, Football, Cycling…) to narrow it.</li>
<li><b>How long?</b> 2 min, up to 5, 5–10 or 10+ minutes.</li>
<li><b>Where?</b> Any (the default), or Sitting, Standing or Floor for routines done all in that one place.</li></ul>
<p>Your picks show as chips above the list: tap one to drop it, or Clear. Align remembers them for next time. If nothing matches, it offers a quick way to widen the search. Searching looks through every routine by name.</p>
<p>When you scroll down the list, your picks fold into a bar at the top: tap ✕ on one to drop it, or <b>Change</b> to go back up. <b>Posture &amp; balance</b> includes four balance routines: Chair-Supported Balance, Steady Feet, Balance Builder and Up From the Chair.</p>`],
 ['Build your own stretch','build',`<p><b>Explore → Build</b> makes a fresh routine from 30-second moves, different each time. Choose:</p>
<ul><li><b>How long?</b> 2, 5, 10, 15 or 20 minutes.</li>
<li><b>Where?</b> Any, Standing, Sitting or Floor, and whether you have no equipment.</li>
<li><b>Which areas?</b> Optional. The number on each area is how many moves fit your choices; leave them all off for a mix. Areas you said still feel tight are picked for you.</li></ul>
<p>The <b>Build</b> button stays at the bottom of the screen, with a summary of what you’ll get. Tap it and it opens as “Your 5-minute stretch” (or whatever length you chose). <b>Shuffle</b> swaps the moves, <b>Change</b> takes you back to your choices and <b>Save</b> keeps it in Custom.</p>`],
 ['Areas','areas,areas2',`<p><b>Explore → Areas</b> is for when one part of you needs attention. Every area has a tile with a small figure showing where it is; a dot marks areas you said feel tight.</p>
<p>Tap one to open its page: the muscles it covers, <b>2, 4 or 6 minute</b> buttons to start that area’s routine (it changes every day), the routines that work it most, programmes for it and every single move for it. <b>Customise in Build</b> opens Build with that area picked, so you can change the length, where you are or add more areas.</p>`],
 ['Programmes','programmes',`<p><b>Explore → Programmes</b> has sixteen ready-made plans, grouped by length:</p>
<ul><li><b>1 week:</b> Neck &amp; Shoulder Relief, Fresh Legs, Hands &amp; Wrists, Sleep Easy (calm evening sessions) and Steady on Your Feet.</li>
<li><b>2 weeks:</b> Desk Reset, Stand Taller, Happy Knees, Better Rotation and Commuter Reset.</li>
<li><b>3 weeks:</b> Touch Your Toes, Open Hips, Shoulder Freedom and Back Care.</li>
<li><b>4 weeks:</b> Whole Body Flow and Morning Mobility.</li></ul>
<p>Pick the plan for the length you want. Before starting you choose <b>sessions a week</b> (3, 5 or 7) and whether to include floor exercises. Sessions grow from about 6 to 10 minutes with longer holds as you go. Your programme, once started, sits at the top with its progress and a Start button.</p>
<p>It adapts: tell it a session felt too easy or too much and the next one changes, missed days ease you back in, and your weakest check-in test and tight areas get extra moves. You can run one programme at a time.</p>`],

 ['Routines and exercises','routine',`<p>A <b>routine</b> is a set of exercises played one after another, like Stand Tall or Tight Hips. Open one to choose the <b>seconds per exercise</b>, then tap Start.</p>
<p>Area routines (the ones under <b>What feels tight?</b> and the Body map) ask <b>how long you’ve got</b> instead: <b>2, 4 or 6 minutes</b> for every area (4, 8 or 12 moves at about 30 seconds each). They start at 2 minutes. They get a <b>new set of moves every day</b> from that area’s moves, so Neck on Tuesday isn’t Neck on Monday.</p>
<p>An <b>exercise</b> is a single move. Explore lists them all by body area. On its own page you can hold it for 30 seconds up to 2 minutes.</p>`],
 ['During a session','player',`<p>Each exercise plays a video with a timer. Before the next one you’ll see <b>3, 2, 1</b> with one beep. For stretches you hold, a <b>breathing pace</b> guides you: breathe in for 4 seconds and out for 6 (slower for Sleep Ready).</p>
<p>The buttons under the timer go <b>back</b>, <b>pause</b> and <b>skip</b>. Tap <b>+10 sec</b> to stay longer and ⓘ for how to do the move. For moves done on each side, Align tells you when to switch.</p>`],
 ['Exercise details','exercise',`<p>Tap any exercise in a routine’s list (or ⓘ during a session) to see how to do it, why it helps and the muscles it works. <b>Do this one</b> opens it on its own: choose how long, then Start.</p>`],
 ['Movement points','points',`<p>Every routine you finish earns points towards a weekly target. Short, regular breaks earn the most:</p>
<ul><li><b>1 point a minute</b>, plus <b>5 for each session</b> you finish. A 2-minute break is worth 7.</li>
<li><b>+5 for spreading out:</b> a session 2 hours or more after your last one that day (up to 3 a day).</li>
<li><b>+10</b> when you reach your daily minutes goal, <b>+2</b> for each move you’ve never done before and <b>+5</b> for today’s theme routine.</li>
<li>Up to 60 points a day. Weeks start on Monday.</li></ul>
<p><b>Your target</b> starts at 70 and then follows your last two weeks plus 10%, so it grows with you. A quiet week only lowers it a little.</p>
<p>Beat it and the pill turns gold. Milestone badges (points totals, targets beaten, 3 weeks in a row, spreading out, trying new moves) are in Activity → Stats → Challenges & badges.</p>`],
 ['Your Align score','score',`<p>Your score is out of 100:</p>
<ul><li><b>Flexibility, up to 70.</b> A 2-minute check-in with 4 quick self-tests (sit and reach, shoulder reach, hip opening and neck turn). You score each from 1 to 5. Do it once a month.</li>
<li><b>Consistency, up to 30.</b> Stretch on 10 of the last 14 days for full marks: 3 points a day, any routine.</li></ul>
<p>Activity → Stats shows your Movement points, streaks and minutes. Your score sits at the top of the Flexibility check-in section, with your check-in results and routines to raise your weakest test. You can re-check any time.</p>`],
 ['Your history','history',`<p>Activity → History opens with a bar chart. <b>Week</b> shows each day, <b>Month</b> each month of the year and <b>Year</b> each year, in <b>Points</b> (Movement points) or <b>Minutes</b>. In Week, “vs last week” compares with last week up to the same day. The dashed line is the daily pace to reach your weekly target (or your daily minutes goal). Use ‹ › to go back, tap a day to see its sessions, or tap a month to open it in the calendar.</p><p>Under it is a calendar of the days you stretched. Use ‹ › to go back a month, and tap a day to see its sessions.</p>`],
 ['Create your own routine','custom',`<p>In <b>Custom</b>, tap Create your own routine and pick exercises. You can set each exercise’s time, change the order, and use <b>Add again</b> to repeat a move (for example a calf stretch at the start and the end).</p>
<p><b>Share</b> sends a link so a friend gets their own copy. Paste one you’ve been sent with Add a shared routine.</p>`],
 ['Finding exercises','exercises,filters,filters2',`<p><b>Explore → Exercises</b> asks three things, like Routines: <b>Which area?</b> (swipe the row of figures), <b>Where?</b> and <b>What kind?</b> (stretch, dynamic, mobility, strength, balance, yoga, cardio). Tap Clear to see every exercise again.</p><p><b>Select exercises</b> (when you make a routine in Custom) has <b>Filters</b>. Pick any of <b>Type</b> (static or dynamic stretching, mobility, strength, balance, yoga, cardio), <b>Position</b> and <b>Area</b>, then Apply filters.</p>
<p>Within a group, an exercise can match any option you pick (Neck & posture <i>or</i> Shoulders & arms); across groups it must match all of them (and Seated). <b>Position</b> is how the exercise’s video shows it: Seated means on a chair, and sitting on a mat counts as Floor. <b>Clear filters</b> or Reset shows everything again.</p>`],
 ['Settings','',`<p>Activity → Settings:</p>
<ul><li><b>You:</b> your name and daily goal (in minutes).</li>
<li><b>Sessions:</b> exercise length, rest between exercises, the 5-second preparation, the 3-2-1 countdown, breathing pace and smart hold times (longer for deep stretches).</li>
<li><b>Sound & motion:</b> timer sounds, beep in silent mode, screen flash, voice cues and animations.</li>
<li><b>Reminders:</b> a daily notification at the time you choose.</li>
<li><b>Appearance:</b> light, dark or automatic, the accent colour, and <b>Large text while stretching</b>, which makes the move name and instructions bigger still, for reading with the phone further away.</li>
<li><b>Backup & sync:</b> keep your data safe in the cloud, or move it to a new phone, with your own code.</li>
<li><b>About:</b> <b>About Align</b> (the about page, to share with friends), this guide, <b>Privacy</b> (what’s stored and where) and <b>Share anonymous usage</b>, which you can turn off.</li></ul>`],
 ['Good to know','install',`<ul><li><b>Add Align to your Home Screen</b> and open it from there, like an app.<br><b>iPhone:</b> Safari → Share → Add to Home Screen. Reminders only work this way, and the Home Screen app keeps its own data, separate from Safari’s.<br><b>Android:</b> Chrome → menu ⋮ → Add to Home screen (or Install app). Samsung Internet: menu ≡ → Add page to → Home screen. Your history carries over.</li>
<li>Your data stays on your phone. Turn on <b>Backup & sync</b> so you don’t lose it if you delete the app or change phones.</li>
<li>Move gently and stop if anything hurts. Align isn’t medical advice: if you have an injury or condition, check with a professional first.</li></ul>`]
]
function helpGuide(){
 track('tap','help')
 const id=k=>'help'+k
 const d=modal('How Align works',`<div class="help"><div class="hcont">${helpSections.map(([t],k)=>`<button onclick="document.getElementById('${id(k)}').scrollIntoView({behavior:'smooth',block:'start'})">${t}</button>`).join('')}</div>
 ${helpSections.map(([t,img,html],k)=>`<section id="${id(k)}"><h3>${t}</h3>${html}${img?img.split(',').map(f=>`<img src="help/${f}.webp" alt="" loading="lazy" decoding="async">`).join(''):''}</section>`).join('')}</div>`)
 d.classList.add('helpd')
}
