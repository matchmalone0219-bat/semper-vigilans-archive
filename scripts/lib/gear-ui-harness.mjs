// Shared harness for the /gear UI tests: starts a private Vite dev server on the given port and one headless
// Chromium, and holds the helpers the gear test files share (cave areas, suit layers, the form picker).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { waitForHydrationOnGoto, waitForLayoutMotion } from "../ui-test-helpers.mjs";

// Clicks a point that actually belongs to the element: the emblem's bounding-box centre is chest armour.
export const insidePoint = (locator) => locator.evaluate(async (el) => {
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



// Picks an area from the catalogue wheel: the camera flies to it and locks on, and Enter goes in.
// The suit stage peels by layer; only the current layer's parts are on the figure.
export const pickSuitLayer = (page, id) => page.locator(`.gear-suit-layers [data-suit-layer="${id}"]`).click();
export async function pickCaveArea(page, name) {
  await page.locator(".gear-cave-catalog").click();
  const wheel = page.locator(".gear-cave-wheel"), option = wheel.getByRole("option", { name, exact: true });
  const id = (await option.getAttribute("id")).replace("cave-wheel-", "");
  await option.click();
  await wheel.waitFor({ state: "detached" });
  await page.waitForFunction(id => document.activeElement?.getAttribute("data-cave-area") === id && document.querySelector(".gear-cave-scene")?.dataset.locked === id, id);
  await page.evaluate(() => new Promise((done) => {
    const port = document.querySelector(".gear-cave-viewport");
    let last = -1, still = 0;
    (function settle() {
      if (port.scrollLeft === last) still++; else still = 0;
      last = port.scrollLeft;
      if (still > 4) done(); else requestAnimationFrame(settle);
    })();
  }));
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-cave-area")), id, "the chosen area retains keyboard focus after panorama scrolling");
}
export async function enterCaveArea(page, name) {
  await pickCaveArea(page, name);
  await page.keyboard.press("Enter");
}

export async function assertFullScreenPicker(page, viewport) {
  const picker = page.locator(".gear-form-picker");
  await picker.waitFor({ state: "visible" });
  await waitForLayoutMotion(picker);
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

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// Sample a short animation with the browser clock paused. Jump over elapsed time, then render
// two frames so React's new engine state reaches the actual Three camera/materials.
export async function pauseGearClock(page) {
  // GPU work may hold up the next protocol call for seconds. Pause before starting the
  // gesture, with a future target that cannot expire during a slow rendered frame.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60000));
}

export async function renderGearAfter(page, ms) {
  await page.clock.fastForward(ms);
  await page.clock.runFor(32);
}

// Start through real keyboard input, with the same clock protocol for audio and rendering checks.
export async function igniteGearEngine(page, { settleToIdle = false } = {}) {
  await pauseGearClock(page);
  await page.locator(".gear-batmobile-ignite").focus();
  await page.keyboard.down("Space");
  try {
    await page.waitForFunction(() => document.querySelector(".gear-batmobile-interior")?.dataset.enginePhase === "cranking");
    await renderGearAfter(page, 1400);
    await page.locator(".gear-batmobile-throttle").waitFor();
    if (settleToIdle) {
      await renderGearAfter(page, 1200);
      await page.waitForFunction(() => document.querySelector(".gear-batmobile-interior")?.dataset.enginePhase === "idle");
    }
  } catch (error) {
    const state = await page.evaluate(() => ({
      phase: document.querySelector(".gear-batmobile-interior")?.dataset.enginePhase,
      mode: document.querySelector(".gear-batmobile")?.dataset.mode,
      detail: document.querySelector("[data-detail]")?.dataset.detail,
      focus: document.activeElement?.outerHTML.slice(0, 300),
    })).catch(() => null);
    throw new Error(`Ignition did not complete: ${JSON.stringify(state)}`, { cause: error });
  } finally {
    await page.keyboard.up("Space");
    await page.clock.resume();
  }
}

// Starts the preview for one test file and closes it (server and browser) when that test ends.
export async function startGearPreview(t, port) {
  const base = `http://127.0.0.1:${port}`;
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", String(port)], {
    cwd: root,
    stdio: "pipe",
    detached: true,
    env: { ...process.env, BROWSER: "none" },
  });
  let log = "";
  for (const stream of [server.stdout, server.stderr]) stream.on("data", data => { log = (log + data).slice(-4000); });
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
  assert.ok(ready, `local gear preview starts\n${log}`);
  browser = await chromium.launch({ headless: true });
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async options => waitForHydrationOnGoto(await newPage(options));
  return { base, browser };
}
