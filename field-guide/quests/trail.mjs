const stops=['Open pier','Lamp room','Striped roof'];
const art=['pier','loft','awning'];
const places=['out in the rain','inside the dry room','under the open shelter'];
// Each clue set includes a genuine rival and a detail that distinguishes it.
const cases=[
 {item:'glove',image:'glove',lead:'The ferry captain wrote',parts:['I dropped my glove beside the water.','Rain fell straight onto it.'],to:0,key:1,
   why:'Every stop is near water. Only the open pier has no roof to block the rain.'},
 {item:'mailbag',image:'satchel',lead:'The carrier wrote',parts:['I kept the mailbag dry.','I left it under the striped cloth.'],to:2,key:1,
   why:'Two roofs keep the bag dry. The striped cloth tells us which roof.'},
 {item:'parcel',image:'parcel',lead:'The dockhand wrote',parts:['I set the parcel down and shut the door.','I could see the bay.','My parcel stayed dry.'],to:1,key:0,
   why:'Both shelters stay dry. A door that closes puts the parcel inside the lamp room.'},
 {item:'mailbag',image:'satchel',lead:'The carrier wrote',parts:['I left my bag on a bench.','Water dripped off the roof.','My bench had no walls around it.'],to:2,key:2,
   why:'A roof rules out the pier. The open sides and the bench point to the striped roof.'},
 {item:'parcel',image:'parcel',lead:'The sailor wrote',parts:['I put my parcel at my feet.','Rain splashed onto the parcel.','I heard the ferry bell.'],to:0,key:1,
   why:'You can hear the bell anywhere. The parcel got wet because there was no roof above it.'},
 {item:'glove',image:'glove',lead:'The pilot wrote',parts:['I took off my glove by the water.','I stayed out of the rain.','I left it on the window latch.'],to:1,key:2,
   why:'The striped roof has open sides. Only the lamp room has a window latch.'}
];
function story(s){return cases[s.caseId]}
function open(index,seed){
 const caseId=index<2?index:[2,3,4,5][(seed-seed%2+(index===3?1:0))%4];
 return {caseId,frame:0,pin:-1,to:-1,miss:'',attempts:0,order:[0,1,2].map(i=>(i+(index>1?Math.floor(seed/4)+index:1))%3)}
}
function walk(root){
 const team=root.querySelector('.team'), spot=root.querySelector('.port.chosen'), p=team.getBoundingClientRect(), q=spot.getBoundingClientRect();
 const dx=q.left+q.width*.5-p.left-p.width*.5,dy=0;
 if(dx<0)team.classList.add('west');
 team.dataset.motion='walk';
 const animation=team.animate([{transform:'translate(0,0)'},{transform:'translate('+dx*.6+'px,'+-8+'px)',offset:.56},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:1450,easing:'ease-in-out',fill:'forwards'});
 return animation.finished.catch(()=>{})
}
function act(s,a){
 const [verb,num]=a.split(':'),i=+num,c=story(s);
 if(a==='compare'){s.frame=1;s.pin=0;return {}}
 if(a==='showTrail'){s.frame=2;s.pin=c.key;s.to=c.to;return {}}
 if(verb==='pin'){
   if(i===s.pin)return;
   s.pin=i;s.miss='';
   if(s.to!==c.to)s.visited=false;
   return {}
 }
 if(verb==='give'&&num==='team')return act(s,'port:'+a.split(':')[2]);
 if(verb==='port'){if(s.to===i||s.visited&&s.to===c.to)return;s.visited=false;s.to=i;s.miss='';return {}}
 if(a==='go'){
   const here=s.visited;s.attempts++;s.visited=true;
   if(s.to===c.to&&s.pin===c.key)s.done=true;
   else if(s.to===c.to)s.miss='You found the '+c.item+'! Which line rules out the other stops? Tap a different line to prove your find.';
   else if(s.pin===c.key)s.miss='Here we’re '+places[s.to]+'. Keep your clue and tap a different stop.';
   else s.miss='Viky found old tracks '+places[s.to]+'. Pick a line that rules out another stop, then change the trail.';
   return {checkpoint:true,animate:here?null:walk,label:'Viky and Kiwi follow your trail to the '+stops[s.to]+'.'}
 }
 if(verb==='voice'){
   s.voice=i;
   if(i===c.to){s.done=true;s.miss=''}
   else{s.attempts++;s.miss='Check the pinned words. Which report puts the '+c.item+' where the writer left it?'}
   return {}
 }
}
function view(s,b){
 const c=story(s),demo=s.index===0, guided=s.index===1;
 const found=s.visited&&c.to===s.to;
 const ready=s.to!==-1&&s.pin!==-1, selected=demo&&s.frame===1;
 let action='',heading,copy;
 const ports=s.order.map((id,i)=>{
   const steer=!demo&&!s.done&&!s.voiceRound&&!found;
   const inside='<i class="landmark lm'+id+'"></i><img alt="" src="./harbor/art/dispatch-spyglass/'+art[id]+'.webp"><strong>'+stops[id]+'</strong><span>'+(id===0?'No roof':id===1?'Door & window':'Open bench')+'</span>';
   const cls='port port'+i+(s.to===id?' chosen':'')+(selected?' maybe':'');
   return steer?b('port:'+id,inside,cls,'data-drop="'+id+'" aria-pressed="'+(s.to===id)+'"'):'<div class="'+cls+'">'+inside+'</div>'
 }).join('');
 const note=c.parts.map((line,i)=>{
   const label='<i>'+(s.pin===i?'◆':i+1)+'</i>'+line;
   if(demo&&!s.done&&s.frame===i)return b(i?'showTrail':'compare',label,'quote read-next');
   return demo||s.done||s.voiceRound?'<span class="quote '+(s.pin===i?'pinned':'')+'">'+label+'</span>':
     b('pin:'+i,label,'quote','aria-pressed="'+(s.pin===i)+'"')
 }).join('');
 const revise=s.miss&&!s.voiceRound;
 let artHtml='<div class="ports'+(revise&&s.pin===c.key?' revise':'')+'">'+ports+'</div><div class="letter'+(revise&&s.pin!==c.key?' revise':'')+'"><b>'+c.lead+'</b>'+note+'</div>';
 if(s.to!==-1){
   const x=[17,50,83][s.order.indexOf(s.to)];
   const finish=x>50?81:x<50?19:50;
   artHtml+='<span class="tracks" style="width:'+(finish-10)+'%"></span>';
   if(s.visited)artHtml+='<span class="landed" style="--finish:'+finish+'%"></span>';
   if(s.visited)artHtml+='<div class="treasure" style="left:'+x+'%">'+(found?'<img alt="Found '+c.item+'" src="./field-guide/'+c.image+'.webp">':'Old prints')+'</div>';
 }
 if(s.done){
   heading=s.index===3?'Case closed!':'You found the '+c.item+'!';
   copy=c.why;
 }else if(demo){
   heading=['A glove went missing!','All three are near the water','Only one trail fits'][s.frame];
   copy=['Help Viky find the captain’s glove. Tap the first line of the note. Kiwi will check which stops fit.','All three stops fit. Tap the second line to narrow the search.',c.why+' Walk there to check.'][s.frame];
   action=b(['compare','showTrail','go'][s.frame],['Check the first line','Pin the rain clue','Walk to the pier'][s.frame],'gold')
 }else if(s.voiceRound){
   heading='What can the writer report?';
   copy=s.miss||'Pretend you wrote the note. Which sentence tells where you left it?';
   const voice=places.map(place=>'I left my '+c.item+' '+place+'.');
   action=voice.map((line,i)=>b('voice:'+i,line,'voice')).join('')
 }else{
   heading=s.miss?(found?'Prove your find':'A cold trail'):ready&&found?'Check your evidence':ready?'Try this trail?':'Find the '+c.item;
   copy=s.miss||(s.pin===-1?(guided?'Two roofs keep the bag dry. Tap the line in the note that tells them apart.':'Tap the line that tells where it is. Then drag Viky to a stop or tap its picture.'):
     s.to===-1?'Tap a picture or drag Viky to the stop that fits.':found?'Check that your pinned words rule out the other two stops.':stops[s.to]+' is marked. Follow your trail or change a picture or clue.');
   if(ready&&!s.miss)action=b('go',found?'Prove my find':'Follow my trail','gold');
 }
 return {art:artHtml,heading,copy,action,canDrag:!demo&&!s.done&&!s.voiceRound&&!found}
}
export const trail={title:'Wet footprints at the dock',world:'Dispatch Library',names:['Kiwi’s example','Try together','Your case','Final case'],replay:2,encore:'Another mystery',next:['Try the mailbag','Start my case','Last delivery'],view,open,
 focus(s){
   if(s.done||s.voiceRound)return '.actions button';
   if(!s.index)return '.read-next';
   if(s.miss&&s.pin===story(s).key)return 'button.port:not(.chosen)';
   if(s.miss||s.pin<0)return 'button.quote:not([aria-pressed=true])';
   return s.to<0?'.port':'.actions button';
 },
 act(s,a){
   const step=act(s,a);
   if(a==='go'&&s.done&&s.index===3){s.done=false;s.voiceRound=true;s.miss=''}
   return step
 },record:s=>({caseId:s.caseId,pin:s.pin,stop:s.to,voice:s.voice})}

