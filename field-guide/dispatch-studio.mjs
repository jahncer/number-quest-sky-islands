import {dispatchTicket,printedLetter,searchChart,storyBookmarks} from './dispatch-scenes.mjs?v=atlas-reading-1';
import { evidenceDraft as assembly } from "./evidence-draft.mjs";
import { evidenceBench, onInstrument } from "./humanities-bench.mjs?v=first-play-3";
import {workedExample,btn,choices,esc,miss,model,prop,say,slot,source,stage,tags,win} from './field-studio-tools.mjs?v=first-play-3';
const slip=(name,text)=>source(name,text);
const sourceFolder=(s,records)=>s.delivered?'<details class="mi-records"><summary>Read the source again</summary>'+records+'</details>':records;
const cards=(items)=>'<div class="fs-strip">'+items.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>';
function harborCard(label,detail,artFile){
 return '<div class="fs-harbor-card"><img src="./field-guide/'+esc(artFile)+'" alt=""><small>'+esc(label)+'</small><b>'+esc(detail)+'</b></div>';
}
function tracker(s,begin,end,object){
 return '<div class="fs-track" role="group" aria-label="Tracker’s before and after panels">'+harborCard('First prints',s.pins.length?begin:'Unstamped','prints.webp')+
 '<span aria-hidden="true" class="fs-track-arrow">➜</span>'+harborCard('Last prints',s.pins.length>1?end:'Unstamped',s.pins.length>1?({mailbag:'satchel.webp',parcel:'parcel.webp',glove:'glove.webp'})[object]:'prints.webp')+'</div>';
}
function trail(kind,object,begin,end,notes,viewpoint){
 return evidenceBench({kind,title:'Track the '+object,instruction:'Read the scene. Stamp the start and finish of the trail, then choose a line the person who walked it could tell.',
  board:'Tracker’s board',tool:{name:'Trail card',place:'Stamp the trail card',hint:'Choose a detail and stamp it on the trail card. You can also drag it there.'},visual:s=>tracker(s,begin,end,object)+sourceFolder(s,slip('Scene from the dock',notes))+(s.delivered?slip('Witness statement',viewpoint[s.pins[2]]):''),
  steps:[slot('First print','Where did the trail start?',[end,'Bell tower',begin],2,'Follow the first marks in the passage.'),
    slot('Last print','Where was the '+object+' found?',[end,begin,'Bell tower'],0,'The marks show the journey; the object shows its endpoint.'),
    slot('Witness line','Which line could the walker report from their own experience?',viewpoint,1,'A witness can describe what they saw or did. A hidden thought in someone else’s head needs other evidence.')],
  submit:'Stamp the route',reward:'Viky follows the stamped trail from '+begin+' to '+end+'. The eyewitness line travels with the '+object+'.'});
}
const dispatch={title:'Wet Footprints at the Dock',stops:[workedExample({
  title:"Where did the glove go?",purpose:"Help Viky track a missing glove. Marks on the dock show a journey. The glove shows where it ended.",
  instrument:trail("model","glove","Steps","Blue door","Wet prints start at the steps and lead to a blue door. A glove hangs on its handle.",["I read the pilot’s mind.","I followed the prints to the door.","Nobody was there."]),
  steps:[
    {button:"Stamp the first wet print",moves:[["pick","2"],["pin"]],
      seen:"The first print gives Kiwi a starting point at the steps."},
    {button:"Stamp where the glove hangs",moves:[["pick","0"],["pin"]],
      seen:"The two stamps show a route. The glove by itself would only tell you the end."}
  ],
  result:"Use the trail to put the beginning and ending in order.",nextLabel:"Track the missing mailbag"
}),
 trail('guided','mailbag','Rainy dock','Little roof','Prints led from the rainy dock to the little roof. A dry mailbag and a dripping glove lay together there.',['The pilot secretly wished for sun.','I carried the bag from the dock to the little roof.','Nobody else ever stood on the dock.']),
 trail('transfer','parcel','Ferry steps','Lamp shed','Sand from the ferry steps made a trail across the planks. The last sandy print lay by a ribbon-wrapped parcel in the lamp shed.',['The keeper thought the parcel was heavy.','I left a sandy print beside the parcel in the shed.','I knew what every passenger was thinking.'])]};
