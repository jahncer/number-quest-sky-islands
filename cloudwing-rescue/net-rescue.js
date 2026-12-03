(() => {
  "use strict";

  const courses = {
    1: { name: "Clover", place: "Mistfall Reach", parts: 12, unit: "twelfths",
      gusts: [3, 4], signs: ["¼", "⅓"], words: ["one quarter", "one third"], color: "clover" },
    2: { name: "Echo", place: "Echo Narrows", parts: 6, unit: "sixths",
      gusts: [3, 1], signs: ["½", "⅙"], words: ["one half", "one sixth"], color: "echo" }
  };
  const div = (parent, cls) => parent.querySelector(".nr-" + cls);
  const clip = (v,lo,hi) => Math.max(lo,Math.min(hi,v));

  window.createNetRescue = function ({mount,calm,sound,onCatch,onContinue,onSave}) {
    mount.classList.add("nr-rescue");
    mount.hidden = true;
    mount.innerHTML = `
      <div class="nr-stage">

        <div class="nr-badges"><b class="nr-place"></b><b class="nr-mission"></b></div>
        <div class="nr-report" aria-label="Wind report">
          <span><i aria-hidden="true"></i> First gust <b></b></span><strong aria-hidden="true">+</strong>
          <span><i aria-hidden="true"></i> Next gust <b></b></span>
        </div>
        <div class="nr-outcome" hidden><strong></strong><span></span></div>
        <div class="nr-measure" hidden>
          <h3>How far does each gust go?</h3><p class="nr-measure-intro"></p><div class="nr-strips"></div>
        </div>
        <div class="nr-track">
          <span class="nr-viky" data-motion="idle" aria-hidden="true"><span class="crew-coach" aria-hidden="true"><span class="actor kiwi-actor"></span></span><span class="actor viky-actor"></span><span class="glider-art"></span></span>
          <div class="nr-rail-bg"></div>
          <div class="nr-flightzone" aria-hidden="true">
            <svg class="nr-trails" viewBox="0 0 1000 100" preserveAspectRatio="none"></svg>
            <span class="nr-wind-label nr-one"></span><span class="nr-wind-label nr-two"></span>
            <span class="nr-bird" data-motion="idle" hidden><span class="actor bird-actor"></span></span>
          </div>
          <div class="nr-prediction" aria-hidden="true" hidden></div>
          <div class="nr-ticks" aria-hidden="true"></div>
          <span class="nr-net" aria-hidden="true" hidden><i></i></span>
          <span class="nr-net-tag nr-tick-tag" aria-hidden="true" hidden></span>
          <span class="nr-bird-tag nr-tick-tag" aria-hidden="true" hidden></span>
          <span class="nr-axis-label nr-zero" aria-hidden="true">Start · 0</span>
          <span class="nr-axis-label nr-mid" aria-hidden="true">½</span>
          <span class="nr-axis-label nr-full" aria-hidden="true">1 whole</span>
          <div class="nr-selector" role="slider" tabindex="0" aria-label="Choose where the bird will land"
            aria-orientation="horizontal" aria-valuemin="0" aria-describedby="nr-net-help"></div>
        </div>
      </div>
      <div class="nr-console">
        <h2 class="nr-title" tabindex="-1"></h2><span class="nr-line-size"></span><p class="nr-copy" id="nr-net-help"></p>
        <div class="nr-adjust"><div class="nr-stepper"><button type="button" class="nr-left" aria-label="Move net one mark left">◀</button>
            <output class="nr-plan-text"></output><button type="button" class="nr-right" aria-label="Move net one mark right">▶</button></div>
          <button type="button" class="nr-release nr-main">Start the flight</button></div>
        <div class="nr-other"><button type="button" class="nr-show-example" aria-controls="nr-example-title">Practice adding with Kiwi ↓</button>
          <button type="button" class="nr-help">See fraction strips</button>
          <button type="button" class="nr-action nr-main" hidden></button></div>
        <p class="nr-announcer sr" role="status" aria-live="polite" aria-atomic="true"></p>
      </div>
      <section class="nr-example" aria-labelledby="nr-example-title" hidden>
        <h3 id="nr-example-title" tabindex="-1">Practice adding with Kiwi</h3>
        <p>Kiwi flies ¼ of the path, then ⅙ of the same path. Help her find her landing spot.</p>
        <div class="nr-model">
          <div class="nr-model-key"><strong class="nr-model-gust"></strong><b class="nr-model-equation"></b></div>
          <div class="nr-model-groups" aria-hidden="true"></div>
          <p class="nr-model-why"></p>
        </div>
        <figure class="nr-pip-figure" aria-label="Kiwi’s flight on a path with 12 equal spaces">
          <figcaption>Kiwi’s flight · 12 equal spaces = 1 whole path</figcaption>
          <div class="nr-mini-track" aria-hidden="true">
            <span class="nr-mini-first"></span><span class="nr-mini-second"></span>
            <span class="nr-mini-pilot" data-motion="idle"><i class="actor kiwi-actor"></i></span>
          </div>
          <div class="nr-mini-labels" aria-hidden="true"></div>
        </figure>
        <div class="nr-model-step">
          <p class="nr-model-message" role="status" aria-live="polite" aria-atomic="true"></p>
          <div class="nr-start-choices" role="group" aria-label="Choose where the second gust starts" hidden>
            <button type="button" data-start="0">Start at 0</button>
            <button type="button" data-start="3">Start at 3</button>
            <button type="button" data-start="5">Start at 5</button>
          </div><button type="button" class="nr-practice"></button>
        </div>
        <p class="nr-example-turn" hidden><strong>Your turn with Clover.</strong> Her second gust is ⅓. Start counting it where her first gust ends. Where should your net go?</p>
        <button type="button" class="nr-to-net">Back to Clover’s rescue ↑</button>
      </section>`;

    const el = name => div(mount, name);
    const track = el("track"), slider = el("selector"), bird = el("bird");
    const title = el("title"), copy = el("copy"), help = el("help"), action = el("action");
    const netNode = el("net"), outcome = el("outcome"), measure = el("measure");
    const trails = el("trails"), firstLabel = el("one"), secondLabel = el("two");
    const planText = el("plan-text"), release = el("release");
    let index = 1, course = courses[1], phase = "planning", net = null, measuring = false;
    let frame = 0, launched = 0, windChanged = false, dragging = null, continuing = false;
    let helpFocus = "rescue";
    const total = () => course.gusts[0] + course.gusts[1];
    const at = n => n / course.parts * 100;
    const fraction = n => n === 0 ? "0" : n === course.parts ? "1 whole" : n + "/" + course.parts;
    const snapshot = () => ({index, net, phase: phase === "flying" ? "planning" : phase, measuring, modelStep, modelStart, modelFirstStart, helpFocus});
    const persist = () => onSave?.(snapshot());
    const emit = ev => sound?.(ev);
    const say = line => {el("announcer").textContent=line;};
    const quiet = () => Boolean(calm?.());

    // This model has a different wind report and a separate position from the rescue.
    const modelPositions = [0, 3, 4, 5];
    const modelDirections = [
      "Start at 0. Move Kiwi to the end of the green group.",
      "The green gust has landed. Where should the two-space gold gust start so the ride continues without a gap?",
      "The gusts meet at mark 3. Kiwi crossed one gold space to reach 4. Fly the last space.",
      "Kiwi crossed 5 of the path’s 12 spaces. That’s 5/12. Together, ¼ + ⅙ = 3/12 + 2/12 = 5/12."
    ];
    const modelActions = ["Move Kiwi 3 spaces", "Move Kiwi 1 space", "Move Kiwi 1 more space", "Try Kiwi’s flight again"];
    let modelStep = 0, modelStart = null, modelFirstStart = null;
    const rulerLabels = el("mini-labels");
    for(let mark=0;mark<=12;mark++){
      const label=document.createElement("span");
      label.textContent=String(mark);
      label.style.left=(mark/12*100)+"%";
      rulerLabels.append(label);
    }
    function drawExample() {
      const initial=modelStep===0, position=modelPositions[modelStep];
      const groupCount=initial?4:6, spacesPerGroup=12/groupCount;
      el("model-gust").textContent=initial?"First gust · ¼":"Second gust · ⅙";
      el("model-equation").textContent=initial?"12 ÷ 4 = 3":"12 ÷ 6 = 2";
      el("model-why").textContent=initial
        ?"A quarter is one of four equal groups. Count the 3 spaces in the green group."
        :"A sixth is one of six equal groups. Count the 2 spaces in the gold group.";
      const groups=el("model-groups");
      groups.dataset.gust=initial?"first":"second";
      groups.replaceChildren(...Array.from({length:groupCount},()=>{
        const group=document.createElement("span");
        for(let space=0;space<spacesPerGroup;space++)group.append(document.createElement("i"));
        return group;
      }));
      el("mini-track").style.setProperty("--pip-position",(position/12*100)+"%");
      el("mini-first").style.width=(Math.min(3,position)/12*100)+"%";
      const trying=modelStep===1 && modelStart!==null;
      el("mini-second").style.left=((trying?modelStart:3)/12*100)+"%";
      el("mini-second").style.width=((trying?2:Math.max(0,position-3))/12*100)+"%";
      el("mini-second").classList.toggle("nr-misplaced",trying);
      el("start-choices").hidden=modelStep!==1;
      el("practice").hidden=modelStep===1;
      rulerLabels.querySelector(".nr-here")?.classList.remove("nr-here");
      rulerLabels.children[position].classList.add("nr-here");
      el("model-message").textContent=trying?(modelStart===0
        ?"At 0, the gold strip covers two green spaces Kiwi already flew. Try placing its start where the green strip ends."
        :"At 5, there are two empty spaces between gusts. Move the start of the gold strip back until the strips touch."):modelDirections[modelStep];
      el("practice").textContent=modelActions[modelStep];
      el("example-turn").hidden=modelStep!==3;
    }
    el("start-choices").onclick=event=>{
      const button=event.target.closest("button[data-start]");
      if(!button || modelStep!==1)return;
      modelStart=Number(button.dataset.start);
      if(modelFirstStart===null)modelFirstStart=modelStart;
      if(modelStart===3)modelStep=2;
      drawExample();helpFocus="example";persist();
      if(modelStep===2)el("practice").focus({preventScroll:true});
    };
    el("practice").onclick=()=>{
      if(modelStep===1)return;
      if(modelStep===3){modelStart=null;}
      modelStep=(modelStep+1)%modelPositions.length;
      drawExample();
      helpFocus = "example"; persist();
      if(modelStep===1)el("start-choices").querySelector("button").focus({preventScroll:true});
    };

    function setUpCourse() {
      el("place").textContent = course.place;
      el("mission").textContent = course.name + "’s rescue";
      release.textContent = "Fly, "+course.name+"!";
      el("line-size").textContent=course.parts+" equal spaces";
      const [a,b] = el("report").querySelectorAll("span b");
      a.textContent=course.signs[0]; b.textContent=course.signs[1];
      el("report").setAttribute("aria-label", windReport());
      slider.setAttribute("aria-valuemax", course.parts);
      track.style.setProperty("--parts",course.parts);
      el("ticks").replaceChildren(...Array.from({length:course.parts+1},(_,i)=>{
        const t=document.createElement("i");
        t.style.left=at(i)+"%";
        if(i===0||i===course.parts||2*i===course.parts) t.className="nr-anchor";
        return t;
      }));
      mount.dataset.cloudwing=course.color;
      el("measure-intro").textContent="Each strip is the whole path. Count the spaces in one colored group.";
      el("strips").replaceChildren(...course.gusts.map((gust,i)=>{
        const row=document.createElement("div");row.className="nr-strip-row";
        const sign=document.createElement("strong");sign.textContent=course.signs[i];
        const strip=document.createElement("div");strip.className="nr-strip";
        strip.setAttribute("aria-hidden","true");
        for(let j=0;j<course.parts;j++){
          const cell=document.createElement("i");
          if(j<gust)cell.classList.add("nr-filled");
          if((j+1)%gust===0&&j+1<course.parts)cell.classList.add("nr-group-end");
          strip.append(cell);
        }
        const eq=document.createElement("b");eq.textContent=gust+"/"+course.parts;
        row.setAttribute("aria-label",course.words[i]+" is "+gust+" of "+course.parts+" equal spaces");
        row.append(sign,strip,eq);return row;
      }));
      trails.replaceChildren();
      const bounds=[0,course.gusts[0],total()];
      for(let i=0;i<2;i++){
        const x1=at(bounds[i])*10,x2=at(bounds[i+1])*10;
        for(const cls of ["nr-outline","nr-stroke"]){
          const path=document.createElementNS("http://www.w3.org/2000/svg","path");
          path.setAttribute("class",cls+" nr-leg-"+i);
          path.setAttribute("d","M "+x1+" 100 Q "+(x1+x2)/2+" -54 "+x2+" 100");
          path.setAttribute("pathLength","1");
          path.setAttribute("vector-effect","non-scaling-stroke");
          trails.append(path);
        }
      }
      firstLabel.textContent="First · "+course.signs[0];
      secondLabel.textContent="Then · "+course.signs[1];
      firstLabel.style.left=at(course.gusts[0]/2)+"%";
      secondLabel.style.left=at(course.gusts[0]+course.gusts[1]/2)+"%";
    }

    function windReport(){
      return "Starting at the dock, the first gust carries "+course.name+" "+course.words[0]+
        " of the whole crossing. The next gust carries her "+course.words[1]+" of that same crossing, farther to the right.";
    }
    function drawLeg(i,p) {
      trails.querySelectorAll(".nr-leg-"+i).forEach(path=>{
        path.style.visibility=p===0?"hidden":"visible";
        path.style.strokeDashoffset=String(1-p);
      });
    }
    function trace(first,second) {
      drawLeg(0,first);drawLeg(1,second);
      firstLabel.hidden=first<.7;secondLabel.hidden=second<.7;
    }
    function moveBird(ticks,lift=0) {
      bird.style.left=at(ticks)+"%"; bird.style.bottom=lift+"%";
    }
    function showPlan() {
      const exists=net!==null;
      el("viky").dataset.side = !measuring && net !== null && net > course.parts * 2 / 3 ? "left" : "right";
      mount.classList.toggle("reading-strips",measuring);
      el("viky").style.left=at(measuring?0:net??0)+"%";
      netNode.hidden=!exists||measuring;
      el("prediction").hidden=!exists||measuring;
      const result=phase==="miss"||phase==="caught";
      const netTag=el("net-tag"), birdTag=el("bird-tag");
      netTag.hidden=!exists||measuring;
      birdTag.hidden=!result||measuring;
      if(exists) {
        netTag.textContent=phase==="caught"?"Catch · "+fraction(net):"Net · "+fraction(net);
        netTag.style.left=clip(at(net),3,97)+"%";
        netNode.style.left=at(net)+"%";el("prediction").style.width=at(net)+"%";
      }
      if(result){birdTag.style.left=at(total())+"%";birdTag.textContent=course.name+" · "+fraction(total());}
      slider.setAttribute("aria-valuenow",net??0);
      slider.setAttribute("aria-valuetext",exists?"Net "+net+" spaces from the start of the "+course.parts+"-space path":"Choose a mark for your net.");
      planText.textContent=exists?"Your net · "+fraction(net):"Tap a mark";
      el("left").disabled=net===0;
      el("right").disabled=net===course.parts;
      release.disabled=!exists;
    }
    function render() {
      mount.dataset.phase=phase;
      el("viky").dataset.motion=({planning:"idle",flying:"walk",miss:"retry",caught:"success"})[phase];

      mount.classList.toggle("nr-quiet",quiet());
      const planning=phase==="planning", miss=phase==="miss", caught=phase==="caught", flying=phase==="flying";
      slider.tabIndex=planning&&!measuring?0:-1;
      slider.setAttribute("aria-disabled",String(!planning||measuring));
      measure.hidden=!measuring;
      el("line-size").hidden=!planning||measuring;
      el("report").hidden=measuring||caught;
      el("adjust").hidden=!planning||measuring;
      help.hidden=measuring||caught||flying;
      el("example").hidden=index!==1||!(planning||miss);
      el("show-example").hidden=el("example").hidden;
      action.hidden=!(measuring||miss||caught);
      action.textContent=measuring?(miss?"Back to my flight":"Back to my net →"):miss?"Move my net →":index===1?"Find Echo →":"Fly the flock home →";
      outcome.hidden=!caught||measuring;
      if(caught){
        outcome.querySelector("strong").textContent=course.name+" is safe!";
        outcome.querySelector("span").textContent=course.signs[0]+" + "+course.signs[1]+" = "+(index===2?"4/6 = ⅔":fraction(total()));
      }
      if(measuring) {
        title.textContent="Put the two distances together";
        copy.textContent="From 0, count "+course.gusts[0]+" spaces for the first gust. From that mark, count "+course.gusts[1]+" more. Where do you finish?";
      } else if(miss){
        title.textContent="Follow the two jumps";
        copy.textContent="Your net was at "+fraction(net)+". "+course.name+" went "+course.gusts[0]+" spaces, then "+course.gusts[1]+" more. Move your net to the end of the gold trail.";
      } else if(caught){
        title.textContent=course.name+" landed in your net!";
        copy.textContent="She flew "+course.gusts[0]+" spaces, then "+course.gusts[1]+" more. You caught her at "+fraction(total())+" of the path.";
      } else if(flying){
        title.textContent="Here comes "+course.name+"!";
        copy.textContent="Follow the two gusts to your net.";
      } else{
        title.textContent="Where will "+course.name+" land?";
        copy.textContent="From 0, she flies "+course.signs[0]+" of the path, then "+course.signs[1]+" of the same path. "+
          (net===null?"Tap the line to put your net where she’ll land.":"Your net is at "+fraction(net)+". Tap “Fly, "+course.name+"!” to try it.");
      }
      bird.hidden=planning||measuring;
      if(planning||measuring) trace(0,0);
      if((miss||caught)&&!measuring){
        trace(1,1);moveBird(total(),caught?2:12);bird.dataset.motion=caught?"success":"retry";
      }
      showPlan();
    }

    function choose(value,announce) {
      if(phase!=="planning"||measuring)return;
      const n=clip(Math.round(value),0,course.parts);
      if(net===n)return;
      net=n;render();persist();
      if(announce){emit("place");say("Net at "+fraction(net)+".");}
    }
    function xMark(x) {
      const box=slider.getBoundingClientRect();
      return (x-box.left)/box.width*course.parts;
    }
    slider.addEventListener("pointerdown",e=>{
      if(!e.isPrimary||e.button!==0||phase!=="planning"||measuring)return;
      dragging={id:e.pointerId,start:e.clientX};slider.setPointerCapture(e.pointerId);
    });
    slider.addEventListener("pointermove",e=>{
      if(dragging?.id===e.pointerId&&Math.abs(e.clientX-dragging.start)>5)choose(xMark(e.clientX),false);
    });
    slider.addEventListener("pointerup",e=>{
      if(dragging?.id!==e.pointerId)return;
      dragging=null;
      choose(xMark(e.clientX),false);emit("place");say("Net at "+fraction(net)+".");
      if(slider.hasPointerCapture(e.pointerId))slider.releasePointerCapture(e.pointerId);
    });
    slider.addEventListener("pointercancel",()=>{dragging=null;});
    slider.addEventListener("keydown",e=>{
      if(phase!=="planning"||measuring)return;
      const val=net??0;
      const keys={ArrowRight:val+1,ArrowUp:val+1,ArrowLeft:val-1,ArrowDown:val-1,Home:0,End:course.parts," ":val,Enter:val};
      if(Object.hasOwn(keys,e.key)){e.preventDefault();choose(keys[e.key],true);}
    });
    el("left").onclick=()=>choose((net??1)-1,true);
    el("right").onclick=()=>choose((net??0)+1,true);

    function settle() {
      if(phase!=="flying")return;
      cancelAnimationFrame(frame);frame=0;
      phase=net===total()?"caught":"miss";
      emit(phase==="caught"?"catch":"retry");render();persist();
      if(phase==="caught"&&!quiet()&&netNode.animate){
        netNode.animate([{transform:"translate(-50%,35%) scale(1,1)"},{offset:.42,transform:"translate(-50%,49%) scale(1.18,.74)"},{offset:.72,transform:"translate(-50%,25%) scale(.93,1.12)"},{transform:"translate(-50%,35%) scale(1,1)"}],{duration:430,easing:"ease-out"});
      }
      if(phase==="caught")onCatch?.(index);
      title.focus({preventScroll:true});
      say(title.textContent+" "+copy.textContent);
    }
    function animate(now) {
      if(phase!=="flying")return;
      const elapsed=now-launched;
      // Both gusts have time to read, even a short final leg. Pause at their junction.
      const first=clip(elapsed/900,0,1);
      const second=clip((elapsed-1150)/800,0,1);
      if(second>0&&!windChanged){windChanged=true;emit("gust");}
      trace(first,second);
      const t=second>0?second:first;
      moveBird(course.gusts[0]*first+course.gusts[1]*second,4*t*(1-t)*77);
      if(elapsed>=1950){settle();return;}
      frame=requestAnimationFrame(animate);
    }
    release.onclick=()=>{
      if(net===null||phase!=="planning"||measuring)return;
      phase="flying";windChanged=false;launched=performance.now();
      emit("launch");render();persist();moveBird(0);bird.dataset.motion="jump";say("Released. Here comes "+course.name+".");
      if(quiet())settle();else frame=requestAnimationFrame(animate);
    };
    help.onclick=()=>{
      if(phase==="flying"||phase==="caught")return;
      measuring=true;helpFocus="rescue";render();persist();title.focus({preventScroll:true});say(copy.textContent);
    };
    el("show-example").onclick=()=>{
      helpFocus="example";persist();
      const heading=mount.querySelector("#nr-example-title");
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:"start"});
    };
    el("to-net").onclick=()=>{
      if(index!==1||(phase!=="planning"&&phase!=="miss"))return;
      measuring=false;helpFocus="rescue";
      render();persist();
      (phase==="planning"?slider:title).focus({preventScroll:true});
      track.scrollIntoView({block:"center"});
    };
    action.onclick=()=>{
      if(measuring){measuring=false;render();persist();(phase==="planning"?slider:title).focus({preventScroll:true});return;}
      if(phase==="miss"){phase="planning";render();persist();slider.focus({preventScroll:true});return;}
      if(phase==="caught"&&!continuing){continuing=true;onContinue?.(index);}
    };
    function close(){
      cancelAnimationFrame(frame);frame=0;
      if(dragging && slider.hasPointerCapture(dragging.id))slider.releasePointerCapture(dragging.id);
      dragging=null;mount.hidden=true;
    }
    function open(i,saved){
      close();if(!Object.hasOwn(courses,i))return;
      index=Number(i);course=courses[i];measuring=false;continuing=false;
      const sameCourse=saved&&saved.index===index;
      const validNet=sameCourse&&Number.isInteger(saved.net)&&saved.net>=0&&saved.net<=course.parts;
      net=validNet?saved.net:null;phase="planning";
      if(validNet&&saved.phase==="caught"&&net===total())phase="caught";
      if(validNet&&saved.phase==="miss"&&net!==total())phase="miss";
      modelStep=sameCourse&&Number.isInteger(saved.modelStep)&&saved.modelStep>=0&&saved.modelStep<modelPositions.length?saved.modelStep:0;
      modelStart=sameCourse&&[0,3,5].includes(saved.modelStart)?saved.modelStart:null;
      modelFirstStart=sameCourse&&[0,3,5].includes(saved.modelFirstStart)?saved.modelFirstStart:null;
      measuring=Boolean(sameCourse&&saved.measuring&&phase!=="caught");
      helpFocus=sameCourse&&index===1&&saved.helpFocus==="example"&&phase!=="caught"?"example":"rescue";
      if(index===1)drawExample();
      mount.hidden=false;setUpCourse();render();
      const heading=helpFocus==="example"?mount.querySelector("#nr-example-title"):title;
      heading.focus({preventScroll:true});
      if(helpFocus==="example")heading.scrollIntoView({block:"start"});
    }
    function refreshMotion(){mount.classList.toggle("nr-quiet",quiet());if(!mount.hidden&&phase==="flying"&&quiet())settle();}
    return {open,close,snapshot,refreshMotion,isFlying:()=>!mount.hidden&&phase==="flying"};
  };
})();
