import {markMoves,restart,celebrate,reveal} from './wayfinder.mjs';
import { esc, link, url } from "./ui.mjs";
import { load, progress, updateMission } from "./state.mjs?v=panel-1";
import { cue } from "../harbor/cue.mjs";
import { softenMusic } from "../audio-mix.mjs";
import { holds, manifests, initialCrane, newVoyage, capacity, cubesIn, openLayer, placementIssue, recordShipment } from "./crane-model.mjs";
import { craneScene } from "./crane-scene.mjs";

const names = { harbor:"Harbor ferry", island:"Island ferry", redesign:"Longboat" };
const button = (action, label, value="", cls="", extra="") =>
  '<button type="button" class="'+cls+'" data-cr="'+action+'" data-value="'+value+'" '+extra+'>'+label+'</button>';
const countWord = (n, unit) => n+" "+unit+(n===1?"":"s");
const trayButton = (w,d,selected) => button("tray",w+" × "+d,w+","+d,"cr-tray", 'aria-label="Select '+w+' by '+d+' tray" aria-pressed="'+(selected===w+","+d)+'"');
const phases = {example:"Kiwi’s example",practice:"Crane practice",predict:"Your delivery",pack:"Load the ferry",receipt:"Delivery complete",choose:"Bonus delivery"};
const exampleCopy = [
  ["How many cubes fit aboard?","Viky needs to fill the ferry. Lower the first layer and count how many cubes cover the floor.","Lower the first layer"],
  ["Four cubes cover the floor.","Two rows of two make four cubes. There’s room for one more layer just like it.","Stack the next four"],
  ["Two layers carry eight cubes.","4 + 4 = 8. The floor covers 4 square units. The space filled by all eight cubes is 8 cubic units.","Try the crane"],
];
function saved(who) {
  const s=progress(load(who),"volume").crane;
  return s?.version===1 && phases[s.phase] && Object.hasOwn(manifests,s.voyage?.job) ? s : initialCrane();
}

