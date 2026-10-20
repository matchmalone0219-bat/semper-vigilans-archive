import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { RIDDLER_TRAIL } from "../src/lib/riddler-trail.ts";

const root = new URL("../", import.meta.url);
const text = (path) => readFile(new URL(path, root), "utf8");

test("the Riddler trail only points at archives that exist", async () => {
  const [cases, places, plan, map] = await Promise.all([
    text("src/lib/cases.ts"), text("src/lib/places.ts"), text("src/lib/gct-building-plan.ts"), text("src/components/gotham-places-map.tsx"),
  ]);
  const caseIds = new Set([...cases.matchAll(/id: "(case-[^"]+)"/g)].map((m) => m[1]));
  const evidenceIds = new Set([...cases.matchAll(/id: "(ev-[^"]+)"/g)].map((m) => m[1]));
  const placeIds = new Set([...places.matchAll(/\n {4}id: "([^"]+)"/g)].map((m) => m[1]));

  assert.equal(RIDDLER_TRAIL.length, 13);
  assert.equal(new Set(RIDDLER_TRAIL.map((step) => step.id)).size, 13, "step ids are unique");
  for (const step of RIDDLER_TRAIL) {
    for (const field of ["when", "title", "line"]) {
      assert.ok(step[field].zh.trim() && step[field].en.trim(), `${step.id} has ${field} in both languages`);
    }
    if (step.placeId) {
      assert.ok(placeIds.has(step.placeId), `${step.id}: place ${step.placeId} has a dossier`);
      assert.ok(step.region, `${step.id}: a map site names its region`);
      // Map sites must be landmarks drawn on that region's map (downtown markers or GCT landmark plans).
      assert.ok(plan.includes(`"${step.placeId}"`) || plan.includes(`${step.placeId}: {`) || map.includes(`placeId: "${step.placeId}"`), `${step.id}: ${step.placeId} is on the map`);
    } else {
      assert.ok(step.caseId, `${step.id}: a scene with no building on the map opens a case file`);
    }
    if (step.caseId) assert.ok(caseIds.has(step.caseId), `${step.id}: case ${step.caseId} exists`);
    for (const id of step.evidenceIds ?? []) {
      assert.ok(step.caseId && evidenceIds.has(id) && id.startsWith(`ev-0${step.caseId.slice(6, 7)}`), `${step.id}: evidence ${id} belongs to ${step.caseId}`);
    }
  }
  // No clue is flagged as unchecked: the orphanage's place in the order was checked against the film (10-19);
  // the other steps follow the case files and the film beats in recap.ts.
  assert.deepEqual(RIDDLER_TRAIL.filter((step) => step.unverified), []);
  // The film's last beats close the trail: the seawall, the arena, then the signal on the GCPD roof.
  assert.deepEqual(RIDDLER_TRAIL.slice(-3).map((step) => step.placeId), ["seawall", "gsg", "gcpd"]);
});
