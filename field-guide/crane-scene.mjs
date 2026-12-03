import { cells } from "./crane-model.mjs";

const palettes = [
  ["#ffdc91","#d58c47","#ad693d"],
  ["#a4e0d0","#61a99b","#448779"],
  ["#c7c4fa","#9b97ce","#7876ad"],
];

// Orthographic projection keeps equal unit cubes the same size throughout the hold.
function diagram([w,d,h], placed, view, last) {
  const dx = Math.min(42, 226 / (w+d)), dy = dx * .41, dz = dx * .9;
  const point = (x,y,z) => [165 + (x-y-(w-d)/2)*dx,190+(x+y-(w+d)/2)*dy-z*dz];
  const polygon = (coords, attrs) => '<polygon points="'+coords.map(c=>point(...c).join(",")).join(" ")+'" '+attrs+'/>';
  const line = (a,b,cls) => '<line x1="'+point(...a)[0]+'" y1="'+point(...a)[1]+'" x2="'+point(...b)[0]+'" y2="'+point(...b)[1]+'" class="'+cls+'"/>';
  const filled=cells(placed), active=last?cells([last]):new Set();
  let art=polygon([[0,0,0],[w,0,0],[w,d,0],[0,d,0]],'fill="#f7e8bb" stroke="#604b37" stroke-width="5"');
  for(let z=1;z<=h;z++) {
    art+=line([0,0,z],[w,0,z],"cr-guide")+line([0,0,z],[0,d,z],"cr-guide");
  }
  for(const [x,y] of [[0,0],[w,0],[0,d],[w,d]]) art+=line([x,y,0],[x,y,h],"cr-guide");
  for(let z=0;z<h;z++){
    for(let y=0;y<d;y++)for(let x=0;x<w;x++){
      const k=[x,y,z].join(","), occupied=filled.has(k), top=z+1;
      const floor=[[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z]];
      if(z===0)art+=polygon(floor,'class="cr-floor"');
      if(!occupied)continue;
      const [lid,right,left]=palettes[z%3];
      art+='<g class="cr-cube'+(active.has(k)?' cr-arriving':'')+'">'+
        polygon([[x+1,y,z],[x+1,y+1,z],[x+1,y+1,top],[x+1,y,top]],'fill="'+right+'"')+
        polygon([[x,y+1,z],[x+1,y+1,z],[x+1,y+1,top],[x,y+1,top]],'fill="'+left+'"')+
        polygon([[x,y,top],[x+1,y,top],[x+1,y+1,top],[x,y+1,top]],'fill="'+lid+'"')+'</g>';
    }
  }
  if(last){
    const z=last.z+1, [cx,cy]=point(last.x+last.w/2,last.y+last.d/2,z);
    const [lx,ly]=point(last.x,last.y,z),[rx,ry]=point(last.x+last.w,last.y+last.d,z);
    art+='<g class="cr-sling"><path d="M '+cx+' -80 V '+(cy-16)+' L '+lx+' '+ly+' M '+cx+' '+(cy-16)+' L '+rx+' '+ry+'"/><circle cx="'+cx+'" cy="'+(cy-16)+'" r="3"/></g>';
  }
  // Transparent hit faces correspond to the current loading surface, even above lower cubes.
  for(let y=0;y<d;y++)for(let x=0;x<w;x++)art+=polygon([[x,y,view],[x+1,y,view],[x+1,y+1,view],[x,y+1,view]],'class="cr-hit" data-cell="'+x+','+y+'"');
  return '<svg class="cr-diagram" viewBox="0 0 330 257" aria-hidden="true">'+art+'</svg>';
}
function topDeck(shape,placements,layer,interactive) {
  const [w,d]=shape, occupied=cells(placements);
  let html='';
  for(let y=0;y<d;y++)for(let x=0;x<w;x++){
    const full=occupied.has([x,y,layer].join(","));
    html+='<button type="button" class="cr-square" data-full="'+full+'" data-cell="'+x+','+y+'" aria-label="Row '+(y+1)+', column '+(x+1)+', '+(full?'occupied':'empty')+'" '+(interactive?'':'disabled')+'>'+ (full?'◆':'·')+'</button>';
  }
  return '<div class="cr-topdeck" style="--cols:'+w+'"><b>Layer '+(layer+1)+' · top view</b><div>'+html+'</div></div>';
}
export function craneScene({shape,placements,layer=0,top=false,motion="idle",last=null,badge,label,sailing=false,interactive=false,lever=false}) {
  return '<div class="cr-scene'+(sailing?' cr-sailing':'')+'" data-motion="'+motion+'">'+
    '<span class="cr-location">'+badge+'</span><div class="cr-water"></div><div class="cr-pier"></div>'+
    '<div class="cr-gantry" aria-hidden="true"><i></i><b></b><span></span></div>'+
    '<div class="cr-operator"><span class="actor viky-actor" aria-hidden="true"></span>'+
    (lever?'<button type="button" class="cr-console cr-operate" data-cr="lower" data-value="" aria-label="Pull the crane lever to lower my tray"><i aria-hidden="true"></i><span class="cr-handle-tag">Lower tray</span></button>':
      '<span class="cr-console" aria-hidden="true"><i></i></span>')+'</div>'+
    '<div class="cr-kitten" aria-hidden="true"><span class="actor kiwi-actor"></span></div>'+
    '<div class="cr-vessel"><span class="cr-wake"></span><div class="cr-tug"></div><div class="cr-barge"><i></i></div>'+
    (top?'':diagram(shape,placements,layer,last))+'</div>'+
    (top?topDeck(shape,placements,layer,interactive):'')+
    '<span class="cr-caption">'+label+'</span></div>';
}
