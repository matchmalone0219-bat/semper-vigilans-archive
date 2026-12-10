// One walk through the Batcave per screen: panorama, cave info, related records (Corvette shutter, 3D Bat-Signal),
// Batmobile, motorcycle comparison, workbench entries, Drifter evidence, and former anchors. Merges the two
// near-identical exploration passes of gear-body-ui (10-18); workbench geometry lives in gear-cave-scene-ui.
import test from "node:test";
import assert from "node:assert/strict";
import { startGearPreview, pickCaveArea, enterCaveArea } from "./lib/gear-ui-harness.mjs";

test(
  "Batcave exploration",
  { timeout: 180000 },
  async (t) => {
    const { base, browser } = await startGearPreview(t, 4185);

    for (const [name, viewport] of [
      ["desktop", { width: 1440, height: 1000 }],
      ["mobile", { width: 390, height: 844 }],
    ]) {
      await t.test(`Batcave exploration on ${name}`, async () => {
        const page = await browser.newPage({ viewport });
        await page.clock.install();
        for (const entry of ["/gear#loadout", "/gear?calibrate#loadout"]) {
          await page.goto(`${base}${entry}`, { waitUntil: "networkidle" });
          assert.equal(await page.locator(".gear-cave-scene").getAttribute("data-area"), "overview", `${entry} starts at the panorama`);
          assert.ok(await page.locator(".gear-cave-scene").isVisible());
          assert.equal(await page.locator(".gear-person-mode").isVisible(), false);
          assert.equal(await page.locator(".gear-form-picker, .gear-dossier").count(), 0);
        }
        await page.goto(`${base}/gear`, { waitUntil: "networkidle" });
        const scene = page.locator(".gear-cave-scene");
        const panorama = page.locator(".gear-cave-viewport");
        assert.ok(await scene.isVisible());
        assert.equal(await page.locator(".gear-person-mode").isVisible(), false);
        assert.equal(await scene.locator("[data-cave-area]").count(), 4);
        await panorama.scrollIntoViewIfNeeded();
        if (name === "mobile") {
          assert.ok(await panorama.evaluate((el) => el.scrollWidth > el.clientWidth));
          await panorama.focus();
          await page.keyboard.press("ArrowLeft");
          await page.waitForFunction(() => document.activeElement?.hasAttribute("data-cave-area"));
          assert.equal(await scene.getAttribute("data-locked"), await page.evaluate(() => document.activeElement.getAttribute("data-cave-area")), "arrow keys lock on to an area");
          await page.keyboard.press("Escape");
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        assert.equal(await page.locator("#tools, #vehicles, #tool-detail, #vehicle-detail, #workshop-detail").count(), 0);
        assert.deepEqual(await page.locator(".gear-section-links a").evaluateAll((els) => els.map((el) => el.getAttribute("href"))), ["#batcave", "#related"]);
        const info = scene.getByRole("button", { name: "蝙蝠洞信息", exact: true });
        const infoBounds = await info.boundingBox(), panoramaBounds = await panorama.boundingBox();
        assert.ok(infoBounds.x >= panoramaBounds.x && infoBounds.x + infoBounds.width <= panoramaBounds.x + panoramaBounds.width);
        assert.ok(infoBounds.y >= panoramaBounds.y && infoBounds.y + infoBounds.height <= panoramaBounds.y + panoramaBounds.height);
        const infoScroll = await page.evaluate(() => window.scrollY);
        const infoPan = await panorama.evaluate((el) => el.scrollLeft);
        await info.click();
        assert.equal(await page.locator(".gear-dossier h2").textContent(), "地下车间 / 蝙蝠洞");
        assert.equal(await scene.getAttribute("data-area"), "overview");
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.activeElement?.classList.contains("gear-cave-info"));
        assert.equal(await page.evaluate(() => window.scrollY), infoScroll);
        assert.equal(await panorama.evaluate((el) => el.scrollLeft), infoPan);
        const related = page.locator(".gear-related-panel");
        assert.deepEqual(await related.locator("h3").allTextContents(), ["雪佛兰 Corvette Sting Ray", "蝙蝠信号灯"]);
        for (const title of ["雪佛兰 Corvette Sting Ray", "蝙蝠信号灯"]) {
          const card = page.locator("#related").getByRole("button", { name: new RegExp(title) });
          await card.click();
          assert.equal(await page.locator(".gear-dossier h2").textContent(), title);
          assert.equal(await scene.getAttribute("data-area"), "overview", "related cards leave the panorama in place");
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => document.activeElement?.classList.contains("gear-related-record"));
          assert.ok(await card.evaluate((el) => el === document.activeElement));
        }
        // The Corvette is shot frame by frame (10-18); the 3D Bat-Signal is switched on, then pulls back to the sky.
        const corvette = page.locator('[data-related="corvette"]');
        assert.equal(await corvette.locator(".gear-related-strip button:enabled").count(), 0, "no frame is taken before the shutter");
        await corvette.getByRole("button", { name: "按下快门", exact: true }).click();
        assert.equal(await corvette.locator(".gear-corvette-stage").getAttribute("data-shot"), "true");
        assert.equal(await corvette.locator(".gear-corvette-spots li").count(), 2);
        assert.equal(await corvette.locator(".gear-related-strip button:enabled").count(), 1);
        const signal = page.locator('[data-related="signal"]');
        assert.equal(await signal.locator(".gear-related-strip button:enabled").count(), 2, "the sky frames wait for the lamp");
        // Keep the manual sky control available while software rendering catches up.
        await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
        await signal.getByRole("button", { name: "合闸", exact: true }).click();
        assert.equal(await signal.getByRole("button", { name: "拉闸", exact: true }).getAttribute("aria-pressed"), "true");
        assert.equal(await signal.locator(".gear-related-strip button:enabled").count(), 4);
        await signal.getByRole("button", { name: /看夜空|仰望天幕/ }).click();
        assert.equal(await signal.locator('img[data-frame="2"]').getAttribute("data-active"), "true");
        await signal.getByRole("button", { name: "拉闸", exact: true }).click();
        assert.equal(await signal.locator(".gear-signal-model").getAttribute("data-active"), "true");
        // Also cover the independent automatic pull-back, without a wall-clock race.
        await signal.getByRole("button", { name: "合闸", exact: true }).click();
        await page.clock.fastForward(2300);
        assert.equal(await signal.locator('img[data-frame="2"]').getAttribute("data-active"), "true");
        await signal.getByRole("button", { name: "拉闸", exact: true }).click();
        await page.clock.resume();
        assert.equal(await page.locator(".gear-dossier").count(), 0, "the related gestures stay on the page");
        await panorama.scrollIntoViewIfNeeded();
        await pickCaveArea(page, "蝙蝠车");
        const origin = await panorama.evaluate((el) => el.scrollLeft);
        // The vehicle area opens the Batmobile stage directly (10-17): the bay held only this one record.
        await page.keyboard.press("Enter");
        const batmobile = page.locator(".gear-batmobile");
        await batmobile.waitFor();
        assert.equal(await scene.getAttribute("data-area"), "vehicle");
        assert.match(page.url(), /#batmobile-look$/);
        assert.equal(await batmobile.locator(".gear-batmobile-part-picker").getAttribute("open"), null);
        // Safari can blur the summary on mouse-down without focusing the button. Reproduce that
        // default action after React handles the event, so the menu cannot disappear before click.
        await page.evaluate(() => {
          window.__safariPickerBlur = event => {
            if (!event.defaultPrevented && event.target.closest(".gear-batmobile-parts button")) document.activeElement?.blur();
          };
          document.addEventListener("mousedown", window.__safariPickerBlur);
        });
        await batmobile.locator(".gear-batmobile-part-picker summary").click();
        await batmobile.locator(".gear-batmobile-parts").getByRole("button", { name: "后置引擎", exact: true }).click();
        assert.equal(await batmobile.locator(".gear-batmobile-part-picker").getAttribute("open"), null, "selection closes the part index");
        const engine = batmobile.locator(".gear-batmobile-selection").getByRole("button", { name: "查看档案", exact: true });
        await engine.scrollIntoViewIfNeeded();
        const scrollBeforeDossier = await page.evaluate(() => window.scrollY);
        await engine.click();
        const dialog = page.getByRole("dialog");
        assert.equal(await dialog.locator("h2").textContent(), "后置引擎");
        assert.match(page.url(), /#batmobile-engine$/);
        assert.equal(await dialog.evaluate((el) => getComputedStyle(el).position), "fixed");
        assert.equal(await page.evaluate(() => window.scrollY), scrollBeforeDossier);
        await dialog.getByRole("button", { name: "返回蝙蝠车", exact: true }).click();
        await dialog.waitFor({ state: "detached" });
        await page.waitForFunction(el => el === document.activeElement, await engine.elementHandle());
        assert.ok(await engine.evaluate((el) => el === document.activeElement));
        // Boarding lives on the cockpit part's card (10-18), in place of its dossier; the stage bar only steps out.
        assert.equal(await batmobile.locator(".gear-stage-bar").getByRole("button", { name: "上车", exact: true }).count(), 0);
        await batmobile.locator(".gear-batmobile-part-picker summary").click();
        await batmobile.locator(".gear-batmobile-parts").getByRole("button", { name: "驾驶位", exact: true }).click();
        const cockpitCard = batmobile.locator(".gear-batmobile-selection");
        assert.deepEqual(await cockpitCard.locator(".gear-batmobile-selection-actions button").allTextContents(), ["上车"]);
        await cockpitCard.getByRole("button", { name: "上车", exact: true }).click();
        await page.waitForFunction(() => document.querySelector(".gear-batmobile")?.dataset.mode === "cockpit");
        await page.evaluate(() => document.removeEventListener("mousedown", window.__safariPickerBlur));
        const stepOut = batmobile.locator(".gear-stage-bar").getByRole("button", { name: "下车", exact: true });
        await page.waitForFunction(el => el === document.activeElement, await stepOut.elementHandle());
        await stepOut.click();
        await page.waitForFunction(() => document.querySelector(".gear-batmobile")?.dataset.mode === "exterior");
        assert.equal(await stepOut.count(), 0, "outside, the stage bar has no boarding control");
        await batmobile.getByRole("button", { name: "返回蝙蝠洞", exact: true }).click();
        await batmobile.waitFor({ state: "detached" });
        // Leaving the Batmobile lands back on the Batcave in one step, as the other stages do.
        assert.equal(await scene.getAttribute("data-area"), "overview");
        assert.match(page.url(), /#batcave$/);
        await page.waitForFunction((x) => Math.abs(document.querySelector(".gear-cave-viewport").scrollLeft - x) < 2, origin);
        // The motorcycle bay opens on the two-bike comparison (10-17); each bike's turntable is one step further in.
        await pickCaveArea(page, "摩托");
        const motorcycleOrigin = await panorama.evaluate((el) => el.scrollLeft);
        await page.keyboard.press("Enter");
        const compare = page.locator('[data-form-view="compare"]');
        await compare.waitFor();
        assert.match(page.url(), /#motorcycle-bay$/);
        assert.equal(await compare.getAttribute("data-mode"), "pair");
        assert.equal(await compare.locator(".gear-moto-pair img").count(), 2);
        assert.deepEqual(await compare.locator(".gear-moto-pair img").evaluateAll((els) => els.map((el) => new URL(el.src).pathname.split("/").slice(-2).join("/"))),
          ["batcycle-model/left-color.webp", "drifter-bike-model/left-color.webp"], "both bikes in colour, same view");
        await compare.locator(".gear-moto-stage").focus();
        await page.keyboard.press("ArrowRight");
        assert.equal(await compare.getAttribute("data-view"), "rear-left", "both bikes turn together");
        await compare.getByRole("button", { name: "叠影", exact: true }).click();
        assert.equal(await compare.locator(".gear-moto-overlay img").count(), 2);
        const divider = compare.getByRole("slider", { name: "对照线位置" });
        await divider.focus();
        await page.keyboard.press("ArrowLeft");
        assert.equal(await divider.getAttribute("aria-valuenow"), "45");
        await compare.getByRole("button", { name: "并排", exact: true }).click();
        const sheetButton = compare.getByRole("button", { name: "车检单", exact: true });
        await sheetButton.click();
        assert.equal(await compare.locator(".gear-moto-sheet tbody tr").count(), 6);
        await page.keyboard.press("Escape");
        assert.equal(await compare.locator(".gear-moto-sheet").count(), 0, "Escape closes the sheet first");
        await page.waitForFunction(el => el === document.activeElement, await sheetButton.elementHandle());
        const footerBox = await compare.locator(".gear-stage-footer").boundingBox();
        assert.ok(footerBox.y + footerBox.height <= viewport.height, "comparison and its tools fit on screen");
        for (const [id, title, back] of [["batcycle", "蝙蝠机车", "返回蝙蝠机车"], ["drifter", "流浪者机车", "返回流浪者摩托"]]) {
          await compare.getByRole("button", { name: `细看 ${title}`, exact: true }).click();
          const form = page.locator(`[data-form-view="${id}"]`);
          await form.waitFor();
          assert.equal(await page.locator(".gear-dossier").count(), 0, "inspecting a bike stays in the showcase");
          // The motorcycle stage names its current view on the stage itself (shared stage frame, 10-17).
          const viewName = () => form.locator(".gear-batmobile-stage").getAttribute("aria-label");
          const firstView = await viewName();
          await form.getByRole("button", { name: "下一视角", exact: true }).click();
          assert.notEqual(await viewName(), firstView);
          const dossierButton = form.getByRole("button", { name: "查看档案", exact: true });
          const actionsBox = await form.locator(".gear-stage-footer").boundingBox();
          assert.ok(actionsBox.y + actionsBox.height <= viewport.height, "motorcycle views and dossier fit on screen");
          await dossierButton.click();
          assert.equal(await dialog.locator("h2").textContent(), title);
          // The dossier returns to the motorcycle it was opened from.
          await dialog.getByRole("button", { name: back, exact: true }).click();
          await dialog.waitFor({ state: "detached" });
          await page.waitForFunction(el => el === document.activeElement, await dossierButton.elementHandle());
          assert.ok(await dossierButton.evaluate((el) => el === document.activeElement));
          await page.locator(".gear-stage-bar:visible").getByRole("button", { name: "返回机车对照", exact: true }).click();
          await compare.waitFor();
          assert.match(page.url(), /#motorcycle-bay$/);
        }
        await page.locator(".gear-stage-bar:visible").getByRole("button", { name: "返回蝙蝠洞", exact: true }).click();
        await page.waitForFunction((x) => Math.abs(document.querySelector(".gear-cave-viewport").scrollLeft - x) < 2, motorcycleOrigin);
        await enterCaveArea(page, "工作台");
        const workbench = page.locator(".gear-workbench");
        await workbench.waitFor();
        // Tags are the workbench's list on every screen (the catalogue only shows on phones).
        assert.equal(await workbench.locator("[data-workbench-tag]").count(), 6);
        const workbenchIds = await workbench.locator("[data-workbench-tag]").evaluateAll((els) => els.map((el) => el.dataset.workbenchTag));
        for (const id of ["drifter-kit", "cave", "signal", "finger-taser", "surveillance-earpiece"]) {
          assert.ok(!workbenchIds.includes(id), `${id} stays in its dedicated entry`);
        }
        await workbench.locator('[data-workbench-tag="lens-reader"]').click();
        await workbench.getByRole("button", { name: "查看档案", exact: true }).click();
        assert.match(await dialog.locator("h2").textContent(), /镜片读取器/);
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached" });
        assert.equal(await dialog.count(), 0);
        await workbench.getByRole("button", { name: "返回蝙蝠洞", exact: true }).click();
        await scene.locator('[data-cave-area="body"]').click();
        const picker = page.locator(".gear-form-picker");
        await picker.waitFor();
        const choices = picker.locator("[data-form-choice]");
        assert.deepEqual(await choices.evaluateAll((els) => els.map((el) => el.dataset.formChoice)), ["suit", "drifter-kit"]);
        const left = await choices.nth(0).boundingBox(), right = await choices.nth(1).boundingBox();
        assert.ok(left.x + left.width <= right.x && Math.abs(left.y - right.y) < 2, "forms stay side by side on both screens");
        await picker.locator('[data-form-choice="drifter-kit"]').click();
        const drifter = page.locator('[data-form-view="drifter-kit"]');
        await drifter.waitFor();
        assert.equal(await page.locator(".gear-dossier").count(), 0);
        await drifter.getByRole("button", { name: "查看档案", exact: true }).click();
        assert.equal(await dialog.locator("h2").textContent(), "流浪者侦查装束");
        await dialog.getByRole("button", { name: "返回人物", exact: true }).click();
        // Evidence spread (10-18): ten pieces off the figure; four-view pieces open their views, the rest their file.
        await drifter.getByRole("button", { name: "摊开证物", exact: true }).click();
        await page.waitForFunction(() => document.querySelector(".gear-evidence")?.dataset.spread === "true");
        assert.equal(await drifter.locator(".gear-evidence-piece").count(), 10);
        // All nine wearable pieces have single-item renders now (10-18 evening); only the eye makeup is a photograph.
        for (const id of ["shirt", "face-cover"]) {
          assert.doesNotMatch(await drifter.locator(`[data-evidence="${id}"]`).getAttribute("aria-label"), /单件渲染待补/);
        }
        assert.equal(await drifter.locator(".gear-evidence-status").count(), 1, "only the photograph keeps a status line");
        assert.match(await drifter.locator('[data-evidence="eyes"]').getAttribute("aria-label"), /照片证物/);
        await drifter.locator('[data-evidence="cap"]').focus();
        await page.keyboard.press("Enter");
        const viewer = page.locator(".gear-evidence-viewer");
        await viewer.waitFor();
        await page.waitForFunction(() => document.querySelector(".gear-evidence-viewer footer p")?.textContent.includes("左右拖动"));
        await page.keyboard.press("ArrowRight");
        assert.equal(await viewer.locator(".gear-evidence-viewer-stage").getAttribute("data-view"), "1");
        await page.keyboard.press("Escape");
        await viewer.waitFor({ state: "detached" });
        await page.waitForFunction(() => document.activeElement?.getAttribute("data-evidence") === "cap");
        await drifter.getByRole("button", { name: "复原穿着", exact: true }).click();
        await page.waitForFunction(() => document.querySelector('[data-form-view="drifter-kit"]')?.dataset.mode === "figure", null, { timeout: 5000 });
        await drifter.getByRole("button", { name: "更换造型", exact: true }).click();
        await picker.locator('[data-form-choice="suit"]').click();
        await page.locator(".gear-person-mode").waitFor();
        assert.match(page.url(), /#batsuit-look$/);
        await page.reload({ waitUntil: "networkidle" });
        assert.ok(await page.locator(".gear-person-mode").isVisible());
        assert.equal(await scene.isVisible(), false);
        await page.locator(".gear-cave-return").click();
        assert.ok(await scene.isVisible());
        await page.waitForFunction(() => document.activeElement?.getAttribute("data-cave-area") === "body");
        for (const [id, title] of [["cave", "地下车间 / 蝙蝠洞"], ["corvette", "雪佛兰 Corvette Sting Ray"], ["signal", "蝙蝠信号灯"]]) {
          await page.goto(`${base}/gear#${id}`, { waitUntil: "networkidle" });
          assert.equal(await dialog.locator("h2").textContent(), title);
          assert.equal(await scene.getAttribute("data-area"), "overview");
          await page.keyboard.press("Escape");
        }
        for (const [id, area] of [["tools", "workshop"], ["vehicles", "vehicle"]]) {
          await page.goto(`${base}/gear#${id}`, { waitUntil: "networkidle" });
          assert.equal(await scene.getAttribute("data-area"), area, "former section links open their cave area");
        }
        await page.locator(".gear-batmobile").waitFor({ state: "visible" });
        assert.equal(await page.locator(".gear-batmobile").count(), 1, "the former vehicles link opens the Batmobile stage");
        // The former engine anchor now opens the engine page of the Batmobile.
        await page.goto(`${base}/gear#turbine`, { waitUntil: "networkidle" });
        await page.waitForFunction(() => document.querySelector(".gear-cave-scene")?.dataset.area === "vehicle");
        assert.equal(await dialog.locator("h2").textContent(), "后置引擎");
        assert.match(page.url(), /#batmobile-engine$/);
        assert.equal(await page.locator('.gear-batmobile [data-batmobile-part="engine"]').getAttribute("aria-pressed"), "true");
        await page.goto(`${base}/gear#batcycle`, { waitUntil: "networkidle" });
        await page.waitForFunction(() => document.querySelector(".gear-cave-scene")?.dataset.area === "motorcycle");
        assert.equal(await dialog.locator("h2").textContent(), "蝙蝠机车");
        await page.goto(`${base}/gear#drifter-look`, { waitUntil: "networkidle" });
        await drifter.waitFor();
        assert.equal(await page.locator(".gear-dossier").count(), 0);
        await page.close();
      });
    }
  },
);
