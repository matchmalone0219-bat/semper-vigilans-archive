import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { RIDDLER_TRAIL, caseFolderAccess } from "../src/lib/riddler-trail.ts";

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
    for (const id of step.evidenceIds ?? []) assert.ok(evidenceIds.has(id), `${step.id}: evidence ${id} exists`);
    for (const id of step.reveals ?? []) assert.ok(caseIds.has(id), `${step.id}: reveals case ${id}, which exists`);
  }
  // No clue is flagged as unchecked: the orphanage's place in the order was checked against the film (10-19);
  // the other steps follow the case files and the film beats in recap.ts.
  assert.deepEqual(RIDDLER_TRAIL.filter((step) => step.unverified), []);
  // The film's last beats close the trail: the seawall, the arena, then the signal on the GCPD roof.
  assert.deepEqual(RIDDLER_TRAIL.slice(-3).map((step) => step.placeId), ["seawall", "gsg", "gcpd"]);
});

test("the case folder opens exhibit by exhibit as the trail goes on", async () => {
  const cases = await text("src/lib/cases.ts");
  const evidence = [...cases.matchAll(/id: "(ev-[^"]+)"/g)].map((m) => m[1]);
  const caseIds = [...cases.matchAll(/id: "(case-[^"]+)"/g)].map((m) => m[1]);
  const caseOf = (id) => caseIds.find((c) => c.startsWith(`case-0${id.slice(4, 5)}`));

  // Every exhibit is unlocked by exactly one step, and every case's revelations open exactly once.
  const listed = RIDDLER_TRAIL.flatMap((step) => step.evidenceIds ?? []);
  assert.equal(evidence.length, 21);
  assert.deepEqual([...listed].sort(), [...evidence].sort());
  const reveals = RIDDLER_TRAIL.flatMap((step) => step.reveals ?? []);
  assert.deepEqual([...reveals].sort(), [...caseIds].sort());

  const at = (reached) => caseFolderAccess(reached, caseOf);
  // Clue 01: case one and its first three exhibits; the thumb drive, its revelations and later cases stay sealed.
  assert.equal(at(0).evidenceLockedUntil("ev-01-card"), null);
  assert.equal(at(0).evidenceLockedUntil("ev-01-thumb"), 1);
  assert.equal(at(0).revelationLockedUntil("case-01-mitchell"), 1);
  assert.equal(at(0).caseLockedUntil("case-01-mitchell"), null);
  assert.equal(at(0).caseLockedUntil("case-02-savage"), 2);
  assert.equal(at(0).arkhamLockedUntil, 9);
  // The rataalada letter (case two) opens with the Iceberg Lounge, clue 05, as does case two's revelation.
  assert.equal(at(3).evidenceLockedUntil("ev-02-rataalada"), 4);
  assert.equal(at(4).evidenceLockedUntil("ev-02-rataalada"), null);
  // The Riddler's journal opens with his apartment, clue 09.
  assert.equal(at(7).evidenceLockedUntil("ev-05-journal"), 8);
  assert.equal(at(8).evidenceLockedUntil("ev-05-journal"), null);
  assert.equal(at(4).revelationLockedUntil("case-02-savage"), null);
  // Case four opens at the Iceberg Lounge (its recording), but the truth about Falcone waits for clue 08.
  assert.equal(at(4).caseLockedUntil("case-04-annika"), null);
  assert.equal(at(6).revelationLockedUntil("case-04-annika"), 7);
  // At the end of the trail nothing is sealed.
  const end = at(RIDDLER_TRAIL.length - 1);
  assert.ok(evidence.every((id) => end.evidenceLockedUntil(id) === null));
  assert.ok(caseIds.every((id) => end.caseLockedUntil(id) === null && end.revelationLockedUntil(id) === null));
  assert.equal(end.arkhamLockedUntil, null);
});
