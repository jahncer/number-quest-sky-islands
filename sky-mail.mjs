import {orders,orderFor,extraBrief,extraWin} from './mail-orders.mjs';
import {getCrossing,createCrossingState,moveCrossing} from './crossings.mjs?v=plank-count-1';
import {getCargo,createCargoState,moveCargo} from './cargo.mjs?v=math-guide-1';
import {mailStage,mailButton} from './mail-instruments.mjs';
// The original mail jobs teach their tools. A new dispatch tests each tool
// against changed quantities before marking that stop complete.
const examples=[
 ['Bridge planks','Help the mail cart cross. The training bridge has two equal spaces and one plank in place.','The second half covers the gap. Two halves make one crossing.'],
 ['Fuel marks','Viky needs a quarter-tank measure for the ferry. Watch Kiwi mark the same half tank in quarters.','Change the marks without moving fuel. Two of four marks still mean one half.'],
 ['Landing line','Catch the glider by adding its wind to its starting point. Start at 1/8 and watch it fly another 2/8.','One eighth plus two eighths lands on three eighths.'],
 ['Two fuel pumps','Refuel the mail boat with two pump sizes. The dock has 0.50 L. Move one tenth, then five hundredths.','0.10 + 0.05 = 0.15 L moved. The dock still has 0.35 L.'],
 ['Stamp pouches','Help Viky count her pouch. She keeps two strips of three stamps and splits four loose stamps evenly with one other courier.','The strips hold six stamps. Viky gets two loose stamps, so her pouch carries eight.'],
 ['Mail depots','Give every bin an equal load. Share 12 bundles between two depots, then split one depot’s share among three bins.','Six bundles go to each depot. Two bundles go into each of its three bins.'],
 ['Nearest tower','A lost pilot needs the closest tower. Watch which tower is nearer to a flare at 2.7.','It is 0.3 from tower 3 and 0.7 from tower 2. Tower 3 is closer.'],
 ['Wind lanes','Help the glider catch the wind that carries it farther. Compare a half and a quarter of the same route.','Two fourths reaches farther than one fourth. The half-length wind wins.']
];
const box=(items)=>'<div class="sm-tools">'+items.join('')+'</div>';
const button=(move,value,label,pressed=false,disabled=false)=>`<button type="button" data-action="mail" data-move="${move}" data-value="${value}"${pressed?' aria-pressed="true"':''}${disabled?' disabled':''}>${label}</button>`;
const nums=(move,values,format=n=>String(n),selected)=>box(values.map(n=>button(move,n,format(n),n===selected)));
const liters=n=>(n/100).toFixed(2)+' L';
const arrivalNames=['Both bridges are open','Fuel aboard','The sky mail is safe','The return boat is off','The couriers have their pouches','The mail train is off','Beacon 4 is lit','The return flight is home'];
const dispatchOrders=[
 'The mail cart crossed its first bridge. At the next dock there are two gaps, and they have different widths.',
 'The first ferry is fueled. The next starts two thirds full and needs another sixth. Which gauge can show both?',
 'Your practice flight landed. The mail glider starts a quarter of the way across. A new gust will carry it four eighths farther.',
 'The first boat has its fuel. At the return dock you must leave a label showing how much fuel stays behind.',
 'Your first pouch is packed. The next order has new strips and loose stamps to share between three couriers.',
 'The first letters are sorted. This time the depots send their shares on to three crates each.',
 'Your practice flare reached its tower. The new pilot is between towers 4 and 5. Which is closer?',
 'The first glider reached the dock. On the return flight the two winds are measured in different-size parts.'
];
const originalNames=['Mend the first crossing','Fuel the practice glider','Land on the marked dock','Fill the mail boat','Pack the first stamp pouch','Load the mail depots','Call the hilltop tower','Pilot the first tailwind'];
const originalIntro=['There is one gap in a bridge with four equal spaces. Tap the gap to fit the last quarter plank.',
 'The tank is half full. Viky needs one more quarter. Turn the gauge, then pick the right fuel cell.',
 'Launch from halfway. Travel one eighth to the right. Tap the pad where your flight should end.',
 'Your dock has 1.25 L. Use the pumps to send 0.30 L into the boat. Then seal its tank.',
 'Viky keeps six packs with four stamps each. Share 12 loose stamps equally among three couriers. Build the order one step at a time.',
 'Share 5,000 letters among 10 depots. Each depot has 10 crates. Set both loads.',
 'The flare is at 4.67. Tap the tower closest to it.',
 'Ride the farther-reaching wind. Both wind lanes have the same whole length. Tap a lane.'];
