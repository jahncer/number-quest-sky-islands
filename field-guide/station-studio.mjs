import {benchAction,forestPath,gravityBoard,sampleTray,temperatureBench} from './station-instruments.mjs?v=atlas-whole-1';
import {art,assembly,btn,choices,esc,miss,model,prop,say,slot,source,stage,tags,win} from './field-studio-tools.mjs?v=atlas-whole-1';
import {makerSceneMove,makerSceneView} from './maker-scenes.mjs';
const opt=(name,labels)=>choices(name,labels.map((o,i)=>[String(i),o]),null);
const bars=(labels,values,max,unit)=>'<div class="fs-bars">'+values.map((v,i)=>'<div role="img" aria-label="'+esc(labels[i])+': '+v+' '+unit+'" class="fs-bar" style="--height:'+Math.max(2,v/max*100)+'%">'+v+'</div>').join('')+'</div>'+tags(labels.map(t=>t+' · '+unit));
const meter=(pairs)=>'<div class="fs-scale">'+pairs.map(([k,v])=>'<div>'+esc(k)+'<strong>'+esc(v)+'</strong></div>').join('')+'</div>';
const jarLesson=model('Read both sides of a change','Viky weighs one sealed jar before and after swirling. Keep the lid on so the same material stays on the scale.',
 n=>art('jar.webp')+meter([['Before','180 g'],['After',n?'180 g':'?']])+tags(n?['Lid closed','Nothing left']:['Lid closed']),
 [['Swirl and weigh again','The balance weighs the entire jar, lid and contents.'],['Pin the two readings','The pattern is two equal readings even though the material inside moved.']],'The two bars should reach the same height when the whole sealed jar keeps the same mass.');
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
 '<p class="fs-prompt">'+(s.before==null?'Set the before bar from the first reading.':'Set the after bar from the second reading.')+'</p>'+opt('bar',readings.map(x=>x+' g'))+(s.before!=null&&s.after!=null?btn('log','','Seal the graph')+btn('clear','','Reset both bars'):''),
 (s,a,v)=>{if(a==='weigh'&&!s.phase){s.phase=1;return say('First reading pinned. Keep the lid closed.');}
 if(a==='change'&&s.phase===1){s.phase=2;return say('The contents changed. The lid stayed on.');}if(a==='again'&&s.phase===2){s.phase=3;return {};}
 if(a==='spread'&&s.phase===3){s.spread=true;return say('All six markers are still inside the boundary.');}
 if(a==='bar'&&s.spread&&readings[+v]){if(s.before==null)s.before=readings[+v];else s.after=readings[+v];return {};}
 if(a==='clear'){s.before=null;s.after=null;return {};}if(a==='log'&&s.after!=null){return s.before===mass&&s.after===mass?win():miss('Match each bar to its own scale reading. Reset the bars to try again.');}return {};},
 'Both bars stop at '+mass+' g. Each marker stayed inside the sealed boundary.');}
const matter={title:'The Sealed Jar',stops:[jarLesson,jarGuided,graphJar('mission',210,'salt'),graphJar('transfer',260,'ice')]};
function pathJob(kind,title,instruction,route,wrongNodes,legend){
 return stage(kind,title,s=>s.route.length===route.length?'Your route is connected. Send the marker to see where it travels.':instruction+' Tap the next stop on the garden board.',()=>({route:[route[0]],sent:false}),
 s=>prop('Garden network',tags([legend])+forestPath(route,[...new Set([...wrongNodes,...route.slice(1)])],s)),
 s=>s.route.length===route.length?btn('pulse','','Send through my route'):'',
 (s,a,v)=>{const opts=[...new Set([...wrongNodes,...route.slice(1)])];if(a==='node'&&opts[+v]){if(opts[+v]!==route[s.route.length])return miss('Check the visitor at the end of your line. Where can this particular energy or material go next?');s.route.push(opts[+v]);return {};}
 if(a==='pulse'&&s.route.length===route.length){s.sent=true;return win();}return {};},'The route connects '+route.join(' → ')+'. '+legend);}
