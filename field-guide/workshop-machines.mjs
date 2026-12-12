// The buttons also work with touch, a keyboard, or a single switch.
function button(action, value, label, selected = false, extra = '') {
  return `<button type="button" data-move="${action}" data-value="${value}"${selected ? ' aria-pressed="true"' : ''} ${extra}>${label}</button>`;
}
const miss = message => ({ wrong: true, message });
const done = () => ({ won: true });
const note = message => ({ message });
const noop = () => ({});
const kg = grams => (grams / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '') || '0';
const choice = (options, action, selected, suffix = '') => options.map(value => button(action, value, value + suffix, value === selected)).join('');
const heading = (name, prop) => `<section class="wm-prop" aria-label="${name}">${prop}</section>`;
const handle = (action, value, label) => button(action,value,label,false,'data-tool="handle"');
const toolRack = content => '<div class="iq-tool-rack">'+content+'</div>';

function placeLabels(label) {
  const [whole, decimal = ''] = label.split('.');
  return `<span class="wm-digits" aria-label="${label} kilograms, written to thousandths"><b>${whole}</b><span>.</span>${decimal.padEnd(3,'0').split('').map((n,i) => `<b class="${i >= decimal.length ? 'wm-zero' : ''}">${n}</b>`).join('')}</span>`;
}
function balance(pans, difference, aligned, reserved = null, controls = '') {
  const angle = Math.sign(difference) * 6;
  return heading('Dock balance', `<div class="wm-scale" data-tilt="${Math.sign(difference)}" style="--tip:${angle}deg">
    <div class="wm-pans">${pans.map((weight,i) => {
      const name=i===0?'Left':'Right', key=i*2;
      const crate=`<img src="./field-guide/parcel.webp" alt=""><strong>${weight} kg</strong>`;
      return `<div class="wm-pan wm-pan-${i} ${reserved===key?'wm-reserved':''}" style="--swing:${Math.sign(difference)*(i===0?-1:1)*9}px">${reserved!=null?
        button('reserve',key,crate,reserved===key,`data-tool="crate" aria-label="${name} crate, ${weight} kilograms"`):`<div class="iq-weighed-crate">${crate}</div>`}<i aria-hidden="true"></i></div>`;
    }).join('')}</div>
    <div class="wm-beam"></div><div class="wm-pivot"></div></div>
    ${aligned ? `<div class="wm-align"><span>kg · tenths · hundredths · thousandths</span>${pans.map((weight,i)=>`<div><small>${i?'Right':'Left'}</small>${placeLabels(weight)}</div>`).join('')}</div>` : ''}
    ${controls}`);
}
function compareStop(kind, weights) {
  const model = kind === 'model', gram = weights.map(x=>Math.round(Number(x)*1000));
  const places=['tenths','hundredths','thousandths'];
  const digits=weights.map(x=>x.split('.')[1].padEnd(3,'0'));
  const decidingPlace=places.find((_,i)=>digits[0][i]!==digits[1][i]);
  const winner = Math.sign(gram[1]-gram[0]) + 1; // left, tie, right
  return {
    kind, title:model?'Watch the dock scale':kind==='guided'?'Reserve a berth for the heavier crate':'Which crate gets the heavy berth?',
    work:['weigh'],
    instruction:model?s=>s.aligned?'The labels now line up. Release the scale to see whether the extra zero makes a heavier load.':'Do these crates weigh the same? Open the shutters to line up their decimal places.': 'Choose the heavier crate, or Balance if they match. Then release the scale to test your prediction.',
    initial:()=>({aligned:false, prediction:null, tested:false, marked:false}),
    view:s=>balance(weights,s.tested?gram[1]-gram[0]:0,s.aligned,
      model||(kind==='mission'&&s.tested&&s.prediction===winner)?null:(s.prediction??-1),
      toolRack(model?(s.aligned?handle('weigh','','Release the scale'):handle('align','','Open place-value shutters')):
        kind==='mission'&&s.tested&&s.prediction===winner?'':
        button('reserve',1,'Balance',s.prediction===1)+button('align','',s.aligned?'Close shutters':'Compare place values')+
          (s.prediction!==null?handle('weigh','','Release the scale'):'')))
      .replace('class="wm-align"',`class="wm-align" data-mark="${s.marked ? decidingPlace : ''}"`),
    controls(s) {
      if(kind==='mission' && s.tested && s.prediction===winner) return '<span class="wm-why">Which place first breaks the tie?</span>'+places.map(k=>button('place',k,k[0].toUpperCase()+k.slice(1))).join('');
      return '';
    },
    act(s,a,v) {
      if(a==='align'){s.aligned=!s.aligned;return note(s.aligned?'Line up the tenths, then compare hundredths and thousandths from left to right.':'Shutters closed.');}
      if(!model && a==='reserve' && ['0','1','2'].includes(String(v))){s.prediction=Number(v);s.tested=false;return note('Prediction marked. Release the scale.');}
      if(a==='weigh' && (model?s.aligned:s.prediction!==null)){
        s.tested=true;
        if(kind==='mission' && s.prediction===winner){s.aligned=true;return note('The heavier crate is on the lower pan. Read the aligned digits from left to right to stamp its shipping tag.');}
        if(model||s.prediction===winner)return done();
        s.aligned=true;return miss('See which pan dropped. Compare the first place where the aligned digits differ, then move your berth marker.');
      }
      if(a==='place' && kind==='mission' && s.tested && s.prediction===winner && places.includes(v)){
        if(v!==decidingPlace)return miss('Start with tenths. Stop at the first place where the two crates have different digits.');
        s.marked=true;return done();
      }
      return noop();
    },
    reward:model?'0.40 kg and 0.400 kg balance. Adding zeros to the right keeps the weight the same.':kind==='mission'?'Both crates have 5 tenths. At the hundredths place, 2 beats 0. The 0.52 kg crate takes the heavy berth.':`${weights[winner===0?0:1]} kg takes the heavy berth. The lower pan carries the heavier crate.`
  };
}
function weighSum(kind, cargo, estimateOptions, weights) {
  const model=kind==='model', total=cargo[0]+cargo[1], nearest=Math.round(total/1000);
  return {
    kind,title:model?'Balance a parcel load':'Weigh two parcels for the island',
    work:['bundle','add','undo','check'],
    instruction:s=>s.estimate===nearest?(model?'Lower the bundles and watch the two pans.':'Add weights until both pans are level. Check your load to send the parcels.') :model?'Viky has two parcels. Try a whole-kilogram estimate, then lower her bundles to see their exact weight.':'Estimate the combined weight to the nearest kilogram. Then build an exact counterweight until the scale balances.',
    initial:()=>({estimate:null, weights:[], checked:false}),
    view(s){
      const sum=s.weights.reduce((a,x)=>a+x,0);
      const weightsOnBoard=s.weights.length?'<div class="iq-weight-pile" aria-label="Counterweights aboard">'+s.weights.map(g=>'<b>'+kg(g)+'</b>').join('')+'</div>':'';
      const handles=s.estimate!==nearest?'':toolRack(model?
        handle('bundle','',s.weights.length?'Lower the last bundle':'Lower the whole kilograms'):
        weights.map(g=>button('add',g,'<i aria-hidden="true"></i>'+kg(g)+' kg',false,'data-tool="weight" aria-label="Add '+kg(g)+' kilograms"')).join('')+
        (s.weights.length?button('undo','','Lift last weight')+handle('check','','Check my load'):''));
      return balance([kg(total),kg(sum)],s.estimate===nearest?sum-total:0,false,null,weightsOnBoard+handles)
        .replace('<strong>'+kg(total)+' kg</strong>',`<strong>${kg(cargo[0])} + ${kg(cargo[1])} kg</strong>`);
    },
    controls(s){
      if(s.estimate!==nearest)return choice(estimateOptions,'estimate',s.estimate,' kg');
      return '';
    },
    act(s,a,v){
      if(a==='estimate' && estimateOptions.includes(Number(v))){s.estimate=Number(v);return s.estimate===nearest?note('Estimate marked. Load the other pan.'):miss(`Picture ${kg(cargo[0])} and ${kg(cargo[1])} on the same pan. Which whole kilogram is nearest their total?`);}
      if(s.estimate!==nearest)return noop();
      if(model && a==='bundle'){
        if(!s.weights.length){s.weights.push(nearest*1000);s.checked=true;return note(`The first bundle weighs ${nearest} kg. The parcel pan is still lower.`);}
        s.weights.push(total-nearest*1000);s.checked=true;return done();
      }
      if(model)return noop();
      if(a==='add' && weights.includes(Number(v)) && s.weights.reduce((a,x)=>a+x,0)<total+1000){s.weights.push(Number(v));s.checked=false;const n=s.weights.reduce((a,x)=>a+x,0);return note('Weights now · '+kg(n)+' kg. '+(n===total?'Level! Check your load.':n<total?'The parcels are heavier. Add another weight.':'The weights are heavier. Lift the last one.'));}
      if(a==='undo'){s.weights.pop();s.checked=false;return note('Last weight lifted.');}
      if(a==='check'){
        s.checked=true;const sum=s.weights.reduce((a,x)=>a+x,0);return sum===total?done():miss(sum<total?'The parcel pan drops. Add weight to the other pan.':'The counterweights pull their pan down. Lift the last weight and try a smaller one.');
      }return noop();
    },
    reward:`${kg(cargo[0])} + ${kg(cargo[1])} = ${kg(total)} kg. Both pans balance. The cargo label is ready.`
  };
}

