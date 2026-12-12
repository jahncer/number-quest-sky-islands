// Both instruments express decisions in their own units: quarter metres and chart steps.
const btn=(move,value,label,extra="")=>'<button type="button" data-move="'+move+'" data-value="'+value+'" '+extra+'>'+label+'</button>';
const lengths=["0","¼","½","¾","1"];
const ok=()=>({won:true});
const wrong=message=>({wrong:true,message});
const note=message=>({message});
function ropePegs(marks, action, selected=[]) {
  return '<div class="rope-pegs" aria-label="Rope lengths on the rack">'+[1,2,3,4].map(n=>{
    const knots=marks.filter(x=>x===n).map(()=>'<i aria-hidden="true">×</i>').join("");
    const face='<span>'+knots+'</span><b>'+lengths[n]+' m</b>';
    return action?btn(action,n,face,'class="iq-rope-peg" aria-label="'+
      (action==="clip"?"Clip ":action==="return"?"Take ":"Peg ")+lengths[n]+(action==="clip"?' meters" aria-pressed="'+selected.includes(n):' meters')+'"'):'<div>'+face+'</div>';
  }).join("")+'</div>';
}
function riggingBoard(s,model=false) {
  const q=s.lengths[s.active], matched=s.marks.filter(n=>n!==null).length;
  return '<div class="rope-bench"><b>Rigging ruler · meters</b><div class="rope-scale">'+
     '<span class="sr">'+(s.aligned?'Left tip at zero. The right tip is '+q+' quarter-meter '+(q===1?'interval':'intervals')+' to the right.':'The left tip is past zero.')+'</span><span class="coil" data-aligned="'+!!s.aligned+'" style="--offset:'+(s.aligned?0:11)+'%;--length:'+(25*q)+'%"></span><div class="rope-ticks">'+lengths.map(t=>'<span>'+t+'</span>').join("")+'</div></div>'+
    (s.aligned?"":btn("align",0,model?"Line up the rope":"Slide rope to zero",'data-tool="handle"'))+
    ropePegs(s.marks,s.aligned&&matched<s.lengths.length?(model?"pin":"hang"):"")+
    '<small>'+matched+' of '+s.lengths.length+' ropes on the rack</small></div>';
}
function hangRopes(kind,title,lengthList) {
  return {kind,title, instruction:s=>s.aligned?"Read the mark under the right tip. Tap that length on the rack to hang the knot.":"Tap Slide rope to zero. Start each measurement from the same mark.",
    work:["align","hang"],
    initial:()=>({lengths:[...lengthList],active:0,marks:lengthList.map(()=>null),aligned:false}),
    view:riggingBoard,
    act(s,move,value){
      if(move==="align"){s.aligned=true;return note("The left tip is at zero. Which mark is under the right tip?");}
      if(move!=="hang"||!s.aligned)return {};
      if(Number(value)!==s.lengths[s.active])return wrong("Look straight down from the right tip. Leave the earlier knots on their pegs.");
      s.marks[s.active]=Number(value);
      if(s.active===s.lengths.length-1)return ok();
      s.active++;s.aligned=false;return note("That knot stays on the rack. Measure the next rope.");
    },reward:s=>"The rack holds "+s.lengths.length+" measured ropes. Knots stacked on one peg have equal lengths."};
}
function rack(s,action) {
  return '<div class="rope-bench"><b>Ship’s rope rack</b>'+ropePegs(s.marks,action,s.clips)+
    '<small>'+ (s.removed?"One rope is now on the ferry.":"Every knot stands for one rope.")+'</small></div>';
}
const ropeExample={kind:"model",title:"Fit a line to the ferry",instruction:s=>s.aligned?"Read the far tip. Tap its peg to record this rope on the rack.":"Help Viky fit the ferry’s rigging. Tap Line up the rope to put its left tip at zero.",
  work:["align","pin"],
  initial:()=>({active:0,lengths:[2],marks:[null],aligned:false}), view:s=>riggingBoard(s,true),
  act(s,a,v){if(a==="align"){s.aligned=true;return note("The far end touches ½. This rope is half a meter long.");}
    if(a==="pin"&&s.aligned){if(+v!==2)return wrong("Read the far rope tip at ½ meter.");s.marks[0]=2;return ok();}return {};},reward:"A knot above ½ means one half-meter rope. Another half-meter rope would stack on that same peg."};
