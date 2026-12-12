import {btn,esc} from './field-studio-tools.mjs?v=atlas-whole-1';

export function benchAction(move,value,label,extra='') {
  return btn(move,String(value),label,'data-bench-control '+extra);
}

export function sampleTray(state,materials) {
  const tool=state.tests.at(-1);
  const motion=tool==='magnet'&&materials.magnet.startsWith('Moves')?'attracted':
    tool==='water'&&materials.water==='Dissolves'?'dissolved':'still';
  const description=tool?materials[tool]:'Look closely at the unknown sample.';
  return '<div class="lab-sample" data-tool="'+(tool||'lens')+'" data-sample="'+motion+'"><div aria-hidden="true" class="lab-cup"><i></i><i></i><i></i><i></i></div><b aria-hidden="true" class="lab-probe">'+(tool==='magnet'?'N　S':tool==='water'?'◒':'⌕')+'</b><span>'+esc(description)+'</span></div>';
}

export function gravityBoard(sites,arrows=[],released=false,attempted=false) {
  const base=[[80,1],[151,72],[80,143],[9,72]],names=['top','right','bottom','left'];
  const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  const rays=sites.map((site,i)=>{
    const [x,y]=base[site],d=arrows[i],name=String.fromCharCode(65+i);
    const pt=d==null?[0,0]:dirs[d],dx=pt[0]*22,dy=pt[1]*22;
    const toward=dirs[(site+2)%4];
    const towards=d===(site+2)%4;
    const endX=x+dx,endY=y+dy;
    return '<g class="lab-token" data-released="'+(released||attempted)+'" style="--travel-x:'+(toward[0]*22)+'px;--travel-y:'+(toward[1]*22)+'px">'+
      (d==null?'':'<path d="M'+x+' '+y+' l'+dx+' '+dy+'" fill="none" stroke="'+(attempted&&!towards?'#a23a28':'#21597b')+'" stroke-width="3" stroke-dasharray="3 2"/><circle cx="'+endX+'" cy="'+endY+'" r="3" fill="#214861"/>')+
      (attempted||released?'<path d="M'+x+' '+y+' l'+toward[0]*22+' '+toward[1]*22+'" fill="none" stroke="#21735b" stroke-width="2"/>':'')+
      '<rect class="lab-weight" x="'+(x-5)+'" y="'+(y-5)+'" width="10" height="10" rx="2" fill="#ffe499" stroke="#744e24" stroke-width="2"/><text x="'+(x+8)+'" y="'+(y-6)+'" font-size="12">'+name+'</text></g>';
  }).join('');
  return '<svg class="fs-board lab-globe" viewBox="-24 -32 208 208" role="img" aria-label="'+esc(sites.map((p,i)=>String.fromCharCode(65+i)+' at '+names[p]+', aim '+(['up','right','down','left'][arrows[i]]||'unset')).join('. '))+'"><circle cx="80" cy="72" r="44" fill="#87cbc3" stroke="#24697e" stroke-width="3"/><path d="M48 42q20 9 23 23t15 29 12 15-9 9q-13-23-23-28t-7-24z" fill="#588957"/><circle cx="80" cy="72" r="4" fill="#633d29"/>'+rays+'</svg>';
}
export function forestPath(route,opts,s) {
  const markers={'Sunlight':'☀','Grass':'❧','Rabbit':'🐇','Leaf':'❧','New stem':'⚘','Decomposers':'🍄','Soil and air':'≈'};
  return '<div class="lab-garden"><div class="lab-flow" aria-label="Your route">'+route.map((_,i)=>'<span'+(s.sent?' class="lab-pulse" style="--n:'+i+'"':'')+'>'+esc(s.route[i]||'Next stop')+'</span>').join('<b aria-hidden="true">→</b>')+'</div>'+
    (s.route.length<route.length?'<div class="lab-nodes">'+opts.map((name,i)=>{
      return '<button type="button" data-bench-control data-move="node" data-value="'+i+'" class="lab-node"><b aria-hidden="true">'+(markers[name]||'●')+'</b>'+esc(name)+'</button>';
    }).join('')+'</div>':'')+'</div>';
}
export function temperatureBench(cups,time) {
  return '<div class="lab-thermos">'+cups.map(([name,start,end])=>{
    const temp=time?end:start;
    return '<div class="lab-therm"><i aria-hidden="true" style="--hot:'+temp+'%;--start:'+start+'%"></i><span>'+esc(name)+'<strong>'+temp+' °C</strong>'+(time?'Started at '+start+' °C':'Before the timer')+'</span></div>';
  }).join('')+'</div>';
}
