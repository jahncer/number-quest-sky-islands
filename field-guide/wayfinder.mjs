// Point to the next kind of action. All candidates for the same decision get the same cue.
export function markMoves(root,names,attr='move'){
 const buttons=[...root.querySelectorAll('button[data-'+attr+']:not(:disabled)')].filter(b=>!b.closest('[inert]')&&b.getClientRects().length);
 const active=buttons.filter(b=>names.includes(b.dataset[attr]));
 if(active.length>6&&active.every(b=>b.parentNode===active[0].parentNode))active[0].parentNode.classList.add('wf-group');
 else if(active.length<=6)for(const b of active)b.classList.add('wf-turn');
 return active[0];
}
export function restart(main,title,apply){
 const dialog=document.createElement('dialog');
 dialog.className='play-restart';
 dialog.innerHTML='<form method="dialog"><h2></h2><p>Go back to Kiwi’s first example. Your earned stars stay on the map.</p><button value="cancel">Keep playing</button> <button value="reset">Start over</button></form>';
 dialog.querySelector('h2').textContent='Start '+title+' over?';
 main.append(dialog);
 dialog.addEventListener('close',()=>{dialog.remove();if(dialog.returnValue==='reset')apply()},{once:true});
 dialog.showModal();
}
export function celebrate(root){
 const trail=document.createElement('span');
 trail.className='play-stars';trail.setAttribute('aria-hidden','true');
 for(let i=0;i<15;i++){
   const star=document.createElement('i');star.textContent='✦';
   star.style.cssText='left:'+(4+i*23%93)+'%;animation-delay:'+(i*37%11)*48+'ms';
   trail.append(star);
 }
 root.append(trail);setTimeout(()=>trail.remove(),2000)
}
export function reveal(el,focus=true){
 if(!el||!el.isConnected)return;
 if(focus)el.focus({preventScroll:true});
 const r=el.getBoundingClientRect();
 if(r.bottom>innerHeight-8||r.top<6)el.scrollIntoView({block:'nearest',behavior:'instant'});
}
function jobs(id,s){
 switch(id){
 case 'measure':return s.lengths?s.aligned?['pin','hang']:['align']:s.clips?s.clips.length<2?['clip']:['span']:s.removed==null?['unroll']:!s.removed?['return']:s.cm?[]:['more'];
 case 'chart':return s.buoys?s.marker&&!s.flown?['launch']:['point']:s.selected&&!s.selected.length?['shape']:[];
 case 'rules':return s.bell===0&&!s.east&&!s.west?['east','west']:[];
 case 'orders':return s.plan===null?['plan']:s.stamp===null?['stamp']:[];
 case 'decimal':return s.estimate===null?['estimate']:s.prediction===null?['reserve']:s.prediction!=null&&!s.tested?['weigh']:[];
 case 'fraction':return s.scale===0?['gauge']:s.scale&&(!s.tested&&s.mark!=null)?['test']:['mark'];
 case 'shares':return s.plated?['label']:s.cut&&s.mats?s.mats[0]+s.mats[1]<2?['serve']:s.mats[0]===s.mats[1]?['weigh']:['back']:s.order===null?['order']:[];
 case 'copperwing':return s.sealed?['label']:s.cargo&&!s.cargo.length?['cell']:[];
 default:return [];
 }
}
export function guideBoard(main,stop,id,v,island){
 const card=main.querySelector('.ws-cabinet');
 const moves=[...card.querySelectorAll('button[data-move]:not(:disabled)')].filter(b=>b.getClientRects().length&&!b.closest('[inert]'));
 const kinds=[...new Set(moves.map(b=>b.dataset.move))];
 if(v.won){
   const next=card.querySelector('[data-nav="next"],[data-nav="return"],a.ws-primary');
   next?.classList.add('wf-turn');
   return next
 }
 if(v.feedback==='retry'&&card.querySelector('.hs-bench button[data-evidence-slip]'))return markMoves(card,['pick']);
 if(stop.nextFocus?.(v.board)){
   const target=card.querySelector(stop.nextFocus(v.board));
   if(target?.dataset.move)return markMoves(card,[target.dataset.move]);
   if(target)return target
 }
 if(moves.length===1||kinds.length===1)return markMoves(card,kinds);
 if(island){
   const pick=jobs(id,v.board);
   if(pick.length&&v.feedback!=='retry')return markMoves(card,pick);
 }
 const primary=moves.filter(b=>b.matches('.ws-primary,.hs-main,.cg-primary,[data-tool=handle]'));
 if(primary.length===1&&v.feedback!=='retry'&&stop.kind==='model')return markMoves(card,[primary[0].dataset.move]);
}
