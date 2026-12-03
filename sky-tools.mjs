// A turn belongs to its instrument. Practice and a real expedition keep separate boards.
import { checkAnswer, evaluateEquation, gradeNumberAnswer } from './engine.mjs?v=flight-1';
import { landingsFor, placeRune } from './field-tools.mjs?v=flight-1';
import { stations, learningMove, lampModels } from './sky-lessons.mjs';

const verbs={entry:'Light the lantern',trail:'Launch the glider',match:'Join the beams',sum:'Raise the bridge',bank:'Turn the gate'};
const prize={entry:'The lantern lights the way.',trail:'Your glider lands on the marked ledge.',match:'The beams meet and the beacon shines.',sum:'The weights balance. The stone bridge rises.',bank:'Every row balances. The gate swings open.'};
const escapeText=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(move,value,label,selected=false,disabled=false)=>`<button type="button" data-action="sky" data-move="${move}" data-value="${escapeText(value)}"${selected?' aria-pressed="true"':''}${disabled?' disabled':''}>${escapeText(label)}</button>`;
const row=buttons=>`<div class="sk-controls">${buttons}</div>`;
const chip=text=>`<strong class="sk-chip">${escapeText(text)}</strong>`;
const tinyFraction={'⅓':1/3,'½':.5,'¾':.75};
function numeric(value){
  const s=String(value).replaceAll('−','-');
  if(Object.hasOwn(tinyFraction,s))return tinyFraction[s];
  if(s.includes('/')) {const [n,d]=s.split('/').map(Number);return n/d;}
  return Number(s);
}
const close=(a,b)=>Math.abs(a-b)<0.000001;
const unique=a=>[...new Set(a)];
const letters=r=>unique(r.rows.flatMap(row=>[...row.left,...row.right]).filter(t=>String(t).startsWith('@')).map(t=>t.slice(1)));
const gcd=(a,b)=>b?gcd(b,a%b):a;
const amount=c=>c.n+'/'+c.d;
const label=c=>c.label||(c.style==='pie'?'Circle ':c.style==='bar'?'Strip ':'')+amount(c);
const samples={
  'unit-share':['Share a fraction of one whole','1/4 ÷ 2','Cut the quarter into two equal pieces. Each piece is one eighth of the whole.','1/8','1/2 ÷ 2','1/4','Halve the half. Measure against the original whole.'],
  'part-to-whole':['Rebuild the whole from one share','1/4 of a rack holds 3','Four equal groups fit the whole rack. Three in each group makes twelve.','12','1/3 holds 5','15','Three thirds fill the rack. Make three groups of five.'],
  'part-whole':['Find one equal share','1/4 of 12','Split 12 lights into four equal groups. One group has 3 lights.','3','1/3 of 18','6','Divide the 18 lights into three equal groups.'],
  'run-engines':['Multiply bundles before adding','5 + 2 × 3 − 1','Run two coils of three first. Add their six sparks to five, then send one away.','10','4 + 3 × 2 − 2','8','Build the three coils before adding and subtracting.'],
  'grade-order':['Run grouped engines','(2 + 3) × 4','The parentheses make five, then the multiplier makes four groups of five.','20','(3 + 5) × 2','16','Join the group in parentheses before multiplying.'],
  'common-pieces': ['Join the same-size pieces','1/2 + 1/3','3 sixths + 2 sixths = 5 sixths.','5/6','1/4 + 1/2','3/4','Use quarters. A half fills two.'],
  'decimal-columns':['Align decimal places','4.50 − 1.25','The hundredths columns line up. Subtract 125 hundredths from 450.','3.25','2.50 − 0.75','1.75','Count back 75 hundredths from 250.'],
  order:['Power the groups first','2² + 3 × 4','The two engines make 4 and 12. Add their power.','16','3² + 2 × 5','19','Make 9 and 10 before adding.'],
  percent:['Measure a share of 100','10% of 40','Ten percent is one tenth. Divide 40 by 10.','4','20% of 30','6','One tenth of 30 is 3. Use two tenths.'],
  signed:['Move along a signed scale','−3 + 2 × 4','Run the multiplier first. Start at −3 and travel 8 to the right.','5','−2 + 3 × 2','4','Multiply before you travel right.'],
  'inverse-percent':['Scale a part back to a whole','25% holds 8 sparks','Four quarters make a whole. Four bundles of 8 make 32.','32','20% holds 7 sparks','35','Five fifths make a whole.'],
  'divide-fraction':['Count groups in a charge','3/4 ÷ 1/2','Count half-size groups. One full half plus half of another fits in three quarters.','3/2','1/2 ÷ 1/4','2','Count quarters in the available half.'],
  'decimal-product':['Multiply charges by time','1.5 × 2','Two groups of 1.5 fill 3 units.','3','1.2 × 3','3.6','Three groups of one and two tenths.']
};
function librarySample(r) {
  let source=samples[r.lesson]||samples['common-pieces'];
  if(r.lesson==='common-pieces' && /shares|uses/i.test(r.prompt))
    source=['Measure the fuel that stays','3/4 − 1/2','Rename the half as two quarters. One quarter stays.','1/4','5/6 − 1/3','1/2','One third is two sixths. Remove them.'];
  return source;
}
function trailSample(r,guided){
  const op=r.operation;
  const pair=op.includes('×')&&op.startsWith('+')?[[2,'+ 3 × 2',8],[4,'+ 2 × 3',10]]:
    op.startsWith('÷')?[[12,'÷ 3',4],[16,'÷ 4',4]]:
    op.startsWith('×') && (/[\/⅓½]/.test(op)||numeric(op.slice(1).trim())<1)?[[8,'× 1/2',4],[12,'× 1/4',3]]:
    op.startsWith('×')?[[4,'× 3',12],[5,'× 2',10]]:
    op.startsWith('−')?[[7,'− 3',4],[5,'− 2',3]]:[[2,'+ 3',5],[4,'+ 2',6]];
  const [current,operation,answer]=pair[guided?1:0];
  return {kind:'trail',current,operation,answer,explanation:`${current} ${operation} lands on ${answer}.`};
}
function example(r,guided){
  if(r.kind==='entry'){
    const s=librarySample(r);return {kind:'entry',lesson:r.lesson,prompt:s[guided?4:1],answer:s[guided?5:3],explanation:s[guided?6:2]};
  }
  if(r.kind==='trail')return trailSample(r,guided);
  if(r.kind==='match'){
    const card=(id,n,d,style='fraction')=>({id,n,d,style});
    return {kind:'match',left:[card('L1',1,guided?3:2)],right:[card('R1',guided?2:1,guided?6:4,'bar'),card('R2',guided?4:2,guided?6:4,'bar')],explanation:guided?'One third and two sixths stop at the same place.':'Two quarters cover exactly one half of the same whole.'};
  }
  if(r.kind==='sum')return {kind:'sum',options:guided?[4,6,10,7]:[5,7,12,4],explanation:guided?'4 and 6 balance a load of 10.':'5 and 7 balance a load of 12.'};
  const n=guided?4:3;
  return {kind:'bank',bank:[n,n+1],rows:[{left:['@a','+',1],right:['@b']},{left:['@a','+', '@b'],right:[2*n+1]}],explanation:`A is ${n} and B is ${n+1}. Both rows agree.`};
}
export function usesSkyTool(level,index){return level.id!=='clues'&&level.id!=='cloudwing' && !(level.id==='copperwing'&&index===0) && ['trail','entry','sum','bank','match'].includes(level.rounds[index]?.kind);}
function isExtension(r) {
 return ['percent','inverse-percent','divide-fraction','signed','order'].includes(r.lesson) && (r.lesson!=='order'||/²/.test(r.prompt)) ||
  r.kind==='match' && [...r.left,...r.right].some(c=>String(c.label).includes('%')) ||
  r.kind==='sum' && r.options.some(n=>n<0) || r.kind==='trail'&&(numeric(r.current)<0||numeric(r.answer)<0);
}
const blank=()=>({landing:null,tested:false,left:null,right:null,gauge:null,target:null,stones:[],bank:{},slot:null,pinned:0,history:[],changed:[],digits:'',den:'',part:'digits',negative:false});
export function newSkyTool(level,index){
 const r=level.rounds[index], prev=level.rounds[index-1];
 const changedWind=r.kind==='trail' && prev?.kind==='trail' &&
   (prev.operation[0]!==r.operation[0] || prev.lesson!==r.lesson ||
    r.operation.startsWith('×') && (numeric(prev.operation.slice(1).trim())<1)!==(numeric(r.operation.slice(1).trim())<1));
 const teach=!prev || prev.kind!==r.kind || r.kind==='entry' && prev.lesson!==r.lesson || changedWind;
 return {core:isExtension(r),phase:teach?'model':'mission',seen:false,help:false,board:blank(),training:blank(),message:'',misses:0,trained:false,detour:false,branch:false,won:false};
}
function coreAlternative(round,index){
 if(round.kind==='entry'){
   if(round.lesson==='divide-fraction')return {kind:'entry',lesson:'unit-share',prompt:'Viky divides half a charge equally among three lamps. What part of a whole charge does one lamp get?',answer:'1/6',hint:'Split half the full strip into three equal pieces.',explanation:'Half divided into three equal shares makes one sixth of a whole charge.'};
   if(round.lesson==='inverse-percent')return {kind:'entry',lesson:'part-to-whole',prompt:'One fifth of the signal rack holds 9 sparks. How many sparks fill the whole rack?',answer:45,hint:'Five equal groups of nine fill the entire rack.',explanation:'Five fifths fill one whole. Five groups of 9 hold 45 sparks.'};
   if(round.lesson==='signed')return {kind:'entry',lesson:'run-engines',prompt:'Viky has 9 sparks. Add four coils of 3 sparks, then send 5 sparks to the tower. How many stay?',answer:16,hint:'Build the four coils first. Then add their power and take away five sparks.',explanation:'4 × 3 gives 12. The lamp has 9 + 12 − 5 = 16 sparks.'};
   if(round.lesson==='percent')return {kind:'entry',lesson:'part-whole',prompt:'The lantern needs one quarter of 28 crystals. How many crystals go inside?',answer:7,hint:'Make four equal piles from 28.',explanation:'28 ÷ 4 = 7 crystals in each quarter.'};
   return {kind:'entry',lesson:'grade-order',prompt:'Set the gate code. Three engines each use (8 + 4) sparks. How many sparks do they need?',answer:36,hint:'Combine the two spark bundles before making three groups.',explanation:'(8 + 4) × 3 = 12 × 3 = 36 sparks.'};
 }
 if(round.kind==='trail'){
   const route=round.operation.includes('×')&&round.operation.startsWith('+')
     ? [6,'+ 3 × 4',18,'Three groups of four carry the glider 12 spaces from 6 to 18.']
     : ({1:[1,'+ 2.75',3.75,'Start at 1. A gust of 2.75 carries the glider to 3.75.'],
         2:[3.75,'× 4',15,'Four groups of 3.75 make 15.'],
         3:[15,'− 4.5',10.5,'From 15, fly back 4 and then half a space to reach 10.5.']})[index];
   return {kind:'trail',current:route[0],operation:route[1],answer:route[2],explanation:route[3]};
 }
 if(round.kind==='sum')return {kind:'sum',options:index%2?[15,23,38,8,42,50]:[14,16,30,22,12,34],explanation:'Both stones make the reserved bridge weight.'};
 if(round.kind==='match'){
   const fix=c=>String(c.label||'').includes('%')?{...c,style:'bar',label:undefined}:c;
   return {...round,left:round.left.map(fix),right:round.right.map(fix)};
 }
 return round;
}
const ferryLoads=[
 {target:41,anchor:17,stones:[19,24,16]},
 {target:65,anchor:27,stones:[38,42,34]},
 {target:97,anchor:48,stones:[45,51,49]}
];
function detourRound(round,world=0){
 if(round.kind==='sum'){
   const {target,anchor,stones}=ferryLoads[world];
   return {kind:'sum',options:[target,anchor,...stones],fixed:{target,anchor},explanation:'The fixed weight and your added stone together balance the new bridge.'};
 }
 if(round.kind==='match'){
   const ref=world===0?[1,2]:world===1?[2,3]:[3,4], [n,d]=ref;
   const card=(id,n,d,style,label,whole)=>({id,n,d,style,label,whole});
   return {kind:'match',reference:true,left:[card('single',n,d,'fraction',n+'/'+d+' of one tile',1)],right:[
     card('double-ratio',2*n,d,'bar',n+'/'+d+' of two tiles',2),card('double-equal',n,d,'bar',n+'/'+(2*d)+' of two tiles',2)],
    explanation:'The right lens spans two tiles. A smaller fraction of a longer strip can reach the same edge.'};
 }
 if(round.kind==='bank'){
   const [a,b]=[[6,2],[8,3],[9,5]][world];
   return {kind:'bank',bank:[b,a],rows:[{left:['@a','+','@b'],right:[a+b]},{left:['@a','−','@b'],right:[a-b]}],explanation:`${a} plus ${b} makes ${a+b}. ${a} minus ${b} leaves ${a-b}.`};
 }
 const start=numeric(round.current), step=2;
 return {kind:'trail',current:round.current,operation:'+ '+step,answer:start+step,explanation:`The new wind carries Viky from ${round.current} to ${start+step}.`};
}
function activeRound(level,index,s) {
 const r=s.core?coreAlternative(level.rounds[index],index):level.rounds[index];
 return s.phase==='mission' ? (s.detour?detourRound(r,level.world):r) : example(r,s.phase==='guided');
}
function activeBoard(s){return s.phase==='mission'?s.board:s.training;}
function choices(r) {
 const known=landingsFor(r); if(known.length)return known.map(String);
 const a=numeric(r.answer),origin=numeric(r.current);
 return unique([String(a+2),String(r.answer),String(a-2),String(origin)]).slice(0,4);
}
function dialText(b){return (b.negative?'−':'')+(b.digits||'0')+(b.part==='den'||b.den?'/'+(b.den||'?'):'');}
const metre=(v,max=1)=>Math.max(0,Math.min(100,100*v/max));
function strip(n,d,max=1,scale=d){
 const marks=Math.max(1,Math.min(48,scale*max));
 return `<span class="sk-strip" style="--parts:${marks};--fill:${metre(n/d,max)}%"><i></i>${Array.from({length:marks-1},(_,k)=>`<span class="sk-division${(k+1)%scale===0?' sk-whole':''}" style="left:${100*(k+1)/marks}%"></span>`).join('')}</span>`;
}
function line(values,points,flagChoices=[]){
 const lo=Math.min(...values),hi=Math.max(...values);
 const pos=n=>7+86*(n-lo)/(hi-lo||1);
 const from=points.find(p=>p.type==='start'),to=points.find(p=>p.type==='actual');
 const arc=from&&to?`<span class="sk-trajectory" style="left:${Math.min(pos(from.v),pos(to.v))}%;width:${Math.abs(pos(to.v)-pos(from.v))}%"></span>`:'';
 const ticks=flagChoices.map(v=>`<i class="sk-flag-tick" data-stop="${escapeText(v)}" style="left:${pos(numeric(v))}%"></i>`).join('');
 return `<div class="sk-line" ${ticks?'data-flag-track':''} role="img" aria-label="${escapeText(points.map(p=>p.name+' '+p.label).join(', '))}"><span class="sk-rail"></span>${ticks}${ticks?'<span class="sk-aim" hidden></span>':''}${arc}${points.map(p=>`<b class="sk-pin sk-${p.type}" style="left:${pos(p.v)}%"><i></i><small>${escapeText(p.name)} ${escapeText(p.label)}</small></b>`).join('')}</div>`;
}
export function bindSkyFlag(main) {
 const track=main.querySelector('[data-flag-track]');
 if(!track)return;
 const stops=[...track.querySelectorAll('[data-stop]')];
 const aim=track.querySelector('.sk-aim');
 let dragging=null;
 function pick(x){
   const box=track.getBoundingClientRect();
   const pct=100*(x-box.left)/box.width;
   const closest=stops.reduce((a,b)=>Math.abs(parseFloat(a.style.left)-pct)<=Math.abs(parseFloat(b.style.left)-pct)?a:b);
   aim.style.left=closest.style.left;
   aim.textContent='⚑ '+closest.dataset.stop;
   aim.hidden=false;
   return closest.dataset.stop;
 }
 track.addEventListener('pointerdown',event=>{
   if(dragging!==null||event.button!==0)return;
   dragging=event.pointerId;track.setPointerCapture(dragging);pick(event.clientX);
 });
 track.addEventListener('pointermove',event=>{if(event.pointerId===dragging)pick(event.clientX);});
 track.addEventListener('pointercancel',()=>{dragging=null;aim.hidden=true;});
 track.addEventListener('pointerup',event=>{
   if(event.pointerId!==dragging)return;
   const value=pick(event.clientX);
   dragging=null;aim.hidden=true;
   [...main.querySelectorAll('[data-move="flag"]')].find(button=>button.dataset.value===value)?.click();
 });
}
function solutionPair(r) {
 for(const target of r.options)for(const a of r.options){const b=target-a;if(r.options.includes(b)&&checkAnswer(r,[a,b,target]))return [a,b,target];}
}
function pickMatching(r,b) {
 return [r.left.find(c=>c.id===b.left),r.right.find(c=>c.id===b.right)];
}
function completeRow(row,bank){return [...row.left,...row.right].every(t=>!String(t).startsWith('@')||bank[String(t).slice(1)]!==undefined);}
function rowCorrect(row,bank){try{return completeRow(row,bank)&&evaluateEquation(row.left,row.right,bank);}catch{return false;}}
function autoModel(r,b) {
 if(r.kind==='entry'){const [n,d]=String(r.answer).split('/');b.digits=n.replace('-','');b.negative=n.startsWith('-');b.den=d||'';}
 if(r.kind==='trail'){b.landing=String(r.answer);}
 if(r.kind==='sum'){const [a,c,t]=solutionPair(r);b.stones=[a,c];b.target=t;}
 if(r.kind==='match'){const first=r.left[0],right=r.right.find(c=>first.n*c.d===first.d*c.n);b.left=first.id;b.right=right.id;b.gauge=first.d*right.d/gcd(first.d,right.d);}
 if(r.kind==='bank'){b.bank={a:r.bank[0],b:r.bank[1]};b.changed=['a','b'];}
 b.tested=true;
}

