import { GCT_LANDMARKS } from "@/lib/gct-building-plan";
import type { TrailStep } from "@/lib/riddler-trail";

/** Where a trail step sits on its region's flat map, in percent of the map frame; null off the map. */
export function trailPoint(step: TrailStep) {
  if (!step.placeId || !step.region) return null;
  const plan = GCT_LANDMARKS[step.region]?.[step.placeId];
  return plan && plan.x != null && plan.y != null ? { x: plan.x, y: plan.y } : null;
}