function lamps(name,n,goal,feedback,control='') {
  const count=Math.max(n,goal);
  return `<div class="wm-tower"><b>${name} <strong>${n}</strong></b><div class="wm-windows" aria-hidden="true">${Array.from({length:count},(_,i)=>`<i class="${i<n?'wm-lit ':''}${feedback && i>=goal && i<n?'wm-extra':''}"></i>`).join('')}</div>${control}</div>`;
}
function towerStop(kind, east, west, bell) {
  const model=kind==='model', guided=kind==='guided';
  const start=model?0:guided?bell-1:0;
  return {
    kind,title:model?'Ring the two lighthouses':guided?'Light the next crossing':kind==='mission'?'Bring the night ferry home':'Open the new sea lane',
    work:['bell','east','west','un-east','un-west','send'],
    instruction:model?s=>s.bell?`Ring again. Watch both towers add the same-sized bundles again, ${east} east and ${west} west.`:`Guide the night ferry with two lights. Ring once to add ${east} East lamps and ${west} West lamps.`:
      guided?`The ferry heard bell ${bell-1}. Tap each tower once to add its bundle, then send bell ${bell}.`:
      `Light ${east*bell} East lamps. Give West the same number of turns as East, then send the signal.`,
    initial:()=>({east:start*east,west:start*west,bell:start,checked:false}),
    view(s){
      return heading('Harbor signal towers', `<div class="wm-sky">${lamps('East',s.east,s.checked?east*bell:s.east,s.checked,model?'':button('east','',`Light +${east}`,false,'data-tool="lantern" aria-label="Light '+east+' East lamps"'))}<span class="wm-beacon" aria-hidden="true">✦</span>${lamps('West',s.west,s.checked?west*bell:s.west,s.checked,model?'':button('west','',`Light +${west}`,false,'data-tool="lantern" aria-label="Light '+west+' West lamps"'))}</div>
        <div class="wm-plate">Each bell · East +${east} · West +${west}</div>${model?`<div class="wm-pairs">Bell 0 · (0, 0)${s.bell>=1?`　1 · (${east}, ${west})`:''}${s.bell>=2?`　2 · (${east*2}, ${west*2})`:''}</div>`:''}`+
        toolRack(model?s.bell===2?'':handle('bell','','Ring bell '+(s.bell+1)):handle('send','','Send the signal')));
    },
    controls:()=>model?'':button('un-east','','Undo East')+button('un-west','','Undo West'),
    act(s,a){
      if(model){if(a!=='bell')return noop();s.bell++;s.east+=east;s.west+=west;return s.bell===2?done():note(`One bell makes the pair (${east}, ${west}). Ring again.`);}
      if(a==='send'){
        s.checked=true;
        if(s.east===east*bell && s.west===west*bell)return done();
        const side=s.east!==east*bell?'East':'West',delta=side==='East'?s.east-east*bell:s.west-west*bell;
        return miss(`${side} has ${Math.abs(delta)} ${delta>0?'extra':'unlit'} lamps for this crossing. Adjust that tower and send again.`);
      }
      const steps={east:['east',east],west:['west',west],'un-east':['east',-east],'un-west':['west',-west]};
      if(!Object.hasOwn(steps,a))return noop();
      const [side,step]=steps[a];s[side]=Math.max(0,Math.min((bell+2)*Math.abs(step),s[side]+step));s.checked=false;return note(`East ${s.east}, West ${s.west}.`);
    },reward:model?`The second bell shows the pair (${2*east}, ${2*west}). Each pair comes from the same bell.`:`Both shores flash together! Bell ${bell} pairs East ${east*bell} with West ${west*bell}.`
  };
}

