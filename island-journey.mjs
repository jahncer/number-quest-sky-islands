import {orderFor} from './mail-orders.mjs';
import {reveal,markMoves,celebrate,restart} from './field-guide/wayfinder.mjs';
function guideMail(main,i,s){
 const b=s.board,pack=orderFor(b),sum=a=>a.reduce((x,y)=>x+y,0);
 const cue=(...names)=>markMoves(main,names);
 if(s.phase==='model')return cue(s.shown?'original':'watch');
 if(s.phase==='dispatch-ready')return cue('dispatch');
 if(s.phase==='done')return main.querySelector('#next');
 const moves=[...main.querySelectorAll('[data-action=mail][data-move]')];
 if(s.phase==='guided'){
   if(i===3&&sum(s.rehearsal.pumps||[])>=30)return cue(sum(s.rehearsal.pumps)===30?'seal':'undo');
   return cue(...moves.map(n=>n.dataset.move).filter(k=>!['help','seal','undo'].includes(k)));
 }
 if(b.order===null)return cue('order');
 const total=i===3?sum(b.pumps):i===5?sum(b.stage?b.bins:b.loads):0;
 const ready=[b.pieces?.every(n=>n===4),b.mark!=null,b.mark!=null,total===pack.liters,b.strips===pack.strips&&b.history?.length===9,total===(b.stage?pack.bundles/4:pack.bundles),b.tower!=null,!!b.lane][i];
 if(s.failed&&s.stroke?.move==='check'&&ready){
    if(i===4&&!b.pouches.every(n=>n===3)||i===5&&!(b.stage?b.bins:b.loads).every(n=>n===(b.stage?pack.bundles/12:pack.bundles/4)))return cue('undo');
    if([3,4,5].includes(i))return cue('relabel');
 }else if(ready)return cue('check');
 if(i===0)return cue(b.pieces[b.bridge]===4?'bridge':'plank');
 if(i===1)return cue(b.gauge?'mark':'gauge');
 if(i===3)return cue(total>pack.liters?'undo':'pump');
 if(i===4)return cue(b.strips===pack.strips?'stamp':'strip');
 if(i===5)return cue('group','all','convoy');
 return cue({2:'mark',6:'tower',7:'lane'}[i]);
}
import { shores, shoreScene, shoreUrl, islandMissions } from "./island-missions.mjs?v=map-art-1";
import { missionStatus, oldMailCheckpoint, readMailJob, saveMailJob } from "./island-progress.mjs";
import { readProgress } from "./campaign-store.mjs?v=first-island-2";
import { campaignLevels, isComplete } from "./campaign.mjs?v=map-art-1";
import { explorer, load, rememberCheckpoint } from "./field-guide/state.mjs?v=panel-1";
import { mountSiteMenu } from "./site-menu.mjs";
import { missionById, sources } from "./field-guide/library.mjs?v=atlas-whole-1";
import { cue } from "./harbor/cue.mjs";
import { softenMusic } from "./audio-mix.mjs";
const main=document.querySelector("main"), live=document.querySelector("#announcement");
const announce=text=>{live.textContent=text||"";};
function header(destination,mission){
  document.querySelector(".brand").onclick=()=>location.assign(destination);
  const progress=readProgress(),islands=campaignLevels.filter(l=>!l.isBoss);
  document.querySelector("#star-count").textContent="★ "+islands.filter(l=>isComplete(l,progress)).length+" / "+islands.length+" stars";
  mountSiteMenu({mission,references:[sources.math]});
}
export function openShore(id){
  const shore=shores[id], missions=shore.missions.map(k=>islandMissions[k]);
  document.title=shore.name+" · Sky Islands";
  header("./math.html?world=sunrise");
  main.classList.add("shore-map");
  function draw(){
    const progress=readProgress(), journal=load();
    const trail=missions.map(m=>({m,status:missionStatus(m,progress,journal)}));
    const complete=trail.filter(t=>t.status==="done").length;
    const remembered=trail.find(t=>t.status==="active") || trail.find(t=>t.status==="new") || trail[0];
    const cards=trail.map(({m,status})=>`<a class="shore-stop" href="${m.href}" data-mission="${m.id}" data-status="${status}">
      <img src="${m.art}" alt=""><span class="shore-stop-copy"><strong>${m.title}</strong><span>${m.goal}</span><small>${status==="done"?"✓ Completed · Play again":status==="active"?"Continue mission →":m.core?"Play for the island star →":"Play mission →"}</small></span></a>`).join("");
    main.innerHTML=`<div class="shore-bar"><a href="./math.html?world=sunrise">← Island map</a><span>Sunrise Isles</span></div>
      <header class="shore-cover" data-shore-id="${id}"><img class="shore-panorama" src="${shore.cover || shoreScene(id)}" alt=""><div><h1>${shore.name}</h1><p>${shore.goal}</p></div></header>
      <div class="shore-list-title"><h2>Choose a mission</h2><span>${complete} / ${missions.length} complete</span></div>
      <div class="shore-stops">${cards}</div>`;
    // Highlight the unfinished mission a returning player can resume.
    const target=main.querySelector('[data-mission="'+remembered.m.id+'"]');
    if(target)target.classList.add("shore-next");
  }
  draw();
  window.addEventListener("pageshow",draw);
  window.addEventListener("storage",draw);
}
async function mountMail(m){
  const mail=await import("./sky-mail.mjs?v=atlas-firstplay-2");
  const legacy=oldMailCheckpoint(), prior=readMailJob(m.id);
  let state=prior?.state || (legacy?.index===m.mail && mail.migrateMail?.(m.mail,legacy)) || mail.newMail(m.mail,{standalone:true});
  const back=shoreUrl(m.shore);
  let cueTimer;
  function finishCue(){clearTimeout(cueTimer);softenMusic("island-mail",false);}
  function sound(kind){
    if(document.querySelector("#music-toggle")?.getAttribute("aria-pressed")!=="true")return;
    clearTimeout(cueTimer);
    softenMusic("island-mail",true);
    cue(kind);
    cueTimer=setTimeout(finishCue,600);
  }
  window.addEventListener("pagehide",finishCue);
  function draw(){
    main.innerHTML=`<div class="play expedition world-sunrise island-mail-play"><div class="shore-bar"><a href="${back}">← ${shores[m.shore].name}</a><h1>${m.title}</h1></div>${mail.renderMail(m.mail,state)}${state.phase==="done"?'<button class="shore-replay" data-island-repeat type="button">Play this mission again</button>':""}</div>`;
    if(state.phase==="done"){
      main.querySelector("#next").textContent="Return to "+shores[m.shore].name;
      if(main.dataset.nextMission){
        const onward=document.createElement("a");
        onward.href=main.dataset.nextMission;onward.className="shore-replay";
        onward.textContent="Next mission · "+main.dataset.nextTitle;
        main.querySelector("#next").after(onward);
      }
    }
    mail.bindMailScene(main);
    if(state.phase!=='done')main.querySelector('.island-mail-play').insertAdjacentHTML('beforeend','<button data-reset-game type="button">Start over</button>');
    guideMail(main,m.mail,state);
  }
  main.addEventListener("click",event=>{
    const b=event.target.closest("button");
    if(!b)return;
    if(b.hasAttribute('data-reset-game')){restart(main,m.title,()=>{state=mail.newMail(m.mail,{standalone:true});saveMailJob(m.id,state);draw();reveal(main.querySelector('#puzzle-title'));});return;}
    if(b.dataset.action==="next"){location.assign(back);return;}
    if(b.hasAttribute("data-island-repeat")){
      state=mail.newMail(m.mail,{standalone:true});saveMailJob(m.id,state);draw();main.querySelector("#puzzle-title")?.focus();return;
    }
    if(b.dataset.action!=="mail")return;
    const {move,value=""}=b.dataset,previous=state.phase,misses=state.misses;
    mail.moveMail(m.mail,state,move,value);
    if(previous!==state.phase && ["dispatch-ready","done"].includes(state.phase))sound("win");
    else if(state.misses>misses)sound("retry");
    saveMailJob(m.id,state);draw();
    const same=[...main.querySelectorAll('button[data-move]:not(:disabled)')].find(n=>n.dataset.move===move && (n.dataset.value||"")===value);
    (state.phase==="done"?main.querySelector("#next"):previous===state.phase&&same?same:main.querySelector("#puzzle-title"))?.focus({preventScroll:true});
    if(previous!==state.phase&&['dispatch-ready','done'].includes(state.phase))celebrate(main.querySelector('.island-mail-stage')||main.querySelector('.island-mail'));
    const target=main.querySelector('.im-feedback')||main.querySelector('.wf-turn');
    reveal(previous!==state.phase?main.querySelector('.im-brief'):target,false);
    announce(state.message);
  });
  function restore(){
    const saved=readMailJob(m.id)?.state;
    if(saved && JSON.stringify(saved)!==JSON.stringify(state)){state=saved;draw();}
  }
  window.addEventListener("storage",restore);window.addEventListener("pageshow",restore);
  draw();
}
export async function openMission(m,practice){
  const shore=shores[m.shore], back=shoreUrl(m.shore);
  header(back,missionById(m.id));
  document.title=m.title+" · "+shore.name;
  main.dataset.islandName=shore.name;main.dataset.islandBack=back;
  const i=shore.missions.indexOf(m.id), progress=readProgress(), journal=load();
  const candidates=[...shore.missions.slice(i+1),...shore.missions.slice(0,i)];
  const next=candidates.map(id=>islandMissions[id]).find(job=>missionStatus(job,progress,journal)!=="done");
  if(next && !practice){main.dataset.nextMission=next.href;main.dataset.nextTitle=next.title;}
  main.style.setProperty("--island-scene","url('"+new URL(shoreScene(m.shore),location.href).href+"')");
  main.style.setProperty("--mission-art","url('"+new URL(m.art,location.href).href+"')");
  if(m.mail>=0){await mountMail(m);return;}
  main.classList.add("island-cargo");
  const id=m.id==="fuel-run"?"copperwing":m.id;
  const mount=id==="volume"?(await import("./field-guide/crane.mjs?v=atlas-firstplay-2")).mountCrane:null;
  let descriptor,host;
  if(!mount){
    if(["fraction","shares","copperwing"].includes(id))descriptor=(await import("./field-guide/workshop-fractions.mjs?v=sky-stations-2")).fractions[id];
    else if(["decimal","rules","orders"].includes(id))descriptor=(await import("./field-guide/workshop-machines.mjs?v=sky-stations-2")).machines[id];
    else descriptor=(await import("./field-guide/workshop-charts.mjs?v=sky-stations-2")).charts[id];
    descriptor={...descriptor,allowSkipExample:false,stops:descriptor.stops.map((stop,index)=>({
      ...stop,nextLabel:descriptor.stops[index+1]?.title
    }))};
    host=(await import("./field-guide/workshop-host.mjs?v=first-play-4")).mountWorkshop;
  }
  let session;
  function enter(){
    const who=explorer();
    if(session?.who===who){session.refresh();return;}
    session?.destroy();
    if(!practice)rememberCheckpoint(who,"math",id==="copperwing"?"guardian-math":id);
    session=mount?mount(main,who,announce):host(main,who,descriptor,id,practice,announce);
    document.body.dataset.scene=id==="copperwing"?"boss":"adventure";
    document.dispatchEvent(new Event("number-quest:scene"));
  }
  enter();
  window.addEventListener("pagehide",()=>{session?.destroy();session=null;});
  window.addEventListener("pageshow",enter);window.addEventListener("storage",enter);
}
