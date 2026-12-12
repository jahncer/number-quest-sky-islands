import { rehearse, rehearsalView, restoreRehearsal } from "./dispatch-rehearsal.mjs?v=atlas-reading-1";
import {evidenceMove,evidencePanel,restoreEvidence} from './dispatch-report.mjs?v=atlas-reading-1';
const siteArt = id => new URL("./art/dispatch-spyglass/"+id+".webp", import.meta.url).href;
const prop = file => new URL("../field-guide/"+file, import.meta.url).href;
const pip = new URL("../viky-and-kiwi.webp", import.meta.url).href;

export const dispatchCases = {
  mailbag: {
    title:"The missing mailbag", mission:"Find the mailbag for the harbor crew.",
    purpose:"The courier didn’t say which bench. Use the note and the paper under each bench to figure out where the bag is.",
    lensQuote:"the paper under my bench stayed dry",
    noteLabel:"The courier’s mailbag note", notesLabel:"Mailbag case notes",
    note:"I slid the mailbag under a bench as the bell rang. Rain splashed my boots, but the paper under my bench stayed dry.",
    sites:["pier","awning"], hideout:"awning", object:"satchel.webp",
    clueSolved:"At the covered bench, the paper stayed dry in the rain. That matches the courier’s note.",
    goal:"The crew has its mail!", payoff:"Viky opens the bag. The crew hoists its signal flags and the letter boat can leave.",
    siteNames:{pier:"Open bench",awning:"Covered bench"},
    observations:{
      pier:["A scrap of paper lies under the open bench.","Rain reaches the scrap. Its ink begins to run.","The scrap is wet. Its ink has spread across the page."],
      awning:["A scrap of paper lies under the covered bench.","Rain splashes past the roof. The paper under the bench stays dry.","The paper stayed dry. Its ink lines are still sharp."]
    },
    misses:{pier:"Viky finds a soggy scrap. Which bench kept its paper dry?"}
  },
  map: {
    title:"The missing map", mission:"Recover the harbor map for the next voyage.",
    purpose:"The courier didn’t say which window. Compare what the courier saw with the view from each one to figure out where the map is.",
    lensQuote:"the little ferry vanished behind the lighthouse, then sailed back into view",
    noteLabel:"The courier’s map note", notesLabel:"Map case notes",
    note:"I tucked the rolled map under my window seat. From my window the little ferry vanished behind the lighthouse, then sailed back into view.",
    sites:["tower","loft"], hideout:"tower", object:"map-roll.webp",
    clueSolved:"From the tower window, the ferry disappeared behind the lighthouse. From the loft window, it stayed in sight.",
    goal:"The crew can chart its course!", payoff:"Viky unrolls the missing harbor map. The crew marks its route to the next island.",
    siteNames:{tower:"Tower window",loft:"Loft window"},
    observations:{
      tower:["A little ferry approaches the lighthouse.","For a moment, the lighthouse hides the whole ferry.","The ferry comes back into view on the other side."],
      loft:["A little ferry approaches the lighthouse.","The ferry passes beside the lighthouse and stays in sight.","You can see the ferry all the way across."]
    },
    misses:{loft:"The seat is empty. What did the courier see from the other window?"}
  }
};

const ids=Object.keys(dispatchCases);
const isCase=id=>Object.hasOwn(dispatchCases,id);
const safeSite=(id,site)=>isCase(id) && dispatchCases[id].sites.includes(site);
const validBeat=beat=>Number.isInteger(beat) && beat>=0 && beat<=2;
const beatsAt=(raw,site)=>Array.isArray(raw?.[site])?[...new Set(raw[site].filter(validBeat))]:[];
function observationsFor(id,raw={}) {
  return Object.fromEntries(dispatchCases[id].sites.map(site=>[site,beatsAt(raw,site)]));
}

