import { evidenceBench as assembly, onInstrument } from "./humanities-bench.mjs?v=atlas-whole-1";
import {installExhibit,marketCrossing} from './museum-installations.mjs?v=atlas-whole-1';
import {btn,choices,esc,miss,model,prop,say,slot,source,stage,tags,win} from './field-studio-tools.mjs?v=atlas-whole-1';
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
 return assembly({kind,title,board,instruction,visual:s=>{
   const recordsHtml=records.map(([name,text,url])=>archive(name,text,url)).join('');
   const exhibit=installExhibit(board,s,steps.length);
   return exhibit+(exhibit&&s.delivered?'<details class="mi-records"><summary>Reopen the source records</summary>'+recordsHtml+'</details>':recordsHtml);
 },steps,submit:'Set the exhibit label',reward});}
const studioLesson=(title,instruction,example,steps,reward)=>model(title,instruction,n=>example(n),steps,reward);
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
const curator={title:'The Curator’s Evidence',stops:[studioLesson('Look before labeling','Kiwi inspects a sketch. A drawing can support a visible feature. It cannot name an unknown builder.',
 n=>roomSketch(n?1:null),[['Frame an opening','Look for something you can point to.'],['Add a visible-detail label','The frame encloses a doorway.']],'The label points to the framed evidence.'),frame,
 label('transfer','Connect past and present','Gallery visitor desk','Choose which source supports each label. Keep a separate question open for a future contributor.',[nps,ipcc],
 [slot('Historic architecture','Which source can support the masonry-room label?',['Mesa Verde park record','Contemporary community overview'],0,'Look for the record describing rooms at the site.'),
 slot('Communities today','Which detail can you attribute to the contemporary account?',['Every community uses one style','The Cultural Center describes distinct Pueblo communities and art traditions'],1,'The Center describes variation across living communities.'),
 slot('Open question','What would a specific artist or community member be best placed to explain?',['What does this design mean to you?','Are all rooms the same size?','Which traditions would you like visitors to learn about?'],[0,2],'Choose a question that invites the contributor’s own perspective.')],
 'A visitor can see which record supports the architecture label and which voice speaks about communities today.')]};
const memorialRecords=[
 ['National Park Service · African Burial Ground','Colonial authorities restricted funeral gatherings to at most 12 people and barred burial at night. These rules limited how Africans could gather to mourn.',links.burial],
 ['National Park Service · Community Activism','After the burial ground was rediscovered, African descendant communities advocated for respect, research and a voice in decisions about the site.',links.community]];
const memory={title:'A Memorial Label',stops:[studioLesson('Make room for people’s voices','Help prepare a quiet reading space. Attach a documented detail and leave space for a question. People choose what they wish to share.',
 n=>tags(n?['Documented detail','A question for consultation']:['Memorial reading desk']),[['Prepare the label','A record can establish a rule. It does not tell us every individual’s feelings.'],['Set out the question card','A question leaves room for a descendant contributor’s own words.']],'The label and consultation card sit side by side.'),
 label('guided','Describe a restriction','Memorial reading table','Attach one documented detail to a respectful statement about how the rule limited mourning.',[memorialRecords[0]],
 [slot('Source detail','Which rule concerns people gathering?',['The ground was outdoors','At most 12 could gather for a funeral'],1,'Find the rule that sets a limit on people.'),
 slot('Label','Which statement stays within that evidence?',['Officials restricted how many could gather to mourn.','Every family felt exactly the same way.'],0,'A gathering limit is documented. Individual feelings need their own accounts.')],'The label attributes the restriction to colonial authorities.'),
 label('transfer','Prepare a consultation card','Memorial reading table','Pair the record of community action with a question for descendant contributors.',memorialRecords,
 [slot('Later account','Which detail belongs to the community-action record?',['The memorial cost is known','Descendants sought a voice in decisions'],1,'Read the later account describing what community members did.'),
 slot('Question to offer','Choose a question that leaves room for the person’s own perspective.',['How would you like visitors to remember this place?','Would you like to share something this label leaves out?','Why did every family think the same way?'],[0,1],'Ask without assuming how everyone feels.')],
 'The attributed label and an open question are ready for community consultation.')]};
