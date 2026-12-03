// The original mail jobs teach their tools. A new dispatch tests each tool
// against changed quantities before marking that stop complete.
const examples=[
 ['Bridge planks','A tiny bridge has two equal spaces. One plank is already in place.','The second half covers the gap. Two halves make one crossing.'],
 ['Fuel marks','A half-tank can also be read in quarters.','Change the marks without moving fuel. Two of four marks still mean one half.'],
 ['Landing line','Start at one eighth. Follow a wind of two eighths to the right.','One eighth plus two eighths lands on three eighths.'],
 ['Two fuel pumps','The dock has 0.50 L. Pump one tenth and five hundredths into a boat.','0.10 + 0.05 = 0.15 L moved. The dock still has 0.35 L.'],
 ['Stamp pouches','Viky packs two strips of three stamps. Four loose stamps are shared by two couriers.','The strips hold six stamps. Viky gets two loose stamps, so her pouch carries eight.'],
 ['Mail depots','Split 12 bundles between two depots. Split one depot’s bundles into three bins.','Six bundles go to each depot. Two bundles go into each of its three bins.'],
 ['Nearest tower','The signal flare is at 2.7 on the line from 2 to 3.','It is 0.3 from tower 3 and 0.7 from tower 2. Tower 3 is closer.'],
 ['Wind lanes','Both wind lanes have the same full length. Compare a half with a quarter.','Two fourths reaches farther than one fourth. The half-length wind wins.']
];
const box=(items)=>'<div class="sm-tools">'+items.join('')+'</div>';
const button=(move,value,label,pressed=false,disabled=false)=>`<button type="button" data-action="mail" data-move="${move}" data-value="${value}"${pressed?' aria-pressed="true"':''}${disabled?' disabled':''}>${label}</button>`;
const nums=(move,values,format=n=>String(n),selected)=>box(values.map(n=>button(move,n,format(n),n===selected)));
function bar(n,d,label) {
 return `<div class="sm-meter"><b>${label}</b><span role="img" aria-label="${n} of ${d} equal parts"><i style="width:${100*n/d}%"></i>${Array.from({length:d-1},(_,i)=>`<em style="left:${(i+1)*100/d}%"></em>`).join('')}</span></div>`;
}
const tokens=(n,cls='')=>Array.from({length:n},()=>'<i class="sm-token '+cls+'"></i>').join('');
const liters=n=>(n/100).toFixed(2)+' L';
function groups(values,names) {return '<div class="sm-groups">'+values.map((n,i)=>'<div><b>'+names[i]+'</b><strong>'+n+'</strong></div>').join('')+'</div>';}
const sampleScene=[
 s=>bar(s?2:1,2,'Training bridge'),
 s=>bar(s?2:1,s?4:2,'Same half-tank'),
 s=>bar(s?3:1,8,'Flight from 1/8'),
 s=>groups(s?['0.35 L','0.15 L']:['0.50 L','0.00 L'],['Dock','Boat']),
 s=>`<div class="sm-strips"><span>${tokens(3)}</span><span>${tokens(3)}</span></div>${groups(s?[2,2]:[0,0],['Viky’s loose stamps','Other courier'])}`,
 s=>groups(s?[2,2,2]:[0,0,0],['Bin 1','Bin 2','Bin 3'])+`<small>${s?'Six bundles in this depot':'12 bundles → two depots'}</small>`,
 s=>bar(7,10,s?'2 ← flare at 2.7 → 3 · closer to 3':'One unit from tower 2 to tower 3'),
 s=>bar(s?2:1,s?4:2,'First wind')+bar(1,4,'Second wind')
];
const arrivals=[
 ['bridge','Two routes reopen','⛵'],['fuel','Ferry fueled','⛴'],['net','Sky mail caught','✉'],
 ['fuel','Return boat launches','⛵'],['pouch','Three couriers depart','✉'],['pouch','Mail crates shipped','▦'],
 ['flare','Tower lit','✦'],['net','Tailwind carries the mail','✉']
];
function arrival(i){
 const [kind,label,icon]=arrivals[i];
 return `<div class="sm-arrival sm-arrival-${kind}" aria-label="${label}"><i aria-hidden="true">${icon}</i><b>${label}</b></div>`;
}
const names=['Repair the split docks','Change the tank gauge','Catch the mail glider','Fuel the return boat','Pack the new stamp order','Split the island mail','Find the nearest tower','Read the return wind'];
const goals=[
 'Both bridges have four equal spaces. Select a bridge, then fit planks to its empty spaces.',
 'Start with 2/3 tank. Another 1/6 is coming. Fit a gauge, mark the ending level, then pour.',
 'The glider starts at 1/4. A wind pushes it forward by 4/8 of the whole route. Set the net before it flies.',
 'Pump 0.30 L out of a 1.40 L dock tank. Predict what stays in the dock. Use both pump sizes to fill this order.',
 'Four strips carry five stamps each. Viky keeps the strips. Share nine loose stamps equally among three couriers, then label Viky’s pouch.',
 '4,800 letters must go equally to four depots. Split one depot’s share among three crates. Predict one crate’s load.',
 'A flare appears at 4.48. Call the nearest whole-number tower, then check its range.',
 'Both wind lanes have the same full length. North reaches 3/5. South reaches 2/3. Pick the stronger wind and fly.'
];
export function newMail(index) {
 const boards=[
  {pieces:[3,2],bridge:0},{gauge:0,mark:null},{mark:null},
  {order:null,pumps:[]},{strips:0,pouches:[0,0,0],history:[],order:null},
  {order:null,stage:0,loads:[0,0,0,0],bins:[0,0,0],history:[]},
  {tower:null},{lane:null,guide:false}
 ];
 return {phase:'model',shown:false,message:'',board:boards[index],tried:false,misses:0};
}
function props(i,b,s){
 if(i===0)return bar(b.pieces[0],4,'North bridge')+bar(b.pieces[1],4,'South bridge');
 if(i===1){const d=b.gauge||3;return bar(s.phase==='done'?d*5/6:d*2/3,d,'Fuel tank')+(b.mark===null?'':`<b>Prediction · ${b.mark}/${d} tank</b>`);}
 if(i===2)return bar(s.tried||s.phase==='done'?6:2,8,s.tried||s.phase==='done'?'Glider after the wind':'Launch position')+(b.mark===null?'':bar(b.mark,8,'Your rescue net'));
 if(i===3){const moved=b.pumps.reduce((a,n)=>a+n,0);return groups([liters(140-moved),liters(moved)],['Dock tank','Return boat'])+bar(moved,40,'Boat capacity · 0.40 L · order 0.30 L');}
 if(i===4)return `<div class="sm-strips">${Array.from({length:4},(_,k)=>'<span class="'+(k<b.strips?'sm-loaded':'')+'">'+tokens(5)+'</span>').join('')}</div><small>${b.strips} strips in Viky’s pouch · ${9-b.history.length} loose stamps to share</small><div class="sm-bags">${b.pouches.map((n,j)=>'<div><b>'+['Viky','Sol','Ari'][j]+'</b><span>'+tokens(n)+'</span><small>'+n+' loose</small></div>').join('')}</div>`;
 if(i===5){const a=b.stage?b.bins:b.loads;return groups(a.map(v=>v*100),a.map((_,j)=>(b.stage?'Crate ':'Depot ')+(j+1)))+`<small>${((b.stage?12:48)-a.reduce((p,q)=>p+q,0))*100} letters waiting · Each bundle holds 100</small>`;}
 if(i===6)return `<div class="sm-range" role="img" aria-label="4.48 is just left of halfway between 4 and 5"><i style="left:48%"></i><span>4</span><b>Flare · 4.48</b><span>5</span></div>${s.tried||s.phase==='done'?'<small>Tower 4 is 0.48 away · Tower 5 is 0.52 away</small>':''}`;
 return bar(b.guide?9:3,b.guide?15:5,'North wind')+bar(b.guide?10:2,b.guide?15:3,'South wind');
}
function controls(i,b){
 if(i===0)return nums('bridge',[0,1],q=>q?'South bridge':'North bridge',b.bridge)+nums('plank',[1,2],q=>q===1?'Fit 1/4 plank':'Fit 1/2 plank')+button('check','','Cross both bridges');
 if(i===1)return !b.gauge?nums('gauge',[3,6,12],q=>q+' equal parts'):nums('mark',[b.gauge/2,b.gauge*2/3,b.gauge*5/6,b.gauge],q=>q+'/'+b.gauge,b.mark)+button('check','','Pour and check');
 if(i===2)return nums('mark',[3,4,5,6,7],q=>q+'/8',b.mark)+button('check','','Fly to my net');
 if(i===3)return b.order===null?nums('order',[110,137,170],liters):box([button('pump',10,'Pump 0.10 L'),button('pump',1,'Pump 0.01 L'),button('pump',-10,'Pump ten × 0.01 L'),button('undo','','Undo pump'),button('relabel','','Change prediction'),button('check','','Seal the return boat')]);
 if(i===4)return b.order===null?nums('order',[14,23,29],n=>n+' stamps in Viky’s pouch'):box([button('strip','','Move strip of 5',false,b.strips===4),...['Viky','Sol','Ari'].map((name,j)=>button('stamp',j,'Stamp → '+name,false,b.history.length===9)),button('undo','','Undo loose stamp'),button('relabel','','Change pouch label'),button('check','','Send the pouches')]);
 if(i===5){if(b.order===null)return nums('order',[50,400,1200],n=>n+' letters per crate');
   const a=b.stage?b.bins:b.loads,groups=b.stage?'crate':'depot';
   return box([button('all','','Send 100 to every '+groups),...a.map((_,j)=>button('group',j,'100 → '+groups+' '+(j+1))),button('undo','','Undo last delivery'),button('relabel','','Change prediction'),button('check','',b.stage?'Send the crates':'Open one depot')]);}
 return i===6?nums('tower',[4,5],q=>'Call tower '+q,b.tower)+button('check','','Send the flare'):nums('lane',['North','South'],q=>q+' wind',b.lane)+button('guide','','Fit equal marks')+button('check','','Fly the route');
}
export function renderMail(i,s){
 const [title,intro,worked]=examples[i],model=s.phase==='model',old=s.phase==='dispatch-ready',done=s.phase==='done';
 const text=model?(s.shown?worked:intro):old?'Your first delivery arrived. The harbor has a new order for the same tool.':done?'':goals[i];
 return `<section class="sk-game sm-job${done?' sk-won':''}"><div class="sk-brief"><small>${model?'Kiwi’s example':old?'Delivery received':done?'Dispatch complete':'New dispatch'}</small><h2 id="puzzle-title" tabindex="-1">${model?title:names[i]}</h2>${text?'<p>'+text+'</p>':''}</div><div class="sk-playfield" data-motion="${done||old?'success':'idle'}"><div class="sk-crew" aria-hidden="true"><span class="sk-plank"></span><span class="sk-viky"><i class="actor viky-actor"></i></span><span class="sk-kiwi"><i class="actor kiwi-actor"></i></span></div><div class="sk-device">${model?sampleScene[i](s.shown):old?'<strong>✓ First delivery received</strong>':props(i,s.board,s)}${done?arrival(i):''}</div></div><div class="sk-desk">${s.message?'<p class="sk-message">'+s.message+'</p>':''}
  ${model?(s.shown?'':button('watch','','Watch the move'))+button('original','',s.returning?'Return to my dispatch':'Take the first delivery'):old?button('dispatch','','Open the new dispatch'):done?'<button data-action="next" class="primary" id="next">'+(i===7?'Finish the mail route':'Next delivery')+' →</button>':controls(i,s.board)+button('help','','See Kiwi’s example')}</div></section>`;
}
const wonText=[
 'Both bridges meet the dock. The north gap took 1/4 and the south gap took 2/4, or 1/2.',
 'The ferry has 5/6 tank. Your prediction matches the new fuel level.',
 'The net catches the mail. Two eighths plus four eighths brings the glider to six eighths.',
 'Two pump sizes moved 0.30 L. The dock holds 1.40 − 0.30 = 1.10 L.',
 'All three couriers get three loose stamps. Viky carries 20 packed stamps and 3 loose, or 23.',
 'Each depot gets 1,200 letters. Each of its three crates carries 400.',
 'Tower 4 catches the flare. 4.48 is 0.48 from 4, a shorter distance than 0.52 to 5.',
 'The south wind wins. Its ten fifteenths reaches beyond the north lane’s nine fifteenths.'
];
export function moveMail(i,s,a,v='') {
 const b=s.board,q=Number(v);const wrong=t=>{s.tried=true;s.misses++;s.message=t;};
 if(s.phase==='done')return;
 if(a==='watch'&&s.phase==='model'){s.shown=true;return;}
 if(a==='original'&&s.phase==='model'){s.phase=s.returning?'dispatch':'original';s.returning=false;s.message='';return;}
 if(a==='dispatch'&&s.phase==='dispatch-ready'){s.phase='dispatch';s.message='';return;}
 if(s.phase!=='dispatch')return;
 if(a==='help'){s.phase='model';s.shown=false;s.returning=true;s.message='';return;}
 s.message='';
 if(a==='relabel' && 'order' in b){b.order=null;return;}
 if(a==='order'){const options={3:[110,137,170],4:[14,23,29],5:[50,400,1200]};if(options[i]?.includes(q))b.order=q;return;}
 if(i===0){
   if(a==='bridge'&&[0,1].includes(q))b.bridge=q;
   if(a==='plank'&&[1,2].includes(q)){if(b.pieces[b.bridge]+q>4)return wrong('That plank extends past the dock. Try a shorter plank or the other bridge.');b.pieces[b.bridge]+=q;}
 }else if(i===1){
   if(a==='gauge'){if(![6,12].includes(q))return wrong('Thirds have no whole tick for one sixth. Choose smaller equal pieces.');b.gauge=q;}
   if(a==='mark'&&b.gauge&&Number.isInteger(q)&&q>=0&&q<=b.gauge)b.mark=q;
 }else if(i===2&&a==='mark'&&Number.isInteger(q)&&q>=3&&q<=7){b.mark=q;}
 else if(i===3 && b.order!==null){
   if(a==='pump'&&[1,10,-10].includes(q)){if(b.pumps.reduce((a,n)=>a+n,0)+Math.abs(q)>40)return wrong('The return boat is already above its 0.30 L order. Undo a pump.');if(q===-10)b.pumps.push(...Array(10).fill(1));else b.pumps.push(q);}
   if(a==='undo')b.pumps.pop();
 }else if(i===4 && b.order!==null){
   if(a==='strip')b.strips=Math.min(4,b.strips+1);
   if(a==='stamp'&&[0,1,2].includes(q)&&b.history.length<9){b.pouches[q]++;b.history.push(q);}
   if(a==='undo'&&b.history.length)b.pouches[b.history.pop()]--;
 }else if(i===5&&b.order!==null){
   const ary=b.stage?b.bins:b.loads,limit=b.stage?12:48,remain=limit-ary.reduce((x,y)=>x+y,0);
   if(a==='all'||a==='group'){
    const dest=a==='all'?ary.map((_,j)=>j):Number.isInteger(q)&&q>=0&&q<ary.length?[q]:[];
    if(dest.length>remain)return wrong('There are too few bundles left for that delivery. Undo or send a single bundle.');
    dest.forEach(j=>ary[j]++);b.history.push(dest);
   }
   if(a==='undo'&&b.history.length)b.history.pop().forEach(j=>ary[j]--);
 }else if(i===6&&a==='tower'&&[4,5].includes(q)){b.tower=q;}
 else if(i===7){if(a==='lane'&&['North','South'].includes(v))b.lane=v;if(a==='guide')b.guide=true;}
 if(a!=='check')return;
 let issue='';
 if(i===0&&!b.pieces.every(n=>n===4))issue='A gap remains. Fill each bridge to four quarters.';
 if(i===1&&(!b.gauge||b.mark!==b.gauge*5/6))issue='Start at two thirds. Move one sixth more on the same tank.';
 if(i===2&&b.mark!==6)issue='Your net stays where you placed it. Compare it with the glider after the wind.';
 if(i===3){
   const actual=b.pumps.reduce((x,y)=>x+y,0);
   if(actual!==30)issue=actual<30?'The boat needs more fuel. Compare its amount with 0.30 L.':'The boat took too much. Undo a pump.';
   else if(!b.pumps.includes(1)||!b.pumps.includes(10))issue='That total works. This order uses both pumps. Trade one tenth for ten hundredths, or ten hundredths for a tenth.';
   else if(b.order!==110)issue='The boat is full. Check the amount still in the dock and change your prediction.';
 }
 if(i===4){if(b.strips!==4||!b.pouches.every(n=>n===3))issue='Move all four strips and share every loose stamp equally. Compare the three pouches.';else if(b.order!==23)issue='Keep the packed pouches. Match Viky’s label to her strips plus her loose stamps.';}
 if(i===5){if(!b.stage){if(!b.loads.every(n=>n===12))return wrong('Give each depot an equal part of all 48 bundles. Earlier deliveries stay on board.');b.stage=1;b.history=[];s.message='One depot received 1,200 letters. Now share them among three crates.';return;}
  if(!b.bins.every(n=>n===4))issue='Each of the three crates needs an equal part of the depot’s 1,200 letters.';else if(b.order!==400)issue='The crates are packed. Correct the predicted load on your shipping label.';}
 if(i===6&&b.tower!==4)issue='Compare the gap to each tower. The flare is below halfway.';
 if(i===7&&b.lane!=='South'){b.guide=true;issue='The ruler now shows fifteenths. Track which edge reaches farther from the same start.';}
 if(issue){wrong(issue);return;}
 s.phase='done';s.message=wonText[i];
}
