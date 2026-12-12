// Each rig owns its controls, model, prediction and visible test. Transitions only
// award progress on a completed mission, never on a worked or guided example.
import {placeRune} from './field-tools.mjs?v=flight-1';
import {evaluateEquation} from './engine.mjs?v=flight-1';
const asNum=x=>+Number(x).toFixed(4);
const letters='abcde';
const add=xs=>xs.reduce((a,b)=>a+b,0);
const beam=(n,d,parts,delta=0,units=d,label='')=>({type:'beam',n,d,parts,delta,units,label});
const flight=(start,op,step,end)=>({type:'flight',start,op,step,end});
const lift=(target,stones,other=0)=>({type:'lift',target,stones,other});
const lamps=(groups,size,want,whole=false)=>({type:'lamps',groups,size,want,whole});
const lock=(a,b,first=false)=>({type:'lock',bank:[b,a],rows:[
 {left:['@a', '+',first?2:'@b'],right:[first?a+2:a+b]},
 {left:['@a',first?'+':'−','@b'],right:[first?a+b:a-b]}]});
const samples={
 tail:[flight(4,'+ 2',1,6),flight(5,'+ 3',1,8)],
 head:[flight(7,'− 3',1,4),flight(8,'− 2',1,6)],
 times:[flight(3,'× 2',1,6),flight(4,'× 2',1,8)],
 divide:[flight(8,'÷ 2',2,4),flight(12,'÷ 3',2,4)],
 flight:[flight(12,'× ½',2,6),flight(16,'× ¾',2,12)],
 decimal:[beam(6,10,[5],0,10,'0.6'),beam(5,10,[4],0,10,'0.5')],
 beam:[beam(1,2,[4]),beam(2,3,[6])],
 loss:[beam(3,4,[4],-1,4),beam(2,3,[6],-1,6)],
 gain:[beam(1,4,[4],1,4),beam(1,2,[4],1,4)],
 lift:[lift(15,[8,7,4]),lift(25,[18,6,7,9])],
 lamps:[lamps(4,5,1),lamps(4,5,3)],
 rebuild:[lamps(4,3,4,true),lamps(3,6,3,true)],
 lock:[lock(5,4,true),lock(7,4)]
};
const routes={
 trail:[flight(12,'+ 8',4,20),flight(20,'× 3',10,60),flight(60,'− 15',7.5,45),flight(45,'× ⅓',7.5,15),flight(15,'+ 24',6,39),flight(39,'× 2',13,78)],
 'crystal-trail':[flight(20,'× ⅗',4,12),flight(12,'+ 2.5',.5,14.5),flight(14.5,'÷ 2',1.45,7.25),flight(7.25,'× 4',7.25,29)],
 'storm-trail':[flight(1.5,'× ⅔',.25,1),flight(1,'+ 2.75',.55,3.75),flight(3.75,'× 4',2.25,15),flight(15,'− 4.5',1.5,10.5)],
 fractions:[beam(3,4,[6,8,10]),beam(1,3,[4,6,8]),beam(3,5,[8,10,12]),beam(2,4,[6,8]),beam(5,6,[9,10,12])],
 'crystal-fractions':[beam(6,10,[4,5,8],0,10,'0.6'),beam(5,8,[12,16]),beam(75,100,[4,6,8],0,100,'0.75'),beam(5,6,[8,10,12])],
 'storm-fractions':[beam(9,8,[8,10],0,8,'1.125'),beam(7,16,[8,16],0,16,'7/16'),beam(11,25,[10,25],0,25,'0.44'),beam(17,20,[10,20],0,20,'0.85')],
 sums:[lift(10,[2,3,7,5]),lift(15,[4,6,9,8]),lift(25,[4,11,14,16,22]),lift(30,[13,16,17,22,28]),lift(25,[10,15,12,13,20],30)],
 'crystal-sums':[lift(34,[18,21,26,13,14,9]),lift(41,[42,24,53,17,31,26]),lift(75,[34,41,28,47,33],67)],
 'storm-sums':[lift(95,[83,58,84,37,76]),lift(50,[15,23,38,8,42]),lift(127,[48,79,68,59,24],72)],
 'crystal-clues':[beam(3,4,[6,8,12],2,3),lamps(3,8,2),lamps(4,7,1),lamps(3,8,3,true)],
 'storm-clues':[beam(1,2,[4,6,8],-1,3),lamps(5,9,5,true),lamps(4,6,3),beam(7,4,[4,6,8],-3,8)],
 copperwing:[beam(1,4,[4],2,4),flight(20,'× ¾',2.5,15),lift(15,[8,4,6,9,12]),lock(8,7)],
 'prism-wyrm':[beam(5,6,[6,8,12],-1,4),flight(12.5,'× 0.8',2.5,10),beam(8,10,[4,5,6],0,10,'0.8'),lift(45,[16,29,26,21,39]),lock(9,4)],
 'tempest-keeper':[beam(7,3,[4,6,8],-5,6),flight(1.5,'× 4',1.5,6),beam(7,5,[5,8,10],0,5,'1.4'),lift(38,[15,23,17,21,12],27),lock(9,2)]
};
const kind=r=>r.type==='beam'&&r.label?'decimal':r.type==='flight'?({'+':'tail','−':'head','÷':'divide'}[r.op[0]]||(/^× [2-9]$/.test(r.op)?'times':'flight')):r.type==='beam' &&r.delta?(r.delta<0?'loss':'gain'):r.whole?'rebuild':r.type;
const mission=(l,i)=>routes[l.id]?.[i]||{...l.rounds[i],type:'lock'};
const verbs={flight:'Fly the route',beam:'Fire the beams',lock:'Turn the gears',lift:'Raise the bridge',lamps:'Power the lamps'};
export function openStation(l,i,seed=0){
 const r=mission(l,i);
 return {phase:!i||kind(r)!==kind(mission(l,i-1))?'model':'mission',seed,board:{},attempts:0};
}
export function task(l,i,s){
 const base=mission(l,i);
 let r=s.phase==='mission'?base:samples[kind(base)][s.phase==='model'?0:1];
 // Different wind spans and stone banks on replay. The measured whole is fixed inside each run.
 if(s.board.second)r={...r,target:r.other,other:0};
 if(r.type==='flight'&&s.phase==='mission'&&s.board.breeze){
   r={...r,start:asNum(r.start*2),end:asNum(r.end*2),step:asNum(r.step*2),op:r.op.replace(/^([+−]) (.+)$/,(_,op,n)=>op+' '+asNum(n*2))};
 }
 if(s.phase==='mission'&&s.seed&&!l.isBoss){
   if(r.type==='flight')return {...r,start:asNum(r.start*2),end:asNum(r.end*2),step:asNum(r.step*2),op:r.op.replace(/^([+−]) (.+)$/,(_,op,n)=>op+' '+asNum(n*2))};
   if(r.type==='lift')return {...r,target:r.target+4,stones:r.stones.map(n=>n+2).reverse(),other:r.other?r.other+4:0};
 }
 return r
}
function flags(r){
 const span=Math.round(Math.abs(r.end-r.start)/r.step);
 const room=Math.min(6-span,Math.floor(Math.min(r.start,r.end)/r.step));
 const first=asNum(Math.min(r.start,r.end)-r.step*Math.min(room,1+Math.floor(r.start*2)%3));
 return Array.from({length:7},(_,i)=>asNum(first+i*r.step))
}
const correctRow=(row,bank)=>{try{return evaluateEquation(row.left,row.right,bank)}catch{return false}};
const size=r=>Math.ceil(Math.max(r.n/r.d,r.n/r.d+r.delta/r.units));
const target=r=>r.n/r.d+r.delta/r.units;
const fit=(r,p)=>[r.n/r.d,r.delta/r.units].every(n=>Math.abs(n*p-Math.round(n*p))<1e-6);
export function examine(r,b){
 switch(r.type){
 case 'flight':return b.flag===r.end?'':(b.flag<r.end?'Your flag is short.':'Your flag is too far.')+' Count the spaces between the flag and Viky. Move the flag and fly again.';
 case 'beam':return !fit(r,b.parts)?'An edge falls between marks. Try a different size of piece.':Math.abs(b.units/b.parts-target(r))<1e-6?'':(b.units/b.parts<target(r)?'The blue beam falls short.':'The blue beam reaches too far.')+' Adjust its length to meet the gold tip.';
 case 'lift':return add(b.load)===r.target?'':(add(b.load)<r.target?'Too light':'Too heavy')+' by '+Math.abs(add(b.load)-r.target)+'. Tap a selected stone below to take it back.';
 case 'lamps':return b.total===r.size*r.want?'':(b.total<r.size*r.want?'More':'Fewer')+' sparks needed. Count the lights in each equal row.';
 case 'lock':{
   const i=r.rows.findIndex(row=>!correctRow(row,b.bank));
   return i<0?'':'Lock '+(i+1)+' is stuck. Tap a letter, then a number to swap gears. Each letter changes everywhere.'
 }
 }
}
function ready(r,b){
 if(r.type==='flight')return b.flag!=null;
 if(r.type==='beam')return !!b.parts&&b.units!=null;
 if(r.type==='lift')return b.load?.length===2;
 if(r.type==='lock')return Object.keys(b.bank||{}).length===r.bank.length;
 return b.total!=null
}
const value=(r,b)=>r.type==='flight'?r.start+' '+r.op+' = '+r.end:r.type==='beam'?expression(r)+' = '+b.units+'/'+b.parts:r.type==='lamps'?r.size+' × '+r.want+' = '+b.total:r.type==='lift'?b.load.join(' + ')+' = '+r.target:'Every lock agrees with your gears.';
function expression(r){return (r.label||r.n+'/'+r.d)+(r.delta?' '+(r.delta>0?'+':'−')+' '+Math.abs(r.delta)+'/'+r.units:'')}
function model(r){
 switch(r.type){
 case 'flight':return {flag:r.end};
 case 'beam':return {parts:r.parts[0],units:Math.round(target(r)*r.parts[0])};
 case 'lift':return {load:[8,7]};
 case 'lamps':return {total:r.size*r.want,rows:Array.from({length:r.want},(_,j)=>j)};
 case 'lock':return {bank:{a:5,b:4}}
 }
}
export function moveStation(l,i,s,command){
 const [a,v]=command.split(':'),n=Number(v),r=task(l,i,s),b=s.board;
 if(a==='help'&&s.phase!=='model'&&!s.solved){s.saved={board:b,phase:s.phase};s.board={};s.phase='model';s.assisted=true;return}
 if(a==='return'&&s.saved){Object.assign(s,s.saved);delete s.saved;delete s.passed;return}
 if(a==='continue'&&s.passed&&!s.saved){s.phase=s.phase==='model'?'guided':'mission';s.board={};s.passed=false;return}
 if(s.passed||s.solved)return;
 if(a==='show'&&s.phase==='model'){
  s.board=model(r);s.passed=true;return
 }
 if(s.phase==='model')return;
 if(a==='test'&&ready(r,b)){
   if(r.type==='lamps'&&b.rows?.length!==r.want){
      b.miss='You switched on '+(b.rows?.length||0)+' rows. How many rows does the flight need?';s.attempts++;return
   }
   const reason=examine(r,b);
   b.miss=reason;
   if(!reason&&r.other&&!b.second){
    const remaining=r.stones.filter(x=>!b.load.includes(x));
    if(!remaining.some(x=>remaining.some(y=>x!==y&&x+y===r.other))){
      b.miss='That deck balances, but the next deck needs '+r.other+'. Save one of these stones for it. Tap to take it back.'
    }else{b.second=true;b.first=b.load;b.load=[];return}
   }
   if(!b.miss){if(s.phase==='guided')s.passed=true;else s.solved=true}
   else s.attempts++;
   return
 }
 delete b.miss;
 if(a==='breeze'){b.breeze=!b.breeze;b.flag=null}
 if(a==='flag')b.flag=n;
 if(a==='rack'){b.rows??=[];b.rows=b.rows.includes(n)?b.rows.filter(x=>x!==n):[...b.rows,n];b.total=null}
 if(a==='split'){b.parts=n;b.units=null}
 if(a==='unit')b.units=n;
 if(a==='stone'){
   b.load??=[];
   if(b.load.includes(n))b.load=b.load.filter(x=>x!==n);
   else if(b.load.length<2&&!b.first?.includes(n))b.load.push(n)
 }
 if(a==='slot')b.slot=n;
 if(a==='gear'){
   b.bank=placeRune(b.bank||{},letters[b.slot||0],n);
   b.slot=Math.max(0,r.bank.findIndex((_,j)=>!b.bank[letters[j]]))
 }
 if(a==='spark')b.total=n;
}
const demos={
 tail:['Catch a tailwind','A tailwind adds miles. Viky starts at 4. Watch her fly 2 spaces to the right.','Catch the wind','4 + 2 makes 6. The flag marks where the glider lands.'],
 head:['Face a headwind','The wind pushes Viky back. Start at 7. Watch the glider move 3 spaces left.','Fly back','7 − 3 lands at 4. A headwind shortens the flight.'],
 times:['Double the distance','Two equal hops of 3 miles carry Viky twice as far as one.','Fly twice as far','3 × 2 lands at 6 miles. The wind doubled our distance.'],
 divide:['Split the distance','Split 8 miles between 2 pilots. Watch Viky take one equal share.','Fly half the route','8 ÷ 2 makes 4 miles for each pilot.'],
 flight:['Fly half the route','A 12-mile flight splits into two equal hops. See where Viky lands after one hop.','Fly one half','12 ÷ 2 = 6 miles. One half lands at 6.'],
 decimal:['Light a decimal beam','0.6 means six tenths. Group those tenths in pairs. Watch how each pair makes one fifth.','Pair up the tenths','Six tenths fill three pairs. Three fifths reaches exactly as far as 0.6.'],
 beam:['Light two matching lenses','Both strips measure one whole. The gold light fills half. Split the blue lens into four equal parts.','Split into quarters','Two quarters reach the same spot as one half. The light can pass!'],
 gain:['Join the charge','Start at one quarter. Viky adds another quarter. Watch the glow stretch one space to the right.','Add a quarter','One quarter + one quarter = two quarters, or half a charge.'],
 loss:['Spend a charge','The lantern has three quarters of a charge. Watch it use one quarter. Follow the glow back one space.','Spend one quarter','Three quarters minus one quarter leaves two quarters. That’s half a charge.'],
 lift:['Lift the fruit cart','Two stones must weigh 15 together. Start with 8. Break 7 into 2 and 5 to make an easy ten.','Load 2 + 5','8 + 2 makes 10. Five more makes 15. The bridge is level!'],
 lock:['Wake the linked gears','A + 2 must make 7, so A is 5. Watch both A gears turn. To make 9, B needs 4.','Fit 5 and 4','5 + 2 = 7 and 5 + 4 = 9. Every A keeps the same value.'],
 lamps:['Light one quarter','Viky has 20 crystals. Divide them into four equal rows. Light one to power the first lamp.','Light one row','20 ÷ 4 = 5. One quarter of the crystals lights up.'],
 rebuild:['Restore the rack','One of four equal rows holds 3 sparks. Copy it into all four rows to find the whole.','Copy the first row','Four rows of three make 12 sparks in all.']
};
const lesson=r=>kind(r)==='decimal'?(r.label.includes('/')?'Choose equal pieces that fit the gold fraction.':r.label+' means '+Number(r.label.replace('.',''))+' '+(['','tenths','hundredths','thousandths'][r.label.split('.')[1]?.length]||'wholes')+'.'):r.type==='flight'?(
 r.op.startsWith('×')?r.op.includes('0.8')?'0.8 means 8 tenths. Divide by 10, then take 8 groups.':r.op==='× 2/3'||r.op.includes('⅔')?'Split the distance into thirds. Fly two of those thirds.':r.op.includes('⅗')?'Find one fifth first. Take three equal hops of that size.':r.op.includes('¾')?'Find one quarter first. Take three equal hops of that size.':r.op.includes('⅓')?'Split your distance into three equal parts. Fly one.':'Repeat the starting distance in equal hops.':
 r.op.startsWith('÷')?'Split the distance into equal hops. One hop is your new distance.':r.op.startsWith('−')?'A headwind sends you back. Subtract the wind distance.':'A tailwind adds to your starting distance.'):null;
