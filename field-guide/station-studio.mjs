import {supplyDemo,onPan,fromTable,storm,stormDemo,picnic,fairTea} from './station-fieldwork.mjs';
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
const jarGuided=stage('guided','Weigh the sugar jar','Help Viky test whether sugar stays in the closed jar when it disappears from view.',()=>({}),s=>makerSceneView('matter',s).replaceAll('data-act=','data-move=').replaceAll('data-val=','data-value='),()=>'',(s,a,v)=>{
 const result=makerSceneMove('matter',s,a,v)||{};if(result.draft)Object.assign(s,result.draft);
 if(result.answer){s.result=result.answer;return win();}return result.hint?miss(result.hint):say(result.message||'');
},'The closed jar weighed 230 g both times. The dissolved sugar stayed inside.');
function graphJar(kind,mass,material){
 const tool=s=>s.phase===0?benchAction('weigh','','Weigh the closed jar'):s.phase===1?benchAction('change','',material==='ice'?'Warm the sealed ice':'Swirl the sample'):
   s.phase===2?benchAction('again','','Weigh it again'):!s.spread?benchAction('spread','','Spread the six dots in the model'):'';

 const readings=kind==='mission'?[mass,mass+20,mass-20]:[mass-20,mass,mass+20];return stage(kind,'Graph the '+material+' jar',s=>s.phase===0?'Viky needs a record of the whole jar. Start by weighing it with the lid on.':
 s.phase===1?material==='ice'?'Melt the ice. Keep the lid closed. Does the whole jar change mass?':'The salt is already inside the closed jar. Swirl it until the crystals dissolve.':s.phase===2?'The sample looks different. Weigh the same closed jar again.':!s.spread?'Each dot stands for part of the sample. Spread the dots to show how it changed. Does any of it leave?':'Use both scale readings to draw a before-and-after graph for Viky.',
 ()=>({phase:0,before:null,after:null,spread:false}),s=>prop('Sealed sample',art('jar.webp')+meter([['First reading',s.phase?mass+' g':'—'],['Second reading',s.phase>=3?mass+' g':'—']])+
 '<div class="fs-particles '+(s.spread?'spread':'cluster')+'" aria-label="Six model markers inside the sealed jar">'+Array.from({length:6},()=>'<i></i>').join('')+'</div>'+
 bars(['Before','After'],[s.before||0,s.after||0],mass+40,'g')+tool(s)),
 s=>!s.spread?'':s.before!=null&&s.after!=null?btn('log','','Seal the graph')+btn('fix-bar','before','Edit before bar')+btn('fix-bar','after','Edit after bar'):
 '<p class="fs-prompt">'+(s.before==null?'Set the before bar from the first reading.':'Set the after bar from the second reading.')+'</p>'+opt('bar',readings.map(x=>x+' g')),
 (s,a,v)=>{if(a==='weigh'&&!s.phase){s.phase=1;return say('First reading pinned. Keep the lid closed.');}
 if(a==='change'&&s.phase===1){s.phase=2;return say('The contents changed. The lid stayed on.');}if(a==='again'&&s.phase===2){s.phase=3;return {};}
 if(a==='spread'&&s.phase===3){s.spread=true;return say('All six markers are still inside the boundary.');}
 if(a==='bar'&&s.spread&&readings[+v]){if(s.before==null)s.before=readings[+v];else s.after=readings[+v];return {};}
 if(a==='fix-bar'&&['before','after'].includes(v)){s[v]=null;return say('Choose the height of the '+v+' bar.');}if(a==='clear'){s.before=null;s.after=null;return {};}if(a==='log'&&s.after!=null){return s.before===mass&&s.after===mass?win():miss('The '+(s.before!==mass?'before':'after')+' bar differs from its scale reading. Choose Edit to repair that bar.');}return {};},
 'Both bars stop at '+mass+' g. The sample changed inside the sealed jar. Nothing crossed the pan edge.');}