// The cargo, pennants and signal line visibly carry out the meaning the player ran.
function signalRig(base,s,kind){
 const preview=s.tested;
 const exampleUnties=base==='tie'&&kind==='model';
 const state=preview==null?'idle':exampleUnties?(preview===1?'0':'1'):String(preview);
 const action=base==='pack'?'<i class="hs-crate"></i><img src="./field-guide/parcel.webp" alt="">':
  base==='tie'?'<i class="hs-rope"></i><i class="hs-knot"></i>':'<i class="hs-flag hs-red"></i><i class="hs-flag hs-green"></i>';
 return '<div class="hs-signal-rig hs-'+base+'" data-signal="'+state+'" aria-hidden="true">'+action+'</div>';
}
function wordMachine(kind,base,options,pre,meaning,scenes,answer){
 return stage(kind,'Restore the '+base+' signal','Fit a prefix to the signal word. Then direct the crew to act out its meaning.',()=>({prefix:null,joined:false,scene:null}),
  s=>prop('Signal lantern',signalRig(base,s,kind)+'<div class="fs-signal-lamp '+(s.joined?'lit':'')+'"><i></i></div>'+slip('Crew order',meaning)+cards([s.prefix??'Choose a prefix',base])+(s.joined?tags(['Signal sent: '+s.prefix.replace('-','')+base]):'')+(s.scene===null?'':tags([scenes[s.scene]]))),
  s=>s.joined?btn('change-prefix','','Change the signal word')+choices('scene',scenes.map((n,i)=>[String(i),n]),s.scene)+btn('signal','','Run this signal',s.scene==null?'disabled':''):
   choices('prefix',options.map(x=>[x,x]),s.prefix)+btn('join','','Join the word pieces',s.prefix==null?'disabled':''),
  (s,a,v)=>{if(a==='change-prefix'){s.joined=false;s.scene=null;return {};}if(a==='prefix'&&options.includes(v)&&!s.joined){s.prefix=v;return {};}
   if(a==='join'&&s.prefix){s.joined=true;return say('The lamp spells '+s.prefix.replace('-','')+base+'. Choose what the crew should do.');}
   if(a==='scene'&&s.joined&&scenes[+v]){s.scene=+v;return {};}
   if(a==='signal'&&s.joined&&s.scene!=null){
    const effects=base==='pack'?{'re-':0,'mis-':1,'un-':2}:base==='read'?{'re-':0,'mis-':1}:kind==='model'?{'re-':0,'un-':1}:{'un-':0,'re-':1,'mis-':2};
    s.tested=effects[s.prefix];
    if(s.prefix!==pre){
      const sent=s.prefix.replace('-','')+base;
      s.joined=false;s.scene=null;
      return miss('The crew saw '+sent+' and acted: “'+scenes[s.tested]+'.” Check the order and change the beginning.');
    }
    return s.scene===answer?win():miss('You predicted “'+scenes[s.scene]+'.” The crew actually did this: “'+scenes[s.tested]+'.” Choose the action you observed.');
   }return {};},
  'The lamp flashes '+pre.replace('-','')+base+'. '+scenes[answer]+'.');}
const word={title:'Signals in the Fog',stops:[workedExample({
  title:"Can the signal change the knot?",purpose:"Help Viky send a word that makes the crew act. A prefix is a word part added at the beginning.",
  instrument:wordMachine("model","tie",["un-","re-"],"un-","The ferry is ready. Take its knot apart.",["Keep the knot tied","Take the knot apart"],1),
  steps:[
    {button:"Fit un- to tie",moves:[["prefix","un-"],["join"]],
      seen:"Un- can mean to reverse an action. Untie means undo the knot."},
    {button:"Run the untie signal",moves:[["scene","1"],["signal"]],
      seen:"The rope comes loose. Changing the beginning changed the crew’s job."}
  ],
  result:"Check the order before choosing a prefix. The next crew needs something different.",nextLabel:"Take over the signal lamp"
}),
 wordMachine('guided','tie',['un-','re-','mis-'],'re-','The line was tied once. A wave pulled it loose. Tie it again.',['Take the knot apart','Tie the loose line a second time','Tie the line the wrong way'],1),
 wordMachine('mission','pack',['mis-','re-','un-'],'un-','The boxes are packed. Take their contents out.',['Put the cargo back twice','Put the wrong thing inside','Take the goods out of the box'],2),
 wordMachine('transfer','read',['re-','mis-'],'mis-','The keeper reads the red signal as green by mistake.',['Read a second time','Read the signal incorrectly','Close the note'],1)]};
