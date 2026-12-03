import { islandMissions, shores } from "./island-missions.mjs?v=atlas-firstplay-2";
const query=new URLSearchParams(location.search);
const mission=islandMissions[query.get("mission")];
if(query.get("island")==="clues"){
  const { oldMailDestination }=await import("./island-progress.mjs");
  location.replace(oldMailDestination());
}else if(mission && Object.hasOwn(islandMissions,query.get("mission"))){
  if(mission.core)location.replace(mission.href);
  else {
    const { openMission }=await import("./island-journey.mjs?v=atlas-firstplay-2");
    await openMission(mission,query.get("practice")==="1" && mission.id==="fuel-run");
  }
}else if(Object.hasOwn(shores,query.get("shore"))){
  const { openShore }=await import("./island-journey.mjs?v=atlas-firstplay-2");
  openShore(query.get("shore"));
}else{
  await import("./game.mjs?v=atlas-firstplay-2");
}
