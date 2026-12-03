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
function board(s,palette,points){
  const colors=palette?warmColors:blueColors, physical=s.layer==="physical";
  const land=Object.entries(countryShapes).map(([key,d],i)=>
    `<path d="${d}" fill="${physical?palette?"#ecdcb3":"#c5d5be":colors[i%colors.length]}"/>`).join("");
  const labels=Object.values(places).map(([name,[x,y]])=>`<text x="${x}" y="${y}">${name}</text>`).join("");
  return `<section class="cg-atlas" aria-label="South America study map">
    <p><strong>${physical?"Physical map":"Political map"}</strong> · ${physical?"Ridge line = mountain range":"Dashed line = country boundary"}</p>
    <div class="cg-chart-wrap"><div class="cg-map-pins">
      <svg viewBox="0 0 320 360" aria-hidden="true">
        ${land}
        ${physical?`<polyline class="cg-relief-wide" points="${relief}"/><polyline class="cg-ridge" points="${relief}"/>`
          :`<path class="cg-country-lines" d="${countryLines}"/>${labels}`}
        <circle class="cg-fixed-mark" cx="${coords.peak[0]}" cy="${coords.peak[1]}" r="4"/>
        ${s.traces.length||s.offTrail?`<polyline class="cg-drawn-map" points="${[...s.traces,...(s.offTrail?[s.offTrail]:[])].map(key=>coords[key].join(",")).join(" ")}"/>`:""}
      </svg>
      ${points.map((key,i)=>`<button type="button" class="cg-map-dot" data-move="trace" data-value="${key}" aria-label="Trace point ${i+1} · ${names[key]}" aria-pressed="${s.traces.includes(key)}" style="${at(key)}">${i+1}</button>`).join("")}
    </div></div>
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
    instruction:mini
      ?"Aconcagua stays in the same place on both maps. Compare the layers, then trace the ridge toward the mountain."
      :`Read the map keys. Choose the layer that shows the ${feature}. Tap along the highlighted feature, from north to south.`,
    initial:()=>({layer:mini?"political":"physical",traces:[],offTrail:null,switched:false,stamped:false}),
    view:s=>board(s,palette,points),
    controls:s=>control("layer","physical","Physical · relief",s.layer==="physical")+control("layer","political","Political · borders",s.layer==="political")+
      (s.traces.length||s.offTrail?control("undo","","Undo last mark"):"")+
      (s.traces.length===route.length&&!s.offTrail?control("file","","File this map trace"):""),
    act(s,a,v){
      if(a==="layer"&&["physical","political"].includes(v)){
        if(s.layer!==v){s.layer=v;s.switched=true;s.offTrail=null;}
        return note(v==="physical"?"The physical key shows a ridge line. The landmark has not moved.":"The political key shows dashed borders. The landmark has not moved.");
      }
      if(a==="undo"){if(s.offTrail)s.offTrail=null;else s.traces.pop();return {};}
      if(a==="trace"&&points.includes(v)){
        if(s.layer!==layer)return {wrong:true,message:`The current key shows ${s.layer==="physical"?"landforms":"country boundaries"}. Change layers before drawing that feature.`};
        if(route[s.traces.length]!==v){s.offTrail=v;return {wrong:true,message:"That point leaves the feature or reverses the trace. Check the line and try the next point to the south."};}
        s.traces.push(v);s.offTrail=null;return {};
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