function letterJob(kind,receiver,need,facts,good,requests,req,actions,action){
 return assembly({kind,title:'Write to '+receiver,instruction:'Build a letter from a request, a log detail and an action the reader can take.',board:'Viky’s letterpress',reply:(i)=>['The reader asks, “What change do the waiting crews need?” Check the dock notice.','The reader asks, “Which observation shows where the cover belongs?” Check the logbook.','The carpenter needs an action they can do. Choose what to measure or build.'][i],tool:{name:'Viky’s letter',place:'Print this line',hint:'Choose a line and print it on the letter. You can also drag it into place.'},
  visual:s=>printedLetter(s,receiver,requests,facts,actions,receiver.includes('carpenter')?'I have measured both river-side seats. The cut list is ready.':receiver.includes('lock keeper')?'I have fitted a cover. The next crew can wait under it.':'I have hung the lamp at the dark stair.')+sourceFolder(s,slip('Dock notice',need)+slip('Logbook',facts.join(' '))),
  steps:[slot('Request','What change would help?',requests,req,'The request needs to answer the problem in the dock notice.'),
   slot('Evidence','Attach the relevant entry from the log.',facts,good,'Choose the observation that explains why this change matters.'),
   slot('Action for '+receiver,'Which next step can this reader take?',actions,action,'Think about this reader’s job. Send them one action they can do.')],
  submit:'Send the letter',reward:receiver+' receives the letter with a supporting detail. The signed letter and the reader’s reply stay at the press.'});}
const letter={title:'Letters from the Lock',stops:[workedExample({
  title:"Can a letter get the stair lit?",purpose:"Help Viky convince the keeper to fix a dark stair. A useful request explains the problem and gives the reader a job.",
  instrument:letterJob("model","the keeper","The ferry stair is dark.",["Two people missed the step.","The flag is green."],0,["Light the stair","Paint a flag"],0,["Hang a lamp","Paint a boat"],0),
  steps:[
    {button:"Put the request in the letter",moves:[["pick","0"],["pin"]],
      seen:"Viky asks the keeper to light the stair."},
    {button:"Clip the keeper’s observation",moves:[["pick","0"],["pin"]],
      seen:"Two people missed the step. That fact explains why the request matters."},
    {button:"Send it to the keeper",moves:[["pick","0"],["pin"]],
      seen:"The keeper can hang a lamp. The letter asks for something its reader can do."}
  ],
  result:"A request, a reason and a possible action belong together.",nextLabel:"Write for the waiting crew"
}),
 letterJob('guided','the lock keeper','Crews need a dry place to wait.',['The bell could be heard from shore.','Six crews waited in rain.'],1,['Cover the waiting bench','Buy a louder bell'],0,['Build a roof over the bench','Tell the clouds to move'],0),
 letterJob('transfer','the ferry carpenter','The roof is approved. Help the carpenter choose where to put it.',['The bell rang at noon.','Rain reached both seats on the river side.','The painted sign was blue.'],1,['Fit a louder bell','Fit the cover over the river-side seats'],1,['Send a weather forecast','Measure both river-side seats for the cover'],1)]};
