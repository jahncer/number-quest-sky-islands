import { evidenceBench } from './humanities-bench.mjs';
import { btn, esc, miss, prop, win } from './field-studio-tools.mjs';

// The model and paired practice can coach one piece. In a new case the visitor,
// skipper or reader responds to the whole submission. A repair keeps the rest.
export function evidenceDraft(config) {
  const original=evidenceBench(config);
  if(config.kind!=="transfer")return original;
  const {steps,board,title,submit,visual,finishedWork,directStep,reply}=config;
  function act(s,action,value) {
    if(s.delivered)return {};
    const i=Number(value);
    if(action==="edit-piece" && Number.isInteger(i) && s.pins[i]!=null && steps[i]){
      s.step=i;s.candidate=s.pins[i];s.repairing=true;return {};
    }
    const step=steps[s.step];
    if(!step)return {};
    if((action==="pick"||action==="place-slip") && /^\d+$/.test(String(value)) && step.options[i]!==undefined) {
      s.candidate=i;
      if(action==="pick")return {};
    } else if(action!=="pin")return {};
    if(s.candidate==null)return {};
    s.pins[s.step]=s.candidate;
    const next=steps.findIndex((_,index)=>s.pins[index]==null);
    if(next!==-1){
      s.step=next;s.candidate=null;s.repairing=false;return {};
    }
    const mismatch=steps.findIndex((entry,index)=>!entry.valid.includes(s.pins[index]));
    if(mismatch!==-1){
      s.step=mismatch;s.candidate=null;s.repairing=true;
      return miss(reply?.(mismatch,s) || steps[mismatch].why);
    }
    s.step=steps.length;s.candidate=null;s.repairing=false;s.delivered=true;
    return win();
  }
  function view(s){
    const step=steps[s.step],complete=s.pins.length===steps.length;
    const evidence=visual?.(s)||"";
    const filed=s.pins.map((choice,i)=>'<li><small>'+esc(steps[i].slot)+'</small> '+esc(steps[i].options[choice])+
      (s.delivered?'':' '+btn('edit-piece',i,'Change','aria-label="Change '+esc(steps[i].slot)+'"'))+'</li>').join("");
    const draft=filed?'<details class="mi-records"><summary>'+(s.delivered?'Your filed pieces':'Review or change your draft')+'</summary><ol>'+filed+'</ol></details>':'';
    if(s.delivered)return prop(board,evidence+(finishedWork?finishedWork(s):draft));
    if(s.step===directStep)return prop(board,evidence+draft);
    const seeded=[...title+step.slot].reduce((sum,ch)=>sum+ch.codePointAt(0),0)%step.options.length;
    const options=step.options.map((_,off)=>{
      const idx=(seeded+off)%step.options.length;
      return btn('pick',idx,step.options[idx],'data-evidence-slip aria-pressed="'+(s.candidate===idx)+'"');
    }).join('');
    const final=complete || s.step===steps.length-1;
    const verb=final?submit:step.verb||config.tool?.place||'Place this piece';
    const redo=complete&&s.repairing&&s.candidate==null?'<p class="revise-evidence">Try a different choice here. Your other choices are saved.</p>':'';
    const controls='<section class="hs-bench" aria-label="'+esc(step.slot)+'"><small>'+esc(step.slot)+' · '+(s.step+1)+' / '+steps.length+'</small><h3>'+esc(step.ask)+'</h3>'+redo+
      '<div class="hs-tray">'+options+'</div><button type="button" class="hs-pocket" data-move="pin" data-value="" '+(s.candidate==null?'disabled':'')+'><strong>'+esc(verb)+'</strong></button></section>';
    return prop(board,evidence+controls+draft);
  }
  return {...original,act,view,
    nextFocus:s=>s.step===directStep?'button[data-move="place-slip"]':s.candidate!=null?'.hs-pocket':'[data-evidence-slip]',
  };
}