const matter={title:'The Sealed Jar',stops:[jarLesson,jarGuided,graphJar('mission',210,'salt'),supplyDemo,onPan,fromTable,graphJar('transfer',260,'ice')]};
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
}),drops,stormDemo,storm('mission',4,6,2,null),storm('transfer',6,8,3,0)]};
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
function lampCase(reverse=false){
 return stage('transfer','Move a model star',s=>!s.fixed?'Help Viky test distance. Lock the lamp power so only its position can change.':!s.far?'Move the lamp closer. Watch how much light reaches the detector.':'Compare both readings. What changed at the detector?',
 ()=>({fixed:false,distance:reverse?2:1,far:false}),s=>prop('Light bench','<div class="fs-light-bench '+(s.distance===2?'far':'')+'"><span>☀</span><i></i><b>▥</b></div>'+meter([['Lamp power',s.fixed?'Locked · 1 unit':'Unlatched'],['Distance',s.distance+' m'],['Detector',s.distance===1?'80 units':'20 units']])+tags([s.far?'Before · '+(reverse?'20 units':'80 units'):'Record the light',s.distance===1?'Lamp ● — ▣ screen':'Lamp ● — — — ▣ screen'])),
 s=>!s.fixed?btn('lock','','Lock the lamp power'):!s.far?btn('move','',reverse?'Move lamp from 2 m to 1 m':'Move lamp from 1 m to 2 m'):
 opt('explain',['Moving it closer increased lamp power.','Moving it closer gave the detector more light.','The detector got less light.']),
 (s,a,v)=>{if(a==='lock'){s.fixed=true;return {};}if(a==='move'&&s.fixed){s.distance=reverse?1:2;s.far=true;return say('Power stayed put. Look at the detector reading.');}
 if(a==='explain'&&s.far)return +v===1?win():miss('The power was fixed. The experiment changed only distance.');return {};},'At the same output, the distant lamp looked dimmer. Our nearby Sun appears very bright compared with more distant stars.');}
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
}),shadowCase('guided',[[8,3,7],[9,4,8]]),picnic(),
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
}),lampCase(true)]};
function hullTrial(kind,needed,harborLimit){
 const hulls=[['Slim hull',4,1],['Broad hull',7,2],['Braced hull',9,2]];
 const loadOptions=kind==='transfer'?['6 vs 6 counters','6 vs 9 counters','4 vs 7 counters']:['4 vs 7 counters','6 vs 6 counters','6 vs 9 counters'];
 const channel=s=>s.design==null?'':'<div class="wave-channel" data-state="'+(!s.attempted?'ready':s.launched?'clear':hulls[s.design][1]<needed?'sink':'blocked')+'" style="--width:'+hulls[s.design][2]+';--dock:'+harborLimit+'"><img alt="'+hulls[s.design][0]+'" src="./field-guide/ferry.webp"><b>'+needed+' on board</b></div>';
 return stage(kind,'Find a ferry for '+needed+' counters',s=>s.load==null?'Viky needs a supply boat. Choose a fair way to compare two hulls made with equal foil.':!s.ran?'Both test boats carry six counters. Launch them together.':'Now choose the delivery boat. It must carry '+needed+' counters through a gap '+harborLimit+(harborLimit===1?' unit':' units')+' wide.',
 ()=>({load:null,ran:false,design:null}),s=>prop('Model ferry tank','<div class="fs-hull-tank '+(s.ran?'tested':'')+'"><span class="fs-hull slim"><i>▣ ▣</i></span><span class="fs-hull broad"><i>▣ ▣</i></span></div>'+meter([['Trial A · slim',s.ran?'tips under 6':'1 foil sheet'],['Trial B · broad',s.ran?'floats with 6':'1 foil sheet']])+
 (s.ran?tags(['Delivery: '+needed+' counters','Dock width · '+harborLimit]):tags(['Test load: 6 in each boat']))+channel(s)+(s.ran?'<div class="lab-drydock" data-arrived="'+!!s.launched+'">'+hulls.map(([name,capacity,width],i)=>btn('choose',i,name+' · holds '+capacity+' · width '+width,'aria-pressed="'+(s.design===i)+'"')).join('')+'</div>':'' )+(s.attempted?'<p class="fs-callout">'+(s.launched?'The selected hull cleared the dock with its cargo.':hulls[s.design][1]<needed?'The cargo sank the waterline. Try more carrying capacity.':'The hull caught on the narrow opening.')+'</p>':'')),
 s=>s.load==null?opt('load',loadOptions):!s.ran?btn('launch','','Run both equal-load tests'):
 btn('commission','','Launch the selected design',s.design==null?'disabled':''),
 (s,a,v)=>{if(a==='load'){if(loadOptions[+v]!=='6 vs 6 counters')return miss('Different loads would change a second variable. Give both hulls six counters.');s.load=6;return {};}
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
 return stage(kind,'Return the missing label',s=>!s.tests.length?'Viky mixed up two sample jars. Use the lens to see what the mystery sample looks like.':
 s.tests.length<2?'Both samples look alike. Use the chart to choose a test that will tell them apart.':s.pins.length<2?'Pin the lens result and a test that gives different results for the two samples.':'Compare both pins to the chart. Give this jar its label.',
 ()=>({tests:[],pins:[],candidate:null}),s=>prop('Materials lab',sampleTray(s,specimens[target])+
 '<table class="wave-specimens"><tr><th>Label</th><th>Magnet</th><th>Water</th></tr>'+pair.map(k=>'<tr><th>'+k+'</th><td>'+specimens[k].magnet+'</td><td>'+specimens[k].water+'</td></tr>').join('')+'</table>'+
 (!s.tests.includes('look')?benchAction('test','look','Look through the lens'):tests.slice(1).map(t=>benchAction('test',t,'Use '+names[tests.indexOf(t)])).join(''))+
 tags(s.tests.map(t=>names[tests.indexOf(t)]+': '+specimens[target][t]))+tags(s.pins.map(t=>'Pinned: '+specimens[target][t]))),
 s=>s.tests.length<2?'':keysProbe(s),
 (s,a,v)=>{if(a==='test'&&tests.includes(v)){s.tests=[...s.tests.filter(t=>t!==v),v];return say(names[tests.indexOf(v)]+': '+specimens[target][v]+'.');}
 if(a==='pin'&&s.tests.includes(v)){s.pins=s.pins.includes(v)?s.pins.filter(x=>x!==v):[...s.pins.slice(-1),v];return {};}
 if(a==='id'&&pair.includes(v)){s.candidate=v;return {};}if(a==='file'&&s.candidate){
 if(!s.pins.includes('look')||!s.pins.some(t=>specimens[pair[0]][t]!==specimens[pair[1]][t]))return miss('Both candidates match that first observation. Pin the look and a test that gives different results for these two.');
 return s.candidate===target?win():miss('Compare your pinned result with that specimen’s reference row.');}return {};},
 'The sample is '+target+'. Its appearance and your distinguishing test match the reference specimen.');
 function keysProbe(s){return s.tests.map(t=>btn('pin',t,(s.pins.includes(t)?'✓ ':'Pin ')+names[tests.indexOf(t)],'aria-pressed="'+s.pins.includes(t)+'"')).join('')+(s.pins.length===2?choices('id',pair.map(p=>[p,p]),s.candidate)+btn('file','','Label jar',s.candidate==null?'disabled':''):'');}}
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
 detective('guided','sand',['sand','salt']),detective('mission','iron',['aluminum','iron']),detective('mission','salt',['salt','sand']),detective('transfer','aluminum',['iron','aluminum'])]};
