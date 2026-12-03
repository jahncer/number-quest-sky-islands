// Older school journals, bookmarks and shared links enter the same island missions.
import { islandMissions } from "../island-missions.mjs";
const params=new URLSearchParams(location.search);
const id=params.get("guardian")==="math"?"fuel-run":params.get("play");
const mission=Object.hasOwn(islandMissions,id)?islandMissions[id]:null;
const destination=mission ? mission.href+(id==="fuel-run" && params.get("practice")==="1"?"&practice=1":"") : "./math.html?world=sunrise";
location.replace(destination);
