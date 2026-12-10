import test from "node:test";
import assert from "node:assert/strict";
import { startGearPreview, renderGearAfter } from "./lib/gear-ui-harness.mjs";

// Observe the actual renderer camera via the same Three module loaded by Vite; save no images.
async function instrumentCamera(page, moduleUrl) {
  assert.ok(moduleUrl, "the cockpit's Three module is loaded");
  await page.evaluate(async url => {
    const { Camera } = await import(url);
    const update = Camera.prototype.updateMatrixWorld;
    window.__cabinMatrices = [];
    Camera.prototype.updateMatrixWorld = function(...args) {
      update.apply(this, args);
      if (this.isPerspectiveCamera && this.near === .01 && this.far === 40) {
        window.__lastCabinMatrix = Array.from(this.matrixWorldInverse.elements);
        window.__cabinMatrices.push({ matrix: window.__lastCabinMatrix, phase: document.querySelector(".gear-batmobile-interior")?.dataset.enginePhase, held: document.querySelector(".gear-batmobile-ignite")?.dataset.held, powered: document.querySelector(".gear-batmobile-tacho")?.dataset.lit });
        if (window.__cabinMatrices.length > 2400) window.__cabinMatrices.shift();
      }
    };
  }, moduleUrl);
  await page.locator(".gear-batmobile-cockpit-controls button").click();
  await page.waitForFunction(() => window.__cabinMatrices.length > 0);
}

async function board(page) {
  await page.locator(".gear-batmobile-part-picker summary").click();
  await page.locator(".gear-batmobile-parts").getByRole("button", { name: "驾驶位", exact: true }).click();
  await page.locator(".gear-batmobile-selection").getByRole("button", { name: "上车", exact: true }).click();
  await page.waitForFunction(() => document.querySelector(".gear-batmobile")?.dataset.mode === "cockpit");
  try {
    await page.waitForFunction(() => document.querySelector("[data-detail]")?.dataset.detail === "ultra", undefined, { timeout: 60000 });
  } catch (error) {
    throw new Error(`High-detail cockpit did not load: ${await page.locator("[data-detail]").getAttribute("data-detail")} / ${await page.locator(".gear-batmobile-cockpit-status").textContent()}`, { cause: error });
  }
}

async function press(page, selector) { await page.locator(selector).focus(); await page.keyboard.down("Space"); }
async function phase(page, name) {
  await page.waitForFunction(value => document.querySelector(".gear-batmobile-interior")?.dataset.enginePhase === value, name);
}
async function cameraSpan(page, phase) {
  return page.evaluate(phase => {
    const matrices = window.__cabinMatrices.filter(frame => !phase || frame.phase === phase).map(frame => frame.matrix);
    const spans = Array.from({ length: 16 }, (_, i) => matrices.length ? Math.max(...matrices.map(m => m[i])) - Math.min(...matrices.map(m => m[i])) : 0);
    return { count: matrices.length, span: Math.max(...spans), roll: Math.max(spans[1], spans[4]) };
  }, phase);
}
async function sampleCamera(page) {
  await page.evaluate(() => { window.__cabinMatrices.length = 0; });
  for (const ms of [37, 61, 43]) await renderGearAfter(page, ms);
  return cameraSpan(page);
}