export function mountCrane(main, who, announce) {
  const map=main.dataset.islandBack||url("subject","math");
  const islandName=main.dataset.islandName||"Sky Islands";
  let s=saved(who), message="", motion="idle", arriving=null, timer, mixTimer, drag, lastState;
  let practiceTray=s.practiceTray || "", practiceTop=s.practiceTop || false;
  let dragGhost;
  const controller=new AbortController(), options={signal:controller.signal};
  const ship = () => s.voyage;
  function playSound(kind) {
    if(document.querySelector("#music-toggle")?.getAttribute("aria-pressed")!=="true")return;
    clearTimeout(mixTimer);softenMusic("crane",true);cue(kind);
    mixTimer=setTimeout(()=>softenMusic("crane",false),550);
  }
  function persist() {
    s.practiceTray=practiceTray;s.practiceTop=practiceTop;
    let stale=false;
    updateMission(who,"volume",row=>{
      if(row.crane && JSON.stringify(row.crane)!==lastState){
        stale=true;
        return;
      }
      row.crane=s;
      // Old field notes and previously earned stars remain attached to their original records.
      if(s.receipts.harbor)row.answers[0]??={type:"crane",unit:"harbor"};
      if(s.receipts.island) {
        row.answers[1]??={type:"crane",unit:"island"};
        row.finished=true;
      }
      if(s.receipts.redesign)row.answers[2]??={type:"crane",unit:"redesign"};
      if(ship().assisted)row.hints[s.voyage.job]=true;
    },s.phase==="receipt");
    if(stale){
      s=saved(who);motion="idle";arriving=null;
      practiceTray=s.practiceTray||"";practiceTop=s.practiceTop||false;
      message="The other tab saved a move. Here’s the latest load.";
    }
    lastState=JSON.stringify(s);
  }
  function controls() {
    const v=ship(),shape=holds[v.job], [w,d,height]=shape;
    const stock=cubesIn(v.placements);
    const sub=(text)=>'<div class="cr-instruction">'+text+'</div>';
    const actions=(html)=>'<div class="cr-actions">'+html+'</div>';
    if(s.phase==="example"){
      const [title,desc,next]=exampleCopy[s.exampleLayers];
      return [title,sub(desc)+actions((s.exampleLayers===2&&s.exampleReturn?button("return","Back to my delivery","","cr-primary"):button("model",next,"","cr-primary"))+
        (s.exampleLayers===2?button("replay","Watch again"):"")+
        (s.exampleReturn && s.exampleLayers<2?button("return","Back to my delivery"):""))];
    }
    if(s.phase==="practice") {
      const fit=s.practiceSize===6;
      return [fit?"One layer, six cubes!":"Which tray covers this floor?",
        sub(fit?"Two rows of three fill the floor with no gaps. Now the harbor crew needs a whole shipment.":
          s.practiceSize===4?"Four cubes landed. Two squares are still empty. Try a tray that covers all six.":
          practiceTray?"Tap Lower tray on the crane to see how much floor your tray covers.":"The floor is 3 squares long and 2 wide. Choose a tray below to cover it.")+
        actions(fit?button("start","Take the harbor order","","cr-primary"):
          trayButton(2,2,practiceTray)+trayButton(3,2,practiceTray)+
          (s.practiceSize?button("practice-undo","Lift practice tray"):""))];
    }
    if(s.phase==="choose")return ["Build another 18-cube hold",
      sub("The first hold was 3 × 2 × 3. Choose a different shape for 18 cubes. Turning the same hold around gives it the same shape.")+
      actions(button("design","2 × 3 × 3","turn")+button("design","6 × 3 × 1","long")+button("design","3 × 3 × 3","large"))];
    if(s.phase==="receipt")return [v.job==="island"?"Both ferries have their supplies!":v.job==="redesign"?"The longboat is ready!":"The harbor ferry is away!",
      sub((height===1?"One layer of "+stock+" unit cubes fills "+stock+" cubic units.":
        Array(height).fill(w*d).join(" + ")+" = "+stock+" unit cubes. Your cargo fills "+stock+" cubic units."))+
      actions((v.job==="harbor"?button("next","Take the island order","","cr-primary"):v.job==="island"?button("bonus","Try a different 18-cube hold","","cr-primary"):"")+
        link("Return to "+islandName,map,"cr-link")+
        (v.job!=="harbor"&&main.dataset.nextMission?link(main.dataset.nextTitle?"Next mission · "+main.dataset.nextTitle:"Next island mission",main.dataset.nextMission,"cr-link"):"")+
        (v.job!=="harbor"?button("again","Play the deliveries again"):""))];
    if(s.phase==="predict") return ["How many cubes should Viky order?",
      sub("The hold is <b>"+w+" cubes long</b> and <b>"+d+" wide</b>. Fill <b>"+countWord(height,"layer")+"</b>. Pick your order before loading.")+
      actions(manifests[v.job].map(q=>button("order",q+" cubes",q,"cr-order")).join(""))];
    const area=w*d,layerFilled=cubesIn(v.placements.filter(p=>p.z===v.viewed)),remaining=v.order-stock;
    if(stock===v.order && stock<capacity(shape))return ["Your order is aboard. The hold still has room.",
      sub(stock+" cubes are packed. Keep them aboard and change your order to fill the empty space.")+actions(button("reorder","Change my order","","cr-primary"))];
    if(stock===capacity(shape))return [v.order===stock?"Ready to cast off?":"The hold is full. Some cubes are still on the dock.",
      sub(v.order===stock?"Every space has a cube. Send the supplies to the crew.":remaining+" spare cubes are waiting. Change your order to match your load.")+
      actions(v.order===stock?button("send","Send the ferry","","cr-primary"):button("reorder","Change my order","","cr-primary"))];
    const trays=[[w,d],[2,1],[1,1]];
    return ["Load layer "+(v.viewed+1),sub(v.tray?"Tap Lower tray to start at the first square. Or tap a square to place your tray there.":"Choose a tray below. Cover this layer without crossing its edges.")+
      actions(trays.map(([tw,td])=>trayButton(tw,td,v.tray)).join("")+
        button("rotate","Rotate tray","","cr-tool",v.tray?"":"disabled"))+
      '<p class="cr-inventory">'+countWord(layerFilled,"cube")+" on this layer of "+area+" · "+countWord(remaining,"cube")+" on the dock</p>"];
  }
  function render(focus) {
    const v=ship(), isModel=s.phase==="example", isPractice=s.phase==="practice", receipt=s.phase==="receipt";
    let shape=holds[v.job],placed=v.placements,layer=v.viewed,top=v.top,badge=names[v.job],caption;
    if(isModel){
      shape=holds.example; placed=Array.from({length:s.exampleLayers},(_,z)=>({x:0,y:0,z,w:2,d:2}));
      layer=Math.max(0,s.exampleLayers-1);top=false;badge="Kiwi’s small ferry";caption=s.exampleLayers===0?"2 squares long · 2 wide":s.exampleLayers+" of 2 layers aboard";
    }else if(isPractice){
      shape=holds.practice;placed=s.practiceSize?[{x:0,y:0,z:0,w:s.practiceSize===4?2:3,d:2}]:[];layer=0;top=practiceTop;badge="Practice dock";caption="3 squares long · 2 wide";
    }else caption=shape[0]+" long · "+shape[1]+" wide · "+countWord(shape[2],"layer");
    if(receipt)top=false;
    const [title,content]=controls();
    const viewTools=(s.phase==="pack"||s.phase==="predict")?
      button("view",top?"Side view":"Inspect a layer","","cr-tool",'aria-pressed="'+top+'"')+
      (top?Array.from({length:shape[2]},(_,i)=>button("layer","Layer "+(i+1),i,"cr-layer",'aria-pressed="'+(layer===i)+'"')).join(""):""):"";
    const lever=isPractice?s.practiceSize!==6&&!!practiceTray:
      s.phase==="pack"&&!!v.tray&&cubesIn(v.placements)<Math.min(v.order,capacity(shape));
    main.innerHTML='<div class="cr-game iq-crane" data-phase="'+s.phase+'"><div class="cr-header iq-heading"><div><small>'+esc(islandName)+'</small><h1>Viky’s Cargo Crane</h1></div>'+link("← "+islandName,map,"cr-map")+'</div>'+
      '<section class="cr-cabinet" aria-label="'+phases[s.phase]+'">'+craneScene({shape,placements:placed,layer,top,motion,last:arriving,badge,label:caption,sailing:receipt,interactive:s.phase==="pack"||isPractice,lever})+
      '<div class="cr-desk"><p class="cr-phase">'+phases[s.phase]+(s.phase==="predict"||s.phase==="pack"?' · '+names[v.job]:'')+'</p><h2 tabindex="-1">'+title+'</h2>'+content+
      (message?'<p class="cr-message" role="status">'+esc(message)+'</p>':"")+'</div></section><div class="cr-tools">'+viewTools+
      (s.phase==="pack" && v.placements.length?button("undo","Undo last tray"):"")+
      (s.phase==="pack"&&cubesIn(v.placements)!==v.order&&cubesIn(v.placements)!==capacity(shape)?button("reorder","Change order"):"")+
      (s.phase==="practice"?button("practice-view",top?"Side view":"See the floor from above"):"")+
      (["practice","predict","pack"].includes(s.phase)?button("help","Watch Kiwi’s example"):"")+'</div></div>';
    if(!receipt){
      const reset=document.createElement('button');reset.type='button';reset.dataset.resetGame='';reset.textContent='Start over';
      reset.addEventListener('click',()=>restart(main,'Cargo Crane',()=>act('again')));
      main.querySelector('.cr-tools').append(reset);
    }else if(motion==='success')celebrate(main.querySelector('.cr-cabinet'));
    const primary=main.querySelector('.cr-actions .cr-primary,.cr-desk .cr-primary');
    const prompt=primary||markMoves(main,lever?['lower']:['tray','order','design'],'cr');
    primary?.classList.add('wf-turn');
    if(focus&&prompt&&!message)reveal(prompt,false);
    if(focus){
      const target=main.querySelector(focus) || main.querySelector(".cr-desk h2");
      target?.focus({preventScroll:true});
    }
    document.title="Viky’s Cargo Crane · "+islandName;
  }
  function lower(cell) {
    if(s.phase==="practice"){
      if(!practiceTray)return;
      s.practiceSize=practiceTray==="2,2"?4:6;
      const good=s.practiceSize===6;
      motion=good?"success":"retry";playSound(good?"move":"retry");practiceTray="";
      arriving={x:0,y:0,z:0,w:good?3:2,d:2};
      return;
    }
    const v=ship();if(s.phase!=="pack"||!v.tray)return;
    const [w,d]=v.tray.split(",").map(Number), [x,y]=cell.split(",").map(Number);
    const p={x,y,z:v.viewed,w,d};
    const error=placementIssue(holds[v.job],v.placements,p,v.order);
    if(error){
      message={overlap:"There’s already a cube there. Use an empty square or a smaller tray.",edge:"That tray hangs over the edge. Rotate it or choose a different starting square.",support:"That tray needs cubes underneath. Fill the layer below it first.",stock:"That tray needs more cubes than are on the dock. Choose a smaller tray or change your order."}[error];
      motion="retry";playSound("retry");return;
    }
    v.placements.push(p);arriving=p;motion="work";playSound("move");
    const next=openLayer(v);
    if(next!==v.viewed)message="Layer "+(v.viewed+1)+" is full. The crane is ready for layer "+(next+1)+".";
    v.viewed=next;
  }
  function act(action,value="",cell="0,0") {
    const v=ship(),oldPhase=s.phase;
    message="";motion="idle";arriving=null;clearTimeout(timer);
    switch(action){
      case "model":
        if(s.exampleLayers<2){s.exampleLayers++;motion="work";arriving={x:0,y:0,z:s.exampleLayers-1,w:2,d:2};playSound("move");}
        else s.phase="practice";
        break;
      case "skip":s.phase="practice";break;
      case "help":s.exampleReturn=s.phase;s.exampleLayers=0;s.phase="example";if(s.exampleReturn!=="practice"){
          v.assisted=true;
          if(v.firstOrder===null)v.predictionHelp=true;else v.loadingHelp=true;
        }
        break;
      case "return":s.phase=s.exampleReturn;s.exampleReturn="";break;
      case "replay":s.exampleLayers=0;break;
      case "practice-view":practiceTop=!practiceTop;break;
      case "practice-undo":s.practiceSize=0;practiceTray="";message="The floor is clear. Choose a tray for the six squares.";break;
      case "start":s.phase="predict";break;
      case "order":{
        const q=Number(value);if(!manifests[v.job].includes(q))return;
        if(q<cubesIn(v.placements)){message="You already have more than that aboard. Keep your load and choose a larger order.";break;}
        if(v.firstOrder===null)v.firstOrder=q;
        else if(q!==v.order)v.revised=true;
        v.order=q;s.phase="pack";v.viewed=openLayer(v);playSound("select");break;
      }
      case "tray":if(s.phase==="practice")practiceTray=value;else v.tray=value;break;
      case "rotate":if(v.tray)v.tray=v.tray.split(",").reverse().join(",");message="Tray turned to "+v.tray.replace(","," × ")+". Tap its starting square.";break;
      case "lower":lower(cell);break;
      case "reorder":s.phase="predict";break;
      case "undo":v.placements.pop();v.viewed=openLayer(v);break;
      case "view":v.top=!v.top;break;
      case "layer":v.viewed=Number(value);v.top=true;break;
      case "send":if(recordShipment(s)){motion="success";playSound("win");}break;
      case "again":{
        const receipts=s.receipts;
        s=initialCrane();s.receipts=receipts;s.voyage.familiar=Boolean(receipts.harbor);
        practiceTop=false;practiceTray="";break;
      }
      case "next":s.voyage=newVoyage("island");s.voyage.familiar=Boolean(s.receipts.island);s.phase="predict";break;
      case "bonus":s.phase="choose";break;
      case "design":
        if(!s.redesignChoice)s.redesignChoice=value;
        if(value!=="long"){message=value==="turn"?"Turn that hold on its side. It’s the same shape as the first ferry.":"Three layers of nine would carry 27. Find a hold for 18.";motion="retry";break;}
        s.voyage=newVoyage("redesign");s.voyage.familiar=Boolean(s.receipts.redesign);s.phase="predict";break;
      default:return;
    }
    persist();
    let selector=".cr-desk h2";
    if(oldPhase===s.phase && ["tray","view","layer","replay","practice-view","rotate"].includes(action))selector='[data-cr="'+action+'"][data-value="'+value+'"]';
    render(selector);
    announce(message || main.querySelector(".cr-desk").innerText);
    if(arriving || motion!=="idle"){
      timer=setTimeout(()=>{
        arriving=null;motion="idle";
        const scene=main.querySelector(".cr-scene");
        if(scene)scene.dataset.motion="idle";
      },s.phase==="receipt"?1300:800);
    }
  }
  main.addEventListener("click",e=>{
    const btn=e.target.closest("[data-cr]"),cell=e.target.closest("[data-cell]");
    if(btn)act(btn.dataset.cr,btn.dataset.value);
    else if(cell && ["practice","pack"].includes(s.phase)){
      if(s.phase==="practice"?practiceTray:ship().tray)act("lower","",cell.dataset.cell);
      else {message="Choose a tray first, then tap its starting square.";render(".cr-tray");announce(message);}
    }
  },options);
  // A touch drag and a tap use the same placement rule. Preserve native scrolling outside a tray.
  main.addEventListener("pointerdown",e=>{
    const btn=e.target.closest(".cr-tray");if(!btn)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,tray:btn.dataset.value};
    btn.setPointerCapture(e.pointerId);
  },options);
  function endDrag(){
    drag=null;dragGhost?.remove();dragGhost=null;
    main.querySelector(".cr-scene")?.classList.remove("cr-target");
  }
  main.addEventListener("pointermove",e=>{
    if(!drag || drag.id!==e.pointerId || Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<8)return;
    if(!dragGhost){
      dragGhost=document.createElement("span");dragGhost.className="cr-drag-ghost";
      dragGhost.setAttribute("aria-hidden","true");dragGhost.textContent=drag.tray.replace(","," × ");
      document.body.append(dragGhost);main.querySelector(".cr-scene")?.classList.add("cr-target");
    }
    dragGhost.style.left=e.clientX+"px";dragGhost.style.top=e.clientY+"px";
  },options);
  main.addEventListener("pointercancel",endDrag,options);
  main.addEventListener("pointerup",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10, tray=drag.tray;endDrag();
    if(!moved)return;
    const target=document.elementFromPoint(e.clientX,e.clientY);
    const cell=target?.closest(".cr-scene [data-cell]");
    if(!cell){
      message="Aim for the squares in the ferry hold. Your tray is still on the dock.";
      render(".cr-tray");announce(message);return;
    }
    if(s.phase==="practice")practiceTray=tray;else ship().tray=tray;
    act("lower","",cell?.dataset.cell||"0,0");
  },options);
  lastState=JSON.stringify(s);render();
  return {who,refresh(){const next=saved(who),key=JSON.stringify(next);if(key!==lastState){s=next;practiceTray=s.practiceTray||"";practiceTop=s.practiceTop||false;lastState=key;message="";arriving=null;render();}},
    destroy(){endDrag();controller.abort();clearTimeout(timer);clearTimeout(mixTimer);softenMusic("crane",false);}};
}
