import {btn,choices,miss,prop,say,stage,win,workedExample,tags} from './field-studio-tools.mjs?v=first-play-3';
import {temperatureBench} from './station-instruments.mjs?v=atlas-whole-1';

// A scoop is loose material. The tray itself never enters or leaves the scale.
function pan(kind,inside,grams,start,material){
 const end=start+(inside?0:grams);
 const result=''+start+' g → '+end+' g. '+(inside?'The '+material+' was already on the scale.':'The extra '+grams+' g came from the table.')+' Stirring spreads it out. All of it stays in the jar.';
 const name=inside?'On the pan':'On the table';
 return stage(kind,'Pack the rescue boat’s supplies',s=>!s.moved?'Look where the '+material+' starts. Predict the scale reading after you pour it into the jar.':
  !s.read?'The '+material+' is in the water. Stir it, then check the reading.':'Check the boat’s limit. Can this jar safely go aboard?',
  ()=>({moved:false,read:false,guess:null}),s=>prop('Only objects on the brass pan count',
   '<div class="wave-bench" data-in="'+inside+'" data-pour="'+s.moved+'" data-stir="'+s.read+'"><b>Table</b><div class="wave-pan"><i>'+start+' g before</i><span class="wave-glass">'+(s.moved?'••••••':'')+'</span></div><span class="wave-scoop">'+grams+' g<br>'+material+'</span></div>'+
   tags([name+' at first',s.read?'Now '+end+' g':s.moved?'Now in jar':'Before '+start+' g'])+
   (s.read&&!s.loaded?'<p>'+result+'</p>':'')+(s.loaded?'<div class="wave-path"><img src="./field-guide/ferry.webp" alt="">'+(inside?'On the pan · 120 → 120 g':'Pan · 120 → 120 g<br>Table · 120 → 126 g')+'</div>':'')),
  s=>!s.moved?choices('guess',[['same','Same mass'],['more','Heavier'],['less','Lighter']],null):!s.read?btn('stir','','Stir and weigh') :
    '<p>Boat limit · '+start+' g</p>'+choices('send',[['load','Load this jar'],['wait','Wait for a bigger boat']],null),
  (s,a,v)=>{
    if(a==='guess'&&!s.moved){s.guess=v;s.moved=true;return say('Follow the grains into the jar.')}
    if(a==='stir'&&s.moved){s.read=true;return {}}
    if(a==='send'&&s.read){
      if((v==='load')!==inside)return miss('Compare the final reading with the limit. The boat can take that much or less.');
      s.loaded=true;return {won:true,observationOnly:s.guess!==(inside?'same':'more')};
    }
    return {}
  }, result+(inside?' The supply boat is on its way!':' The bigger boat takes this load.'))
}
export const supplyDemo=workedExample({
 title:'Where does the salt start?',purpose:'Viky needs a safe load for the boat. The jar sits on a scale. Salt on the table is outside the weighing pan.',
 instrument:pan('model',false,7,122,'salt'),
 steps:[{button:'Watch 7 g travel from the table',moves:[['guess','more']],seen:'Only the salt moves onto the scale. The jar had 122 g before it arrived.'},
 {button:'Stir and weigh',moves:[['stir']],seen:'122 + 7 = 129 g. Dissolving did not make the salt disappear.'}],
 result:'129 g is too heavy for a 122 g load. Where the salt started matters.',nextLabel:'Pack the next boat'
});
export const onPan=pan('guided',true,6,120,'sugar');
export const fromTable=pan('mission',false,6,120,'sugar');

