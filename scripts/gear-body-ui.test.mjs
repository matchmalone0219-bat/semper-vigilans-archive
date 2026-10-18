import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

// Clicks a point that actually belongs to the element: the emblem's bounding-box centre is chest armour.
const insidePoint = (locator) => locator.evaluate(async (el) => {
  const pan = el.closest(".gear-body-stage")?.querySelector(".gear-body-pan");
  if (pan) await Promise.all(pan.getAnimations({ subtree: true }).filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {})));
  const box = el.getBBox(), r = el.getBoundingClientRect(), ctm = el.getScreenCTM(), svg = el.ownerSVGElement;
  for (let fy = 0.5; fy > 0.05; fy -= 0.05) for (const fx of [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7]) {
    const p = svg.createSVGPoint(); p.x = box.x + box.width * fx; p.y = box.y + box.height * fy;
    if (!el.isPointInFill(p)) continue;
    const c = p.matrixTransform(ctm);
    return { x: c.x - r.x, y: c.y - r.y };
  }
  return undefined;
});


const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4184";

// Picks an area from the catalogue wheel: the camera flies to it and locks on, and Enter goes in.
// The suit stage peels by layer; only the current layer's parts are on the figure.
const pickSuitLayer = (page, id) => page.locator(`.gear-suit-layers [data-suit-layer="${id}"]`).click();
async function pickCaveArea(page, name) {
  await page.locator(".gear-cave-catalog").click();
  await page.locator(".gear-cave-wheel").getByRole("option", { name, exact: true }).click();
  await page.waitForFunction(() => document.activeElement?.hasAttribute("data-cave-area") && document.querySelector(".gear-cave-scene")?.dataset.locked);
  await page.evaluate(() => new Promise((done) => {
    const port = document.querySelector(".gear-cave-viewport");
    let last = -1, still = 0;
    (function settle() {
      if (port.scrollLeft === last) still++; else still = 0;
      last = port.scrollLeft;
      if (still > 4) done(); else requestAnimationFrame(settle);
    })();
  }));
}
async function enterCaveArea(page, name) {
  await pickCaveArea(page, name);
  await page.keyboard.press("Enter");
}

async function assertFullScreenPicker(page, viewport) {
  const picker = page.locator(".gear-form-picker");
  await picker.waitFor({ state: "visible" });
  const box = await picker.boundingBox();
  assert.ok(Math.abs(box.x) < 1 && Math.abs(box.y) < 1 && Math.abs(box.width - viewport.width) < 1 && Math.abs(box.height - viewport.height) < 1, "selection fills the viewport");
  const choices = picker.locator("[data-form-choice]");
  const left = await choices.nth(0).boundingBox(), right = await choices.nth(1).boundingBox();
  assert.ok(Math.abs(left.x) < 1 && Math.abs(right.x - left.width) < 1 && Math.abs(right.x + right.width - viewport.width) < 1, "the two images meet edge to edge");
  for (const choice of await choices.all()) {
    const bounds = await choice.boundingBox();
    assert.ok(Math.abs(bounds.y) < 1 && Math.abs(bounds.height - viewport.height) < 1, "each choice fills the screen height");
    const picture = await choice.locator(".gear-form-picture").boundingBox();
    assert.ok(Math.abs(picture.width - bounds.width) < 1 && Math.abs(picture.height - bounds.height) < 1, "the picture fills its entire selection area");
  }
  assert.equal(await picker.evaluate((el) => el.matches(":modal")), true);
  const close = await picker.getByRole("button", { name: "关闭造型选择", exact: true }).boundingBox();
  assert.ok(close.x >= 0 && close.y >= 0 && close.x + close.width <= viewport.width && close.y + close.height <= viewport.height, "close stays on screen");
}

