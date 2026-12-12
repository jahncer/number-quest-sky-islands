import {load,progress,updateMission} from '../state.mjs?v=panel-1';
import {esc} from '../ui.mjs';
import {cue} from '../../harbor/cue.mjs';
import {garden} from './garden.mjs';
import {trail} from './trail.mjs';

export function mountWorkshop(main,who,game,id,practice,announce,subject){
  const mode=id==='garden'?garden:trail;
  const events=new AbortController(), options={signal:events.signal};
  const stored=()=>progress(load(who),id).adventure;
  const fresh=(seed=Math.trunc(Math.random()*120))=>({seed,index:0,records:[],...mode.open(0,seed)});
  let last=JSON.stringify(stored()),s=stored()?.version===3?stored():fresh();
  let history=[], locked=false,drag,token=0,returnState;
  const home='./expeditions.html?subject='+subject;
  const reduce=()=>document.body.classList.contains('quiet')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const finished=()=>s.index===mode.names.length-1&&s.done;
  function save(){
    if(returnState)return;
    s.version=3;
    if(last!==JSON.stringify(stored())){refresh();return}
    updateMission(who,id,r=>{
      r.adventure=s;
      r.workshopStopCount=mode.names.length;
      r.workshopStopTitle=mode.names[s.index];
      if(finished())r.finished=true;
    },!!s.done);
    last=JSON.stringify(s)
  }
  function refresh(){
    main.className='quest-host';
    if(last!==JSON.stringify(stored())){
      last=JSON.stringify(stored());s=stored()?.version===3?stored():fresh();
      history=[];returnState=null;token++;locked=false;draw()
    }
  }
  const btn=(a,label,cls='',other='')=>'<button type="button" class="'+cls+'" data-do="'+a+'" '+other+'>'+label+'</button>';
  function draw(again=false){
    const v=mode.view(s,btn), end=finished(), motion=s.done?'success':s.miss?'retry':'idle';
    const footer=btn('back','← Back','link',!history.length?'disabled':'')+
      (returnState?btn('return','Return to my turn','gold'):s.index&&!s.done?btn('show','Kiwi’s example','link'):'')+
      (!returnState?btn('reset','Start over','link'):'');
    const primary=returnState&&mode===garden&&s.index===4&&s.frame===1?btn('return','Return to my turn →','gold'):s.done?(returnState?btn('return','Return to my turn →','gold'):end?
      btn('encore',mode.encore,'gold')+'<a class="qt-exit" href="'+home+'">Finish →</a>':
      btn('next',mode.next[s.index]+' →','gold')):v.action;
    main.className='quest-host';
    main.innerHTML='<div id="quest" class="'+id+(s.done?' happy':'')+(reduce()?' still':'')+'" data-stage="'+s.index+'">'+
      '<div class="qt-top"><a href="'+home+'">← Map</a><div><small>'+mode.world+'</small><h1>'+mode.title+'</h1></div><div class="progress" aria-label="Stage '+(s.index+1)+' of '+mode.names.length+'">'+mode.names.map((name,i)=>'<i class="'+(i<s.index||i===s.index&&s.done?'got':i===s.index?'now':'')+'"></i>').join('')+'</div></div>'+
      '<div class="cab"><div class="world" data-motion="'+motion+'"><div class="phase">'+(returnState?'Replay · ':s.done?'✓ ':s.miss?'Retry · ':'')+esc(mode.names[s.index])+'</div>'+
      '<div class="team" aria-hidden="true" '+(v.canDrag?'data-grab="team"':'')+'><span class="actor kiwi-actor"></span><span class="actor viky-actor"></span></div>'+
      v.art+(s.done?'<div class="sparkles" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="left:'+((i*37)%100)+'%;--wait:'+((i*17)%11)/12+'s">✦</i>').join('')+'</div>':'')+'</div>'+
      '<div class="console"><div class="brief"><h2 tabindex="-1">'+esc(v.heading)+'</h2><p>'+v.copy+'</p></div><div class="actions">'+(primary||'')+'</div></div></div>'+
      '<div class="qt-foot">'+footer+'</div></div>';
    announce(v.heading+' '+main.querySelector('.brief p').textContent);
    if(again){
      const selector=mode.focus(s)||'.actions button';
      const focus=main.querySelector(selector)||main.querySelector('.actions button')||main.querySelector('h2');
      focus.focus({preventScroll:true});
      const box=focus.getBoundingClientRect();
      if(box.bottom>innerHeight||box.top<0)focus.scrollIntoView({block:'nearest',behavior:'instant'})
    }
  }
  function open(index,seed=s.seed){
    return {seed,index,records:s.records,...mode.open(index,seed)}
  }
  function next(){
    const end=finished();
    s=open(end?mode.replay:s.index+1,end?(s.seed+(mode===trail?2:1))%120:s.seed);
    if(end)s.records=[];
    history=[];
  }
  function record(){
    s.records[s.index]={first:s.first,attempts:s.attempts||1,replayedExample:!!s.assisted,
      outcome:s.index<2?'practice':s.assisted||s.revised?'completed with support':'first plan worked',choices:mode.record(s)};
  }
  function reset(){
    const dialog=document.createElement('dialog');
    dialog.className='qt-reset';
    dialog.innerHTML='<form method="dialog"><h2>Start this game over?</h2><p>Go back to Kiwi’s first example. Stars you’ve earned stay on the map.</p><button value="cancel">Keep playing</button> <button value="yes">Start over</button></form>';
    main.append(dialog);dialog.showModal();
    dialog.onsubmit=e=>{e.preventDefault();dialog.close(e.submitter.value);if(e.submitter.value==="yes"){history=[];s=fresh();save();draw(true)}};
    dialog.onclose=()=>dialog.remove()
  }
  async function act(a){
    if(locked||!a)return;
    if(a==='reset')return reset();
    if(a==='back'){
      if(!history.length)return;
      const {first,assisted,revised,attempts}=s;
      s={...history.pop(),first,assisted,revised,attempts}
    }else if(a==='show'){
      s.assisted=true;save();returnState={s,history};history=[];s=open(mode===garden&&s.index===4?4:0);s.records=[]
    }else if(a==='return'){
      ({s,history}=returnState);returnState=null
    }else if(a==='next'||a==='encore')next();
    else {
      const prior=structuredClone(s);
      const step=mode.act(s,a);
      if(!step)return;
      if(s.attempts>prior.attempts&&!s.first)s.first=mode.record(s);
      if(s.miss&&s.attempts>prior.attempts)s.revised=true;
      if(step.animate&&!reduce()){
        const t=++token;
        locked=true;
        const root=main.querySelector('#quest');
        root.classList.add('busy');
        cue('move');announce(step.label);
        await step.animate(root);
        if(t!==token)return;
        locked=false
      }
      if(!s.done){
        if(step.checkpoint)history=[];
        else history.push(prior);
        if(history.length>20)history.shift()
      }else{history=[];record()}
    }
    save();draw(true);
    cue(s.done?'win':s.miss?'retry':'select')
  }
  // Drag and single-tap paths call the same action. No state changes on a cancelled drag.
  let suppress;
  const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');
  main.addEventListener('pointerdown',e=>{
    suppress=null;
    const el=e.target.closest('[data-grab]');
    if(locked||!el||!e.isPrimary||e.button!==0)return;
    el.setPointerCapture(e.pointerId);drag={el,id:e.pointerId,x:e.clientX,y:e.clientY}
  },options);
  main.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
    if(!drag.ghost){
      const ghost=drag.el.cloneNode(true);ghost.classList.add('qt-ghost');ghost.removeAttribute('data-do');ghost.inert=true;
      main.querySelector('#quest').append(ghost);drag.ghost=ghost
    }
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    main.querySelector('.over')?.classList.remove('over');target(e)?.classList.add('over')
  },options);
  function finishDrag(e){
    if(drag?.id!==e.pointerId)return;
    const d=drag;drag=null;
    if(!d.ghost)return;
    d.ghost.remove();main.querySelector('.over')?.classList.remove('over');
    suppress=d.el;
    if(e.type==='pointerup'){
      const to=target(e)?.dataset.drop;
      if(to)act('give:'+d.el.dataset.grab+':'+to)
    }
  }
  main.addEventListener('pointerup',finishDrag,options);
  main.addEventListener('pointercancel',finishDrag,options);
  main.addEventListener('click',e=>{
    const a=e.target.closest('[data-do]')?.dataset.do;
    if(a&&(e.detail===0||!suppress?.contains(e.target)))act(a)
  },options);
  draw();
  return {who,refresh,destroy(){token++;events.abort()}}
}
