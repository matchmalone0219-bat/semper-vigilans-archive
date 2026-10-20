// Batcave panorama geometry at four widths (forms, picker, workbench inside its fixed render), and touch:
// panorama swipes, suit rotation by touch, vertical scrolling and reduced motion. Split from gear-body-ui (10-18).
import test from "node:test";
import assert from "node:assert/strict";
import { startGearPreview, enterCaveArea, assertFullScreenPicker, insidePoint, pickSuitLayer } from "./lib/gear-ui-harness.mjs";

test(
  "Batcave scene geometry, workbench and touch",
  { timeout: 180000 },
  async (t) => {
    const { base, browser } = await startGearPreview(t, 4184);

    for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
      await t.test(`scene geometry and entry visibility at ${viewport.width} × ${viewport.height}`, async () => {
        const page = await browser.newPage({ viewport });
        await page.goto(`${base}/gear#batcave`, { waitUntil: "networkidle" });
        const panorama = page.locator(".gear-cave-viewport");
        const world = page.locator(".gear-cave-world");
        const viewportBox = await panorama.boundingBox(), worldBox = await world.boundingBox();
        assert.ok(Math.abs(viewportBox.height - worldBox.height) < 1, "the panorama shows the full world height");
        assert.ok(Math.abs(worldBox.width / worldBox.height - 1750 / 733) < 0.001, "image and outlines retain their original aspect ratio");
        await enterCaveArea(page, "布鲁斯·韦恩");
        for (const id of ["suit", "drifter-kit", "suit"]) {
          await assertFullScreenPicker(page, viewport);
          await page.locator(`[data-form-choice="${id}"]`).click();
          await page.locator(id === "suit" ? '.gear-person-mode:not([hidden])' : `[data-form-view="${id}"]`).waitFor();
          await page.waitForFunction(() => !document.querySelector(".gear-form-picker"));
          await page.waitForFunction(() => document.querySelector("#loadout").getBoundingClientRect().top >= 55);
          const topbar = page.locator(".gear-stage-bar:visible");
          // A newly mounted stage animates its controls; measure the settled layout, not that transform.
          await topbar.evaluate(async (el) => {
            await document.fonts.ready;
            await Promise.all(el.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})));
          });
          const bounds = await topbar.boundingBox();
          assert.ok(bounds.y >= 55 && bounds.y + bounds.height < viewport.height, "return and form controls stay in the viewport");
          if (id === "suit") {
            const stageBox = await page.locator(".gear-body-stage").boundingBox();
            assert.ok(stageBox.y >= bounds.y + bounds.height - 1 && stageBox.y + stageBox.height <= viewport.height, "the complete suit fits beneath the controls");
          }
          if (id === "drifter-kit") {
            // View switching is the orbit ring at the figure's feet (10-18): both arrowheads sit inside the viewport.
            for (const arrow of await page.locator('[data-form-view="drifter-kit"] .gear-orbit-control').all()) {
              const box = await arrow.boundingBox();
              assert.ok(box.y >= bounds.y + bounds.height && box.y + box.height <= viewport.height, "view switching stays beneath the controls in the viewport");
            }
          }
          await page.locator(".gear-stage-bar:visible").getByRole("button", { name: "更换造型", exact: true }).click();
        }
        await page.keyboard.press("Escape");
        await page.locator(".gear-cave-return").click();
        await enterCaveArea(page, "工作台");
        const workbench = page.locator(".gear-workbench");
        await workbench.waitFor();
        const records = workbench.locator('[data-workbench-pick]:not([data-workbench-pick="gotham-journal"])');
        assert.equal(await records.count(), 5);
        // Phones pan the bench sideways, so the outlines are checked against the whole fixed render. The bench centres
        // its pan once the render has loaded, so wait for the pan and the page to hold still, then measure the render
        // and every outline in the same frame (one round trip per box could straddle that jump under load, 10-18).
        await workbench.evaluate((el) => new Promise((done) => {
          const scene = el.querySelector(".gear-workbench-scene");
          let last = "", still = 0;
          (function settle() {
            const r = scene.getBoundingClientRect(), now = `${r.x},${r.y},${r.width},${r.height}`;
            still = now === last ? still + 1 : 0;
            last = now;
            if (still > 5) done(); else requestAnimationFrame(settle);
          })();
        }));
        const { stageBox, boxes } = await workbench.evaluate((el) => {
          const box = (node) => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
          return {
            stageBox: box(el.querySelector(".gear-workbench-scene")),
            boxes: [...el.querySelectorAll('[data-workbench-pick]:not([data-workbench-pick="gotham-journal"])')].map(box),
          };
        });
        assert.equal(boxes.length, 5);
        for (const box of boxes) {
          assert.ok(box.x >= stageBox.x && box.x + box.width <= stageBox.x + stageBox.width + 1
            && box.y >= stageBox.y && box.y + box.height <= stageBox.y + stageBox.height + 1, "every workbench group stays inside the fixed view");
        }
        // Paper tags (10-17): one per piece, each a keyboard stop that lights its piece in place beside its work order (10-19).
        const tags = workbench.locator("[data-workbench-tag]");
        assert.equal(await tags.count(), 6);
        assert.match(await workbench.locator(".gear-workbench-count").textContent(), /已检视 \d \/ 6/);
        await workbench.locator('[data-workbench-tag="lens-reader"]').focus();
        await page.keyboard.press("Enter");
        assert.equal(await workbench.getAttribute("data-selected"), "lens-reader");
        assert.match(await workbench.locator(".gear-workbench-card h3").textContent(), /镜片读取器/);
        await workbench.getByRole("button", { name: "下一件", exact: true }).click();
        assert.equal(await workbench.getAttribute("data-selected"), "ballistics-bench", "next piece follows the tag order");
        await page.keyboard.press("Escape");
        assert.equal(await workbench.getAttribute("data-selected"), "");
        await page.waitForFunction(() => document.activeElement?.dataset.workbenchTag === "lens-reader");
        const lastRecord = records.last();
        // Putting a piece back eases the bench out of its lean-in (10-19); pick the point once it holds still.
        await page.waitForFunction(() => document.querySelector(".gear-workbench-scene")?.getAnimations().length === 0);
        await lastRecord.click({ position: await insidePoint(lastRecord) });
        const archive = workbench.getByRole("button", { name: "查看档案", exact: true });
        await archive.click();
        await page.locator(".gear-dossier").waitFor();
        await page.keyboard.press("Escape");
        await page.locator(".gear-dossier").waitFor({ state: "detached" });
        assert.equal(await archive.evaluate((el) => el === document.activeElement), true);
        await workbench.getByRole("button", { name: "放回工作台", exact: true }).click();
        // The catalogue repeats the tags, so wider screens hide it; phones (numbered pins) keep it.
        if (viewport.width > 640) assert.equal(await workbench.locator(".gear-workbench-catalogue").isVisible(), false);
        else {
          await workbench.locator("summary").click();
          assert.equal(await workbench.locator("nav [data-cave-record]").count(), 6);
          await workbench.locator("summary").click();
        }
        await workbench.focus();
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.querySelector(".gear-workbench"));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await page.close();
      });
    }

    await t.test("touch rotation, vertical scrolling and reduced motion", async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await page.goto(`${base}/gear`, { waitUntil: "networkidle" });
      const panorama = page.locator(".gear-cave-viewport");
      await panorama.scrollIntoViewIfNeeded();
      const caveBox = await panorama.boundingBox();
      const caveScroll = await panorama.evaluate((el) => el.scrollLeft);
      const cdp = await page.context().newCDPSession(page);
      const caveY = caveBox.y + caveBox.height * 0.8;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 300, y: caveY }] });
      for (let i = 1; i <= 10; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 300 - i * 20, y: caveY }] });
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForFunction((x) => document.querySelector(".gear-cave-viewport").scrollLeft > x + 50, caveScroll);
      assert.equal(await page.locator(".gear-cave-scene").getAttribute("data-area"), "overview", "panorama swipes do not enter an area");
      await page.goto(`${base}/gear#batsuit-look`, { waitUntil: "networkidle" });
      const stage = page.locator(".gear-body-stage");
      await stage.scrollIntoViewIfNeeded();
      await pickSuitLayer(page, "armor");
      const box = await stage.boundingBox();
      const blade = await stage.locator('[data-equipment="chest-blade"]').boundingBox();
      const startX = blade.x + blade.width / 2, startY = blade.y + blade.height / 2;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: startX, y: startY }] });
      for (let i = 1; i <= 12; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: startX + (box.x + 8 - startX) * i / 12, y: startY }] });
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForFunction(() => document.querySelector(".gear-body-stage")?.dataset.view === "back" && document.querySelector(".gear-body-stage")?.dataset.dimmed === "false");
      assert.equal(await page.locator(".gear-dossier, .gear-focus-card").count(), 0);
      const before = await page.evaluate(() => window.scrollY);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + 25, y: box.y + box.height * 0.7 }] });
      for (let i = 1; i <= 8; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: box.x + 25, y: box.y + box.height * 0.7 - i * 14 }] });
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForFunction((y) => window.scrollY > y + 20, before);
      assert.equal(await stage.getAttribute("data-view"), "back", "vertical gestures scroll without turning");
      await page.close();

      const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
      await reduced.goto(`${base}/gear#batsuit-look`, { waitUntil: "networkidle" });
      assert.equal(await reduced.locator(".gear-body-stage .gear-orbit-front").getAttribute("data-intro"), "false", "reduced motion skips the ring's first-sight draw");
      await reduced.getByRole("button", { name: "下一视角", exact: true }).click();
      assert.equal(await reduced.locator(".gear-body-stage").getAttribute("data-view"), "three-quarter");
      await pickSuitLayer(reduced, "base");
      await reduced.locator('[data-equipment="undersuit"]').focus();
      await reduced.keyboard.press("Enter");
      assert.equal(await reduced.locator(".gear-dossier").count(), 0);
      assert.equal(await reduced.locator(".gear-outline-scan").evaluate((el) => getComputedStyle(el).display), "none", "continuous material selection hides scan animation");
      const opener = reduced.getByRole("button", { name: "查看档案", exact: true });
      await opener.focus();
      await reduced.keyboard.press("Escape");
      assert.equal(await reduced.locator(".gear-body-stage").getAttribute("data-focused"), "false");
      await reduced.close();
    });
  },
);