const garden={title:'The Garden Exchange',stops:[model('Light the plant','Follow a lightning marker for energy and a round marker for matter.',
 n=>tags(n?['ϟ Sun → plant','● Air and water → plant material']:['ϟ Energy','● Matter']),
 [['Send sunlight to the leaf','Light gives the plant energy.'],['Bring in air and water','The matter a plant uses to grow comes chiefly from air and water. The markers do different jobs.']],'The lightning marker tracks energy and the round marker tracks material.'),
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
 opt('claim',['In this trial the bare slope lost more soil.','All planted slopes always lose zero soil.','Both slopes lost equal amounts.']),
 (s,a,v)=>{if(a==='rain'&&[0,1,2].includes(+v)){if(+v!==1)return miss('The rain gauge on the first slope reads '+rain+'. Match it on the second gauge to compare plant cover.');s.rain=rain;return {};}
 if(a==='predict'&&s.rain&&[0,1].includes(+v)){s.pred=+v;return say('Prediction pinned. Run the trial to see what happens.');}if(a==='rainstorm'&&s.pred!=null){s.run=true;return say('The traps hold measured soil. Compare what actually happened.');}
 if(a==='claim'&&s.run)return +v===0?win():miss('Compare the two trap readings from this trial. Keep the claim within what you tested.');return {};},
 s=>'The bare bank trap caught '+baseline+' scoops and the planted bank '+planted+'. Your prediction was '+(s.pred===expected?'confirmed':'different from these observations')+'.');}
const water={title:'The Watershed Window',stops:[model('Zoom from globe to stream','A global water model and a streambank experiment answer different questions.',n=>tags(n?['Globe: fresh vs salt share','Stream: soil carried by runoff']:['100 equal drops = world water']),
 [['Zoom to the streambank','A square of 100 equal drops can stand for a whole planet’s water.'],['Place two traps','At a streambank, traps measure how much soil the rain carries.']],'Use each tool for its own question.'),drops,runoff('mission',4,6,2,false),runoff('transfer',6,8,3,true)]};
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
const sky={title:'The Shadow Observatory',stops:[model('Read the shadow stick','A time stamp belongs to every shadow length. Compare the heights before you describe a pattern.',n=>bars(['Morning','Noon','Later'],n?[7,2,6]:[7,0,0],10,'units'),[['Record two more times','This morning the shadow measured seven.'],['Compare all three','The noon observation measured two and the later shadow measured six.']],'On this day the shortest recorded shadow was at noon.'),shadowCase('guided',[[8,3,7],[9,4,8]]),shadowCase('mission',[[10,4,8],[7,2,6]]),
 model('Move only one thing','Kiwi tests distance using one lamp and a fixed-power switch. Watch what the light meter does.',n=>meter([['Power','fixed'],['Distance',n?'farther':'near'],['Reading',n?'lower':'higher']]),[['Slide the lamp away','The same lamp lights the same detector. Move only the distance.'],['Read the meter','The reading fell after the lamp moved.']],'Distance changes apparent brightness even with fixed output.'),lampCase()]};
