import { restoreProgress } from "./campaign.mjs?v=first-island-2";

export const storageKey = "number-quest-sky-islands-v2";

export function readProgress() {
  let progress = restoreProgress();
  for (const key of [storageKey, "number-quest-sky-islands-v1"]) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && typeof saved === "object") { progress = restoreProgress(saved, key !== storageKey); break; }
    } catch {}
  }
  try {
    const rescue = JSON.parse(localStorage.getItem("atlas-cloudwing-v2-game"));
    if (rescue?.everHome === true || (rescue?.chapter === "home" && rescue?.phase === "finale")) progress.cloudwing = 1;
  } catch {}
  return progress;
}
