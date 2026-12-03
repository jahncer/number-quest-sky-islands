import {benchAction,forestPath,gravityBoard,sampleTray,temperatureBench} from './station-instruments.mjs?v=atlas-whole-1';
import {art,workedExample,assembly,btn,choices,esc,miss,model,prop,say,slot,source,stage,tags,win} from './field-studio-tools.mjs?v=first-play-3';
import {makerSceneMove,makerSceneView} from './maker-scenes.mjs';
const opt=(name,labels)=>choices(name,labels.map((o,i)=>[String(i),o]),null);
const bars=(labels,values,max,unit)=>'<div class="fs-bars">'+values.map((v,i)=>'<div role="img" aria-label="'+esc(labels[i])+': '+v+' '+unit+'" class="fs-bar" style="--height:'+Math.max(2,v/max*100)+'%">'+v+'</div>').join('')+'</div>'+tags(labels.map(t=>t+' · '+unit));
const meter=(pairs)=>'<div class="fs-scale">'+pairs.map(([k,v])=>'<div>'+esc(k)+'<strong>'+esc(v)+'</strong></div>').join('')+'</div>';
const jarLesson=workedExample({
  title:"Will the jar get lighter?",purpose:"Help Viky check whether anything leaves a sealed jar when its contents change.",
  instrument:graphJar("model",180,"salt"),
  steps:[
    {button:"Weigh Kiwi’s jar",moves:[["weigh"]],
      seen:"The whole jar weighs 180 grams."},
    {button:"Swirl, then weigh it again",moves:[["change"],["again"],["spread"]],
      seen:"The salt spread out. The closed jar still weighs 180 grams."},
    {button:"Mark both readings",moves:[["bar","1"],["bar","1"],["log"]],
      seen:"The two bars reach the same height because nothing left the jar."}
  ],
  result:"A change you can see does not always change the mass.",nextLabel:"Try the sugar jar"
});
const jarGuided=stage('guided','Weigh the sugar jar','Use the actual balance to predict, swirl, weigh again and log what you observe.',()=>({}),s=>makerSceneView('matter',s).replaceAll('data-act=','data-move=').replaceAll('data-val=','data-value='),()=>'',(s,a,v)=>{
 const result=makerSceneMove('matter',s,a,v)||{};if(result.draft)Object.assign(s,result.draft);
 if(result.answer){s.result=result.answer;return win();}return result.hint?miss(result.hint):say(result.message||'');
},'The closed jar weighed 230 g both times. The dissolved sugar stayed inside.');
function graphJar(kind,mass,material){
 const tool=s=>s.phase===0?benchAction('weigh','','Weigh the closed jar'):s.phase===1?benchAction('change','',material==='ice'?'Warm the sealed ice':'Swirl the sample'):
   s.phase===2?benchAction('again','','Weigh it again'):!s.spread?benchAction('spread','','Move the six model particles apart'):'';

 const readings=[mass-20,mass,mass+20];return stage(kind,'Graph the '+material+' jar',s=>s.phase===0?'Viky needs a record of the whole jar. Start by weighing it with the lid on.':
 s.phase===1?'Change what is inside. Keep the lid closed.':s.phase===2?'The sample looks different. Weigh the same closed jar again.':!s.spread?'Move the model particles. Count how many stay inside.':'Set the two graph bars to match the scale readings, then seal your graph.',
 ()=>({phase:0,before:null,after:null,spread:false}),s=>prop('Sealed sample',art('jar.webp')+meter([['First reading',s.phase?mass+' g':'—'],['Second reading',s.phase>=3?mass+' g':'—']])+
 '<div class="fs-particles '+(s.spread?'spread':'cluster')+'" aria-label="Six model markers inside the sealed jar">'+Array.from({length:6},()=>'<i></i>').join('')+'</div>'+
 bars(['Before','After'],[s.before||0,s.after||0],mass+40,'g')+tool(s)),
 s=>!s.spread?'':
 '<p class="fs-prompt">'+(s.before==null?'Set the before bar from the first reading.':'Set the after bar from the second reading.')+'</p>'+opt('bar',readings.map(x=>x+' g'))+(s.before!=null&&s.after!=null?btn('log','','Seal the graph')+btn('fix-bar','before','Edit before bar')+btn('fix-bar','after','Edit after bar')+btn('clear','','Reset both bars'):''),
 (s,a,v)=>{if(a==='weigh'&&!s.phase){s.phase=1;return say('First reading pinned. Keep the lid closed.');}
 if(a==='change'&&s.phase===1){s.phase=2;return say('The contents changed. The lid stayed on.');}if(a==='again'&&s.phase===2){s.phase=3;return {};}
 if(a==='spread'&&s.phase===3){s.spread=true;return say('All six markers are still inside the boundary.');}
 if(a==='bar'&&s.spread&&readings[+v]){if(s.before==null)s.before=readings[+v];else s.after=readings[+v];return {};}
 if(a==='fix-bar'&&['before','after'].includes(v)){s[v]=null;return say('Choose the height of the '+v+' bar.');}if(a==='clear'){s.before=null;s.after=null;return {};}if(a==='log'&&s.after!=null){return s.before===mass&&s.after===mass?win():miss('The '+(s.before!==mass?'before':'after')+' bar differs from its scale reading. Tap that reading below the graph to repair it.');}return {};},
 'Both bars stop at '+mass+' g. Each marker stayed inside the sealed boundary.');}
