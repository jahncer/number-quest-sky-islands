(() => {
  "use strict";
  const routes = [
    {id:"four-four", a:4, b:4},
    {id:"four-six", a:4, b:6},
    {id:"six-four", a:6, b:4},
  ];
  function move(state, action, value) {
    if (action === "open" || action === "close") {state.open=action==="open"; return;}
    if (!state.open || state.won) return;
    if (state.prediction!==5) {
      if (action==="mark" && Number.isInteger(value) && value>=0 && value<=6) state.selected=value;
      if (action==="fly" && state.selected!==null) {
        state.prediction=state.selected;
        if(state.first===null) state.first=state.selected;
      }
    } else if (action==="route") {
      const route=routes.find(r=>r.id===value);
      if(!route)return;
      state.choice=route.id;
      if(state.firstRoute===null)state.firstRoute=route.id;
      state.won=route.a+route.b===10;
    }
  }
  const label=n=>n===0?"0":n===6?"1 whole":n+"/6";
  function strip(parts,a,b) {
    return '<span aria-hidden="true" class="wd-strip" style="--parts:'+parts+'">'+
      Array.from({length:parts},(_,i)=>'<i class="'+(i<a?'first':i<a+b?'second':'')+'"></i>').join("")+'</span>';
  }
  function flightScene(flew, beacon) {
    return '<div class="wd-sky'+(flew?' wd-flown':'')+'" aria-hidden="true"><div class="wd-runway"><span class="wd-crew" data-motion="idle"><i class="actor kiwi-actor"></i><i class="actor viky-actor"></i></span>'+
      (beacon===null?'':'<i class="wd-beacon" style="left:'+beacon/6*100+'%">⚑</i>')+'<b class="wd-parcel">✉</b></div></div>';
  }
  function create(mount, onMove) {
    let last="";
    mount.addEventListener("click",e=>{
      const target=e.target.closest("[data-dispatch]");
      if(!target)return;
      onMove(target.dataset.dispatch,target.dataset.dispatch==="mark"?Number(target.dataset.value):target.dataset.value);
      const focus=target.dataset.dispatch==="close"?mount.querySelector('[data-dispatch="open"]'):
        target.dataset.dispatch==="mark"?mount.querySelector('[data-dispatch="mark"][data-value="'+target.dataset.value+'"]'):
        mount.querySelector('[data-dispatch="route"][data-value="'+target.dataset.value+'"]') || mount.querySelector("h3");
      if(focus)focus.focus({preventScroll:true});
    });
    function render(available,s) {
      mount.hidden=!available;
      if(!available)return;
      const key=JSON.stringify(s);
      if(last===key)return;
      last=key;
      if(!s.open) {
        mount.innerHTML='<button type="button" data-dispatch="open">'+(s.won?"View parcel delivery":"Optional flight · Deliver a sky parcel")+'</button>';
        return;
      }
      const begin='<div class="wd-log"><p class="wd-kicker">Viky’s sky post · optional flight</p><h3 tabindex="-1">';
      const back='<button class="wd-back" data-dispatch="close">Back to the flock</button></div>';
      if(s.won) {
        const r=routes.find(r=>r.id===s.choice);
        mount.innerHTML=begin+'Parcel delivered!</h3><p>Viky lands the parcel at the beacon. Kiwi stamps your route card.</p>'+flightScene(true,5)+strip(12,r.a,r.b)+'<p><strong>'+r.a+'/12 + '+r.b+'/12 = 10/12.</strong> Two twelfths cover each sixth, so this is the same landing as 5/6.</p>'+back;
      } else if(s.prediction===5) {
        mount.innerHTML=begin+'Find a second route to the beacon</h3><p>The parcel reached 5/6. The return chart splits the same path into twelve spaces. Choose a flight that ends at the same spot.</p>'+flightScene(true,5)+
          '<div class="wd-routes">'+routes.map(r=>'<button data-dispatch="route" data-value="'+r.id+'">'+strip(12,r.a,r.b)+'<span>'+r.a+'/12 + '+r.b+'/12</span></button>').join("")+'</div>'+
          (s.choice?'<p role="status">These gusts cover 8/12. Pair the twelfths into sixths. Where would your parcel stop?</p>':'')+back;
      } else {
        const marks=Array.from({length:7},(_,i)=>'<button type="button" aria-label="Set beacon at '+label(i)+'" aria-pressed="'+(s.selected===i)+'" data-dispatch="mark" data-value="'+i+'">'+label(i)+'</button>').join("");
        const trial=s.prediction!==null;
        mount.innerHTML=begin+'Where will the parcel land?</h3><p>Viky flies <strong>⅓ of the path, then ½ of the same path</strong>. Set the beacon at the landing spot. Then send the parcel.</p>'+flightScene(trial,s.selected)+
          '<div class="wd-line">'+strip(6,trial?2:0,trial?3:0)+'<div class="wd-marks">'+marks+'</div></div>'+
          (trial?'<p role="status">Your flight ended at 5/6. The first gust filled 2 spaces. Starting there, the second filled 3 more. Your last beacon was at '+label(s.prediction)+'. Move it to catch the parcel.</p>':'')+
          '<button class="wd-send" data-dispatch="fly" '+(s.selected===null?'disabled':'')+'>Send the parcel</button>'+back;
      }
    }
    return {render};
  }
  window.CloudwingDispatch={move,create};
})();
