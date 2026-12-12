import { obsidianTrail as trade } from "./obsidian-trail.mjs?v=first-play-1";
import { evidenceDraft as assembly } from "./evidence-draft.mjs";
import { onInstrument } from "./humanities-bench.mjs?v=first-play-3";
import {installExhibit,marketCrossing} from './museum-installations.mjs?v=atlas-whole-1';
import {esc,workedExample,btn,choices,miss,model,prop,say,slot,source,stage,tags,win} from './field-studio-tools.mjs?v=first-play-3';
const links={
 mesa:'https://www.nps.gov/meve/learn/historyculture/cliff_dwellings_home.htm',pueblo:'https://indianpueblo.org/new-mexicos-19-pueblos/',
 burial:'https://www.nps.gov/afbg/learn/historyculture/archaeology.htm',community:'https://www.nps.gov/afbg/learn/historyculture/activism.htm',
 laguna:'https://indianpueblo.org/guided-by-mny-grandmas-the-pottery-of-myron-sarracino/', fashion:'https://indianpueblo.org/indian-pueblo-cultural-center-exhibition-connects-the-pueblos-and-paris/',
 canada:'https://www.canada.ca/en/democratic-institutions/services/democracy-canada.html',us:'https://www.house.gov/the-house-explained',
 bridge:'https://ich.unesco.org/en/RL/knowledge-skills-and-rituals-related-to-the-annual-renewal-of-the-q-eswachaka-bridge-00594',
 inka:'https://americanindian.si.edu/inkaroad/engineering/video/bridge-qeswachaka.html',
 zemi:'https://americanindian.si.edu/exhibitions/infinityofnations/meso-carib/053753.html',taino:'https://higuayagua.com/?page_id=9',
 glass:'https://www.nps.gov/articles/000/hopewell-culture-obsidian.htm',travel:'https://www.nps.gov/teachers/classrooms/travel-or-trade.htm'};