const matter={title:'The Sealed Jar',stops:[jarLesson,jarGuided,graphJar('mission',210,'salt'),graphJar('transfer',260,'ice')]};
function pathJob(kind,title,instruction,route,wrongNodes,legend){
 return stage(kind,title,s=>s.route.length===route.length?'Your route is connected. Send the marker to see where it travels.':instruction+' Tap the next stop on the garden board.',()=>({route:[route[0]],sent:false}),
 s=>prop('Garden network',tags([legend])+forestPath(route,[...new Set([...wrongNodes,...route.slice(1)])],s)),
 s=>s.route.length===route.length?btn('pulse','','Send through my route'):'',
 (s,a,v)=>{const opts=[...new Set([...wrongNodes,...route.slice(1)])];if(a==='node'&&opts[+v]){if(opts[+v]!==route[s.route.length]){
    if(route[0]==='Sunlight')return miss(s.route.length===1?'The soil cannot use sunlight to make food. Which living thing on this board can?':'The grass used sunlight to make food. Which animal eats the grass?');
    if(route[0]==='Fallen leaf')return miss(s.route.length===1?'A rabbit and a ray of sunlight cannot break down this dead leaf. Look for an organism that feeds on remains.':'The leaf has broken down. Where can its material enter the garden again?');
    return miss(s.route.length===1?'Follow material from the air into the part of the plant that takes in carbon dioxide.':'The leaf has taken in carbon. Which growing part can use that material?');
   }s.route.push(opts[+v]);return {};}
 if(a==='pulse'&&s.route.length===route.length){s.sent=true;return win();}return {};},'The route connects '+route.join(' → ')+'. '+legend);}
const garden={title:'The Garden Exchange',stops:[workedExample({
  title:"Who gets the sunlight?",purpose:"Viky is following energy through a garden. Help Kiwi send sunlight to the leaf that uses it.",
  instrument:pathJob("model","Follow the sunlight","",["Sunlight","Grass"],["Soil"],"Sunlight gives plants energy"),
  steps:[
    {button:"Send the energy to the grass",moves:[["node","1"],["pulse"]],
      seen:"The light reaches the grass. A rabbit could get some of that energy by eating the grass."}
  ],
  result:"Plants use sunlight to grow. Follow what eats the plant next.",nextLabel:"Feed the rabbit"
}),
 pathJob('guided','Feed the rabbit','Build a path for energy from sunlight to a rabbit that eats grass.',['Sunlight','Grass','Rabbit'],['Soil'],'ϟ Energy from sunlight'),
 pathJob('mission','Build new plant material','Trace carbon-containing matter from the air, through a leaf, into a growing stem. Water also supplies matter.',['Carbon dioxide in air','Leaf','New stem'],['Sunlight','Rabbit'],'● Matter from air and water'),
 pathJob('transfer','Return matter to the garden','Trace the matter in a fallen leaf. Fungi break down remains and materials move back into the environment.',['Fallen leaf','Decomposers','Soil and air'],['Sunlight','Living rabbit'],'● Matter cycles as remains break down')]};
