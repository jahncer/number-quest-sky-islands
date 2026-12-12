// Every fraction in a prop refers to its labeled, fixed-size whole.
const range = n => Array.from({length:n}, (_, i) => i);
const ok = {won:true};
const note = message => ({message});
const retry = message => ({wrong:true, message});
const button = (move, value, words, attrs='') =>
  '<button type="button" class="wf-key" data-move="'+move+'" data-value="'+value+'" '+attrs+'>'+words+'</button>';
const keys = html => '<div class="wf-keys">'+html+'</div>';
const prompt = words => '<p class="wf-prompt">'+words+'</p>';
const picked = yes => 'aria-pressed="'+yes+'"';
const disabled = yes => yes?'disabled':'';
const ratio = (a,b) => a+'/'+b;
const same = (label,a,b) => {
  if(typeof label!=='string' || !/^\d+\/[1-9]\d*$/.test(label))return false;
  const [n,d]=label.split('/').map(Number);
  return n*b===a*d;
};
const fractionKeys = labels => keys(labels.map(v=>button('label',v,v)).join(''));
function panel(label, html, cls='') {
  return '<section class="wf-prop '+cls+'" aria-label="'+label+'"><strong class="wf-label">'+label+'</strong>'+html+'</section>';
}
const stand = (name,content) => '<div class="iq-tool iq-'+name+'">'+content+'</div>';
const handle = (move, label, attrs='') => button(move,'',label,'data-tool="handle" '+attrs);
function strip({n, fill, old, mark, label='One whole tank', theme='fuel'}) {
  const ticks=range(n).map(i=>'<i aria-hidden="true" class="'+(i<fill?'wf-filled ':'')+
    (old!=null && i<old?'wf-before ':'')+(old!=null&&i>=old&&i<fill?'wf-inflow':old!=null&&i>=fill&&i<old?'wf-outflow':'')+'"></i>').join('');
  const line=(v,cls)=>'<span aria-hidden="true" class="'+cls+'" style="--at:'+v/n*100+'%"></span>';
  return '<div class="wf-strip-box wf-'+theme+'"><div class="wf-strip" style="--cells:'+n+'" role="img" aria-label="'+label+
    ', '+fill+' of '+n+' equal spaces filled'+(old!=null?', starting mark '+old+' of '+n:'')+(mark!=null?', your mark '+mark+' of '+n:'')+'">'+ticks+
    (old!=null?line(old,'wf-start'):'')+(mark!=null?line(mark,'wf-pin'):'')+'</div><div class="wf-ends"><span>0</span><span>'+label+'</span></div></div>';
}
function makePump({kind,title,instruction,start,change,sign,choices,initialScale,reward}) {
  const target=d=>d*start[0]/start[1]+sign*d*change[0]/change[1];
  const verb=sign===1?'Pour':'Drain';
  return {kind,title,instruction,reward,
    work:['test'],
    initial:()=>({scale:0,mark:null,tested:false,delivered:false}),
    view(s){
      const d=s.scale||initialScale,old=d*start[0]/start[1];
      const fill=s.tested?target(d):old;
      const marked=range(d+1).map(i=>button('mark',i,i,'aria-label="Mark '+i+' of '+d+'" '+picked(s.mark===i))).join('');
      const gauge=s.scale?'<label class="iq-gauge-dial">Move the prediction marker <input type="range" min="0" max="'+d+'" value="'+(s.mark??0)+'" data-dial-move="mark" aria-valuetext="'+(s.mark==null?'No prediction yet':s.mark+' of '+d+' equal parts')+'"></label>'+
        '<div class="wf-ruler" style="--marks:'+(d+1)+'">'+marked+'</div>':'';
      const moved=s.tested?d*change[0]/change[1]:0;
      const partner=sign===1?d*change[0]/change[1]-moved:moved;
      const pair=s.scale?'<div class="fuel-pair"><span>'+(sign===1?'Supply jug':'Ship')+' · '+partner+'/'+d+'</span><meter aria-label="Transfer tank" min="0" max="'+d+'" value="'+partner+'"></meter><b>'+(sign===1?'→':'←')+'</b><meter aria-label="Viky’s fuel" max="'+d+'" value="'+fill+'"></meter><span>Viky · '+fill+'/'+d+'</span></div>':'';
      return panel('Fuel dock · Viky’s tank',pair+stand('pump-station',strip({n:d,fill,old,mark:s.mark})+gauge)+
        '<div class="wf-tickets"><span>Starting fuel <b>'+ratio(...start)+'</b> tank</span><span>'+ (sign===1?'Incoming jug':'Fuel for the ship')+' <b>'+ratio(...change)+'</b> tank</span></div>'+
        (s.scale?'<p class="wf-readout">Dashed line = starting fuel · Gold pointer = your mark</p>'+keys(handle('test',verb+' and check my mark',disabled(s.mark==null))):''),'wf-pump');
    },
    controls(s){
      if(!s.scale)return prompt('Choose marks that can measure both amounts in whole steps.')+keys(choices.map(d=>button('gauge',d,d+' equal parts')).join(''));
      return prompt(s.mark==null?'Tap the number of steps where the fuel will finish.':'Your predicted level: '+s.mark+' of '+s.scale+' equal steps.')+
        keys(button('reset-gauge','','Change gauge'));
    },
    act(s,a,v){
      if(a==='gauge' && choices.includes(Number(v))){
        const d=Number(v);
        if(d*start[0]%start[1] || d*change[0]%change[1])return retry('One amount lands between these marks. Try a gauge that measures both amounts in whole steps.');
        Object.assign(s,{scale:d,mark:null,tested:false});return note('The whole tank stayed the same size. Mark your predicted finish.');
      }
      if(a==='reset-gauge'){Object.assign(s,{scale:0,mark:null,tested:false});return {};}
      if(!s.scale)return {};
      if(a==='mark' && Number.isInteger(Number(v)) && +v>=0 && +v<=s.scale){
        s.mark=Number(v);s.tested=false;return {};
      }
      if(a==='test' && s.mark!=null){
        s.tested=true;
        if(s.mark===target(s.scale)){s.delivered=true;return ok;}
        return retry('Compare your gold pointer with the new liquid edge. The dashed line is where the fuel started. Move your mark and try the pump again.');
      }
      return {};
    }};
}
const fuelExample={kind:'model',title:'Watch Viky add fuel',instruction:s=>s.quarters?'The same fuel fills two fourths. Pour one more fourth and watch where the fuel stops.':'Help Viky fuel the ferry. Slide the fourths gauge onto her half-full tank.',
  work:['quarters','confirm'],
  initial:()=>({quarters:false,added:false}),reward:'Half a tank is two fourths. Pour one more fourth and the tank reaches three fourths. The dashed line marks the original half.',
  view:s=>panel('Kiwi’s training tank',stand('pump-station',strip({n:s.quarters?4:2,fill:s.added?3:s.quarters?2:1,old:s.added?2:null}))+
    '<p class="wf-readout">'+(s.added?'2/4 + 1/4 = 3/4 of the tank':s.quarters?'2/4 of the tank = 1/2 of the tank':'1 of 2 equal spaces holds fuel')+'</p>'+
    (!s.added?keys(s.quarters?handle('confirm','Pour one more fourth'):handle('quarters','Slide on the fourths gauge')):'')),
  act(s,a){if(a==='quarters'){s.quarters=true;return note('Two fourths are aboard. The jug holds one more fourth. Watch the liquid move one mark to the right.');}
    if(a==='confirm'&&s.quarters){s.added=true;return ok;}return {};}};
