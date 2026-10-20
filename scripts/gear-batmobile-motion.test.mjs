import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";

const { sampleCockpitMotion, advanceNeedle } = createJiti(import.meta.url, { fsCache: false })("../src/lib/gear-batmobile-motion.ts");
const phases = ["off", "cranking", "catching", "idle", "throttle", "coasting"];

test("cockpit movement is bounded, repeatable and absent with reduced motion", () => {
  const zero = { x: 0, y: 0, z: 0, pitch: 0, roll: 0 };
  for (const phase of phases) for (const rpm of [0, .12, .5, 1]) for (let time = 0; time < 3000; time += 17) {
    const state = { phase, since: 1000 }, now = 1000 + time;
    const sample = sampleCockpitMotion(state, rpm, now, false);
    assert.deepEqual(sample, sampleCockpitMotion(state, rpm, now, false));
    assert.deepEqual(sampleCockpitMotion(state, rpm, now, true), zero);
    if (phase === "off") assert.deepEqual(sample, zero);
    assert.ok(Object.values(sample).every(value => Number.isFinite(value) && Math.abs(value) < .025));
  }
});

test("the catch has diminishing rebounds and the throttle settles into idle", () => {
  const impulse = (phase, age, rpm = .12) => {
    const moving = sampleCockpitMotion({ phase, since: 0 }, rpm, age, false);
    const steady = sampleCockpitMotion({ phase: "idle", since: 0 }, rpm, age, false);
    return moving.z - steady.z;
  };
  assert.ok(impulse("catching", 50) > 0);
  assert.ok(impulse("catching", 150) < 0);
  assert.ok(impulse("catching", 250) > 0);
  assert.ok(Math.abs(impulse("catching", 250)) < Math.abs(impulse("catching", 50)));
  assert.ok(Math.abs(impulse("catching", 1250)) < .00003);
  assert.ok(impulse("throttle", 60) > .004);
  assert.ok(impulse("coasting", 60) < -.002);
  assert.ok(Math.abs(impulse("coasting", 2000)) < .0001);
});

// Moved from the browser test (10-20), where a headless browser draws too few frames to compare phases reliably:
// sampled every 2 ms over the first 650 ms of each phase, as the cockpit plays them.
test("the catch shakes harder than idle, and the throttle adds a roll idle does not have", () => {
  const span = (phase, rpm, key) => {
    const values = [];
    for (let time = 0; time <= 650; time += 2) values.push(sampleCockpitMotion({ phase, since: 0 }, rpm, time, false)[key]);
    return Math.max(...values) - Math.min(...values);
  };
  assert.ok(span("catching", .12, "z") > span("idle", .12, "z") * 2, "engine catch is stronger than idle");
  assert.ok(span("throttle", .5, "roll") > span("idle", .12, "roll") * 1.4, "throttle adds a brief roll and rebound");
  assert.ok(span("idle", .12, "z") > 0 && span("cranking", .05, "z") > 0, "idle and cranking keep moving");
});

test("needle inertia converges at 30, 60 and 120 fps without accumulating drift", () => {
  for (const falling of [false, true]) {
    const at = fps => {
      let position = falling ? 1 : 0, velocity = 0;
      const goal = falling ? .12 : .8;
      for (let i = 0; i < fps; i++) ({ position, velocity } = advanceNeedle(position, velocity, goal, 1 / fps, falling));
      return { position, velocity, goal };
    };
    const reference = at(120);
    for (const fps of [30, 60]) {
      const result = at(fps);
      assert.ok(Math.abs(result.position - reference.position) < 1e-10);
      assert.ok(Math.abs(result.velocity - reference.velocity) < 1e-10);
      assert.ok(Math.abs(result.position - result.goal) < .001);
    }
    const first = advanceNeedle(falling ? 1 : 0, 0, falling ? .12 : .8, 1 / 60, falling);
    assert.ok(Math.abs(first.position - (falling ? .12 : .8)) > .5, "needle does not snap to its destination");
  }
});