const archive=(name,text,url)=>source(name,text,url);
function label(kind,title,board,instruction,records,steps,reward){
 return assembly({kind,title,board,instruction,tool:{name:board,place:'Add to the '+(board.includes('drawer')?'drawer':'display'),hint:'Choose the evidence to add. Tap the display to place it, or drag it there.'},visual:s=>{
   const active = board==='Memorial reading table' && kind==='transfer' ? 1 : Math.min(s.step,records.length-1);
   const cards=records.map(([name,text,url])=>archive(name,text,url));
   const recordsHtml=s.delivered||records.length<2?cards.join(''):cards[active]+'<details class="mi-records"><summary>Compare the other record</summary>'+cards.filter((_,i)=>i!==active).join('')+'</details>';
   const exhibit=installExhibit(board,s,steps.length);
   return exhibit+(exhibit&&s.delivered?'<details class="mi-records"><summary>Reopen the source records</summary>'+recordsHtml+'</details>':recordsHtml);
 },steps,submit:board.includes('drawer')?'File my archive entry':board.includes('Memorial')?'Set out the reading card':'Hang my finished label',reward,finishedWork:s=>{
    const title=board==="Memorial reading table"?"For the memorial reading table":board.includes("drawer")?"Argent’s archive entry":"Viky’s museum label";
    const parts=s.pins.map((choice,i)=>'<div><dt>'+esc(steps[i].slot)+'</dt><dd>'+esc(steps[i].options[choice])+'</dd></div>').join("");
    return '<article class="museum-label"><strong>'+esc(title)+'</strong><dl>'+parts+'</dl><small>Based on '+records.map(([name])=>esc(name)).join(' · ')+'</small></article>';
  }});
}
const nps=['Mesa Verde · National Park Service','Archaeologists found stone rooms in hollows in the cliffs. The rooms had different sizes and layouts.',links.mesa];
const ipcc=['Indian Pueblo Cultural Center · Pueblo communities today','The 19 Pueblos of New Mexico are living communities with distinct histories and art traditions.',links.pueblo];
function roomSketch(picked){
 return '<svg class="fs-board" viewBox="0 0 250 118" role="img" aria-label="Practice sketch: two adjoining rooms with a central doorway and stone blocks.">'+
 '<path d="M12 95V28h95v7h125v60z" fill="#ce9e68" stroke="#593b2e" stroke-width="3"/>'+
 [43,61,78].map(y=>'<path d="M13 '+y+'h218" stroke="#876445" stroke-width="2"/>').join('')+
 [34,68,99,141,177,210].map(x=>'<path d="M'+x+' 29v14m8 0v18m-10 0v18m13 0v16" stroke="#886747" fill="none"/>').join('')+
 '<rect x="125" y="61" width="26" height="34" fill="#42372c"/><path d="M108 30v64" stroke="#6d4b34" stroke-width="4"/>'+
 (picked!=null?'<rect x="'+[22,118,97][picked]+'" y="'+[39,54,29][picked]+'" width="'+[54,42,22][picked]+'" height="'+[46,47,70][picked]+'" rx="5" stroke="#fff5a1" stroke-width="5" fill="none"/>':'')+'</svg>';
}
function frameBoard(pick){
  const markers=[["Stone blocks",18,43],["Doorway",58,70],["Shared wall",44,32]];
  const buttons=markers.map(([name,x,y],i)=>'<button type="button" style="position:absolute;left:'+x+'%;top:'+y+'%;transform:translate(-50%,-50%);width:44px;height:44px;min-height:44px;padding:0;border:0;background:transparent;box-shadow:none" data-move="frame" data-value="'+i+'" aria-label="Frame '+esc(name)+'" aria-pressed="'+(pick===i)+'"><span style="display:inline-grid;place-items:center;width:23px;height:23px;border-radius:50%;border:2px solid #714a25;background:'+(pick===i?'#ffcf49':'#fff3cc')+';color:#392713;font-size:14px;font-weight:800">'+(i+1)+'</span></button>').join('');
  return '<div class="exhibit-viewfinder" style="position:relative;max-width:35rem;margin:auto">'+roomSketch(pick)+buttons+'</div><p style="margin:.2rem 0;font-size:.87rem">1 · Stone blocks　2 · Doorway　3 · Shared wall</p>';
}
const frame=stage('guided','Frame a visible room feature','Touch a feature on the sketch to move the gold frame.',()=>({pick:null}),
 s=>prop('Curator’s magnifying frame',frameBoard(s.pick)),s=>s.pick==null?'':'<p class="fs-prompt">Which caption fits your framed detail?</p>'+choices('caption',[['0','Blocks form the wall'],['1','There is an opening'],['2','The rooms share an edge'],['3','We know the builder’s name']],null),
 (s,a,v)=>{if(a==='frame'&&[0,1,2].includes(+v)){s.pick=+v;return {};}if(a==='caption'&&s.pick!=null)return +v===s.pick?win():miss(+v===3?'The sketch shows stones and openings. A record naming the builder would help. Try a caption you can point to.':'Keep the frame in place. Choose a caption for the part inside it.');return {};},s=>['The frame and block label stay together.','The label marks the opening you framed.','The label points to the wall the two rooms share.'][s.pick]);
frame.nextFocus=s=>s.pick==null?'button[data-move="frame"]':'button[data-move="caption"]';
const curator={title:'The Curator’s Evidence',stops:[workedExample({
  title:"What does the doorway tell us?",purpose:"A visitor asks who built the rooms in this practice sketch. Help Viky show what the picture can tell us.",
  instrument:frame,
  steps:[
    {button:"Frame the opening with Kiwi",moves:[["frame","1"]],
      seen:"The gold frame marks an opening in the wall."},
    {button:"Hang a label for the doorway",moves:[["caption","1"]],
      seen:"A doorway is visible inside the frame. A name would need a different clue."}
  ],
  result:"A picture can show a feature. A name or story needs evidence of its own.",nextLabel:"Frame your own detail"
}),frame,
 label('transfer','Connect past and present','Gallery visitor desk','Choose the record that backs up each label. Then pick a question to ask a visitor.',[nps,ipcc],
 [slot('Historic architecture','Which record tells us about stone rooms?',['Mesa Verde park record','Pueblo communities today'],0,'Look for the record describing rooms at the site.'),
 slot('Communities today','What does the Cultural Center tell us about Pueblo communities today?',['Every community uses one style','The Cultural Center describes distinct Pueblo communities and art traditions'],1,'The Center describes variation across living communities.'),
 slot('Open question','Which question would you ask an artist about their own work?',['What does this design mean to you?','Are all rooms the same size?','Which traditions would you like visitors to learn about?'],[0,2],'Choose a question that invites the contributor’s own perspective.')],
 'A visitor can see which record supports the architecture label and which voice speaks about communities today.')]};