const fuel={title:'Fuel Exchange',stops:[fuelExample,
  makePump({kind:'guided',title:'Top up Viky’s ferry',instruction:'The ferry has 1/2 tank. Add 1/4 tank. Use equal marks to predict where the fuel will stop.',start:[1,2],change:[1,4],sign:1,choices:[2,4],initialScale:2,reward:'Two fourths were aboard. One more fourth brings the tank to three fourths.'}),
  makePump({kind:'mission',title:'Refuel the harbor boat',instruction:'Start with 1/3 tank. A jug brings another 1/2 tank. Mark the new fuel level before you pour.',start:[1,3],change:[1,2],sign:1,choices:[3,6,12],initialScale:3,reward:'The harbor boat leaves with 5/6 tank. One sixth of the tank is still empty.'}),
  makePump({kind:'transfer',title:'Fuel the rescue launch',instruction:'This tank starts 3/4 full. Send the launch 1/3 of a whole tank. Predict how much will stay behind.',start:[3,4],change:[1,3],sign:-1,choices:[4,6,12],initialScale:4,reward:'Nine twelfths were aboard. Four twelfths went to the launch. Five twelfths stayed in the tank.'})]};
function loaf(n,amount,caption){
 return stand('bread-board',strip({n,fill:amount,label:caption||'One whole loaf',theme:'bread'}));
}
const fold={kind:'model',title:'Fold a loaf for two',instruction:s=>s.folded?'The fold marks two equal pieces. Slice there to give each crew its share.':'Viky has one loaf for two crews. Fold the ends together to find the middle.',
  work:['fold','slice'],
  initial:()=>({folded:false,cut:false}),reward:'Two equal pieces make one loaf. Each crew gets 1/2 of the original loaf.',
  view:s=>panel('Baker’s board',loaf(s.folded?2:1, s.cut?0:(s.folded?2:1))+
    (s.cut?mats(1,1):'<p class="wf-readout">'+(s.folded?'The fold marks two equal pieces.':'One loaf on the board')+'</p>'+
       keys(s.folded?handle('slice','Slice and serve both halves'):handle('fold','Fold ends together')))),
  act(s,a){if(a==='fold'){s.folded=true;return note('Both ends meet. Cut at the middle.');}if(a==='slice'&&s.folded){s.cut=true;return ok;}return {};}};