function hullTrial(kind,needed,harborLimit){
 const hulls=[['Slim hull',4,1],['Broad hull',7,2],['Braced hull',9,2]];
 return stage(kind,'Test hulls for '+needed+' counters','Give both model hulls the same sheet of foil and the same load. Choose one design to revise for a new delivery.',
 ()=>({load:null,ran:false,design:null}),s=>prop('Model ferry tank','<div class="fs-hull-tank '+(s.ran?'tested':'')+'"><span class="fs-hull slim"><i>▣ ▣</i></span><span class="fs-hull broad"><i>▣ ▣</i></span></div>'+meter([['Trial A · slim',s.ran?'tips under 6':'1 foil sheet'],['Trial B · broad',s.ran?'floats with 6':'1 foil sheet']])+
 tags(['Required: '+needed+' counters','Dock opening: '+harborLimit+' width units'])+(s.ran?source('Bench measurements','Slim holds 4, width 1. Broad holds 7, width 2. Folding braces into the same sheet gives the broad hull room for 9, width 2.'):'')+(s.ran?'<div class="lab-drydock" data-arrived="'+!!s.launched+'">'+hulls.map(([name,capacity,width],i)=>btn('choose',i,name+' · holds '+capacity+' · width '+width,'aria-pressed="'+(s.design===i)+'"')).join('')+'</div>':'' )+(s.attempted?'<p class="fs-callout">'+(s.launched?'The selected hull cleared the dock with its cargo.':hulls[s.design][1]<needed?'The cargo sank the waterline. Try more carrying capacity.':'The hull caught on the narrow opening.')+'</p>':'')),
 s=>s.load==null?opt('load',['4 vs 7 counters','6 vs 6 counters','6 vs 9 counters']):!s.ran?btn('launch','','Run both equal-load tests'):
 btn('commission','','Launch the selected design',s.design==null?'disabled':''),
 (s,a,v)=>{if(a==='load'){if(+v!==1)return miss('Different loads would change a second variable. Give both hulls six counters.');s.load=6;return {};}
 if(a==='launch'&&s.load===6){s.ran=true;return say('Read both trial results and the braced-hull follow-up trial. Choose a hull that fits the new constraints.');}
 if(a==='choose'&&s.ran&&hulls[+v]){s.design=+v;s.attempted=false;return {};}
 if(a==='commission'&&s.design!=null){const h=hulls[s.design];s.attempted=true;if(h[1]<needed)return miss('This hull cannot carry the requested load. Inspect the capacity result.');if(h[2]>harborLimit)return miss('The hull hits the sides of the dock opening. Try a narrower design.');s.launched=true;return win();}return {};},
 s=>hulls[s.design][0]+' carries '+needed+' counters through the dock. The trial kept the foil and comparison load equal.');}
