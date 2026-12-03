import { obsidianTrail as trade } from "./obsidian-trail.mjs?v=first-play-1";
import { evidenceBench as assembly, onInstrument } from "./humanities-bench.mjs?v=first-play-3";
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
const archive=(name,text)=>source(name,text);
function label(kind,title,board,instruction,records,steps,reward){
 return assembly({kind,title,board,instruction,tool:{name:board,place:'Add to the '+(board.includes('drawer')?'drawer':'display'),hint:'Choose the evidence to add. Tap the display to place it, or drag it there.'},visual:s=>{
   const recordsHtml=records.map(([name,text,url])=>archive(name,text,url)).join('');
   const exhibit=installExhibit(board,s,steps.length);
   return exhibit+(exhibit&&s.delivered?'<details class="mi-records"><summary>Reopen the source records</summary>'+recordsHtml+'</details>':recordsHtml);
 },steps,submit:'Set the exhibit label',reward,finishedWork:s=>{
    const title=board==="Memorial reading table"?"For the memorial reading table":board.includes("drawer")?"Argent’s archive entry":"Viky’s museum label";
    const parts=s.pins.map((choice,i)=>'<div><dt>'+esc(steps[i].slot)+'</dt><dd>'+esc(steps[i].options[choice])+'</dd></div>').join("");
    return '<article class="museum-label"><strong>'+esc(title)+'</strong><dl>'+parts+'</dl></article>';
  }});
}
const nps=['Mesa Verde · National Park Service','Archaeologists document masonry rooms built in alcoves. Room sizes and arrangements vary among sites.',links.mesa];
const ipcc=['Indian Pueblo Cultural Center · Pueblo communities today','The 19 Pueblos of New Mexico are living communities with distinct histories and art traditions.',links.pueblo];
function roomSketch(picked){
 return '<svg class="fs-board" viewBox="0 0 250 118" role="img" aria-label="Practice sketch: two adjoining rooms with a central doorway and stone blocks.">'+
 '<path d="M12 95V28h95v7h125v60z" fill="#ce9e68" stroke="#593b2e" stroke-width="3"/>'+
 [43,61,78].map(y=>'<path d="M13 '+y+'h218" stroke="#876445" stroke-width="2"/>').join('')+
 [34,68,99,141,177,210].map(x=>'<path d="M'+x+' 29v14m8 0v18m-10 0v18m13 0v16" stroke="#886747" fill="none"/>').join('')+
 '<rect x="125" y="61" width="26" height="34" fill="#42372c"/><path d="M108 30v64" stroke="#6d4b34" stroke-width="4"/>'+
 (picked!=null?'<rect x="'+[22,118,97][picked]+'" y="'+[39,54,29][picked]+'" width="'+[54,42,22][picked]+'" height="'+[46,47,70][picked]+'" rx="5" stroke="#fff5a1" stroke-width="5" fill="none"/>':'')+'</svg>';
}
const frame=stage('guided','Frame a visible room feature','Move a gold frame over part of the practice sketch. Choose a label you could support from that framed detail.',()=>({pick:null}),
 s=>prop('Curator’s magnifying frame',roomSketch(s.pick)),s=>choices('frame',[['0','Stone blocks'],['1','Doorway'],['2','Shared wall']],s.pick)+
 (s.pick==null?'':choices('caption',[['0','Blocks form the wall'],['1','There is an opening'],['2','The rooms share an edge'],['3','We know the builder’s name']],null)),
 (s,a,v)=>{if(a==='frame'&&[0,1,2].includes(+v)){s.pick=+v;return {};}if(a==='caption'&&s.pick!=null)return +v===s.pick?win():miss('Keep your frame. Which label describes what is actually inside it?');return {};},s=>['The frame and block label stay together.','The label marks the opening you framed.','The label points to the wall the two rooms share.'][s.pick]);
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
 label('transfer','Connect past and present','Gallery visitor desk','Choose which source supports each label. Keep a separate question open for a future contributor.',[nps,ipcc],
 [slot('Historic architecture','Which source can support the masonry-room label?',['Mesa Verde park record','Contemporary community overview'],0,'Look for the record describing rooms at the site.'),
 slot('Communities today','Which detail can you attribute to the contemporary account?',['Every community uses one style','The Cultural Center describes distinct Pueblo communities and art traditions'],1,'The Center describes variation across living communities.'),
 slot('Open question','What would a specific artist or community member be best placed to explain?',['What does this design mean to you?','Are all rooms the same size?','Which traditions would you like visitors to learn about?'],[0,2],'Choose a question that invites the contributor’s own perspective.')],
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
 label('guided','Describe a restriction','Memorial reading table','Attach one documented detail to a respectful statement about how the rule limited mourning.',[memorialRecords[0]],
 [slot('Source detail','Which rule concerns people gathering?',['The ground was outdoors','At most 12 could gather for a funeral'],1,'Find the rule that sets a limit on people.'),
 slot('Label','Which statement stays within that evidence?',['Officials restricted how many could gather to mourn.','The rule tells us how each family chose to mourn.'],0,'A gathering limit is documented. Individual feelings need their own accounts.')],'The label attributes the restriction to colonial authorities.'),
 label('transfer','Prepare a consultation card','Memorial reading table','Pair the record of community action with a question for descendant contributors.',memorialRecords,
 [slot('Later account','Which detail belongs to the community-action record?',['Researchers alone made the later decisions','Descendants sought a voice in decisions'],1,'Read the later account describing what community members did.'),
 slot('Question to offer','Choose a question that leaves room for the person’s own perspective.',['How would you like visitors to remember this place?','Would you like to share something this label leaves out?','Why did every family think the same way?'],[0,1],'Ask without assuming how everyone feels.')],
 'The attributed label and an open question are ready for community consultation.')]};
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
 label('transfer','Pair two artists’ accounts','Comparison case','Clip one detail from each dated account, then choose a defensible comparison.',cultureSources,
 [slot('2018 detail','Which detail belongs beside Sarracino’s account?',['Pottery classes in his village','A clothing runway'],0,'Keep the projects and dates distinct.'),
 slot('2025 detail','Which detail belongs in the exhibition account?',['A village pottery class','A clothing collection inspired by pottery'],1,'Identify the collection described in this source.'),
 slot('Comparison','Which comparison can these sources support?',['Both connect art to particular people and places.','They use different media: a mug and clothing.','The mug and the clothing come from one artist.'],[0,1],'These examples support a comparison between works, not a claim about everyone.')],
 'The case holds two named accounts and an interpretation that both can support.')]};