function mats(a,b,serving=false){
 const rest=2-a-b;
 return '<div class="wf-mats">'+[['Dock crew',a],['Sail crew',b]].map(([who,n],i)=>{
   const pieces='<b>'+who+'</b><span class="wf-pieces">'+range(n).map(()=>'<i aria-hidden="true"></i>').join('')+
     '</span><small>'+n+(n===1?' piece':' pieces')+'</small>';
   if(!serving)return '<div class="wf-mat">'+pieces+'</div>';
   const takeBack=rest===0,verb=takeBack?'Take one back':'Give one piece';
   return '<button class="wf-mat" type="button" data-move="'+(takeBack?'back':'serve')+'" data-value="'+i+'" '+
     'aria-label="'+verb+(takeBack?' from ':' to ')+who.toLowerCase()+'" '+disabled(takeBack&&!n)+'>'+pieces+
     '<small class="wf-mat-action">'+verb+'</small></button>';
 }).join('')+'</div>';
}
function share({kind,title,instruction,base,labels,reward}){
 return {kind,title,instruction,reward,initial:()=>({cut:false,mats:[0,0],plated:false,labeled:false}),
  work:['cut','serve','back'],
  view(s){const d=s.cut?base*2:base,remaining=(s.cut?2:1)-s.mats[0]-s.mats[1];
    return panel('Supply loaf',loaf(d,remaining)+
      '<p class="wf-readout">'+(s.cut?remaining+' of the two cut pieces still on the board':'Only the golden 1/'+base+' loaf is available to share.')+'</p>'+
      (!s.cut?keys(handle('cut','Cut the golden piece in half')):'')+mats(...s.mats,s.cut&&!s.plated)+
      (s.mats.some(n=>n>0)?'<p class="wf-balance">'+(s.mats[0]===s.mats[1]?'⚖ Both crews have the same amount.':s.mats[0]>s.mats[1]?'The dock crew has more.':'The sail crew has more.')+'</p>':''),'wf-bakery');
  },
  controls(s){
    if(!s.cut)return "";
    if(s.plated)return prompt('What fraction of the original whole loaf is on each mat?')+fractionKeys(labels);
    const rest=2-s.mats[0]-s.mats[1];
    const give=button('serve','0','Give one to dock crew',disabled(!rest))+button('serve','1','Give one to sail crew',disabled(!rest));
    const back=button('back','0','Take back from dock',disabled(!s.mats[0]))+button('back','1','Take back from sail',disabled(!s.mats[1]));
    const balanced=!rest&&s.mats[0]===s.mats[1];
    return prompt(balanced?'Both mats have a piece. Check the mats to label the share.':rest?'Tap a crew mat to give them one piece. Use all the bread.':'Tap the fuller mat to take a piece back. Then give it to the other crew.')+
      keys(button('weigh','','Check the mats'))+
      '<details class="iq-extra-serving"><summary>More ways to move a piece</summary>'+
        (balanced?keys(back):keys(rest?give:back)+keys(rest?back:give))+'</details>';
  },
  act(s,a,v){
    if(a==='cut'&&!s.cut){s.cut=true;return note('The golden portion is now two equal pieces.');}
    if(!s.cut)return {};
    const i=Number(v),validCrew=v==='0'||v==='1',remaining=2-s.mats[0]-s.mats[1];
    if(a==='serve'&&validCrew&&!s.plated&&remaining>0){s.mats[i]++;return {};}
    if(a==='back'&&validCrew&&!s.plated&&s.mats[i]>0){s.mats[i]--;return {};}
    if(a==='weigh'&&!s.plated){
      if(remaining)return retry('There is still bread on the board. Give every piece to a crew.');
      if(s.mats[0]!==s.mats[1])return retry('One mat has more. Take a piece back from that mat, then give it to the other crew.');
      s.plated=true;return note('The mats balance and the board is clear. Label each crew’s share.');
    }
    if(a==='label'&&s.plated&&labels.includes(v)){
      if(!same(v,1,2*base))return retry('Compare one mat’s piece with the whole loaf outline. How many pieces that size would fill it?');
      s.labeled=true;return ok;
    }
    return {};
  }};
}
const baskets={kind:'mission',title:'Pack the ferry baskets',instruction:'Two whole loaves go on board. Each basket takes one third of a loaf. How many baskets should Viky bring?',
 work:['pack','check'],
 initial:()=>({order:0,firstOrder:null,loaded:0}),reward:'Three thirds from each loaf filled six baskets. Two whole loaves contain six thirds.',
 view:s=>panel('Two loaves · each cut in thirds',loaf(3,Math.max(0,3-s.loaded),'First whole loaf')+loaf(3,Math.min(3,6-s.loaded),'Second whole loaf')+
   (s.order?'<p class="wf-readout">'+s.loaded+' baskets filled · '+(s.order-s.loaded)+' empty baskets</p><div class="wf-basket-row">'+range(s.order).map(i=>
     i===s.loaded&&i<6?button('pack','','Pack ⅓','data-tool="basket" aria-label="Pack one third in basket '+(i+1)+'"'):
       '<span class="'+(i<s.loaded?'has-piece':'')+'" aria-label="Basket '+(i+1)+(i<s.loaded?' filled':' empty')+'">'+(i<s.loaded?'⅓':'·')+'</span>').join('')+'</div>':'')),
 controls:s=>!s.order?keys([2,3,6,9].map(q=>button('order',q,q+' baskets')).join('')):
  keys(button('check','','Send baskets')+button('resize','','Change basket order')),
 act(s,a,v){if(a==='order'&&[2,3,6,9].includes(+v)&&+v>=s.loaded){s.firstOrder??=+v;s.order=+v;return {};}
  if(a==='resize'){s.order=0;return note('Your filled baskets stay packed. Choose the new total.');}
  if(a==='order'&&s.loaded>+v)return note('That would leave out a basket you already filled. Choose a larger order.');
  if(!s.order)return {};
  if(a==='pack'&&s.loaded<s.order&&s.loaded<6){s.loaded++;return {};}
  if(a==='check'){if(s.loaded===6&&s.order===6)return {won:true,wrong:s.firstOrder!==6};
    if(s.loaded===s.order)return retry('All your baskets are full and there is bread left on the board. Change the basket order.');
    if(s.loaded===6)return retry('Both loaves are packed but a basket is empty. Change the basket order.');
    return retry('There is bread on the board and room in a basket. Pack the next third.');}
  return {};}};