export function storm(kind,rain,loss,saved,left){
 const order=kind==='transfer'?[rain,rain+2,rain-1]:[rain-1,rain,rain+2];
 const side=s=>left??s.bank;
 const count=(s,i)=>i===side(s)?saved:loss;
 const desc=i=>i?'Right':'Left';
 return stage(kind,'Protect the stream',s=>s.bank==null?'Viky has one strip of grass. Plant either bank. Roots can help hold soil in place.':
 s.rain==null?'Set the rain on the right to match the left. We want to test grass cover, so rainfall must stay equal.':
 s.pred==null?'Each trap catches soil washed away. Predict which trap will catch more. A surprise is OK.':!s.run?'Open the rain gate. Watch the soil collect.':s.diff==null?'Compare the traps. How many more scoops washed off the bank that lost more soil?':'Restore the bank that lost more soil. Choose which bank needs grass.',
 ()=>({bank:left,rain:null,pred:null,run:false,diff:null}),s=>prop('Test stream · soil traps',
 '<div class="fs-bankbench '+(s.run?'raining':'')+'">'+[0,1].map(i=>'<div class="fs-bank '+(side(s)===i||s.fixed?'planted':'bare')+'"><i></i><b>'+desc(i)+' · '+(side(s)===i||s.fixed?'Grass':'Bare')+'</b><small>Rain '+(i?(s.rain??'—'):rain)+'</small></div>').join('')+'</div>'+
 (s.run?'<div class="wave-traps">'+[0,1].map(i=>'<div><span style="height:'+count(s,i)*5+'px"></span>'+(side(s)===i?'Grass':'Bare')+' · '+count(s,i)+' scoops</div>').join('')+'</div><p>Your prediction · '+desc(s.pred)+' would catch more.</p>':'')+
 (s.fixed?'<strong>Grass now protects both banks.</strong>':'')),
 s=>s.bank==null?choices('plant',[[0,'Plant left'],[1,'Plant right']]):s.rain==null?choices('rain',order.map(x=>[x,x+' rain units'])):
 s.pred==null?choices('predict',[[0,'Left trap'],[1,'Right trap']]):!s.run?btn('rainstorm','','Release rain'):
 s.diff==null?choices('diff',(kind==='transfer'?[loss,loss-saved,loss+saved]:[loss-saved,loss,loss+saved]).map(x=>[x,x+' scoops'])):
 choices('restore',[[0,'Plant left bank'],[1,'Plant right bank']]),
 (s,a,v)=>{
   if(a==='plant')s.bank=+v;
   if(a==='rain'){if(+v!==rain)return miss('The first gauge shows '+rain+'. Unequal rain could explain a difference.');s.rain=rain}
   if(a==='predict')s.pred=+v;
   if(a==='rainstorm'&&s.pred!=null)s.run=true;
   if(a==='diff'&&s.run){if(+v!==loss-saved)return miss('Subtract the smaller trap reading from the larger one.');s.diff=+v}
   if(a==='restore'&&s.diff!=null){if(+v===side(s))return miss('That bank already has grass. Which trap has more soil?');s.fixed=true;return win()}
   return {}
 },'Under the same rain the bare bank lost '+(loss-saved)+' more scoops. The new roots can help keep soil out of the stream.')
}
export const stormDemo=workedExample({
 title:'Can grass protect our stream?',purpose:'Rain washes soil into the stream. A trap below each bank catches that soil. Watch Kiwi compare two banks.',
 instrument:storm('model',4,6,2,1),steps:[
 {button:'Give both banks equal rain',moves:[['rain','4'],['predict','0']],seen:'Same rain. Same slope. Only the right bank has grass. Kiwi thinks the bare bank will lose more soil.'},
 {button:'Open the rain gate',moves:[['rainstorm']],seen:'6 scoops on the left and 2 on the right. The bare bank lost 6 − 2 = 4 more scoops.'},
 {button:'Restore the bare bank',moves:[['diff','4'],['restore','0']],seen:'Kiwi planted the bank above the fuller trap.'}],
 result:'Plant roots can help hold soil in place. Now choose where to plant first.',nextLabel:'Plant my bank'
});
export function picnic(){
 const times=['Morning','Afternoon','Noon'],lengths=[8,6,3];
 return stage('mission','Save a shady picnic spot',s=>s.log.length<3?'Check all three times. Mark where the tip of the tree’s shadow reaches.':'Kiwi moves her mat as the shadow turns. How far from the tree can she sit in shade at all three checks?',
 ()=>({time:0,log:[]}),s=>prop('Tree shadow · steps from trunk',
 '<div class="wave-shade"><i style="width:'+lengths[s.time]*10+'%"></i>'+[2,5,7].map(x=>'<b style="left:'+x*10+'%">'+(s.mat===x?'★':'')+x+'</b>').join('')+'</div>'+
 tags(times.map((t,i)=>t+' · '+(s.log.includes(i)||s.time===i?lengths[i]:'—')))),
 s=>s.log.length<3?choices('hour',times.map((t,i)=>[i,t]),s.time)+btn('stake','','Mark '+times[s.time].toLowerCase()+' tip'):choices('mat',[[5,'5 steps'],[7,'7 steps'],[2,'2 steps']]),
 (s,a,v)=>{
   if(a==='hour')s.time=+v;
   if(a==='stake'){if(!s.log.includes(s.time))s.log.push(s.time);s.time=times.findIndex((_,i)=>!s.log.includes(i));if(s.time<0)s.time=2}
   if(a==='mat'){s.mat=+v;s.time=2;return +v===2?win():miss('Noon shade reaches just 3 steps. Check the gold mat beside the shadow.')}
   return {}
 },'The 2-step mat stays within all three shadow lengths in this model.')
}
export function fairTea(comparison){
 const retest=teaWalk();
 const phase=s=>s.test?retest:comparison;
 return {...comparison,title:'Test a trail cup for Moss',
 instruction:s=>phase(s).instruction(s.test||s),view:s=>phase(s).view(s.test||s),controls:s=>phase(s).controls(s.test||s),
 act(s,a,v){
  if(s.test)return retest.act(s.test,a,v);
  const result=comparison.act(s,a,v);
  if(!result.won)return result;
  s.test=retest.initial();return say('Gold cooled less in this trial. Can we recommend it yet?')
 },reward:retest.reward};
}
function teaWalk(){
 const cups=[['Blue weave',55,50],['Gold weave',55,46]];
 return stage('transfer','Choose Moss’s hiking cup',s=>!s.fixed?'One cup starts hotter. Can you tell which sleeve works better yet?':!s.time?'Both cups now start at 55 °C. Try both sleeves for ten minutes.':'Choose the sleeve that lost less warmth in the fair test.',
 ()=>({fixed:false,time:false}),s=>prop('The walk home',temperatureBench(s.fixed?cups:[['Blue weave',62,49],['Gold weave',48,42]],s.fixed?s.time:true)+
 (s.win?'<strong>☕ Moss is on the trail with warm tea!</strong>':'')),
 s=>!s.fixed?choices('fair',[[0,'Pick the hotter cup'],[1,'Set equal starts'],[2,'Pick the smaller drop']]):!s.time?btn('time','','Walk for ten minutes'):choices('pack',[[0,'Blue weave'],[1,'Gold weave']]),
 (s,a,v)=>{
 if(a==='fair'){if(+v!==1)return miss('The starts were 62 °C and 48 °C. Change only the sleeve to test it fairly.');s.fixed=true}
 if(a==='time'&&s.fixed)s.time=true;
 if(a==='pack'&&s.time){if(+v!==0)return miss('Both started at 55 °C. Which cup stayed warmer?');s.win=true;return win()}
 return {}
 },'Blue lost 5 °C. Gold lost 9 °C. The equal start made that a fair comparison.')
}