const cultureSources=[
 ['2018 mug project · Myron Sarracino, Laguna Pueblo · Indian Pueblo Cultural Center','Sarracino describes choosing a Laguna rainbow design for his mug and teaching pottery in his village.',links.laguna],
 ['2025 exhibition · Sage Mountainflower · Indian Pueblo Cultural Center','The Center describes Mountainflower’s clothing collection drawing inspiration from black-on-black pottery associated with Maria and Julian Martinez of San Ildefonso Pueblo.',links.fashion]];
const culture={title:'A Living Community Label',stops:[studioLesson('Keep the maker with the work','A maker’s account can explain a particular work. Pin the name and date to a label before comparing it with another.',
 n=>archive(...cultureSources[0])+tags(n?['Myron Sarracino','Laguna Pueblo','Rainbow design']:['Maker','Detail']),
 [['Attach the maker','Read which artist describes the choice.'],['Attach the detail','The rainbow is a detail of this mug. It does not describe every artist’s work.']],'Name, work and source stay together.'),
 label('guided','Label one mug','Maker’s worktable','Keep a claim about this mug attached to this artist’s account.',[cultureSources[0]],
 [slot('Attribution','Who explains the choice?',['Myron Sarracino','An unnamed visitor'],0,'Use the source byline.'),
 slot('Supported detail','What did the artist choose for this mug?',['Every artist follows one design','A Laguna rainbow design'],1,'Read about this particular mug.')],'The visitor can trace the detail to the maker.'),
 label('transfer','Pair two artists’ accounts','Comparison case','Clip one detail from each dated account, then choose a defensible comparison.',cultureSources,
 [slot('2018 detail','Which detail belongs beside Sarracino’s account?',['Pottery classes in his village','A clothing runway'],0,'Keep the projects and dates distinct.'),
 slot('2025 detail','Which detail belongs in the exhibition account?',['A village pottery class','A clothing collection inspired by pottery'],1,'Identify the collection described in this source.'),
 slot('Comparison','Which comparison can these sources support?',['Both connect art to particular people and places.','They use different media: a mug and clothing.','Every Pueblo artist makes the same objects.'],[0,1],'These examples support a comparison between works, not a claim about everyone.')],
 'The case holds two named accounts and an interpretation that both can support.')]};
const civicRecords=[['Government of Canada · Democracy in Canada','Canadian voters elect members of the House of Commons.',links.canada],['United States House of Representatives · The House Explained','U.S. voters elect members of the House of Representatives.',links.us]];
function shipPlan(kind,fare,need){
 const fares=[fare,9],changed=need==='toll';return stage(kind,'Choose the market crossing','Viky has 10 tokens. Send the apple cart on the cheaper crossing. Tip: subtract the fare from 10 to see what stays in the purse.',
 ()=>({route:null,cost:null}),s=>prop('Market route chart',marketCrossing(s,fares)+'<div class="mi-market-order">'+archive('Market order',changed?'Market-day toll: the north fare rose from 6 to 10. Both landings fit the cart. Revise to the lower total fare.':'Choose the lower total fare. Both landings can take today’s cart.')+'</div>'+meterRoutes(fares,false)+'<div class="hm-purse" aria-label="Ten-token purse">'+Array.from({length:10},(_,i)=>'<i class="'+(s.cost!=null&&i<fares[s.cost]?'paid':'')+'">●</i>').join('')+'</div>'+tags(s.route!=null?['Route: '+['North','South'][s.route]]:[])),
 s=>s.arrived&&changed?source('A message for Viky','The crew wants to ask about the new toll. Who should receive its question about a public decision?')+choices('petition',[['0','The ship painter'],['1','An elected local representative']],null):choices('route',[['0','North crossing'],['1','South crossing']],s.route)+ (s.route==null?'':choices('cost',fares.map((n,i)=>[String(i),'Spend '+n+' tokens']),s.cost)+btn('ship','','Run the apple ferry',s.cost==null?'disabled':'')),
 (s,a,v)=>{if(s.arrived&&changed){
   if(a!=='petition')return {};
   if(v!=='1')return miss('The painter can change the hull color. Who represents residents when public rules are discussed?');
   s.sentQuestion=true;return win();
 }if(a==='route'&&[0,1].includes(+v)){s.route=+v;s.cost=null;return {};}if(a==='cost'&&s.route!=null){s.cost=+v;return {};}
 if(a==='ship'&&s.cost!=null){if(fares[s.cost]!==fares[s.route])return miss('Your proposed spending must match the selected crossing.');if(s.route!==(fares[0]<fares[1]?0:1))return miss(changed?'The toll changed the north fare. Compare the revised fares to keep more tokens for the crew.':'The shipment seeks the lower fare. Compare both totals.');s.arrived=true;return changed?say('The apples arrived. Send the crew’s question about the toll.'):win();}return {};},
 s=>'The cart reaches the market. The crew spends '+fares[s.route]+' tokens, leaving '+(10-fares[s.route])+'.'+(s.sentQuestion?' Viky forwards the crew’s toll question to its representative.':''));}