const recipe={kind:'transfer',title:'Mix a half batch',instruction:'The full recipe uses 3/4 cup of oats. Put half of those oats into the mixing bowl. Each scoop is 1/8 of a cup.',
 work:['scoop','return'],
 initial:()=>({scoops:0,balanced:false,measured:false}),reward:'Viky stirs 3/8 cup into the half batch. Three eighths is half of the six eighths in the recipe.',
 view:s=>panel('Baker’s measuring cups',strip({n:8,fill:6-s.scoops,label:'One whole cup',theme:'bread'})+
  '<p class="wf-readout">Recipe cup · oats remaining</p>'+strip({n:8,fill:s.scoops,label:'One whole cup',theme:'bread'})+'<p class="wf-readout">Mixing bowl · oats transferred</p>'+
  (s.balanced?'':keys(handle('scoop','Scoop 1/8 cup',disabled(s.scoops===6))+handle('return','Return a scoop',disabled(!s.scoops))))),
 controls:s=>s.balanced?prompt('Label the quantity in the mixing bowl.')+fractionKeys(['3/4','3/8','1/2']):
  keys(button('compare','','Compare both amounts')),
 act(s,a,v){if(a==='scoop'&&!s.balanced&&s.scoops<6){s.scoops++;return {};}
  if(a==='return'&&!s.balanced&&s.scoops>0){s.scoops--;return {};}
  if(a==='compare'&&!s.balanced){if(s.scoops!==3)return retry(s.scoops<3?'The bowl holds less than the oats still in the cup. Move another scoop.':'The bowl holds more than the oats still in the cup. Return a scoop.');s.balanced=true;return note('The oats are shared equally. Read the bowl against one whole cup.');}
  if(a==='label'&&s.balanced&&['3/4','3/8','1/2'].includes(v)){if(v!=='3/8')return retry('The bowl is half of the recipe oats. Use the whole cup as your measuring unit.');s.measured=true;return ok;}
  return {};}};
