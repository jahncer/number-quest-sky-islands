// Evidence slips use the same saved choice and validation for drag, tap and keyboard.
import { assembly as baseAssembly, btn, esc, prop } from "./field-studio-tools.mjs?v=first-play-3";

export function evidenceBench({kind,title,instruction,board,visual,steps,submit,reward,directStep,tool,finishedWork}) {
  const base=baseAssembly({kind,title,instruction,board,visual,steps,submit,reward});
  function view(state) {
    const filed=state.pins.map((index,i)=>'<li><small>'+esc(steps[i].slot)+'</small><strong>'+esc(steps[i].options[index])+'</strong></li>').join("");
    const step=steps[state.step];
    let work="";
    if(step && !state.delivered && state.step!==directStep){
      const held=state.candidate!=null,selected=step.options[state.candidate];
      const verb=step.verb || (state.step===steps.length-1?submit:tool?.place || "Place this slip");
      // Stable authored IDs keep earlier saves valid; each new problem gets its own reading order.
      const first=[...title+step.slot].reduce((sum,ch)=>sum+ch.codePointAt(0),0)%step.options.length;
      const tray=step.options.map((_,offset)=>{
        const i=(first+offset)%step.options.length;
        return btn("pick",i,step.options[i],'data-evidence-slip aria-pressed="'+(state.candidate===i)+'"');
      }).join("");
      work='<section class="hs-bench" aria-label="'+esc(step.slot)+'"><small>Piece '+(state.step+1)+' of '+steps.length+' · '+esc(step.slot)+'</small>'+
        '<h3>'+esc(step.ask)+'</h3><p>'+esc(tool?.hint || 'Drag a slip to the pocket, or tap a slip and then the pocket.')+'</p>'+
        '<div class="hs-tray">'+tray+'</div><button type="button" data-move="pin" data-value="" class="hs-pocket" '+(held?'':'aria-disabled="true"')+'>'+
        '<span>'+esc(held?selected:tool?.name || step.slot+' pocket')+'</span><strong>'+esc(held?verb:tool?.place || 'Drop a slip here')+'</strong></button></section>';
    }
    const list=filed?'<ol class="hs-filed" aria-label="Pieces you placed">'+filed+'</ol>':"";
    const hasPrintedObject=["Dispatch satchel","Viky’s letterpress","Nia’s storybook"].includes(board);
    const record=state.delivered && finishedWork?finishedWork(state):state.delivered && hasPrintedObject?'<details><summary>Check my evidence</summary>'+list+'</details>':list;
    return prop(board,(visual?.(state)||"")+work+record);
  }
  return {...base,view,controls:()=>"",bind:bindSlipDrag,
    nextFocus:s=>s.candidate!=null?'.hs-pocket':'[data-evidence-slip],button[data-move="place-slip"]',
    act(state,move,value){
      if(move!=="place-slip")return base.act(state,move,value);
      if(state.delivered || !steps[state.step] || !/^\d+$/.test(value) || steps[state.step].options[Number(value)]===undefined)return {};
      base.act(state,"pick",value);
      return base.act(state,"pin","");
    }};
}

function bindSlipDrag(main) {
  const bench=main.querySelector(".hs-bench");
  if(!bench)return;
  const pocket=bench.querySelector(".hs-pocket");
  for(const slip of bench.querySelectorAll("[data-evidence-slip]")){
    let start,dragging=false,ghost;
    function clean(){
      ghost?.remove();ghost=null;start=null;dragging=false;pocket.classList.remove("hs-over");
    }
    slip.addEventListener("pointerdown",e=>{
      if(!e.isPrimary || e.button!==0)return;
      start={x:e.clientX,y:e.clientY};
      slip.setPointerCapture(e.pointerId);
    });
    slip.addEventListener("pointermove",e=>{
      if(!start)return;
      if(!dragging){
        if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<8)return;
        dragging=true;
        ghost=document.createElement("span");ghost.className="hs-ghost";ghost.textContent=slip.textContent;
        ghost.setAttribute("aria-hidden","true");bench.append(ghost);
      }
      ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";
      pocket.classList.toggle("hs-over",pocket.contains(document.elementFromPoint(e.clientX,e.clientY)));
    });
    slip.addEventListener("pointerup",e=>{
      if(!dragging){clean();return;}
      const inside=pocket.contains(document.elementFromPoint(e.clientX,e.clientY));
      // The host owns focus, saving and feedback. A drag outside the target makes no move.
      slip.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();},{capture:true,once:true});
      clean();
      if(!inside)return;
      const transfer=document.createElement("button");
      transfer.type="button";transfer.hidden=true;transfer.dataset.move="place-slip";transfer.dataset.value=slip.dataset.value;
      bench.append(transfer);transfer.click();transfer.remove();
    });
    slip.addEventListener("pointercancel",clean);
    slip.addEventListener("lostpointercapture",clean);
  }
}

// Put the action on the prop the child is operating. Older saves still use the original stage model.
export function onInstrument(stop) {
  return {...stop,view(state){return stop.view(state)+'<div class="hs-instrument-controls">'+stop.controls(state)+'</div>';},
    controls:()=>""};
}