const engineer={title:'The Ferry Test Bench',stops:[model('Make a fair hull test','Viky folds two equally sized sheets. Only hull width changes. Watch the same four counters go into each.',
 n=>meter([['Foil','1 sheet each'],['Load',n?'4 counters each':'empty']]),[['Load the same four','To compare widths, change width but keep the material and load the same.'],['Check the hulls','A useful design must carry the load and fit through the opening.']],'Keep the test conditions equal, then revise the design for the actual job.'),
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
const materials={title:'The Mystery Materials',stops:[model('Try a test that separates two samples','Kiwi sees two white powders. A lens alone can’t separate them. Compare what each does in water.',
 n=>meter([['Salt',n?'dissolves':'white grains'],['White sand',n?'stays solid':'white grains']]),[['Add water to both','Use the same water test for both.'],['Pin the different observations','Salt dissolves here. These sand grains stay solid.']],'A second property can distinguish samples that look alike. Dissolving alone does not show a new substance formed.'),
 detective('guided','salt',['sand','salt']),detective('mission','iron',['aluminum','iron']),detective('transfer','aluminum',['iron','aluminum'])]};
const vectors=['↑','→','↓','←'],dir=['up','right','down','left'];
const positions=['top','right','bottom','left'];
function globe(kind,title,sites){return stage(kind,title,s=>s.arrows.includes(null)?'Aim the arrow at site '+(s.site?'B':'A')+'. Which way would a dropped token fall here?':'Release both tokens. Follow each trail toward the center of Earth.',
 ()=>({arrows:[null,null],site:0,released:false}),s=>prop('Earth · two local horizons',gravityBoard(sites,s.arrows,s.released,s.attempted)+tags(['A: '+positions[sites[0]],'B: '+positions[sites[1]],'● Earth’s center'])+(s.attempted&&!s.released?'<p class="fs-callout">The dashed line is your aim. The gold token fell toward Earth’s center.</p>':'')),
 s=>btn('site','0','Aim at A','aria-pressed="'+(s.site===0)+'"')+btn('site','1','Aim at B','aria-pressed="'+(s.site===1)+'"')+opt('aim',dir.map((d,i)=>vectors[i]+' '+d))+
 btn('release','','Release the two tokens',s.arrows.includes(null)?'disabled':''),
 (s,a,v)=>{if(a==='site'&&[0,1].includes(+v)){s.site=+v;return {};}if(a==='aim'&&dir[+v]){s.attempted=false;s.arrows[s.site]=+v;if(s.arrows[1-s.site]==null)s.site=1-s.site;return {};}
 if(a==='release'&&!s.arrows.includes(null)){s.attempted=true;const bad=sites.findIndex((n,i)=>(n+2)%4!==s.arrows[i]);if(bad>=0){s.site=bad;return miss('At site '+(bad?'B':'A')+', imagine a straight line from the token to the center dot. Aim along it.');}s.released=true;return win();}return {};},'Both tokens move inward from their own surface. Down points toward Earth’s center at each site.');}
const gravity={title:'The Dropped Compass',stops:[model('Find local down','View Earth from space. At its right edge, the center is to the left of your token.',
 n=>cardsGravity(n),[['Release Kiwi’s token','Look from the right-hand surface toward the center.'],['Pin the arrow','The token goes inward, toward the center dot.']],'Local down changes direction on the page when the place changes.'),
 globe('guided','Release opposite tokens',[0,2]),globe('mission','Rotate the compass world',[1,3]),globe('transfer','Launch from new sites',[2,1])]};
function cardsGravity(n){return gravityBoard([1],[n?3:null],n>0)+tags(['● Earth’s center','A: right edge']);}
function tea(kind,title,cups){
 const losses=cups.map(([,a,b])=>a-b),which=losses[0]===losses[1]?-1:losses[0]<losses[1]?0:1;
 return stage(kind,title,s=>!s.time?'Read both starting temperatures, then run the ten-minute timer.':s.bars.includes(null)?'Use the readings to build the cooling bar for '+cups[s.cup][0]+'.':kind==='transfer'?'These cups started at different temperatures. Which cooled less during this trial?':'Choose a sleeve for Moss using both cooling bars.',
 ()=>({time:0,bars:[null,null],cup:0,claim:null}),s=>prop('Moss’s field thermometers',temperatureBench(cups,s.time)+(s.time?'After exactly 10 minutes'+bars(cups.map(c=>c[0]),s.bars.map(x=>x||0),16,'°C lost'):'Start · equal amounts of tea in identical cups in the same room')),
 s=>!s.time?btn('time','','Advance ten minutes'):s.bars.includes(null)?'<p class="fs-prompt">Build the cooling bar for '+cups[s.cup][0]+'. How many degrees did it lose?</p>'+opt('loss',[...new Set([...losses,losses[0]+2])].map(x=>x+' °C')):opt('claim',cups.map(c=>kind==='transfer'?c[0]+' cooled less in this trial':'Recommend '+c[0])),
 (s,a,v)=>{if(a==='time'){s.time=10;return {};}if(a==='loss'&&s.time&&s.bars.includes(null)){const options=[...new Set([...losses,losses[0]+2])],n=options[+v];if(n!==losses[s.cup])return miss('Subtract this cup’s ending reading from its own starting reading.');s.bars[s.cup]=n;s.cup=1;return {};}
 if(a==='claim'&&!s.bars.includes(null)){if(+v!==which)return miss('Find the smaller cooling bar. Different starting temperatures can hide the comparison.');s.claim=+v;return win();}return {};},
 kind==='transfer'?cups[which][0]+' cooled less in ten minutes. The cups started at different temperatures. Test both sleeves at the same starting temperature before choosing a winner.':'In this equal-start test, '+cups[which][0]+' kept more of the tea’s warmth. Its temperature fell fewer degrees.');}
const moss={title:'Moss’s Field Tea',stops:[model('Compare degrees lost','The warmest cup at the end can still have cooled more. Use each cup’s own start and finish.',
 n=>meter([['Cup A',n?'60 → 50 °C':'60 °C'],['Cup B',n?'45 → 40 °C':'45 °C']]),[['Wait ten minutes','Start the same clock for both.'],['Compare the drops','A lost 10 °C. B lost only 5 °C. Even though A ended hotter, B cooled less.']],'Use the smaller temperature drop for the sleeve recommendation.'),
 tea('guided','Test the first two sleeves',[['Wool',50,46],['Paper',50,40]]),tea('mission','Compare two new sleeves',[['Thin felt',54,45],['Layered cloth',54,50]]),
 tea('transfer','Different starting readings',[['Blue weave',62,49],['Gold weave',48,42]])]};
export const scienceStudio={matter,garden,water,sky,engineer,materials,gravity,'guardian-science':moss};