const groupingExample={kind:'model',title:'Watch one loaf fill baskets',instruction:'Each basket holds a quarter loaf. Viky cuts a sample loaf into fourths. Watch how one piece fills one basket.',
  work:['slice','first','rest'],
  initial:()=>({cut:false,loaded:0}),reward:'One whole loaf made four quarter-loaf baskets. To count portions, count how many pieces of that size fit in all your loaves.',
  view:s=>panel('Baker’s quarter-loaf baskets',loaf(s.cut?4:1,s.cut?4-s.loaded:1)+
    '<div class="wf-basket-row">'+range(4).map(i=>'<span class="'+(i<s.loaded?'has-piece':'')+'" aria-label="Basket '+(i+1)+(i<s.loaded?' filled':' empty')+'">'+(i<s.loaded?'¼':'·')+'</span>').join('')+'</div>'),
  controls:s=>keys(!s.cut?button('slice','','Slice the loaf into fourths'):!s.loaded?button('first','','Pack one quarter'):button('rest','','Pack the three remaining quarters')),
  act(s,a){if(a==='slice'){s.cut=true;return note('Four equal pieces are on the board. Place one in the first basket.');}
    if(a==='first'&&s.cut&&!s.loaded){s.loaded=1;return note('One basket is full. Three quarters still need baskets.');}
    if(a==='rest'&&s.loaded===1){s.loaded=4;return ok;}return {};}};
