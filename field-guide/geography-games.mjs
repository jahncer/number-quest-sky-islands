import { esc } from "./ui.mjs";
import { countryShapes, countryLines } from "./south-america-map-data.mjs";

const point=(lon,lat)=>[(lon+84)*320/54,(13-lat)*360/69];
const coords={peak:point(-70.01,-32.65),north:point(-75.2,4.3),peru:point(-74,-12),bolivia:point(-67.8,-20.5),
  northBorder:point(-68.41764,-24.51857),middleBorder:point(-69.91901,-30.33634),southBorder:point(-70.36477,-36.00509),
  ocean:point(-80,-22),plain:point(-48,-16),river:point(-56,-4)};
const names={north:"Western Colombia",peru:"Western Peru",bolivia:"Western Bolivia",peak:"Aconcagua landmark",
  northBorder:"Northern Chile–Argentina boundary",middleBorder:"Middle Chile–Argentina boundary",southBorder:"Southern Chile–Argentina boundary",
  ocean:"Pacific Ocean",plain:"Central Brazilian plateau",river:"Amazon lowland"};
const places={COL:["Colombia",point(-73,8)],PER:["Peru",point(-74,-7)],BOL:["Bolivia",point(-63,-17)],
  CHL:["Chile",point(-75,-38)],ARG:["Argentina",point(-62,-35)],BRA:["Brazil",point(-51,-9)]};