// Let the learner see what Kiwi sets up before running the instrument.
function modelActions(r) {
 return {
   trail:['Plant Kiwi’s flag','Launch Kiwi’s glider'],
   match:['Fit the first lens','Compare the second beam'],
   sum:['Load the first stone','Load the missing weight'],
   bank:['Turn the first gear','Fit the matching gear'],
   entry:['Work the first part','Set the lamp from the example']
 }[r.kind];
}
function prepareModel(r,b) {
 if(r.kind==='trail'){
   b.landing=String(r.answer);
   return 'The flag marks Kiwi’s prediction. Launch the glider and compare its landing with the flag.';
 }
 if(r.kind==='match'){
   b.left=r.left[0].id;
   return 'This lens lights half a tile. How many quarters would reach the same mark?';
 }
 if(r.kind==='sum'){
   const [first, ,target]=solutionPair(r);b.target=target;b.stones=[first];
   return `The bridge needs ${target}. Kiwi loaded ${first}. Look at the gap between Load and Target.`;
 }
 if(r.kind==='bank'){
   b.bank={a:r.bank[0]};b.changed=['a'];
   return `Every A gear now shows ${r.bank[0]}. Look at the first row to find what B must be.`;
 }
 return 'Kiwi works the first part on the tray. Follow the pieces to find how much light to send.';
}
function modelLamp(r,finished) {
 // Each quantity illustrates the worked example on screen, never the mission answer.
 const f=(n,d)=>strip(n,d);
 const blocks=(n,k)=>'<div class="sk-example-groups">'+Array.from({length:n},()=>'<span>'+('◆'.repeat(k))+'</span>').join('')+'</div>';
 const key=librarySample(r)[0]==='Measure the fuel that stays'?'subtract':r.lesson;
 const parts={
   'common-pieces':[['Half of one charge',f(3,6)],['One third more',f(2,6)],['Joined charge',f(5,6)]],
   subtract:[['Start with three quarters',f(3,4)],['Send away a half',f(2,4)],['Fuel left',f(1,4)]],
   'unit-share':[['One quarter',f(2,8)],['Split into two shares',f(1,8)]],
   'divide-fraction':[['Available charge',f(3,4)],['One full half',f(2,4)],['Half of another group',f(1,4)]],
   'part-to-whole':[['One of four equal groups',blocks(1,3)],['Four groups fill the rack',blocks(4,3)]],
   'part-whole':[['Twelve lights in four groups',blocks(4,3)],['One group',blocks(1,3)]],
   'run-engines':[['Two coils of three',blocks(2,3)],['5 + 6 − 1 = 10 sparks',blocks(2,5)]],
   'grade-order':[['The bracket holds five',blocks(1,5)],['Four groups',blocks(4,5)]],
   'inverse-percent':[['One quarter has eight',blocks(1,8)],['Four quarters',blocks(4,8)]],
   percent:[['Ten equal groups of four',blocks(10,4)],['One tenth',blocks(1,4)]],
   order:[['Two squared',blocks(2,2)],['Three groups of four',blocks(3,4)]],
   signed:[['Two groups of four',blocks(2,4)],['From −3, move eight right',line([-3,5],[{type:'start',name:'Start',v:-3,label:'−3'},{type:'actual',name:'End',v:5,label:'5'}])]],
   'decimal-product':[['One and a half units',strip(3,2,3)],['Two equal groups',strip(6,2,3)]],
   'decimal-columns':[['4.50 = 450 hundredths',strip(450,100,5,1)],['After sending 125 hundredths',strip(325,100,5,1)]]
 }[key];
 if(!parts)return '';
 return '<div class="sk-example-tray">'+parts.slice(0,finished?parts.length:1).map(([label,art])=>'<div><small>'+label+'</small>'+art+'</div>').join('')+'</div>';
}

