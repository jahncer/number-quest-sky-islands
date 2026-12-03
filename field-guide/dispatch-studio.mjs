import { evidenceBench as assembly, onInstrument } from "./humanities-bench.mjs?v=atlas-whole-1";
import {art,btn,choices,esc,miss,model,prop,say,slot,source,stage,tags,win} from './field-studio-tools.mjs?v=atlas-whole-1';
const slip=(name,text)=>source(name,text);
const sourceFolder=(s,records)=>s.delivered?'<details class="mi-records"><summary>Read the source again</summary>'+records+'</details>':records;
const cards=(items)=>'<div class="fs-strip">'+items.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>';
function harborCard(label,detail,artFile){
 return '<div class="fs-harbor-card"><img src="./field-guide/'+esc(artFile)+'" alt=""><small>'+esc(label)+'</small><b>'+esc(detail)+'</b></div>';
}
function tracker(s,begin,end){
 return '<div class="fs-track" role="group" aria-label="Tracker’s before and after panels">'+harborCard('First prints',s.pins.length?begin:'Unstamped','prints.webp')+
 '<span aria-hidden="true" class="fs-track-arrow">➜</span>'+harborCard('Last prints',s.pins.length>1?end:'Unstamped','glove.webp')+'</div>';
}
function harborMap(s,sites){
 return '<div class="fs-quill-map" aria-label="Four possible sites">'+sites.map((site,i)=>{
   const choosing=s.candidate===i||s.pins[2]===i;
   const marked=s.step>0&&site.split(' ')[0]===sites[2].split(' ')[0];
   const extra=s.step>1&&site.split(' ')[1]===sites[2].split(' ')[1];
   return '<div class="fs-chart-site '+(marked?'on-path ':'')+(extra?'at-landmark ':'')+(choosing?'chosen':'')+'">'+
     (s.step===2&&!s.delivered?btn('place-slip',i,site,'aria-label="Send Quill to '+esc(site)+'"'):'<span>'+esc(site)+'</span>')+
     (s.delivered&&i===s.pins[2]?'<img alt="Quill delivered the parcel here" src="./field-guide/guardian-reading.webp">':'')+'</div>';}).join('')+'</div>';
}
function trail(kind,object,begin,end,notes,viewpoint){
 const sites=[begin,end,'Bell tower'];
 return assembly({kind,title:'Track the '+object,instruction:'Read the scene. Stamp the start and finish of the trail, then choose a line the person who walked it could tell.',
  board:'Tracker’s board',visual:s=>tracker(s,begin,end)+sourceFolder(s,slip('Scene from the dock',notes)),
  steps:[slot('Before','Where did the trail start?',[end,'Bell tower',begin],2,'Follow the first marks in the passage.'),
    slot('After','Where was the '+object+' found?',[end,begin,'Bell tower'],0,'The marks show the journey; the object shows its endpoint.'),
    slot('Witness line','Which line could the walker report from their own experience?',viewpoint,1,'A witness can describe what they saw or did. A hidden thought in someone else’s head needs other evidence.')],
  submit:'Stamp the route',reward:'Viky follows the stamped trail from '+begin+' to '+end+'. The eyewitness line travels with the '+object+'.'});
}
const dispatch={title:'Wet Footprints at the Dock',stops:[model('Follow one wet trail','A trail can tell you where someone went. A nearby object can tell you where they stopped.',
 n=>art('glove.webp')+slip('Small practice scene','Wet boot marks leave the steps and end at a blue door. A glove hangs from the door handle.')+cards(n?['Steps','→','Blue door']:['Steps','?','Blue door']),
 [['Trace the boot marks','Start at the steps. Follow the marks toward the door.'],['Pin the glove','The glove helps confirm the endpoint. The boot marks show how the person got there.']],'The trace connects two places. A single glove by itself cannot show the journey.'),
 trail('guided','mailbag','Rainy dock','Little roof','Prints led from the rainy dock to the little roof. A dry mailbag and a dripping glove lay together there.',['The pilot secretly wished for sun.','I carried the bag from the dock to the little roof.','Nobody else ever stood on the dock.']),
 trail('transfer','parcel','Ferry steps','Lamp shed','Sand from the ferry steps made a trail across the planks. The last sandy print lay by a ribbon-wrapped parcel in the lamp shed.',['The keeper thought the parcel was heavy.','I left a sandy print beside the parcel in the shed.','I knew what every passenger was thinking.'])]};