const difference={kind:"mission",title:"Size a spare line",instruction:"The rigger needs the difference between the shortest and longest ropes. Tap the two pegs to clip the ends of that gap. Then cut a spare to fit.",
  work:["span"],
  initial:()=>({marks:[1,2,2,3],clips:[],answer:null}),view:s=>rack(s,"clip")+'<div class="rope-caliper" aria-label="Distance between clips">'+
    '<span class="caliper-line" style="left:'+((Math.min(...s.clips,4)-1)*25+12.5)+'%;width:'+(s.clips.length===2?Math.abs(s.clips[0]-s.clips[1])*25:0)+'%"></span>'+
    s.clips.map(q=>'<i style="left:'+((q-1)*25+12.5)+'%">▼</i>').join("")+'</div><div class="ws-mini">Clips · '+(s.clips.map(q=>lengths[q]+" m").join(" ↔ ")||"none placed")+'</div>' ,
  controls:s=>s.clips.length===2?[1,2,3].map(n=>btn("span",n,"Cut "+lengths[n]+" m")).join(""):"",
  act(s,a,v){const q=Number(v);if(a==="clip"){
    if(s.clips.includes(q))s.clips=s.clips.filter(x=>x!==q);else s.clips=[...s.clips.slice(-1),q];return note(s.clips.length===2?"Now cut a line as long as the gap.":"Clip the other end of the gap.");}
    if(a==="span"){if(!s.clips.includes(1)||!s.clips.includes(3))return wrong("Find the first peg with a knot and the last peg with a knot. Put a clip on each.");
      if(q!==2)return wrong("Count quarter-meter spaces between your clips.");s.answer=q;return ok();}return {};
  },reward:"The clips span two quarter-meter spaces. The spare half-meter line reaches the cleat."};
const convert={kind:"model",title:"Trade meters for centimeters",instruction:"One whole meter is 100 centimeters. Unroll that meter in four equal pieces.",
  initial:()=>({unrolled:false}),view:s=>'<div class="rope-bench"><b>1 meter</b><div class="cm-tape">'+(s.unrolled?[25,25,25,25].map(n=>'<span>'+n+' cm</span>').join(""):'<span>Rolled tape</span>')+'</div></div>',
  controls:()=>btn("unroll",0,"Unroll the meter tape"),act(s,a){if(a==="unroll"){s.unrolled=true;return ok();}return {};},
  reward:"Four pieces of 25 cm make 100 cm. Each quarter-meter of rope is 25 cm."};
const takeRope={kind:"transfer",title:"Send one rope back",instruction:"Return one half-meter rope. Then use the knots still on the rack to order the same total length in centimeters.",
  work:["return","less","more","ship"],
  initial:()=>({marks:[1,2,2,3],removed:false,cm:0}),view:s=>rack(s,s.removed?"":"return")+
    (s.removed?'<div class="iq-cut-line" role="img" aria-label="Replacement line '+s.cm+' centimeters"><span style="--rope-length:'+s.cm/250*100+'%"></span></div>'+
      '<div class="ws-mini">Replacement line · '+s.cm+' cm</div>':""),
  controls:s=>s.removed?btn("less",0,"−25 cm")+btn("more",0,"+25 cm")+btn("ship",0,"Cut replacement line"):"",
  act(s,a,v){if(a==="return"&&!s.removed){if(+v!==2)return wrong("The ferry asked for a half-meter rope. Find its peg.");
    s.marks.splice(s.marks.indexOf(2),1);s.removed=true;return note("Three ropes remain. Each quarter-meter counts as 25 centimeters.");}
    if(!s.removed)return {};if(a==="more")s.cm=Math.min(250,s.cm+25);if(a==="less")s.cm=Math.max(0,s.cm-25);
    if(a==="ship")return s.cm===150?ok():wrong("Read the remaining three knots. Count their quarter-meter pieces, then count 25 cm for each piece.");return {};},
  reward:"25 + 50 + 75 = 150 cm. The replacement line matches the ropes still on the rack."};