test(
  "body equipment opens art-book dialogs without losing the viewing position",
  { timeout: 180000 },
  async (t) => {
    const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4184"], {
      cwd: root,
      stdio: "pipe",
      detached: true,
      env: { ...process.env, BROWSER: "none" },
    });
    let browser;
    t.after(async () => {
      await browser?.close();
      if (server.pid) {
        try {
          process.kill(-server.pid, "SIGKILL");
        } catch {
          server.kill("SIGKILL");
        }
      }
    });
    let ready = false;
    for (let attempt = 0; attempt < 120; attempt++) {
      try {
        ready = (await fetch(base)).ok;
      } catch {
        /* wait for Vite */
      }
      if (ready) break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    assert.ok(ready, "local gear preview starts");
    browser = await chromium.launch({ headless: true });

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
          const bounds = await topbar.boundingBox();
          assert.ok(bounds.y >= 55 && bounds.y + bounds.height < viewport.height, "return and form controls stay in the viewport");
          if (id === "suit") {
            const stageBox = await page.locator(".gear-body-stage").boundingBox();
            assert.ok(stageBox.y >= bounds.y + bounds.height - 1 && stageBox.y + stageBox.height <= viewport.height, "the complete suit fits beneath the controls");
          }
          if (id === "drifter-kit") {
            const actions = await page.locator(".gear-form-view-actions").boundingBox();
            assert.ok(actions.y >= bounds.y + bounds.height && actions.y + actions.height <= viewport.height, "view switching and the dossier stay beneath the image in the viewport");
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
        // Phones pan the bench sideways, so the outlines are checked against the whole fixed render.
        const stageBox = await workbench.locator(".gear-workbench-scene").boundingBox();
        for (const marker of await records.all()) {
          const box = await marker.boundingBox();
          assert.ok(box.x >= stageBox.x && box.x + box.width <= stageBox.x + stageBox.width + 1
            && box.y >= stageBox.y && box.y + box.height <= stageBox.y + stageBox.height + 1, "every workbench group stays inside the fixed view");
        }
        // Paper tags (10-17): one per piece, each a keyboard stop that takes its piece to the inspection mat.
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

    for (const [name, viewport] of [
      ["desktop", { width: 1440, height: 1000 }],
      ["mobile", { width: 390, height: 844 }],
    ]) {
      await t.test(`Batcave exploration on ${name}`, async () => {
        const page = await browser.newPage({ viewport });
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
        const related = page.locator(".gear-related-record");
        assert.deepEqual(await related.locator("strong").allTextContents(), ["雪佛兰 Corvette Sting Ray", "蝙蝠信号灯"]);
        for (const title of ["雪佛兰 Corvette Sting Ray", "蝙蝠信号灯"]) {
          const card = page.locator("#related").getByRole("button", { name: new RegExp(title) });
          await card.click();
          assert.equal(await page.locator(".gear-dossier h2").textContent(), title);
          assert.equal(await scene.getAttribute("data-area"), "overview", "related cards leave the panorama in place");
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => document.activeElement?.classList.contains("gear-related-record"));
          assert.ok(await card.evaluate((el) => el === document.activeElement));
        }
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
        const records = workbench.locator('[data-workbench-pick]:not([data-workbench-pick="gotham-journal"])');
        assert.equal(await records.count(), 5);
        // Phones pan the bench sideways, so the outlines are checked against the whole fixed render.
        const stageBox = await workbench.locator(".gear-workbench-scene").boundingBox();
        for (const marker of await records.all()) {
          const box = await marker.boundingBox();
          assert.ok(box.x >= stageBox.x && box.x + box.width <= stageBox.x + stageBox.width + 1
            && box.y >= stageBox.y && box.y + box.height <= stageBox.y + stageBox.height + 1, "every workbench group stays inside the fixed view");
        }
        // Paper tags (10-17): one per piece, each a keyboard stop that takes its piece to the inspection mat.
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

    for (const [name, viewport] of [
      ["desktop", { width: 1440, height: 1000 }],
      ["mobile", { width: 390, height: 844 }],
    ]) {
      await t.test(`Batcave exploration on ${name}`, async () => {
        const page = await browser.newPage({ viewport });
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
        const related = page.locator(".gear-related-record");
        assert.deepEqual(await related.locator("strong").allTextContents(), ["雪佛兰 Corvette Sting Ray", "蝙蝠信号灯"]);
        for (const title of ["雪佛兰 Corvette Sting Ray", "蝙蝠信号灯"]) {
          const card = page.locator("#related").getByRole("button", { name: new RegExp(title) });
          await card.click();
          assert.equal(await page.locator(".gear-dossier h2").textContent(), title);
          assert.equal(await scene.getAttribute("data-area"), "overview", "related cards leave the panorama in place");
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => document.activeElement?.classList.contains("gear-related-record"));
          assert.ok(await card.evaluate((el) => el === document.activeElement));
        }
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
        assert.match(await drifter.locator('[data-evidence="shirt"]').getAttribute("aria-label"), /单件渲染待补/);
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

    for (const [name, viewport] of [
      ["desktop", { width: 1440, height: 1000 }],
      ["mobile", { width: 390, height: 844 }],
    ]) {
      await t.test(name, async () => {
        const page = await browser.newPage({ viewport });
        page.setDefaultTimeout(12000);
        await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("response", (response) => {
          if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
        });
        await page.goto(`${base}/gear#batsuit-look`, { waitUntil: "networkidle" });
        const stage = page.locator(".gear-body-stage");
        const blade = stage.locator('[data-equipment="chest-blade"]');
        if (name === "mobile") {
          const hint = page.locator(".gear-rotation-hint");
          assert.ok(await hint.isVisible());
          await page.waitForFunction(() => document.querySelector(".gear-rotation-hint")?.dataset.intro === "false");
          assert.equal(await page.evaluate(() => localStorage.getItem("gear_rotation_hint_seen")), "1");
          await page.reload({ waitUntil: "networkidle" });
          assert.equal(await hint.getAttribute("data-intro"), "false", "first-visit motion does not repeat");
        }
        await stage.scrollIntoViewIfNeeded();
        assert.equal(await page.locator(".gear-outline-editor-panel").count(), 0);
        const index = page.getByRole("button", { name: "装备目录", exact: true });
        await index.click();
        assert.equal(await index.getAttribute("aria-expanded"), "true", "catalog stays clickable on mobile");
        await index.click();
        const loadout = await page.locator(".gear-loadout").boundingBox();
        const backdrop = await page.locator(".gear-stage-backdrop").boundingBox();
        assert.ok(Math.abs(backdrop.width - loadout.width) <= 2, "background fills the whole equipment section");
        assert.ok(Math.abs(backdrop.height - loadout.height) <= 2);
        assert.doesNotMatch(await page.locator(".gear-backdrop-image").evaluate((el) => getComputedStyle(el).filter), /blur/);
        const headDetails = stage.locator('[data-equipment="surveillance-earpiece"], [data-equipment="contact-lens"]');
        assert.equal(await headDetails.count(), 0, "small head equipment stays hidden in full view");
        assert.equal(await stage.locator(".gear-outline-hit").count(), 1, "the stage opens on the cape layer");
        const archiveEntry = page.getByRole("button", { name: "查看档案", exact: true });
        for (let angle = 0; angle < 2; angle++) {
          if (angle) {
            await page.getByRole("button", { name: "下一视角", exact: true }).click();
            await page.waitForFunction(() => document.querySelector(".gear-body-stage")?.dataset.dimmed === "false");
          }
          await pickSuitLayer(page, "armor");
          await stage.locator('[data-equipment="cowl"]').click();
          assert.equal(await headDetails.count(), 2, "head close-up reveals both earpiece and lenses");
          const camera = await page.locator(".gear-body-pan").evaluate((el) => el.style.transform);
          for (const [id, name] of [["surveillance-earpiece", "监听耳机"], ["contact-lens", "记录隐形眼镜"]]) {
            if (angle === 0 && id === "contact-lens") {
              await page.waitForFunction(() => !document.querySelector(".gear-dossier"));
              await page.waitForFunction(() => document.querySelector(".gear-body-pan").getAnimations({ subtree: true }).length === 0);
              const eye = await stage.evaluate((el) => {
                const svg = el.querySelector(".gear-body-outlines"), point = svg.createSVGPoint();
                point.x = 16 + 249 / 8;
                point.y = 171 / 1234 * 100;
                let client = point.matrixTransform(svg.getScreenCTM());
                if (client.y < 90 || client.y > innerHeight - 20) {
                  window.scrollBy(0, client.y - innerHeight / 2);
                  client = point.matrixTransform(svg.getScreenCTM());
                }
                return { x: client.x, y: client.y, equipment: document.elementFromPoint(client.x, client.y)?.getAttribute("data-equipment") };
              });
              assert.equal(eye.equipment, "contact-lens", "click the actual eye aperture, not the nose between the two paths");
              await page.mouse.click(eye.x, eye.y);
            } else {
              await stage.locator(`[data-equipment="${id}"]`).click();
            }
            assert.match(await page.locator(".gear-focus-card").textContent(), new RegExp(name));
            assert.equal(await page.locator(".gear-body-pan").evaluate((el) => el.style.transform), camera, "switching head equipment keeps the same camera");
            assert.equal(await page.locator(".gear-dossier").count(), 0);
            await archiveEntry.click();
            assert.equal(await page.locator(".gear-dossier h2").textContent(), name);
            await page.getByRole("button", { name: "返回人物", exact: true }).click();
            assert.equal(await headDetails.count(), 2);
          }
          await page.getByRole("button", { name: "返回全景", exact: true }).click();
          assert.equal(await headDetails.count(), 0, "head instruments picked in the close-up keep the armour layer");
          await page.waitForFunction(() => document.activeElement?.getAttribute("data-equipment") === "cowl");
          await page.waitForFunction(() => document.querySelector(".gear-body-pan").getAnimations({ subtree: true }).length === 0);
          await pickSuitLayer(page, "kit");
          const hand = stage.locator('[data-equipment="finger-taser"]');
          const handBox = await hand.boundingBox(), bodyBox = await stage.boundingBox();
          assert.ok(handBox.x + handBox.width / 2 < bodyBox.x + bodyBox.width / 2, "right-hand tool follows anatomical right");
          await hand.scrollIntoViewIfNeeded();
          const handScroll = await page.evaluate(() => window.scrollY);
          await hand.click();
          await page.waitForTimeout(750);
          assert.equal(await page.evaluate(() => window.scrollY), handScroll, "right-hand focus does not jump to the tool section");
          assert.equal(await page.locator(".gear-focus-card strong").textContent(), "指部电击器");
          await archiveEntry.click();
          assert.match(await page.locator(".gear-dossier h2").textContent(), /指部电击器/);
          await page.getByRole("button", { name: "返回人物", exact: true }).click();
          await page.getByRole("button", { name: "返回全景", exact: true }).click();
        }
        await page.getByRole("button", { name: "上一视角", exact: true }).click();
        await page.waitForFunction(() => document.querySelector(".gear-body-stage")?.dataset.dimmed === "false");
        await page.waitForFunction(() => document.querySelector(".gear-body-pan").getAnimations({ subtree: true }).length === 0);
        await pickSuitLayer(page, "armor");
        await stage.scrollIntoViewIfNeeded();
        const stageBounds = await stage.boundingBox();
        const controlsBounds = await page.locator(".gear-view-controls").boundingBox();
        assert.ok(controlsBounds.y >= stageBounds.y + stageBounds.height, "angle controls stay below the figure");
        await page.evaluate(() => {
          window.gearAngles = [];
          new MutationObserver(() => window.gearAngles.push(document.querySelector(".gear-body-stage").dataset.view))
            .observe(document.querySelector(".gear-body-stage"), { attributes: true, attributeFilter: ["data-view"] });
        });
        const chest = await blade.boundingBox();
        await page.mouse.move(chest.x + chest.width / 2, chest.y + chest.height / 2);
        await page.mouse.down();
        await page.mouse.move(stageBounds.x + stageBounds.width * 0.03, chest.y + chest.height / 2, { steps: 12 });
        await page.mouse.up();
        await page.waitForFunction(() => document.querySelector(".gear-body-stage")?.dataset.view === "back" && document.querySelector(".gear-body-stage")?.dataset.dimmed === "false");
        assert.deepEqual(await page.evaluate(() => window.gearAngles), ["three-quarter", "side", "back"], "one drag visits every intermediate angle");
        assert.equal(await page.locator(".gear-focus-card, .gear-dossier").count(), 0, "dragging from equipment does not select it");
        await page.mouse.move(stageBounds.x + stageBounds.width * 0.12, stageBounds.y + stageBounds.height * 0.5);
        await page.mouse.down();
        await page.mouse.move(stageBounds.x + stageBounds.width * 0.9, stageBounds.y + stageBounds.height * 0.5, { steps: 12 });
        await page.mouse.up();
        await page.waitForFunction(() => document.querySelector(".gear-body-stage")?.dataset.view === "front" && document.querySelector(".gear-body-stage")?.dataset.dimmed === "false");
        let scrollY = await page.evaluate(() => window.scrollY);
        await blade.click({ position: await insidePoint(blade) });
        const dossier = page.locator(".gear-dossier");
        const archive = page.getByRole("button", { name: "查看档案", exact: true });
        await archive.waitFor();
        await page.waitForTimeout(750);
        assert.equal(await dossier.count(), 0, "equipment stays in close-up until the reader opens its dossier");
        assert.equal(await page.locator(".gear-loadout").evaluate((el) => el.inert), false);
        const focusCard = await page.locator(".gear-focus-card").boundingBox();
        assert.ok(name === "desktop"
          ? focusCard.x >= stageBounds.x + stageBounds.width
          : focusCard.y >= stageBounds.y + stageBounds.height, "equipment prompt stays outside the figure");
        assert.equal(await page.evaluate(() => window.scrollY), scrollY, "focusing a hotspot keeps page position");
        await archive.scrollIntoViewIfNeeded();
        scrollY = await page.evaluate(() => window.scrollY);
        await archive.click();
        await dossier.waitFor();
        assert.equal(await page.locator(".gear-page .gear-dossier").count(), 1);
        assert.ok(await page.locator(".gear-loadout").evaluate((el) => el.inert));
        assert.equal(await dossier.evaluate((el) => Boolean(el.closest("[inert]"))), false);
        assert.equal(
          await page.evaluate(() => window.scrollY),
          scrollY,
          "opening a hotspot keeps page position",
        );
        assert.equal(await stage.getAttribute("data-focused"), "true");
        assert.match(page.url(), /#chest-blade$/);
        const attachments = dossier.locator(".gear-attachment");
        assert.equal(await attachments.count(), 2);
        assert.match(await attachments.nth(0).locator(".gear-sheet-page img").getAttribute("src"), /dossier-chest-blade-photo/);
        await attachments.nth(1).locator(".gear-sheet-page img").evaluate((img) => { img.loading = "eager"; return img.decode(); });
        assert.match(await dossier.locator(".gear-sheet-note").textContent(), /磁吸/);
        assert.match(await dossier.locator(".gear-sheet-note").evaluate((el) => getComputedStyle(el).fontFamily), /SV Note/, "the slip is handwritten");
        const paper = dossier.getByRole("button", { name: "放大说明纸条", exact: true });
        const note = await paper.boundingBox();
        const cover = await dossier.locator(".gear-sheet-cover").boundingBox();
        assert.ok(note.y <= cover.y + 1 && note.height >= cover.height - 1, "the slip fully covers the English note");
        assert.equal(await dossier.locator(".gear-sheet-mobile-note").count(), 0);
        await page.waitForFunction(() => getComputedStyle(document.querySelector(".gear-dossier")).transform === "none");
        await paper.scrollIntoViewIfNeeded();
        const recordScroll = await dossier.evaluate((el) => el.scrollTop);
        await paper.click();
        const reading = page.getByRole("dialog", { name: "装备说明", exact: true });
        await reading.waitFor();
        assert.match(await reading.locator("p").textContent(), /磁吸/);
        assert.ok(await reading.locator("p").evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 16));
        await page.keyboard.press("Tab");
        assert.ok(await reading.evaluate((el) => el.contains(document.activeElement)));
        await page.keyboard.press("Escape");
        await reading.waitFor({ state: "hidden" });
        await page.waitForFunction(el => el === document.activeElement, await paper.elementHandle());
        assert.ok(await paper.evaluate((el) => el === document.activeElement));
        assert.equal(await dossier.evaluate((el) => el.scrollTop), recordScroll);
        assert.ok(await dossier.isVisible(), "closing the paper returns to the art-book page");
        await paper.click();
        await reading.getByRole("button", { name: "收起说明纸条", exact: true }).click();
        await reading.waitFor({ state: "hidden" });
        await dossier.getByRole("button", { name: "查看原图 · 设定集图 · 胸前刀的折叠与握持研究", exact: true }).click();
        const original = page.getByRole("dialog", { name: "设定集图 · 胸前刀的折叠与握持研究", exact: true });
        await original.waitFor();
        await page.waitForFunction(() => getComputedStyle(document.querySelector(".gear-dossier")).transform === "none");
        const originalBounds = await original.boundingBox();
        assert.ok(Math.abs(originalBounds.x) < 1 && Math.abs(originalBounds.y) < 1);
        assert.ok(Math.abs(originalBounds.width - viewport.width) < 1, "original lightbox fills viewport width");
        assert.ok(Math.abs(originalBounds.height - viewport.height) < 1, "original lightbox fills viewport height");
        assert.equal(await page.locator('[role="dialog"]').count(), 2, "the underlying record remains mounted");
        assert.equal(await page.getByRole("dialog").count(), 1, "only the top lightbox is exposed to assistive technology");
        await page.waitForFunction(el => el === document.activeElement, await original.getByRole("button", { name: "关闭", exact: true }).elementHandle());
        assert.equal(await original.getByRole("button", { name: "关闭", exact: true }).evaluate(el => el === document.activeElement), true);
        for (const key of ["Tab", "Shift+Tab"]) {
          await page.keyboard.press(key);
          assert.ok(await original.evaluate(el => el.contains(document.activeElement)));
        }
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.querySelectorAll('[role="dialog"]').length === 1);
        assert.ok(await dossier.isVisible(), "closing the original returns to the record");
        await page.waitForFunction(() => document.activeElement?.classList.contains("gear-sheet-enlarge"));
        await dossier.getByRole("button", { name: "返回人物", exact: true }).click();
        await dossier.waitFor({ state: "hidden" });
        assert.equal(
          await stage.getAttribute("data-focused"),
          "true",
          "record close preserves the camera",
        );
        await page.waitForFunction(el => el === document.activeElement, await archive.elementHandle());
        assert.ok(await archive.evaluate((el) => el === document.activeElement), "focus returns to the dossier opener");
        assert.equal(
          await page.evaluate(() => window.scrollY),
          scrollY,
          "closing keeps page position",
        );
        assert.equal(await page.locator(".gear-loadout").evaluate((el) => el.inert), false);
        assert.equal(await page.evaluate(() => document.body.style.overflow), "");
        await page.getByRole("button", { name: "返回全景", exact: true }).click();
        await blade.click({ position: await insidePoint(blade) });
        await page.waitForFunction(() => document.querySelector(".gear-body-stage")?.dataset.focused === "true");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(450);
        assert.equal(await dossier.count(), 0, "Escape returns from the close-up without opening a record");
        assert.equal(await stage.getAttribute("data-focused"), "false");
        for (let angle = 1; angle <= 3; angle++) {
          await page.getByRole("button", { name: "下一视角", exact: true }).click();
          await page.waitForFunction(
            (view) => document.querySelector(".gear-body-stage")?.dataset.view === view && document.querySelector(".gear-body-stage")?.dataset.dimmed === "false",
            ["three-quarter", "side", "back"][angle - 1],
          );
        }
        await pickSuitLayer(page, "kit");
        const light = stage.locator('[data-equipment="light-flare"]');
        await light.click();
        await archive.click();
        await dossier.waitFor();
        assert.match(await dossier.locator("h2").textContent(), /照明/);
        await page.keyboard.press("Escape");
        await dossier.waitFor({ state: "hidden" });
        assert.match(await page.locator(".gear-turntable-image").getAttribute("alt"), /背面/);
        assert.match(
          await page.locator(".gear-turntable-image").getAttribute("src"),
          /turntable-armor/,
        );
        await page.goBack();
        await dossier.waitFor();
        assert.match(await dossier.locator("h2").textContent(), /胸前/);
        await page.keyboard.press("Escape");
        await page.getByRole("button", { name: "Switch to English", exact: true }).click();
        await page.goto(`${base}/gear#chest-blade`, { waitUntil: "networkidle" });
        await dossier.waitFor();
        assert.match(await dossier.locator(".gear-sheet-note").textContent(), /Magnets/);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
          ),
        );
        const ids = await page
          .locator("[id]")
          .evaluateAll((elements) => elements.map((el) => el.id));
        assert.equal(new Set(ids).size, ids.length, "record and portable-tool IDs stay unique");
        assert.deepEqual(errors, []);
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
      assert.equal(await reduced.locator(".gear-rotation-hint").getAttribute("data-intro"), "false");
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
