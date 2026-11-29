import { restoreProgress } from "./campaign.mjs?v=sky-courier-1";

export const storageKey = "number-quest-sky-islands-v2";

export function readProgress() {
  for (const key of [storageKey, "number-quest-sky-islands-v1"]) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && typeof saved === "object") return restoreProgress(saved, key !== storageKey);
    } catch {}
  }
  return restoreProgress();
}