function researchJob(kind,day,day2,n,m,location,other){
 return assembly({kind,title:'Dispatch the '+day+' ferry',instruction:'The skipper needs a day, a rider count and a meeting place. Use the log for numbers and the dock sketch for places.',board:'Dispatch satchel',tool:{name:'Skipper’s ticket',place:'Stamp the ticket',hint:'Choose an entry and stamp it on the ticket. You can also drag it into place.'},
 reply:(index,state)=>['The skipper received a ticket for '+[day2,day][state.pins[0]]+'. Check the requested sailing.','The skipper planned for '+[m,n+2,n][state.pins[1]]+' cyclists. Check the log for '+day+' before dispatching again.','The ferry went to '+[location,other,'Lantern tower'][state.pins[2]]+'. Use the revised sketch to locate the waiting riders.'][index],
 visual:s=>dispatchTicket(s,[day2,day][s.pins[0]]??day,[m,n+2,n][s.pins[1]]??n,[location,other,'Lantern tower'][s.pins[2]]??location)+sourceFolder(s,slip('Ferry log',day+': '+n+' cyclists. '+day2+': '+m+' cyclists.'))+'<div class="fs-dock-sketch" aria-label="Dated ramp sketch"><b>Waiting-area sketch</b><div>'+[location,other].map((loc,i)=>'<span><i aria-hidden="true">⚑</i>'+esc(loc)+'<small>'+esc(i?day2:day)+' bikes</small></span>').join('')+'</div></div>'+(kind==='transfer'?slip('Friday’s change of berth','The original pickup was the ramp. Use the revised Friday sketch to find the new meeting place.') : ''),
 steps:[slot('Date stamp','Stamp the requested day.',[day2,day],1,'Check the day on the dispatch title.'),
 slot('Log count','Lift the count from the matching log entry.',[String(m),String(n+2),String(n)],2,'Use the row with the date you stamped.'),
 slot('Sketch pin','Pin the meeting place shown on that day’s sketch.',[location,other,'Lantern tower'],0,'The dock sketch links each date to its waiting place.')],
 submit:'Send the crew',reward:'The crew meets '+n+' cyclists at the '+location.toLowerCase()+'. Date, count and location match the two records.'});}
const research={title:'The Source Satchel',stops:[workedExample({
  title:"Where should the ferry pick up its riders?",purpose:"Help Viky fill a dispatch ticket. One record counts riders. A sketch shows where they wait.",
  instrument:researchJob("model","Monday","Sunday",8,5,"Apple shed","Arch"),
  steps:[
    {button:"Stamp Monday and read its log",moves:[["pick","1"],["pin"],["pick","2"],["pin"]],
      seen:"The log puts eight cyclists on Monday’s ticket."},
    {button:"Mark the meeting place",moves:[["pick","0"],["pin"]],
      seen:"The sketch puts Monday’s bikes at the apple shed. The skipper now has both the count and the place."}
  ],
  result:"Use the date to match records that tell you different things.",nextLabel:"Send the next ferry"
}),
 researchJob('guided','Tuesday','Wednesday',12,9,'Ramp','Arch'),researchJob('transfer','Friday','Thursday',7,14,'Shed','Ramp')]};
function puppetScene(place,s){
 return '<div aria-hidden="true" class="hs-puppet-scene hs-'+place+'" data-play="'+(s.finished?'resolved':s.playing?'playing':'ready')+'"><i class="hs-wings"></i>'+
  '<img class="hs-actors" alt="" src="./viky-and-kiwi.webp"><i class="hs-bell-string"><i class="hs-bell"></i></i></div>';
}
function theatre(kind,place,clue,endings,questions,edits){
 return stage(kind,'Stage the '+place+' story','Choose an ending and play it for the puppet. Then change a panel to answer what the puppet asks.',()=>({end:null,playing:false,edit:null,finished:false}),
 s=>prop('Puppet theater · story reel','<div class="fs-curtain '+(s.playing?'playing':'')+'">'+puppetScene(place,s)+cards(['A bell went missing',clue,...(s.playing&&s.edit!=null?[edits[s.end][s.edit]]:[]),s.end==null?'Your ending':endings[s.end]])+'</div>'+
 (s.playing?slip('Puppet asks',questions[s.end]):'')+(s.finished?slip('Puppet’s program',edits[s.end][s.edit]+' The ending is “'+endings[s.end]+'”.'):'')),
 s=>!s.playing?choices('ending',endings.map((n,i)=>[String(i),n]),s.end)+btn('play','','Play the reel',s.end==null?'disabled':''):
 choices('edit',edits[s.end].map((n,i)=>[String(i),n]),s.edit)+btn('rewind','','Change the ending')+btn('replay','','Replay the revised scene',s.edit==null?'disabled':''),
 (s,a,v)=>{if(a==='ending'&&endings[+v]&&!s.playing){s.end=+v;return {};}if(a==='play'&&s.end!=null){s.playing=true;return say(questions[s.end]);}
 if(a==='rewind'&&s.playing){s.playing=false;s.edit=null;return say('The reel is back at your ending. Choose either version to stage.');}
 if(a==='edit'&&s.playing&&edits[s.end][+v]){s.edit=+v;return {};}
 if(a==='replay'&&s.edit!=null){if(s.edit!==s.end)return miss('The puppet saw “'+edits[s.end][s.edit]+'” and still asks: '+questions[s.end]+' Change that panel and replay the ending.');s.finished=true;return win();}return {};},
 s=>'The puppet follows the revised scene. '+edits[s.end][s.edit]);}
