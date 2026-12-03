// The island's original adventure earns its guardian star. Each local job keeps
// its own completion and can be revisited without disturbing that star.
export const shores = {
  cloudwing: { name:"Cloudwing Rescue", goal:"Fly the rescue route, then guide the island’s mail through the same winds.", scene:"./flight-world.webp", cover:"./viky-and-kiwi-dock.jpg", missions:["cloudwing","chart","mail-landing","mail-winds"] },
  trail: { name:"Switchback Trail", goal:"Open the mountain crossing. Rebuild the bridges and light a path for the next pilot.", missions:["trail","mail-bridge","measure","rules","mail-beacon"] },
  fractions: { name:"Fraction Reef", goal:"Keep the reef ferries moving. Measure fuel and share supplies between their crews.", missions:["fractions","mail-gauge","fraction","shares"] },
  sums: { name:"Sum Grove", goal:"Send the harvest skyward. Pack the pouches, load the apples, and fuel the return boat.", missions:["sums","mail-stamps","orders","mail-pumps"] },
  equations: { name:"Equation Keep", goal:"Open the castle’s freight gate. Fit, weigh, and divide its cargo before Copperwing takes flight.", missions:["equations","volume","decimal","mail-depots","fuel-run"] }
};
export const mailIds = ["mail-bridge","mail-gauge","mail-landing","mail-pumps","mail-stamps","mail-depots","mail-beacon","mail-winds"];
const descriptions = {
  cloudwing:["Rescue the cloudwings","Add two gusts to catch the missing birds.","./sky-art/missions/cloudwing-net.webp"],
  trail:["Ride the switchbacks","Use the wind operations to predict where Viky will land.","./sky-art/missions/switchback-glider.webp"],
  fractions:["Match the reef lenses","Line up equal fractions to focus the reef’s lenses."],
  sums:["Balance the stone bridge","Find the stones that balance the bridge."],
  equations:["Open the rune gate","Give each rune a value that opens every lock."],
  chart:["Plot the Sky Route","Fly to the coordinates and light the rescue buoys.","./sky-art/missions/rescue-buoys.webp"],
  "mail-landing":["Catch the mail glider","Place the net where two gusts carry the mail."],
  "mail-winds":["Ride the longer wind","Compare two winds over the same distance."],
  "mail-bridge":["Repair the split docks","Fit fractional planks into two broken bridges."],
  measure:["The Rope Ledger","Measure each length of rigging and hang it on the right peg."],
  rules:["The Two Signal Towers","Connect the lantern patterns so both towers can signal."],
  "mail-beacon":["Light the nearest tower","Use the halfway mark to send a flare to the closest tower."],
  "mail-gauge":["Calibrate the ferry tank","Change the gauge marks and predict the fuel level."],
  fraction:["Fuel Exchange","Choose equal parts, then pour or drain the ferry’s tank."],
  shares:["Bread Ferry","Split a loaf into equal shares for both crews."],
  "mail-stamps":["Pack the stamp pouches","Pack the strips and share the loose stamps equally."],
  orders:["The Quartermaster’s Order","Load full apple crates and account for the apples left over."],
  "mail-pumps":["Fuel the return boat","Use tenths and hundredths to deliver the exact amount."],
  volume:["Viky’s Cargo Crane","Predict how many cubes fit, then use the crane to load them."],
  decimal:["The Scale Keeper","Read the decimal masses and choose the crate that fits the order."],
  "mail-depots":["Sort the island mail","Divide the letter bundles between depots and crates."],
  "fuel-run":["Copperwing’s Fuel Run","Divide the rescue fuel so Copperwing’s ship can fly.","./sky-art/missions/reserve-tanks.webp"]
};
export const islandMissions = Object.fromEntries(Object.entries(shores).flatMap(([shore,s])=>s.missions.map(id=>{
  const [title,goal,image]=descriptions[id];
  const mail=mailIds.indexOf(id), core=id===shore;
  const art=image || (core?'./sky-art/sunrise-'+shore+'.webp':'./sky-art/missions/'+id+'.webp');
  const href=core ? id==="cloudwing"?"./cloudwing-rescue/?from=cloudwing":"./math.html?island="+id+"&from="+shore : "./math.html?mission="+id;
  return [id,{id,shore,title,goal,art,href,mail,core}];
})));
export const shoreUrl = id => "./math.html?shore="+id;
export const shoreScene = id => shores[id].scene || "./sky-art/missions/"+id+"-shore.webp";