const names=['Repair the split docks','Change the tank gauge','Catch the mail glider','Fuel the return boat','Pack the new stamp order','Split the island mail','Find the nearest tower','Read the return wind'];
const goals=[
 'Both bridges have four equal spaces. Select a bridge, then fit planks to its empty spaces.',
 'Start with 2/3 tank. Another 1/6 is coming. Fit a gauge, mark the ending level, then pour.',
 'The glider starts at 1/4. A wind pushes it forward by 4/8 of the whole route. Set the net before it flies.',
 'Pump 0.30 L out of a 1.40 L dock tank. Predict what stays in the dock. Then check your prediction by pumping.',
 'Viky keeps four strips of five stamps. She also gets an equal share of nine loose stamps among three couriers. Predict her total, then pack the pouches.',
 '4,800 letters must go equally to four depots. Split one depot’s share among three crates. Predict one crate’s load.',
 'A flare appears at 4.48. Call the nearest whole-number tower, then check its range.',
 'Both wind lanes have the same full length. North reaches 3/5. South reaches 2/3. Pick the stronger wind and fly.'
];
export function newMail(index,{standalone=false}={}) {
 const boards=[
  {pieces:[3,2],bridge:0},{gauge:0,mark:null,poured:false},{mark:null},
  {order:null,pumps:[]},{strips:0,pouches:[0,0,0],history:[],order:null},
  {order:null,stage:0,loads:[0,0,0,0],bins:[0,0,0],history:[]},
  {tower:null},{lane:null,guide:false}
 ];
 const crossing=getCrossing('clues',index),cargo=getCargo('clues',index);
 return {phase:'model',standalone,shown:false,message:'',board:boards[index],tried:false,misses:0,
    rehearsal:crossing?createCrossingState(crossing):createCargoState(cargo)};

}
const amounts={
 4:[[[10,24,6],'How many stamps are in the six packs?'],[[9,36,4],'How many loose stamps go to each courier?'],[[28,20,96],'Which label belongs on Viky’s pouch?']],
 5:[[[50,500,4990],'How many letters belong in each depot?'],[[5,500,50],'How many letters go in each crate?']]
};
function originalControls(i,orig,action){
 if(i===3)return box([mailButton('undo','','Undo pump',{action,disabled:!orig?.pumps?.length}),mailButton('seal','','Seal the tank',{action,cls:'im-primary'})]);
 if(amounts[i]){
   const [values,prompt]=amounts[i][Math.min(orig?.stage||0,amounts[i].length-1)];
   return '<p>'+prompt+'</p>'+box(values.map(n=>mailButton('load-'+n,'',String(n),{action})));
 }
 return '';
}
function shell(i,s,k,head,goal,stage,tools,feedback=''){
 const isModel=k==='model', complete=k==='done'||k==='received';
 const chapter=isModel?'Watch Kiwi':k==='original'?'Your practice delivery':k==='received'?'Practice delivery complete':complete?'Delivery complete':s.board.variant?'Bonus delivery':'Your delivery';
 return `<section class="sk-game sm-job island-mail im-shell-${i}" data-stop="${i}" data-mail-phase="${k}"><header class="im-brief"><small>${chapter}</small><h2 id="puzzle-title" tabindex="-1">${head}</h2>${goal?'<p>'+goal+'</p>':''}</header>${stage}<div class="im-desk">${feedback?'<p class="sk-message im-feedback" role="status">'+feedback+'</p>':''}${tools}</div></section>`;
}
export function renderMailOriginal(i,s,orig=s.rehearsal){
 const action=s.standalone?'mail':i<3?'crossing':'cargo';
 return shell(i,s,'original',originalNames[i],originalIntro[i],mailStage(i,s,'original',action,orig),originalControls(i,orig,action)+(s.standalone?button('help','','Watch Kiwi’s example'):''),orig?.message);
}
function labels(i,b){
 return (b.variant?[[117,123,140],[15,24,18],[600,200,800]]:[[110,137,170],[14,23,29],[50,400,1200]])[i-3]
}
function fieldTools(i,b){
 const pack=orderFor(b);

 const check=['Cross both bridges','Pour and check','Fly to my net','Seal the return boat','Send the pouches','Open one depot','Send the flare','Fly the route'];
 if([3,4,5].includes(i)&&b.order===null){
   return '<p class="im-order-prompt">'+['Predict the amount left in the dock.','Predict the total stamps in Viky’s pouch.','Predict the number of letters in one crate.'][i-3]+'</p>'+
     nums('order',labels(i,b),v=>i===3?liters(v):v+(i===4?' stamps':' letters'));
 }
 let extra='';
 if(i===0)extra=box([mailButton('plank',1,'<i class="im-spare"></i>Fit ¼ plank',{name:'Fit quarter plank',attr:'data-mail-drag="plank"'}),mailButton('plank',2,'<i class="im-spare double"></i>Fit ½ plank',{name:'Fit half plank',attr:'data-mail-drag="plank"'})]);
 if(i===0&&b.variant){
    const left=n=>(n===1?1:2)-(b.stack||[]).filter(x=>x[1]===n).length;
    extra=box([1,2].map(n=>mailButton('plank',n,'Fit '+(n===1?'¼':'½')+' · '+left(n)+' left',{disabled:!left(n),attr:'data-mail-drag="plank"'})));
 }
 if(i===0&&b.stack?.length)extra+=button('undo','','Take back last plank');
 if(i===1&&b.gauge)extra=button('regauge','','Change gauge');
 if(i===2)extra='<span class="im-net-source" tabindex="-1" data-mail-drag="net" aria-hidden="true"><i class="im-net"></i>Drag net</span>';
 if(i===4&&b.history.length<9)extra='<span class="im-loose-source" data-mail-drag="loose" aria-hidden="true">✦ Drag a loose stamp</span>';
 if(i===5&&b.history.length<(b.stage?pack.bundles/4:pack.bundles))extra='<span class="im-loose-source" data-mail-drag="bundle" aria-hidden="true">▦ Drag one bundle</span>';
 if([3,4,5].includes(i))extra+=box([b.pumps?.length||b.history?.length||b.strips?button('undo','',i===3?'Pump last amount back':'Undo last move'):'',button('relabel','','Change prediction')]);
 if(i===7&&!b.guide)extra=button('guide','','Compare in fifteenths');
 return extra+mailButton('check','',i===5&&b.stage?'Send the crates':check[i],{cls:'im-primary',disabled:i===1&&(!b.gauge||b.mark==null)||i===2&&b.mark==null||i===6&&b.tower==null||i===7&&!b.lane});
}
function dispatchGoal(i,b){
 const pack=orderFor(b);
 if(i===6&&b.variant===2)return 'A flare is exactly at 4.50. If both towers are just as close, signal both. Then send your flare.';
 if(b.variant&&(![0,1,3,4,5].includes(i)||b.order===null||i===1&&!b.gauge))return extraBrief[i];
 if(i===1&&b.variant)return 'Start at 1/3. Add 1/6. Tap your predicted finish, then pour.';
 if(i===3&&b.variant)return 'Pump exactly 0.23 L. Check the fuel left in the dock against your label, then seal the boat.';
 if(i===5&&b.variant)return b.stage?'Share the 600 letters from one depot among three crates. Tap a crate or send a batch to all three.':'Share 24 bundles equally. Tap a depot or send a batch to all four.';

 if(i===0){
   if(b.pieces.every(n=>n===4))return 'Both paths look whole. Send the cart across to test them.';
   if(b.pieces[b.bridge]===4)return 'That bridge is whole. Tap the other bridge to work on its gap.';
   return (b.bridge?'South':'North')+' is selected. Fit a plank into the gap. Each bridge needs four quarters.';
 }
 if(i===1&&b.gauge)return 'The ferry has 2/3 tank. One sixth more is coming. Tap your predicted fuel mark, then pour.';
 if(i===2)return 'Start at 1/4. The wind adds 4/8 of this route. Viky is catching the mail. Tap a pad to put her net at the landing spot. Then launch the glider.';
 if(i===3&&b.order!==null)return 'Use either pump to move exactly 0.30 L into the boat. Compare the dock tank with your label, then seal the boat.';
 if(i===4&&b.order!==null)return b.strips<pack.strips?'Tap the roll to pack '+pack.strips+' strips of five for Viky. '+b.strips+' of '+pack.strips+' packed.':b.history.length<9?'Share 9 loose stamps equally. Tap a pouch for each stamp. '+(9-b.history.length)+' left.':'Compare the loose stamps in all three pouches. Check Viky’s total, then send.';
 if(i===5&&b.order!==null)return b.stage?'One depot has 1,200 letters. Tap crates to split its bundles equally, then send them.':'Tap a depot for one bundle, or send the same number to every depot. Share all 48 bundles, then open one depot.';
 if(i===6)return 'The flare is at 4.48. Tap its nearest whole-number tower. Then send the flare to test your call.';
 if(i===7)return 'Both lanes have the same whole length. Tap the lane whose wind reaches farther. Then fly your mail along it.';
 return goals[i];
}
export function renderMail(i,s){
 if(s.phase==='original'||s.phase==='guided')return renderMailOriginal(i,s);
 const [title,intro,worked]=examples[i],model=s.phase==='model',old=s.phase==='dispatch-ready',done=s.phase==='done';
 const goal=model?(s.shown?worked:intro):old?dispatchOrders[i]:done?'':dispatchGoal(i,s.board);
 const stage=mailStage(i,s,model?'model':old?'received':'dispatch',model||old||done?'':'mail',s.rehearsal);
 let tools;
 if(model){
   const action=['Fit the last half plank','Mark the tank in fourths','Fly Kiwi’s two-eighths gust','Pump the two amounts','Pack Kiwi’s sample pouch','Share the sample bundles','Check the distances','Fly both sample winds'][i];
   tools=(s.shown?'':button('watch','',action))+(s.returning||s.shown?button('original','',s.returning?(s.returningPhase==='guided'?'Back to practice':'Return to my delivery'):'Try the practice delivery'):'');
 }
 else if(old)tools=button('dispatch','','Open the new dispatch');
 else if(done)tools='<button type="button" data-action="next" class="im-primary" id="next">'+(s.standalone?'Return to the island':i===7?'Finish the mail route':'Next delivery')+' →</button>';
 else tools=fieldTools(i,s.board)+button('help','','See Kiwi’s example');
 if(done&&s.standalone&&(!s.board.variant||i===6&&s.board.variant===1))tools+=button('bonus','',i===6&&s.board.variant?'Try a halfway rescue':'Try a new delivery');
 return shell(i,s,model?'model':old?'received':done?'done':'dispatch',model?title:done?arrivalNames[i]:names[i],goal,stage,tools,s.message);
}
export function bindMailScene(main){
 const job=main.querySelector('.island-mail[data-mail-phase=dispatch]');
 if(!job||job.dataset.dragReady)return;
 job.dataset.dragReady='yes';let held;
 job.addEventListener('pointerdown',e=>{
   const source=e.target.closest('[data-mail-drag]');if(!source||!e.isPrimary)return;
   held={id:e.pointerId,source,drag:false,x:e.clientX,y:e.clientY};source.setPointerCapture(e.pointerId);
 });
 job.addEventListener('pointermove',e=>{
   if(!held||held.id!==e.pointerId)return;
   if(Math.hypot(e.clientX-held.x,e.clientY-held.y)>6&&!held.drag){
     held.drag=true;job.classList.add('im-dragging');
     const ghost=document.createElement('span');ghost.className='im-carry-item';
     const visual=held.source.querySelector('.im-spare,.im-net');
     if(visual)ghost.append(visual.cloneNode());else ghost.textContent=held.source.dataset.mailDrag==='bundle'?'▦':'✦';
     ghost.setAttribute('aria-hidden','true');job.append(ghost);held.ghost=ghost;
   }
   if(held.ghost){held.ghost.style.left=e.clientX+'px';held.ghost.style.top=e.clientY+'px';}
 });
 job.addEventListener('pointercancel',()=>{held?.ghost?.remove();held=null;job.classList.remove('im-dragging');});
 job.addEventListener('pointerup',e=>{
   if(!held||held.id!==e.pointerId)return;const {source,drag}=held;held.ghost?.remove();held=null;job.classList.remove('im-dragging');if(!drag)return;
   job.addEventListener('click',z=>{if(z.detail){z.preventDefault();z.stopImmediatePropagation();}},{once:true,capture:true});
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-mail-target]');
   const from=source.dataset.mailDrag,expected={net:'mark',plank:'bridge',loose:'stamp',bundle:'group'}[from];
   if(!expected||target?.dataset.mailTarget!==expected)return;
   target.click();
   if(from==='plank'){const tool=main.querySelector('[data-mail-drag=plank][data-value="'+source.dataset.value+'"]');tool?.click();}
 });
}
const wonText=[
 'Both bridges meet the dock. The north gap took 1/4 and the south gap took 2/4, or 1/2.',
 'The ferry has 5/6 tank. Your prediction matches the new fuel level.',
 'The net catches the mail. Two eighths plus four eighths brings the glider to six eighths.',
 'You moved 0.30 L. The dock holds 1.40 − 0.30 = 1.10 L.',
 'All three couriers get three loose stamps. Viky carries 20 packed stamps and 3 loose, or 23.',
 'Each depot gets 1,200 letters. Each of its three crates carries 400.',
 'Tower 4 catches the flare. 4.48 is 0.48 from 4, a shorter distance than 0.52 to 5.',
 'The south wind wins. Its ten fifteenths reaches beyond the north lane’s nine fifteenths.'
];
export function moveMail(i,s,a,v='') {
 const b=s.board,q=Number(v),pack=orderFor(b);const wrong=t=>{s.tried=true;s.failed=true;s.misses++;s.message=t;};
 if(s.phase==='done'){
   if(a==='bonus'&&s.standalone&&(!b.variant||i===6&&b.variant===1)){
     const variant=b.variant?2:1;
     const fresh=newMail(i,{standalone:true});
     fresh.board.variant=variant;
     if(i===0)fresh.board.pieces=[...orders[variant].bridges];
     Object.assign(s,fresh,{phase:'dispatch',failed:false,stroke:null});
   }
   return;
 }
 s.stroke={move:a,value:v};
 if(a==='watch'&&s.phase==='model'){s.shown=true;return;}
 if(a==='original'&&s.phase==='model'){s.phase=s.returning?(s.returningPhase==='guided'?'guided':'dispatch'):s.standalone?'guided':'original';s.returning=false;delete s.returningPhase;s.message='';return;}
 if(a==='help'&&(s.phase==='dispatch'||s.phase==='guided'&&s.standalone)){
   s.returningPhase=s.phase;
   if(s.phase==='dispatch')s.usedExample=true;
   s.phase='model';s.shown=false;s.returning=true;s.message='';return;
 }
 if(s.phase==='guided'&&s.standalone){
   const c=getCrossing('clues',i),k=getCargo('clues',i);
   const result=c?moveCrossing(c,s.rehearsal,a):moveCargo(k,s.rehearsal,a);
   s.rehearsal=result.state;s.message=result.message;
   if(i===6&&a.startsWith('tower-'))s.rehearsal.tower=Number(a.slice(6));
   if(result.solved){s.phase='dispatch-ready';s.failed=false;}
   return;
 }
 if(a==='dispatch'&&s.phase==='dispatch-ready'){s.phase='dispatch';s.message='';return;}
 if(s.phase!=='dispatch')return;
 s.message='';s.failed=false;
 if(a==='relabel' && 'order' in b){b.order=null;return;}
 if(a==='order'){if(labels(i,b)?.includes(q)){s.firstPrediction??={value:q,helped:!!s.usedExample};b.order=q;}return;}
 if(i===0){
   if(a==='undo'&&b.stack?.length){const [j,n]=b.stack.pop();b.bridge=j;b.pieces[j]-=n;}
   if(a==='bridge'&&[0,1].includes(q))b.bridge=q;
   if(a==='plank'&&[1,2].includes(q)){if(b.variant&&(b.stack||[]).filter(x=>x[1]===q).length>=(q===1?1:2))return wrong('Those planks are in use. Take one back.');if(b.pieces[b.bridge]+q>4)return wrong('That plank extends past the dock. Try a shorter plank or the other bridge.');(b.stack??=[]).push([b.bridge,q]);b.pieces[b.bridge]+=q;}
 }else if(i===1){
   if(a==='regauge'){b.gauge=0;b.mark=null;b.poured=false;return;}
   if(a==='gauge'){if(![6,12].includes(q))return wrong('Thirds have no whole tick for one sixth. Choose smaller equal pieces.');b.gauge=q;}
   if(a==='mark'&&b.gauge&&Number.isInteger(q)&&q>=0&&q<=b.gauge){b.mark=q;b.poured=false;}
 }else if(i===2&&a==='mark'&&Number.isInteger(q)&&q>=3&&q<=7){b.mark=q;}
 else if(i===3 && b.order!==null){
   if(a==='pump'&&[1,10,-10].includes(q)){if(b.pumps.reduce((a,n)=>a+n,0)+Math.abs(q)>40)return wrong('That would overfill the boat. Pump some fuel back.');b.pumps.push(Math.abs(q));}
   if(a==='undo')b.pumps.pop();
 }else if(i===4 && b.order!==null){
   if(a==='strip'){if(b.strips===pack.strips)return wrong('All the strips are packed. Deal the loose stamps into the pouches.');b.strips++;}
   if(a==='stamp'&&b.history.length===9)return wrong('All nine are in pouches. Undo a stamp to move it.');
   if(a==='stamp'&&[0,1,2].includes(q)&&b.history.length<9){b.pouches[q]++;b.history.push(q);}
   if(a==='undo'){if(b.history.length)b.pouches[b.history.pop()]--;else if(b.strips)b.strips--;}
 }else if(i===5&&b.order!==null){
   const ary=b.stage?b.bins:b.loads,limit=b.stage?pack.bundles/4:pack.bundles,remain=limit-ary.reduce((x,y)=>x+y,0);
   if(a==='all'||a==='convoy'||a==='group'){
    const dest=a==='convoy'?ary.flatMap((_,j)=>[j,j,j]):a==='all'?ary.map((_,j)=>j):Number.isInteger(q)&&q>=0&&q<ary.length?[q]:[];
    if(dest.length>remain)return wrong('There are too few bundles left for that delivery. Undo or send a single bundle.');
    dest.forEach(j=>ary[j]++);b.history.push(dest);
   }
   if(a==='undo'&&b.history.length)b.history.pop().forEach(j=>ary[j]--);
 }else if(i===6&&a==='tower'&&[4,5,45].includes(q)){b.tower=q;}
 else if(i===7){if(a==='lane'&&['North','South'].includes(v))b.lane=v;if(a==='guide')b.guide=true;}
 if(a!=='check')return;
 let issue='';
 if(i===0&&!b.pieces.every(n=>n===4))issue='A gap remains. Fill each bridge to four quarters.';
 if(i===1&&b.gauge&&b.mark!=null)b.poured=true;
 if(i===1&&(!b.gauge||b.mark!==b.gauge*(pack.sixths+1)/6))issue=b.variant?'Start at one third and move one sixth higher.':'Start at two thirds. Move one sixth more on the same tank.';
 if(i===2&&b.mark!==pack.start+pack.gust)issue='Your net stays where you placed it. Compare it with the glider after the wind.';
 if(i===3){
   const actual=b.pumps.reduce((x,y)=>x+y,0);
   if(actual!==pack.liters)issue=actual<pack.liters?'The boat needs more fuel. Compare its amount with '+liters(pack.liters)+'.':'Too much fuel. Pump the last amount back.';
   else if(b.order!==140-pack.liters)issue='The boat is full. Check the amount still in the dock and change your prediction.';
 }
 if(i===4){if(b.strips!==pack.strips||!b.pouches.every(n=>n===3))issue='Move every strip and share every loose stamp equally. Compare the three pouches.';else if(b.order!==pack.strips*5+3)issue='Keep the packed pouches. Match Viky’s label to her strips plus her loose stamps.';}
 if(i===5){if(!b.stage){if(!b.loads.every(n=>n===pack.bundles/4))return wrong('Give each depot an equal part of all '+pack.bundles+' bundles. Earlier deliveries stay on board.');b.stage=1;b.history=[];s.message='One depot received '+pack.bundles*25+' letters. Now share them among three crates.';return;}
  if(!b.bins.every(n=>n===pack.bundles/12))issue='Each of the three crates needs an equal part of the letters from this depot.';else if(b.order!==100*(pack.bundles/12))issue='The crates are packed. Correct the predicted load on your shipping label.';}
 if(i===6&&b.tower!==(pack.position===50?45:pack.position>50?5:4))issue='Look at the two gaps. Which is shorter, or are they equal?';
 if(i===7&&b.lane!==pack.lane){b.guide=true;issue=b.variant?'That wind carried the mail too far. Compare each trail with the end of the strip.':'The ruler now shows fifteenths. Track which edge reaches farther from the same start.';}
 if(issue){wrong(issue);return;}
 s.phase='done';s.message=b.variant===2?'Both towers are 0.50 away. They can reach the pilot together!':b.variant?extraWin[i]:wonText[i];
}