const memorialRecords=[
 ['National Park Service · African Burial Ground','Colonial authorities restricted funeral gatherings to at most 12 people and barred burial at night. These rules limited how Africans could gather to mourn.',links.burial],
 ['National Park Service · Community Activism','After the burial ground was rediscovered, African descendant communities advocated for respect, research and a voice in decisions about the site.',links.community]];
const memory={title:'A Memorial Label',stops:[workedExample({
  title:"How can we tell this history with care?",purpose:"Help Viky prepare a memorial label. A record can tell us about a rule. Descendant communities can tell visitors what matters to them.",
  instrument:label("model","Listen to a record","Memorial reading table","",[memorialRecords[0]],[slot("Rule","",["Officials set a limit of 12."],0,""),slot("Question","",["What would you like visitors to remember?"],0,"")],""),
  steps:[
    {button:"Place the rule from the record",moves:[["pick","0"],["pin"]],
      seen:"Colonial authorities limited how many people could gather at a funeral."},
    {button:"Set a question beside it",moves:[["pick","0"],["pin"]],
      seen:"The rule is documented. The question leaves room for people to speak for themselves."}
  ],
  result:"Keep what the record says and what a person might tell you distinct.",nextLabel:"Prepare the memorial label"
}),
 label('guided','Describe a restriction','Memorial reading table','Find the rule. Show visitors how it affected people gathering to remember someone who died.',[memorialRecords[0]],
 [slot('Source detail','Which rule concerns people gathering?',['The ground was outdoors','At most 12 could gather for a funeral'],1,'Find the rule that sets a limit on people.'),
 slot('Label','Which statement stays within that evidence?',['Officials restricted how many could gather to mourn.','The rule tells us how each family chose to mourn.'],0,'A gathering limit is documented. Individual feelings need their own accounts.')],'The label attributes the restriction to colonial authorities.'),
 label('transfer','Invite a family to share','Memorial reading table','Find how the community helped. Choose a question for families whose ancestors are buried here.',memorialRecords,
 [slot('Later account','Which detail belongs to the community-action record?',['Researchers alone made the later decisions','Descendants sought a voice in decisions'],1,'Read the later account describing what community members did.'),
 slot('Question to offer','Choose a question that leaves room for the person’s own perspective.',['How would you like visitors to remember this place?','Would you like to share something this label leaves out?','Why did every family think the same way?'],[0,1],'Ask without assuming how everyone feels.')],
 'Your card names the source and invites families to share what matters to them.')]};
const cultureSources=[
 ['2018 mug project · Myron Sarracino, Laguna Pueblo · Indian Pueblo Cultural Center','Sarracino describes choosing a Laguna rainbow design for his mug and teaching pottery in his village.',links.laguna],
 ['2025 exhibition · Sage Mountainflower · Indian Pueblo Cultural Center','The Center describes Mountainflower’s clothing collection drawing inspiration from black-on-black pottery associated with Maria and Julian Martinez of San Ildefonso Pueblo.',links.fashion]];