function dockArray(rows, across, batches, belts) {
  const loaded=batches.reduce((sum,n)=>sum+n,0);
  const bands=batches.map((n,i)=>`<span class="wm-band-${i%2}" style="width:${n/across*100}%"></span>`).join('');
  const apples=Array.from({length:across},(_,i)=>`<i class="${i<loaded?'wm-apple':''}"></i>`).join('');
  return heading('Orchard loading conveyor',`<div class="wm-manifest"><b>${rows} crates</b><span>${across} apples per crate</span></div>
    <div class="wm-crate-close"><b>One crate</b><div>${apples}</div></div>
    <div class="wm-array" style="--rows:${rows};--across:${across}" role="img" aria-label="${rows} crates each hold ${loaded} of ${across} apples">${Array.from({length:rows},()=>`<i>${bands}</i>`).join('')}</div>
    <div class="wm-plate">${rows} × ${loaded} = ${rows*loaded} apples aboard</div>
    ${toolRack(belts)}`);
}
function splitStack(kind,rows,across,a,b) {
  const model=kind==='model';
  return {
    kind,title:model?'Watch the orchard belts':'Fill the apple crates',
    work:['belt','undo','seal'],
    instruction:model?s=>s.batches.length?`Each crate holds ${a} apples so far. Use the second belt to fill the remaining ${b} spaces in each row.`:`Load the orchard ferry. Each row is a crate with room for ${across} apples. Roll ${a} apples into each one.`:
      `Each of the ${rows} crates needs ${across} apples. Connect belts to add apples to every crate. Seal the crates when each row is full.`,
    initial:()=>({batches:[]}),
    view:s=>dockArray(rows,across,s.batches,model?
      handle('belt',s.batches.length?b:a,`Roll in ${s.batches.length?b:a} per crate`):
      [a,b,4].map(v=>handle('belt',v,`+${v} per crate`)).join('')),
    controls(s){
      return model?'':button('undo','','Reverse last belt')+button('seal','','Seal the crates');
    },
    act(s,action,v) {
      const loaded=s.batches.reduce((n,x)=>n+x,0);
      if(!model && action==='undo'){s.batches.pop();return note('Last belt reversed.');}
      if(!model && action==='seal')return loaded===across?done():miss(`Each crate still has ${across-loaded} empty spaces. Fill them before sealing.`);
      if(action!=='belt')return noop();
      const amt=Number(v);if(model?amt!==(s.batches.length?b:a):![a,b,4].includes(amt))return noop();
      if(loaded+amt>across)return miss(`Only ${across-loaded} spaces are open in each crate. Try a smaller belt or reverse one.`);
      s.batches.push(amt);return model && loaded+amt===across?done():note(`${rows} crates each gained ${amt} apples. This belt added ${rows*amt}.`);
    },reward:s=>`${s.batches.map(n=>rows*n).join(' + ')} = ${rows*across}. All ${rows} crates carry ${across} apples each.`
  };
}
function looseBin(apples, allowed) {
  const pieces=Array.from({length:apples},()=>'<i class="wm-apple"></i>').join('');
  return `<div class="wm-crate-close wm-loose-bin"><b>Loose-apple bin</b><div aria-hidden="true">${pieces}</div><strong>${apples} loose</strong>
    ${allowed?toolRack(button('loose',1,'Move 1 apple to bin')+(apples?button('unbin',1,'Take 1 out of bin'):'')):''}</div>`;
}

