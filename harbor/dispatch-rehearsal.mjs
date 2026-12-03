// The practice clue changes a marked surface or a flag. Neither scene reveals the real hiding place.
const samples={
  mailbag:{
    goal:'Where did the courier leave the mailbag?',purpose:'Viky needs the bag before the letter boat leaves. First, help Kiwi look for a change that matches a note.',
    note:'Muddy boots left tracks on my paper.',title:'Which paper did the boots cross?',items:['Paper with a straight ink line','Paper with a muddy print'],match:1,
    reason:'Muddy tracks appeared after the boots crossed the paper. An ink line was already on the other sheet.',wrong:'The straight line was on the paper before the boots passed. Look at what appeared afterward.'
  },
  map:{
    goal:'Which window holds the harbor map?',purpose:'The crew needs the map for its next voyage. Help Kiwi compare what happens in the middle of a signal.',
    note:'The flag dipped, then rose again.',title:'Which flag dipped in the middle?',items:['A flag that rose again','A flag that stayed high'],match:0,
    reason:'Both flags ended high. Only one was low in the middle.',wrong:'This flag stayed high at all three moments. The note describes a change in the middle.'
  }
};
export function restoreRehearsal(value,fallback='watch'){
  return ['watch','try','retry','matched','ready'].includes(value)?value:fallback;
}
export function rehearse(id,current,action,value){
  if(action==='school-open')return 'watch';
  if(action==='school-start')return 'ready';
  if(action==='school-show' && current==='watch')return 'try';
  if(action==='school-pick' && ['try','retry'].includes(current) && ['0','1'].includes(value))
    return Number(value)===samples[id].match?'matched':'retry';
  return current;
}
function strip(id,i,revealed,asset){
  if(id==='map'){
    const positions=revealed?(i===0?['high','low','high']:['high','high','high']):['high'];
    return '<span class="dp-school-strip">'+positions.map((position,j)=>'<span><i class="dp-school-flag '+position+'" aria-hidden="true">⚑</i><small>'+['Before','Middle','After'][j]+' · '+position+'</small></span>').join('')+'</span>';
  }
  return '<span class="dp-school-strip"><span><i class="dp-school-paper" aria-hidden="true">―</i><small>Before</small></span>'+
    (revealed?'<span><i class="dp-school-paper" aria-hidden="true">'+(i?'<img alt="" src="'+asset('prints.webp')+'">':'―')+'</i><small>After</small></span>':'')+'</span>';
}
export function rehearsalView(id,state,asset){
  const c=samples[id],watch=state==='watch',won=state==='matched';
  const pieces=c.items.map((label,i)=>{
    const selected=won&&i===c.match;
    const inside=strip(id,i,!watch,asset)+'<span>'+(watch?(id==='map'?'Flag ':'Paper ')+(i+1):label)+'</span>'+(selected?'<strong>✓ Kiwi’s clue</strong>':'');
    return watch||won?'<div class="dp-demo-piece" data-matched="'+selected+'">'+inside+'</div>':'<button type="button" class="dp-demo-piece" data-d-action="school-pick" data-site="'+i+'">'+inside+'</button>';
  }).join('');
  const intro='<header class="dp-brief"><small>'+ (watch?'Look with Kiwi':'Kiwi’s practice case')+'</small><h2 class="dp-goal" tabindex="-1">'+(watch?c.goal:c.title)+'</h2><p>'+(watch?c.purpose:won?c.reason:'Compare the pictures. Choose the one that fits Kiwi’s note.')+'</p></header>';
  const contents='<div class="dp-demo"><blockquote>“'+c.note+'”</blockquote><div class="dp-demo-pair">'+pieces+'</div>'+(state==='retry'?'<p role="status">'+c.wrong+'</p>':'')+'</div>';
  const next='<div class="dp-demo-actions">'+(watch?'<button class="primary" data-d-action="school-show">'+(id==='map'?'Watch the flags with Kiwi':'Look through Kiwi’s spyglass')+'</button>':won?'<button class="primary" data-d-action="school-start">Start the real case</button>':'<button class="quiet-link" data-d-action="school-start">Skip to the real case</button>')+'</div>';
  return intro+contents+next;
}
