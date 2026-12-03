// Illustrative exhibit furniture and mechanisms. Labels come from the child's pinned sources.
import {esc} from './field-studio-tools.mjs?v=atlas-whole-1';

const galleries={
 'Gallery visitor desk':{kind:'room',label:'Gallery wall',tags:['Park record','Living voices','Open question']},
 'Memorial reading table':{kind:'memorial',label:'Reading table',tags:['Source note','Question card']},
 'Maker’s worktable':{kind:'maker',label:'Maker’s worktable',tags:['Named maker','Sourced detail']},
 'Comparison case':{kind:'maker',label:'Makers’ exhibition',tags:['2018 · Mug','2025 · Clothing','Comparison']},
 'Cable workshop':{kind:'bridge',label:'Cable workshop',tags:['Grass','Twisted cord']},
 'Canyon exhibit':{kind:'bridge',label:'Canyon exhibit',tags:['Terrain','Design','Renewal']},
 'Island exhibit':{kind:'voices',label:'Island exhibit',tags:['Museum record','Living voice','Question']},
 'Archive drawers':{kind:'archive',label:'Practice archive',tags:['Recorded','Possible','Research']},
 'Provenance drawers':{kind:'archive',label:'Provenance cabinet',tags:['Supported','Uncertain','Next source']}
};
const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const rect=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const text=(x,y,s,cls='')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${esc(s)}</text>`;
function plaque(x,y,label,placed) {
 return `<g class="mi-slip ${placed?'placed':''}" transform="translate(${x} ${y})"><g class="mi-paper">${rect(-37,-12,74,19,placed?'#fff0cb':'#a28d64',3)}${placed?text(0,1,label):path('M-12 -2h24','none','stroke="#e1c49c" stroke-dasharray="3 2"')}</g></g>`;
}
function room(n){
 return path('M0 80V29l32-7 27-16 47 9 25-9 53 5 28-7 49 16 30 2 29 17v41z','#b4825a')+
  path('M15 76V43h30V31h41v16h24V27h32v13h33v36z','#e6c58f','stroke="#775539" stroke-width="2"')+
  [34,55,75,119,144].map(x=>rect(x,55,9,18,'#665140')).join('')+
  path('M24 49h138m-126-8h50m16 7h45m-95 16h100','none','stroke="#b38b5e" stroke-width="2"')+
  `<g class="mi-framing" opacity="${n>0?1:0}"><rect x="109" y="39" width="37" height="35" fill="none" stroke="#fce397" stroke-width="4"/></g>`+
  path('M200 72V25h92v47z','#55776b')+text(246,45,'Visitor desk','mi-cream');
}
function bench(n,steps){
 const quiet='#c9c8a6';
 return rect(0,0,320,85,'#a7b8a6')+path('M0 58L64 21l232 1 24 39v24H0z','#9a7756')+
  path('M20 69l32-40 206-2 32 41z','#c8b08c')+
  [0,1].map((j)=>`<g transform="translate(${j?193:72} 28)"><g class="mi-note ${n>j?'placed':''}" opacity="${n>j?1:.28}">
    ${rect(0,0,57,39,quiet,2)}${rect(3,0,54,36,'#fff0cf',2)}${path('M9 9h41m-42 7h32m-33 6h37','none','stroke="#8c8771" stroke-width="2"')}
    </g></g>`).join('')+(steps>1?path('M135 65h30','none','stroke="#987b58" stroke-width="2"'):'');
}
function maker(n,dual){
 const mug=path('M54 28h39v27q-1 11-19 11T54 55z','#b76842','stroke="#644f3d" stroke-width="2"')+path('M94 33q23-2 12 15l-12 3','none','stroke="#86573c" stroke-width="5"');
 const garment=path('M218 25l-16 9-9 15 13 5 8-9v20h35V45l7 9 12-5-8-16-17-8-8 6z','#445d67','stroke="#c0b69b" stroke-width="2"');
 return rect(0,0,320,78,'#b3b6a0')+path('M4 68h312v11H4z','#76563e')+
  (dual?[0,1]:[0]).map((j)=>`<g transform="translate(${j?173:20} 5)">${rect(0,0,107,57,'#7f6f59',3)}${rect(4,4,99,48,'#ede0ba',3)}</g>`).join('')+
  `<g opacity="${n>0?1:.25}">${mug}</g>`+(dual?`<g opacity="${n>1?1:.25}">${garment}</g>`:'');
}
function bridge(n,last){
 return rect(0,0,320,84,'#a9d5ce')+path('M0 23l34-10 34 8 24 9 30 52H0zm320-8-42-4-29 14-22-4-29 62h122z','#85735a')+
  path('M0 21l32-10 41 8 19 10-10 6-36-11-46 9zm320-9-41-4-28 14-28-3-7 10 39-1 28-12 37 6z','#6c8e68')+
  path('M121 83q42-14 80-3l-19 5z','#5b9ca1')+
  `<g class="mi-span" opacity="${n>=Math.min(2,last)?1:.15}">${path('M70 28q82 43 172-7M70 21q83 42 172-7','none','stroke="#b0874c" stroke-width="3"')}${[0,1,2,3,4,5,6].map(k=>{const x=80+k*24,y=28+Math.sin(k*Math.PI/6)*17-k;return path('M'+x+' '+(y-5)+'v7','none','stroke="#755a38" stroke-width="2"');}).join('')}</g>`;
}
function archives(n,labels){
 return rect(0,0,320,80,'#7a5e49')+labels.map((l,i)=>{
  const x=13+i*(294/labels.length);
  return `<g transform="translate(${x} 13)">${rect(1,0,84,44,'#51473f',3)}${rect(4,4,78,38,'#b69264',3)}
   ${n>i?path('M10 13l4-18 55 2 5 14z','#ffedc9','stroke="#826d4e"'):''}${rect(30,24,24,6,'#65533e',2)}</g>`;
 }).join('');
}
function voices(n){
 return rect(0,0,320,80,'#9eada1')+
  [0,1].map(j=>{const x=j?193:40;return `<g transform="translate(${x} 8)">${rect(0,0,84,55,'#856340',3)}${rect(4,4,76,47,'#ffefd0',2)}
  <g opacity="${n>j?1:.22}">${j?path('M21 17h42v15H40l-7 7v-7H21z','#547d75'):rect(25,11,33,31,'#ad805b',2)+path('M30 19h22m-22 6h17m-17 6h19','none','stroke="#fff0c7" stroke-width="2"')}
  </g></g>`;}).join('')+path('M16 64h288v7H16z','#71553f');
}
export function installExhibit(board,state,count){
 const cfg=galleries[board];if(!cfg)return '';
 const n=state.pins.length,done=state.delivered,tags=count===2&&board==='Island exhibit'?['Material','Date']:cfg.tags.slice(0,count);
 const draw={room:()=>room(n),memorial:()=>bench(n,count),bridge:()=>bridge(n,count),maker:()=>maker(n,count===3),voices:()=>voices(n),archive:()=>archives(n,tags)};
 const legend=cfg.kind==='memorial'?(done?'Consultation notes set out':'Private reading table'):cfg.kind==='archive'?(done?'Source drawers filed':'File the source drawers'):(done?'Exhibit installed':'Exhibit in progress');
 const labels=tags.map((title,i)=>plaque((i+.5)*320/tags.length,86,title,i<n)).join('');
 return `<figure class="mi-install mi-${cfg.kind}" data-mounted="${done}" aria-label="${esc(cfg.label)}"><svg viewBox="0 0 320 98" role="img" aria-label="${esc(legend)}. ${n} of ${count} parts placed."><rect width="320" height="98" fill="#d2bc91"/>${draw[cfg.kind]()}${labels}</svg><figcaption>${esc(legend)} · ${n}/${count}</figcaption></figure>`;
}
export function marketCrossing(state,fares) {
 const route=state.route, x=route==null?28:route===0?19:38;
 const upper=route===0;
 return `<figure class="mi-market" data-arrived="${Boolean(state.arrived)}" data-route="${route==null?'pending':upper?'north':'south'}" aria-label="Market crossing"><svg viewBox="0 0 320 87" role="img" aria-label="${esc(route==null?'Two ferry routes to market':(upper?'North':'South')+' route. Fare '+fares[route]+' tokens.')}">
 ${rect(0,0,320,87,'#9dc7b5')}${path('M77 0h152l-16 18 11 24-12 45H75l10-26-14-19 15-20z','#6aa9ae')}${path('M5 74Q130 34 311 13M4 82Q164 61 315 74','none','stroke="#d7bc80" stroke-width="5"')}
 ${path('M48 44Q120 -5 248 25M48 45Q125 91 249 54','none','stroke="#e7e0aa" stroke-width="2" stroke-dasharray="5 4"')}
 ${text(151,18,'North · '+fares[0])}${text(151,78,'South · '+fares[1])}
 <g transform="translate(259 10)">${rect(0,13,43,43,'#dbc391')}${path('M-3 15 3 3H40l6 12z','#9e664a')}${rect(9,25,12,31,'#7a6048')}${text(23,68,'Market')}</g>
 <g transform="translate(${x} 34)"><g class="mi-cart">${path('M1 1h36l-6 11H7z','#845a3b')}${rect(7,-7,23,9,'#c09055',2)}${[11,18,25].map(cx=>'<circle cx="'+cx+'" cy="-8" r="4" fill="#ac4e3e"/>').join('')}<circle cx="9" cy="13" r="3" fill="#423d34"/><circle cx="29" cy="13" r="3" fill="#423d34"/></g></g></svg>
 <figcaption>${state.arrived?'Apple cart at the market':route==null?'Apple cart at the loading dock':(upper?'North':'South')+' ferry selected'}</figcaption></figure>`;
}
