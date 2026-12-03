import { missions, missionById, sources } from "./library.mjs";
import { explorer, load, rememberCheckpoint, canSave } from "./state.mjs?v=panel-1";
import { esc, link, url } from "./ui.mjs";
import { gateOpen, guardianKey } from "./worlds.mjs";
import { mountSiteMenu } from "../site-menu.mjs";
import { workshopIds } from "./workshop-navigation.mjs";
import { mountWorkshop } from "./workshop-host.mjs?v=atlas-games-2";

const params=new URLSearchParams(location.search), main=document.querySelector("#main");
const guardian=params.get("guardian")==="math", practice=guardian&&params.get("practice")==="1";
const id=guardian?"copperwing":params.get("play"), mission=missionById(id);
const tiles={
  fraction:["The fuel exchange","Predict the level, then pour or drain the rescue tank.","fuel"],
  shares:["The bread ferry","Cut a loaf and give both crews a fair share.","bread"],
  volume:["The cargo hold","Order cubes and load Viky’s cargo crane.","cube"],
  decimal:["The scale keeper","Choose a crate, then weigh it on the dock scale.","scale"],
  measure:["The rope ledger","Measure the rigging and hang each rope on its peg.","rope"],
  rules:["The two signal towers","Rig lanterns on two towers that flash together.","lantern"],
  chart:["Plot the sky route","Pilot the sky chart and light the rescue buoys.","chart"],
  orders:["The quartermaster’s order","Roll apple crates aboard and account for the whole harvest.","apple"]
};
const items=missions.filter(m=>m.subject==="math");
let game,crane,session;
if(id==="volume")crane=await import("./crane.mjs");
else if(workshopIds.includes(id)||guardian){
  if(["fraction","shares","copperwing"].includes(id))game=(await import("./workshop-fractions.mjs")).fractions[id];
  else if(["decimal","rules","orders"].includes(id))game=(await import("./workshop-machines.mjs")).machines[id];
  else game=(await import("./workshop-charts.mjs")).charts[id];
}
const icons={
  fuel:'<path d="M9 5h12v4l4 3v14H6V12l3-3z"/><path d="M15 11c0 3-4 5-4 8a4 4 0 0 0 8 0c0-3-4-5-4-8z"/>',
  bread:'<path d="M3 21c-2-9 14-23 23-15 7 7-7 23-16 22-4 0-6-3-7-7z"/><path d="m11 11 5 5m1-9 5 5m-16 5 5 5"/>',
  cube:'<path d="m16 2 13 7v15l-13 7-13-7V9zM3 9l13 7 13-7M16 16v15"/>',
  scale:'<path d="M16 4v21m-7 3h14M4 8l24-2M7 9l-5 10h10zm18-2-5 10h10z"/>',
  rope:'<path d="M3 24c9 0 4-16 14-16 10 0 10 15 1 16-8 1-10-10-3-11 7-1 4 10 14 10"/>',
  lantern:'<path d="M7 12h18l-3 14H10zM12 9V7a4 4 0 0 1 8 0v2M7 9h18M10 28h12M16 14v8"/>',
  chart:'<path d="M3 3v25h26M8 22l7-9 9 4M13 13h4m5 4h4"/><circle cx="15" cy="13" r="2"/><circle cx="24" cy="17" r="2"/>',
  apple:'<path d="M16 11c-10-7-17 3-10 13 5 7 7 3 10 3s6 4 10-3c7-11 0-20-10-13zm0 0c0-5 3-8 7-9-1 6-3 8-7 9z"/>'
};
function mapView(st) {
  const stars=items.filter(m=>st.missions[m.id]?.finished).length;
  const next=st.checkpoints?.math?.find(k=>workshopIds.includes(k)&&!st.missions[k]?.finished)||workshopIds.find(k=>!st.missions[k]?.finished)||"fraction";
  const cards=workshopIds.map((key,i)=>{
    const [title,goal,icon]=tiles[key],completed=st.missions[key]?.finished;
    return '<a class="ws-card ws-tile-'+i+'" href="'+url("play",key)+'"><svg viewBox="0 0 32 32" aria-hidden="true">'+icons[icon]+'</svg><span><strong>'+esc(title)+'</strong><small>'+esc(goal)+'</small></span><b aria-label="'+(completed?"Star earned":"Open mission")+'">'+(completed?"★":"→")+'</b></a>';
  }).join("");
  const unlocked=gateOpen(items,st,"math");
  return '<div class="ws-map"><header class="ws-hero"><div><h1>Cargo Workshop</h1><p>Run the harbor with Viky and Kiwi. Each delivery earns a star.</p>'+link((st.missions[next]?"Return to ":"Start ")+tiles[next][0],url("play",next),"ws-primary")+'</div></header>'+
    '<div class="ws-map-head"><h2>Choose a job</h2><b>★ '+stars+' / 8</b></div><div class="ws-jobs">'+cards+'</div>'+
    '<section class="ws-gate"><div class="owl-portrait" role="img" aria-label="Copperwing, the clockwork owl"></div><div><small>GUARDIAN</small><h2>Copperwing’s rescue ship</h2><p>'+ (unlocked?"The gate is open. Share the rescue fuel to help Copperwing take flight.":"Earn two mission stars to open the gate. You can practice with Copperwing now.")+'</p>'+
    (unlocked?link("Meet the guardian",url("guardian","math"),"ws-primary"):"")+' '+link("Try a practice battle",url("guardian","math")+"&practice=1","ws-link")+'</div></section>'+
    '<div class="ws-tools">'+link("← Math games","./math.html")+' '+link("Back to all topics","./")+'</div></div>';
}
const announce=text=>{document.querySelector("#announce").textContent=text;};
function enter(){
  const who=explorer(),st=load(who);
  const locked=guardian&&!practice&&!gateOpen(items,st,"math");
  if(session && (session.who!==who||locked)){session.destroy();session=null;}
  main.className="guide shell "+(id?"expedition":"field-world");
  if(locked){
    main.innerHTML='<section class="ws-gate"><div class="owl-portrait"></div><div><h1>Copperwing’s gate</h1><p>Earn two workshop stars to fly the rescue mission.</p>'+link("Choose a job",url("subject","math"),"ws-primary")+" "+link("Practice with Copperwing",url("guardian","math")+"&practice=1","ws-link")+'</div></section>';
  }else if(crane||game){
    if(!session){
      if(!practice)rememberCheckpoint(who,"math",guardian?guardianKey("math"):id);
      session=crane?crane.mountCrane(main,who,announce):mountWorkshop(main,who,game,id,practice,announce);
    }else session.refresh();
  }else main.innerHTML=mapView(st);
  document.title=(crane?"Viky’s Cargo Crane":game?.title||"Cargo Workshop")+" · Adventure Atlas";
  if(!canSave()&&!main.querySelector("[data-storage-notice]"))main.insertAdjacentHTML("beforeend",'<p data-storage-notice>Progress will last while this tab is open.</p>');
  document.body.dataset.scene=guardian&&!locked?"boss":"adventure";
  document.dispatchEvent(new Event("number-quest:scene"));
}
window.addEventListener("pagehide",()=>{session?.destroy();session=null;});
window.addEventListener("pageshow",enter);
window.addEventListener("storage",e=>{if(!e.key||e.key.startsWith("adventure-atlas-field-v1:"))enter();});
enter();
mountSiteMenu({mission,references:[sources.math]});
