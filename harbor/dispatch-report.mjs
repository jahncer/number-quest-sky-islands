// After physical discovery, a different courier tests whether the child can link words and observation.
const cases={
 mailbag:{note:'I left a blue letter near a bench. My paper got wet and the ink ran.',phrases:['a blue letter','the ink ran','near a bench'],key:1,site:'pier',places:['awning','pier'],labels:['Covered bench','Open bench'],view:{pier:'Rain reached the paper. Blue ink spread into streaks.',awning:'The roof kept rain off the paper. Its ink stayed sharp.'},item:'letter'},
 map:{note:'I put a ticket at the window. The ferry passed the tall lighthouse and stayed in sight the whole time.',phrases:['a ticket','the tall lighthouse','stayed in sight the whole time'],key:2,site:'loft',places:['loft','tower'],labels:['Loft window','Tower window'],view:{tower:'The lighthouse hid the ferry in the middle of its trip.',loft:'The ferry stayed visible as it sailed past the lighthouse.'},item:'ticket'}
};
const blank=()=>({phrase:null,observed:[],site:null,active:null,wrong:0,done:false,message:''});
export function restoreEvidence(id,raw){
 const c=cases[id],s=blank();if(!c||!raw)return s;
 s.phrase=c.phrases[raw.phrase]!==undefined?+raw.phrase:null;
 s.observed=c.places.filter(p=>raw.observed?.includes(p));s.active=s.observed.includes(raw.active)?raw.active:null;
 s.site=s.observed.includes(raw.site)?raw.site:null;s.wrong=Number.isSafeInteger(raw.wrong)&&raw.wrong>=0?raw.wrong:0;
 s.message=typeof raw.message==='string' && ['Phrase clipped.','Observation pinned.','That phrase','The '].some(prefix=>raw.message.startsWith(prefix))?raw.message.slice(0,220):'';
 s.done=raw.done===true&&s.phrase===c.key&&s.site===c.site&&s.observed.includes(c.site);
 return s;
}
export function evidenceMove(id,s,a,v){
 const c=cases[id];if(!c||s.done)return;
 s.message='';
 if(a==='report-phrase'&&c.phrases[+v]!==undefined){s.phrase=+v;s.message='Phrase clipped. Look at a place and pin what you observe.';}
 if(a==='report-look'&&c.places.includes(v)){if(!s.observed.includes(v))s.observed.push(v);s.active=v;}
 if(a==='report-pin'&&s.active&&s.observed.includes(s.active)){s.site=s.active;s.message='Observation pinned. Check the pair against the new note.';}
 if(a==='report-send'&&s.phrase!=null&&s.site){
   if(s.phrase===c.key&&s.site===c.site){s.done=true;s.message='The new courier follows your evidence. The '+c.item+' is there!';}
   else{s.wrong++;s.message=s.phrase!==c.key?'That phrase could describe both places. Clip the words about what happened.':'The '+c.labels[c.places.indexOf(s.site)].toLowerCase()+' does not match “'+c.phrases[s.phrase]+'”. '+c.view[s.site]+' Keep the phrase and compare the other view.';}
 }
}
function sighting(id,site,art){
 const prop=file=>new URL('../field-guide/'+file,import.meta.url).href;
 const detail=id==='mailbag'?'<i aria-hidden="true" class="dp-report-ink '+(site==='pier'?'wet':'')+'">≋ ≋</i>':
   '<img class="dp-report-boat" alt="" src="'+prop('ferry.webp')+'"><img class="dp-report-tower" alt="" src="'+art('lighthouse')+'">';
 return '<span class="dp-report-sighting" data-view="'+site+'"><img alt="" src="'+art(site)+'">'+detail+'</span>';
}
const safe=text=>String(text??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
export function evidencePanel(id,s,art){
 const c=cases[id],button=(a,v,t,attrs='')=>'<button type="button" data-d-action="'+a+'" data-site="'+v+'" '+attrs+'>'+t+'</button>';
 return '<section class="dp-evidence" aria-label="New courier delivery"><h3 tabindex="-1">'+(s.done?'New delivery explained':'A new courier needs your eyes')+'</h3>'+
 '<blockquote>'+c.note+'</blockquote>'+(s.done?sighting(id,s.site,art)+'<p><b>'+c.labels[c.places.indexOf(s.site)]+'</b> · “'+c.phrases[s.phrase]+'”</p><p>'+c.view[s.site]+'</p><strong>The '+c.item+' reached its courier.</strong>':
 '<p>'+(!s.message?(s.phrase==null?'Clip the words that tell the two places apart.':s.site?'Send the courier or change a clue.':'Look through a window or under a bench. Pin the view your words describe.'):'')+'</p><div class="dp-report-tools">'+c.phrases.map((p,i)=>button('report-phrase',i,p,'aria-pressed="'+(s.phrase===i)+'"')).join('')+'</div>'+
 (s.phrase!=null?'<div class="dp-report-tools">'+c.places.map((p,i)=>button('report-look',p,'Look at '+c.labels[i],'aria-pressed="'+(s.active===p)+'"')).join('')+'</div>':'')+
 (s.active?'<div class="dp-report-view">'+sighting(id,s.active,art)+'<span>'+c.view[s.active]+'</span>'+button('report-pin','','Pin this view')+'</div>':'')+
 (s.site?'<p><b>Pinned view</b> '+c.view[s.site]+'</p>':'')+
 (s.site&&s.phrase!=null?button('report-send','','Send the courier'):'')+'<p role="status">'+safe(s.message)+'</p>')+'</section>';
}