const scalingExample={kind:'model',title:'Halve Kiwi’s sample recipe',instruction:'A small recipe uses 1/2 cup of oats. To make half of it, Viky shares the oats equally between the bowl and the measuring cup.',
  work:['divide','share'],
  initial:()=>({fourths:false,shared:false}),reward:'Each container has one quarter-cup. Half of 1/2 cup is 1/4 cup. Keep comparing with the same whole cup.',
  view:s=>panel('Kiwi’s sample oats',strip({n:s.fourths?4:2,fill:s.fourths?(s.shared?1:2):1,label:'One whole cup',theme:'bread'})+'<p class="wf-readout">Measuring cup</p>'+
    strip({n:s.fourths?4:2,fill:s.shared?1:0,label:'One whole cup',theme:'bread'})+'<p class="wf-readout">Mixing bowl</p>'),
  controls:s=>keys(s.fourths?button('share','','Scoop one quarter into the bowl'):button('divide','','Mark the cups in fourths')),
  act(s,a){if(a==='divide'){s.fourths=true;return note('The recipe has two quarter-cup scoops. Put one in the bowl and leave one in the cup.');}
    if(a==='share'&&s.fourths){s.shared=true;return ok;}return {};}};
const bread={title:'Bread Ferry',stops:[fold,
 share({kind:'guided',title:'Share the half loaf',instruction:'One half of a loaf is left. Cut that half into two equal pieces for the dock and sail crews.',base:2,labels:['1/2','1/4','2/3'],reward:'Each mat holds 1/4 of a whole loaf. Both quarters together are the half loaf you started with.'}),
 share({kind:'mission',title:'Serve the two crews',instruction:'Only 1/3 of a loaf is left. Give each crew an equal share and label what they get.',base:3,labels:['1/3','2/3','1/6'],reward:'Both crews get 1/6 of the whole loaf. Together, the two sixths use all the bread that was left.'}),groupingExample,baskets,scalingExample,recipe]};