const xy=(x,y)=>x+","+y;
function skyGrid(s,readOnly=false){
  const [tx,ty]=s.marker||[0,0], fixed=s.buoys||[], columns=5;
  let dots="";
  for(let y=4;y>=0;y--)for(let x=0;x<columns;x++){
    const landed=s.flown && x===s.flown[0] && y===s.flown[1], here=tx===x&&ty===y&&s.marker, buoy=fixed.some(([bx,by])=>bx===x&&by===y);
    dots+=btn("point",xy(x,y),landed?'<img class="iq-landing-glider" src="./cloudwing-rescue/art/glider.webp" alt="">':'<span aria-hidden="true">'+(here?"◎":buoy?"◆":x===0&&y===0?"⌂":"·")+'</span>','class="sky-point" '+(readOnly?'disabled ':'')+'data-mark="'+(landed?"landed":here?"marker":buoy?"buoy":"empty")+'" aria-pressed="'+!!here+'" aria-label="Chart point '+x+' east, '+y+' north'+(landed?', glider landed':buoy?', buoy':'')+'"');
  }
  const flown=s.flown||[0,0];
  return '<div class="sky-chart"><div class="sky-y" aria-hidden="true">'+[4,3,2,1,0].map(y=>'<b>'+y+'</b>').join("")+'</div><div class="sky-board">'+
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+(fixed.length?'<polyline class="sky-outline" points="'+fixed.map(([x,y])=>(10+20*x)+','+(90-20*y)).join(" ")+'"/>':"")+
    (s.flown?'<path class="sky-trail" d="M10 90 H'+(10+20*flown[0])+' V'+(90-20*flown[1])+'"/>':"")+'</svg>'+dots+'</div><div class="sky-x"><b>0</b><b>1</b><b>2</b><b>3</b><b>4</b></div><small>East →　 ↑ North · '+(s.marker?'Marker ('+tx+', '+ty+')':'Launch from (0, 0)')+'</small></div>';
}
function route(kind,title,goal,buoys=[]){
  const [x,y]=goal;
  return {kind,title,instruction:s=>s.marker&&!s.flown?"Check your marker at ("+s.marker.join(", ")+"). Tap Launch Viky to test "+(buoys.length?"the missing corner.":"the order ("+x+", "+y+")."):buoys.length?"Three lit buoys trace part of a rectangle. Tap the missing corner, then fly there to close the route.":"Start at (0, 0). The flight order is ("+x+", "+y+"). Tap your landing point, then launch the glider.",
    work:["launch"],
    effect(main,s){
      if(!s.flown||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      const img=main.querySelector(".iq-landing-glider"),grid=main.querySelector(".sky-board");
      if(!img||!grid)return;
      const [x,y]=s.flown,dx=grid.clientWidth*x/5,dy=grid.clientHeight*y/5;
      img.animate([{translate:-dx+"px "+dy+"px"},{translate:"0px "+dy+"px",offset:x/(x+y||1)},{translate:"0px 0px"}],{duration:900,easing:"ease-in-out"});
    },
    initial:()=>({marker:null,flown:null,buoys}),view:s=>skyGrid(s)+btn("launch",0,"Launch Viky",'data-tool="handle" '+(s.marker?"":"disabled")),
    act(s,a,v){if(a==="point"){const [east,north]=v.split(",").map(Number);s.marker=[east,north];s.flown=null;return note("Marker set. Launch when you’re ready.");}
      if(a==="launch"&&s.marker){s.flown=[...s.marker];if(x===s.marker[0]&&y===s.marker[1]){if(buoys.length)s.buoys=[...buoys,goal,buoys[0]];return ok();}
        return wrong(buoys.length?"The beacon needs opposite sides that line up. Trace the missing horizontal and vertical sides.":"Your trail shows "+s.marker[0]+" east and "+s.marker[1]+" north. Compare those moves to the flight order.");}return {};},
    reward:buoys.length?"The fourth buoy lights up. Opposite sides line up and the rescue route closes.":"Viky lands at ("+x+", "+y+"). The trail shows the east leg followed by the north leg."};
}
const flightLesson={kind:"model",title:"Read a pilot’s chart",instruction:s=>s.leg?"The second number is 1. From this landing, fly one space north to the buoy.":"Fly to the rescue buoy at (2, 1). The first number is 2. Fly two spaces east from the start.",
  work:["east","north"],
  initial:()=>({leg:0,marker:null,flown:null}),view:s=>skyGrid(s,true)+(s.leg===0?btn("east",0,"Fly 2 spaces east",'data-tool="handle"'):btn("north",0,"Turn 1 space north",'data-tool="handle"')),
  act(s,a){if(a==="east"&&s.leg===0){s.leg=1;s.marker=s.flown=[2,0];return note("Now turn north. Keep the two spaces you already flew.");}
    if(a==="north"&&s.leg===1){s.marker=s.flown=[2,1];return ok();}return {};},
  reward:"Two east, then one north. The glider reached (2, 1)."};
const shapes=["Dawn","Reef","Cove","Tide"];
const sailEdges=[
  "Four equal sides with square corners.",
  "Two long sides and two short sides with square corners.",
  "Three sides, with one point at the top.",
  "Two pairs of parallel sides, with sloping corners."
];
const sailColors=["#ebad50","#60b7aa","#a99ac8","#d48c78"];
function silhouettes(s){return '<div class="iq-sail-gate" aria-hidden="true"></div><div class="shape-tray">'+shapes.map((sh,i)=>'<button data-move="shape" data-value="'+i+'" aria-label="'+sh+' sail. '+sailEdges[i]+'" aria-pressed="'+s.selected.includes(i)+'"><svg viewBox="0 0 72 48" aria-hidden="true"><polygon style="fill:'+sailColors[i]+'" points="'+["19,5 53,5 53,39 19,39","5,10 67,10 67,36 5,36","35,4 65,40 5,40","21,6 66,6 51,40 6,40"][i]+'"/></svg>'+sh+' sail</button>').join("")+'</div>';}
const shapeModel={kind:"model",title:"Open the shape gate",instruction:"A rectangle has four right-angle corners. Use Kiwi’s square corner tool on this square sail.",initial:()=>({checked:false}),
  view:s=>'<div class="gate-demo"><i class="'+(s.checked?"corners-lit":"")+'"></i><b>'+(s.checked?"4 right angles":"Square sail")+'</b></div>',controls:()=>btn("inspect",0,"Check the four corners"),
  act(s,a){if(a==="inspect"){s.checked=true;return ok();}return {};},reward:"All four corners fit. A square is also a rectangle."};
const shapeGate={kind:"transfer",title:"Send the rectangle sails",instruction:"Select every sail with four right angles. Then send the sails through the harbor gate.",
  initial:()=>({selected:[]}),view:silhouettes,controls:()=>btn("send",0,"Send selected sails"),
  act(s,a,v){if(a==="shape"){const i=Number(v);s.selected=s.selected.includes(i)?s.selected.filter(x=>x!==i):[...s.selected,i];}
    if(a==="send")return s.selected.length===2&&s.selected.includes(0)&&s.selected.includes(1)?ok():wrong("Check each corner like Kiwi did. Side lengths can differ, but every corner must be square.");return {};},
  reward:"Both sails pass the gate. The square and the long rectangle each have four right angles."};
export const charts={
  measure:{title:"The Rope Ledger",stops:[ropeExample,hangRopes("guided","Hang the spare rope",[1]),hangRopes("mission","Outfit the rigging",[1,2,2,3]),difference,convert,takeRope]},
  chart:{title:"Plot the Sky Route",stops:[flightLesson,route("guided","Guide the first flight",[3,2]),route("mission","Fly a new bearing",[2,3]),route("transfer","Find the fourth buoy",[1,3],[[1,1],[4,1],[4,3]]),shapeModel,shapeGate]}
};
