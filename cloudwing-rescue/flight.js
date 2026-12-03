(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const sky = $("sky"), canvas = $("wakes"), brush = canvas.getContext("2d");
  const sails = [...document.querySelectorAll("[data-wind]")];
  const winds = [3, 4, 6];
  const glyph = {0:"0", 1:"1/12", 2:"⅙", 3:"¼", 4:"⅓", 5:"5/12", 6:"½", 7:"7/12", 8:"⅔", 9:"¾", 10:"⅚", 11:"11/12", 12:"1"};
  const colors = {3:"#d9ffbc",4:"#c6f6ff",6:"#ffe19b"};
  // Positions are twelfths of the same fixed start-to-lighthouse course.
  const dawn = {place:"Dawn cove", goal:3, pads:{0:.70,3:.57}, intro:"Give Pipkin a lift!", move:"Pipkin waits three spaces along the flight line. Drag Viky right and release, or tap the quarter sail to practice your first flight."};
  const roost = {place:"Home roost", goal:8, pads:{8:.59}};
  const params = new URLSearchParams(location.search);
  const islandReturn = params.get("from")==="cloudwing" ? "../math.html?shore=cloudwing" : "../math.html";
  const mapLink=document.querySelector(".atlas-back");
  if(mapLink && params.get("from")==="cloudwing"){mapLink.href=islandReturn;mapLink.textContent="← Island missions";}
  const entry = params.get("view");
  const previewEntry = new Map([["adventure","sample"],["dock","dock"],["clover","clover"]]).get(entry);
  const previewSlot = previewEntry ?? params.get("run");
  const reviewRun = ["sample","dock","clover"].includes(previewSlot);
  // Explicit preview links get their own checkpoint and never replace ordinary play.
  const storageKey = "atlas-cloudwing-v2-" + (reviewRun?previewSlot:"game");
  const checkpoint = CloudwingSave.createStore({
    key: storageKey, reviewRun,
    persistent: () => localStorage,
    session: () => sessionStorage,
  });
  const audio = $("score");
  // The packaged version uses the same resolved URL for every bird on the board.
  const referenceImages = $("school-reference").content.querySelectorAll("img");
  const birdArt = referenceImages[1].getAttribute("src");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let audioCtx, sound = true, calm = reducedMotion.matches;
  let chapter = "dawn", dockStep = "half", netPlan = null;
  let position = 0, phase = "ready", crew = 0, route = [], caught = new Set();
  let active = null, aim = null, frame = 0, gesture = null, width = 1, height = 1;
  let burstTimer = 0, settleTimer = 0, calmChime = null, schoolOpen = false;
  let schoolState = null, dawnMiss = null, suspended = false;
  let windDispatch=CloudwingSave.normalizeDispatch(null);
  const dispatch=CloudwingDispatch.create($("wind-dispatch"),(action,value)=>{
    CloudwingDispatch.move(windDispatch,action,value);
    if(action==="fly" || action==="route") sceneSound(windDispatch.won?"finish":"gust");
    save();
  });
  function drawDispatch() {
    dispatch.render(!suspended && !schoolOpen && ((chapter==="echo" && netPlan?.phase==="caught") ||
      (chapter==="home" && phase==="finale")),windDispatch);
  }
  function save() {
    drawDispatch();
    checkpoint.write({
        chapter,dockStep,netPlan,windDispatch,phase:chapter==="dawn"&&phase!=="rescued"?"ready":phase,
        caught:[...caught],sound,calmChime,schoolOpen,schoolState,dawnMiss
    });
  }
  function restore() {
      const data=checkpoint.read();
      sound=data.sound;
      if(previewEntry){
        if(previewEntry!=="sample"){chapter=previewEntry;crew=1;}
        return;
      }
      windDispatch=data.windDispatch; chapter=data.chapter; dockStep=data.dockStep; netPlan=data.netPlan; phase=data.phase;
      schoolState=data.schoolState; schoolOpen=data.schoolOpen; dawnMiss=data.dawnMiss;
      caught=new Set(data.caught); calmChime=data.calmChime;
      crew=chapter==="home"?3:chapter==="echo"?2:chapter==="dawn"?Number(phase==="rescued"):1;
      if(netPlan?.phase==="caught")crew++;
      if(chapter==="home")position=8;
      if(chapter==="dawn"&&phase==="rescued"){position=3;route=[3];}
  }
  const course = () => chapter==="home"?roost:dawn;
  const xAt = tick => (.09+.82*tick/12)*width;
  const yAt = tick => (course().pads[tick] ?? .72)*height;
  const fmt = value => glyph[value] ?? (value+"/12");
  const keyFor = (from,to) => chapter+"-"+from+"-"+to;
  function announce(text) { $("voice").textContent = text; }
  function text(title, direction, say=true) {
    $("status").textContent=title; $("direction").textContent=direction;
    if(say) announce(title+" "+direction);
  }
  function sign(title="", detail="") {
    $("board-sign").hidden=!title; $("sign-title").textContent=title; $("sign-detail").textContent=detail;
  }
  function clearBurst(){clearTimeout(burstTimer);$("burst").textContent="";}
  function scatter(x,y,kind) {
    if(calm)return;
    const layer=$("sparkles"),cloud=kind==="cloud";
    for(let i=0;i<(cloud?7:11);i++) {
      const mote=document.createElement("i"),theta=(Math.PI*2*i/11)-1.3;
      const reach=(22+(i%4)*9)*Math.min(1,width/500);
      mote.className=cloud?"puff":"glint";mote.style.left=x+"px";mote.style.top=y+"px";
      layer.append(mote);
      const a=mote.animate([{opacity:.9,transform:"translate(-50%,-50%) scale(.5)"},{opacity:0,transform:"translate("+Math.cos(theta)*reach+"px,"+(Math.sin(theta)*reach+(cloud?4:10))+"px) scale("+(cloud?1.8:.3)+")"}],{duration:480+i*17,easing:"ease-out"});
      a.onfinish=()=>mote.remove();
    }
  }
  function burst(label,x,y,ms=750) {
    clearBurst();const el=$("burst");el.textContent=label;
    el.style.left=Math.max(13,Math.min(87,x/width*100))+"%";
    el.style.top=Math.max(16,y/height*100)+"%"; burstTimer=setTimeout(clearBurst,ms);
  }
  function optionLabels() {
    sky.classList.toggle("still",calm); document.body.classList.toggle("quiet",calm);
    $("sound").setAttribute("aria-pressed",String(sound));
    $("sound").textContent=sound?"♫ Sound on":"♫ Sound off";
  }
  function music() {
    if (!sound) return;
    audio.volume=.105;
    audio.play().catch(()=>{});
    try {audioCtx ??= new (window.AudioContext||window.webkitAudioContext)(); if(audioCtx.state==="suspended") audioCtx.resume().catch(()=>{});} catch {}
  }
  function tone(hz,seconds=.14,type="sine",volume=.07,delay=0,end=hz) {
    if(!sound||!audioCtx||audioCtx.state!=="running")return;
    const at=audioCtx.currentTime+delay,osc=audioCtx.createOscillator(),g=audioCtx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+seconds);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+seconds);
    osc.connect(g);g.connect(audioCtx.destination);osc.start(at);osc.stop(at+seconds+.02);
  }
  function song(pitches,span=.12){pitches.forEach((hz,i)=>tone(hz,.24,"sine",.065,i*span));}
  function arc(from,to,t,miss=false) {
    const y0=yAt(from), y1=miss ? .79*height : to===12&&phase==="homeward" ? .58*height : yAt(to);
    const lift=height*(.15+Math.min(8,to-from)*.009);
    return {x:xAt(from)+(xAt(to)-xAt(from))*t,y:y0+(y1-y0)*t-Math.sin(Math.PI*t)*lift};
  }
  function pose(x,y,angle=0) {
    $("pilot").style.left=x+"px";$("pilot").style.top=y+"px";
    $("rider").style.transform="rotate("+angle+"deg)";
    $("pointer").style.left=Math.max(0,Math.min(100,(x-xAt(0))/(xAt(12)-xAt(0))*100))+"%";
  }
  function line(from,to,progress,color,dash=[],thin=false,miss=false) {
    if(!brush)return;
    const offset=Math.min(10,width*.011);
    brush.save();brush.lineCap="round";brush.lineJoin="round";brush.setLineDash(dash);
    brush.strokeStyle=color;brush.lineWidth=thin?2.5:Math.max(4,Math.min(7,width*.009));
    if(!thin){brush.shadowColor="#208aa1";brush.shadowBlur=5}
    brush.beginPath();
    for(let i=0;i<=36;i++){const p=arc(from,to,progress*i/36,miss);if(!i)brush.moveTo(p.x,p.y-offset);else brush.lineTo(p.x,p.y-offset);}
    brush.stroke();brush.restore();
  }
  function draw() {
    if(!brush)return;
    brush.clearRect(0,0,width,height);
    let start=0;
    for(const amount of route){line(start,start+amount,1,colors[amount]);start+=amount;}
    $("landing-guide").hidden=!aim;
    if (aim) {
      line(position,position+aim,1,"#fff6bd",[6,6],true,!Object.hasOwn(course().pads,position+aim));
      const g=arc(position,position+aim,1,!Object.hasOwn(course().pads,position+aim));
      $("landing-guide").style.left=g.x+"px";$("landing-guide").style.top=g.y+"px";
    }
    if(active&&phase!=="towing")line(active.from,active.to,active.progress,"#fff7b5",[],false,!active.safe);
  }
  function characterMotion(pip, nearby=pip, passengers=pip) {
    clearTimeout(settleTimer);
    $("pilot").dataset.motion=pip;
    $("wild").dataset.motion=nearby;
    $("riders").dataset.motion=passengers;
    document.querySelector(".nest")?.setAttribute("data-motion",passengers);
  }
  function settleIn(ms) {
    settleTimer=setTimeout(()=>characterMotion("idle"),ms);
  }
  function dragCue() {
    const cue=$("drag-cue");
    cue.hidden=phase!=="ready"||!!aim||schoolOpen;
    if(!cue.hidden) {
      cue.style.left=xAt(position)+"px";
      cue.style.top=(yAt(position)-$("pilot").offsetWidth-3)+"px";
    }
  }
  function size() {
    const rect=sky.getBoundingClientRect(),scale=Math.min(window.devicePixelRatio||1,2);
    if (!rect.width || !rect.height) return;
    width=rect.width;height=rect.height;canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    if(brush)brush.setTransform(scale,0,0,scale,0,0); draw();dragCue();
    if(!active)pose(xAt(phase==="finale"?12:position),phase==="finale"?.58*height:yAt(position));
  }
  function bird(i,wait=false) {
    const b=new Image();b.src=birdArt;b.alt="";b.draggable=false;
    if(wait)b.className="wait"; else if(i>0)b.style.filter="hue-rotate("+(i===1?46:-45)+"deg)";return b;
  }
  function companion(i, className) {
    const wrapper=document.createElement("span"), actor=document.createElement("span");
    wrapper.className=className; actor.className="actor bird-actor";
    if(i>0) actor.style.filter="hue-rotate("+(i===1?46:-45)+"deg)";
    wrapper.append(actor);
    return wrapper;
  }
  function crewView() {
    $("flock-icons").replaceChildren(...[0,1,2].map(i=>bird(i,i>=crew)));
    $("flock-label").textContent=phase==="finale"?"3 of 3 home":crew+" of 3 aboard";
    $("chimes").textContent=caught.size;$("chimes").nextElementSibling.textContent=caught.size===1?"chime":"chimes";
    $("riders").replaceChildren(...Array.from({length:crew},(_,i)=>companion(i,"passenger")));
    $("riders").hidden=phase==="finale";

  }
  function stageView() {
    const layout=course();
    $("zone").textContent=phase==="finale"?"Home roost":chapter==="home"?"Homeward bound":layout.place+" · 1/3";
    $("wild").style.left=(.09+.82*layout.goal/12+.014)*100+"%";
    $("wild").style.top=layout.pads[layout.goal]*100+"%";
    $("wild").hidden=chapter!=="dawn"||crew>0;
    const touched=[0];for(const dist of route)touched.push(touched.at(-1)+dist);
    const pads=Object.entries(layout.pads);
    if(phase==="homeward"||phase==="finale")pads.push(["12",.58]);
    $("islands").replaceChildren(...pads.map(([n,y])=>{
      const tick=Number(n),p=document.createElement("div");
      p.className="perch"+(tick===0||tick===layout.goal||tick===12?" home":"")+(tick===layout.goal?" target":"")+(touched.includes(tick)?" visited":"");
      p.style.left=(.09+.82*tick/12)*100+"%";p.style.top=y*100+"%";
      const badge=document.createElement("span");badge.className="number";badge.textContent=tick===12?"Home":fmt(tick);p.append(badge);
      if(tick===12&&phase==="finale"){
        const nest=document.createElement("span");nest.className="nest";nest.dataset.motion="idle";nest.append(...[0,1,2].map(i=>companion(i,"nestling")));p.append(nest);
      }
      return p;
    }));crewView();
    $("map-words").textContent="One whole course is twelve equal spaces. Viky is at "+fmt(phase==="finale"?12:position)+". Perches: "+Object.keys(layout.pads).map(n=>fmt(Number(n))).join(", ")+". "+(chapter==="dawn"&&crew===0?"Pipkin waits at ¼.":"The crew is aboard.");
    sky.setAttribute("aria-describedby","direction map-words");
  }
  function controls() {
    $("sailbar").hidden=phase!=="ready";
    $("flightbar").hidden=phase!=="flying"||calm;
    $("eventbar").hidden=!(phase==="rescued"||phase==="finale"||phase==="ready"&&calmChime);
    $("advance").hidden=phase==="ready";
    $("advance").textContent=phase==="finale"?(params.get("from")==="cloudwing"?"Return to Cloudwing missions":"Return to the island map"):"Visit the practice dock";
    $("quiet-bell").hidden=!calmChime;
    $("spin").disabled=!active?.safe||!!active?.looped||!!active?.missedRing||!!active?.queued;
    $("spin").textContent=active?.looped?"Chime caught!":active?.queued?"Loop lined up!":active?.missedRing?"Looped!":"Loop through ring";
    const arena=chapter==="dawn"||chapter==="home";
    const busy=!!active||net.isFlying()||(chapter==="dock"&&$("math-dock").dataset.step==="flying");
    $("hint").disabled=!!active;$("hint").hidden=schoolOpen||!arena;
    $("replay").hidden=schoolOpen||chapter!=="dawn"||phase!=="rescued";$("restart").disabled=busy;$("restart").hidden=schoolOpen;
    $("studio-open").disabled=busy;dragCue();
    for(const b of sails){b.classList.toggle("selected",Number(b.dataset.wind)===aim);}
  }
  function resting(say=true) {
    if(phase==="rescued"){
      sign("Pipkin is aboard!","¼ of the whole crossing");
      text("First rescue complete!","Pipkin is safe. Fly to the practice dock. Kiwi will show you how two gusts add together.",say);
    }else if(phase==="finale"){
      sign("The cloudwings are home!","Pipkin, Clover and Echo are safe.");
      text("You brought the whole flock home.","Your island star is earned. You used two gusts to bring the birds home.",say);
    }else if(dawnMiss){
      sign();text("Back on your perch","That gust flew past the bird. Try a shorter sail.",say);
    }else{sign();text(course().intro,course().move,say);}
    stageView();controls();draw();if(!active)pose(xAt(phase==="finale"?12:position),phase==="finale"?.58*height:yAt(position));
  }
  function setAim(wind) {
    if(aim===wind)return;aim=wind;
    if(wind){tone(240+wind*45,.08,"sine",.045);text("Wind set to "+fmt(wind), "Release to fly. Slide back to Viky to cancel.",false);}
    else resting(false);
    draw();controls();
  }
  function launch(wind) {
    if(chapter!=="dawn"||schoolOpen||phase!=="ready"||!winds.includes(wind))return;
    music();clearBurst();sign();calmChime=null;aim=null;dawnMiss=null;
    const to=position+wind,safe=Object.hasOwn(course().pads,to);
    active={from:position,to,wind,safe,progress:0,start:performance.now()+(calm?0:300),duration:calm?140:1500+wind*65,looped:false,missedRing:false,spinStart:null};
    phase="flying";characterMotion("walk","idle","idle");
    if(!calm)document.querySelector(".pilot-body").animate([{transform:"translateX(-5%)"},{transform:"translateX(2%)"}],{duration:300,easing:"ease-out"});
    text("Riding the "+fmt(wind)+" wind",calm?"Watch the landing marker.":safe?"Tap the sky near the gold ring to do a loop. Space works too.":"Viky will fly the whole gust. The cloud tow catches missed landings.");
    tone(185,.34,"triangle",.06,0,510);controls();animate(performance.now());
  }
  function showRing(a) {
    $("buoy").hidden=calm||!a.safe||a.looped||a.progress>.87||phase!=="flying";
    if($("buoy").hidden)return;
    const p=arc(a.from,a.to,.52);
    $("buoy").style.left=p.x+"px";$("buoy").style.top=(p.y-$("pilot").offsetWidth*.48)+"px";
    $("buoy").classList.toggle("near",a.progress>.33&&a.progress<.65);
  }
  function catchChime(a) {
    a.queued=false;a.looped=true;caught.add(keyFor(a.from,a.to));
    const pitch=784;
    song([pitch,pitch*1.25,pitch*1.5],.075);
    $("chimes").textContent=caught.size;$("chimes").nextElementSibling.textContent=caught.size===1?"chime":"chimes";
    const at=arc(a.from,a.to,.52);const y=at.y-$("pilot").offsetWidth*.48;
    scatter(at.x,y,"gold");burst("Wind chime!",at.x,y-15,720);controls();
  }
  function loop() {
    if(!active||phase!=="flying"||calm||active.looped||active.queued||active.missedRing)return;
    const a=active;
    if(!a.safe)return;
    if(a.progress<.12){burst("Wait for the ring",xAt(a.from)+35,yAt(a.from)-50,350);return;}
    const overlap=($("pilot").offsetWidth*.32+$("buoy").offsetWidth*.35)/(xAt(a.to)-xAt(a.from));
    a.spinStart=Math.max(.34,a.progress);
    if(a.progress<.52){a.queued=true;}
    else if(a.progress<=.52+Math.min(.18,overlap)){catchChime(a);}
    else {a.missedRing=true;tone(510,.15,"triangle",.05,0,830);}
    controls();showRing(a);
  }
  function animate(now) {
    const a=active;if(!a)return;
    if(now<a.start){frame=requestAnimationFrame(animate);return;}
    if(phase==="flying"&&!a.airborne){
      a.airborne=true;characterMotion("jump",a.safe&&a.to===course().goal?"walk":"idle","jump");
    }
    const t=Math.max(0,Math.min(1,(now-a.start)/a.duration));
    a.progress=t;const p=arc(a.from,a.to,phase==="towing"?1-t:t,!a.safe);
    if(a.queued&&t>=.52&&phase==="flying")catchChime(a);
    let angle=calm?0:-12*Math.sin(2*Math.PI*t);
    if(phase==="towing")angle=calm?0:6*Math.sin(Math.PI*t);
    if(a.spinStart!==null&&!calm){const span=Math.min(.3,1-a.spinStart);angle+=360*Math.max(0,Math.min(1,(t-a.spinStart)/span));}
    pose(p.x,p.y,angle);showRing(a);draw();
    if(t<1){frame=requestAnimationFrame(animate);return;}
    if(phase==="homeward"){
      active=null;phase="finale";song([523,659,784,1047]);resting();characterMotion("success");settleIn(2100);scatter(xAt(12),height*.47,"gold");save();$("advance").focus({preventScroll:true});return;
    }
    if(phase==="towing"){
      dawnMiss=a.to;active=null;phase="ready";resting(false);const goal=course().goal;
      const clue=a.to>goal?"That gust flew past the bird. Try a shorter sail.":"No perch at "+fmt(a.to)+". Look for grass at the end of your next gust.";
      text("Back on your perch",clue);sign();settleIn(950);save();sails.find(b=>!b.disabled)?.focus({preventScroll:true});return;
    }
    if(!a.safe){
      phase="towing";characterMotion("retry","idle","retry");a.start=now;a.duration=calm?90:650;a.spinStart=null;
      scatter(p.x,p.y,"cloud");burst("Cloud tow!",p.x,p.y-16,650);text("The clouds caught Viky!","The tow returns to your last perch.");tone(340,.45,"sine",.045,0,170);controls();frame=requestAnimationFrame(animate);return;
    }
    active=null;position=a.to;route.push(a.wind);$("buoy").hidden=true;
    if(calm&&!caught.has(keyFor(a.from,a.to)))calmChime=keyFor(a.from,a.to);
    if(position===course().goal){crew=1;phase="rescued";song([523,659,784,1047]);}
    else {phase="ready";song([490,659],.09);}
    clearBurst();resting();characterMotion("success",phase==="rescued"?"success":"idle","success");settleIn(phase==="rescued"?2100:1050);save();
    if(phase==="rescued"&&!calm){
      const passenger=$("riders").lastElementChild;
      passenger.animate([{transform:"translate(155%,-105%) scale(1.65)"},{offset:.42,transform:"translate(83%,-165%) scale(1.28)"},{transform:"translate(0,0) scale(1)"}],{duration:610,easing:"ease-in-out"});
      scatter(p.x,p.y-8,"gold");
    }
    if(phase==="rescued")$("advance").focus({preventScroll:true});else sails[0].focus({preventScroll:true});
  }
  function cancelAnimation(){cancelAnimationFrame(frame);active=null;aim=null;gesture=null;clearBurst();$("buoy").hidden=true;}
  function freshAdventure(keepChimes=false) {
    cancelAnimation();characterMotion("idle");dock.close();net.close();school.close();schoolOpen=false;
    chapter="dawn";dockStep="half";netPlan=null;position=0;crew=0;route=[];phase="ready";calmChime=null;
    schoolState=null;dawnMiss=null;suspended=false;windDispatch=CloudwingSave.normalizeDispatch(null);
    if(!keepChimes)caught.clear();
    renderChapter();save();sky.focus({preventScroll:true});
  }
  function goDock() {
    chapter="dock";dockStep="half";crew=1;phase="ready";calmChime=null;
    renderChapter();save();
  }
  function openNet(index) {
    chapter=index===1?"clover":"echo";netPlan=null;phase="ready";crew=index;
    renderChapter();save();
  }
  function home() {
    net.close();chapter="home";phase="homeward";crew=3;position=8;route=[];
    $("rescue").hidden=false;size();characterMotion("jump","idle","jump");
    active={from:position,to:12,safe:true,progress:0,start:performance.now(),duration:calm?160:1550,spinStart:null};
    clearBurst();sign();calmChime=null;stageView();text("Homeward bound!","All three cloudwings are flying with you.");controls();save();animate(active.start);
  }
  function begin(e) {
    if(!e.isPrimary||e.button!==0)return;
    if(phase==="flying"){e.preventDefault();loop();return;}
    if(phase!=="ready")return;
    music();gesture={id:e.pointerId,x:e.clientX};sky.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if(!gesture||gesture.id!==e.pointerId||phase!=="ready")return;
    const delta=e.clientX-gesture.x;
    if(delta<Math.max(11,width*.015)){setAim(null);return;}
    const ticks=delta/(width*.82)*12;
    setAim(winds.reduce((best,n)=>Math.abs(ticks-n)<Math.abs(ticks-best)?n:best));
  }
  function end(e) {
    if(!gesture||gesture.id!==e.pointerId)return;
    move(e);const choice=aim;gesture=null;
    if(sky.hasPointerCapture(e.pointerId))sky.releasePointerCapture(e.pointerId);
    if(choice)launch(choice);
    else if(phase==="ready")text("Stretch a wind ribbon","Drag right from Viky, then let go. You can also tap a sail below.");
  }
  sky.addEventListener("pointerdown",begin);sky.addEventListener("pointermove",move);sky.addEventListener("pointerup",end);
  sky.addEventListener("pointercancel",()=>{gesture=null;setAim(null);});
  sails.forEach(b=>b.addEventListener("click",()=>launch(Number(b.dataset.wind))));
  $("spin").onclick=loop;
  document.addEventListener("keydown",e=>{
    if((chapter!=="dawn"&&chapter!=="home")||schoolOpen||suspended||document.querySelector("dialog[open]")||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==="Space"&&phase==="flying"){e.preventDefault();loop();}
    else if(e.key==="Escape"&&gesture){gesture=null;setAim(null);}
    else if(e.target===sky&&phase==="ready"&&["1","2","3"].includes(e.key)){e.preventDefault();launch(winds[Number(e.key)-1]);}
  });
  $("advance").onclick=()=>{music();if(phase==="finale")location.assign(islandReturn);else if(chapter==="dawn"&&phase==="rescued")goDock();};
  $("quiet-bell").onclick=()=>{if(!calmChime)return;music();caught.add(calmChime);calmChime=null;song([784,1047,1319],.07);crewView();controls();announce("Wind chime collected.");save();};
  $("restart").onclick=()=>{if(!active&&confirm("Start a new rescue run from Dawn cove?"))freshAdventure();};
  $("replay").onclick=()=>{if(chapter==="dawn"&&phase==="rescued")freshAdventure(true);};
  $("sound").onclick=()=>{sound=!sound;if(sound)music();else {audio.pause();audioCtx?.suspend().catch(()=>{});}optionLabels();save();};
  const studio=createCharacterStudio(()=>calm);
  function sceneSound(event) {
    music();
    if(event==="finish"||event==="catch")song([523,659,784,1047],.09);
    else if(event==="land")song([523,659],.08);
    else if(event==="retry")tone(440,.22,"sine",.04,0,330);
    else if(event==="launch"||event==="gust")tone(event==="gust"?310:220,.22,"triangle",.045,0,550);
    else tone(440,.12,"sine",.036);
  }
  const dock=createMathDock({
    mount:$("math-dock"),calm:()=>calm,sound:sceneSound,
    onSave:step=>{dockStep=step;controls();save();},onContinue:()=>openNet(1)
  });
  const net=createNetRescue({
    mount:$("net-rescue"),calm:()=>calm,sound:sceneSound,
    onSave:state=>{netPlan=state;crew=state.index+Number(state.phase==="caught");controls();save();},
    onCatch:()=>crewView(),onContinue:index=>{if(index===1)openNet(2);else home();}
  });
  function renderChapter() {
    const arena=chapter==="dawn"||chapter==="home";
    $("rescue").hidden=!arena;dock.close();net.close();crewView();
    if(chapter==="dock")dock.open(dockStep);
    else if(chapter==="clover"||chapter==="echo")net.open(chapter==="clover"?1:2,netPlan);
    else if(chapter==="home"&&phase==="homeward"){home();}
    else{size();resting(false);}
    controls();drawDispatch();
  }
  const school=createFlightSchool({
    mount:$("school"),pilotSrc:referenceImages[0].getAttribute("src"),calm:()=>calm,sound:sceneSound,
    onSave:state=>{schoolState=state;save();},
    onExit:()=>{
      schoolState=school.snapshot?.() ?? schoolState;
      school.close();schoolOpen=false;document.querySelector(".flock").hidden=false;save();
      renderChapter();
      if(chapter==="dawn"||chapter==="home"){
        (phase==="ready"?sky:$("advance")).focus({preventScroll:true});
        announce($("status").textContent+" "+$("direction").textContent);
      }
    }
  });
  function openSchool() {
    if(active||schoolOpen||net.isFlying())return;
    schoolOpen=true;gesture=null;aim=null;controls();
    dock.close();net.close();$("rescue").hidden=true;document.querySelector(".flock").hidden=true;school.open(schoolState);save();
  }
  $("hint").onclick=openSchool;
  function getMapState() {
    const order=["dawn","dock","clover","echo","home"];
    const names={dawn:"Dawn Cove",dock:"Practice dock",clover:"Clover’s rescue",echo:"Echo’s rescue",home:"Home roost"};
    const current=order.indexOf(chapter);
    const completed=order.filter((id,index)=>index<current ||
      id==="dawn"&&phase==="rescued" || id==="dock"&&dockStep==="done" ||
      id===chapter&&netPlan?.phase==="caught" || id==="home"&&phase==="finale");
    const visiblePhase=schoolOpen?"practice":chapter==="dock"?dockStep:
      (chapter==="clover"||chapter==="echo") ? netPlan?.phase ?? "planning" : phase;
    return {chapter,phase:visiblePhase,schoolOpen,completed,
      title:schoolOpen?"Flight School":names[chapter],
      canSave:checkpoint.canSave()};
  }
  function pause() {
    if(suspended)return;
    suspended=true;
    if(schoolOpen)schoolState=school.snapshot?.() ?? schoolState;
    if(chapter==="dock")dockStep=dock.snapshot();
    if(chapter==="clover"||chapter==="echo")netPlan=net.snapshot();
    if(phase==="towing" && active)dawnMiss=active.to;
    if(chapter==="dawn" && phase!=="rescued")phase="ready";
    cancelAnimation();clearTimeout(settleTimer);
    dock.close();net.close();school.close();audio.pause();
    save();
  }
  function resume() {
    if(!suspended)return;
    suspended=false;
    const returnToSchool=schoolOpen;
    schoolOpen=false;
    renderChapter();
    if(returnToSchool)openSchool();
    if(sound&&audioCtx&&!document.hidden)music();
  }
  reducedMotion.addEventListener("change",()=>{
    calm=reducedMotion.matches;optionLabels();
    school.refreshMotion();dock.refreshMotion();net.refreshMotion();
    if(active&&calm){active.start=performance.now();active.duration=100;}
    controls();
  });
  document.addEventListener("pointerdown",event=>{
    if(event.target.closest("#sound") || document.hidden || suspended)return;
    music();
  },{passive:true});
  document.addEventListener("keydown",event=>{
    if(event.key!=="Tab"&&!event.metaKey&&!event.ctrlKey&&!document.hidden&&!suspended)music();
  });
  let hiddenPause=false;
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){hiddenPause=!suspended;pause();}
    else if(hiddenPause){hiddenPause=false;resume();if(sound&&audioCtx)music();}
  });
  let pagePause=false;
  window.addEventListener("pagehide",()=>{pagePause=!suspended;pause();});
  window.addEventListener("pageshow",event=>{
    if(event.persisted&&(pagePause||hiddenPause)&&!document.querySelector("dialog[open]")){
      pagePause=false;hiddenPause=false;resume();
    }
  });
  $("hint").setAttribute("aria-controls","school");
  $("sky").setAttribute("aria-keyshortcuts","1 2 3 Space");
  document.querySelector(".ticks").replaceChildren(...Array.from({length:13},()=>document.createElement("i")));
  restore();optionLabels();
  const returnToSchool=schoolOpen;schoolOpen=false;
  renderChapter();if(returnToSchool)openSchool();
  new ResizeObserver(size).observe(sky);
  if(previewEntry){
    save();
    try{history.replaceState(null,"",location.pathname+"?run="+previewSlot);}catch{}
  }
  if(entry==="school")openSchool();
  if(entry==="studio")studio.open();
  window.cloudwingAdventure={getMapState,pause,resume,restart:()=>freshAdventure()};
  window.dispatchEvent(new Event("cloudwing:ready"));
})();