const civicRecords=[['Government of Canada · Democracy in Canada','Canadian voters elect members of the House of Commons.',links.canada],['United States House of Representatives · The House Explained','U.S. voters elect members of the House of Representatives.',links.us]];
function shipPlan(kind,fare,need){
 const fares=[fare,9],changed=need==='toll';return stage(kind,'Choose the market crossing','Viky has 10 tokens. Send the apple cart on the cheaper crossing. Tip: subtract the fare from 10 to see what stays in the purse.',
 ()=>({route:null,cost:null}),s=>prop('Market route chart',marketCrossing(s,fares)+'<div class="mi-market-order">'+archive('Market order',changed?'Market-day toll: the north fare rose from 6 to 10. Both landings fit the cart. Revise to the lower total fare.':'Choose the lower total fare. Both landings can take today’s cart.')+'</div>'+meterRoutes(fares,false)+'<div class="hm-purse" aria-label="Ten-token purse">'+Array.from({length:10},(_,i)=>'<i class="'+(s.cost!=null&&i<fares[s.cost]?'paid':'')+'">●</i>').join('')+'</div>'+tags(s.route!=null?['Route: '+['North','South'][s.route]]:[])),
 s=>s.arrived&&changed?source('A message for Viky','The crew wants to ask about the new toll. Who should receive its question about a public decision?')+choices('petition',[['0','The person collecting the toll'],['1','An elected local representative']],null):choices('route',[['0','North crossing'],['1','South crossing']],s.route)+ (s.route==null?'':choices('cost',fares.map((n,i)=>[String(i),'Spend '+n+' tokens']),s.cost)+btn('ship','','Run the apple ferry',s.cost==null?'disabled':'')),
 (s,a,v)=>{if(s.arrived&&changed){
   if(a!=='petition')return {};
   if(v!=='1')return miss('The collector takes the posted fare. Who can speak for residents about changing the rule?');
   s.sentQuestion=true;return win();
 }if(a==='route'&&[0,1].includes(+v)){s.route=+v;s.cost=null;return {};}if(a==='cost'&&s.route!=null){s.cost=+v;return {};}
 if(a==='ship'&&s.cost!=null){if(fares[s.cost]!==fares[s.route])return miss('Your proposed spending must match the selected crossing.');if(s.route!==(fares[0]<fares[1]?0:1))return miss(changed?'The toll changed the north fare. Compare the revised fares to keep more tokens for the crew.':'The shipment seeks the lower fare. Compare both totals.');s.arrived=true;return changed?say('The apples arrived. Send the crew’s question about the toll.'):win();}return {};},
 s=>'The cart reaches the market. The crew spends '+fares[s.route]+' tokens, leaving '+(10-fares[s.route])+'.'+(s.sentQuestion?' Viky forwards the crew’s toll question to its representative.':''));}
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
 label('guided','Prepare a council comparison','Council records','Use both records to make a comparison about the named chambers.',civicRecords,
 [slot('Canada','Which elected chamber does the Canadian source name?',['House of Commons','House of Representatives'],0,'Check the Canadian record.'),
 slot('United States','Which one appears in the U.S. record?',['House of Commons','House of Representatives'],1,'Use the United States record.'),
 slot('Comparison','What follows from both?',['Voters elect members of the named chambers.','The two elected chambers have the same name.'],0,'Compare only the feature both sources establish.')],'The council has a limited, supported civic comparison.'),
 shipPlan('mission',6,'cheapest'),shipPlan('transfer',10,'toll')]};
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
 label('transfer','Connect the crossing to its place','Canyon exhibit','Pin the gorge constraint and an attributed account of who maintains the Q’eswachaka.',bridgeSources,
 [slot('Terrain','What does the design need to cross?',['A deep river gorge','A low, dry path'],0,'The bridge crosses the Apurímac River.'),
 slot('Design','What can span between the banks?',['A suspended cable crossing','A stairway ending at the water'],0,'Think about the open space between the two banks.'),
 slot('Maintenance','Which detail comes from the renewal account?',['One village renews it for the other three','Four communities participate in renewal'],1,'The account identifies collective work.')],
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
 label('guided','Place the historical label','Island exhibit','Use the museum record to identify what the historical object establishes.',[caribSources[0]],
 [slot('Material','Which detail belongs to this object record?',['A present-day spoken language','A ceramic figure'],1,'Find the material the museum identified.'),
 slot('Time','Which label dates this object?',['About 1200–1500 CE','About 1500–1800 CE'],0,'Find the date for when the figure was made.')],'The historical label gives the museum’s material and date range.'),
 label('transfer','Set a two-voice label','Island exhibit','Choose an account for Taíno history and one for living Taíno perspectives. Give a contributor an open question.',caribSources,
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
 label('guided','Open the practice ledger','Archive drawers','Sort the record and decide what would establish the later event.',[['Invented practice ledger','Monday: 4 baskets of apples loaded on the Dawn.']],
 [slot('Recorded','Which shelf label repeats a documented fact?',['A buyer ate the apples','Four baskets loaded'],1,'Read only what the ledger states.'),
 slot('Possible','Which label needs more evidence?',['The apples may have reached a market.','The boat’s name is Dawn.'],0,'Look for a proposed later event.'),
 slot('Research drawer','What would test that proposed sale?',['A market receipt naming this shipment','A drawing of the boat before loading'],0,'Seek an identifiable record linking the load to a later event.')],'The recorded entry, possible route and research question are filed separately.'),
 label('transfer','Open the obsidian archive','Provenance drawers','Apply the same method to an attributed historical record. Keep the unresolved part visible.',[obsRecord],
 [slot('Supported','Which claim is grounded in the NPS material evidence?',['Some Ohio artifacts contain obsidian traced to western sources.','The same trader took all the glass to Ohio.'],0,'Geological matching supports a material origin.'),
 slot('Uncertain','Which question is still open from the endpoint evidence alone?',['Is obsidian named in the record?','What exact route did a particular piece take?'],1,'Even a strong source match cannot trace every intermediate movement.'),
 slot('Research next','What could add evidence?',['A map showing the two endpoints again','A dated, sourced find between the endpoints'],1,'Look for a record linking a place and time to the material.')],
 'Argent keeps the documented origin, uncertain route and research lead in three separate drawers.')]};
export const historyStudio={curator,memory,culture,civic,bridge,caribbean,trade,'guardian-history':argent};

// The ship, map pins and viewfinder each keep their controls attached to the instrument.
curator.stops[1]=onInstrument(curator.stops[1]);
civic.stops=civic.stops.map(stop=>stop.kind!=="model" && !stop.bind?onInstrument(stop):stop);

for(const [game,records] of [[curator,[nps,ipcc]],[memory,memorialRecords],[culture,cultureSources],[civic,civicRecords],[bridge,bridgeSources],[caribbean,caribSources],[argent,[obsRecord]]]){
  game.references=records.map(([name,,href])=>[name,href]);
}