// The cargo, pennants and signal line visibly carry out the meaning the player ran.
function signalRig(base,s){
 const preview=s.tested;
 const state=preview==null?'idle':String(preview);
 const action=base==='pack'?'<i class="hs-crate"></i><img src="./field-guide/parcel.webp" alt="">':
  base==='tie'?'<i class="hs-rope"></i><i class="hs-knot"></i>':'<i class="hs-flag hs-red"></i><i class="hs-flag hs-green"></i>';
 return '<div class="hs-signal-rig hs-'+base+'" data-signal="'+state+'" aria-hidden="true">'+action+'</div>';
}
function wordMachine(kind,base,options,pre,meaning,scenes,answer){
 return stage(kind,'Restore the '+base+' signal','Fit a prefix to the signal word. Then direct the crew to act out its meaning.',()=>({prefix:null,joined:false,scene:null}),
  s=>prop('Signal lantern',signalRig(base,s)+'<div class="fs-signal-lamp '+(s.joined?'lit':'')+'"><i></i></div>'+slip('Crew order',meaning)+cards([s.prefix??'Choose a prefix',base])+(s.joined?tags(['Signal sent: '+s.prefix.replace('-','')+base]):'')+(s.scene===null?'':tags([scenes[s.scene]]))),
  s=>s.joined?choices('scene',scenes.map((n,i)=>[String(i),n]),s.scene)+btn('signal','','Run this signal',s.scene==null?'disabled':''):
   choices('prefix',options.map(x=>[x,x]),s.prefix)+btn('join','','Join the word pieces',s.prefix==null?'disabled':''),
  (s,a,v)=>{if(a==='prefix'&&options.includes(v)&&!s.joined){s.prefix=v;return {};}
   if(a==='join'&&s.prefix){if(s.prefix!==pre)return miss('Read the crew order again. Which prefix changes the action in that way?');s.joined=true;return say('The lamp spelled the signal. Choose the action it calls for.');}
   if(a==='scene'&&s.joined&&scenes[+v]){s.scene=+v;return {};}
   if(a==='signal'&&s.joined&&s.scene!=null){
    s.tested=s.scene;
    return s.scene===answer?win():miss('The crew tried “'+scenes[s.scene]+'.” Read the order above the word. Which action would carry it out?');
   }return {};},
  'The lamp flashes '+pre.replace('-','')+base+'. '+scenes[answer]+'.');}
const word={title:'Signals in the Fog',stops:[model('Light a word twice','Watch how adding re- changes what the crew does.',
 n=>cards(n?['re-','appear','reappear']:['appear'])+tags(n?['Lamp on','Lamp off','Lamp on again']:['Lamp on']),
 [['Light the lamp','Appear means come into view.'],['Fit re- and relight','Re- often means again. The lamp disappears and then appears a second time.']],'Reappear means appear again. Try a different base word on the lantern.'),
 wordMachine('guided','tie',['un-','re-','mis-'],'re-','The line was tied once. A wave pulled it loose. Tie it again.',['Take the knot apart','Tie the loose line a second time','Tie the line the wrong way'],1),
 wordMachine('mission','pack',['mis-','re-','un-'],'un-','The boxes are packed. Take their contents out.',['Put the cargo back twice','Put the wrong thing inside','Take the goods out of the box'],2),
 wordMachine('transfer','read',['re-','mis-','un-'],'mis-','The keeper reads the red signal as green by mistake.',['Read a second time','Read the signal incorrectly','Close the note'],1)]};
