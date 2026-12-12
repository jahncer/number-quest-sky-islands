import {orderFor} from './mail-orders.mjs';
// The same scenery runs the worked sample, first delivery, and changed manifest.
// The clickable object carries the same move as its keyboard/touch counterpart.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const mailButton=(move,value,label,opts={})=>`<button type="button" class="is-tool ${opts.cls||''}" data-action="${opts.action||'mail'}" data-move="${esc(move)}" data-value="${esc(value)}" aria-label="${esc(opts.name||label)}"${opts.pressed==null?'':' aria-pressed="'+opts.pressed+'"'}${opts.disabled?' disabled':''}${opts.attr?' '+opts.attr:''}>${label}</button>`;
const art=(file,cls)=>`<img src="./${file}" class="${cls}" alt="" draggable="false">`;
const ferry=()=>art('field-guide/ferry.webp','im-ferry');
const letter=()=>art('field-guide/envelope.webp','im-letter');
const bags=()=>art('field-guide/satchel.webp','im-bag');
const glider=()=>art('cloudwing-rescue/art/glider.webp','im-glider');
const crate=()=>art('field-guide/parcel.webp','im-crate');
const word=(v)=>'<span class="im-word">'+esc(v)+'</span>';
const lit=n=>(n/100).toFixed(2)+' L';
const label=(v)=>'<span class="im-label">'+esc(v)+'</span>';
const ticks=(parts)=>Array.from({length:parts-1},(_,i)=>'<i style="left:'+100*(i+1)/parts+'%"></i>').join('');
const track=(n,d)=>`<span class="im-scale"><b style="width:${100*n/d}%"></b>${ticks(d)}</span>`;
const sum=a=>a.reduce((x,y)=>x+y,0);
const noTouch=(body)=>'<div class="im-piece">'+body+'</div>';
const cap=(str)=>'<span class="im-capt">'+esc(str)+'</span>';
const maybe=(act,m,v,body,cls,name,isSelected=false,attr='')=>act?mailButton(m,v,body,{cls,name,pressed:isSelected,action:act,attr}):'<div class="is-tool '+cls+'">'+body+'</div>';
function crew(mode){
 return `<span class="im-crew" data-motion="${mode}" aria-hidden="true"><i class="im-footing"></i><span class="im-kitten"><i class="actor kiwi-actor"></i></span><span class="im-pilot"><i class="actor viky-actor"></i></span></span>`;
}
const bounds=(n,cap)=>Math.max(0,Math.min(n,cap));
function bridge(i,s,context,live){
 const sample=context==='model',first=context==='original', solved=context==='received'||s.phase==='done',pair=!sample&&!first&&context!=='received';
 const counts=sample?[s.shown?2:1]:first?[3]:solved?pair?[4,4]:[4]:s.board.pieces;
 const n=sample?2:4;
 return '<div class="im-bridge-yard">'+counts.map((count,j)=>{
   const which=pair?(j?'South':'North')+' bridge':'Bridge';
   const planks='<span class="im-planks" style="--n:'+n+'">'+Array.from({length:n},(_,k)=>'<i class="'+(k<count?'has-plank':'hole')+'"></i>').join('')+'</span>';
   const op=pair?'bridge':'plank',arg=pair?j:'';
   const overshot=pair&&s.failed&&s.stroke?.move==='plank'&&j===s.board.bridge;
   return maybe(live,op,arg,label(which+' · '+count+'/'+n)+planks+(overshot?'<em class="im-overhang"></em>':'')+(solved?'<b class="im-rolling">'+crate()+'</b>':''),'im-span',pair?'Select '+which:'Place the last quarter plank',pair&&s.board.bridge===j,pair?'data-mail-target="bridge"':'data-plank-target');
 }).join('')+'</div>';
}
function reservoir(n,d,mark){
 return '<div class="im-reservoir"><span class="im-neck"></span><span class="im-fluid" style="height:'+100*n/d+'%"></span>'+Array.from({length:Math.min(d,14)-1},(_,j)=>'<i style="bottom:'+100*(j+1)/Math.min(d,14)+'%"></i>').join('')+(mark!=null?'<em style="bottom:'+100*mark/d+'%"></em>':'')+'</div>';
}
function fuel(i,s,context,live,original){
 const sample=context==='model',first=context==='original'||context==='received', won=context==='received'||s.phase==='done';
 const b=s.board,parts=sample?(s.shown?4:2):first?(original?.split||won?4:2):(b.gauge||3);
 const level=sample?parts/2:first?won?3:parts/2:parts*(orderFor(b).sixths+(won||b.poured?1:0))/6;
 const mark=first||sample?null:b.mark;
 const taps=(!live||sample)?'':first?(!original?.split?maybe(live,'split','',word('Split into quarters'),'im-handwheel','Split the fuel gauge'):['cell-8','cell-4','cell-2'].map((m,j)=>maybe(live,m,'',word(['1/8','1/4','1/2'][j]),'im-capsule','Add '+['one eighth','one quarter','one half'][j]+' of a tank')).join('')):!b.gauge?[3,6,12].map(n=>maybe(live,'gauge',n,word(n+' marks'),'im-handwheel','Fit gauge with '+n+' marks')).join(''):[parts/2,2*parts/3,5*parts/6,parts].map(n=>maybe(live,'mark',n,word(n+'/'+parts),'im-capsule','Mark the tank at '+n+'/'+parts,mark===n)).join('');
 return '<div class="im-fuel-rig">'+reservoir(level,parts,mark)+'<div class="im-fuel-order">'+label('Fuel · '+level+'/'+parts+' tank')+(mark!==null?cap('Your mark · '+mark+'/'+parts):'')+'<div class="im-fittings">'+taps+'</div></div></div><div class="im-sailing">'+ferry()+'</div>';
}
function flight(i,s,context,live,orig){
 const sample=context==='model',first=context==='original'||context==='received',won=context==='received'||s.phase==='done';
 const start=sample?1:first?4:orderFor(s.board).start,end=sample?3:first?5:start+orderFor(s.board).gust,mark=sample?null:first?String(orig?.selected||'').startsWith('pad-')?Number(orig.selected.slice(4)):null:s.board.mark;
 const hasFlown=sample?s.shown:won||(first?!!orig?.selected:s.tried);
 const target=won?end:mark;
 const choices=first?[0,1,2,3,4,5,6,7,8]:[3,4,5,6,7];
 return '<div class="im-airline"><span class="im-glider-pos" style="--at:'+((hasFlown?end:start)*12.5)+'%;--from:'+start*12.5+'%">'+glider()+'</span><span class="im-beacon-line">'+ticks(8)+'</span>'+
 (target==null?'':'<span class="im-net-pos" style="left:'+target*12.5+'%"><i class="im-net"></i>'+word('Net '+target+'/8')+'</span>')+
 (hasFlown?'<span class="im-flight-end" style="left:'+end*12.5+'%">'+word('Flight '+end+'/8')+'</span>':'')+'</div>'+
 (live?'<div class="im-padline">'+choices.map(k=>maybe(live,first?'pad-'+k:'mark',first?'':k,word(k+'/8'),'im-pad','Place net at '+k+' eighths',mark===k,first?'':'data-mail-target="mark"')).join('')+'</div>':'');
}
function pumps(i,s,context,live,orig){
 const sample=context==='model',first=context==='original'||context==='received',won=context==='received'||s.phase==='done';
 const initial=sample?50:first?125:140,taken=sample?(s.shown?15:0):first?(won?30:sum(orig?.pumps||[])):sum(s.board.pumps);
 const allowed=live&&(first||s.board.order!==null);
 const q=first?['tenth','hundredth']:[10,1,-10];
 return '<div class="im-pump-yard"><div class="im-dock-tank">'+reservoir(initial-taken,initial,null)+label('Dock '+lit(initial-taken))+'</div><div class="im-hose"></div><div class="im-pump-keys">'+(allowed?q.map((x,j)=>maybe(live,first?x:'pump',first?'':x,word(['0.10 L','0.01 L','10 × 0.01 L'][j]),'im-piston','Pump '+['0.10 L','0.01 L','ten hundredths'][j])).join(''):'')+'</div><div class="im-float">'+ferry()+label('Boat '+lit(taken))+'</div></div>';
}
function stamps(i,s,context,live,orig){
 const sample=context==='model',first=context==='original'||context==='received',closed=context==='received'||s.phase==='done';
 const strips=sample?2:first?6:orderFor(s.board).strips,per=sample?3:first?4:5,loaded=sample?(s.shown?2:0):first?(orig?.stage>0||closed?6:0):s.board.strips;
 const lots=sample?[s.shown?2:0,s.shown?2:0]:first?Array(3).fill(orig?.stage>=2||closed?4:0):s.board.pouches;
 const usable=!first&&s.board.order!=null?live:'';
 const print=Array.from({length:strips},(_,k)=>'<i class="im-stamp-strip '+(k<loaded?'stamped':'')+'">'+Array.from({length:per},()=>'<b>✦</b>').join('')+'</i>').join('');
 return '<div class="im-post">'+maybe(loaded===strips?'':usable,'strip','',print+word(loaded+'/'+strips+' strips packed'),'im-stamp-roll','Move one strip of '+per+' stamps',false)+
 (first||sample?'':cap((9-s.board.history.length)+' loose stamps left'))+'<div class="im-pouch-row">'+lots.map((n,j)=>maybe(s.board.history?.length===9?'':usable,'stamp',j,bags()+label(['Viky','Sol','Ari'][j])+'<b>'+n+' loose</b>','im-pouch','Give '+['Viky','Sol','Ari'][j]+' one loose stamp',false,'data-mail-target="stamp"')).join('')+'</div></div>';
}
function depots(i,s,context,live,orig){
 const sample=context==='model',first=context==='original'||context==='received',done=context==='received'||s.phase==='done';
 const stage=sample?(s.shown?1:0):first?orig?.stage||Number(done):s.board.stage;
 const vals=sample?(stage?[2,2,2]:[0,0]):first?Array(10).fill(done?50:0):(stage?s.board.bins:s.board.loads).map(n=>n*100);
 const bundles=orderFor(s.board).bundles,remaining=(stage?bundles/4:bundles)-sum(stage?s.board.bins:s.board.loads);
 const usable=!first&&s.board.order!=null&&remaining>0?live:'';
 return '<div class="im-switchyard">'+(first?label(stage?'One depot · 500 letters, 10 crates':'5,000 letters · 10 island depots'):!sample?cap(remaining+' bundles waiting · 100 letters each'):'')+'<div class="im-railway'+(first?' im-ten':'')+'">'+vals.map((n,j)=>maybe(usable,'group',j,crate()+label((stage?'Crate ':'Depot ')+(j+1))+'<b>'+n+'</b>','im-wagon',(stage?'Crate ':'Depot ')+(j+1)+' · send one bundle',false,'data-mail-target="group"')).join('')+'</div>'+
 (usable?maybe(live,'all','',letter()+word('100 to each '+(stage?'crate':'depot')),'im-sorter','Send a 100-letter bundle to each '+(stage?'crate':'depot'))+maybe(live,'convoy','',crate()+word('300 to each'),'im-sorter','Send three 100-letter bundles to each '+(stage?'crate':'depot')):'')+'</div>';
}
function towers(i,s,context,live){
 const sample=context==='model',first=context==='original'||context==='received',done=context==='received'||s.phase==='done';
 const base=sample?2:4,pos=sample?70:first?67:orderFor(s.board).position,choice=sample?(s.shown?3:null):first?(done?5:s.rehearsal?.tower??null):s.board.tower;
 return '<div class="im-tower-range">'+[base,base+1].map(t=>maybe(live,first?'tower-'+t:'tower',first?'':t,'<i class="im-tower-house"><b></b></i>'+label('Tower '+t),'im-tower im-t'+(t-base)+(choice===t||choice===45?' called':''),'Call tower '+t,choice===t)).join('')+
 '<div class="im-range-wire" style="--launch:'+pos+'%;--goal:'+(choice===base?'0%':'100%')+'"><span class="im-flare" style="left:'+(done&&choice!==45?(choice===base?0:100):pos)+'%"></span></div><span class="im-coords">'+word('Flare '+(base+pos/100).toFixed(2))+'</span></div>'+
 (context==='dispatch'&&s.board.variant&&live?maybe(live,'tower',45,word('Both equally close'),'im-tie','Signal both towers',choice===45):'')+
 ((s.failed||done||sample&&s.shown)&&!first?'<div class="beacon-distances"><div style="--split:'+pos+'%"><i></i><i></i></div>'+cap('To '+base+' · '+(pos/100).toFixed(2)+'　 To '+(base+1)+' · '+((100-pos)/100).toFixed(2))+'</div>':'');
}
function winds(i,s,context,live){
 const sample=context==='model',first=context==='original'||context==='received',done=context==='received'||s.phase==='done';
 const pairs=sample?[s.shown?[2,4]:[1,2],[1,4]]:first?[[2,3],[3,5]]:orderFor(s.board).wind,g=s.board.guide||done;
 return '<div class="im-wind-lanes">'+pairs.map(([n,d],j)=>{const name=j?'South':'North',filled=g&&!sample?15*n/d:n,parts=g&&!sample?15:d;
   return maybe(live,first?name.toLowerCase():'lane',first?'':name,label(name+' · '+n+'/'+d)+'<span class="im-track-shell">'+track(filled,parts)+(s.board.variant&&!sample&&!first?'<i class="strip-limit"></i>':'')+'<i class="im-cloud-tag" style="left:'+100*n/d+'%">'+letter()+'</i></span>','im-wind '+((!first&&s.board.lane===name||done&&name===(first?'North':orderFor(s.board).lane))?'chosen':''),'Catch the '+name+' wind',s.board.lane===name);
 }).join('')+(s.board.variant&&!first&&!sample?cap('Gold line · 11/15'):g&&!sample?cap('Both lanes · 15 equal marks per whole'):'')+'</div>';
}
const stations=[bridge,fuel,flight,pumps,stamps,depots,towers,winds];
export function mailStage(i,s,context,liveAction='',original=null){
 const done=s.phase==='done'||context==='received', failed=!done&&context==='dispatch'&&s.failed;
 const touch=done||context==='model'?'':liveAction;
 const phase=done?'success':failed?'retry':'idle';
 const predicted=[3,4,5].includes(i)&&context==='dispatch'&&s.board.order!=null?
   '<div class="im-order-tag">'+cap('Your label · '+(i===3?lit(s.board.order):s.board.order+(i===4?' stamps':' letters')))+'</div>':'';
 return `<div class="island-mail-stage im-stop-${i} im-${context}" data-stage="${context}" data-tool="${esc(s.stroke?.move||'')}" data-outcome="${done?'delivered':failed?'retry':'working'}">
 ${crew(phase)}<div class="im-work">${stations[i](i,s,context,touch,original)}${predicted}</div></div>`;
}