const council={title:'The Storytellers’ Council',stops:[workedExample({
  title:"Why did the puppet lift the basket?",purpose:"Help Viky repair a missing part of a story. A clue can make an ending make sense.",
  instrument:theatre("model","garden","A corner of red ribbon showed beneath a basket.",["Lift the basket","Ring the bell"],["Why did you look there?","Who hears the bell?"],[["The ribbon peeked out below the basket.","The sun rose."],["A hat fell.","The keeper is beside it."]]),
  steps:[
    {button:"Play Kiwi’s ending",moves:[["ending","0"],["play"]],
      seen:"The puppet asks why anyone would look under that basket."},
    {button:"Fit the clue and replay the scene",moves:[["edit","0"],["replay"]],
      seen:"First the ribbon shows. Now lifting the basket makes sense."}
  ],
  result:"A useful revision answers the audience’s question.",nextLabel:"Stage a new story"
}),
 theatre('guided','stream','A ripple spread across the stream.',['Lift the bell by its ribbon','Bring the bell back in a net'],['How did you spot the ribbon?','How did the net reach the bell?'],[['Red ribbon floated in the ripple.','The bell used to ring at noon.'],['The courier likes red caps.','The crew slid a net beneath the moving water.']]),
 theatre('transfer','garden','Leaves rustled near the path.',['Follow the sound to the hedge','Ask a gardener to lift a basket'],['What made the leaves rustle?','Why did the gardener lift that basket?'],[['The bell cord brushed the leaves in the breeze.','The sky was full of clouds.'],['The courier had a green coat.','A metal rim glinted through the basket weave.']])]};
const nia=['Every dawn Nia polished the harbor bell. “One day,” she told the gulls, “they will hear me ring it.”','The bell rope slipped through the floor. Nia hung three tin cups from the rail and struck them with a spoon. The pilot’s horn answered.','Instead of taking the big bell, Nia showed a young deckhand where to tap the smallest cup. The next morning, two sets of hands made music on the rail.'];
function niaBoard(kind,title,ask,steps){
 return assembly({kind,title,instruction:ask,board:'Nia’s storybook',tool:{name:'Bookmark',place:'Mark this passage',hint:'Choose a story detail and mark it with a bookmark. You can also drag it into place.'},visual:s=>storyBookmarks(s,['First morning','Foggy crossing','Next morning'],nia,steps),
 steps,submit:'Turn the story page',reward:'Your two bookmarks stay on the page. Read them together to see how Nia changed.'});}
const book={title:'The Bell Under the Floor',stops:[workedExample({
  title:"What changed for Nia?",purpose:"Help Viky bookmark two moments in Nia’s story. Watch how early and later actions can show a change.",
  instrument:niaBoard("model","Listen for the harbor signal","",[slot("First","What does Nia want?",["Ring the bell","Hide the rope"],0,"Read the first morning."),slot("Later","How does she help?",["Teach the deckhand","Hide the cups"],0,"Read the next morning.")]),
  steps:[
    {button:"Bookmark Nia’s first wish",moves:[["pick","0"],["pin"]],
      seen:"Nia wants to be the one who rings the bell."},
    {button:"Bookmark her later action",moves:[["pick","0"],["pin"]],
      seen:"Later she teaches a deckhand. The second bookmark changes how the first one reads."}
  ],
  result:"Keep both moments when you make a claim about a character.",nextLabel:"Find the turning point"
}),
 niaBoard('guided','Find the turning point','Bookmark the problem and the action that gets the pilot’s attention.',
 [slot('Problem','What stopped the usual signal?',['A spoon bent','The bell rope slipped','A gull landed'],1,'Find what happens to the bell rope.'),
 slot('Solution','Which detail shows Nia trying a new signal?',['She struck cups with a spoon','The gulls already heard her','The rail was near water'],0,'The horn answers after Nia makes a sound.')]),
 niaBoard('transfer','Build a portrait of Nia','Nia wanted the whole harbor to hear her. Use an early and a later bookmark to show what she does differently at the end.',
 [slot('Early bookmark','Choose evidence of Nia’s early hopes.',['She wants people to hear her ring','She talks to gulls about ringing the bell one day','The pilot’s horn answers'],[0,1],'The horn answers in the fog. Which earlier moment tells you what Nia hoped for?'),
 slot('Late bookmark','Choose evidence that Nia shares her new skill.',['The rope slipped','She shows the deckhand where to tap','Two sets of hands play together'],[1,2],'Look at what Nia and the deckhand do after the ferry docks.')])]};