function remainderExample() {
  const crate='<div aria-hidden="true">'+Array.from({length:5},()=>'<i class="wm-apple"></i>').join('')+'</div>';
  return `<div class="wm-bin-example"><b>Kiwi’s small example</b><div class="wm-crate-close">${crate}${crate}<div aria-hidden="true"><i class="wm-apple"></i><i class="wm-apple"></i></div></div><small>12 apples · 5 per crate → 2 full crates and 2 loose. Two apples cannot fill another crate.</small></div>`;
}

function shipCrates(kind, total, size) {
  const model=kind==='model';
  const full=Math.floor(total/size), remainder=total%size;
  const tools=model?[10,2]:[20,10,5,2,1];
  const plans=kind==='mission'?[20,24,42]:remainder?[25,26,27]:[24,26,36];
  const stamps=[0,remainder,size-remainder,size];
  const count=s=>s.stacks.reduce((sum,n)=>sum+n,0);
  const unassigned=s=>total-count(s)*size-(s.loose||0);
  const stampControls=()=>choice(stamps,'stamp',null,' loose');
  return {
    kind,title:model?'Watch the crate lift':kind==='mission'?'Load the orchard ferry':remainder?'Ship full crates and save the loose apples':'Pack the market return',
    work:['load','undo','loose','unbin','send'],
    instruction:model?s=>s.stacks.length?`${unassigned(s)} apples are left. Lift the last crates in groups of ${size}.`:`Each crate holds ${size} apples. Lift 10 full crates and look at the apples left for the last lift.`:
      remainder?`Viky has ${total} apples. Predict how many full crates of ${size} she can ship and how many apples will stay loose. Then test your shipping label.`:
      `There are ${total} apples. Each crate holds ${size}. Predict the crate count, then use the lift to pack every apple. Send the ferry with a matching shipping label.`,
    initial:()=>({stacks:[],plan:null,...(remainder?{loose:0,stamp:null,firstStamp:null}:{})}),
    view(s){
      const n=count(s);
      const stacks=s.stacks.map(k=>`<span class="wm-stack" title="${k} ${k===1?'crate carries':'crates carry'} ${k*size} apples">${Array.from({length:k},()=>'<i></i>').join('')}<b>${k} ${k===1?'crate':'crates'}</b></span>`).join('');
      const operate=model||(s.plan!==null&&(!remainder||s.stamp!==null));
      const toolsOpen=operate&&(model||n!==full||s.plan===full);
      const lift=model?handle('load',s.stacks.length?2:10,`Lift ${s.stacks.length?2:10} full crates`):
        tools.map(x=>handle('load',x,`Lift ${x}`)).join('')+button('undo','','Unload last lift');
      return heading('Orchard freight lift',`<div class="wm-manifest"><b>${unassigned(s)} ${remainder?'unpacked apples':'apples on dock'}</b><span>${size} apples per crate</span></div>
        ${remainder && s.firstStamp===null?remainderExample():''}<div class="wm-conveyor" data-shipped="${!!s.shipped}"><div class="wm-pallets" aria-label="${n} full crates">${stacks||'<small>Empty deck</small>'}</div><img class="iq-freight-hull" src="./field-guide/ferry.webp" alt=""></div>
        ${toolsOpen?toolRack(lift):''}
        ${remainder?looseBin(s.loose,toolsOpen):''}<div class="wm-plate">${n} full crates · ${n*size} apples aboard${s.plan===null?'':' · Label: '+s.plan+' crates'}${remainder&&s.stamp!==null?', '+s.stamp+' loose':''}</div>`);
    },
    controls(s){
      if(!model && s.plan===null)return choice(plans,'plan',null,' crates');
      if(remainder && s.stamp===null)return stampControls();
      if(!model && count(s)===full && s.plan!==full)return button('revise','','Fix the crate label');
      if(model)return '';
      const relabel=remainder && count(s)===full && s.loose===remainder && s.stamp!==remainder?button('retag','','Fix the loose-apple label'):'';
      return relabel+button('send','','Send the ferry');
    },
    act(s,action,value){
      const n=Number(value);
      if(!model && action==='plan' && s.plan===null && plans.includes(n)){
        s.plan=n;return note(remainder && s.stamp===null?'Now predict how many apples will be left after filling all possible crates.':'Shipping label attached. Use the lift to test your plan.');
      }
      if(!model && action==='revise' && count(s)===full){
        s.plan=null;return miss('Compare the full crates aboard with your crate label. Your cargo stays packed.');
      }
      if(!model && s.plan===null)return noop();
      if(remainder && action==='stamp' && s.stamp===null && stamps.includes(n)){
        s.stamp=n;s.firstStamp??=n;return note('Label attached. Pack full crates and move extra apples into the loose-apple bin.');
      }
      if(remainder && s.stamp===null)return noop();
      if(remainder && action==='retag' && count(s)===full && s.loose===remainder){
        s.stamp=null;return miss('The bin stays packed. Count its apples and correct the loose-apple label.');
      }
      if(remainder && action==='loose' && n===1){
        if(!unassigned(s))return miss('Every apple is already in a crate or the bin.');
        if(s.loose===size)return miss('There are enough apples in this bin to fill a crate. Move some back to the dock.');
        s.loose++;return note('One apple rolled into the loose-apple bin.');
      }
      if(remainder && action==='unbin' && n===1){
        if(!s.loose)return noop();
        s.loose--;return note('One apple is back on the dock.');
      }
      if(!model && action==='undo'){s.stacks.pop();return note('The last lift is back on the dock.');}
      if(!model && action==='send'){
        if(remainder && s.loose>=size)return miss('The bin has enough apples for another full crate. Take those apples out and load a crate.');
        if(remainder && count(s)<full && unassigned(s)<size && s.loose>0)
          return miss(`There are ${unassigned(s)} unpacked apples and ${s.loose} in the bin. Together they can fill another crate. Take apples out of the bin and load a full crate.`);
        if(count(s)!==full)return miss(`Pack every full crate you can. ${unassigned(s)} apples are still unpacked.`);
        if(s.plan!==full)return miss('The shipping label must match the crates aboard.');
        if(remainder && unassigned(s)>0)return miss(`The full crates fit. Move the ${unassigned(s)} unpacked apples to the loose-apple bin.`);
        if(remainder && (s.stamp!==remainder || s.loose!==remainder))return miss('Count the loose apples. The loose-apple label needs to match the bin.');
        s.shipped=true;return done();
      }
      if(action!=='load'||!tools.includes(n)||(model&&n!==(s.stacks.length?2:10)))return noop();
      const left=unassigned(s);
      if(n*size>left)return miss(`This lift needs ${n*size} apples. The dock has ${left}. ${remainder&&left<size?(count(s)<full?'Take apples back out of the bin to fill another crate.':'Fewer than a full crate? Use the loose-apple bin.'):'Choose fewer crates.'}`);
      s.stacks.push(n);
      return model&&count(s)===full?done():note(`${n} ${n===1?'crate':'crates'} took ${n*size} apples. ${left-n*size} apples remain.`);
    },
    reward:s=>remainder?`${count(s)} full crates carry ${count(s)*size} apples. The crew keeps ${s.loose} loose. ${count(s)} × ${size} + ${s.loose} = ${total}.`:
      `${total} ÷ ${size} = ${count(s)} full crates. All ${total} apples are on the ferry!`
  };
}

export const machines = {
  decimal:{title:'The Scale Keeper',stops:[
    compareStop('model',['0.40','0.400']),compareStop('guided',['0.405','0.40']),
    compareStop('mission',['0.507','0.52']),weighSum('model',[1200,900],[1,2,3],[]),
    weighSum('transfer',[1250,800],[1,2,3],[1000,100,50,10])
  ]},
  rules:{title:'The Two Signal Towers',stops:[
    towerStop('model',2,4,2),towerStop('guided',2,4,3),towerStop('mission',2,4,4),towerStop('transfer',2,6,3)
  ]},
  orders:{title:'The Quartermaster’s Order',stops:[
    splitStack('model',3,12,10,2),splitStack('guided',24,16,10,6),
    shipCrates('model',144,12),shipCrates('mission',432,18),shipCrates('transfer',364,14),shipCrates('transfer',367,14)
  ]}
};
