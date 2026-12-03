// Common pins, movable evidence slips and model frames for the three field studios.
export const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const btn=(move,value,label,attrs='')=>'<button type="button" class="fs-control" data-move="'+esc(move)+'" data-value="'+esc(value)+'" '+attrs+'>'+esc(label)+'</button>';
export const win=()=>({won:true}), miss=message=>({wrong:true,message}), say=message=>({message});
export const prop=(name,inner,style='')=>'<section class="fs-prop '+style+'" aria-label="'+esc(name)+'"><b class="fs-caption">'+esc(name)+'</b>'+inner+'</section>';
export function source(name,body,url) {return '<article class="fs-source"><b>'+esc(name)+'</b><p>'+esc(body)+'</p>'+(url?'<details><summary>Source</summary><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a></details>':'')+'</article>';}
export const art=(file)=>'<img class="fs-art" src="./field-guide/'+esc(file)+'" alt="">';
export const choices=(name,options,selected)=>'<div class="fs-tray">'+options.map(([key,label])=>btn(name,key,label,'aria-pressed="'+(selected!=null&&String(selected)===String(key))+'"')).join('')+'</div>';
export function stage(kind,title,instruction,initial,view,controls,act,reward){return {kind,title,instruction,initial,view,controls,act,reward};}
export function model(title,instruction,visual,frames,reward){
 return stage('model',title,instruction,()=>({frame:0}),s=>prop(title,visual(s.frame)+'<p class="fs-callout">'+esc(frames[Math.min(s.frame,frames.length-1)][1])+'</p>'),
  s=>btn('show',s.frame,frames[Math.min(s.frame,frames.length-1)][0]),(s,a,v)=>{
   if(a!=='show'||Number(v)!==s.frame)return {};s.frame++;return s.frame>=frames.length?win():say(frames[s.frame][1]);
  },reward);
}
// The actual slip/scene moves into a persistent destination. A failed submission leaves all prior pins in place.
export function assembly({kind,title,instruction,board,visual=()=>'',steps,submit='Deliver',reward,finish}){
 const valid=(step,i)=>step.valid.includes(i);
 return stage(kind,title,instruction,()=>({step:0,pins:[],candidate:null,delivered:false}),
  s=>{const index=Math.min(s.step,steps.length-1),current=steps[index];
   return prop(board,visual(s)+
     '<ol class="fs-slots">'+steps.map((r,j)=>'<li data-filled="'+(s.pins[j]!=null)+'" '+(j===index&&!s.delivered?'aria-current="step"':'')+'><small>'+esc(r.slot)+'</small><strong>'+
      esc(r.options[s.pins[j]??(j===index?s.candidate:null)]??'—')+'</strong></li>').join('')+'</ol>'+
     (s.delivered&&finish?'<p class="fs-callout">'+esc(finish(s))+'</p>':''));
  },s=>{
   const step=steps[Math.min(s.step,steps.length-1)];
   return '<p class="fs-prompt">'+esc(step.ask)+'</p>'+choices('pick',step.options.map((o,i)=>[String(i),o]),s.candidate==null?'':String(s.candidate))+
    btn('pin','',step.verb||(s.step===steps.length-1?submit:'Pin this piece'),s.candidate==null?'disabled':'');
  },(s,a,v)=>{
   if(s.delivered)return {};const item=steps[s.step];
   if(a==='pick'&&item.options[Number(v)]!==undefined){s.candidate=Number(v);return {};}
   if(a!=='pin'||s.candidate==null)return {};
   if(!valid(item,s.candidate))return miss(item.why);
   s.pins.push(s.candidate);s.candidate=null;s.step++;
   if(s.step===steps.length){s.delivered=true;return win();}return say(steps[s.step].ask);
  },reward);
}
export const slot=(name,ask,options,valid,why,verb)=>({slot:name,ask,options,valid:Array.isArray(valid)?valid:[valid],why,verb});
export const tags=items=>'<div class="fs-tags">'+items.map(i=>'<span>'+esc(i)+'</span>').join('')+'</div>';

// A worked example operates the same instrument the child will use. Rebuild from
// a compact frame number so an example can be replayed without touching live work.
export function workedExample({title, purpose, instrument, steps, result, nextLabel}) {
  function preview(frame) {
    const board=instrument.initial();
    for(const step of steps.slice(0,frame)) {
      for(const [move,value=""] of step.moves)instrument.act(board,move,String(value));
    }
    return board;
  }
  return {
    kind:"model",label:"Watch Kiwi",title,instruction:purpose,nextLabel,frameCount:steps.length,inlineFeedback:true,
    initial:()=>({frame:0}),act(state,move,value){
      if(move!=="show" || +value!==state.frame || state.frame>=steps.length)return {};
      const beat=steps[state.frame++];
      return {won:state.frame===steps.length,message:beat.seen,motion:"walk"};
    },
    view(state, context){
      const frame=Math.min(state.frame,steps.length);
      if(!frame && context?.id){
        const asset=new URL("./cards/"+context.id+".webp",import.meta.url);
        return '<figure class="worked-opening"><img src="'+esc(asset.href)+'" alt="'+esc(context.title+' illustrated scene')+'"></figure>'+
          '<div class="worked-action" data-focus-group>'+btn("show","0",steps[0].button)+'</div>';
      }
      return '<section class="worked-tool"><div class="worked-preview" inert>'+instrument.view(preview(frame))+'</div>'+
        '<div class="worked-action" data-focus-group>'+(frame?'<p>'+esc(steps[frame-1].seen)+'</p>':'')+
        (frame<steps.length?btn("show",frame,steps[frame].button):'')+'</div></section>';
    },controls:()=>"",reward:result,nextFocus:()=>'[data-move="show"]:not([inert] *)'
  };
}