const culture={title:'A Living Community Label',stops:[workedExample({
  title:"Whose story goes with this mug?",purpose:"Visitors need to know who made the work before they compare it with another. Help Viky attach the maker’s own account.",
  instrument:label("model","Meet the maker","Maker’s worktable","",[cultureSources[0]],[slot("Maker","",["Myron Sarracino"],0,""),slot("Mug detail","",["Laguna rainbow design"],0,"")],""),
  steps:[
    {button:"Attach the maker’s name",moves:[["pick","0"],["pin"]],
      seen:"Myron Sarracino describes his own Laguna Pueblo mug."},
    {button:"Hang the design detail",moves:[["pick","0"],["pin"]],
      seen:"The rainbow belongs on the label for this mug. Other artists can make different choices."}
  ],
  result:"Keep an artist, a work and its account together.",nextLabel:"Label a work for the gallery"
}),
 label('guided','Label one mug','Maker’s worktable','Keep a claim about this mug attached to this artist’s account.',[cultureSources[0]],
 [slot('Attribution','Who explains the choice?',['Myron Sarracino','The clothing exhibition curator'],0,'Use the source byline.'),
 slot('Supported detail','What did the artist choose for this mug?',['A pattern from the clothing exhibit','A Laguna rainbow design'],1,'Read about this particular mug.')],'The visitor can trace the detail to the maker.'),
 label('transfer','Pair two artists’ accounts','Comparison case','Pick one detail from each year. Use the two details to compare the artists’ work.',cultureSources,
 [slot('2018 detail','Which detail belongs beside Sarracino’s account?',['Pottery classes in his village','A clothing runway'],0,'Keep the projects and dates distinct.'),
 slot('2025 detail','Which detail belongs in the exhibition account?',['A village pottery class','A clothing collection inspired by pottery'],1,'Identify the collection described in this source.'),
 slot('Comparison','Which comparison can these sources support?',['Both connect art to particular people and places.','They use different media: a mug and clothing.','The mug and the clothing come from one artist.'],[0,1],'These examples support a comparison between works, not a claim about everyone.')],
 'The case holds two named accounts and an interpretation that both can support.')]};
const civicRecords=[['Government of Canada · Democracy in Canada','Canadian voters elect members of the House of Commons.',links.canada],['United States House of Representatives · The House Explained','U.S. voters elect members of the House of Representatives.',links.us]];
function shipPlan(kind,fare,need){
 const fares=[fare,9],changed=need==='toll';return stage(kind,changed?'Deliver the cart without stairs':'Choose the market crossing',changed?'The cart cannot climb steps. Find a ramp and pay a fare within Viky’s 10-token budget.':'Viky has 10 tokens. Send the apple cart on the cheaper crossing. Subtract its fare from 10 to find what stays in the purse.',
 ()=>({route:null,cost:null}),s=>prop('Market route chart',marketCrossing(s,fares)+'<div class="mi-market-order">'+archive('Market order',changed?'Today the north landing has steps. Its cheap fare cannot get the cart up the steps. Find the route the cart can use.':'Choose the lower total fare. Both landings can take today’s cart.')+'</div>'+meterRoutes(fares,changed)+'<div class="hm-purse" aria-label="Ten-token purse">'+Array.from({length:10},(_,i)=>'<i class="'+(s.cost!=null&&i<fares[s.cost]?'paid':'')+'">●</i>').join('')+'</div>'+tags(s.route!=null?['Route: '+['North','South'][s.route]]:[])),
 s=>s.arrived&&changed?source('A message for Viky','The crew wants a ramp at the cheaper landing. Who can bring that request to the council?')+choices('petition',[['0','The person collecting the toll'],['1','An elected local representative']],null):choices('route',[['0','North crossing'],['1','South crossing']],s.route)+ (s.route==null?'':choices('cost',fares.map((n,i)=>[String(i),'Spend '+n+' tokens']),s.cost)+btn('ship','','Run the apple ferry',s.cost==null?'disabled':'')),
 (s,a,v)=>{if(s.arrived&&changed){
   if(a!=='petition')return {};
   if(v!=='1')return miss('The collector takes fares. Who represents residents when the council decides what to build?');
   s.sentQuestion=true;return win();
 }if(a==='route'&&[0,1].includes(+v)){s.route=+v;s.cost=null;return {};}if(a==='cost'&&s.route!=null){s.cost=+v;return {};}
 if(a==='ship'&&s.cost!=null){if(fares[s.cost]!==fares[s.route])return miss('Your proposed spending must match the selected crossing.');if(s.route!==(changed?1:fares[0]<fares[1]?0:1))return miss(changed?'The cart stops at the north steps. Keep your cargo and choose a landing with a ramp.':'The shipment seeks the lower fare. Compare both totals.');s.arrived=true;return changed?say('The apples arrived. Send the crew’s request for a ramp.'):win();}return {};},
 s=>'The cart reaches the market. The crew spends '+fares[s.route]+' tokens, leaving '+(10-fares[s.route])+'.'+(s.sentQuestion?' Viky forwards the crew’s ramp request to its representative.':''));}