const drops=stage('guided','Fill a hundred-drop globe','In this rounded water model, 3 of 100 equal drops represent freshwater. Mark that small share and leave the rest saltwater.',
 ()=>({n:0}),s=>prop('Global water model','<div class="fs-droplets" aria-label="'+s.n+' fresh of 100">'+Array.from({length:100},(_,i)=>'<i class="'+(i<s.n?'fresh':'')+'"></i>').join('')+'</div>'+meter([['Fresh',s.n],['Salt',100-s.n]])),
 s=>btn('add','','Move one to fresh')+btn('remove','','Move one back')+btn('confirm','','Check the globe'),(s,a)=>{if(a==='add')s.n=Math.min(100,s.n+1);if(a==='remove')s.n=Math.max(0,s.n-1);if(a==='confirm')return s.n===3?win():miss('Use the reference: about three of the hundred equal drops are fresh.');return {};},'Three drops represent freshwater in this rounded global model. Now zoom into one streambank.');
function runoff(kind,rain,baseline,planted,reverse){
 const pairs=reverse?['Planted','Bare']:['Bare','Planted'],expected=reverse?1:0;
 return stage(kind,'Set two sediment traps',s=>s.rain==null?'Which bank holds soil better? Give the two banks the same rain.':s.pred==null?'Before it rains, choose the trap you think will fill with more soil.':!s.run?'Open the rain gate and watch both traps.':'Read the two traps. Pick the claim the soil measurements support.',
 ()=>({rain:null,pred:null,run:false,claim:null}),s=>prop('Two model streambanks','<div class="fs-bankbench '+(s.run?'raining':'')+'">'+pairs.map(label=>'<div class="fs-bank '+(label==='Bare'?'bare':'planted')+'"><i></i><b>'+label+'</b><small>▱ Sediment trap</small></div>').join('')+'</div>'+tags(pairs.map((x,i)=>x+' slope · '+(i===0?rain+' rain units':s.rain==null?'rain unset':s.rain+' rain units')))+
 (s.run?bars(pairs,reverse?[planted,baseline]:[baseline,planted],baseline+2,'soil scoops'):tags(['Trap A ◡','Trap B ◡']))+
 (s.rain==null?'<b>Set the second rain gauge</b>'+opt('rain',[rain-1+' units',rain+' units',rain+2+' units']):s.pred==null?'<b>Predict the fuller trap</b>'+opt('predict',pairs.map(p=>p+' trap')):!s.run?benchAction('rainstorm','','Release the rain'):'')),
 s=>s.rain==null||s.pred==null||!s.run?'':
 opt('claim',reverse?['The bare trap caught '+(baseline-planted)+' more scoops.','The planted trap caught '+(baseline-planted)+' more scoops.','Both traps caught the same amount.']:['The bare bank lost more soil in this trial.','The planted bank lost more soil in this trial.','The traps held the same amount.']),
 (s,a,v)=>{if(a==='rain'&&[0,1,2].includes(+v)){if(+v!==1)return miss('The rain gauge on the first slope reads '+rain+'. Match it on the second gauge to compare plant cover.');s.rain=rain;return {};}
 if(a==='predict'&&s.rain&&[0,1].includes(+v)){s.pred=+v;return say('Prediction pinned. Run the trial to see what happens.');}if(a==='rainstorm'&&s.pred!=null){s.run=true;return say('The traps hold measured soil. Compare what actually happened.');}
 if(a==='claim'&&s.run)return +v===0?win():miss('Compare the two trap readings from this trial. Keep the claim within what you tested.');return {};},
 s=>'The bare bank trap caught '+baseline+' scoops and the planted bank '+planted+'. Your prediction was '+(s.pred===expected?'confirmed':'different from these observations')+'.');}