const btn=(a,text,sel=false,cls='',extra='')=>'<button type="button" data-action="station" data-rig="'+a+'" class="'+cls+'" '+(sel?'aria-pressed="true"':'')+' '+extra+'>'+text+'</button>';
function meter(frac,p,shade,start=frac,groups=1){
 return '<div class="ss-bar" style="--split:'+100/p+'%"><span class="'+shade+'" style="--initial:'+start*100+'%;width:'+Math.min(100,frac*100)+'%"></span>'+steps(groups-1,i=>'<i style="left:'+(i+1)*100/groups+'%"></i>')+'</div>'
}
const steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const row=(text,cls='')=>'<div class="ss-row '+cls+'">'+text+'</div>';
const block=t=>'<strong class="ss-line">'+t+'</strong>';
function apparatus(r,b,model,passed,guide){
 const live=!passed&&!model,tested=!!b.miss||passed;
 let face='',controls='',title='',hint='';
 if(r.type==='flight'){
  const marks=flags(r),idx=marks.indexOf(r.end),start=marks.indexOf(r.start),pos=x=>(x+.5)*100/7;
  title='Land the glider · '+r.start+' '+r.op;
  hint=(lesson(r)||'')+' '+(b.flag==null?'Slide on the line or tap a number to plant your flag.':'Fly to test your flag.');
  if(guide&&b.flag==null&&kind(r)==='flight')hint='16 ÷ 4 = 4. Three equal hops of 4 carry Viky how far? Tap a flag.';
  face=block('Miles · '+r.start+' '+r.op+' = '+(tested?r.end:'?'))+
    '<div class="ss-sky" style="--to:'+pos(idx)+'%;--from:'+pos(start)+'%"><span class="ss-glider '+(tested?'land':'')+'"><img src="./cloudwing-rescue/art/glider.webp" alt="Glider"></span><i style="left:'+pos(start)+'%">Start</i>'+
    (b.flag!=null?'<b style="left:'+pos(marks.indexOf(b.flag))+'%">⚑</b>':'')+'</div>'+
    row(marks.map(n=>live?btn('flag:'+n,n,b.flag===n,'ss-flag','aria-label="Land at '+n+' miles"'):'<span>'+n+'</span>').join(''),'ss-axis');
  if(!guide&&live)face+=row(btn('breeze',b.breeze?'Return to the short route':'Try a double-length route',false,'ss-alt'));
  if(model&&kind(r)==='flight')face+=row('<b>6 miles</b><b>6 miles</b>','ss-halves');
 }else if(r.type==='beam'){
  const p=b.parts||r.parts[0],unit=size(r),used=b.units??0;
  title=(r.delta?'Set the charge · ':'Match the beam · ')+expression(r);
  hint=!b.parts?'Tap a lens size that fits '+(r.delta?'both fractions.':'the gold length.'):(r.delta?'Find where the charge ends.':'Make blue reach as far as gold.')+' Tap the number of pieces you need.';
  if(live&&!b.parts&&r.label)hint=lesson(r)+' Pick a lens size.';
  if(live&&!b.parts&&r.delta)hint='Pick a lens that splits both fractions into equal pieces.'+(unit>1?' Thick lines separate whole charges.':'');
  if(guide&&r.label)hint=!b.parts?'Tap 4 per whole to make quarters. The gold beam fills half.':'How many quarters reach halfway? Tap that number.';
  else if(guide&&r.delta>0)hint=!b.parts?'Tap 4 per whole. That splits the blue lens into quarters.':'Halfway is two quarters. Add one more quarter. Tap the new total.';
  else if(guide)hint=!b.parts?'Tap 6 per whole to split the blue lens into sixths.':r.delta?'Two thirds equals four sixths. Take away one sixth. Tap how many are left.':'Each third spans two sixths. How many sixths reach two thirds?';
  const pre=model?{beam:[1,2],loss:[3,4],gain:[1,4]}[kind(r)]:null;
  const den=b.parts||pre?.[1]||r.d;
  face=block((r.delta?tested?'After · ':'Start · ':'Gold · ')+(r.label||r.n+'/'+r.d)+(r.delta?'   '+(r.delta<0?'−':'+')+' '+Math.abs(r.delta)+'/'+r.units:''))+
    meter((tested?target(r):r.n/r.d)/unit,den*unit,'ss-gold',r.n/r.d/unit,unit)+
    block('Blue · '+(b.parts?(b.units??'?')+'/'+p:'Choose equal pieces')+(unit>1?' · '+unit+' whole lengths':''))+
    meter((used/p)/unit,p*unit,'ss-blue',used/p/unit,unit);
  if(live){
   controls=row(r.parts.map(n=>btn('split:'+n,n+' per whole',n===b.parts)).join(''));
   if(b.parts){
    const upper=p*unit;
    const dial=upper>8;
    controls+=dial?row(btn('unit:'+Math.max(0,used-1),'−1',false,'','aria-label="One less piece"')+
      '<input type="range" aria-label="Blue pieces" min="0" max="'+upper+'" value="'+used+'" data-blue>'+
      btn('unit:'+Math.min(upper,used+1),'+1',false,'','aria-label="One more piece"')):row(steps(upper,j=>btn('unit:'+(j+1),j+1,b.units===j+1)),'ss-count');
    if(dial)hint=hint.replace('Tap the number of pieces you need.','Slide or tap +1 to add blue pieces.')
   }
  }
 }else if(r.type==='lift'){
  const load=b.load||[],total=add(load),angle=tested?Math.sign(total-r.target)*7:0;
  title='Balance the bridge · '+r.target;
  hint=(r.other?'Save two stones for another '+r.other+' on the next deck. ':'')+(load.length===2?'Raise the bridge or tap a stone to take it back.':'Tap '+(load.length?'one more stone':'two stones')+' to match '+r.target+'.');
  if(guide&&load.length<2)hint='Start with 18. Count up 2 to reach 20. How much farther to 25? '+(load.length?'Tap the second stone.':'Tap two stones.');
  face=block((b.second?'Deck 2 · ':'')+'Two stones = '+r.target)+
   '<div class="ss-bridge" style="--tip:'+angle+'deg"><i></i><div>'+steps(2,j=>'<b>'+(load[j]??(model&&j===0?'8':'?'))+'</b>')+'<em>'+r.target+'</em></div></div>'+
   (tested?block(load.join(' + ')+' = '+total):'');
  if(live)controls=row(r.stones.filter(n=>!b.first?.includes(n)).map(n=>btn('stone:'+n,n,load.includes(n),'ss-rock',load.length===2&&!load.includes(n)?'disabled':'')).join(''));
 }else if(r.type==='lamps'){
  title=r.whole?'Find the full charge':'Light '+r.want+'/'+r.groups+' of '+r.groups*r.size+' crystals';
  hint=(r.whole?'One row holds '+r.size+'. Count every row to find the whole.':'Share the crystals equally. Count '+r.want+(r.want===1?' row.':' rows.'))+' Tap a spark total.';
  const n=r.size*r.want;
  if(live&&!b.rows?.length)hint=r.whole?'One row holds '+r.size+' sparks. Switch on every row to restore the rack.':'Tap the rows you need to light. Each row holds the same number of sparks.';
  if(live&&b.rows?.length)hint='Count the glowing crystals. Tap their total or change the rows.';
  face=block(r.whole?'1/'+r.groups+' of the rack = '+r.size:r.groups*r.size+' crystals · '+r.groups+' equal rows')+
    '<div class="ss-rack">'+steps(r.groups,j=>{
      const gems=steps(r.size,()=>'<i></i>'),on=b.rows?.includes(j);
      return live?btn('rack:'+j,gems,on,'ss-lights','aria-label="Toggle row '+(j+1)+'"'):'<div class="'+(on?'ss-on':'')+'">'+gems+'</div>'
    })+'</div>';
  const opts=[...new Set([n-r.size,n,n+r.size,n+1,n-1,b.rows?.length*r.size].filter(x=>x>0))].sort((x,y)=>x-y);
  if(live&&b.rows?.length)controls=row(opts.map(x=>btn('spark:'+x,x,b.total===x)).join(''));
 }else{
  const bank=b.bank||{},slot=b.slot||0;
  title='Open every lock';
  hint='Tap a number for '+letters[slot].toUpperCase()+'. Each copy turns together. Tap a letter to change it.';
  if(guide)hint='Two numbers add to 11. Their difference is 3. Which fits '+letters[slot].toUpperCase()+'? Tap a number.';
  if(ready(r,b))hint='Try the lock, or choose a letter and swap its number. Each change moves the gear in every row.';
  const token=t=>String(t).startsWith('@')?'<b class="'+(letters[slot]===t[1]?'ss-pick':'')+'">'+(bank[t[1]]?'<small>'+t[1].toUpperCase()+'</small>'+bank[t[1]]:t[1].toUpperCase())+'</b>':t;
  face='<div class="ss-locks">'+r.rows.map((k,i)=>'<div class="'+(tested?correctRow(k,bank)?'ok':'retry':'')+'"><small>'+(tested?correctRow(k,bank)?'✓':'×':i+1)+'</small> '+k.left.map(token).join(' ')+' = '+k.right.map(token).join(' ')+'</div>').join('')+'</div>';
  if(live)controls=row(r.bank.map((_,j)=>btn('slot:'+j,letters[j].toUpperCase()+'='+(bank[letters[j]]??'?'),slot===j)).join(''))+row(r.bank.map(u=>btn('gear:'+u,u,false,'ss-gear')).join(''));
 }
 return {title,face,controls,hint}
}
const goals={flight:'Carry the supplies over the pass.',beam:'Light a path through the mist.',lock:'Release the waiting cargo.',lift:'Get the fruit cart across.',lamps:'Help the crew see the landing strip.'};
const outcomes={flight:'Viky caught the wind!',beam:'The beacon shines!',lock:'The gate swings open!',lift:'The cart can cross!',lamps:'The runway glows!'};
export function stationView(l,i,s,practice){
 const r=task(l,i,s),b=s.board,demo=s.phase==='model',guide=s.phase==='guided',passed=s.passed||s.solved;
 const model=demos[kind(r)], panel=apparatus(r,b,demo,passed,guide);
 const stage=s.solved?'✓ '+(l.isBoss?'Shield down':'Mission complete'):demo?'Kiwi’s example':guide?'Try together':i===l.rounds.length-1?'Final challenge':'Your turn';
 let title=demo?model[0]:panel.title, caption=demo?goals[r.type]+' '+model[1]:panel.hint;
 let action=demo?btn('show',model[2],false,'ss-go'):ready(r,b)?btn('test',verbs[r.type],false,'ss-go'):'';
 if(passed){
   title=demo?'Watch what changed':guide?'Practice complete!':outcomes[r.type];
   caption=demo?model[3]:value(r,b)+(r.type==='lock'?'':'.')+(s.solved&&l.isBoss?' '+(i+1)+' of '+l.rounds.length+' shields down.':'');
   action=s.solved?'<button class="ss-go" data-action="next" id="next">'+(i===l.rounds.length-1?'Finish':'Next '+(l.isBoss?'shield':'stop'))+' →</button>':s.saved?'':btn('continue',demo?'Try together →':l.isBoss?'Face the shield →':'Start my mission →',false,'ss-go')
 }
 if(b.miss){caption=b.miss;action=''}
 if(!demo&&b.second&&!passed&&!b.miss)caption='Deck one holds! '+caption;
 if(s.solved&&r.type==='lift')panel.face+='<div class="ss-cartpath"><span><i></i><i></i><i></i></span></div>';
 if(s.solved&&r.type==='lock')panel.face+='<div class="ss-opens"><i></i><strong>Gate open!</strong><i></i></div>';
 if(s.solved&&r.type==='beam')panel.face+='<div class="ss-glow"></div>';
 const id=l.world===0?'sunrise-'+l.id:l.id;
 const art='./sky-art/'+(l.isBoss?['sunrise','crystal','storm'][l.world]+'-playfield':id)+'.webp';
 const hud=l.isBoss?'<div class="ss-boss"><img alt="" src="./sky-art/'+l.id+'.webp"><b>'+l.name+'</b><span>'+steps(l.rounds.length,j=>j<i+(s.solved?1:0)?'★':'◇')+'</span></div>':'';
 const rewind=s.saved?btn('return','Return to my turn',false,'ss-go'):!s.solved&&!demo?btn('help','Kiwi’s example',false,'ss-link'):'';
 return '<section class="ss-panel '+(s.solved?'ss-earned ':'')+(passed?'ss-pass':'')+'" aria-labelledby="puzzle-title">'+
   '<div class="ss-scene" data-motion="'+(passed?'success':b.miss?'retry':'idle')+'" style="background-image:url('+art+')">'+
   '<div class="ss-stage">'+(practice?'Practice · ':'')+stage+'</div>'+hud+
   '<div class="ss-team"><span class="actor kiwi-actor"></span><span class="actor viky-actor"></span></div>'+
   '<div class="ss-rig">'+panel.face+'</div>'+(passed?'<div class="ss-stars">✦　★　✦</div>':'')+'</div>'+
   '<div class="ss-instructions"><h2 id="puzzle-title" tabindex="-1">'+title+'</h2><p>'+caption+'</p>'+panel.controls+row(action)+'</div>'+
   '</section><div class="ss-foot">'+rewind+btn('reset','Start over',false,'ss-link')+'</div>'
}
