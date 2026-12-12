const gradients={
 pot:['#742c1a','#e47637','#ffc26c','#d6602d','#85391e'],rim:['#99381f','#fb9d57','#ffdc89','#fe9a4f','#9b4024'],
 stem:['#185833','#8dc83b','#487f19'],blade:['#164e36','#279240','#86ce24','#e3f965'],
 wing:['#1a6229','#82bf14','#c8e82b','#f9ff99'],worm:['#7e4b12','#ff9c24','#ffd536','#ffec83'],aqua:['#27507a','#4ac9ea','#efffff'],petal:['#ac234a','#ff5374','#ffc497']
};
export const defs='<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>'+Object.entries(gradients).map(([name,colors])=>'<linearGradient id="'+name+'" x1="0" y1="100%" x2="'+(['pot','rim','stem'].includes(name)?'100%" y2="100%':'35%" y2="0%')+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')+
'<g id="leaf"><path d="M0 0 Q-39 -66 -101 -30 Q-82 18 0 0Z" stroke="#245525" stroke-width="2"/><path fill="#c4ec69" opacity=".28" d="M0 0 Q-44 -23 -101 -30 Q-39 -66 0 0Z"/><path fill="none" d="M1 0 Q-43 -21 -94 -29 M-24 -11L-37 -27 M-43 -18L-56 -33 M-22 -9L-43 -4 M-47 -18L-66 -11" stroke="#f5ffab" stroke-width="2" opacity=".78"/></g></defs></svg>';
export const labels=['Water','Air','Light'];
const icons=[
 '<path d="M24 3C20 13 8 21 8 30a16 16 0 0 0 32 0C40 21 28 13 24 3Z" fill="#43c8ff" stroke="#145e85" stroke-width="2.5"/><path d="M15 29q0 7 6 9" stroke="white" stroke-width="4"/>',
 '<path d="M4 17H23a6 6 0 1 0-6-6 M4 24H36a7 7 0 1 0-7-7 M9 31h16a6 6 0 1 1-6 6" fill="none" stroke="#138585" stroke-width="4.8"/>',
 '<g stroke="#c77112" stroke-width="3"><circle cx="24" cy="24" r="12" fill="#ffd337"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 24 24)" d="M24 2v5"/>').join('')+'</g><path d="M17 22q1-5 6-6" stroke="#fffad6" stroke-width="3"/>'
];
export const icon=i=>'<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linecap="round">'+icons[i]+'</svg>';
export function bug(){
 return '<svg viewBox="0 0 165 97" class="bug" aria-hidden="true">'+
 '<ellipse cx="81" cy="81" rx="69" ry="8" fill="#2c140a55"/>'+
 [0,1,2,3,4].map(i=>'<g style="--i:'+i+'"><ellipse fill="#933725" cx="'+(23+i*19)+'" cy="78" rx="9" ry="6"/><circle cx="'+(23+i*19)+'" cy="'+(66-Math.sin(i*.86)*14)+'" r="'+(15+i*2)+'" stroke="#84411b" stroke-width="2" fill="url(#worm)"/><circle cx="'+(18+i*19)+'" cy="'+(61-Math.sin(i*.86)*14)+'" r="4" fill="#fff1a8"/></g>').join('')+
 '<g class="face"><path d="M106 27Q92 10 92 12M129 25Q131 9 142 9" stroke="#743117" stroke-width="4" fill="none"/><g fill="#ad3527"><circle cx="91" cy="10" r="6"/><circle cx="142" cy="9" r="6"/></g><circle cx="119" cy="49" r="35" fill="url(#worm)" stroke="#903c12" stroke-width="2"/>'+[109,138].map(x=>'<ellipse cx="'+x+'" cy="45" rx="10" ry="14" fill="white"/><ellipse cx="'+(x+2)+'" cy="45" rx="7" ry="11" fill="#331726"/><circle cx="'+(x+3)+'" cy="40" r="3" fill="white"/><ellipse cx="'+(x-3)+'" cy="61" rx="8" ry="4" fill="#f16a3f"/>').join('')+
 '<path d="M117 59q7 4 14-1q-6 18-14 1" fill="#883627" stroke="#71321a" stroke-width="2"/></g></svg>'
}
export function plant(ok,grow,focus,shade){
 const [water,air,sun]=ok;
 const flow=(i,path)=>'<path d="'+path+'" class="supply f'+i+(focus===i?' glow':'')+'" />';
 const flower=Array.from({length:9},(_,i)=>'<ellipse transform="rotate('+40*i+' 128 58)" cx="128" cy="35" rx="11" ry="24" fill="url(#petal)" stroke="#992745" stroke-width="1.3"/>').join('');
 return '<svg viewBox="0 0 250 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true" class="plant">'+
 '<ellipse cx="125" cy="318" rx="95" ry="14" fill="#331b0888"/>'+
 '<path fill="url(#pot)" stroke="#72341c" stroke-width="3" d="M41 222L63 305Q125 332 187 305L209 222Z"/>'+
 '<path d="M41 222L51 260Q125 279 199 260L209 222Z" fill="#70351977"/>'+
 '<path fill="url(#rim)" stroke="#964325" stroke-width="3" d="M32 212V238Q126 266 218 238V212Z"/>'+
 '<ellipse cx="125" cy="213" rx="93" ry="21" fill="#f9a757" stroke="#ffcf85" stroke-width="3"/>'+
 '<ellipse cx="125" cy="214" rx="83" ry="15" fill="'+(water?'#482413':'#af7135')+'"/>'+
 '<path d="M125 215Q105 140 128 95" fill="none" stroke="url(#stem)" stroke-width="13" stroke-linecap="round"/>'+
 '<g class="sprout"><use href="#leaf" fill="url(#blade)" transform="translate(120 178) rotate(5)"/><use href="#leaf" fill="url(#blade)" transform="translate(121 150) scale(-1 1) rotate(10)"/><use href="#leaf" fill="url(#wing)" transform="translate(122 127) scale(.78) rotate(26)"/><use href="#leaf" fill="url(#wing)" transform="translate(125 112) scale(-.73 .73) rotate(29)"/></g>'+
 (grow?'<g class="bloom"><path d="M126 113l2-55" stroke="#658b24" stroke-width="9"/>'+flower+'<circle cx="128" cy="58" r="17" fill="url(#worm)" stroke="#cd6318" stroke-width="3"/><use href="#leaf" fill="url(#wing)" transform="translate(123 203) scale(-.85 .85) rotate(-12)"/></g>':'')+
 (water?flow(0,'M93 224Q130 221 121 187L120 148 65 143'):'')+
 (air?flow(1,'M245 60Q225 133 166 125'):'')+
 (sun?flow(2,'M58 15L79 85'):'')+
 (shade?'<g><path d="M25 21L0 223H250L212 21" fill="#0a1a4866"/><rect x="13" y="11" width="224" height="31" rx="8" fill="#2c4763" stroke="#c49457" stroke-width="4"/><path d="M33 26H211" stroke="#819db9" stroke-width="5" stroke-dasharray="10 6"/></g>':'')+'</svg>'
}