const water={title:'The Watershed Window',stops:[workedExample({
  title:"How much fresh water is there?",purpose:"Viky’s globe has 100 equal drops. Each drop stands for one part out of a hundred.",
  instrument:drops,
  steps:[
    {button:"Move one drop to fresh water",moves:[["add"]],
      seen:"One marked drop is 1 out of 100."},
    {button:"Mark two more fresh drops",moves:[["add"],["add"],["confirm"]],
      seen:"Three marked drops are fresh water. The other 97 represent salt water."}
  ],
  result:"Counting equal parts lets Viky show a very small share of all the water on Earth.",nextLabel:"Build the globe with Viky"
}),drops,runoff('mission',4,6,2,false),runoff('transfer',6,8,3,true)]};
function shadowCase(kind,readings){
 const job=assembly({kind,title:'Compare two shadow logs',board:'Observatory shadow graph',instruction:'Compare the same upright stick at the same three times on two clear days. Mark the shortest sampled shadow on each graph.',
 visual:s=>readings.map((row,i)=>'<b>Day '+(i+1)+'</b><div class="lab-shadow-row">'+row.map((length,j)=>{
  const time=['Morning','Near midday','Afternoon'][j], pinned=s.pins[i]===j,aim=s.step===i && s.candidate===j;
  return '<button type="button" data-move="pick" data-value="'+j+'" aria-label="'+time+', '+length+' units" aria-pressed="'+(pinned||aim)+'" '+(s.step===i?'':'disabled')+'><i style="--length:'+length/12*90+'%" aria-hidden="true"></i><b>'+length+'</b>'+time+'</button>';
 }).join('')+'</div>').join(''),
 steps:readings.map((row,i)=>slot('Day '+(i+1),'Pin the shortest reading from this day.',row.map(n=>n+' units'),row.indexOf(Math.min(...row)),'Compare all three bars for this day.')).concat(
 slot('Finding','What do these observations support?',['The shortest measured shadow was near midday on both days.','Every place has exactly these lengths every day.'],0,'Use only what these two sets of measurements show.')),submit:'File the sky log',reward:'The two sampled days share a pattern. A new place or time calls for new observations.'});
 const finalChoices=job.controls;
 job.controls=s=>s.step>=readings.length?finalChoices(s):btn('pin','','Pin this shadow',s.candidate==null?'disabled':'');
 job.instruction=s=>s.step<readings.length?'Tap the shortest shadow on day '+(s.step+1)+', then pin it to your log.':'Use both pins to report the pattern that repeated.';
 return job;}
function lampCase(){
 return stage('transfer','Move a model star','Keep the lamp at the same power. Move it farther from the screen, then use the readings to explain what distance can change.',
 ()=>({fixed:false,distance:1,far:false}),s=>prop('Light bench','<div class="fs-light-bench '+(s.distance===2?'far':'')+'"><span>☀</span><i></i><b>▥</b></div>'+meter([['Lamp power',s.fixed?'Locked · 1 unit':'Unlatched'],['Distance',s.distance+' m'],['Detector',s.distance===1?'80 units':'20 units']])+tags([s.distance===1?'Lamp ● — ▣ screen':'Lamp ● — — — ▣ screen'])),
 s=>!s.fixed?btn('lock','','Lock the lamp power'):!s.far?btn('move','','Move lamp from 1 m to 2 m'):
 opt('explain',['The farther lamp appears dimmer at the detector.','The farther lamp started making less light.','All stars make equal amounts of light.']),
 (s,a,v)=>{if(a==='lock'){s.fixed=true;return {};}if(a==='move'&&s.fixed){s.distance=2;s.far=true;return say('Power stayed put. Look at the detector reading.');}
 if(a==='explain'&&s.far)return +v===0?win():miss('The power was fixed. The experiment changed only distance.');return {};},'At the same output, the distant lamp looked dimmer. Our nearby Sun appears very bright compared with more distant stars.');}