function meterRoutes(fares,limited){return tags(['North · '+fares[0]+' tokens · '+(limited?'steps':'level landing'),'South · '+fares[1]+' tokens · ramp']);}
const civic={title:'The Council Desk',stops:[workedExample({
  title:"Who gets to speak for voters?",purpose:"Help Viky answer a visitor comparing Canada and the United States. Start by comparing the same kind of decision in both places.",
  instrument:label("model","Compare records","Council records","",civicRecords,[slot("Canada","",["Voters elect members of the House of Commons."],0,""),slot("United States","",["Voters elect members of the House of Representatives."],0,"")],""),
  steps:[
    {button:"Place the Canadian chamber",moves:[["pick","0"],["pin"]],
      seen:"Canadian voters elect members of the House of Commons."},
    {button:"Place the U.S. chamber beside it",moves:[["pick","0"],["pin"]],
      seen:"Voters also elect the U.S. House of Representatives. The names are different, but the records answer the same question."}
  ],
  result:"Use both records to say exactly what is alike.",nextLabel:"Prepare the visitor’s comparison"
}),
 label('guided','Prepare a council comparison','Council records','Check who voters elect in Canada and the United States. Then compare the two groups.',civicRecords,
 [slot('Canada','Which elected chamber does the Canadian source name?',['House of Commons','House of Representatives'],0,'Check the Canadian record.'),
 slot('United States','Which one appears in the U.S. record?',['House of Commons','House of Representatives'],1,'Use the United States record.'),
 slot('Comparison','What is true in both countries?',['Voters elect members of the named chambers.','The two elected chambers have the same name.'],0,'Compare only the feature both sources establish.')],'The council has a limited, supported civic comparison.'),
 shipPlan('mission',6,'cheapest'),shipPlan('transfer',6,'toll')]};
const bridgeSources=[['Smithsonian National Museum of the American Indian · Q’eswachaka','Quechua communities make grass cord and combine cords into cables for the suspended crossing in Peru.',links.inka],
 ['UNESCO · Q’eswachaka renewal, inscribed 2013','Four Quechua-speaking communities take part in the annual renewal of the bridge across the Apurímac River.',links.bridge]];
function cableWorkshop(){
 return assembly({kind:"guided",title:"Make a cable for the crossing",board:"Cable workshop",
  instruction:"Work at Viky’s model bench. Choose what goes on the spindle, then turn it. Watch what you can make from each material.",
  visual:s=>'<div class="cable-spindle" data-wound="'+s.pins.length+'" role="img" aria-label="'+["Loose grass on the spindle","Twisted grass cord on the spindle","Wound cable fastened across the model"][s.pins.length]+'"><i></i><i></i><i></i><b></b></div>'+installExhibit("Cable workshop",s,2),
  tool:{name:"spindle",place:"Turn the spindle",hint:"Choose a material and tap Turn the spindle, or drag it onto the spindle."},
  steps:[slot("Material","Which material did the builders start with?",["Local grass strands","Finished bridge deck"],0,"The builders make cords from grass. A deck belongs much later.","Twist into a cord"),
   slot("Cable","What should Viky wind around the spindle now?",["Several grass cords","Loose blades alone"],0,"A cable is made of smaller cords twisted together.","Wind the cable")],
  submit:"Wind the cable",reward:"Your grass cords make a cable. On the museum model it reaches the opposite bank."});
}
const bridge={title:'The Woven Crossing',stops:[workedExample({
  title:"Can grass hold up a crossing?",purpose:"Help Viky build a museum model of the Q’eswachaka in Peru. Quechua communities combine grass cords into strong cables to span a river gorge.",
  instrument:cableWorkshop(),
  steps:[
    {button:"Twist grass into a practice cord",moves:[["pick","0"],["pin"]],
      seen:"Twisting the loose grass makes a cord you can hold."},
    {button:"Wind cords into a cable",moves:[["pick","0"],["pin"]],
      seen:"Several cords wind together to make a thicker cable. The museum model now spans the gap."}
  ],
  result:"Small parts work together. Use what the communities do to build and explain the crossing.",nextLabel:"Operate the cable workshop"
}),
 cableWorkshop(),
 label('transfer','Connect the crossing to its place','Canyon exhibit','Help visitors see why the bridge needs cables and who rebuilds it. Pick a detail, then add it to the display.',bridgeSources,
 [slot('Terrain','What does the design need to cross?',['A deep river gorge','A low, dry path'],0,'The bridge crosses the Apurímac River.'),
 slot('Design','What can span between the banks?',['A suspended cable crossing','A stairway ending at the water'],0,'Think about the open space between the two banks.'),
 slot('Maintenance','Who works together to rebuild this bridge?',['One village renews it for the other three','Four communities participate in renewal'],1,'Look for how many communities rebuild the bridge together.')],
 'The exhibit links a suspended crossing to its setting and to the communities whose work renews it.')]};
