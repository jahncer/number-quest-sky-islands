// Each drop activates the same operations as tapping a slot and a block.
// A normal tap and keyboard Enter remain available on both surfaces.
export function bindCommandTray(main,_board,move) {
  const cabinet=main.querySelector('.ws-cabinet');
  if(!cabinet)return;
  const palette='button[data-move="put"]';
  const slot='[data-program-slot]';
  let drag;
  const clear=()=>{
    if(!drag)return;
    cabinet.querySelector('[data-over]')?.removeAttribute('data-over');
    drag.source.classList.remove('cg-lifted');
    drag=null;
  };
  cabinet.addEventListener('pointerdown',event=>{
    const source=event.target.closest(palette+',button[data-move="slot"]');
    if(!source||event.button!==0)return;
    drag={source,x:event.clientX,y:event.clientY,active:false,id:event.pointerId};
  });
  cabinet.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    if(!drag.active&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8)return;
    drag.active=true;
    drag.source.setPointerCapture(event.pointerId);
    drag.source.classList.add('cg-lifted');
    const target=document.elementFromPoint(event.clientX,event.clientY)?.closest(slot);
    cabinet.querySelector('[data-over]')?.removeAttribute('data-over');
    if(target&&cabinet.contains(target))target.dataset.over='true';
  });
  cabinet.addEventListener('pointercancel',clear);
  cabinet.addEventListener('pointerup',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const {active,source}=drag;
    const target=document.elementFromPoint(event.clientX,event.clientY)?.closest(slot);
    clear();
    if(!active)return;
    event.preventDefault();
    // The synthesized click after dragging would otherwise append the block twice.
    const swallow=e=>{if(e.detail && e.target.closest('button')===source){e.preventDefault();e.stopPropagation();}};
    cabinet.addEventListener('click',swallow,true);
    setTimeout(()=>cabinet.removeEventListener('click',swallow,true),0);
    if(!target||!cabinet.contains(target))return;
    const to=Number(target.dataset.programSlot);
    const entry=source.dataset.move==='put'?'put':'swap';
    const command=source.dataset.value;
    move("drop",JSON.stringify([entry,command,to]));
  });
}