// A fresh story tests the same reading move. Preserve Nia's story for a saved
// transfer already in progress before the new story was introduced.
const leoPages=[
  'Leo put his sled drawing on the wall. “I want mine to win the race,” he said.',
  'The other sled had a crooked runner. Leo lowered his own flag and stopped to help.',
  'The two crews fixed the runner together. Leo waved the other team onto the starting line first.'
];
const leoSteps=[
  slot('At first','What does Leo hope for before the race?',['His sled wins the race','He wants first place for his design','Both crews repair a runner'],[0,1],'Leo points to his own sled when he says “I want mine to win.” Which bookmark shows his wish?'),
  slot('At the end','Which later action shows that his goal has changed?',['He hangs up his drawing','He helps fix the other sled','He waves the other team ahead'],[1,2],'Look at what Leo does after noticing the crooked runner.')
];
const leo=assembly({kind:'transfer',title:'The two sled crews',instruction:'A new story has a different pilot. Bookmark an early wish and a later action that changes its meaning.',board:'Leo’s storybook',
  visual:s=>readingPages(s,['Before the race','At the starting line','After the repair'],leoPages,s.step===0?0:2),
  steps:leoSteps,submit:'Show my two moments',tool:{place:'Keep this bookmark'},reward:'Your two moments trace Leo’s change from wanting to win to helping the other crew race.'});
const savedNia=book.stops[2];
book.stops[2]={...leo,title:'Two moments that show a change',instruction:s=>(s.story==='leo'?leo:savedNia).instruction,initial:()=>({...leo.initial(),story:'leo'}),view:s=>(s.story==='leo'?leo:savedNia).view(s),
  act:(s,a,v)=>(s.story==='leo'?leo:savedNia).act(s,a,v),
  reward:s=>s.story==='leo'?leo.reward:savedNia.reward};
