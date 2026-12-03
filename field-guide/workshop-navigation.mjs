export const workshopIds = ["fraction", "shares", "volume", "decimal", "measure", "rules", "chart", "orders"];
export function isWorkshopRoute(params) {
  return params.get("subject") === "math" || params.get("guardian") === "math" || workshopIds.includes(params.get("play"));
}