function letterJob(kind,receiver,need,facts,good,requests,req,actions,action){
 return assembly({kind,title:'Write to '+receiver,instruction:'Build a letter from a request, a log detail and an action the reader can take.',board:'Viky’s letterpress',
  visual:s=>art('envelope.webp')+(s.delivered?slip('Reply from '+receiver,actions[action]):'')+sourceFolder(s,slip('Dock notice',need)+slip('Logbook',facts.join(' '))),
  steps:[slot('Request','What change would help?',requests,req,'The request needs to answer the problem in the dock notice.'),
   slot('Evidence','Attach the relevant entry from the log.',facts,good,'Choose the observation that explains why this change matters.'),
   slot('Action for '+receiver,'Which next step can this reader take?',actions,action,'Think about this reader’s job. Send them one action they can do.')],
  submit:'Send the letter',reward:receiver+' receives the letter with a supporting detail. The crew acts on your request.'});}
const letter={title:'Letters from the Lock',stops:[model('Make a request someone can use','Kiwi notices a dark step. Help her send one useful fact to the keeper.',
 n=>art('envelope.webp')+slip('Keeper’s notebook','Two crew members missed the unlit step.')+cards(n?['Request a lamp','Two missed steps','Light the stair']:['Request a lamp','?','?']),
 [['Clip the notebook detail','Ask for a lamp at the stairs. The notebook supplies a reason.'],['Mail the request','The keeper can hang a lamp at the dark step.']],'The detail shows why a lamp would help, and the request gives the keeper a job.'),
 letterJob('guided','the lock keeper','Crews need a dry place to wait.',['The bell could be heard from shore.','Six crews waited in rain.'],1,['Cover the waiting bench','Buy a louder bell'],0,['Build a roof over the bench','Tell the clouds to move'],0),
 letterJob('transfer','the ferry carpenter','The roof is approved. Help the carpenter choose where to put it.',['The bell rang at noon.','Rain reached both seats on the river side.','The painted sign was blue.'],1,['Fit a louder bell','Fit the cover over the river-side seats'],1,['Send a weather forecast','Measure both river-side seats for the cover'],1)]};
function researchJob(kind,day,day2,n,m,location,other){
 return assembly({kind,title:'Dispatch the '+day+' ferry',instruction:'The skipper needs a day, a rider count and a meeting place. Use the log for numbers and the dock sketch for places.',board:'Dispatch satchel',
 visual:s=>sourceFolder(s,slip('Ferry log',day+': '+n+' cyclists. '+day2+': '+m+' cyclists.'))+'<div class="fs-dock-sketch" aria-label="Dated ramp sketch"><b>Waiting-area sketch</b><div>'+[location,other].map((loc,i)=>'<span><i aria-hidden="true">⚑</i>'+esc(loc)+'<small>'+esc(i?day2:day)+' bikes</small></span>').join('')+'</div></div>'+ (s.delivered?tags(['Crew delivered to '+location]):''),
 steps:[slot('Date stamp','Stamp the requested day.',[day2,day],1,'Check the day on the dispatch title.'),
 slot('Log count','Lift the count from the matching log entry.',[String(m),String(n+2),String(n)],2,'Use the row with the date you stamped.'),
 slot('Sketch pin','Pin the meeting place shown on that day’s sketch.',[location,other,'Lantern tower'],0,'The dock sketch links each date to its waiting place.')],
 submit:'Send the crew',reward:'The crew meets '+n+' cyclists at the '+location.toLowerCase()+'. Date, count and location match the two records.'});}
const research={title:'The Source Satchel',stops:[model('Read two field records','One page counts riders. The other shows where they wait. Snap a detail from each into Kiwi’s dispatch.',
 n=>art('satchel.webp')+slip('Monday log','8 bikes crossed.')+slip('Monday sketch','Bikes → apple shed.')+cards(n?['8 bikes',n>1?'Apple shed':'?']:['?','?']),
 [['Stamp the count','The log gives a count of eight.'],['Pin the apple shed','The sketch shows the apple shed beside the bike sign.']],'Eight bikes at the apple shed. Neither record holds the entire answer.'),
 researchJob('guided','Tuesday','Wednesday',12,9,'Ramp','Arch'),researchJob('transfer','Friday','Thursday',7,14,'Shed','Ramp')]};