const vectors=['↑','→','↓','←'],dir=['up','right','down','left'];
const positions=['top','right','bottom','left'];
function globe(kind,title,sites){return stage(kind,title,s=>s.attempted&&!s.released?'Adjust the missed arrow at '+(s.site?'B':'A')+'. Then drop both parcels again.':s.arrows.includes(null)?'Aim the arrow at site '+(s.site?'B':'A')+'. Which way will the parcel fall toward the ground here?':'Drop the parcels. Do both land where your dashed lines end?',
 ()=>({arrows:[null,null],site:0,released:false}),s=>prop('Earth · two local horizons',gravityBoard(sites,s.arrows,s.released,s.attempted)+tags(['A: '+positions[sites[0]],'B: '+positions[sites[1]],'● Earth’s center'])+(s.attempted&&!s.released?'<p class="fs-callout">Dashed line = your prediction. Green line = the parcel’s fall. Fix the missed delivery.</p>':'')),
 s=>btn('site','0','Aim at A','aria-pressed="'+(s.site===0)+'"')+btn('site','1','Aim at B','aria-pressed="'+(s.site===1)+'"')+opt('aim',dir.map((d,i)=>vectors[i]+' '+d))+
 btn('release','','Drop both parcels',s.arrows.includes(null)?'disabled':''),
 (s,a,v)=>{if(a==='site'&&[0,1].includes(+v)){s.site=+v;return {};}if(a==='aim'&&dir[+v]){s.attempted=false;s.arrows[s.site]=+v;if(s.arrows[1-s.site]==null)s.site=1-s.site;return {};}
 if(a==='release'&&!s.arrows.includes(null)){s.attempted=true;const bad=sites.findIndex((n,i)=>(n+2)%4!==s.arrows[i]);if(bad>=0){s.site=bad;return miss('At site '+(bad?'B':'A')+', imagine a straight line from the parcel to the center dot. Aim along it.');}s.released=true;return win();}return {};},'Both parcels reached the ground! Gravity pulls toward Earth’s center. Down depends on where you stand.');}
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
 const losses=cups.map(([,a,b])=>a-b),amounts=[...new Set([...losses,losses[0]+2])];if(kind==='mission')amounts.reverse();const which=losses[0]===losses[1]?-1:losses[0]<losses[1]?0:1;
 return stage(kind,title,s=>!s.time?'Read both starting temperatures, then run the ten-minute timer.':s.bars.includes(null)?'Use the readings to build the cooling bar for '+cups[s.cup][0]+'.':kind==='transfer'?'These cups started at different temperatures. Which cooled less during this trial?':'Choose a sleeve for Moss using both cooling bars.',
 ()=>({time:0,bars:[null,null],cup:0,claim:null}),s=>prop('Moss’s field thermometers',temperatureBench(cups,s.time)+(s.time?'After exactly 10 minutes'+bars(cups.map(c=>c[0]),s.bars.map(x=>x||0),16,'°C lost'):'Start · equal amounts of tea in identical cups in the same room')),
 s=>!s.time?btn('time','','Advance ten minutes'):s.bars.includes(null)?'<p class="fs-prompt">Build the cooling bar for '+cups[s.cup][0]+'. How many degrees did it lose?</p>'+opt('loss',amounts.map(x=>x+' °C')):opt('claim',cups.map(c=>kind==='transfer'?c[0]+' cooled less in this trial':'Recommend '+c[0])),
 (s,a,v)=>{if(a==='time'){s.time=10;return {};}if(a==='loss'&&s.time&&s.bars.includes(null)){const n=amounts[+v];if(n!==losses[s.cup])return miss(cups[s.cup][0]+' started at '+cups[s.cup][1]+' °C and ended at '+cups[s.cup][2]+' °C. Count the degrees between its two marks.');s.bars[s.cup]=n;s.cup=1;return {};}
 if(a==='claim'&&!s.bars.includes(null)){if(+v!==which)return miss('Find the smaller cooling bar. Different starting temperatures can hide the comparison.');s.claim=+v;return win();}return {};},
 kind==='transfer'?cups[which][0]+' cooled less in ten minutes. The cups started at different temperatures. We still need a fair test for the walk home.':'In this equal-start test, '+cups[which][0]+' kept more of the tea’s warmth. Its temperature fell fewer degrees.');}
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
 fairTea(tea('transfer','Different starting readings',[['Blue weave',62,49],['Gold weave',48,42]]))]};
export const scienceStudio={matter,garden,water,sky,engineer,materials,gravity,'guardian-science':moss};
for (const game of [matter,water,sky,engineer,materials,gravity,moss]) game.saveVersion=3;

// Cues point at the whole action family, never the correct answer.
function focusSteps(game,steps){
 for(const stop of game.stops)if(stop.kind!=='model')stop.nextFocus=s=>{
   const move=steps(s);
   return move?'[data-move="'+move+'"]:not(:disabled)':null
 };
}
focusSteps(engineer,s=>!s.ran?null:s.design==null||s.attempted?'choose':'commission');
focusSteps(materials,s=>s.tests.length<2?'test':s.pins.length<2?'pin':s.candidate?'file':'id');
focusSteps(gravity,s=>s.arrows.includes(null)||s.attempted?'aim':'release');
focusSteps(sky,s=>s.log&&s.log.length<3?'stake':s.pins&&s.pins.length<2&&s.candidate==null?'pick':s.candidate!=null?'pin':null);
focusSteps(matter,s=>s.before!=null&&s.after!=null?'log':null);
