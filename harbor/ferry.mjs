const labels = {Load:"Pick up crate", Cross:"Cross the river", Unload:"Put down crate"};
const arrows = {Load:"↑", Cross:"↔", Unload:"↓"};
const docks = {supply:"supply dock", repair:"repair dock"};
const stockReturn = ["Cross", "Load", "Unload"];
const isJob = name => name === "outbound" || name === "return";
const validPlan = plan => Array.isArray(plan) && plan.length <= 3 && plan.every(op => Object.hasOwn(labels, op));
const goal = job => job === "return" ? "supply" : "repair";
const asset = name => new URL("../field-guide/"+name+".webp", import.meta.url).href;
const railArt = new URL("./art/repaired-rail.webp", import.meta.url).href;
const copy = value => JSON.parse(JSON.stringify(value));
const escape = text => String(text ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

const commandGlyph=op=>'<span class="fy-glyph" aria-hidden="true"><img alt="" src="'+asset(op==="Cross"?"ferry":"parcel")+'"><b class="fy-direction">'+arrows[op]+'</b></span>';
export const ferryCommandMarkup=op=>commandGlyph(op)+'<span class="fy-label">'+labels[op]+'</span>';

export const initialBoard = job => job === "return" ? {boat:"repair",crate:"deck"} : {boat:"supply",crate:"supply"};
export const deliveryComplete = (job, board) => board.crate === goal(job);

export function executeCommand(board, op) {
  const {boat,crate} = board;
  if (op === "Cross") {
    const next = boat === "supply" ? "repair" : "supply";
    return {board:{boat:next,crate},note:(crate === "deck" ? "The crate rode along" : "The empty boat crossed")+" to the "+docks[next]+"."};
  }
  if (op === "Load") {
    if (crate === "deck") return {fault:"The ferry already has its one crate. This block needs an empty deck."};
    if (crate !== boat) return {fault:"The ferry is at the "+docks[boat]+". The crate is across the water at the "+docks[crate]+"."};
    return {board:{boat,crate:"deck"},note:"The crate moved from the "+docks[boat]+" onto the ferry."};
  }
  if (op !== "Unload") return {fault:"This block is unknown."};
  if (crate !== "deck") return {fault:"The deck is empty. The crate is still on the "+docks[crate]+"."};
  return {board:{boat,crate:boat},note:"The crate is on the "+docks[boat]+" now."};
}

function follow(job,program,count) {
  let board=initialBoard(job);
  let note="";
  for (const op of program.slice(0,count)) {
    const move=executeCommand(board,op);
    if(move.fault) return {board,fault:move.fault,note};
    board=move.board;note=move.note;
  }
  return {board,note};
}
function newJob(job,results={}) {
  const program=job==="return"?[...stockReturn]:[];
  return {version:2,job,program,originalPlan:[...program],phase:"build",cursor:0,failedIndex:null,
    undo:[],results,firstEdit:null,firstRun:null,firstFault:null,runs:0,exampleViewed:false};
}
function validResults(saved) {
  return Object.fromEntries(Object.entries(saved||{}).filter(([job,r])=>isJob(job) && r && typeof r==="object" && !Array.isArray(r)));
}
function legacyPlan(value) {
  if(!Array.isArray(value) || value.length>3 || !value.every(tile=>tile && Object.hasOwn(labels,tile.op) && typeof tile.skip==="boolean")) return null;
  return value.filter(tile=>!tile.skip).map(tile=>tile.op);
}
export function recoverFerry(saved) {
  if(!saved || !isJob(saved.job) || ![1,2].includes(saved.version))return newJob("outbound");
  const base=newJob(saved.job,validResults(saved.results));
  if(saved.version===1) {
    const prior=legacyPlan(saved.program);
    if(!prior) return base;
    if(saved.phase==="won" && deliveryComplete(base.job,follow(base.job,prior,prior.length).board)){
      base.program=prior;base.phase="won";base.cursor=prior.length;
    } else if(saved.edits>0) {
      base.program=prior;
      base.originalPlan=[...prior];
      base.undo=(Array.isArray(saved.undo)?saved.undo:[]).map(legacyPlan).filter(Boolean).slice(-15);
    }
    // Old ready/fault screens used prefilled tutorial answers or deliberately broken scripts.
    // Keep the new job's starting brief and any previous wins; a player's own edit stays editable.
    return base;
  }
  if(!validPlan(saved.program)) return base;
  const s={...base,...saved,results:base.results,program:[...saved.program]};
  s.originalPlan=validPlan(saved.originalPlan)?[...saved.originalPlan]:base.originalPlan;
  s.undo=Array.isArray(saved.undo)?saved.undo.filter(validPlan).slice(-15):[];
  s.runs=Number.isInteger(saved.runs)&&saved.runs>=0?saved.runs:0;
  s.cursor=Number.isInteger(saved.cursor)?Math.max(0,Math.min(s.program.length,saved.cursor)):0;
  const at=follow(s.job,s.program,s.cursor);
  if(s.phase==="won" && !at.fault && s.cursor===s.program.length && deliveryComplete(s.job,at.board))return s;
  if(s.phase==="fault" && !at.fault && s.cursor<s.program.length && executeCommand(at.board,s.program[s.cursor]).fault) {s.failedIndex=s.cursor;return s;}
  if(s.phase==="short" && !at.fault && s.cursor===s.program.length && !deliveryComplete(s.job,at.board))return s;
  s.phase="build";s.cursor=0;s.failedIndex=null;return s;
}

export function mountFerry(root,api) {
  let s=recoverFerry(api.load());
  let selected=null, timer=null, active=null, replay=false, replayCursor=0, lockUntil=0, disposed=false;
  let helpOpen=false, demo=0, drag=null, suppressClickUntil=0, localMessage="";
  const save=()=>api.save(copy(s));
  const stop=()=>{clearTimeout(timer);timer=null;};
  const sailing=()=>s.phase==="running" || replay;
  const ms=()=>api.quiet()?440:910;
  const fx=type=>api.cue(type);
  const tell=text=>api.announce(text);
  const controls=(action,label,cls="secondary",extras="")=>'<button type="button" data-fy="'+action+'" class="'+cls+'" '+extras+'>'+escape(label)+'</button>';
  const prop=(kind,name)=>'<img class="fy-'+kind+'" alt="" src="'+asset(name)+'">';
  root.innerHTML='<section class="game-board fy-game" aria-label="Debug the ferry"><header class="fy-brief"><small class="fy-job-label"></small><h2 tabindex="-1"></h2><p class="fy-goal-copy"></p></header><div class="scene fy-scene" role="img"><span class="fy-pilots" aria-hidden="true"><i class="actor kiwi-actor"></i><i class="actor viky-actor"></i></span><span class="fy-sign fy-supply">Supply dock</span><span class="fy-sign fy-repair">Repair dock</span>'+prop("boat","ferry")+prop("crate","parcel")+'<img class="fy-rail" alt="" src="'+railArt+'">'+prop("bird","heron")+'<i class="fy-spanner" aria-hidden="true"></i><span class="fy-deck"></span></div><div class="console fy-console"></div></section>';
  const game=root.querySelector(".fy-game"), scene=game.querySelector(".fy-scene"), desk=game.querySelector(".fy-console");
  const elem=cls=>game.querySelector(".fy-"+cls);
  function paintBoard(board,win) {
    const ret=s.job==="return", {boat,crate}=board;
    const boatX=boat==="repair"?65:35, crateX=crate==="deck"?boatX:crate==="supply"?27:73;
    scene.classList.toggle("fy-calm",api.quiet());scene.classList.toggle("fy-victory",win);scene.dataset.goal=goal(s.job);
    scene.dataset.motion=win?"success":s.phase==="fault"?"retry":"idle";
    scene.style.setProperty("--fy-boat-x",boatX+"%");scene.style.setProperty("--fy-crate-x",crateX+"%");
    scene.style.setProperty("--fy-crate-y",crate==="deck"?"57%":"49%");scene.style.setProperty("--fy-crate-w",crate==="deck"?"7%":"9%");
    scene.style.setProperty("--fy-bird-x",ret?(win?"17%":"23%"):(win?"90%":"83%"));
    elem("rail").hidden=!(ret&&s.results.outbound || win&&!ret);
    elem("supply").textContent=win&&ret?"Tools unloaded!":"Supply dock";elem("repair").textContent=win&&!ret?"Rail fitted!":"Repair dock";
    const deckText=crate==="deck"?"Crate aboard":"Crate on "+docks[crate];
    const runningStep=sailing()&&active!=null&&s.program[active]?("Step "+(active+1)+" · "+labels[s.program[active]]+" → "):"";
    scene.dataset.stopped=s.phase==="fault"&&!replay?"true":"false";
    elem("deck").textContent=win?(ret?"Tools delivered":"Pier rail repaired"):runningStep+deckText+(scene.dataset.stopped==="true"?" · Step "+(s.cursor+1)+" stopped":"");
    scene.setAttribute("aria-label","Ferry at the "+docks[boat]+". "+(crate==="deck"?"The crate is aboard.":"The crate is on the "+docks[crate]+". The deck is empty.")+(win?(ret?" The crew has its tools.":" The crew has fitted the pier rail."):""));
  }

  function focusButton(action,index,op) {
    const selector='[data-fy="'+action+'"]'+(index!=null?'[data-index="'+index+'"]':'')+(op?'[data-op="'+op+'"]':'');
    desk.querySelector(selector)?.focus({preventScroll:true});
  }
  function freshCrewPlan() {
    return s.job==="return" && !s.firstEdit && s.program.length===stockReturn.length && s.program.every((op,i)=>op===stockReturn[i]);
  }
  function feedback(board,note) {
    if(replay)return ["replay","Your trip again",note||"Watch the first block light up."];
    if(s.phase==="won")return ["won",s.job==="return"?"Tools delivered!":"The rail is repaired!",s.job==="return"?"The crew opens your tool crate on the supply dock.":"The crew used your crate to fit the new pier rail."];
    if(s.phase==="fault")return ["fault","Step "+(s.cursor+1)+" stopped · "+labels[s.program[s.cursor]],executeCommand(board,s.program[s.cursor]).fault+(s.job==="return"?" Use × to take out a block, or drag it to a new place.":" Drag a block to move it or use × to remove it.")];
    if(s.phase==="short"){
      const where=board.crate==="deck"?"still on the ferry":"on the "+docks[board.crate];
      return ["incomplete","The crew is still waiting.", "The crate is "+where+". The crew needs it on the "+docks[goal(s.job)]+". Change a block or add another."];
    }
    if(s.phase==="running")return ["running","Sailing · step "+((active??0)+1)+" of "+s.program.length,note||"Watch the ferry follow the glowing block."];
    if(freshCrewPlan())return ["ready","Test the crew’s plan or change it.","Follow the highlighted block and the crate. Then tap a block to move it, or use × to take it out."];
    if(s.job==="outbound"&&s.phase==="build"&&s.program.length===1&&s.program[0]==="Load")return ["ready","Next, take the crate across.","Pick a block that moves the boat to the other dock. Then tell it how to leave the crate there."];
    if(!s.program.length && s.job==="outbound")return ["ready","Your turn at the command tray.","The crate starts on the supply dock. Which block gets it aboard? Tap a block or drag it into slot 1."];
    return ["ready",localMessage||(s.program.length?"Ready to test your plan?":"Build your first plan."),s.program.length?"Drag blocks to reorder, or tap a block for move buttons. Sail runs them from left to right.":"Drag a block into Your plan, or tap one to add it to the next empty space."];
  }
  function builder(cursor) {
    const busy=sailing(), settled=s.phase==="won", disabled=busy||settled?" disabled":"";
    const palette=["Cross","Unload","Load"].map(op=>'<button type="button" class="fy-block fy-'+op.toLowerCase()+'" data-fy="add" data-op="'+op+'" data-fyop="'+op+'" data-fy-drag="palette" aria-label="Add '+labels[op]+'"'+disabled+'>'+ferryCommandMarkup(op)+'</button>').join("");
    const slots=Array.from({length:settled?s.program.length:3},(_,i)=>{
      const op=s.program[i];
      const mark=s.phase==="fault"&&i===s.cursor?"fault":busy&&i===active?"active":i<cursor?"done":"";
      const flag=mark==="active"?"Sailing":mark==="fault"?"Stopped":mark==="done"?"Done":"";
      const number='<span class="fy-number" aria-hidden="true">'+(i+1)+'</span>'+(flag?'<span class="fy-slot-state fy-status">'+flag+'</span>':'');
      let content;
      if(op) {
        const body=ferryCommandMarkup(op);
        content=settled?'<span class="fy-script-block fy-'+op.toLowerCase()+'">'+body+'</span>':
          '<button type="button" class="fy-script-block fy-'+op.toLowerCase()+'" data-fy="tile" data-index="'+i+'" data-fy-drag="script" aria-pressed="'+(selected===i)+'" aria-label="Step '+(i+1)+', '+labels[op]+'. Select to move."'+disabled+'>'+body+'</button>'+
          '<button type="button" class="fy-slot-remove" data-fy="remove" data-index="'+i+'" aria-label="Remove step '+(i+1)+', '+labels[op]+'"'+disabled+'>×</button>';
      }else{
        content='<span class="fy-empty">'+(i===s.program.length&&!settled?"Drop here":"—")+'</span>';
      }
      return '<li class="fy-slot" data-index="'+i+'" data-filled="'+Boolean(op)+'" data-mark="'+mark+'" data-selected="'+(selected===i)+'" data-drop="false">'+number+content+'</li>';
    }).join("");
    const move=selected===null?"":'<div class="fy-arrange" aria-label="Move selected block">'+controls("earlier","← Move earlier","secondary",(selected===0||busy)?"disabled":"")+controls("later","Move later →","secondary",(selected===s.program.length-1||busy)?"disabled":"")+'</div>';
    const toolbox=settled?"":'<section class="fy-palette" aria-label="Command palette"><h3>Command blocks</h3><div class="fy-source-blocks">'+palette+'</div></section>';
    return '<div class="fy-builder" data-settled="'+settled+'">'+toolbox+'<section class="fy-sequence" aria-label="Your program"><h3>'+(settled?"Your delivery plan":"Your plan <small>Up to 3 blocks</small>")+'</h3><ol class="fy-slots">'+slots+'</ol>'+move+'</section></div>';
  }

  function demonstration(){
    if(s.exampleViewed||helpOpen||s.job!=="outbound"||s.program.length||s.results.outbound||s.phase!=="build")return "";
    return '<div class="fy-command-demo"><b>Kiwi’s practice parcel is on deck</b>'+controls("demo-watch","Try Kiwi’s unload block") +'</div>';
  }
  function help() {
    return '<details class="fy-example fy-help"'+(helpOpen?" open":"")+'><summary>See a one-block example</summary><div class="fy-example-body"><p>Viky and Kiwi’s practice ferry is already carrying a parcel. Try one block and watch what changes.</p><div class="fy-example-board" role="img" aria-label="Practice ferry. The parcel is '+(demo===2?"on the dock.":"on deck.")+'"><img class="fy-example-boat" src="'+asset("ferry")+'" alt=""><span class="fy-example-dock">Dock</span><img class="fy-example-crate" data-delivered="'+(demo===2)+'" src="'+asset("parcel")+'" alt=""></div><div class="fy-example-run">'+(demo===0?controls("demo-add","Add Put down crate"):demo===1?controls("demo-run","Run that block"):controls("demo-reset","Try it again"))+'<span>'+(demo===0?"Practice plan: empty":demo===1?"1 · Put down crate":"The parcel is on the dock.")+'</span>'+controls("demo-close","Back to my plan","quiet-link")+'</div></div></details>';
  }
  function render() {
    if(disposed)return;
    const old=desk.contains(document.activeElement)?{...document.activeElement.dataset}:null;
    const count=replay?replayCursor:s.cursor, visible=follow(s.job,s.program,count);
    const won=s.phase==="won"&&!replay;
    elem("job-label").textContent=(s.job==="return"?"Delivery 2 of 2 · Return the tools":"Delivery 1 of 2 · Repair the pier")+(won?" · Delivered":"");
    game.querySelector(".fy-brief h2").textContent=won?(s.job==="return"?"The tools are back!":"The crew fixed the pier!"):s.job==="return"?"Bring the tools back to the supply dock.":"Deliver the crate so the crew can fix the pier.";
    const returnBrief=s.phase==="fault"?"Look at the crate on deck. Take out the command the ferry could not do, then sail again.":freshCrewPlan()?"The tools are already aboard. Sail the crew’s plan. Watch for a block the ferry cannot do.":"Each test starts with the tools aboard at the repair dock. Which blocks will bring them home?";
    elem("goal-copy").textContent=won?(s.job==="return"?"Your ferry brought the tools home. The supply crew has everything it needs.":"Your ferry delivered the crate. The crew fitted the new rail at the repair dock."):s.job==="return"?returnBrief:"The pier needs this crate. Tap blocks in order to plan a trip. Sail it to test your code.";
    paintBoard(visible.board,won);
    const [kind,title,message]=feedback(visible.board,visible.note);
    const run=controls("run",sailing()?"Stop trip":"Sail my plan","primary",!s.program.length?"disabled":"");
    const actions='<div class="fy-actions actions">'+(s.program.length?run:"")+controls("undo","Undo","secondary",!s.undo.length||sailing()?"disabled":"")+controls("clear","Clear plan","quiet-link",!s.program.length||sailing()?"disabled":"")+'</div>';
    const other=s.job==="return"?"outbound":"return", pairComplete=Boolean(s.results[other]);
    const nextLabel=(pairComplete?"Play again: ":"Next delivery: ")+(other==="return"?"return the tools":"repair the pier");
    const next=controls("new-job",nextLabel,pairComplete?"secondary":"primary");
    const rerun=controls("replay","Watch this trip again");
    const exit=controls("finish",api.finishLabel || "Back to harbor map",pairComplete?"primary":"secondary");
    const completion=pairComplete?'<p class="fy-complete">'+escape(api.completedMessage || "Both deliveries complete! The pier is repaired and the tools are home.")+'</p>':"";
    const settled=completion+'<div class="fy-result-actions result-actions">'+(pairComplete?exit+next+rerun:next+rerun+exit)+'</div>';
    if(s.job==="outbound" && !s.exampleViewed && !s.program.length && !s.firstEdit && !s.runs && !s.results.outbound){
      elem("job-label").textContent="Practice · One command";
      game.querySelector(".fy-brief h2").textContent="Help Kiwi unload the practice ferry.";
      elem("goal-copy").textContent="One block tells the ferry to do one thing. Try a block and watch where the parcel goes.";
      paintBoard({boat:"repair",crate:"deck"},false);
      desk.innerHTML=demonstration();
      return;
    }
    if(helpOpen){
      elem("job-label").textContent="Practice · One command";
      game.querySelector(".fy-brief h2").textContent=demo===2?"The parcel is on the repair dock!":"Help Kiwi unload the practice ferry.";
      elem("goal-copy").textContent=demo===2?"That block moved the parcel from boat to dock. Ready for a trip with an empty boat?":"Run Put down crate to move the parcel from the ferry to this dock.";
      paintBoard({boat:"repair",crate:demo===2?"repair":"deck"},false);
      desk.innerHTML='<div class="fy-actions actions">'+(demo===2?controls("demo-close",s.job==="outbound"&&!s.program.length?"Start my delivery":"Back to my plan","primary")+controls("demo-reset","Try it again","secondary"):demo===1?controls("demo-run","Run · Put down crate","primary")+controls("demo-close","Back to my plan","quiet-link"):controls("demo-add","Add Put down crate","primary")+controls("demo-close","Back to my plan","quiet-link"))+'</div>';
      return;
    }
    desk.innerHTML=demonstration()+'<div class="fy-feedback" data-kind="'+kind+'"><strong tabindex="-1">'+escape(title)+'</strong><span>'+escape(message)+'</span></div>'+(!sailing()&&!won?help():"")+builder(count)+(won?settled:actions);
    if(old?.fy)focusButton(old.fy,old.index,old.op);
  }
  function saveRender(){save();render();}
  function showHeading(){elem("brief").querySelector("h2").focus();elem("brief").scrollIntoView({block:"start",behavior:"instant"});}

  function remember(program,action,index) {
    if(sailing() || !validPlan(program))return false;
    if(s.program.length===program.length && s.program.every((op,i)=>program[i]===op))return false;
    const before=[...s.program];
    s.undo.push(before);s.undo=s.undo.slice(-15);
    if(!s.firstEdit)s.firstEdit={action,index,before,after:[...program],afterRuns:s.runs};
    s.program=program;s.phase="build";s.cursor=0;s.failedIndex=null;selected=null;
    return true;
  }
  function add(op,index=s.program.length) {
    if(!Object.hasOwn(labels,op)||sailing())return;
    if(s.program.length===3){localMessage="All three spaces are filled. Remove a block with × to add another.";tell(localMessage);render();return;}
    const at=Math.min(index,s.program.length), plan=[...s.program];
    plan.splice(at,0,op);
    remember(plan,"add",at);localMessage=labels[op]+" is step "+(at+1)+".";
    fx("select");tell(localMessage);saveRender();
  }
  function move(from,to) {
    if(sailing()||!s.program[from])return;
    const target=Math.min(to,s.program.length-1);
    if(target<0||target===from)return;
    const plan=[...s.program], [op]=plan.splice(from,1);plan.splice(target,0,op);
    // Moving identical commands can still change which one the child is arranging.
    remember(plan,"move",from);selected=target;localMessage=labels[op]+" moved to step "+(target+1)+".";
    fx("move");tell(localMessage);saveRender();focusButton("tile",target);
  }
  function remove(i) {
    if(sailing()||!s.program[i])return;
    const op=s.program[i],plan=[...s.program];plan.splice(i,1);
    remember(plan,"remove",i);localMessage=labels[op]+" was removed.";
    fx("select");tell(localMessage);saveRender();
    if(plan.length)focusButton("tile",Math.min(i,plan.length-1));else focusButton("add",null,"Load");
  }
  function completedTask() {
    if (s.job === "outbound") return "created delivery program";
    if (!s.firstEdit) return "delivered with a saved plan";
    return s.firstEdit.afterRuns === 0 ? "changed crew draft before testing" : "changed crew draft after testing";
  }
  function finishRun() {
    stop();active=null;
    if(replay){replay=false;lockUntil=performance.now()+450;render();showHeading();return;}
    const board=follow(s.job,s.program,s.cursor).board;
    if(!deliveryComplete(s.job,board)) {
      s.phase="short";
      if(!s.firstFault)s.firstFault={program:[...s.program],cursor:s.cursor,board:{...board},kind:"goal incomplete"};
      fx("retry");
    } else {
      s.phase="won";lockUntil=performance.now()+450;
      if(!s.results[s.job])s.results[s.job]={job:s.job,originalPlan:[...s.originalPlan],firstEdit:s.firstEdit,firstRun:s.firstRun,firstFault:s.firstFault,
        program:[...s.program],runs:s.runs,exampleViewed:s.exampleViewed,
        outcome:completedTask()};
      fx("win");
    }
    const feedbackWords=feedback(board,"");
    tell(feedbackWords[1]+" "+feedbackWords[2]);saveRender();
    if(s.phase==="won")showHeading();
  }
  function runNext() {
    if(disposed||!sailing())return;
    const cursor=replay?replayCursor:s.cursor;
    if(cursor>=s.program.length){finishRun();return;}
    const board=follow(s.job,s.program,cursor).board, op=s.program[cursor];
    active=cursor;
    const result=executeCommand(board,op);
    if(result.fault) {
      stop();
      if(replay){replay=false;active=null;render();return;}
      s.failedIndex=cursor;s.phase="fault";selected=null;active=null;
      if(!s.firstFault)s.firstFault={program:[...s.program],cursor,board:{...board},kind:"command stopped",op};
      fx("retry");tell("Step "+(cursor+1)+" stopped. "+result.fault);saveRender();
      desk.querySelector('.fy-feedback strong')?.focus({preventScroll:true});
      desk.querySelector('.fy-slot[data-mark="fault"]')?.scrollIntoView({block:"nearest",behavior:"instant"});return;
    }
    if(replay)replayCursor++;else s.cursor++;
    fx("move");tell("Step "+(cursor+1)+". "+result.note);
    if(replay)render();else saveRender();
    timer=setTimeout(runNext,ms());
  }
  function launch(again=false) {
    if(sailing()||!s.program.length)return;
    selected=null;helpOpen=false;localMessage="";active=0;
    if(again){replay=true;replayCursor=0;}
    else{
      s.phase="running";s.cursor=0;s.failedIndex=null;s.runs++;
      if(!s.firstRun)s.firstRun={program:[...s.program],exampleViewed:s.exampleViewed};
    }
    saveRender();
    // Give the returned-to-start frame a paint before the boat sails across the same scene.
    scene.scrollIntoView({block:"nearest",behavior:"instant"});
    timer=setTimeout(runNext,api.quiet()?150:340);
  }
  function stopTrip() {
    stop();active=null;
    if(replay){replay=false;render();return;}
    if(s.phase==="running"){s.phase="build";s.cursor=0;s.failedIndex=null;localMessage="Trip stopped. Your blocks are here.";saveRender();}
  }

  function onClick(event) {
    const b=event.target.closest("button[data-fy]");
    if(!b || !desk.contains(b) || b.disabled)return;
    if(event.detail>0 && performance.now()<suppressClickUntil){event.preventDefault();return;}
    const action=b.dataset.fy,i=Number(b.dataset.index);
    if(["finish","new-job","replay"].includes(action)&&(performance.now()<lockUntil||event.detail>1))return;
    if(action==="run"){if(sailing())stopTrip();else launch();return;}
    if(sailing())return;
    if(action==="add")add(b.dataset.op);
    if(action==="remove")remove(i);
    if(action==="tile") {
      if(selected!==null && selected!==i){move(selected,i);return;}
      selected=selected===i?null:i;fx("select");render();focusButton("tile",i);
      if(selected!==null)tell("Step "+(i+1)+" selected. Choose a different step or use Move earlier or Move later.");return;
    }
    if(action==="earlier"&&selected!==null)move(selected,selected-1);
    if(action==="later"&&selected!==null)move(selected,selected+1);
    if(action==="clear"&&s.program.length){remember([],"clear",null);localMessage="Plan cleared. Undo brings it back.";fx("select");tell(localMessage);saveRender();focusButton("undo");}
    if(action==="undo"&&s.undo.length){s.program=s.undo.pop();s.phase="build";s.cursor=0;s.failedIndex=null;selected=null;localMessage="Your last change was undone.";fx("select");tell(localMessage);saveRender();}
    if(action==="demo-watch"||action==="demo-add"||action==="demo-run"||action==="demo-reset"){
      demo=action==="demo-watch"?1:action==="demo-add"?1:action==="demo-run"?2:0;helpOpen=true;s.exampleViewed=true;fx(demo===2?"move":"select");saveRender();focusButton(demo===0?"demo-add":demo===1?"demo-run":"demo-close");
      tell(demo===2?"The practice parcel moved from the deck to the dock.":demo===1?"One block added to the practice plan.":"Practice ready.");return;
    }
    if(action==="demo-close"){helpOpen=false;render();desk.querySelector(".fy-example summary")?.focus();return;}
    if(s.phase!=="won")return;
    if(action==="new-job"){
      s=newJob(s.job==="outbound"?"return":"outbound",s.results);selected=null;localMessage="";helpOpen=false;demo=0;fx("select");saveRender();
      tell(s.job==="return" ? "Return the tools. The tools are already aboard." : "Repair the pier. Your plan starts empty.");
      showHeading();
    }
    if(action==="replay")launch(true);
    if(action==="finish"){save();api.finish();}
  }
  function onKey(event) {
    const tile=event.target.closest('[data-fy="tile"]');
    if(!tile||sailing())return;
    const i=Number(tile.dataset.index);
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
      event.preventDefault();move(i,i+(event.key==="ArrowLeft"?-1:1));
    }else if(event.key==="Delete"||event.key==="Backspace"){event.preventDefault();remove(i);}
  }
  function onToggle(event) {
    const details=event.target;
    if(!desk.contains(details)||!details.matches(".fy-example"))return;
    helpOpen=details.open;
    if(helpOpen&&!s.exampleViewed){s.exampleViewed=true;save();}
  }

  function stopDrag() {
    if(!drag)return;
    const d=drag;drag=null;d.ghost?.remove();
    desk.querySelectorAll('[data-drop="true"]').forEach(slot=>slot.dataset.drop="false");
    game.classList.remove("fy-dragging");
    if(d.handle.hasPointerCapture?.(d.id))d.handle.releasePointerCapture(d.id);
  }
  function dropTarget(x,y) {
    const hit=document.elementFromPoint(x,y);
    const container=hit?.closest(".fy-slots");
    if(!container || !desk.contains(container))return null;
    const slot=hit.closest(".fy-slot");
    if(slot)return Number(slot.dataset.index);
    let nearest=null,shortest=Infinity;
    for(const node of container.children){
      const r=node.getBoundingClientRect(), distance=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2);
      if(distance<shortest){nearest=Number(node.dataset.index);shortest=distance;}
    }
    return nearest;
  }
  function onPointerDown(e) {
    if(!e.isPrimary||e.button!==0||sailing()||drag)return;
    const handle=e.target.closest("[data-fy-drag]");
    if(!handle||!desk.contains(handle)||handle.disabled)return;
    const type=handle.dataset.fyDrag, from=Number(handle.dataset.index);
    drag={id:e.pointerId,handle,type,from,op:type==="palette"?handle.dataset.op:s.program[from],startX:e.clientX,startY:e.clientY,ghost:null,target:null};
    handle.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e) {
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;
    if(!d.ghost){
      if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<7)return;
      const ghost=document.createElement("div");ghost.className="fy-drag-ghost fy-"+d.op.toLowerCase();
      ghost.innerHTML=glyph(d.op)+'<span>'+labels[d.op]+'</span>';ghost.setAttribute("aria-hidden","true");
      // A visual copy must never intercept drop hit-testing.
      Object.assign(ghost.style,{position:"fixed",pointerEvents:"none",left:"0",top:"0"});
      document.body.append(ghost);d.ghost=ghost;game.classList.add("fy-dragging");
    }
    e.preventDefault();
    d.ghost.style.transform="translate("+Math.round(e.clientX+12)+"px,"+Math.round(e.clientY-32)+"px)";
    const hit = d.type==="palette"&&s.program.length>=3?null:dropTarget(e.clientX,e.clientY);
    const target=hit===null?null:Math.min(hit,d.type==="palette"?s.program.length:s.program.length-1);
    if(target!==d.target){
      desk.querySelectorAll(".fy-slot").forEach(slot=>slot.dataset.drop=String(target!==null&&Number(slot.dataset.index)===target));
      d.target=target;
    }
  }
  function onPointerUp(e) {
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;
    if(!d.ghost){stopDrag();return;}
    e.preventDefault();
    const hit=dropTarget(e.clientX,e.clientY);suppressClickUntil=performance.now()+180;stopDrag();
    if(hit===null){tell("Drop canceled. Your plan stayed the same.");return;}
    if(d.type==="palette")add(d.op,Math.min(hit,s.program.length));
    else move(d.from,Math.min(hit,s.program.length-1));
  }
  function onCancel(e){if(drag?.id===e.pointerId){if(drag.ghost)suppressClickUntil=performance.now()+180;stopDrag();}}
  function onBlur(){stopDrag();}
  function onHidden(){if(document.hidden){stopDrag();stopTrip();}}
  const listeners=[
    [desk,"click",onClick],[desk,"keydown",onKey],[desk,"toggle",onToggle,true],
    [desk,"pointerdown",onPointerDown],[window,"pointermove",onPointerMove,{passive:false}],
    [window,"pointerup",onPointerUp],[window,"pointercancel",onCancel],[desk,"lostpointercapture",onCancel],
    [window,"blur",onBlur],[document,"visibilitychange",onHidden]
  ];
  listeners.forEach(([node,type,fn,options])=>node.addEventListener(type,fn,options));
  render();
  return {settingsChanged(){if(!disposed)scene.classList.toggle("fy-calm",api.quiet());},
    destroy(){
      if(disposed)return;
      stop();stopDrag();disposed=true;
      if(s.phase==="running"){s.phase="build";s.cursor=0;s.failedIndex=null;}
      save();listeners.forEach(([node,type,fn,options])=>node.removeEventListener(type,fn,options));
    }};
}
