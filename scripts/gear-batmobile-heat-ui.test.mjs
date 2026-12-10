import test from "node:test";
import assert from "node:assert/strict";
import { startGearPreview, renderGearAfter } from "./lib/gear-ui-harness.mjs";

async function board(page) {
  await page.locator(".gear-batmobile-part-picker summary").click();
  await page.locator(".gear-batmobile-parts").getByRole("button", { name: "驾驶位", exact: true }).click();
  await page.locator(".gear-batmobile-selection").getByRole("button", { name: "上车", exact: true }).click();
  await page.waitForFunction(() => document.querySelector("[data-detail]")?.dataset.detail === "ultra");
}

// Inspect the real Three scene and compare the framebuffer immediately before/after refraction.
// Pixel buffers stay in memory; this test does not save screenshots or alter the model/media.
async function observeHeat(page, url) {
  assert.ok(url);
  await page.evaluate(async url => {
    const THREE = await import(url), original = THREE.Scene.prototype.onAfterRender;
    window.__hood = { main: 0, air: 0, samples: [], probes: [], disposed: 0, hoodPrograms: new Set() };
    THREE.Scene.prototype.onAfterRender = function(renderer, scene, camera) {
      original.apply(this, arguments);
      if (camera.near !== .01 || camera.far !== 40) return;
      const state = window.__hood, gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      if (scene.name === "Hood heat refraction") {
        state.air++;
        const uniforms = scene.children[0].material.uniforms;
        state.texture = { ...uniforms.frame.value.image };
        if (state.watched !== uniforms.frame.value.uuid) {
          state.watched = uniforms.frame.value.uuid;
          uniforms.frame.value.addEventListener("dispose", () => state.disposed++);
        }
        if (state.before) {
          const after = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, after);
          let changed = 0, belowHood = 0;
          const bounds = [w, h, 0, 0];
          for (let i = 0; i < after.length; i += 4) {
            if (Math.max(...[0, 1, 2].map(c => Math.abs(after[i + c] - state.before[i + c]))) <= 1) continue;
            changed++;
            const x = (i / 4) % w, y = Math.floor(i / 4 / w);
            if (y < h * .5) belowHood++;
            bounds[0] = Math.min(bounds[0], x); bounds[1] = Math.min(bounds[1], y);
            bounds[2] = Math.max(bounds[2], x); bounds[3] = Math.max(bounds[3], y);
          }
          state.probes.push({ changed, belowHood, bounds, w, h, heat: uniforms.heat.value, error: gl.getError() });
          state.before = null; state.probe = false;
        }
      } else {
        state.main++; state.scene = scene; state.renderer = renderer; state.camera = camera;
        const group = scene.getObjectByName("Hood pipe heat"), cores = group.children.filter(c => c.isMesh);
        const sample = { visible: cores.some(core => core.visible), red: cores[0].material.color.r, phase: document.querySelector(".gear-batmobile-interior")?.dataset.enginePhase };
        state.last = sample; state.samples.push(sample);
        scene.getObjectByName("Hood_insert")?.traverse(object => {
          for (const material of object.material ? (Array.isArray(object.material) ? object.material : [object.material]) : []) {
            const program = renderer.properties.get(material).currentProgram;
            if (material.name === "Gunmetal hood insert" && program) state.hoodPrograms.add(program.id);
          }
        });
        state.positions = cores.map(c => c.position.toArray());
        state.size = { width: w, height: h };
        if (state.probe) { state.before = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, state.before); }
      }
    };
    window.__hoodOcclude = on => {
      const s = window.__hood;
      if (on) {
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0x23272a }));
        plane.position.copy(s.camera.position).addScaledVector(s.camera.getWorldDirection(new THREE.Vector3()), .2);
        plane.quaternion.copy(s.camera.quaternion); s.scene.add(plane); s.occluder = plane;
      } else { s.scene.remove(s.occluder); s.occluder.geometry.dispose(); s.occluder.material.dispose(); }
    };
  }, url);
  await page.locator(".gear-batmobile-cockpit-controls button").click();
  await page.waitForFunction(() => window.__hood.main > 0);
}

async function probe(page) {
  const count = await page.evaluate(() => { window.__hood.probe = true; return window.__hood.probes.length; });
  await page.waitForFunction(count => window.__hood.probes.length > count, count);
  return page.evaluate(() => window.__hood.probes.at(-1));
}

async function waitIdle(page) {
  await page.waitForFunction(() => document.querySelector(".gear-batmobile-interior")?.dataset.enginePhase === "idle");
}