function puppetScene(place,s){
 return '<div aria-hidden="true" class="hs-puppet-scene hs-'+place+'" data-play="'+(s.finished?'resolved':s.playing?'playing':'ready')+'"><i class="hs-wings"></i>'+
  '<img class="hs-actors" alt="" src="./viky-and-kiwi.webp"><i class="hs-bell-string"><i class="hs-bell"></i></i></div>';
}
function theatre(kind,place,clue,endings,questions,edits){
 return stage(kind,'Stage the '+place+' story','Choose an ending and play it for the puppet. Then change a panel to answer what the puppet asks.',()=>({end:null,playing:false,edit:null,finished:false}),
 s=>prop('Puppet theater · story reel','<div class="fs-curtain '+(s.playing?'playing':'')+'">'+puppetScene(place,s)+cards(['A bell went missing',clue,s.end==null?'Your ending':endings[s.end]])+'</div>'+
 (s.playing?slip('Puppet asks',questions[s.end]):'')+(s.edit!=null?slip('Revised scene',edits[s.end][s.edit]):'')),
 s=>!s.playing?choices('ending',endings.map((n,i)=>[String(i),n]),s.end)+btn('play','','Play the reel',s.end==null?'disabled':''):
 choices('edit',edits[s.end].map((n,i)=>[String(i),n]),s.edit)+btn('replay','','Replay the revised scene',s.edit==null?'disabled':''),
 (s,a,v)=>{if(a==='ending'&&endings[+v]&&!s.playing){s.end=+v;return {};}if(a==='play'&&s.end!=null){s.playing=true;return say(questions[s.end]);}
 if(a==='edit'&&s.playing&&edits[s.end][+v]){s.edit=+v;return {};}
 if(a==='replay'&&s.edit!=null){if(s.edit!==s.end)return miss('The puppet is still wondering about that particular clue. Choose a panel that answers the question.');s.finished=true;return win();}return {};},
 s=>'The puppet follows the revised scene. '+edits[s.end][s.edit]);}
const council={title:'The Storytellers’ Council',stops:[model('Rehearse a question','A puppet watches Viky find a key. Read the puppet’s question. Give the puppet the missing part of the story.',
 n=>cards(['Key gone','There it is!',n?'A silver edge under the rug':'?'])+slip('Puppet','What helped Viky spot it?'),
 [['Show the missing scene','Show the clue that helped her find the key.']],'The silver edge answered the puppet’s question. A detail can make an ending easier to follow.'),
 theatre('guided','stream','A ripple spread across the stream.',['Lift the bell by its ribbon','Bring the bell back in a net'],['How did you spot the ribbon?','How did the net reach the bell?'],[['Red ribbon floated in the ripple.','The bell used to ring at noon.'],['The courier likes red caps.','The crew slid a net beneath the moving water.']]),
 theatre('transfer','garden','Leaves rustled near the path.',['Follow the sound to the hedge','Ask a gardener to lift a basket'],['What made the leaves rustle?','Why did the gardener lift that basket?'],[['The bell cord brushed the leaves in the breeze.','The sky was full of clouds.'],['The courier had a green coat.','A metal rim glinted through the basket weave.']])]};
const nia=['Every dawn Nia polished the harbor bell. “One day,” she told the gulls, “they will hear me ring it.”','The bell rope slipped through the floor. Nia hung three tin cups from the rail and struck them with a spoon. The pilot’s horn answered.','Instead of taking the big bell, Nia showed a young deckhand where to tap the smallest cup. The next morning, two sets of hands made music on the rail.'];
function niaBoard(kind,title,ask,steps){
 return assembly({kind,title,instruction:ask,board:'Nia’s storybook',visual:s=>sourceFolder(s,nia.map((t,i)=>slip(['First morning','Foggy crossing','Next morning'][i],t)).join('')),
 steps,submit:'Turn the story page',reward:'Your two bookmarks stay on the page. Read them together to see how Nia changed.'});}