const caribSources=[['Smithsonian NMAI · Taíno ceramic figure, about 1200–1500 CE','The museum documents a ceramic figure of Deminán Caracaracol collected in Quisqueya, in what is now the Dominican Republic.',links.zemi],
 ['Higuayagua Taíno · community account today','Higuayagua describes its members’ Caribbean roots and its work sharing Taíno cultural continuity. This is the community’s own description.',links.taino]];
const caribbean={title:'Voices in a Caribbean Exhibit',stops:[workedExample({
  title:"Who can tell visitors about Taíno life today?",purpose:"Viky is building a case with two voices. Give a historic object its own date and a living community its own voice.",
  instrument:label("model","Begin the two displays","Island exhibit","",caribSources,[slot("Object","",["Ceramic figure from Quisqueya"],0,""),slot("Community","",["Higuayagua’s account of its work today"],0,"")],""),
  steps:[
    {button:"Place the historic object record",moves:[["pick","0"],["pin"]],
      seen:"The museum recorded a ceramic figure from Quisqueya, made about 1200–1500 CE."},
    {button:"Add the community’s account",moves:[["pick","0"],["pin"]],
      seen:"Higuayagua describes its own work today. The figure and the community answer different questions."}
  ],
  result:"Keep the date and the speaker attached to each account.",nextLabel:"Build the historical label"
}),
 label('guided','Place the historical label','Island exhibit','Use the museum record to label the figure and say when it was made.',[caribSources[0]],
 [slot('Material','Which detail belongs to this object record?',['A present-day spoken language','A ceramic figure'],1,'Find the material the museum identified.'),
 slot('Time','Which label dates this object?',['About 1200–1500 CE','About 1500–1800 CE'],0,'Find the date for when the figure was made.')],'The historical label gives the museum’s material and date range.'),
 label('transfer','Set a two-voice label','Island exhibit','Label the old figure. Find what the community says about its work today. Then choose a question to ask.',caribSources,
 [slot('Object evidence','Which claim can the historical record support?',['A ceramic Taíno figure is documented from Quisqueya.','The figure records Higuayagua’s work today.'],0,'Use the historical object for its own place and time.'),
 slot('Living voice','Which source can speak to Higuayagua’s current work?',['The museum record about the figure','Higuayagua’s own account'],1,'A community’s description provides a contemporary voice.'),
 slot('Question','What could you ask a contributor?',['Which part of this story would you like us to share?','What would you add about your community’s work today?','What does every Caribbean person believe?'],[0,1],'Invite a perspective without asking one person to speak for everyone.')],
 'The new label places an attributed historic object beside a living community account.')]};