const sky={title:'The Shadow Observatory',stops:[workedExample({
  title:"When was the shadow shortest?",purpose:"Help Viky read a shadow log. Shorter bars mean shorter shadows.",
  instrument:shadowCase("model",[[7,2,6],[9,3,8]]),
  steps:[
    {button:"Mark the shortest shadow on day one",moves:[["pick","1"],["pin"]],
      seen:"At two units, the near-midday shadow is shorter than seven or six."},
    {button:"Check the second day",moves:[["pick","1"],["pin"]],
      seen:"The shortest reading is near midday again. Two observations support a pattern."}
  ],
  result:"A pattern describes the times measured. Another day still needs its own observations.",nextLabel:"Read two new shadow logs"
}),shadowCase('guided',[[8,3,7],[9,4,8]]),shadowCase('mission',[[10,4,8],[7,2,6]]),
 workedExample({
  title:"What makes the light look dimmer?",purpose:"Help Kiwi test distance. Keep the same lamp and detector for both readings.",
  instrument:lampCase(),
  steps:[
    {button:"Lock Kiwi’s lamp power",moves:[["lock"]],
      seen:"At one meter, the detector reads 80 units."},
    {button:"Move the lamp farther away",moves:[["move"]],
      seen:"At two meters the reading falls to 20. Only distance changed."}
  ],
  result:"A controlled comparison helps Viky tell which change affected the detector.",nextLabel:"Try the light bench"
}),lampCase()]};
function hullTrial(kind,needed,harborLimit){
 const hulls=[['Slim hull',4,1],['Broad hull',7,2],['Braced hull',9,2]];
 return stage(kind,'Find a ferry for '+needed+' counters',s=>s.load==null?'First, run a fair test. Put six counters in each hull and compare what floats.':!s.ran?'Both test boats carry six counters. Launch them together.':'Now choose the delivery boat. It must carry '+needed+' counters through a dock '+harborLimit+' width units wide.',
 ()=>({load:null,ran:false,design:null}),s=>prop('Model ferry tank','<div class="fs-hull-tank '+(s.ran?'tested':'')+'"><span class="fs-hull slim"><i>▣ ▣</i></span><span class="fs-hull broad"><i>▣ ▣</i></span></div>'+meter([['Trial A · slim',s.ran?'tips under 6':'1 foil sheet'],['Trial B · broad',s.ran?'floats with 6':'1 foil sheet']])+
 (s.ran?tags(['Delivery: '+needed+' counters','Dock opening: '+harborLimit+' width units']):tags(['Test load: 6 in each boat']))+(s.ran?source('Bench measurements','Slim holds 4, width 1. Broad holds 7, width 2. Folding braces into the same sheet gives the broad hull room for 9, width 2.'):'')+(s.ran?'<div class="lab-drydock" data-arrived="'+!!s.launched+'">'+hulls.map(([name,capacity,width],i)=>btn('choose',i,name+' · holds '+capacity+' · width '+width,'aria-pressed="'+(s.design===i)+'"')).join('')+'</div>':'' )+(s.attempted?'<p class="fs-callout">'+(s.launched?'The selected hull cleared the dock with its cargo.':hulls[s.design][1]<needed?'The cargo sank the waterline. Try more carrying capacity.':'The hull caught on the narrow opening.')+'</p>':'')),
 s=>s.load==null?opt('load',['4 vs 7 counters','6 vs 6 counters','6 vs 9 counters']):!s.ran?btn('launch','','Run both equal-load tests'):
 btn('commission','','Launch the selected design',s.design==null?'disabled':''),
 (s,a,v)=>{if(a==='load'){if(+v!==1)return miss('Different loads would change a second variable. Give both hulls six counters.');s.load=6;return {};}
 if(a==='launch'&&s.load===6){s.ran=true;return say('Read both trial results and the braced-hull follow-up trial. Choose a hull that fits the new constraints.');}
 if(a==='choose'&&s.ran&&hulls[+v]){s.design=+v;s.attempted=false;return {};}
 if(a==='commission'&&s.design!=null){const h=hulls[s.design];s.attempted=true;if(h[1]<needed)return miss('This hull cannot carry the requested load. Inspect the capacity result.');if(h[2]>harborLimit)return miss('The hull hits the sides of the dock opening. Try a narrower design.');s.launched=true;return win();}return {};},
 s=>hulls[s.design][0]+' carries '+needed+' counters through the dock. The trial kept the foil and comparison load equal.');}
