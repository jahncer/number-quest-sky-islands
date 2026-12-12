import {bug,plant,defs,icon,labels} from './garden-art.mjs';
const tools=['Watering can','Air fan','Sun lamp'];
const short=['Water','Fan','Lamp'];
const names=['Kiwi’s example','Try together','Twin sprouts','The last leaf','The leaf cycle'];
const sides=['Left','Right'];
const lines=[
 ['Nib needs a leaf!', 'Help Viky grow lunch for Nib. Tap the blue drop on the pot to follow water up the stem.', 'Follow the water'],
 ['Water climbs up the stem','Roots soak up water. Leaves take in carbon dioxide from the air. Tap the swirl to follow it in.', 'Follow the air'],
 ['Two building materials','Water and air supply most of a plant’s new material. Tap the sun to power the leaf’s sugar factory.', 'Shine sunlight'],
 ['Lunch is growing!', 'The plant uses sugar to build leaves. When Nib eats one, he gets energy that came from sunlight.', '']
];
const states=['Dry soil','Vent shut','In shade'];
const cues=['The roots couldn’t take in water.','The leaf couldn’t get carbon dioxide from the air.','The leaf needed light to make sugar.'];
const proofLabels=['Water','Air','Light','Soil'];

const order=seed=>Array.from({length:4},(_,i)=>(i+seed)%4);
const resources=(s,p)=>labels.map((_,i)=>s.index===0?s.frame>i:s.index===1?i!==2||s.raised:!s.needs[p].includes(i)||s.given[i]===p);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function grow(root){
  root.querySelector('.world').classList.add('sunrise');return sleep(1150)
}
function open(index,seed){
 const side=seed%2, mixed=Math.floor(seed/2)%2;
 // The final day always needs two consecutive tools at one pot.
 // The lamp changes sides, so alternating taps will not solve both gardens.
 const needs=index===2?[[2],[1]]:mixed?[[1,2],[0]]:[[2],[0,1]];
 if(side===(index===2?1:0))needs.reverse();
 return {frame:0,needs,given:[-1,-1,-1],pick:-1,marks:[],miss:'',attempts:0}
}
function act(s,a){
 const [verb,n,t]=a.split(':'),i=+n;
 if(a==='watch'){
   s.frame++;s.done=s.frame===3;return {}
 }
 if(a==='shade'||a==='give:shade:0'){s.raised=true;s.miss='';return {animate:async root=>{
   root.querySelector('.blind').animate([{transform:'translateX(-50%)'},{transform:'translate(-50%,-130%)',opacity:0}],{duration:510,fill:'forwards'});
   await sleep(500)
 },label:'The shade rolls up and light reaches the leaf.'}}
 if(a==='day'){
   s.attempts++;
   const fail=(s.index===1?[0]:[0,1]).map((_,p)=>resources(s,p).indexOf(false));
   s.lastDay=fail;
   const pos=fail.findIndex(m=>m!==-1);
   s.miss=pos===-1?'':sides[pos]+' pot · '+cues[fail[pos]]+' Move a tool and run another day.';
   if(pos===-1){
     if(s.index===3)s.frame=1;
     else s.done=true
   }
   return {checkpoint:true,animate:grow,label:'A growing day passes.'}
 }
 if(verb==='pick'){s.pick=s.pick===i?-1:i;return {}}
 if(verb==='pot'&&s.pick<0){s.miss='Pick a tool below first. Then tap the plant that needs it.';return {}}
 if(verb==='give'||verb==='pot'){
   const key=verb==='pot'?s.pick:i, dest=verb==='pot'?i:+t;
   s.given[key]=s.given[key]===dest?-1:dest;s.pick=-1;s.miss='';
   if(s.lastDay)s.lastDay=s.lastDay.map((v,p)=>v===-1&&resources(s,p).every(Boolean)?-1:null);
   return {}
 }
 if(verb==='mark'){
   s.miss='';
   if(s.marks.includes(i))s.marks=s.marks.filter(k=>k!==i);
   else s.marks=[...s.marks.slice(-1),i];
   return {}
 }
 if(a==='trace'){
   s.attempts++;
   if(s.marks.includes(0)&&s.marks.includes(1)){s.done=true;s.miss=''}
     else s.miss=s.marks.includes(2)?'Light gave energy. Which two paths carried material into the plant?':'Roots take in some minerals from soil. Most new material came along two other paths.'
   return {}
 }
 if(a==='decay'){s.frame=1;return {}}
 if(a==='nextCycle'){s.frame=2;return {checkpoint:true}}
 if(verb==='fungi'){s.fungi=i;s.pick=-1;s.miss='';return {}}
 if(verb==='bet'){s.bet=i;s.miss='';return {}}
 if(a==='weeks'){
   s.attempts++;s.done=s.bet===s.fungi;s.frame=3;
   s.miss=s.done?'':'With fungi, more of the apple broke down. Try swapping the fungi. Which apple will shrink faster now?';
   return {checkpoint:true,animate:grow,label:'Several weeks pass.'}
 }
 if(a==='swap'){s.frame=2;s.fungi=1-s.fungi;s.miss='';s.bet=null;return {checkpoint:true}}
}
function view(s,b){
 const lesson=s.index===0, guided=s.index===1, twin=s.index>=2&&s.index<=3, proof=s.index===3&&s.frame, cycle=s.index===4;
 let heading,copy,action='',art=defs+'<div class="motes"></div>';
 const growPot=p=>s.done||proof||s.lastDay?.[p]===-1;
 const pot=(p)=>{
   const ready=growPot(p),tested=s.lastDay?.[p]!=null;
   const has=twin&&!tested?labels.map((_,i)=>!s.needs[p].includes(i)):resources(s,p);
   const shade=guided&&!s.raised||twin&&!has[2];
   const markers=has.map((on,k)=>lesson&&!on?'':'<span class="'+(on?'lit':'lack')+'">'+icon(k)+(on?labels[k]:states[k])+'</span>').join('');
   const badge=ready?'✓ Grew!':tested?'Check me':s.pick>=0?'Use here':sides[p]+' pot';
   const installed=twin&&!proof&&!s.done?s.given.map((dest,k)=>dest===p?'<i>'+icon(k)+short[k]+'</i>':'').join(''):'';
   const inside=plant(has,ready,lesson?s.frame-1:-1,shade)+'<span class="installed">'+installed+'</span><span class="meters">'+markers+'</span>';
   const attrs='data-drop="'+p+'" aria-label="'+(twin?sides[p]+' pot. ':'')+has.map((v,i)=>v?labels[i]:states[i]).join(', ')+'"';
   const cls='pot p'+p+(shade?' shady':'')+(s.pick>=0?' aim':'');
   return '<div class="pot-site p'+p+'">'+(twin&&!s.done&&!proof?b('pot:'+p,inside,cls,attrs):'<div class="'+cls+'" '+attrs+'>'+inside+'</div>')+
     (lesson&&!s.done?b('watch',icon(s.frame),'follow follow'+s.frame,'aria-label="'+lines[s.frame][2]+' on the plant"'):'')+
     (twin?'<span class="pot-tag">'+badge+'</span>':'')+'</div>'
 };
 if(!cycle){
   art+='<div class="plants '+(twin?'twin':'solo')+'">'+pot(0)+(twin?pot(1):'')+'</div>';
   if(lesson||guided){
     let k=lesson?s.frame-1:2;
     if(k>=0)art+='<span class="path-tag tag'+k+'">'+icon(k)+(k===1?'Carbon dioxide':k===0?'Water from roots':guided&&!s.raised?'Light blocked':'Energy from light')+'</span>'
   }
 }
 art+='<div class="nib '+(s.done&&!cycle?'fed':'')+'">'+bug()+'<b>Nib</b></div>';
 if(s.done&&!cycle)art+='<div class="snack"><svg viewBox="-110 -58 120 77"><use href="#leaf" fill="url(#wing)"/></svg></div>';
 if(lesson){
   [heading,copy]=lines[s.frame];action=b('watch',lines[s.frame][2],'gold');
 }else if(guided){
   heading=s.done?'Your first leaf!':s.raised?'The shadow is gone!':'Let the sunshine in';
   copy=s.done?'The leaf used light energy, air and water to make sugar. Now two more plants need you.':s.raised?'Air, water and light can reach the plant. Run a day to see if it grows.':'The shade blocks light. Tap the striped shade above the plant to roll it up.';
   if(!s.raised)art+=b('shade','↑ Lift shade','blind');
   else action=b('day','Run one day ☀','gold')
 }else if(twin&&!proof){
   const used=s.index===2?[1,2]:[0,1,2];
   heading=s.done?'Two blooms for Nib!':s.miss?'One more adjustment':s.pick>=0?'Where will the '+tools[s.pick].toLowerCase()+' go?':s.index===2?'Grow both plants in one day':'Save both plants!';
   const assigned=used.every(i=>s.given[i]>=0);
   copy=s.done?'Both plants made sugar. Ready for a tougher greenhouse?':s.pick>=0?'Tap a pot. You can move the tool again before you run the day.':s.miss||(!assigned?'A fan brings fresh air. A lamp gives light. Drag each tool to a pot, or tap a tool and then a pot.':'Your tools are ready. Run a day to see what reaches each plant.');
   action=used.map(i=>b('pick:'+i,icon(i)+'<span>'+short[i]+'<small>'+(s.given[i]<0?'Place me':sides[s.given[i]]+' pot')+'</small></span>','kit', 'data-grab="'+i+'" aria-pressed="'+(s.pick===i)+'" aria-label="'+tools[i]+(s.given[i]<0?'':', '+sides[s.given[i]]+' pot')+'"')).join('')+
     (assigned&&!s.miss&&s.pick===-1?b('day','Run one day','gold'):'');
 }else if(cycle){
   const hasFungi=s.frame===1;
   if(s.frame<2){
   art+='<div class="soil"><span class="fallen"><svg viewBox="-110 -65 122 95"><use href="#leaf" fill="#d08d29"/></svg></span>'+
     (hasFungi?'<span class="fungi"><i></i><i></i><i></i></span><span class="dust">• · • · •</span>':'')+
     '<b>'+(s.done?'Material returns to soil & air':s.frame===1?'Fungi at work':'A fallen leaf')+'</b></div>';
   heading=s.frame?'The leaf feeds fungi':'Where do old leaves go?';
     copy=s.frame?'Fungi are decomposers. As they break down the leaf, some material returns to the soil and air.':'Nib left a leaf behind. Watch what happens to it on the forest floor over many weeks.';
     action=s.frame?b('nextCycle','Try the apples','gold'):b('decay','Watch the leaf change','gold')
   }
   else{
     const tested=s.frame===3;
     art+='<div class="compost">'+sides.map((side,p)=>{
       const fungus=s.fungi===p;
       const content='<span class="apple '+(tested&&fungus?'eaten':'')+'"></span>'+
        (fungus?'<span class="fungi"><i></i><i></i></span>':'')+'<span class="label">'+
        (tested?(fungus?'More decay':'Less decay'):side+' apple')+'</span>';
       return tested?'<div class="box">'+content+'</div>':b(s.fungi==null?'fungi:'+p:'bet:'+p,content,'box','aria-pressed="'+(s.bet===p)+'" aria-label="'+side+' apple, '+(fungus?'with':'without')+' fungi"')
     }).join('')+'</div>';
     heading=s.done?'You recycled the apple!':tested?'Look at the two apples':s.fungi==null?'Set up your experiment':'Which apple will break down faster?';
     copy=s.done?'Fungi fed on the fallen fruit. Some of its material returned to soil and air. Nib’s garden can use it again.':s.miss||(s.fungi==null?'Two fallen apples. Same warmth and water. Tap one apple to add fungi. Leave the other alone.':s.bet==null?'Tap your prediction. The only difference is the fungi.':'You picked the '+sides[s.bet].toLowerCase()+' apple. Let’s see what happens over several weeks.');
     if(tested)action=b('swap','Swap the fungi','gold');
     else if(s.bet!=null)action=b('weeks','Run six weeks','gold');
   }
 }
 if(proof){
   heading=s.done?'A feast for Nib!':'What built Nib’s lunch?';
   copy=s.done?'Air and water supplied most of the material. Light supplied energy. Nib gets some with each bite!':
     s.miss||'Pick the two main sources of material in the new leaves. Think about the paths into the plant.';
   action=order(s.seed).map(i=>b('mark:'+i,(s.marks.includes(i)?'✓ ':'')+proofLabels[i],'choice','aria-pressed="'+s.marks.includes(i)+'"')).join('')+
     (s.marks.length===2&&!s.miss?b('trace','Feed Nib','gold'):'')
 }
 return {heading,copy,art,action}
}
export const garden={world:'Field Station',title:'The Garden Exchange',names,
  next:['Try the shade','Start my garden','Final greenhouse','Follow a fallen leaf'],replay:2,encore:'New garden',open,act,view,
  focus(s){
    if(s.done)return '.actions button';
    if(s.index===0)return '.follow';
    if(s.index===1&&!s.raised)return '.blind';
    if(s.index===4&&s.frame===2&&s.bet==null)return 'button.box';
    if(s.pick>=0)return '.pot';
    if(s.miss&&s.index>=2&&s.index<=3&&!s.frame)return '.kit';
    if(s.marks.length===2&&!s.miss)return '[data-do=trace]';
    if(!s.miss&&s.index>=2&&s.index<4&&!s.frame){
      const k=s.given.findIndex((v,i)=>v===-1&&(s.index===3||i>0));
      return k===-1?'[data-do=day]':'[data-do="pick:'+k+'"]';
    }
    return '.actions button'
  },
  record:s=>({placements:[...s.given],marks:[...s.marks],fungi:s.fungi,bet:s.bet})};