function meterRoutes(fares,limited){return tags(['North · '+fares[0]+' tokens · '+(limited?'steps':'level landing'),'South · '+fares[1]+' tokens · ramp']);}
const civic={title:'The Council Desk',stops:[studioLesson('Compare like with like','Kiwi puts elected bodies side by side. Compare the same civic question for each place.',
 n=>tags(n?['Canada · elected members','United States · elected members']:['Who elects this chamber?']),[['Line up the records','Ask who elects the members of each named chamber.']],'A shared feature can support a comparison while other government features differ.'),
 label('guided','Prepare a council comparison','Council records','Use both records to make a comparison about the named chambers.',civicRecords,
 [slot('Canada','Which elected chamber does the Canadian source name?',['House of Commons','House of Representatives'],0,'Check the Canadian record.'),
 slot('United States','Which one appears in the U.S. record?',['House of Commons','House of Representatives'],1,'Use the United States record.'),
 slot('Comparison','What follows from both?',['Voters elect members of the named chambers.','All parts of their governments work identically.'],0,'Compare only the feature both sources establish.')],'The council has a limited, supported civic comparison.'),
 shipPlan('mission',6,'cheapest'),shipPlan('transfer',10,'toll')]};
const bridgeSources=[['Smithsonian National Museum of the American Indian · Q’eswachaka','Quechua communities make grass cord and combine cords into cables for the suspended crossing in Peru.',links.inka],
 ['UNESCO · Q’eswachaka renewal, inscribed 2013','Four Quechua-speaking communities take part in the annual renewal of the bridge across the Apurímac River.',links.bridge]];
const bridge={title:'The Woven Crossing',stops:[studioLesson('Follow one grass strand','A single strand and a cable serve different jobs. Follow the construction account in order.',
 n=>tags(n?['Grass → twisted cord → thicker cable']:['Grass','Cord','Cable']),[['Twist the grass','Prepare grass to make cords.'],['Twist cords together','Combining cords makes a thicker cable.']],'The building sequence connects the material to the work it does.'),
 label('guided','Prepare the crossing cable','Cable workshop','Build the sourced construction sequence.',[bridgeSources[0]],
 [slot('First','What starts the process?',['Prepare local grass','Hang a finished deck'],0,'Look for the material at the beginning.'),
 slot('Next','What connects the grass to a large cable?',['Twist cords together','Paint steel bars'],0,'Follow how smaller parts combine.')],'The cable model links grass, cords and a suspended span.'),
 label('transfer','Connect the crossing to its place','Canyon exhibit','Pin the gorge constraint and an attributed account of who maintains the Q’eswachaka.',bridgeSources,
 [slot('Terrain','What does the design need to cross?',['A deep river gorge','An empty flat floor'],0,'The bridge crosses the Apurímac River.'),
 slot('Design','What can span between the banks?',['A suspended cable crossing','A short step without a span'],0,'Think about the open space between the two banks.'),
 slot('Maintenance','Which detail comes from the renewal account?',['One unknown builder maintains it alone','Four communities participate in renewal'],1,'The account identifies collective work.')],
 'The exhibit links a suspended crossing to its setting and to the communities whose work renews it.')]};
const caribSources=[['Smithsonian NMAI · Taíno ceramic figure, about 1200–1500 CE','The museum documents a ceramic figure of Deminán Caracaracol collected in Quisqueya, in what is now the Dominican Republic.',links.zemi],
 ['Higuayagua Taíno · community account today','Higuayagua describes its members’ Caribbean roots and its work sharing Taíno cultural continuity. This is the community’s own description.',links.taino]];