// A look describes what actually changes at the location. A search opens the physical flap.
export function inspectDispatchSite(caseId,siteId) {
  return safeSite(caseId,siteId) ? [...dispatchCases[caseId].observations[siteId]] : null;
}
export function searchDispatchSite(caseId,siteId) {
  if(!safeSite(caseId,siteId))return null;
  const item=dispatchCases[caseId], found=siteId===item.hideout;
  return {site:siteId,found,observation:found?item.payoff:item.misses[siteId]};
}
export function recordDispatchSearch(caseId,caseData,siteId) {
  const actual=searchDispatchSite(caseId,siteId);
  if(!actual || caseData.phase==="found" || caseData.opened.includes(siteId))return caseData;
  const event={site:siteId,found:actual.found,observedBefore:observationsFor(caseId,caseData.observed),inference:"unverified"};
  const searches=[...caseData.searches,event];
  const completion=caseData.completion || (actual.found?{source:"spyglass",firstSearch:searches[0],searchCount:searches.length,inference:"unverified"}:null);
  return {...caseData,phase:actual.found?"found":"miss",lastSearch:siteId,lensSite:null,beat:0,opened:[...caseData.opened,siteId],searches,completion};
}

function newCase(id,completion=null,replays=0) {
  return {phase:"play",opened:[],observed:observationsFor(id),searches:[],lastSearch:null,lensSite:null,beat:0,completion,replays,entered:false,notesOpen:false,report:restoreEvidence(id),school:"watch"};
}
export function dispatchCaseStatus(d) {
  if(d?.phase==="found")return "Found";
  if(d?.completion)return "Playing again";
  if(d?.entered || d?.lensSite || d?.lastSearch || Object.values(d?.observed||{}).some(beats=>beats.length))return "In progress";
  return "New";
}
function newState(){return {version:2,caseId:"mailbag",cases:Object.fromEntries(ids.map(id=>[id,newCase(id)]))};}
function normalizeSearch(raw,id) {
  if(!safeSite(id,raw?.site))return null;
  const world=searchDispatchSite(id,raw.site);
  return {site:raw.site,found:world.found,observedBefore:observationsFor(id,raw.observedBefore),inference:"unverified"};
}
function normalizeCompletion(raw,id) {
  if(!raw || typeof raw!=="object")return null;
  if(raw.source==="previous-version")return {source:"previous-version",inference:"unverified"};
  const firstSearch=normalizeSearch(raw.firstSearch,id);
  if(raw.source!=="spyglass" || !firstSearch || !Number.isSafeInteger(raw.searchCount) || raw.searchCount<1)return null;
  return {source:"spyglass",firstSearch,searchCount:raw.searchCount,inference:"unverified"};
}
export function restoreDispatch(raw) {
  const state=newState();
  if(raw?.version===1) {
    state.caseId=raw.caseIndex===1?"map":"mailbag";
    ids.forEach((id,i)=>{
      const attempts=Array.isArray(raw.drafts?.[i]?.attempts)?raw.drafts[i].attempts:[];
      const d=state.cases[id], earned=attempts.some(a=>a?.found===true);
      if(!earned)return;
      d.school="ready";d.completion={source:"previous-version",inference:"unverified"};
      const finished=attempts.at(-1)?.found && (id!==state.caseId || ["won","inspect"].includes(raw.scene));
      if(finished){d.opened=[dispatchCases[id].hideout];d.lastSearch=dispatchCases[id].hideout;d.phase="found";}
    });
    return state;
  }
  if(raw?.version!==2)return state;
  state.caseId=isCase(raw.caseId)?raw.caseId:"mailbag";
  ids.forEach(id=>{
    const supplied=raw.cases?.[id];
    if(!supplied||typeof supplied!=="object")return;
    const d=state.cases[id], item=dispatchCases[id];
    d.report=restoreEvidence(id,supplied.report);
    d.school=restoreRehearsal(supplied.school,supplied.entered || supplied.completion?"ready":"watch");
    d.entered=supplied.entered===true;
    d.notesOpen=supplied.notesOpen===true;
    d.completion=normalizeCompletion(supplied.completion,id);
    d.replays=Number.isSafeInteger(supplied.replays)&&supplied.replays>=0?supplied.replays:0;
    d.observed=observationsFor(id,supplied.observed);
    if(Array.isArray(supplied.searches))d.searches=supplied.searches.map(a=>normalizeSearch(a,id)).filter(Boolean).slice(0,2);
    d.opened=[...new Set(d.searches.map(a=>a.site))];
    d.lastSearch=d.searches.at(-1)?.site??null;
    if(d.searches.some(a=>a.found) || supplied.phase==="found"&&d.completion){
      d.phase="found";d.lastSearch=item.hideout;if(!d.opened.includes(item.hideout))d.opened.push(item.hideout);
    }else d.phase=d.lastSearch?"miss":"play";
    if(d.phase!=="found" && safeSite(id,supplied.lensSite)){d.lensSite=supplied.lensSite;d.beat=validBeat(supplied.beat)?supplied.beat:0;}
  });
  return state;
}