test("cockpit phases, real camera feedback and cleanup", { timeout: 600000 }, async t => {
  const { base, browser } = await startGearPreview(t, 4211);
  for (const [name, viewport, reducedMotion] of [
    ["desktop motion", { width: 1440, height: 1000 }, "no-preference"],
    ["mobile motion", { width: 390, height: 844 }, "no-preference"],
    ["reduced motion", { width: 1440, height: 1000 }, "reduce"],
  ]) await t.test(name, async () => {
    const page = await browser.newPage({ viewport, reducedMotion });
    page.setDefaultTimeout(20000);
    const errors = [];
    let threeModule;
    page.on("request", request => { if (/\/deps\/three\.js\?/.test(request.url())) threeModule = request.url(); });
    page.on("pageerror", error => errors.push(error.message));
    try {
      await page.clock.install();
      await page.goto(`${base}/gear#batmobile-look`, { waitUntil: "networkidle" });
      await board(page); await phase(page, "off");
      await instrumentCamera(page, threeModule);
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      // A small real pointer flick must not become a large turn after a stalled frame.
      const dragStage = page.locator(".gear-batmobile-cockpit-stage"), bounds = await dragStage.boundingBox();
      const dragStart = await page.evaluate(() => window.__lastCabinMatrix);
      const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2;
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 8, y);
      await page.clock.runFor(32); await page.mouse.up();
      await renderGearAfter(page, 3000);
      const dragTurn = await page.evaluate(before => {
        const after = window.__lastCabinMatrix;
        const angle = Math.atan2(after[8], after[0]) - Math.atan2(before[8], before[0]);
        return Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
      }, dragStart);
      assert.ok(dragTurn > 1e-4 && dragTurn < .5, `an 8px flick remains bounded after a 3s frame gap: ${dragTurn}`);
      await page.locator(".gear-batmobile-cockpit-controls button").click();
      await renderGearAfter(page, 1000);
      await page.evaluate(() => { window.__cabinMatrices.length = 0; });
      await press(page, ".gear-batmobile-ignite");
      await phase(page, "cranking");
      for (const ms of [100, 100, 1200]) await renderGearAfter(page, ms);
      await page.locator(".gear-batmobile-throttle").waitFor(); await page.keyboard.up("Space");
      await phase(page, "catching");
      for (const ms of [50, 100, 1200]) await renderGearAfter(page, ms);
      await phase(page, "idle");
      // Read the short phase from its rendered frames; the live ignition button is removed at the catch.
      assert.ok(await page.evaluate(() => window.__cabinMatrices.some(frame => frame.phase === "cranking" && frame.held === "true" && frame.powered === "true")), "the held ignition powers the gauges before the catch");
      const crank = await cameraSpan(page, "cranking"), caught = await cameraSpan(page, "catching");
      const idle = await sampleCamera(page);
      await page.evaluate(() => {
        window.__cabinMatrices.length = 0;
        const button = document.querySelector(".gear-batmobile-throttle");
        button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      });
      for (const ms of [50, 100, 400]) await renderGearAfter(page, ms);
      const throttle = await cameraSpan(page, "throttle");
      await page.evaluate(() => document.querySelector(".gear-batmobile-throttle").dispatchEvent(new PointerEvent("pointerup", { bubbles: true })));
      assert.equal(await page.locator(".gear-batmobile-throttle").getAttribute("data-held"), "false");
      await renderGearAfter(page, 1200);
      await phase(page, "idle");
      assert.equal(await page.locator(".gear-batmobile-throttle").getAttribute("data-redline"), "false");
      t.diagnostic(JSON.stringify({ name, crank, caught, idle, throttle }));
      if (reducedMotion === "reduce") {
        for (const sample of [crank, caught, idle, throttle]) assert.ok(sample.span < 1e-7, "reduced motion keeps the camera still");
        assert.equal(await page.locator(".gear-batmobile-throttle").evaluate(el => getComputedStyle(el).transitionDuration), "0s");
      } else {
        // Only that the real camera moves in each running phase (reduced motion stays below 1e-7). How strong each
        // phase is against idle depends on which few frames a headless browser happens to draw, so those
        // comparisons live in gear-batmobile-motion.test.mjs, sampled densely from the motion function itself.
        assert.ok(crank.count > 1 && crank.span > 1e-5, "cranking moves the camera");
        assert.ok(caught.count > 0 && caught.span > 1e-5, "the catch moves the camera");
        assert.ok(idle.count > 1 && idle.span > 1e-5, "idle keeps a fine continuous rhythm");
        assert.ok(throttle.count > 0 && throttle.span > 1e-5, "the throttle moves the camera");
      }
      await page.clock.resume();
      // The engine offsets must preserve the driver's own view and its reset control.
      const stage = page.locator(".gear-batmobile-cockpit-stage");
      const beforeLook = await page.evaluate(() => window.__lastCabinMatrix);
      await stage.focus(); await page.keyboard.down("ArrowLeft");
      await page.waitForFunction(before => Math.abs(window.__lastCabinMatrix[2] - before) > .05, beforeLook[2]);
      await page.keyboard.up("ArrowLeft");
      await page.locator(".gear-batmobile-cockpit-controls button").click();
      await page.waitForFunction(before => Math.abs(window.__lastCabinMatrix[2] - before) < .005, beforeLook[2]);
      // A sparse frame after 2.4 seconds must reach the same red line as a smooth display.
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      await press(page, ".gear-batmobile-throttle");
      await renderGearAfter(page, 2400);
      assert.equal(await page.locator(".gear-batmobile-throttle").getAttribute("data-redline"), "true");
      await page.locator(".gear-batmobile-step-out").press("Enter");
      await page.keyboard.up("Space");
      await page.clock.resume();
      await board(page); await phase(page, "idle");
      await page.locator(".gear-batmobile-step-out").press("Enter");
      await page.locator(".gear-batmobile-engine-state button").click();
      await board(page); await phase(page, "off");
      // Leaving during the catch must cancel the lighting timer, not relight a stopped engine later.
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      await press(page, ".gear-batmobile-ignite"); await renderGearAfter(page, 1400);
      await phase(page, "catching"); await page.keyboard.up("Space");
      await page.locator(".gear-batmobile-step-out").press("Enter");
      await page.clock.resume();
      await page.locator(".gear-batmobile-engine-state button").click();
      await page.waitForTimeout(1400);
      await board(page); await phase(page, "off");
      assert.equal(await page.locator(".gear-batmobile-tacho").getAttribute("data-lit"), "false");
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });
});