const engineer={title:'The Ferry Test Bench',stops:[workedExample({
  title:"Which hull stays afloat?",purpose:"Viky needs to choose a ferry hull. First test both hulls with equal loads so the comparison is fair.",
  instrument:hullTrial("model",7,2),
  steps:[
    {button:"Put six counters in each hull",moves:[["load","1"]],
      seen:"The same amount of foil and the same load make the comparison fair."},
    {button:"Float the two test hulls",moves:[["launch"]],
      seen:"With six counters the slim hull tips and the broad hull floats."},
    {button:"Send the seven-counter delivery",moves:[["choose","1"],["commission"]],
      seen:"The broad hull can carry seven and fits the two-unit opening."}
  ],
  result:"The trial tells you what each boat can carry. The delivery tells you what the boat has to do.",nextLabel:"Choose a boat for a different dock"
}),
 hullTrial('guided',4,1),hullTrial('mission',6,2),hullTrial('transfer',8,2)]};
const specimens={
 iron:{look:'Gray and shiny',magnet:'Moves toward magnet',water:'Stays solid'},
 aluminum:{look:'Gray and shiny',magnet:'Stays still',water:'Stays solid'},
 salt:{look:'Small white grains',magnet:'Stays still',water:'Dissolves'},
 sand:{look:'Small white grains',magnet:'Stays still',water:'Stays solid'}
};
function detective(kind,target,pair){
 const tests=['look','magnet','water'],names=['Lens','Magnet','Water cup'];
 return stage(kind,'Identify the mystery sample','Start with the lens. Select another tool that separates the two lookalikes. Pin both observations to identify the sample.',
 ()=>({tests:[],pins:[],candidate:null}),s=>prop('Materials lab',sampleTray(s,specimens[target])+
 '<details class="lab-catalog"><summary>Compare the two reference specimens</summary>'+pair.map(k=>source(k,specimens[k].look+' · '+specimens[k].magnet+' · '+specimens[k].water)).join('')+'</details>'+
 (!s.tests.includes('look')?benchAction('test','look','Look through the lens'):tests.slice(1).map(t=>benchAction('test',t,'Use '+names[tests.indexOf(t)])).join(''))+
 tags(s.tests.map(t=>names[tests.indexOf(t)]+': '+specimens[target][t]))+tags(s.pins.map(t=>'Pinned: '+specimens[target][t]))),
 s=>!s.tests.includes('look')?'':keysProbe(s),
 (s,a,v)=>{if(a==='test'&&tests.includes(v)){if(!s.tests.includes(v))s.tests.push(v);return say(names[tests.indexOf(v)]+': '+specimens[target][v]+'.');}
 if(a==='pin'&&s.tests.includes(v)){s.pins=s.pins.includes(v)?s.pins.filter(x=>x!==v):[...s.pins,v];return {};}
 if(a==='id'&&pair.includes(v)){s.candidate=v;return {};}if(a==='file'&&s.candidate){
 if(!s.pins.includes('look')||!s.pins.some(t=>specimens[pair[0]][t]!==specimens[pair[1]][t]))return miss('Both candidates match that first observation. Pin the look and a test that gives different results for these two.');
 return s.candidate===target?win():miss('Compare your pinned result with that specimen’s reference row.');}return {};},
 'The sample is '+target+'. Its appearance and your distinguishing test match the reference specimen.');
 function keysProbe(s){return '<p class="fs-prompt">Test, then pin the two observations that identify the sample.</p>'+
 s.tests.map(t=>btn('pin',t,'Pin '+names[tests.indexOf(t)]+' result','aria-pressed="'+s.pins.includes(t)+'"')).join('')+choices('id',pair.map(p=>[p,p]),s.candidate)+btn('file','','File identification',s.candidate==null?'disabled':'');}}
