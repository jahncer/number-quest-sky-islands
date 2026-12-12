import {guideBoard,celebrate,restart,reveal} from "./wayfinder.mjs";
import { esc, link, url } from "./ui.mjs";
import { load, progress, updateMission } from "./state.mjs?v=panel-1";
import { cue } from "../harbor/cue.mjs";
import { softenMusic } from "../audio-mix.mjs";
import { subjects } from "./library.mjs?v=atlas-whole-1";

const labels = {model:"Kiwi’s example", guided:"Try it together", mission:"Your mission", transfer:"New challenge"};
const navBtn = (id,text,cls="") => '<button type="button" class="'+cls+'" data-nav="'+id+'">'+text+'</button>';
function fresh(game) {
  return {version:game.saveVersion ?? 1,index:0,board:game.stops[0].initial(),won:false,message:"",mistakes:0,help:false,records:{}};
}

export function mountWorkshop(main, who, game, id, practice, announce, subject="math") {
  const island=subject==="math";
  const fieldLesson=!island && id!=="trade";
  const skipExample=island && game.allowSkipExample!==false;
  const key=id==="copperwing"?"guardian-math":id, map=island&&main.dataset.islandBack||url("subject",subject);
  const islandName=main.dataset.islandName;
  const homeName=island?islandName:subjects[subject]?.place;
  const read=()=>progress(load(who),key).workshop;
  function restore(value) {
    const stop=game.stops[value?.index];
    if(value?.version!==(game.saveVersion ?? 1) || !Number.isInteger(value.index) || !stop || !value.board || !value.records)return fresh(game);
    // A shorter replacement example can resume at the last playable action.
    if(!value.won && stop.frameCount && value.board.frame>=stop.frameCount) {
      return {...value,board:{...value.board,frame:stop.frameCount-1}};
    }
    return value;
  }
  let disposeEffect;
  const stored=practice?null:read();
  let state=restore(stored), last=JSON.stringify(stored), example=null, soundTimer, motionTimer;
  const events=new AbortController();
  function save() {
    if(practice)return;
    let stale=false;
    updateMission(who,key,row=>{
      if(JSON.stringify(row.workshop)!==last){stale=true;return;}
      row.workshop=state;
      row.workshopStopCount=game.stops.length;
      row.workshopStopTitle=game.stops[state.index].title;
      if(state.help)row.hints["workshop-"+state.index]=true;
      for(const [i,r] of Object.entries(state.records))if(r.kind!=="model" && r.kind!=="guided")row.answers["workshop-"+i]??={type:"workshop",step:i};
      if(state.won && state.index===game.stops.length-1)row.finished=true;
    },state.won&&!example);
    const current=stale?read():state;
    if(stale){state=restore(current);example=null;}
    last=JSON.stringify(current);
  }
  function sound(k) {
    if(document.querySelector("#music-toggle")?.getAttribute("aria-pressed")!=="true")return;
    clearTimeout(soundTimer);softenMusic("workshop",true);cue(k);
    soundTimer=setTimeout(()=>softenMusic("workshop",false),600);
  }
  function render(motion="idle",focus=null) {
    if(typeof disposeEffect==="function")disposeEffect();disposeEffect=null;
    clearTimeout(motionTimer);
    const v=example||state, stop=game.stops[v.index], done=v.won;
    const lastStop=v.index===game.stops.length-1;
    const goal=typeof stop.instruction==="function"?stop.instruction(v.board):stop.instruction;
    const reward=done?(typeof stop.reward==="function"?stop.reward(v.board):stop.reward):"";
    let action;
    if(example && done)action=navBtn("return","Back to my move","ws-primary");
    else if(done)action=lastStop?(island&&!practice&&main.dataset.nextMission?
      link(main.dataset.nextTitle?"Next mission · "+main.dataset.nextTitle:"Next island mission",main.dataset.nextMission,"ws-back")+" ":"")+
      link(homeName?"Return to "+homeName:"Return to the map",map,"ws-primary")+" "+navBtn("again","Play again"):
      navBtn("next",stop.nextLabel ?? (game.stops[v.index+1].kind==="guided"?"Try it together":game.stops[v.index+1].kind===stop.kind?"Next job":({model:"Watch Kiwi’s next example",mission:"Start your mission",transfer:"Try the new challenge"}[game.stops[v.index+1].kind])),"ws-primary");
    else action=stop.controls?.(v.board)??"";
    if(done && stop.reviewActions)action=stop.reviewActions(v.board)+action;
    const extra=example&&!done?navBtn("return","Back to my move"):!example&&!done&&v.index>0?navBtn("help","Watch Kiwi’s example"):!example&&!done&&v.index===0&&skipExample?navBtn("skip","I’m ready to try"):"";
    const heading=island?'<header class="ws-heading iq-heading"><div><small>'+esc(islandName||"Sky Islands")+'</small><h1>'+esc(game.title)+'</h1></div>'+link("← "+(islandName||"Island map"),map,"ws-back")+'</header>':
      '<header class="ws-heading"><div><small>'+esc(homeName)+'</small><h1>'+esc(game.title)+'</h1></div>'+link("← Map",map,"ws-back")+'</header>';
    const held=done?"success":v.feedback==="retry"?"retry":"idle";
    main.innerHTML='<div class="ws-game ws-'+id+(island?' iq-island':'')+'" data-subject="'+subject+'" data-index="'+v.index+'" data-won="'+done+'" data-mode="'+(example?"help":stop.kind)+'"'+(island?' data-held="'+held+'"':'')+'>'+
      heading+
      '<section class="ws-cabinet"><div class="ws-brief"><small>'+esc((example?"Replay · ":practice?"Guardian practice · ":"")+(stop.label || labels[stop.kind]))+' · '+(v.index+1)+' / '+game.stops.length+'</small>'+
      '<h2 tabindex="-1">'+esc(stop.title)+'</h2>'+(done?'':'<p>'+esc(goal)+'</p>')+'</div>'+
      '<div class="ws-scene" data-motion="'+motion+'"><div class="ws-crew" aria-hidden="true"><i class="ws-platform"></i><span class="ws-viky"><span class="actor viky-actor"></span></span><span class="ws-kiwi"><span class="actor kiwi-actor"></span></span></div>'+
      '<div class="ws-instrument">'+stop.view(v.board,stop.frameCount ? {id,title:game.title} : undefined)+'</div></div>'+
      '<div class="ws-desk">'+(v.message&&!done&&!stop.inlineFeedback?'<p class="ws-response">'+esc(v.message)+'</p>':"")+
      (done?'<p class="ws-reward" tabindex="-1">'+esc(reward||v.message||"Delivery complete!")+'</p>':"")+
      '<div class="ws-controls">'+action+'</div></div></section><div class="ws-tools">'+extra+(!example?navBtn("reset","Start over"):"")+'</div></div>';
    if(fieldLesson){
      const controls=main.querySelector(".ws-controls");
      const instrument=main.querySelector(".ws-instrument");
      if(!done && controls.childElementCount)instrument.append(controls);
      if(v.feedback==="retry" && !done){
        const feedback=main.querySelector(".ws-response");
        const target=[...instrument.querySelectorAll("[data-move]")].find(node=>!node.closest("[inert]") && node.dataset.move===focus?.move && node.dataset.value===focus?.value);
        if(feedback){
          feedback.tabIndex=-1;
          const choices=target?.closest(".hs-bench,.cg-field,.fs-tray,.ws-controls");
          const map=target?.closest(".cg-atlas");
          if(map){
            const log=map.querySelector(".cg-trace-log");
            if(map.querySelector("[data-missed=true]"))feedback.textContent=log.textContent;
            log.replaceWith(feedback);
          }else if(choices)choices.prepend(feedback);
          else if(target)target.after(feedback);
          else instrument.prepend(feedback);
        }
      }
    }
    if(done){for(const b of main.querySelectorAll('[data-move],[data-dial-move]'))b.disabled=true;}
    else stop.bind?.(main,v.board,go);
    const recommended=guideBoard(main,stop,id,v,island);
    if(done&&motion==="success")celebrate(main.querySelector(".ws-scene"));
    if(focus){
      const nodes=[...main.querySelectorAll('button:not(:disabled):not([inert] *)')];
      const el=focus.nav?nodes.find(n=>n.dataset.nav===focus.nav):focus.dial?main.querySelector('input[data-dial-move]'):
        focus.move?nodes.find(n=>n.dataset.move===focus.move&&n.dataset.value===focus.value):null;
      const nextSelector=!done && !focus.newStage && stop.nextFocus?.(v.board);
      const retryFeedback=!done && v.feedback==="retry" && main.querySelector(".ws-response");
      if(retryFeedback)retryFeedback.tabIndex=-1;
      const nextFocus=retryFeedback||(nextSelector && main.querySelector(nextSelector))||(!done&&!focus.newStage&&recommended&&!recommended.matches("[data-move=point],[data-move=trace],[data-move=mark]")&&!el?.classList.contains("wf-turn")?recommended:null)||el||main.querySelector(done?".ws-reward":".ws-brief h2");
      nextFocus.focus({preventScroll:true});
      if(done || focus.newStage || nextSelector || retryFeedback || recommended){
        const group=nextFocus.closest("[data-focus-group]");
        const visibleTarget=group && group.getBoundingClientRect().height <= window.innerHeight - 32 ? group : nextFocus;
        const box=main.querySelector(".ws-cabinet");
        const rect=box.getBoundingClientRect();
        reveal(rect.height<innerHeight-16?box:visibleTarget,false);
        if(done)reveal(main.querySelector(".ws-desk"),false);
      }
    }
    if(motion!=="idle")motionTimer=setTimeout(()=>{const scene=main.querySelector(".ws-scene");if(scene)scene.dataset.motion="idle"},1100);
  }
  function go(move,value,dial=false) {
    const v=example||state, stop=game.stops[v.index];
    if(v.won)return;
    const result=stop.act(v.board,move,value)||{};
    v.message=result.message||"";
    v.feedback=result.wrong?"retry":"";
    if(result.wrong)v.mistakes++;
    if(result.won){
      v.won=true;
      if(!example && !practice){
        const observed=stop.observationOnly || result.observationOnly;
        const evidence={kind:stop.kind, title:stop.title, firstTry:!v.mistakes, helped:v.help,
          independent:!observed&&["mission","transfer"].includes(stop.kind)&&!v.mistakes&&!v.help,
          observationOnly:!!observed, work:structuredClone(result.evidence ?? stop.evidence?.(v.board) ?? v.board),
          outcome:typeof stop.reward==="function"?stop.reward(v.board):stop.reward};
        const first=state.records[v.index];
        state.records[v.index]=first ? {...first,latest:evidence} : evidence;
      }
    }
    if(!example)save();
    if(id!=="memory" && (result.won || result.wrong))sound(result.won?"win":"retry");
    const activity=result.motion || (stop.work?.includes(move) && (island?"work":"walk"));
    render(id==="memory"?"idle":result.won?"success":result.wrong?"retry":activity||"idle",{move,value,dial});
    disposeEffect=stop.effect?.(main,v.board,result);
    announce((example||state).message || main.querySelector(".ws-reward")?.textContent || "");
  }
  if(island)main.addEventListener("change",e=>{
    const dial=e.target.closest("input[data-dial-move]");
    if(dial)go(dial.dataset.dialMove,dial.value,true);
  },{signal:events.signal});
  main.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.reviewAction){
      const v=example||state, stop=game.stops[v.index];
      if(v.won && stop.review){
        disposeEffect?.();
        disposeEffect=stop.review(main,v.board,b.dataset.reviewAction);
      }
      return;
    }
    if(b.dataset.move){const v=example||state;go(b.dataset.move,game.stops[v.index].read?.(main,b) ?? b.dataset.value ?? "");return;}
    if(!b.dataset.nav)return;
    switch(b.dataset.nav){
      case "reset":
        restart(main,game.title,()=>{example=null;state=fresh(game);save();render("idle",{newStage:true});announce(main.querySelector(".ws-brief").innerText)});
        return;
      case "skip":case "next":
        if(b.dataset.nav==="skip" && !skipExample)return;
        if(example || (!state.won&&state.index!==0) || state.index+1>=game.stops.length)return;
        state.index++;state.board=game.stops[state.index].initial();state.won=false;state.mistakes=0;state.help=false;state.message="";state.feedback="";save();break;
      case "again":{const records=state.records;state=fresh(game);state.records=records;save();break;}
      case "help":{
        state.help=true;save();example=fresh(game);
        for(let i=state.index-1;i>=0;i--)if(game.stops[i].kind==="model"){
          example.index=i;example.board=game.stops[i].initial();break;
        }
        break;
      }
      case "return":example=null;break;
    }
    render("idle",{newStage:true});announce(main.querySelector(".ws-brief").innerText);
  },{signal:events.signal});
  render();
  return {who,refresh(){if(practice)return;const value=read();if(JSON.stringify(value)!==last){state=restore(value);last=JSON.stringify(value);example=null;render();}},
    destroy(){if(typeof disposeEffect==="function")disposeEffect();events.abort();clearTimeout(soundTimer);clearTimeout(motionTimer);softenMusic("workshop",false);}};
}