const caribbean={title:'Voices in a Caribbean Exhibit',stops:[studioLesson('Keep two times in the exhibit','An archaeological item can tell part of a history. A living community speaks for itself about its work today.',
 n=>archive(...caribSources[n?1:0]),[['Turn from the historical object to the community account','First read the museum’s date and place.'],['Pin both sources','The contemporary account has a different author and answers a different question.']],'Keep the authored voices visible on both labels.'),
 label('guided','Place the historical label','Island exhibit','Use the museum record to identify what the historical object establishes.',[caribSources[0]],
 [slot('Material','Which detail belongs to this object record?',['A present-day spoken language','A ceramic figure'],1,'Find the material the museum identified.'),
 slot('Time','Which label dates this object?',['About 1200–1500 CE','Made yesterday'],0,'Read the collection date range.')],'The historical label gives the museum’s material and date range.'),
 label('transfer','Set a two-voice label','Island exhibit','Choose an account for Taíno history and one for living Taíno perspectives. Give a contributor an open question.',caribSources,
 [slot('Object evidence','Which claim can the historical record support?',['A ceramic Taíno figure is documented from Quisqueya.','It tells us exactly how everyone lives today.'],0,'Use the historical object for its own place and time.'),
 slot('Living voice','Which source can speak to Higuayagua’s current work?',['A guess from its old pottery','Higuayagua’s own account'],1,'A community’s description provides a contemporary voice.'),
 slot('Question','What could you ask a contributor?',['Which part of this story would you like us to share?','What would you add about your community’s work today?','What does every Caribbean person believe?'],[0,1],'Invite a perspective without asking one person to speak for everyone.')],
 'The new label places an attributed historic object beside a living community account.')]};
const obsRecord=['National Park Service · Hopewell Culture Obsidian','Material in Ohio artifacts has been traced to origins including Obsidian Cliff in Wyoming and Bear Gulch in Idaho. That fact alone does not trace an individual person’s whole journey.',links.glass];
function mapGlass(kind,origin){
 const points=[[22,35],[20,84],[110,28],[118,85],[201,56]],locations=['Wyoming source','Idaho source','Northern waypoint','Southern waypoint','Ohio find'];
 return stage(kind,'Draw two possible obsidian routes',s=>s.from==null?'Read the sample tag. Tap its matching source on the map: WY for Wyoming or ID for Idaho.':s.to==null?'Tap the place the sample was found. OH marks Ohio.':s.paths.length<2?'Tap a waypoint to draw a possible route. Draw one through the north and one through the south.':'Both routes could fit. Choose evidence that could help tell which was used.',
 ()=>({from:null,to:null,paths:[],question:null}),s=>{const labels=points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+([s.from,s.to].includes(i)?'#17635d':'#867864')+'"/><text x="'+x+'" y="'+(y-9)+'" text-anchor="middle" font-size="7">'+['WY','ID','Northern stop','Southern stop','Ohio'][i]+'</text>').join('');
 const route=s.paths.map(v=>'<polyline points="'+[points[origin],points[v],points[4]].map(p=>p.join(',')).join(' ')+'" stroke="#884f25" fill="none" stroke-width="3" stroke-dasharray="6 4"/>').join('');
 const targets=s.from==null?[0,1]:s.to==null?[2,4]:s.paths.length<2?[2,3]:[];
 const move=s.from==null?'from':s.to==null?'to':'route';
 const pins=targets.map(i=>{
   const [x,y]=points[i],label=s.paths.includes(i)?'✓':(['WY','ID','N','S','OH'][i]);
   return '<button type="button" class="hm-map-pin" data-move="'+move+'" data-value="'+i+'" style="left:'+100*x/226+'%;top:'+100*(y-5)/100+'%" aria-label="'+esc(locations[i])+'">'+label+'</button>';
 }).join('');
 return prop('Schematic map · west to east','<div class="hm-interactive-map"><svg class="fs-board" viewBox="0 5 226 100" role="img" aria-label="Known source and find, '+s.paths.length+' possible paths"><rect x="1" y="6" width="224" height="97" rx="8" fill="#dbe5cb"/>'+route+labels+'</svg>'+pins+'</div>'+tags(['● Known endpoint','– – Possible path'])+archive(...obsRecord)+source('Sample tag · practice map','This sample’s material matches the '+locations[origin]+'. It was recovered in Ohio. Waypoints are hypothetical.'));
 },s=>s.paths.length<2?'':choices('research',[['0','A dated, sourced find along a proposed path'],['1','A blank map border'],['2','A label claiming one traveler without a record']],s.question),
 (s,a,v)=>{const k=+v;if(a==='from'&&s.from==null){if(k!==origin)return miss('Use the geological match on this sample’s tag.');s.from=k;return {};}
 if(a==='to'&&s.from!=null){if(k!==4)return miss('Pin the documented findspot. The intermediate waypoints are hypothetical.');s.to=k;return {};}
 if(a==='route'&&s.to===4&&[2,3].includes(k)){if(s.paths.includes(k))return miss('That dashed path is already on the map. Keep it and draw a different possibility.');s.paths.push(k);return say('This path is a hypothesis. The two solid endpoint pins stay in place.');}
 if(a==='research'&&s.paths.length===2){if(k!==0)return miss('What new evidence could distinguish the proposed routes? A confident label alone cannot.');s.question=k;return win();}return {};},
 'Both dashed routes remain possible on this model. A dated find with a documented source could help test them.');}