const obsRecord=['Hopewell obsidian · National Park Service','Material in Ohio artifacts has been traced to origins including Obsidian Cliff in Wyoming and Bear Gulch in Idaho. That fact alone does not trace an individual person’s whole journey.',links.glass];
const argent={title:'Argent’s Archive Desk',stops:[workedExample({
  title:"What can Argent put in the archive?",purpose:"A ledger says three rolls of cloth went aboard the Rose. Help Viky sort a known fact from a possible next event.",
  instrument:label("model","Open the ledger","Archive drawers","",[["Practice ledger","Tuesday: three rolls of cloth loaded on the Rose."]],[slot("Recorded","",["Cloth aboard the Rose"],0,""),slot("Possible","",["It may have been sold later"],0,""),slot("Next source","",["A receipt for that shipment"],0,"")],""),
  steps:[
    {button:"File what was recorded",moves:[["pick","0"],["pin"]],
      seen:"The ledger puts the cloth aboard the Rose. It never names a buyer."},
    {button:"File the possible sale and its missing clue",moves:[["pick","0"],["pin"],["pick","0"],["pin"]],
      seen:"A sale goes in the possible drawer. A matching receipt could support it."}
  ],
  result:"Choose a drawer by asking what the record actually says.",nextLabel:"Open Argent’s next ledger"
}),
 label('guided','Open the practice ledger','Archive drawers','What happened to the apples after loading? Sort what we know from what we still need to check.',[['Invented practice ledger','Monday: 4 baskets of apples loaded on the Dawn.']],
 [slot('Recorded','Which shelf label repeats a documented fact?',['A buyer ate the apples','Four baskets loaded'],1,'Read only what the ledger states.'),
 slot('Possible','Which label needs more evidence?',['The apples may have reached a market.','The boat’s name is Dawn.'],0,'Look for a proposed later event.'),
 slot('Research drawer','What would show someone bought these apples?',['A market receipt naming this shipment','A drawing of the boat before loading'],0,'Find a record of a sale that names this load of apples.')],'The recorded entry, possible route and research question are filed separately.'),
 label('transfer','Open the obsidian archive','Evidence drawers','Read the park record. Sort what it proves about the stone from what is still a mystery.',[obsRecord],
 [slot('Supported','What do the stones tell the park researchers?',['Some Ohio artifacts contain obsidian traced to western sources.','The same trader took all the glass to Ohio.'],0,'Geological matching supports a material origin.'),
 slot('Uncertain','We know where the stone started and ended. What is still a mystery?',['Is obsidian named in the record?','What exact route did a particular piece take?'],1,'Even a strong source match cannot trace every intermediate movement.'),
 slot('Research next','What could help us trace the missing steps?',['A map showing the two endpoints again','A dated, sourced find between the endpoints'],1,'Look for a record linking a place and time to the material.')],
 'Argent keeps the documented origin, uncertain route and research lead in three separate drawers.')]};
const newLedger=label('transfer','The undelivered sail','Evidence drawers','A visitor says the Dawn delivered a blue sail. Check the ship names on the ledger and receipt before you file that claim.',
  [['Invented harbor ledger · Wednesday','One blue sail was loaded aboard the Dawn for Bay Dock.'],
   ['Invented shop receipt · Thursday','One blue sail purchased at Bay Dock. Boat named on the receipt: Starling.']],
  [slot('Recorded','Which record entry can Argent stand behind?',['A blue sail was loaded aboard the Dawn.','The Dawn sold its sail at Bay Dock.'],0,'The ledger records loading. The receipt names the Starling.'),
   slot('Uncertain','What remains open?',['Was the Starling named on the receipt?','Did the Dawn deliver its blue sail?'],1,'Check the boat name on each record. The receipt does not identify the Dawn.'),
   slot('Ask for a record','What evidence would answer the visitor?',['A painting of a blue sail','An arrival record naming the Dawn and its sail'],1,'Look for the ship, the sail and its arrival together.')],
  'Argent records the loaded sail and keeps its arrival open. A receipt for a different ship cannot establish the Dawn’s delivery.');
const previousArchive=argent.stops[2];
argent.stops[2]={...newLedger,title:'Investigate the archive claim',instruction:s=>(s.caseId==='sail'?newLedger:previousArchive).instruction,initial:()=>({...newLedger.initial(),caseId:'sail'}),view:s=>(s.caseId==='sail'?newLedger:previousArchive).view(s),
 act:(s,a,v)=>(s.caseId==='sail'?newLedger:previousArchive).act(s,a,v),reward:s=>s.caseId==='sail'?newLedger.reward:previousArchive.reward};
export const historyStudio={curator,memory,culture,civic,bridge,caribbean,trade,'guardian-history':argent};

// The ship, map pins and viewfinder each keep their controls attached to the instrument.
curator.stops[1]=onInstrument(curator.stops[1]);
civic.stops=civic.stops.map(stop=>stop.kind!=="model" && !stop.bind?onInstrument(stop):stop);

for(const [game,records] of [[curator,[nps,ipcc]],[memory,memorialRecords],[culture,cultureSources],[civic,civicRecords],[bridge,bridgeSources],[caribbean,caribSources],[argent,[obsRecord]]]){
  game.references=records.map(([name,,href])=>[name,href]);
}