function tankJob({kind,title,instruction,spaces,available,take,shareName,labels,reward}){
 const seed=()=>({cargo:[],sealed:false,stamped:false});
 return {kind,title,instruction,reward,initial:seed,
  work:['cell','seal','label'],
  view(s){
    const count=s.cargo.length;
    const toggles=range(spaces).map(i=>{
      const packed=s.cargo.includes(i),hasFuel=i<available;
      const name=hasFuel?(packed?'Return cell ':'Pack cell ')+(i+1):'Empty cell '+(i+1);
      return button('cell',i,hasFuel?(packed?'↩':'<i aria-hidden="true"></i>'):'·','data-tool="fuel-cell" aria-label="'+name+'" '+picked(packed)+' '+disabled(!hasFuel||s.sealed));
    }).join('');
    return panel('Copperwing’s rescue tank','<div class="iq-copperwing"><img src="./sky-art/copperwing.webp" alt="" width="56" height="56"><p class="wf-readout" id="fuel-source">Original fuel · '+available+' filled cells out of '+spaces+' tank spaces</p></div>'+
      stand('fuel-bank','<div class="wf-tankcells" style="--cells:'+spaces+'" aria-labelledby="fuel-source">'+toggles+'</div>')+
      '<div class="wf-tickets"><span>Order <b>'+shareName+'</b> of the original fuel</span><span>Loaded <b>'+count+' of '+available+'</b> original fuel cells</span></div>'+
      '<div class="iq-ship-tank" data-sailing="'+s.stamped+'"><div class="iq-ship-gauge">'+strip({n:spaces,fill:count,label:'One whole tank'})+
      '<p class="wf-readout">On Copperwing’s ship · '+count+' of '+spaces+' whole-tank spaces</p></div>'+
      '<img class="iq-rescue-ship" src="./field-guide/ferry.webp" alt="'+(s.stamped?'Copperwing’s fueled rescue ferry cleared to sail':'Copperwing’s ferry at the fuel dock')+'"></div>'+
      (!s.sealed?keys(handle('seal','Check the fuel order')):''),'wf-guardian');
  },
  controls(s){
    if(s.sealed)return prompt('Stamp the ship’s load as a fraction of one whole tank.')+fractionKeys(labels);
    return prompt('Tap filled cells to load them onto the ship. Tap a loaded cell to send it back.');
  },
  act(s,a,v){
    if(a==='cell'&&!s.sealed && Number.isInteger(+v)&&+v>=0&&+v<available){
      const i=+v;s.cargo=s.cargo.includes(i)?s.cargo.filter(k=>k!==i):[...s.cargo,i];return {};
    }
    if(a==='seal'&&!s.sealed){
      if(s.cargo.length!==take)return retry('Copperwing needs '+shareName+' of the '+available+' cells that had fuel. You packed '+s.cargo.length+'. Adjust the load.');
      s.sealed=true;return note('The fuel order matches. Use the full-size tank to label what you sent.');
    }
    if(a==='label'&&s.sealed&&labels.includes(v)){
      if(!same(v,take,spaces))return retry('That stamp uses a different whole. Compare the ship’s loaded cells with all '+spaces+' spaces in the tank outline.');
      s.stamped=true;return ok;
    }
    return {};
  }};
}
const owlModel={kind:'model',title:'Meet Copperwing at the fuel dock',instruction:s=>s.moved?'Compare the dock and ship tanks. One of the two filled spaces moved. Compare how much that cell fills in each whole.':'Copperwing needs half of the available fuel. Send one of the two filled spaces to the ship.',
  work:['flow'],
  initial:()=>({moved:false}),reward:'One of two filled cells is half the available fuel. That same cell takes up one fourth of the whole tank.',
  view:s=>panel('One tank · four equal spaces',strip({n:4,fill:s.moved?1:2,old:2})+
    '<p class="wf-readout">Dock tank · '+(s.moved?'1 cell remains':'2 cells hold fuel')+'</p>'+
    strip({n:4,fill:s.moved?1:0})+'<p class="wf-readout">Ship tank · '+(s.moved?'1 of 4 spaces holds fuel':'empty')+'</p>'),
  controls:s=>keys(s.moved?button('done','','Compare the two wholes'):button('flow','','Send one filled cell')),
  act(s,a){if(a==='flow'){s.moved=true;return note('One of the two fuel cells is aboard. Look at how much space that cell fills in the ship tank.');}
    if(a==='done'&&s.moved)return ok;return {};}};
const copperwing={title:'Copperwing’s Fuel Run',stops:[owlModel,
 tankJob({kind:'guided',title:'Test the fuel hose',instruction:'Two of four cells hold fuel. Send all that fuel to the ship, then stamp its share of the whole tank.',spaces:4,available:2,take:2,shareName:'all',labels:['2/4','1/2','2/2'],reward:'All the available fuel fills half the ship’s tank. Both 2/4 and 1/2 describe its load.'}),
 tankJob({kind:'mission',title:'Fuel Copperwing’s flight',instruction:'Three of four tank cells hold fuel. Copperwing needs two thirds of that fuel. Load the ship, then label its share of the whole tank.',spaces:4,available:3,take:2,shareName:'2/3',labels:['2/3','1/2','2/4'],reward:'Two of three fuel cells are aboard. Those two cells fill 2/4, or 1/2, of a whole tank.'}),
 tankJob({kind:'transfer',title:'Supply the six-cell rescue ship',instruction:'Five of six tank cells hold fuel. Send four fifths of that fuel to the rescue ship. Use the new whole tank to label the shipment.',spaces:6,available:5,take:4,shareName:'4/5',labels:['4/6','4/5','2/3'],reward:'Four of the five fuel cells went to the ship. Its load fills 4/6 of the whole tank, the same as 2/3.'})]};
export const fractions={fraction:fuel, shares:bread, copperwing};
