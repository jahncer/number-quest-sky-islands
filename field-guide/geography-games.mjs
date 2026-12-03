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
      ${points.map(key=>`<button type="button" class="cg-map-dot" data-move="trace" data-value="${key}" aria-label="Trace ${names[key]}" aria-pressed="${traced.includes(key)}"${key===missed?' data-missed="true"':""} style="${at(key)}">${traced.includes(key)?traced.indexOf(key)+1:key===missed?"×":"•"}</button>`).join("")}
    </div></div>
    <p class="cg-trace-log">${missed?"× "+names[missed]+" is off your route. Look south along the "+(physical?"mountain ridge.":"dashed border."):(s.stamped?"✓ Map filed · ":example?"Kiwi’s pencil · ":"Your pencil · ")+(example?route.map(k=>names[k]).join(" → "):traced.length?traced.map(k=>names[k]).join(" → "):"Choose your first point.")}</p>
    <p>Fixed landmark · Aconcagua in the Andes. North is up.</p>
    <details><summary>Trace using named points</summary><div class="cg-map-alternatives">${points.map(key=>control("trace",key,names[key],s.traces.includes(key))).join("")}</div></details>
    <p class="cg-credit">Made with <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>. The ridge is a generalized learning trace based on the <a href="https://pubs.usgs.gov/cp/49/report.pdf#page=61" target="_blank" rel="noopener">USGS Andes range map</a>. Borders and coastlines are simplified.</p>
  </section>`;
}
function traceStop(kind,layer,route,points,palette=false){
  const mini=kind==="model";
  const feature=layer==="physical"?"Andes ridge":"Chile–Argentina boundary";
  return {
    kind,title:mini?"Find the fixed landmark":`Trace the ${feature}`,
    instruction:s=>mini
      ? s.example?"Follow Kiwi’s line yourself. Tap western Bolivia, then Aconcagua.":"See how Kiwi follows a mountain ridge. Tap Follow Kiwi’s pencil, or choose Landforms and try the two points yourself."
      :s.stamped?"Your trace is in the atlas.":`Map the ${feature} for Viky. Choose the right layer. Tap three points along the line from top to bottom, then file your map.`,
    initial:()=>({layer:mini?"political":"physical",traces:[],offTrail:null,switched:false,stamped:false}),
    view:s=>board(s,palette,points,layer,route,mini),
    controls:s=>(mini&&!s.traces.length?control("pencil","","Follow Kiwi’s pencil"):"")+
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
        if(route[s.traces.length]!==v){s.offTrail=v;return {wrong:true,message:"That point leaves the feature or reverses the trace. Check the line and try the next point to the south."};}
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
const regions={title:"The map librarian",stops:[
  traceStop("model","physical",["bolivia","peak"],["peak","bolivia","plain"]),
  traceStop("mission","physical",["north","peru","bolivia"],["river","peru","north","ocean","bolivia"]),
  traceStop("transfer","political",["northBorder","middleBorder","southBorder"],["middleBorder","ocean","northBorder","southBorder"],true),
]};
export const geographyGames={regions};