// Carry a prior sequential delivery into its matching island. Existing boards
// used the same integer hundredths, pouch counts, gauge marks and undo lists.
export function migrateMail(index,checkpoint){
 const state=newMail(index,{standalone:true});
 if(!checkpoint || checkpoint.index!==index || !checkpoint.mail)return state;
 const prior=checkpoint.mail;
 if(!['model','original','guided','dispatch-ready','dispatch','done'].includes(prior.phase))return state;
 if(prior.board && typeof prior.board==='object'){
   const next={...state.board};
   for(const [key,initial] of Object.entries(next)){
     const v=prior.board[key];
     if(Array.isArray(initial)){if(Array.isArray(v)&&(!initial.length||v.length===initial.length))next[key]=structuredClone(v);}
     else if(initial===null || typeof v===typeof initial){if(v!==undefined)next[key]=v;}
   }
   state.board=next;
 }
 const saved=prior.phase==='original'?(checkpoint.gear||checkpoint.cargo||prior.rehearsal):(prior.rehearsal||checkpoint.gear||checkpoint.cargo);
 if(saved && typeof saved==='object')Object.assign(state.rehearsal,structuredClone(saved));
 state.phase=prior.phase==='original'?'guided':prior.phase;
 if(prior.returningPhase==='guided')state.returningPhase='guided';
 state.shown=!!prior.shown;state.returning=!!prior.returning;state.tried=!!prior.tried;
 if(prior.firstPrediction)state.firstPrediction=structuredClone(prior.firstPrediction);
 state.usedExample=!!prior.usedExample;state.failed=!!prior.failed;state.misses=Math.max(0,Number(prior.misses)||0);state.message=String(prior.message||'');
 return state;
}
