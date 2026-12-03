import { mailIds, islandMissions } from "./island-missions.mjs";
import { readProgress } from "./campaign-store.mjs?v=first-island-2";
import { campaignLevels, isComplete } from "./campaign.mjs?v=first-island-2";
import { load } from "./field-guide/state.mjs?v=panel-1";

const memory=new Map(), unsaved=new Set(), prefix="atlas-island-mail-v1:";
function read(key){
  if(unsaved.has(key))return memory.get(key);
  try{return JSON.parse(localStorage.getItem(key));}catch{return memory.get(key) || null;}
}
export function oldMailCheckpoint(){return read("number-quest-sky-tools-v1:story:clues");}
export function oldMailDestination(){
  const checkpoint=oldMailCheckpoint(), progress=readProgress().clues;
  const pending=mailIds.filter((id,index)=>index>=progress && !readMailJob(id)?.completed);
  const resume=mailIds[checkpoint?.index];
  const destination=pending.includes(resume)?resume:pending[0];
  return destination?islandMissions[destination].href:"./math.html?world=sunrise";
}
export function readMailJob(id){return read(prefix+id);}
export function saveMailJob(id,state){
  const key=prefix+id,done=state.phase==="done" || read(key)?.completed===true;
  const record={completed:done,state};
  memory.set(key,record);
  try{localStorage.setItem(key,JSON.stringify(record));unsaved.delete(key);}catch{unsaved.add(key);}
}
export function missionStatus(m, progress=readProgress(), journal=load()){
  if(m.core){
    const level=campaignLevels.find(l=>l.id===m.id);
    if(isComplete(level,progress))return "done";
    const flight=m.id==="cloudwing" && read("atlas-cloudwing-v2-game");
    return progress[m.id]>0 || (flight && (flight.chapter!=="dawn" || flight.phase==="rescued")) ?"active":"new";
  }
  if(m.mail>=0){
    const save=readMailJob(m.id);
    if(save?.completed || m.mail<progress.clues)return "done";
    return save?.state || oldMailCheckpoint()?.index===m.mail?"active":"new";
  }
  const row=journal.missions[m.id==="fuel-run"?"guardian-math":m.id];
  return row?.finished?"done":row?.crane||row?.workshop?"active":"new";
}