const book={title:'The Bell Under the Floor',stops:[model('Follow a character across pages','Try two bookmarks in Kiwi’s short story. Compare what the character wants early and what she does later.',
 n=>slip('Early','Mara kept the only lantern.')+slip('Later','When the bridge went dark, Mara passed the lantern to her friend.')+tags(n?['Keeps it → shares it']:['Early','Later']),
 [['Connect both bookmarks','Keeping and sharing the same object reveal a change.']],'A claim about change needs evidence from more than one moment.'),
 niaBoard('guided','Find the turning point','Bookmark the problem and the action that gets the pilot’s attention.',
 [slot('Problem','What stopped the usual signal?',['A spoon bent','The bell rope slipped','A gull landed'],1,'Find what happens to the bell rope.'),
 slot('Solution','Which detail shows Nia trying a new signal?',['She struck cups with a spoon','The gulls already heard her','The rail was near water'],0,'The horn answers after Nia makes a sound.')]),
 niaBoard('transfer','Build a portrait of Nia','Make an early-and-late portrait. Choose one earlier detail and one later detail that support her shift from wanting the spotlight to sharing her skill.',
 [slot('Early bookmark','Choose evidence of Nia’s early hopes.',['She wants people to hear her ring','She talks to gulls about ringing the bell one day','The pilot’s horn answers'],[0,1],'Which line tells what Nia wants before the trouble starts?'),
 slot('Late bookmark','Choose evidence that Nia shares her new skill.',['The rope slipped','She shows the deckhand where to tap','Two sets of hands play together'],[1,2],'Look at what Nia and the deckhand do after the ferry docks.')])]};
function parcel(kind,dir,landmark,detail,color){
 const other=dir==='east'?'west':'east', second=landmark==='fence'?'gate':'fence';
 const sites=[other+' '+landmark,dir+' '+second,dir+' '+landmark,other+' '+second];
 const clues=['The clock struck six.',detail,'The courier wore a hat.',color+' wrapping caught on the '+landmark+'.'];
 return assembly({kind,title:'Fly Quill’s '+color.toLowerCase()+' parcel route',instruction:'Pin the path clue and the landmark clue from the note. Send Quill to the place where both fit.',board:'Quill’s search chart',
 directStep:2,visual:s=>sourceFolder(s,slip('Courier’s note',clues.join(' ')))+(s.step===2?'<p class="fs-prompt">Tap the site on the map where both clues fit. Quill will fly there.</p>':'')+harborMap(s,sites),
 steps:[slot('Path clue','Pin the words that place the parcel on a path.',clues,1,'Time and clothing do not specify which way the parcel went.'),slot('Landmark clue','Pin the words that narrow the search to one landmark.',clues,3,'Which detail names a feature you can find on the map?'),slot('Search site','Which map site matches both clues?',sites,2,'Trace the named path and landmark together. Use the place where they meet.')],
 submit:'Send Quill',reward:'Quill lands at the '+dir+' '+landmark+'. The parcel hangs beside your two pinned lines.'});}
const quill={title:'Quill’s Parcel Flight',stops:[model('Trace two clues','Kiwi’s note says “north path” and “beside the gate.” Follow both clues to the same place.',
 n=>cards(n?['North path','North gate','Parcel']:['North path','South path','Two gates']),[['Trace to the north gate','The path leaves two places. The gate clue narrows it to one.']],'The parcel is at the intersection of the two clues.'),
 parcel('guided','east','fence','Scraps of ribbon followed the east path.','Blue'),parcel('transfer','west','gate','A trail of yellow twine crossed the west path.','Gold')]};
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