const materials={title:'The Mystery Materials',stops:[workedExample({
  title:"Which powder is in the cup?",purpose:"The labels fell off two sample jars. Help Viky tell salt from sand using a test.",
  instrument:detective("model","salt",["sand","salt"]),
  steps:[
    {button:"Inspect the grains with Kiwi",moves:[["test","look"],["pin","look"]],
      seen:"Under the lens both samples look like small white grains."},
    {button:"Try the water cup",moves:[["test","water"],["pin","water"]],
      seen:"This sample dissolves. Salt dissolves in water and sand stays solid."}
  ],
  result:"A useful test gives the two possibilities different results.",nextLabel:"Identify the next sample"
}),
 detective('guided','salt',['sand','salt']),detective('mission','iron',['aluminum','iron']),detective('transfer','aluminum',['iron','aluminum'])]};
const vectors=['↑','→','↓','←'],dir=['up','right','down','left'];
const positions=['top','right','bottom','left'];
function globe(kind,title,sites){return stage(kind,title,s=>s.arrows.includes(null)?'Aim the arrow at site '+(s.site?'B':'A')+'. Which way would a dropped token fall here?':'Release both tokens. Follow each trail toward the center of Earth.',
 ()=>({arrows:[null,null],site:0,released:false}),s=>prop('Earth · two local horizons',gravityBoard(sites,s.arrows,s.released,s.attempted)+tags(['A: '+positions[sites[0]],'B: '+positions[sites[1]],'● Earth’s center'])+(s.attempted&&!s.released?'<p class="fs-callout">The dashed line is your aim. The gold token fell toward Earth’s center.</p>':'')),
 s=>btn('site','0','Aim at A','aria-pressed="'+(s.site===0)+'"')+btn('site','1','Aim at B','aria-pressed="'+(s.site===1)+'"')+opt('aim',dir.map((d,i)=>vectors[i]+' '+d))+
 btn('release','','Release the two tokens',s.arrows.includes(null)?'disabled':''),
 (s,a,v)=>{if(a==='site'&&[0,1].includes(+v)){s.site=+v;return {};}if(a==='aim'&&dir[+v]){s.attempted=false;s.arrows[s.site]=+v;if(s.arrows[1-s.site]==null)s.site=1-s.site;return {};}
 if(a==='release'&&!s.arrows.includes(null)){s.attempted=true;const bad=sites.findIndex((n,i)=>(n+2)%4!==s.arrows[i]);if(bad>=0){s.site=bad;return miss('At site '+(bad?'B':'A')+', imagine a straight line from the token to the center dot. Aim along it.');}s.released=true;return win();}return {};},'Both tokens move inward from their own surface. Down points toward Earth’s center at each site.');}
const gravity={title:'The Dropped Compass',stops:[workedExample({
  title:"Where will both tokens fall?",purpose:"Viky needs a gravity compass that works from either side of Earth. Find the center dot first.",
  instrument:globe("model","Kiwi’s launch sites",[1,3]),
  steps:[
    {button:"Aim the right-hand token inward",moves:[["aim","3"]],
      seen:"From the right edge, left points toward the center."},
    {button:"Aim the other token and release both",moves:[["aim","1"],["release"]],
      seen:"From the left edge, right points inward. Both tokens fall toward the same center."}
  ],
  result:"Down changes direction on the page as the launch site changes.",nextLabel:"Take the launch controls"
}),
 globe('guided','Release opposite tokens',[0,2]),globe('mission','Rotate the compass world',[1,3]),globe('transfer','Launch from new sites',[2,1])]};
