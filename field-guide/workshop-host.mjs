import { esc, link, url } from "./ui.mjs";
import { load, progress, updateMission } from "./state.mjs?v=panel-1";
import { cue } from "../harbor/cue.mjs";
import { softenMusic } from "../audio-mix.mjs";

const labels = {model:"Kiwi’s example", guided:"Try it together", mission:"Your mission", transfer:"New challenge"};
const navBtn = (id,text,cls="") => '<button type="button" class="'+cls+'" data-nav="'+id+'">'+text+'</button>';
function fresh(game) {
  return {version:1,index:0,board:game.stops[0].initial(),won:false,message:"",mistakes:0,help:false,records:{}};
}

export function mountWorkshop(main, who, game, id, practice, announce) {
  const key=id==="copperwing"?"guardian-math":id, map=url("subject","math");
  const read=()=>progress(load(who),key).workshop;
  function restore(value) {
    return value?.version===1 && Number.isInteger(value.index) && game.stops[value.index] && value.board && typeof value.records==="object"
      ? value : fresh(game);
  }
  let state=restore(practice?null:read()), last=JSON.stringify(state), example=null, soundTimer, motionTimer;
  const events=new AbortController();
  function save() {
    if(practice)return;
    let stale=false;
    updateMission(who,key,row=>{
      if(row.workshop && JSON.stringify(row.workshop)!==last){stale=true;return;}
      row.workshop=state;
      if(state.help)row.hints["workshop-"+state.index]=true;
      for(const [i,r] of Object.entries(state.records))if(r.kind!=="model" && r.kind!=="guided")row.answers["workshop-"+i]??={type:"workshop",step:i};
      if(state.won && state.index===game.stops.length-1)row.finished=true;
    },state.won&&!example);
    if(stale){state=restore(read());example=null;}
    last=JSON.stringify(state);
  }
  function sound(k) {
    if(document.querySelector("#music-toggle")?.getAttribute("aria-pressed")!=="true")return;
    clearTimeout(soundTimer);softenMusic("workshop",true);cue(k);
    soundTimer=setTimeout(()=>softenMusic("workshop",false),600);
  }
  function render(motion="idle",focus=null) {
    clearTimeout(motionTimer);
    const v=example||state, stop=game.stops[v.index], done=v.won;
    const lastStop=v.index===game.stops.length-1;
    const goal=typeof stop.instruction==="function"?stop.instruction(v.board):stop.instruction;
    const reward=done?(typeof stop.reward==="function"?stop.reward(v.board):stop.reward):"";
    let action;
    if(example && done)action=navBtn("return","Back to my move","ws-primary");
    else if(done)action=lastStop?link("Return to the workshop",map,"ws-primary")+" "+navBtn("again","Play again"):
      navBtn("next",game.stops[v.index+1].kind==="guided"?"Try it together":game.stops[v.index+1].kind===stop.kind?"Next job":({model:"Watch Kiwi’s next example",mission:"Start your mission",transfer:"Try the new challenge"}[game.stops[v.index+1].kind]),"ws-primary");
    else action=stop.controls?.(v.board)??"";
    const extra=example&&!done?navBtn("return","Back to my move"):!example&&!done&&v.index>0?navBtn("help","Watch Kiwi’s example"):!example&&!done&&v.index===0?navBtn("skip","I’m ready to try"):"";
    main.innerHTML='<div class="ws-game ws-'+id+'" data-index="'+v.index+'" data-won="'+done+'" data-mode="'+(example?"help":stop.kind)+'">'+
      '<header class="ws-heading"><h1>'+esc(game.title)+'</h1>'+link("← Workshop map",map,"ws-back")+'</header>'+
      '<section class="ws-cabinet"><div class="ws-brief"><small>'+esc((practice?"Guardian practice · ":"")+labels[stop.kind])+' · '+(v.index+1)+' / '+game.stops.length+'</small>'+
      '<h2 tabindex="-1">'+esc(stop.title)+'</h2>'+(done?'':'<p>'+esc(goal)+'</p>')+'</div>'+
      '<div class="ws-scene" data-motion="'+motion+'"><div class="ws-crew" aria-hidden="true"><i class="ws-platform"></i><span class="ws-viky"><span class="actor viky-actor"></span></span><span class="ws-kiwi"><span class="actor kiwi-actor"></span></span></div>'+
      '<div class="ws-instrument">'+stop.view(v.board)+'</div></div>'+
      '<div class="ws-desk">'+(v.message&&!done?'<p class="ws-response">'+esc(v.message)+'</p>':"")+
      (done?'<p class="ws-reward" tabindex="-1">'+esc(reward||v.message||"Delivery complete!")+'</p>':"")+
      '<div class="ws-controls">'+action+'</div></div></section><div class="ws-tools">'+extra+'</div></div>';
    if(done){for(const b of main.querySelectorAll('[data-move]'))b.disabled=true;}
    if(focus){
      const nodes=[...main.querySelectorAll('button:not(:disabled)')];
      const el=focus.move?nodes.find(n=>n.dataset.move===focus.move&&n.dataset.value===focus.value):null;
      (el||main.querySelector(done?".ws-reward":".ws-brief h2")).focus({preventScroll:true});
    }
    if(motion!=="idle")motionTimer=setTimeout(()=>{const scene=main.querySelector(".ws-scene");if(scene)scene.dataset.motion="idle"},1100);
  }
  function go(move,value) {
    const v=example||state, stop=game.stops[v.index];
    if(v.won)return;
    const result=stop.act(v.board,move,value)||{};
    v.message=result.message||"";
    if(result.wrong)v.mistakes++;
    if(result.won){
      v.won=true;
      if(!example && !practice)state.records[v.index]??={kind:stop.kind, firstTry:!v.mistakes, helped:v.help,
        independent:["mission","transfer"].includes(stop.kind)&&!v.mistakes&&!v.help};
    }
    if(!example)save();
    if(result.won || result.wrong)sound(result.won?"win":"retry");
    render(result.won?"success":result.wrong?"retry":"idle",{move,value});
    announce((example||state).message || main.querySelector(".ws-reward")?.textContent || "");
  }
  main.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.move){go(b.dataset.move,b.dataset.value??"");return;}
    if(!b.dataset.nav)return;
    switch(b.dataset.nav){
      case "skip":case "next":
        if(example || (!state.won&&state.index!==0) || state.index+1>=game.stops.length)return;
        state.index++;state.board=game.stops[state.index].initial();state.won=false;state.mistakes=0;state.help=false;state.message="";save();break;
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
    render("idle",{});announce(main.querySelector(".ws-brief").innerText);
  },{signal:events.signal});
  last=JSON.stringify(state);render();
  return {who,refresh(){if(practice)return;const next=restore(read());if(JSON.stringify(next)!==last){state=next;last=JSON.stringify(next);example=null;render();}},
    destroy(){events.abort();clearTimeout(soundTimer);clearTimeout(motionTimer);softenMusic("workshop",false);}};
}
