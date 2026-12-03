// Short practice traces use different objects and locations from either mystery.
const samples={
  mailbag:{title:"What did Kiwi find on the pier?",note:"I found a muddy paw print on the pier.",items:["A rolled chart","A paw print"],image:["map-roll.webp","prints.webp"],match:1,
    reason:"The word “print” matches the shape left by a paw. The rolled chart cannot explain the mark.",wrong:"The roll holds a map. Look for the mark a paw could leave."},
  map:{title:"Which signal did Kiwi see?",note:"A flag went up, down, then up again.",items:["A flag that rose twice","A flag that stayed high"],image:["↑ ↓ ↑","↑ ↑ ↑"],match:0,
    reason:"The first flag changed position the way the note describes. Both flags end up high.",wrong:"This flag stayed high. Which little sequence dips down in the middle?"}
};
export function restoreRehearsal(value,fallback="watch"){
  return ["watch","try","retry","matched","ready"].includes(value)?value:fallback;
}
export function rehearse(id,current,action,value){
  if(action==="school-open")return "watch";
  if(action==="school-start")return "ready";
  if(action==="school-show" && current==="watch")return "try";
  if(action==="school-pick" && ["try","retry"].includes(current) && ["0","1"].includes(value))
    return Number(value)===samples[id].match?"matched":"retry";
  return current;
}
export function rehearsalView(id,state,asset){
  const c=samples[id],model=state==="watch",won=state==="matched";
  if(model){
    const bag=id==="mailbag";
    return '<header class="dp-brief"><small>Kiwi’s example</small><h2 class="dp-goal" tabindex="-1">Match a note to something you can see</h2></header><div class="dp-demo"><blockquote>“'+(bag?'I saw a letter inside an envelope.':'The flag went down and stayed down.')+'”</blockquote><div class="dp-demo-pair"><div class="dp-demo-piece">'+
      (bag?'<img alt="" src="'+asset("envelope.webp")+'"><span>Kiwi picks the envelope. It could hold the letter.</span>':'<b aria-hidden="true">↑ ↓ ↓</b><span>Kiwi follows the middle and last positions. Both point down.</span>')+
      '</div></div></div><div class="dp-demo-actions"><button class="primary" data-d-action="school-show">Try a different clue</button><button class="quiet-link" data-d-action="school-start">Skip to the real case</button></div>';
  }
  function piece(text,i){
    const art=id==="map"?'<b aria-hidden="true">'+c.image[i]+'</b>':'<img alt="" src="'+asset(c.image[i])+'">';
    return won?'<div class="dp-demo-piece">'+art+'<span>'+text+'</span></div>':
    '<button type="button" class="dp-demo-piece" data-d-action="school-pick" data-site="'+i+'">'+art+'<span>'+text+'</span></button>';
  }
  return '<header class="dp-brief"><small>Kiwi’s practice case</small><h2 class="dp-goal" tabindex="-1">'+c.title+'</h2>'+
    '<p>'+(won?c.reason:'Tap the picture that matches Kiwi’s note.')+'</p></header>'+
    '<div class="dp-demo"><blockquote>“'+c.note+'”</blockquote><div class="dp-demo-pair">'+c.items.map(piece).join('')+'</div>'+
    (state==="retry"?'<p role="status">'+c.wrong+'</p>':'')+'</div>'+
    '<div class="dp-demo-actions">'+
    '<button class="'+(won?'primary':'quiet-link')+'" data-d-action="school-start">'+(won?'Start the real case':'Skip to the real case')+'</button></div>';
}
