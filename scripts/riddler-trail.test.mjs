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

  assert.equal(RIDDLER_TRAIL.length, 18);
  assert.equal(new Set(RIDDLER_TRAIL.map((step) => step.id)).size, 18, "step ids are unique");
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
      assert.ok(step.caseId || step.evidenceIds?.length, `${step.id}: a scene with no building on the map opens a case file or an exhibit`);
    }
    if (step.caseId) assert.ok(caseIds.has(step.caseId), `${step.id}: case ${step.caseId} exists`);
    for (const id of step.evidenceIds ?? []) assert.ok(evidenceIds.has(id), `${step.id}: evidence ${id} exists`);
    for (const id of step.reveals ?? []) assert.ok(caseIds.has(id), `${step.id}: reveals case ${id}, which exists`);
  }
  // No clue is flagged as unchecked: the whole order was checked against the film's dialogue (10-20).
  assert.deepEqual(RIDDLER_TRAIL.filter((step) => step.unverified), []);
  // Film order, as checked against the dialogue: the Riddler is caught at the diner before Arkham, and his flat is
  // searched twice, once after Falcone is shot and again (the carpet tucker) after Arkham; the trail ends in the flood.
  const order = RIDDLER_TRAIL.map((step) => step.id);
  const before = (a, b) => assert.ok(order.indexOf(a) < order.indexOf(b), `${a} comes before ${b}`);
  ["mayor-home", "mayor-car", "iceberg", "savage", "44-below", "memorial", "gcpd", "penguin", "orphanage", "annika",
    "signal", "falcone", "riddler-room", "diner", "arkham", "carpet", "seawall", "arena"].reduce((a, b) => (before(a, b), b));
  assert.deepEqual(RIDDLER_TRAIL.slice(-2).map((step) => step.placeId), ["seawall", "gsg"]);
});

test("the case folder opens exhibit by exhibit as the trail goes on", async () => {
  const cases = await text("src/lib/cases.ts");
  const evidence = [...cases.matchAll(/id: "(ev-[^"]+)"/g)].map((m) => m[1]);
  const caseIds = [...cases.matchAll(/id: "(case-[^"]+)"/g)].map((m) => m[1]);
  const caseOf = (id) => caseIds.find((c) => c.startsWith(`case-0${id.slice(4, 5)}`));

  // Every exhibit is unlocked by exactly one step, and every case's revelations open exactly once.
  const listed = RIDDLER_TRAIL.flatMap((step) => step.evidenceIds ?? []);
  assert.equal(evidence.length, 22);
  assert.deepEqual([...listed].sort(), [...evidence].sort());
  const reveals = RIDDLER_TRAIL.flatMap((step) => step.reveals ?? []);
  assert.deepEqual([...reveals].sort(), [...caseIds].sort());
  // Every case is named by some step, so every case sheet opens before the end.
  assert.deepEqual([...new Set(RIDDLER_TRAIL.map((step) => step.caseId).filter(Boolean))].sort(), [...caseIds].sort());

  const at = (reached) => caseFolderAccess(reached, caseOf);
  // Clue 01: case one and the first riddle card; the thumb drive, its revelations and later cases stay sealed.
  assert.equal(at(0).evidenceLockedUntil("ev-01-card"), null);
  // The carpet tucker is known for the murder weapon only when the flat is searched again, clue 16.
  assert.equal(at(14).evidenceLockedUntil("ev-01-knife"), 15);
  assert.equal(at(15).evidenceLockedUntil("ev-01-knife"), null);
  assert.equal(at(0).evidenceLockedUntil("ev-01-thumb"), 1);
  assert.equal(at(0).revelationLockedUntil("case-01-mitchell"), 1);
  assert.equal(at(0).caseLockedUntil("case-01-mitchell"), null);
  assert.equal(at(0).caseLockedUntil("case-02-savage"), 3);
  assert.equal(at(0).arkhamLockedUntil, 14);
  // Case four's tab opens with the mayor's safe at the Iceberg Lounge (clue 03), but its sheet, which names
  // Annika and how she died, waits for clue 10, and the truth about Falcone for clue 12.
  assert.equal(at(2).caseLockedUntil("case-04-annika"), null);
  assert.equal(at(2).sheetLockedUntil("case-04-annika"), 9);
  assert.equal(at(9).sheetLockedUntil("case-04-annika"), null);
  assert.equal(at(10).revelationLockedUntil("case-04-annika"), 11);
  // Alfred decodes the rat-maze cipher before the memorial, clue 06.
  assert.equal(at(4).evidenceLockedUntil("ev-02-rataalada"), 5);
  assert.equal(at(5).evidenceLockedUntil("ev-02-rataalada"), null);
  // Case five: the journals open with the flat (clue 13), the confession with the diner (clue 14), the case sheet
  // (which tells of the flood) with the seawall (clue 17).
  assert.equal(at(11).evidenceLockedUntil("ev-05-journal"), 12);
  assert.equal(at(12).caseLockedUntil("case-05-flood"), null);
  assert.equal(at(12).evidenceLockedUntil("ev-05-confession"), 13);
  assert.equal(at(15).sheetLockedUntil("case-05-flood"), 16);
  // The mail bomb's card (clue 10) opens case five's tab early; its sheet still waits for the seawall.
  assert.equal(at(8).evidenceLockedUntil("ev-05-hellcard"), 9);
  assert.equal(at(9).evidenceLockedUntil("ev-05-hellcard"), null);
  assert.equal(at(9).caseLockedUntil("case-05-flood"), null);
  assert.equal(at(9).sheetLockedUntil("case-05-flood"), 16);
  // At the end of the trail nothing is sealed.
  const end = at(RIDDLER_TRAIL.length - 1);
  assert.ok(evidence.every((id) => end.evidenceLockedUntil(id) === null));
  assert.ok(caseIds.every((id) => end.caseLockedUntil(id) === null && end.sheetLockedUntil(id) === null && end.revelationLockedUntil(id) === null));
  assert.equal(end.arkhamLockedUntil, null);
});