function readingPages(s,headings,passages,active){
  const excerpts=passages.map((line,i)=>'<section><strong>'+esc(headings[i])+'</strong><p>'+esc(line)+'</p></section>');
  if(s.delivered)return '<details><summary>Reopen the story</summary><div class="ds-story">'+excerpts.join('')+'</div></details>';
  return '<div class="ds-story">'+excerpts[active]+'</div><details><summary>Read the other pages</summary><div class="ds-story">'+excerpts.filter((_,i)=>i!==active).join('')+'</div></details>';
}
const niaExample=book.stops[0];
book.stops[0]={...niaExample,view(s,ctx){
  const page=s.frame<2?0:2;
  if(s.frame!==0 || !ctx?.id)return niaExample.view(s,ctx);
  return niaExample.view(s,ctx).replace('<div class="worked-action"',readingPages({},['First morning','Foggy crossing','Next morning'],nia,page)+'<div class="worked-action"');
}};
function parcel(kind,dir,landmark,detail,color){
 const other=dir==='east'?'west':'east', second=landmark==='fence'?'gate':'fence';
 const sites=[other+' '+landmark,dir+' '+second,dir+' '+landmark,other+' '+second];
 const clues=['The clock struck six.',detail,kind==='transfer'?'Yesterday, blue ribbon marked the east path.':'The courier wore a hat.',color+' wrapping caught on the '+landmark+'.'];
 const game=assembly({kind,title:'Fly Quill’s '+color.toLowerCase()+' parcel route',instruction:'Pin the path clue and the landmark clue from the note. Send Quill to the place where both fit.',board:'Quill’s search chart',tool:{name:'Courier’s chart',place:'Pin this clue',hint:'Choose words from the note and pin them on Quill’s chart. You can also drag them there.'},
 directStep:2,visual:s=>sourceFolder(s,slip('Courier’s note',clues.join(' ')))+(s.step===2?'<p class="fs-prompt">Tap the site on the map where both clues fit. Quill will fly there.</p>':'')+searchChart({...s,showPath:kind!=='transfer'},sites),
 steps:[slot('Path clue','Pin the words that place the parcel on a path.',clues,1,'Time and clothing do not specify which way the parcel went.'),slot('Landmark clue','Pin the words that narrow the search to one landmark.',clues,3,'Which detail names a feature you can find on the map?'),slot('Search site','Which map site matches both clues?',sites,2,'Trace the named path and landmark together. Use the place where they meet.')],
 submit:'Send Quill',reward:'Quill lands at the '+dir+' '+landmark+'. The parcel hangs beside your two pinned lines.'});
 return {...game,act(s,move,value){
   const choice=move==='place-slip'?Number(value):s.candidate;
   const target=s.step===2 && (move==='place-slip'||move==='pin') && sites[choice];
   if(target)s.lastFlight=choice;
   const result=game.act(s,move,value);
   if(!target||!result.wrong)return result;
   if(s.step!==2)return miss('Quill tried the '+target+'. '+(s.step===0&&s.pins[0]===2&&kind==='transfer'?'Blue ribbon marked yesterday’s path. Find today’s fresh trail.':result.message));
   const [path,feature]=target.split(' ');
   return miss(path!==dir?'Quill reached the '+path+' path. Your pinned ribbon clue runs along the '+dir+' path. Try the other side of the chart.':'Quill found a '+feature+' on the right path. Compare that landmark with the wrapping clue you pinned.');
 }};}
const quill={title:'Quill’s Parcel Flight',stops:[workedExample({
  title:"Which gate gets the parcel?",purpose:"Quill sees several landing places. Help Viky combine a path clue and a landmark clue to find just one.",
  instrument:parcel("model","east","gate","Red ribbon followed the east path.","Red"),
  steps:[
    {button:"Trace the ribbon’s path",moves:[["pick","1"],["pin"]],
      seen:"East leaves two sites in play. The path clue alone is not enough."},
    {button:"Pin the landmark and fly",moves:[["pick","3"],["pin"],["place-slip","2"]],
      seen:"Only the east gate matches both clues. Quill delivers the parcel there."}
  ],
  result:"Two clues together can narrow a search to one place.",nextLabel:"Fly the next parcel"
}),
 parcel('guided','east','fence','Scraps of ribbon followed the east path.','Blue'),parcel('transfer','west','gate','Today, fresh gold twine crossed the west path.','Gold')]};
export const readingStudio={dispatch,word,letter,research,council,book,'guardian-reading':quill};
// Optional original writing is a saved sample. It never substitutes for a required evidence placement.
function withWriting(stop,label){
 const baseView=stop.view,baseControls=stop.controls,baseAct=stop.act;
 return {...stop,view:s=>baseView(s)+(s.authored?source('Your saved '+label,s.authored):''),
 controls:s=>baseControls(s)+'<details class="fs-write"><summary>Make my own '+esc(label)+'</summary><label>My '+esc(label)+'<textarea maxlength="600" rows="3">'+esc(s.authored||'')+'</textarea></label>'+btn('save-writing','','Keep my words')+'</details>',
 read:(main,b)=>b.dataset.move==='save-writing'?main.querySelector('.fs-write textarea')?.value:b.dataset.value,
 act(s,a,v){if(a==='save-writing'){const words=String(v??'').trim().slice(0,600);if(words)s.authored=words;else delete s.authored;return say(words?'Your own words are saved. Complete the evidence board to deliver it.':'Your optional draft is clear.');}return baseAct(s,a,v);}};
}
for (const game of [word,council]){
  game.stops=game.stops.map(stop=>stop.kind==="model"?stop:onInstrument(stop));
}
letter.stops[2]=withWriting(letter.stops[2],'letter');
book.stops[2]=withWriting(book.stops[2],'speech bubble');