function apparatus(kind, active){
 const props={
   trail:'<i class="sk-cloudlet"></i><b class="sk-glider"></b><i class="sk-windsock"></i>',
   match:'<i class="sk-prism"></i><b class="sk-ray"></b><i class="sk-receiver"></i>',
   sum:'<i class="sk-bank-left"></i><b class="sk-bridge-leaf"></b><i class="sk-bank-right"></i>',
   bank:'<div class="sk-door"><i></i><i></i></div><b class="sk-dawn"></b>',
   entry:'<i class="sk-signal-post"></i><b class="sk-lantern-beam"></b><i class="sk-signal-window"></i>'
 };
 return `<div class="sk-apparatus sk-ap-${kind}${active?' sk-engaged':''}" aria-hidden="true">${props[kind]}</div>`;
}
function lampFractions(r) {
 if(r.lesson==='unit-share'){
   const shares=Number(r.prompt.match(/÷\s*(\d+)/)?.[1])||3;
   return {pieces:[[1,2]],steps:unique([2,shares,2*shares]),labels:['Charge to share'],question:`How much does one lamp get if ${shares} lamps share this equally?`};
 }
 if(!['common-pieces','divide-fraction'].includes(r.lesson))return null;
 const pieces=[...r.prompt.matchAll(/(?:(\d+) )?(\d+)\/(\d+)/g)].map(m=>[(Number(m[1])||0)*Number(m[3])+Number(m[2]),Number(m[3])]);
 if(pieces.length!==2)return null;
 const [a,b]=pieces.map(p=>p[1]);
 const steps=unique([a,b,a*b/gcd(a,b)]).sort((a,b)=>a-b);
 const kind=r.lesson==='divide-fraction'?'groups':/shares|uses|−/.test(r.prompt)?'take':'join';
 const labels=kind==='take'?['Starting charge','Amount used']:kind==='groups'?['Charge available','One spark needs']:['Scroll on the shelf','Scroll just found'];
 return {pieces,steps,labels,question:kind==='groups'?'Compare a spark’s share with the charge available.':kind==='take'?'Choose marks that fit both amounts. How much stays?':'Choose marks that fit both amounts. How much is there altogether?'};
}
function lampRuler(r,b) {
 const ruler=lampFractions(r);
 if(!ruler)return '';
 const scale=ruler.steps.includes(b.ruler)?b.ruler:ruler.pieces[0][1];
 const max=Math.max(1,...ruler.pieces.map(([n,d])=>Math.ceil(n/d)));
 return '<div class="sk-lamp-ruler"><strong>Work it out on the strip</strong><p>'+escapeText(ruler.question)+'</p>'+
   ruler.pieces.map(([n,d],i)=>{
     const count=n*scale/d;
     const units=Number.isInteger(count)?count+' pieces of 1/'+scale:'The end lies between marks.';
     return '<div class="sk-working-strip"><span>'+ruler.labels[i]+'</span>'+strip(n,d,max,scale)+'<small>'+units+'</small></div>';
   }).join('')+row(ruler.steps.map(n=>btn('ruler',n,n+' parts per whole',scale===n)).join(''))+'</div>';
}
function scene(r,b,engaged,operating) {
 if(r.kind==='trail'){
   const origin=numeric(r.current),answer=numeric(r.answer),p=[{type:'start',name:'Start',label:r.current,v:origin}];
   if(b.landing!==null)p.push({type:'mark',name:'Flag',label:b.landing,v:numeric(b.landing)});
   if(b.tested)p.push({type:'actual',name:'Flight',label:r.answer,v:answer});
   return `<div class="sk-flight-order">${chip('From '+r.current)} ${chip('Wind '+r.operation)}</div>${line([origin,answer,...choices(r).map(numeric)],p,operating?choices(r):[])}`;
 }
 if(r.kind==='entry'){
   const read=dialText(b),n=numeric(read),goal=numeric(r.answer);
   const total=Math.max(1,Math.ceil(Math.abs(goal)*1.5));
   return `<div class="sk-calibrator"><div class="sk-lamp" style="--charge:${Number.isFinite(n)?metre(Math.abs(n),total):0}%"><i></i></div><div><strong>Signal dial</strong><output>${escapeText(read)}</output><small>${engaged?'The signal shines at this setting.':'Set the value, then light the lamp.'}</small></div></div>`;
 }
 if(r.kind==='match'){
   const [a,c]=pickMatching(r,b);const max=Math.max(1,...[...r.left,...r.right].map(x=>Math.max(x.whole||1,Math.ceil(x.n/x.d))));
   return `<div class="sk-lenses"><b>Same ruler · ${max===1?'one whole':max+' wholes'}</b>${[a,c].map((card,i)=>`<div><em>${i?'Right':'Left'}</em>${strip(card?.n||0,card?.d||1,max,b.gauge||card?.d||1)}<b>${card?escapeText(label(card)):'?'}</b></div>`).join('')}${b.gauge?`<small>Each whole has ${b.gauge} equal marks.</small>`:''}</div>`;
 }
 if(r.kind==='sum'){
   const loaded=b.stones.reduce((a,n)=>a+n,0), span=Math.max(1,...r.options.map(Math.abs));
   const pins=[{type:'start',name:'Start',v:0,label:0}];
   if(b.target!==null)pins.push({type:'actual',name:'Target',v:b.target,label:b.target});
   if(b.stones.length)pins.push({type:'mark',name:'Load',v:loaded,label:loaded});
   return `<div class="sk-stones">${[0,1].map(i=>`<strong class="sk-rock">${b.stones[i]??'◇'}</strong>`).join(' + ')} <b>→ ${b.target??'?'}</b></div>${line([Math.min(0,...r.options,loaded),Math.max(span,loaded)],pins)}`;
 }
 return `<div class="sk-rows">${r.rows.map((rr,i)=>{
   const affected=[...rr.left,...rr.right].some(t=>b.changed.includes(String(t).slice(1))&&String(t).startsWith('@'));
   return `<div class="${affected?'sk-changed ':''}${i===b.pinned?'sk-pinned ':''}${rowCorrect(rr,b.bank)?'sk-row-open':''}"><small>${i+1}</small><span>${[...rr.left,'=',...rr.right].map(t=>String(t).startsWith('@')?`<b class="sk-gear">${t[1].toUpperCase()}${b.bank[t[1]]===undefined?'':':'+b.bank[t[1]]}</b>`:escapeText(t)).join(' ')}</span><strong>${rowCorrect(rr,b.bank)?'✓ Open':b.tested?'Locked':''}</strong></div>`;
 }).join('')}</div>`;
}
function keys(r,b) {
 if(r.kind==='entry'||r.kind==='trail'){
   if(r.kind==='trail')return row(choices(r).sort((a,b)=>numeric(a)-numeric(b)).map(n=>btn('flag',n,'⚑ '+n,b.landing===n)).join(''));
   const fractions=String(r.answer).includes('/')||['common-pieces','divide-fraction'].includes(r.lesson);
   return `<div class="sk-dials">${fractions?row(btn('part','digits','Top number',b.part==='digits')+btn('part','den','Bottom number',b.part==='den')):''}
    ${row([1,2,3,4,5,6,7,8,9,0].map(n=>btn('digit',n,n)).join('')+(b.part==='digits'?btn('dot','','Decimal point'): '')+(numeric(r.answer)<0?btn('sign','','Change sign'):'')+btn('erase','','Erase last'))}</div>`;
 }
 if(r.kind==='sum'){
   if(r.fixed)return row(r.options.filter(n=>n!==r.fixed.anchor&&n!==r.fixed.target).map(n=>btn('stone',n,n,b.stones[1]===n)).join(''))+row(btn('gap','','Measure the missing jump'));
   if(b.target===null){
     const targets=r.options.filter(target=>r.options.some(a=>r.options.includes(target-a)&&checkAnswer(r,[a,target-a,target])));
     return row(targets.map(n=>btn('target',n,'Load for '+n)).join(''));
   }
   return row(r.options.filter(n=>n!==b.target).map(n=>btn('stone',n,n,b.stones.includes(n))).join(''))+
    row(btn('retarget','','Change target')+btn('gap','','Measure the gap'));
 }
 if(r.kind==='match'){
   const [a,c]=pickMatching(r,b);
   const lenses=['left','right'].map(side=>`<fieldset><legend>${side==='left'?'Left':'Right'} lens</legend>${r[side].map(card=>{
     const pct=card.n/card.d;const artwork=card.style==='bar'?strip(card.n,card.d,Math.max(card.whole||1,Math.ceil(pct))):card.style==='pie'?`<span class="sk-pie" style="--angle:${Math.min(1,pct)*360}deg;--slice:${360/card.d}deg"></span>`:'';
     return `<button type="button" data-action="sky" data-move="${side}" data-value="${card.id}" aria-pressed="${b[side]===card.id}" aria-label="${escapeText(label(card))}">${artwork||escapeText(label(card))}${card.whole&&artwork?' '+escapeText(label(card)):''}</button>`;
   }).join('')}</fieldset>`).join('');
   if(!a||!c)return '<div class="sk-picks">'+lenses+'</div>';
   const needed=a.d*c.d/gcd(a.d,c.d);
   const sizes=unique([Math.max(1,needed-1),needed,needed+1]);
   return '<div class="sk-picks">'+lenses+'</div><p>Fit a ruler with equal parts that can trace every division on both original lenses.</p>'+row(sizes.map(q=>btn('gauge',q,q+' per whole',b.gauge===q)).join(''));
 }
 const slots=letters(r),active=b.slot||slots[0];
 return row(r.rows.map((_,i)=>btn('pin',i,'Inspect row '+(i+1),b.pinned===i)).join(''))+
   row(slots.map(key=>btn('slot',key,'Gear '+key.toUpperCase(),key===active)).join(''))+
   row(r.bank.map(n=>btn('rune',n,'Set '+active.toUpperCase()+' to '+n)).join('')+btn('undo','','Undo one rune',false,!b.history.length));
}
function directions(r,b) {
 if(r.kind==='entry')return String(r.answer).includes('/')?'Set the top number, then tap Bottom number and set its value. Light the lantern to test it.':'Tap the digits on the dial. Light the lantern when it shows your answer.';
 if(r.kind==='trail')return b.landing===null?'Slide a finger along the line to plant a flag, or tap a numbered flag below.':'Launch the glider to test your flag.';
 if(r.fixed)return 'The first stone is bolted down. Pick the missing stone that reaches the new target.';
 if(r.reference)return 'The left lens is cut from one whole tile; the right lenses span two. Pick equal lengths and check on the shared ruler.';
 if(r.kind==='sum')return b.target===null?'Pick a delivery weight. Then load two stones that add up to that weight.':'Load two different stones. Tap a loaded stone to lift it back off.';
 if(r.kind==='match')return !b.left?'Tap a left lens to send the first beam.':!b.right?'Tap a right lens that you think sends the beam just as far.':!b.gauge?'Pick a ruler that divides both lenses into equal pieces.':'Join the beams to test your match.';
 const next=b.slot||letters(r)[0];
 return !Object.keys(b.bank).length?`Look at row 1. Tap a number for gear ${next.toUpperCase()}. Watch every copy of that letter change.`:
   actionable(r,b)?'Try the gate. If a row stays locked, change one of its gears.':`Now set gear ${next.toUpperCase()}. Use the numbers already in the rows to choose its value.`;
}
function actionable(r,b){
 if(r.kind==='entry')return !!b.digits&&(!b.den&&b.part!=='den'||!!b.den)&&Number(b.den||1)!==0;
 if(r.kind==='trail')return b.landing!==null;
 if(r.kind==='match')return !!(b.left&&b.right&&b.gauge);
 if(r.kind==='sum')return b.stones.length===2&&b.target!==null;
 return letters(r).every(k=>b.bank[k]!==undefined);
}
function valid(r,b){
 if(r.kind==='entry')return gradeNumberAnswer(r,dialText(b))==='correct';
 if(r.kind==='trail')return gradeNumberAnswer(r,b.landing)==='correct';
 if(r.kind==='match'){const [a,c]=pickMatching(r,b);return !!(a&&c&&b.gauge%a.d===0&&b.gauge%c.d===0&&checkAnswer(r,{left:b.left,right:b.right}));}
 if(r.kind==='sum')return checkAnswer(r,[...b.stones,b.target]);
 return checkAnswer(r,b.bank);
}
function missText(r,b){
 if(r.kind==='trail')return `Your flag is at ${b.landing}. The wind from ${r.current} lands at ${r.answer}. Compare both markers and move your flag.`;
 if(r.kind==='entry')return `Your dial reads ${dialText(b)}. ${r.hint||r.explanation} Adjust the tiles and test the lamp again.`;
 if(r.kind==='match'){const [a,c]=pickMatching(r,b);return a.n*c.d!==c.n*a.d?'The ends of the beams miss each other. Change one lens and compare the two lengths.':'The beams reach together. Choose a ruler whose marks fit both sets of divisions.';}
 if(r.kind==='sum'){const n=b.stones.reduce((a,x)=>a+x,0);return `Your stones reach ${n}; the bridge needs ${b.target}. Keep one stone and replace the other.`;}
 const i=r.rows.findIndex(rr=>!rowCorrect(rr,b.bank));return `Row ${i+1} is still locked. Inspect that row and compare its two sides. Your gears stay in place.`;
}
function solvedMath(r,b){
 if(r.kind==='sum')return b.stones.join(' + ')+' = '+b.target+'.';
 if(r.kind==='match'){
   const [left,right]=pickMatching(r,b);
   return r.reference?label(left)+' reaches exactly as far as '+label(right)+'.':left.n+'/'+left.d+' and '+right.n+'/'+right.d+' reach the same mark on the ruler.';
 }
 if(r.kind==='bank'){
   const row=r.rows[b.pinned]||r.rows[0];
   const numbers=terms=>terms.map(t=>String(t).startsWith('@')?b.bank[t.slice(1)]:t).join(' ');
   return numbers(row.left)+' = '+numbers(row.right)+'. These gears also fit every other row.';
 }
 return r.explanation;
}
function hitText(level,index,r){
 if(!level.isBoss)return prize[r.kind];
 const actions={trail:'The glider crosses the shield line.',sum:'The counterweight lifts a shield.',entry:'The calibrated lamp burns through a shield.',bank:'Linked gears release the seal.',match:'Twin beams open the prism shield.'};
 return `${actions[r.kind]} ${level.rounds.length-index-1} shield${level.rounds.length-index-1===1?'':'s'} left.`;
}
export function renderSkyTool(level,index,s) {
 const r=activeRound(level,index,s),b=activeBoard(s),model=s.phase==='model',guided=s.phase==='guided',orig=level.rounds[index];
 const [quest,purpose]=stations[level.id];
 const title=s.won?(level.isBoss?'Shield released!':prize[r.kind]):quest;
 const skill=r.kind==='entry'?librarySample(s.core?coreAlternative(orig,index):orig)[0]+'.':learningMove[r.kind];
 const prompt=r.kind==='entry'?r.prompt:r.kind==='trail'?`Start at ${r.current}. The wind order is ${r.operation}.`:model||guided?'':({sum:'Power the bridge with two stones.',bank:'Open the gate with linked number gears.',match:'Light the beacon with matching lenses.'})[r.kind];
 const result=s.won||s.branch||(s.trained&&guided);
 const detourLabels={bank:'Open the changed lock',sum:'Balance the next crossing',match:'Try the longer lenses',trail:'Try the changed wind'};
 const detourTitles={bank:'Changed lock',sum:'Missing stone',match:'Different wholes',trail:'Changed wind'};
 let controls;
 if(s.won)controls='<button type="button" class="primary" id="next" data-action="next">'+(index+1===level.rounds.length?(level.isBoss?'Open the guardian gate':'Collect your sky star'):level.isBoss?'Face the next shield':'Travel to the next stop')+' →</button>';
 else if(s.branch)controls=btn('detour','',detourLabels[r.kind]);
 else if(model)controls=s.seen?btn('guide','','Try a small one'):s.prepared?btn('show','',modelActions(r)[1]):btn('prepare','',modelActions(r)[0]);
 else if(s.trained&&guided)controls=btn('mission','','Take my mission');
 else controls=btn('check','',verbs[r.kind],false,!actionable(r,b));
 let helper=s.won||s.branch?'':s.phase==='mission'?btn('help','','Practice with Kiwi'):s.help?btn('mission','','Return to my mission'):'';
 if(isExtension(orig)&&!s.won&&!s.branch)helper+='<details class="sk-path-choice"><summary>Choose a difficulty</summary>'+btn('path','',s.core?'Try the extra challenge':'Return to the grade-five flight')+'</details>';
 const operating=!model&&!result;
 const demoTip=operating?directions(r,b):'';
 const steps=model&&s.seen&&r.kind==='entry'?lampModels[librarySample(s.core?coreAlternative(orig,index):orig)[0]==='Measure the fuel that stays'?'subtract':r.lesson] : null;
 const ref=r.kind==='entry' && s.phase==='mission' && !s.won ? librarySample(s.core?coreAlternative(orig,index):orig) : null;
 const engaged=s.won||s.branch||s.trained||(model&&s.seen);
 const benefit=model&&!s.seen&&!s.prepared?purpose+' '+skill:'';
 return `<section class="sk-game sk-${r.kind}${s.won?' sk-won':''}" aria-labelledby="puzzle-title"><div class="sk-brief"><small>${isExtension(orig)?s.core?'Grade-five route · ':'Optional extension · ':''}${s.won?(level.isBoss?'Shield cleared':'Mission complete'):model?'Kiwi’s example':guided?'Guided practice':s.detour?detourTitles[r.kind]:index?'New challenge':'Your mission'}</small><h2 id="puzzle-title" tabindex="-1">${escapeText(title)}</h2>${benefit?'<p>'+escapeText(benefit)+'</p>':''}${prompt&&!s.won?'<p class="sk-order">'+escapeText(prompt)+'</p>':''}</div>
  <div class="sk-playfield" data-motion="${s.won||s.trained?'success':b.tested&&s.phase==='mission'?'retry':'idle'}"><div class="sk-crew" aria-hidden="true"><span class="sk-plank"></span><span class="sk-viky"><i class="actor viky-actor"></i></span><span class="sk-kiwi"><i class="actor kiwi-actor"></i></span></div><div class="sk-device">${scene(r,b,engaged,operating)}${apparatus(r.kind,engaged)}${operating&&r.kind==='entry'?lampRuler(r,b):''}${model&&r.kind==='entry'&&(s.prepared||s.seen)?modelLamp(s.core?coreAlternative(orig,index):orig,!!s.seen):''}${steps?'<ol class="sk-model-steps">'+steps.map(([name,math])=>'<li>'+escapeText(name)+'<strong>'+escapeText(math)+'</strong></li>').join('')+'</ol>':''}${operating?'<div class="sk-workbench"><p>'+escapeText(demoTip)+'</p>'+keys(r,b)+'</div>':''}</div></div>
  <div class="sk-desk">${ref?'<small class="sk-example-ref">Kiwi’s example · '+escapeText(ref[1])+' → '+escapeText(ref[3])+'</small>':''}${s.message?'<p class="sk-message" role="status">'+escapeText(s.message)+'</p>':''}${controls}</div>
  ${helper?'<div class="sk-help">'+helper+'</div>':''}</section>`;
}
export function moveSkyTool(level,index,s,action,value=''){
 const r=activeRound(level,index,s),b=activeBoard(s);
 if(s.won)return;
 if(action==='path' && isExtension(level.rounds[index])&&!s.branch){
   const {savedPath,...current}=s;
   const next=savedPath||{...newSkyTool(level,index),phase:'model'};
   Object.assign(s,next,{core:!current.core,savedPath:current});
   return;
 }
 const msg=t=>{s.message=t;};
 if(action==='help'&&s.phase==='mission'&&!s.branch){s.phase='model';s.help=true;s.seen=false;s.prepared=false;s.trained=false;s.training=blank();msg('');return;}
 if(action==='mission'&&s.phase!=='mission'){s.phase='mission';s.trained=false;msg('');return;}
 if(action==='prepare'&&s.phase==='model'&&!s.seen){s.prepared=true;msg(prepareModel(r,b));return;}
 if(action==='show'&&s.phase==='model'&&s.prepared){autoModel(r,b);s.seen=true;msg(r.explanation);return;}
 if(action==='guide'&&s.phase==='model'&&s.seen){s.phase='guided';s.training=blank();s.trained=false;msg('');return;}
 if(s.phase==='model'||(s.phase==='guided'&&s.trained))return;
 if(s.branch){
   if(action==='detour'){
     const fresh=detourRound(r,level.world);
     s.detour=true;s.branch=false;s.board=blank();
     if(fresh.fixed){s.board.target=fresh.fixed.target;s.board.stones=[fresh.fixed.anchor];}
     const invites={bank:'Use both clues to fit the smaller lock.',trail:'Same launch point, new wind. Predict where you will land now.',sum:'A stone is already bolted to the new bridge. Fit the missing weight.',match:'Viky found lenses cut from strips of different lengths. Compare the light they actually cover.'};
     msg(invites[r.kind]);
   }
   return;
 }
 if(action==='check'&&actionable(r,b)){
   b.tested=true;
   if(s.detour&&!s.firstProbe)s.firstProbe={help:s.help,correct:valid(r,b),landing:b.landing,stones:[...b.stones],left:b.left,right:b.right,gauge:b.gauge,runes:{...b.bank}};
   if(!valid(r,b)){if(s.phase==='mission')s.misses++;msg(missText(r,b));return;}
   if(s.phase==='guided'){s.trained=true;msg(r.explanation);return;}
   if(!level.isBoss&&!s.detour&&((r.kind==='trail'&&index===0)||(['bank','sum','match'].includes(r.kind)&&index===level.rounds.length-1))){
     const next={bank:'The outer gate opens! A smaller lock seals the inner door.',trail:prize.trail+' A new wind is blowing from the same launch point.',sum:'The bridge rises. One more crossing has a stone already bolted in place.',match:'The beacon shines! The next lenses are cut from different-size strips.'};
     s.branch=true;msg(next[r.kind]);return;
   }
   s.won=true;msg(hitText(level,index,r)+' '+solvedMath(r,b));return;
 }
 msg('');b.tested=false;
 if(r.kind==='entry'){
   if(action==='ruler'&&lampFractions(r)?.steps.includes(Number(value)))b.ruler=Number(value);
   if(action==='part'&&['digits','den'].includes(value))b.part=value;
   if(action==='digit'&&/^\d$/.test(value)&&b[b.part].length<7)b[b.part]=(b[b.part]==='0'?'':b[b.part])+value;
   if(action==='dot'&&b.part==='digits'&&!b.digits.includes('.'))b.digits=(b.digits||'0')+'.';
   if(action==='erase')b[b.part]=b[b.part].slice(0,-1);
   if(action==='sign')b.negative=!b.negative;
 }else if(r.kind==='trail'&&action==='flag'&&choices(r).includes(value)){b.landing=value;}
 else if(r.kind==='match'){
   if(['left','right'].includes(action)&&r[action].some(c=>c.id===value)){b[action]=value;b.gauge=null;}
   if(action==='gauge'&&b.left&&b.right&&Number.isSafeInteger(+value)&&+value>0)b.gauge=+value;
 }else if(r.kind==='sum'){
   if(r.fixed){
     if(action==='stone'&&r.options.includes(+value)&&+value!==r.fixed.target&&+value!==r.fixed.anchor)b.stones=[r.fixed.anchor,+value];
     if(action==='gap'){s.help=true;msg(`From ${r.fixed.anchor}, the remaining jump is ${r.fixed.target-r.fixed.anchor}.`);}
     return;
   }
   if(action==='target'&&r.options.includes(+value)){b.target=+value;b.stones=b.stones.filter(x=>x!==b.target);}
   if(action==='retarget')b.target=null;
   if(action==='stone'&&b.target!==null&&b.target!==+value&&r.options.includes(+value)){
     if(b.stones.includes(+value))b.stones=b.stones.filter(n=>n!==+value);
     else if(b.stones.length===2)b.stones[1]=+value;else b.stones.push(+value);
   }
   if(action==='gap'&&b.target!==null){if(s.phase==='mission')s.help=true;msg(b.stones.length?`From ${b.stones[0]}, the jump still needed is ${b.target-b.stones[0]}.`:'Place your first stone to measure the remaining jump.');}
 }else if(r.kind==='bank'){
   const ls=letters(r);
   if(action==='slot'&&ls.includes(value))b.slot=value;
   if(action==='pin'&&r.rows[+value])b.pinned=+value;
   if(action==='rune'&&r.bank.includes(+value)){
     const current=b.slot||ls[0],old={...b.bank};b.history.push(old);if(b.history.length>60)b.history.shift();
     b.bank=placeRune(b.bank,current,+value);b.changed=ls.filter(k=>b.bank[k]!==old[k]);b.slot=ls.find(k=>b.bank[k]===undefined)||current;
   }
   if(action==='undo'&&b.history.length){const old=b.bank;b.bank=b.history.pop();b.changed=ls.filter(k=>b.bank[k]!==old[k]);b.slot=b.changed[0]||ls[0];}
 }
}