function tea(kind,title,cups){
 const losses=cups.map(([,a,b])=>a-b),which=losses[0]===losses[1]?-1:losses[0]<losses[1]?0:1;
 return stage(kind,title,s=>!s.time?'Read both starting temperatures, then run the ten-minute timer.':s.bars.includes(null)?'Use the readings to build the cooling bar for '+cups[s.cup][0]+'.':kind==='transfer'?'These cups started at different temperatures. Which cooled less during this trial?':'Choose a sleeve for Moss using both cooling bars.',
 ()=>({time:0,bars:[null,null],cup:0,claim:null}),s=>prop('Moss’s field thermometers',temperatureBench(cups,s.time)+(s.time?'After exactly 10 minutes'+bars(cups.map(c=>c[0]),s.bars.map(x=>x||0),16,'°C lost'):'Start · equal amounts of tea in identical cups in the same room')),
 s=>!s.time?btn('time','','Advance ten minutes'):s.bars.includes(null)?'<p class="fs-prompt">Build the cooling bar for '+cups[s.cup][0]+'. How many degrees did it lose?</p>'+opt('loss',[...new Set([...losses,losses[0]+2])].map(x=>x+' °C')):opt('claim',cups.map(c=>kind==='transfer'?c[0]+' cooled less in this trial':'Recommend '+c[0])),
 (s,a,v)=>{if(a==='time'){s.time=10;return {};}if(a==='loss'&&s.time&&s.bars.includes(null)){const options=[...new Set([...losses,losses[0]+2])],n=options[+v];if(n!==losses[s.cup])return miss(cups[s.cup][0]+' started at '+cups[s.cup][1]+' °C and ended at '+cups[s.cup][2]+' °C. Count the degrees between its two marks.');s.bars[s.cup]=n;s.cup=1;return {};}
 if(a==='claim'&&!s.bars.includes(null)){if(+v!==which)return miss('Find the smaller cooling bar. Different starting temperatures can hide the comparison.');s.claim=+v;return win();}return {};},
 kind==='transfer'?cups[which][0]+' cooled less in ten minutes. The cups started at different temperatures. Test both sleeves at the same starting temperature before choosing a winner.':'In this equal-start test, '+cups[which][0]+' kept more of the tea’s warmth. Its temperature fell fewer degrees.');}
const moss={title:'Moss’s Field Tea',stops:[workedExample({
  title:"Which cup cooled less?",purpose:"Moss wants to keep tea warm. Help Viky compare how far each thermometer falls.",
  instrument:tea("model","Kiwi’s two cups",[["Cup A",60,50],["Cup B",45,40]]),
  steps:[
    {button:"Start the ten-minute timer",moves:[["time"]],
      seen:"Cup A falls from 60 to 50. Cup B falls from 45 to 40."},
    {button:"Measure both drops",moves:[["loss","0"],["loss","1"]],
      seen:"60 minus 50 is 10 degrees. 45 minus 40 is 5 degrees. B’s temperature dropped less even though A ended hotter."}
  ],
  result:"Compare the temperature changes over the same time. Use equal starting temperatures to compare sleeves fairly.",nextLabel:"Test Moss’s first two sleeves"
}),
 tea('guided','Test the first two sleeves',[['Wool',50,46],['Paper',50,40]]),tea('mission','Compare two new sleeves',[['Thin felt',54,45],['Layered cloth',54,50]]),
 tea('transfer','Different starting readings',[['Blue weave',62,49],['Gold weave',48,42]])]};
export const scienceStudio={matter,garden,water,sky,engineer,materials,gravity,'guardian-science':moss};
