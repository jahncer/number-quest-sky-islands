// These objects are rebuilt from the evidence already in the child's case file.
import {btn,esc} from './field-studio-tools.mjs?v=atlas-whole-1';

function formField(label,value) {
  return '<div><dt>'+esc(label)+'</dt><dd>'+esc(value??'—')+'</dd></div>';
}
export function dispatchTicket(s,day,count,place) {
  const fields=formField('Sailing',s.pins.length>0?day:null)+formField('Cyclists',s.pins.length>1?String(count):null)+formField('Pick up at',s.pins.length>2?place:null);
  return '<section class="ds-ticket" aria-label="Skipper’s dispatch ticket"><strong>Skipper’s dispatch ticket</strong><dl>'+fields+'</dl>'+
    (s.delivered?'<p><img src="./field-guide/ferry.webp" alt=""> The skipper collects '+esc(String(count))+' cyclists at the '+esc(place.toLowerCase())+'.</p>':'')+'</section>';
}
export function printedLetter(s,receiver,requests,facts,actions,reply) {
  const lines=[requests,facts,actions].map((options,i)=>options[s.pins[i]]);
  return '<article class="ds-letter"><strong>To '+esc(receiver)+'</strong>'+lines.filter(Boolean).map(line=>'<p>'+esc(line.replace(/[.!?]$/,''))+'.</p>').join('')+
    (s.delivered?'<p class="ds-signature">From Viky and the harbor crew</p><p><strong>Reply</strong> '+esc(reply)+'</p>':'')+'</article>';
}
export function searchChart(s,sites) {
  // Place names and east/west positions stay consistent when the parcel changes.
  const order=['west gate','east gate','west fence','east fence'];
  const path=sites[2].split(' ')[0];
  return '<div class="ds-compass" aria-hidden="true"><span>← West</span><span>East →</span></div><div class="fs-quill-map" role="group" aria-label="Quill’s four landing sites">'+order.map(name=>{
    const index=sites.indexOf(name),onPath=s.showPath!==false&&s.step>0&&name.startsWith(path),arrived=s.delivered&&s.pins[2]===index,visited=!s.delivered && s.lastFlight===index;
    return '<div class="fs-chart-site '+(onPath?'on-path ':'')+(arrived||visited?'chosen':'')+'">'+
      (s.step===2&&!s.delivered?btn('place-slip',index,name,'aria-label="Send Quill to '+esc(name)+'"'):'<span>'+esc(name)+'</span>')+
      (arrived||visited?'<img alt="'+(arrived?'Quill delivered the parcel here':'Quill last searched here')+'" src="./field-guide/guardian-reading.webp">':'')+'</div>';
  }).join('')+'</div>';
}
export function storyBookmarks(s,headings,passages,steps) {
  const tabs=s.pins.map((choice,i)=>'<p><strong>'+esc(steps[i].slot)+'</strong> '+esc(steps[i].options[choice])+'</p>').join('');
  return '<div class="ds-story">'+passages.map((text,i)=>'<section><strong>'+esc(headings[i])+'</strong><p>'+esc(text)+'</p></section>').join('')+'</div>'+
    (tabs?'<aside class="ds-bookmarks" aria-label="Viky’s saved bookmarks">'+tabs+'</aside>':'');
}