test("hood pipe glow and local refraction follow the engine without losing detail", { timeout: 480000 }, async t => {
  const { base, browser } = await startGearPreview(t, 4212);
  for (const [name, viewport, reducedMotion, deviceScaleFactor] of [
    ["desktop", { width: 1440, height: 1000 }, "no-preference", 1],
    ["phone", { width: 390, height: 844 }, "no-preference", 2],
    ["reduced motion", { width: 1440, height: 1000 }, "reduce", 1],
  ]) await t.test(name, async () => {
    const page = await browser.newPage({ viewport, reducedMotion, deviceScaleFactor });
    page.setDefaultTimeout(25000);
    const errors = [];
    let threeModule;
    page.on("request", request => { if (/\/deps\/three\.js\?/.test(request.url())) threeModule = request.url(); });
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
    try {
      await page.clock.install();
      await page.goto(`${base}/gear#batmobile-look`, { waitUntil: "networkidle" });
      await board(page); await observeHeat(page, threeModule);
      assert.deepEqual(await page.evaluate(() => [window.__hood.last.visible, window.__hood.air]), [false, 0], "cold car has no glow or framebuffer copy");
      const positions = await page.evaluate(() => window.__hood.positions);
      assert.equal(positions.length, 6);
      assert.equal(positions.filter(p => p[0] < 0).length, 3);
      assert.ok(positions.every(([x, y, z]) => Math.abs(Math.abs(x) - .54) < .001 && y >= 1.005 && y < 1.011 && z >= 1.196 && z <= 1.675), "sources stay inside the two rows of pipe mouths");
      await page.locator(".gear-batmobile-ignite").focus(); await page.keyboard.down("Space");
      await page.locator(".gear-batmobile-throttle").waitFor(); await page.keyboard.up("Space"); await waitIdle(page);
      await page.waitForFunction(() => window.__hood.last.red > 1.9);
      const idle = await page.evaluate(() => window.__hood.last.red);
      assert.equal(await page.evaluate(() => window.__hood.hoodPrograms.size), 1, "ignition reuses the prelit hood shader instead of recompiling it");
      let idleProbe;
      if (reducedMotion === "reduce") {
        assert.equal(await page.evaluate(() => window.__hood.air), 0, "reduced motion keeps the warm glow without refraction");
      } else {
        idleProbe = await probe(page);
        assert.ok(idleProbe.changed > 0 && idleProbe.changed < idleProbe.w * idleProbe.h * .03, "only local air refracts the actual scene");
        assert.equal(idleProbe.belowHood, 0, "the dashboard and wheel remain undistorted");
        assert.equal(idleProbe.error, 0);
        assert.deepEqual(await page.evaluate(() => window.__hood.texture), await page.evaluate(() => window.__hood.size), "refraction copies every drawing-buffer pixel");
        if (name === "desktop") {
          await page.evaluate(() => window.__hoodOcclude(true));
          assert.equal((await probe(page)).changed, 0, "foreground depth completely occludes the hot air");
          await page.evaluate(() => window.__hoodOcclude(false));
          assert.ok((await probe(page)).changed > 0);
          await page.setViewportSize({ width: 1220, height: 900 });
          await page.waitForFunction(() => window.__hood.texture.width === window.__hood.size.width && window.__hood.size.width < 1300);
          assert.deepEqual(await page.evaluate(() => window.__hood.texture), await page.evaluate(() => window.__hood.size));
          assert.ok(await page.evaluate(() => window.__hood.disposed > 0), "resize releases the previous full-resolution copy");
          // Sample a known held-key turn, so sparse frames cannot skip the entire rear sector.
          await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
          await page.locator(".gear-batmobile-cockpit-stage").focus(); await page.keyboard.down("ArrowLeft");
          await renderGearAfter(page, 1500);
          await page.waitForFunction(() => window.__hood.camera.matrixWorld.elements[10] > .5); await page.keyboard.up("ArrowLeft");
          const away = await page.evaluate(() => ({ main: window.__hood.main, air: window.__hood.air }));
          await page.clock.runFor(64);
          await page.waitForFunction(count => window.__hood.main > count + 2, away.main);
          assert.equal(await page.evaluate(() => window.__hood.air), away.air, "looking behind leaves the hood heat out of view");
          await page.locator(".gear-batmobile-cockpit-controls button").click();
          await renderGearAfter(page, 500);
          await page.waitForFunction(count => window.__hood.air > count, away.air);
          await page.clock.resume();
        }
      }
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      await page.evaluate(() => {
        const button = document.querySelector(".gear-batmobile-throttle");
        button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      });
      // Let the material's thermal inertia follow several rising RPM samples, below the red line.
      for (let i = 0; i < 4; i++) await renderGearAfter(page, 250);
      await page.waitForFunction(idle => window.__hood.samples.some(sample => sample.phase === "throttle" && sample.red > idle * 1.15), idle);
      await page.evaluate(() => document.querySelector(".gear-batmobile-throttle").dispatchEvent(new PointerEvent("pointerup", { bubbles: true })));
      await renderGearAfter(page, 1500);
      await waitIdle(page);
      await page.clock.resume();
      const peak = await page.evaluate(() => Math.max(...window.__hood.samples.filter(s => s.phase === "throttle").map(s => s.red)));
      assert.ok(peak > idle * 1.15, "throttle raises pipe heat above idle");
      await page.locator(".gear-batmobile-step-out").click();
      const stopped = await page.evaluate(() => [window.__hood.main, window.__hood.air]);
      await page.waitForTimeout(650);
      assert.deepEqual(await page.evaluate(() => [window.__hood.main, window.__hood.air]), stopped, "outside view stops cockpit rendering");
      await page.locator(".gear-batmobile-engine-state button").click();
      await board(page);
      await page.waitForFunction(() => !window.__hood.last.visible);
      assert.equal(await page.locator(".gear-batmobile-interior").getAttribute("data-engine-phase"), "off");
      await page.getByRole("link", { name: "电影档案", exact: true }).first().click();
      await page.waitForURL("**/dossier");
      if (reducedMotion !== "reduce") {
        await page.locator(".gear-batmobile-cockpit-stage").waitFor({ state: "detached" });
        await page.waitForFunction(previous => window.__hood.disposed > previous, name === "desktop" ? 1 : 0);
      }
      assert.deepEqual(errors, []);
      t.diagnostic(JSON.stringify({ name, idle, peak, idleProbe, errors }));
    } finally { await page.close(); }
  });
});