const escape = str => String(str??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const siteStyle=site=>'style="--dp-site-image:url(\''+siteArt(site)+'\')"';
const button=(action,text,cls="secondary",attrs="")=>'<button type="button" class="'+cls+'" data-d-action="'+action+'" '+attrs+'>'+escape(text)+'</button>';
const img=(cls,src)=>'<img alt="" draggable="false" class="'+cls+'" src="'+src+'">';
const beatNames = ["Before","During","After"];

export function mountDispatch(root,api) {
  let state=restoreDispatch(api.load());
  const restoredCase=state.caseId;
  if(isCase(api.caseId))state.caseId=api.caseId;
  if(!state.cases[state.caseId].entered || restoredCase!==state.caseId){
    state.cases[state.caseId].entered=true;
    api.save(state);
  }
  let lensTimer=null, travelTimer=null, searching=false, lockUntil=0, destroyed=false;
  const item=()=>dispatchCases[state.caseId], data=()=>state.cases[state.caseId];
  const quiet=api.quiet;
  const save=()=>api.save(state);
  const cue=kind=>api.cue(kind);
  const announce=text=>api.announce(text);
  const stopLens=()=>{clearTimeout(lensTimer);lensTimer=null;};
  const stopSearch=()=>{clearTimeout(travelTimer);travelTimer=null;};
  const notice=site=>item().siteNames[site];
  const mirror=(site,enabled)=> enabled ?
    '<button type="button" tabindex="-1" aria-label="Inspect '+notice(site)+' through the spyglass" class="dp-site dp-site-'+site+'" data-d-action="look" data-site="'+site+'"><span>'+notice(site)+'</span></button>' :
    '<span class="dp-site dp-site-'+site+'"><span>'+notice(site)+'</span></span>';

  function caseNavigation() {
    return '<nav class="dp-case-nav" aria-label="Choose a harbor mystery">'+ids.map(id=>{
      const current=state.caseId===id, mystery=dispatchCases[id], status=dispatchCaseStatus(state.cases[id]);
      return '<button type="button" class="dp-case-choice" data-d-action="case" data-site="'+id+'"'+(current?' aria-current="page"':'')+'>'+
        img("dp-case-icon",prop(mystery.object))+'<span class="dp-case-copy"><strong>'+mystery.title+'</strong><small>'+(current?"Current · ":"")+status+'</small></span></button>';
    }).join("")+'</nav>';
  }
  function locationView(site) {
    const d=data(),found=d.phase==="found"&&site===item().hideout&&!searching;
    const open=d.opened.includes(site) && (!searching || site!==d.lastSearch);
    const occupied=d.lastSearch===site || !d.lastSearch&&site===item().sites[0];
    const empty=open&&!found;
    const props=(open?'<span class="dp-flap-interior"></span>':'')+'<span class="dp-flap-cover"></span>';
    const flap='<span aria-hidden="true" class="dp-flap dp-flap-'+site+'" data-open="'+open+'" data-found="'+found+'">'+props+'</span>';
    const signal='<i></i><i></i><i></i>';
    return '<div class="dp-location dp-location-'+site+'" data-open="'+open+'" data-found="'+found+'" '+siteStyle(site)+'>'+
      mirror(site,d.phase!=="found"&&!searching&&!d.lensSite)+flap+(occupied?img("dp-pip",pip):"")+
      (empty?'<span class="dp-scene-result dp-empty-tag">Empty</span>':"")+
      (found?img("dp-treasure",prop(item().object))+'<span aria-hidden="true" class="dp-payoff dp-payoff-'+state.caseId+'">'+signal+'</span><span class="dp-scene-result dp-found-tag">'+(state.caseId==="mailbag"?"Mail recovered!":"Map recovered!")+'</span>':"")+
      '</div>';
  }
  function lensArtwork(site) {
    if(state.caseId==="mailbag"){
      return '<span class="dp-lens-roof" aria-hidden="true"></span><span class="dp-lens-rain" aria-hidden="true"></span><span class="dp-lens-paper" aria-hidden="true"><i></i><i></i><i></i></span><span class="dp-bell-wave" aria-hidden="true"></span>';
    }
    return '<span class="dp-lens-horizon" aria-hidden="true"></span>'+img("dp-ferry",prop("ferry.webp"))+img("dp-lighthouse",siteArt("lighthouse"));
  }
  function lensView(site) {
    const d=data(), observed=item().observations[site];
    const beatButtons=beatNames.map((name,i)=>button("beat",name,"secondary dp-beat",'data-beat="'+i+'" aria-pressed="'+(d.beat===i)+'" aria-label="Show '+name.toLowerCase()+' view"')).join("");
    return '<section class="dp-lens" aria-label="'+notice(site)+' spyglass"><p class="dp-lens-note"><b>From the note</b> “'+escape(item().lensQuote)+'”</p><div class="dp-lens-art" '+siteStyle(site)+'>'+lensArtwork(site)+'<span class="dp-lens-label">'+notice(site)+'</span></div>'+
      '<div class="dp-lens-caption" tabindex="-1" role="status">'+escape(observed[d.beat])+'</div><div class="dp-lens-tools"><div class="dp-beats" aria-label="Replay moments">'+beatButtons+'</div>'+
      button("close-lens",state.caseId==="mailbag"?"Back to both benches":"Back to both windows","quiet-link dp-lens-close")+'</div></section>';
  }
  function scene() {
    const d=data(),site=d.lensSite;
    return '<div class="scene dispatch-scene dp-scene" role="group" aria-label="Harbor hiding places" data-case="'+state.caseId+'" data-site="'+(site||d.lastSearch||"none")+'" data-phase="'+(searching?"searching":d.phase)+'" data-lens="'+(site?"open":"closed")+'" data-beat="'+d.beat+'">'+
      '<div class="dp-world" '+(site?'aria-hidden="true" inert':"")+'>'+item().sites.map(locationView).join("")+'</div>'+
      (site?lensView(site):"")+'</div>';
  }
  function placeCards(){
    const d=data();
    return '<div class="dp-controls" aria-label="Look or search">'+item().sites.map(site=>{
      const empty=d.opened.includes(site) && !(searching && d.lastSearch===site);
      const selected=d.lensSite===site;
      return '<section class="dp-place-card" data-active="'+selected+'" aria-label="'+notice(site)+'"><h3 class="dp-place-name">'+notice(site)+'</h3><div class="dp-card-actions">'+
        button("look","Look","secondary dp-look",'data-site="'+site+'" aria-label="Look at '+notice(site)+'"'+(searching?' disabled':""))+
        button("search",empty?"Already searched":"Search here","secondary dp-search",'data-site="'+site+'" aria-label="'+(empty?"Already searched ":"Search ")+notice(site)+'"'+(searching||empty?' disabled':""))+
        '</div></section>';
    }).join("")+'</div>';
  }
  function observationAt(site) {
    const last=Math.max(...data().observed[site]);
    const when=state.caseId==="mailbag"?["Before the rain","During the rain","After the rain"]:["Before the ferry passed","As the ferry passed","After the ferry passed"];
    return {label:notice(site)+" · "+when[last],detail:item().observations[site][last]};
  }
  function journal(){
    const d=data(),entries=item().sites.filter(site=>d.observed[site].length);
    if(!entries.length)return "";
    return '<details class="dp-journal" data-case="'+state.caseId+'"'+(d.notesOpen?" open":"")+'><summary>'+item().notesLabel+' · '+entries.length+(entries.length===1?" place":" places")+'</summary>'+entries.map(site=>{
      const row=observationAt(site);
      return '<p class="dp-observation" data-observation="'+site+'"><strong>'+row.label+'</strong> <span>'+escape(row.detail)+'</span></p>';
    }).join("")+'</details>';
  }
  function consoleView(){
    const d=data();
    if(d.phase==="found"&&!searching) {
      const other=state.caseId==="mailbag"?"map":"mailbag",otherStatus=dispatchCaseStatus(state.cases[other]);
      const verb=otherStatus==="New"?"Start":otherStatus==="Found"?"View":"Continue";
      const pairComplete=d.report.done && state.cases[other].report.done;
      const next=button(other==="map"?"next":"first",verb+" the "+other+" case",d.report.done&&!pairComplete?"primary":"secondary");
      const replay=button("replay","Replay the "+state.caseId+" case");
      const exit=button("finish",api.finishLabel || "Back to harbor map",pairComplete?"primary":"secondary");
      const completion=pairComplete?'<p class="dp-complete">'+escape(api.completedMessage || "Both mysteries solved! The crew has its mailbag and its map.")+'</p>':"";
      return '<div class="dp-feedback" data-kind="found"><strong>'+item().clueSolved+'</strong><span>'+item().payoff+'</span></div>'+
        evidencePanel(state.caseId,d.report,siteArt)+completion+'<div class="result-actions dp-result-actions">'+(pairComplete?exit+next+replay:next+replay+exit)+'</div>'+journal();
    }
    let status="";
    if(searching)status='<div class="dp-feedback" data-kind="searching"><strong>Viky lifts the flap at the '+notice(d.lastSearch).toLowerCase()+'…</strong></div>';
    else if(d.phase==="miss")status='<div class="dp-feedback" data-kind="miss"><strong tabindex="-1">No '+(state.caseId==="mailbag"?"mailbag":"map")+' at the '+notice(d.lastSearch).toLowerCase()+'.</strong><span>'+item().misses[d.lastSearch]+'</span></div>';
    const clue='<p class="dp-lens-note"><b>Compare with the note</b> “'+escape(item().lensQuote)+'”</p>';
    return status+clue+placeCards()+journal()+button('school-open','Practice with Kiwi','quiet-link');
  }
  function redraw(focus) {
    if(destroyed)return;
    const d=data(), won=d.phase==="found"&&!searching;
    const previous=focus|| (root.contains(document.activeElement)?{action:document.activeElement.dataset.dAction,site:document.activeElement.dataset.site,beat:document.activeElement.dataset.beat}:null);
    api.setTitle?.(item().title);
    if(!won && !searching && d.school!=="ready"){
      root.innerHTML='<article class="game-board dispatch-board dp-game">'+caseNavigation()+rehearsalView(state.caseId,d.school,prop)+'</article>';
      if(focus){
        const same=[...root.querySelectorAll("[data-d-action]")].find(b=>b.dataset.dAction===focus.action && b.dataset.site===focus.site);
        (same || root.querySelector(".dp-goal")).focus({preventScroll:true});
      }
      return;
    }
    root.innerHTML='<article class="game-board dispatch-board dp-game'+(quiet()?" dispatch-quiet":"")+'" data-case="'+state.caseId+'" data-phase="'+(searching?"searching":d.phase)+'">'+
      caseNavigation()+'<header class="dp-brief"><h2 class="dp-goal" tabindex="-1">'+(won?item().goal:item().mission)+'</h2>'+
      '<p class="dp-purpose">'+(won?'Viky found the '+state.caseId+' at the '+notice(item().hideout).toLowerCase()+'.':escape(item().purpose))+'</p>'+
      (won?"":'<p class="dp-instruction">Use <b>Look</b> to compare the '+(state.caseId==="mailbag"?"benches":"windows")+'. Choose <b>Search here</b> where the clue fits.</p>')+'</header>'+
      '<blockquote class="dp-note"><span class="dp-note-label">'+item().noteLabel+'</span><span class="dp-note-text">“'+item().note+'”</span></blockquote>'+scene()+
      '<div class="console dispatch-console dp-console">'+consoleView()+'</div></article>';
    if(previous?.action) {
      const el=Array.from(root.querySelectorAll("button[data-d-action]")).find(b=>b.tabIndex>=0 && b.dataset.dAction===previous.action && (!previous.site||b.dataset.site===previous.site) && (previous.beat==null||b.dataset.beat===String(previous.beat)) && !b.disabled);
      (el || root.querySelector(".dp-goal"))?.focus({preventScroll:true});
    }
  }

  function markShown(site,beat) {
    const d=data();
    d.beat=beat;
    if(!d.observed[site].includes(beat))d.observed[site].push(beat);
    save();
  }
  function bringSceneIntoView() {
    const scene=root.querySelector(".dp-scene");
    if(scene.getBoundingClientRect().top < -24)scene.scrollIntoView({block:"start",behavior:"instant"});
  }
  function paintBeat(beat) {
    const d=data(),site=d.lensSite;
    if(destroyed || !safeSite(state.caseId,site) || !validBeat(beat))return;
    markShown(site,beat);
    const scene=root.querySelector(".dp-scene");
    scene.dataset.beat=String(beat);
    root.querySelector(".dp-lens-caption").textContent=item().observations[site][beat];
    root.querySelectorAll(".dp-beat").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.beat)===beat)));
    const observation=root.querySelector('[data-observation="'+site+'"]');
    if(observation){
      const row=observationAt(site);
      observation.querySelector("strong").textContent=row.label;
      observation.querySelector("span").textContent=row.detail;
    }
  }
  function advanceLens() {
    stopLens();
    const d=data();
    if(destroyed || !d.lensSite || d.beat>=2 || quiet() || document.hidden)return;
    lensTimer=setTimeout(()=>{paintBeat(data().beat+1);advanceLens();},d.beat===0?1150:1600);
  }
  function look(site) {
    const d=data();
    if(!safeSite(state.caseId,site)||d.phase==="found")return;
    stopLens();d.lensSite=site;
    markShown(site,quiet()?1:0);
    cue("select");redraw();
    root.querySelector(".dp-lens-caption")?.focus({preventScroll:true});
    bringSceneIntoView();
    announce(notice(site)+". "+item().observations[site][d.beat]);
    advanceLens();
  }
  function settle() {
    stopSearch();searching=false;
    if(destroyed)return;
    const d=data(),won=d.phase==="found";
    if(won)lockUntil=performance.now()+450;
    cue(won?"win":"retry");redraw();
    if(won){
      const title=root.querySelector(".dp-goal");
      title.focus({preventScroll:true});title.scrollIntoView({block:"nearest",behavior:"instant"});announce(item().goal+" "+item().payoff);
    }else{
      root.querySelector(".dp-feedback strong")?.focus({preventScroll:true});bringSceneIntoView();
      announce("Empty. "+item().misses[d.lastSearch]);
    }
  }
  function search(site) {
    const old=data(),next=recordDispatchSearch(state.caseId,old,site);
    if(next===old)return;
    stopLens();
    state.cases[state.caseId]=next;
    // Save the physical outcome before playing the optional flap animation.
    save();cue("move");
    if(quiet()){settle();return;}
    searching=true;redraw();bringSceneIntoView();
    announce("Viky checks the "+notice(site).toLowerCase()+".");
    travelTimer=setTimeout(settle,560);
  }
  function enterCase(id,restart=false) {
    if(!isCase(id))return;
    const prior=state.caseId, notes=root.querySelector(".dp-journal");
    if(notes&&notes.dataset.case===prior)data().notesOpen=notes.open;
    stopLens();stopSearch();searching=false;
    if(restart){
      const old=state.cases[id];
      state.cases[id]=newCase(id,old.completion,old.replays+1);
      if(old.report.done)state.cases[id].report=old.report;
    }
    state.caseId=id;data().entered=true;lockUntil=0;save();redraw();
    if(prior!==id)api.onCaseChange?.(id);
    const heading=root.querySelector(".dp-goal");heading.focus({preventScroll:true});
    root.querySelector(".dp-case-nav").scrollIntoView({block:"nearest",behavior:"instant"});
    announce(item().title+". "+heading.textContent);
  }
  function act(event) {
    const b=event.target.closest("button[data-d-action]");
    if(!b || !root.contains(b) || b.disabled || destroyed)return;
    const action=b.dataset.dAction,site=b.dataset.site,d=data();
    if(action==="case"){
      if(isCase(site)&&site!==state.caseId)enterCase(site);
      return;
    }
    if(searching)return;
    if(action.startsWith("school-") && d.phase!=="found"){
      stopLens();
      d.school=rehearse(state.caseId,d.school,action,site);
      save();redraw({action,site});
      if(d.school==="matched")cue("win");
      if(d.school==="retry")cue("retry");
      announce(root.querySelector(".dp-demo [role=status]")?.textContent || root.querySelector(".dp-goal")?.textContent);
      return;
    }
    if(d.phase==="found"){
      if(performance.now()<lockUntil || event.detail>1)return;
      if(action.startsWith("report-")){
        const wasDone=d.report.done,oldMisses=d.report.wrong;
        evidenceMove(state.caseId,d.report,action,site);save();redraw({action,site});
        if(!wasDone && d.report.done){cue("win");root.querySelector(".dp-evidence h3")?.focus({preventScroll:true});}
        else if(d.report.wrong>oldMisses)cue("retry");
        if(d.report.message)announce(d.report.message);return;
      }
      if(action==="next")enterCase("map");
      else if(action==="first")enterCase("mailbag");
      else if(action==="replay")enterCase(state.caseId,true);
      else if(action==="finish"){save();api.finish();}
      return;
    }
    if(action==="look")look(site);
    else if(action==="search")search(site);
    else if(action==="beat" && d.lensSite){stopLens();paintBeat(Number(b.dataset.beat));cue("select");}
    else if(action==="close-lens" && d.lensSite){
      const previous=d.lensSite;
      stopLens();d.lensSite=null;save();redraw({action:"look",site:previous});announce(state.caseId==="mailbag"?"Both benches are in view.":"Both windows are in view.");
    }
  }
  function visibility() {
    if(document.hidden){
      stopLens();
      if(searching){stopSearch();searching=false;redraw();}
    }
  }
  function rememberNotes(event) {
    const notes=event.target;
    if(!root.contains(notes)||!notes.matches(".dp-journal")||notes.dataset.case!==state.caseId||notes.open===data().notesOpen)return;
    data().notesOpen=notes.open;save();
  }
  root.addEventListener("click",act);root.addEventListener("toggle",rememberNotes,true);
  document.addEventListener("visibilitychange",visibility);
  redraw();
  return {
    settingsChanged(){
      if(destroyed)return;
      root.querySelector(".dp-game")?.classList.toggle("dispatch-quiet",quiet());
      if(quiet()){
        if(searching)settle();
        else if(lensTimer!==null && data().lensSite){stopLens();paintBeat(1);}
      }
    },
    destroy(){destroyed=true;stopLens();stopSearch();root.removeEventListener("click",act);root.removeEventListener("toggle",rememberNotes,true);document.removeEventListener("visibilitychange",visibility);}
  };
}