const blueColors=["#a0d2bd","#e1c690","#addac6","#e4b8a0"];
const warmColors=["#f0d9ab","#acd1b8","#e4a8a2","#c6d1a0"];
const relief="north peru bolivia peak".split(" ").map(key=>coords[key].join(",")).join(" ");
const note=message=>({message});
function control(action,value,label,selected){
  return `<button type="button" data-move="${action}" data-value="${value}"${typeof selected==="boolean"?` aria-pressed="${selected}"`:""}>${esc(label)}</button>`;
}
function at(key){
  const [x,y]=coords[key];
  return `left:${x/3.2}%;top:${y/3.6}%`;
}
function board(s,palette,points,layer,route,mini){
  const colors=palette?warmColors:blueColors, physical=s.layer==="physical";
  const land=Object.entries(countryShapes).map(([key,d],i)=>
    `<path d="${d}" fill="${physical?palette?"#ecdcb3":"#c5d5be":colors[i%colors.length]}"/>`).join("");
  const labels=Object.values(places).map(([name,[x,y]])=>`<text x="${x}" y="${y}">${name}</text>`).join("");
  const traced=s.layer===layer?s.traces:[];
  const missed=s.layer===layer&&s.offTrail;
  const missLabel=route.includes(missed)?" is on the feature, but out of order. Check the last mark and look south.":" is off your route. Follow the "+(physical?"mountain ridge.":"dashed border.");
  const example=mini&&s.example&&physical;
  return `<section class="cg-atlas" aria-label="South America study map">
    <div class="cg-layer-tools" aria-label="Choose a map layer">${control("layer","physical","Landforms",physical)}${control("layer","political","Country borders",!physical)}</div>
    <p><strong>${physical?"Physical map":"Political map"}</strong> · ${physical?"Ridge line = mountain range":"Dashed line = country boundary"}</p>
    <div class="cg-chart-wrap"><div class="cg-map-pins">
      <svg viewBox="0 0 320 360" aria-hidden="true">
        ${land}
        ${physical?`<polyline class="cg-relief-wide" points="${relief}"/><polyline class="cg-ridge" points="${relief}"/>`
          :`<path class="cg-country-lines" d="${countryLines}"/>${labels}`}
        <circle class="cg-fixed-mark" cx="${coords.peak[0]}" cy="${coords.peak[1]}" r="4"/>
        ${example?`<polyline class="cg-pencil-example" pathLength="1" points="${route.map(key=>coords[key].join(",")).join(" ")}"/>`:""}
        ${traced.length?`<polyline class="cg-drawn-map" points="${traced.map(key=>coords[key].join(",")).join(" ")}"/>`:""}
        ${missed?`<polyline class="cg-off-route" points="${[...traced.slice(-1),missed].map(key=>coords[key].join(",")).join(" ")}"/>`:""}
      </svg>
      ${(mini&&!s.switched||s.stamped?[]:points).map(key=>`<button type="button" class="cg-map-dot" data-move="trace" data-value="${key}" aria-label="Trace ${names[key]}" aria-pressed="${traced.includes(key)}"${key===missed?' data-missed="true"':""} style="${at(key)}">${traced.includes(key)?traced.indexOf(key)+1:key===missed?"×":"•"}</button>`).join("")}
    </div></div>
    <p class="cg-trace-log">${mini&&!s.switched?"Watch Kiwi draw along the ridge.":missed?"× "+names[missed]+missLabel:(s.stamped?"✓ Map filed · ":example?"Kiwi’s pencil · ":"Your pencil · ")+(example?route.map(k=>names[k]).join(" → "):traced.length?traced.map(k=>names[k]).join(" → "):"Choose your first point.")}</p>
    <p>North is up. Aconcagua is the small fixed circle in the Andes.</p>
    <details><summary>Trace using named points</summary><div class="cg-map-alternatives">${points.map(key=>control("trace",key,names[key],s.traces.includes(key))).join("")}</div></details>
    <p class="cg-credit">Simplified map of South America. Aconcagua marks the same place on both layers.</p>
  </section>`;
}
function traceStop(kind,layer,route,points,palette=false){
  const mini=kind==="model";
  const feature=layer==="physical"?"Andes ridge":"Chile–Argentina boundary";
  return {
    kind,title:mini?"Find the fixed landmark":`Trace the ${feature}`,
    instruction:s=>mini
      ? s.example?"Follow Kiwi’s line yourself. Tap the top dot of the short line, then the lower dot at Aconcagua.":"A pilot needs a mountain route. Tap Follow Kiwi’s pencil to see how she traces the ridge."
      :s.stamped?"Your trace is in the atlas.":`${layer==="physical"?"Viky is following the Andes mountains.":"The next pilot needs the boundary between Chile and Argentina."} Tap the layer you need. Trace three dots along the ${layer==="physical"?"ridge":"dashed border"} from top to bottom. Then file the map.`,
    nextFocus:s=>mini&&!s.switched?"[data-move=pencil]":s.layer!==layer?"[data-move=layer]":s.traces.length===route.length&&!s.offTrail?"[data-move=file]":".cg-map-dot",
    initial:()=>({layer:"physical",traces:[],offTrail:null,switched:false,stamped:false}),
    view:s=>mini&&!s.switched&&!s.traces.length?control("pencil","","Follow Kiwi’s pencil")+'<div class="cg-first-prop" inert>'+board({...s,layer:'physical'},palette,points,layer,route,mini)+'</div>':board(s,palette,points,layer,route,mini),
    controls:s=>(mini&&s.switched&&!s.example&&!s.traces.length?control("pencil","","Follow Kiwi’s pencil"):"")+
      (s.traces.length||s.offTrail?control("undo","","Undo last mark"):"")+
      (s.traces.length===route.length&&!s.offTrail?control("file","","File this map trace"):""),
    act(s,a,v){
      if(a==="pencil"&&mini){s.layer="physical";s.switched=true;s.example=true;s.offTrail=null;return note("The ridge runs south from western Bolivia to Aconcagua. Trace those two marks to draw your own route.");}
      if(a==="layer"&&["physical","political"].includes(v)){
        if(s.layer!==v){s.layer=v;s.switched=true;s.offTrail=null;}
        return note(v==="physical"?"The physical key shows a ridge line. The landmark has not moved.":"The political key shows dashed borders. The landmark has not moved.");
      }
      if(a==="undo"){if(s.offTrail)s.offTrail=null;else s.traces.pop();return {};}
      if(a==="trace"&&points.includes(v)){
        if(s.layer!==layer)return {wrong:true,message:`The current key shows ${s.layer==="physical"?"landforms":"country boundaries"}. Change layers before drawing that feature.`};
        if(route[s.traces.length]!==v){s.offTrail=v;return {wrong:true,message:"Look at the × on your map. Compare that point with the last mark and the line shown in the key."};}
        s.traces.push(v);s.offTrail=null;s.example=false;
        return note(s.traces.length===route.length?"The line is complete. File this map trace.":mini?"Your pencil is on the ridge. Tap Aconcagua to finish.":"Your line is on the map. Follow the same feature farther south.");
      }
      if(a==="file"&&s.traces.length===route.length&&!s.offTrail&&s.layer===layer){
        if(mini&&!s.switched)return {wrong:true,message:"Look at the other layer once. The map point stays fixed."};
        s.stamped=true;return {won:true};
      }
      return {};
    },
    reward:`Your ${feature} trace is saved on the ${layer} map. The fixed Aconcagua landmark stays in place when the map colors or layer change.`,
  };
}
// This leg keeps both maps and accepts a complete plan before evaluating it.
const airlift={
 kind:"transfer",title:"Fly supplies along the Andes",
 initial:()=>({layer:"political",pins:[],seen:false}),
 instruction:s=>!s.seen?"Pick up supplies in Peru. Drop them in Bolivia. Tap Landforms to see which stops lie on the mountain ridge.":s.pins.length===2?"Two stops marked. Fly your plan, or undo a stop to change it.":"Stay on the ridge. Tap "+(s.pins.length?"the second stop in Bolivia.":"your first stop in Peru.")+" Switch maps to check the countries.",
 nextFocus:s=>!s.seen?"[data-move=layer]":s.pins.length===2&&!s.tried?"[data-move=fly]":".cg-map-dot",
 view(s){
 const physical=s.layer==="physical", keys=["north","peru","bolivia","river","plain","ocean"];
 const paths=Object.entries(countryShapes).map(([k,d],i)=>'<path d="'+d+'" fill="'+(physical?"#c5d5be":warmColors[i%4])+'"/>').join("");
 const points=s.pins.map(k=>coords[k].join(",")).join(" ");
 const named={north:"Colombia",peru:"Peru",bolivia:"Bolivia",river:"Brazil",plain:"Brazil",ocean:"Pacific Ocean"};
 return '<section class="cg-atlas"><div class="cg-layer-tools">'+control("layer","physical","Landforms",physical)+control("layer","political","Country borders",!physical)+'</div><p>'+(physical?"Brown line · Andes ridge":"Country names · Find Peru and Bolivia")+'</p><div class="cg-chart-wrap"><div class="cg-map-pins"><svg viewBox="0 0 320 360" aria-hidden="true">'+paths+
 (physical?'<polyline class="cg-ridge" points="'+relief+'"/>':'<path class="cg-country-lines" d="'+countryLines+'"/><text x="73" y="22">Colombia</text><text x="89" y="111">Peru</text><text x="146" y="152">Bolivia</text><text x="179" y="109">Brazil</text>')+
 '<polyline class="cg-drawn-map" points="'+points+'"/></svg>'+
 keys.map((k,i)=>'<button data-move="route" data-value="'+k+'" class="cg-map-dot" style="'+at(k)+'" aria-label="Stop '+(i+1)+', '+(physical?names[k]:named[k])+'" aria-pressed="'+s.pins.includes(k)+'" '+(!s.seen||s.pins.length===2?"disabled":"")+'>'+(s.pins.includes(k)?s.pins.indexOf(k)+1:"•")+'</button>').join("")+
 (s.tried?'<img class="ridge-flight" alt="Viky’s glider" src="./cloudwing-rescue/art/glider.webp" style="'+at(s.pins[1])+'">':"")+
 '</div></div><p class="cg-trace-log">'+(s.pins.length?s.pins.map(k=>physical?names[k]:named[k]).join(" → "):"No stops yet")+'</p></section>';
 },
 controls:s=>(s.pins.length?control("revise","","Undo last stop"):"")+(s.pins.length===2&&!s.tried?control("fly","","Fly the route"):""),
 act(s,a,v){
 if(a==="layer"){s.layer=v;if(v==="physical")s.seen=true;return {}}
 if(a==="route"&&s.seen&&s.pins.length<2&&Object.hasOwn(coords,v)&&!s.pins.includes(v)){s.pins.push(v);return {}}
 if(a==="revise"){s.pins.pop();s.tried=false;return {}}
 if(a==="fly"&&s.pins.length===2){
   s.tried=true;
   if(s.pins.join(",")==="peru,bolivia")return {won:true};
   return {wrong:true,message:s.pins[0]!=="peru"?"The first stop missed the pickup in Peru. Undo both stops and check Country borders.":"You picked up the supplies! Undo the last stop and find Bolivia on the ridge."}
 }
 return {}
 },
 effect(root,s){
 if(!s.tried||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const ship=root.querySelector(".ridge-flight");
 if(ship)ship.animate(s.pins.map(k=>({left:coords[k][0]/3.2+"%",top:coords[k][1]/3.6+"%"})),{duration:900,easing:"ease-in-out"})
 },
 reward:"Supplies delivered! You followed one mountain range across two countries. The ridge and the border are different features."
};
const regions={title:"The map librarian",stops:[
  traceStop("model","physical",["bolivia","peak"],["peak","bolivia","plain"]),
  traceStop("mission","physical",["north","peru","bolivia"],["river","peru","north","ocean","bolivia"]),
  traceStop("transfer","political",["northBorder","middleBorder","southBorder"],["middleBorder","ocean","northBorder","southBorder"],true),airlift,
]};
export const geographyGames={regions};