const trade={title:'The Obsidian Trail',stops:[studioLesson('Separate a pin from a path','Solid pins mark verified locations. A dashed link shows a proposed journey. Two endpoints alone cannot name every traveler.',
 n=>tags(n?['● Source','– – Proposed route','● Findspot']:['● Source','● Findspot']),[['Draw a possible trip','Keep the two source-supported pins solid.'],['Label the path possible','An intermediate journey needs evidence of its own.']],'The map key tells the visitor where the evidence ends.'),mapGlass('guided',0),mapGlass('transfer',1)]};
const argent={title:'Argent’s Archive Desk',stops:[studioLesson('File source, inference and open question','A practice ferry ledger lists a load. The route it took afterward requires a different source.',
 n=>archive('Invented practice ledger','Tuesday: 3 rolls of cloth aboard the Rose.')+tags(n?['Recorded: cloth aboard','Possible: sale at next port','Open: who bought it?']:['Entry','Idea','Question']),
 [['Place the recorded tag','The ledger documents three rolls on one boat.'],['Leave a question','A later sale could have happened. A sale receipt would help test it.']],'A written entry, an inference and a question belong in different drawers.'),
 label('guided','Open the practice ledger','Archive drawers','Sort the record and decide what would establish the later event.',[['Invented practice ledger','Monday: 4 baskets of apples loaded on the Dawn.']],
 [slot('Recorded','Which shelf label repeats a documented fact?',['A buyer ate the apples','Four baskets loaded'],1,'Read only what the ledger states.'),
 slot('Possible','Which label needs more evidence?',['The apples may have reached a market.','The boat’s name is Dawn.'],0,'Look for a proposed later event.'),
 slot('Research drawer','What would test that proposed sale?',['A market receipt naming this shipment','A drawing of a random apple'],0,'Seek an identifiable record linking the load to a later event.')],'The recorded entry, possible route and research question are filed separately.'),
 label('transfer','Open the obsidian archive','Provenance drawers','Apply the same method to an attributed historical record. Keep the unresolved part visible.',[obsRecord],
 [slot('Supported','Which claim is grounded in the NPS material evidence?',['Some Ohio artifacts contain obsidian traced to western sources.','One named trader carried every piece.'],0,'Geological matching supports a material origin.'),
 slot('Uncertain','Which question is still open from the endpoint evidence alone?',['Is obsidian named in the record?','What exact route did a particular piece take?'],1,'Even a strong source match cannot trace every intermediate movement.'),
 slot('Research next','What could add evidence?',['A guessed itinerary','A dated, sourced find between the endpoints'],1,'Look for a record linking a place and time to the material.')],
 'Argent keeps the documented origin, uncertain route and research lead in three separate drawers.')]};
export const historyStudio={curator,memory,culture,civic,bridge,caribbean,trade,'guardian-history':argent};

// The ship, map pins and viewfinder each keep their controls attached to the instrument.
curator.stops[1]=onInstrument(curator.stops[1]);
for(const game of [trade,civic]){
  game.stops=game.stops.map(stop=>stop.kind!=="model" && !stop.bind?onInstrument(stop):stop);
}
