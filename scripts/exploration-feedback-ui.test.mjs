import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4202";
async function settledImage(page) {
  await page.waitForFunction(() => {
    const image = document.querySelector(".gallery-lightbox-image");
    return image?.naturalWidth && image.getAnimations().length === 0 && !image.closest('[data-loading="true"]');
  });
}
async function focusIs(locator) {
  await locator.page().waitForFunction(el => el === document.activeElement, await locator.elementHandle());
}
async function openGallery(page, n = 0, waitUntil = "networkidle") {
  await page.goto(`${base}/gallery`, { waitUntil });
  const trigger = page.getByRole("button", { name: /^(查看大图：|View image:)/ }).nth(n);
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  const scroll = await page.evaluate(() => scrollY);
  await page.keyboard.press("Enter");
  await settledImage(page);
  return { trigger, scroll, dialog: page.getByRole("dialog") };
}

test("relationship selection and gallery feedback", { timeout: 180000 }, async t => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4202", "--strictPort"], {
    cwd: root, stdio: "pipe", detached: true, env: { ...process.env, BROWSER: "none" },
  });
  let log = "", browser;
  for (const stream of [server.stdout, server.stderr]) stream.on("data", chunk => { log = (log + chunk).slice(-4000); });
  t.after(async () => {
    await browser?.close();
    if (server.pid) { try { process.kill(-server.pid, "SIGKILL"); } catch { server.kill("SIGKILL"); } }
  });
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(log);
    if (log.includes(`Local:   ${base}/`)) { try { ready = (await fetch(base)).ok; } catch { /* Startup. */ } }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, log);
  browser = await chromium.launch({ headless: true });
  const newPage = async (options = {}, locale = "zh") => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1280, height: 800 }, ...options }));
    page.setDefaultTimeout(10000);
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.addInitScript(locale => localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 })), locale);
    return page;
  };

  await t.test("rapid person selection keeps the latest dossier and original relationship semantics", async () => {
    const page = await newPage();
    await page.goto(`${base}/dossier#relations`, { waitUntil: "networkidle" });
    const lines = page.locator(".relation-edge-line");
    const semantics = await lines.evaluateAll(els => els.map(el => [el.getAttribute("stroke"), el.getAttribute("stroke-dasharray")]));
    for (const id of ["selina", "bruce", "edward"]) await page.locator(`[data-relation-select="${id}"]`).press("Enter");
    assert.equal(await page.locator('[data-relation-node][aria-pressed="true"]').getAttribute("data-relation-node"), "edward");
    assert.equal(await page.locator(".relation-person-detail").getAttribute("id"), "person-edward");
    const maskCount = await page.locator(".relation-link-mask").count();
    assert.equal(maskCount, 6, "all six current connections are revealed");
    assert.deepEqual(await lines.evaluateAll(els => els.map(el => [el.getAttribute("stroke"), el.getAttribute("stroke-dasharray")])), semantics);
    await page.waitForFunction(() => [...document.querySelectorAll(".relation-link-mask")].every(el => parseFloat(getComputedStyle(el).strokeDashoffset) === 0));
    assert.equal(await page.locator(".relation-person-detail").getAttribute("id"), "person-edward", "settling motion cannot restore an older choice");
    const node = page.locator('[data-relation-node="bruce"]');
    await node.focus();
    await page.keyboard.press("Space");
    await focusIs(node);
    assert.equal(await node.getAttribute("aria-pressed"), "true");
    await page.locator(".relation-person-detail ul button").first().press("Enter");
    await focusIs(page.locator(".relation-person-detail [data-relation-heading]"));
    assert.equal(await page.locator(".relation-person-detail").getAttribute("id"), "person-thomas");
    // Filtering and camera controls stay usable after repeated selections.
    await page.locator("#relations").getByRole("button", { name: /^宿敌 \(/ }).click();
    assert.ok(await page.locator('.relation-edge-line[stroke-dasharray="5 4"]').count() > 0);
    await page.locator("#relations").getByRole("button", { name: /^全部关系/ }).click();
    const camera = page.locator(".relation-camera");
    const before = await camera.getAttribute("style");
    await page.locator("#relations").getByRole("button", { name: "放大画布 (+)", exact: true }).click();
    await page.waitForFunction(before => document.querySelector(".relation-camera")?.getAttribute("style") !== before, before);
    assert.notEqual(await camera.getAttribute("style"), before);
    const focusedPerson = await page.locator(".relation-person-detail").getAttribute("id");
    const canvas = page.locator('[role="application"]');
    const bounds = await canvas.boundingBox();
    const position = await camera.getAttribute("style");
    const visibleY = Math.min(bounds.y + bounds.height - 50, 720);
    await page.mouse.move(bounds.x + 40, visibleY);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 100, visibleY + 20, { steps: 6 });
    await page.mouse.up();
    await page.waitForFunction(position => document.querySelector(".relation-camera")?.getAttribute("style") !== position, position);
    assert.notEqual(await camera.getAttribute("style"), position, "canvas still pans");
    assert.equal(await page.locator(".relation-person-detail").getAttribute("id"), focusedPerson);
    await page.close();
  });

  for (const [width, locale, reducedMotion] of [[390, "zh", "no-preference"], [320, "en", "reduce"]]) {
    await t.test(`relationship drawer ${width}px ${locale} transfers keyboard focus to the new person`, async () => {
      const page = await newPage({ viewport: { width, height: 844 }, reducedMotion, hasTouch: true }, locale);
      await page.goto(`${base}/dossier#relations`, { waitUntil: "networkidle" });
      await page.locator('[data-relation-select="bruce"]').press("Enter");
      const drawer = page.locator(".relation-mobile-detail");
      await drawer.getByRole("button").nth(1).press("Enter");
      await focusIs(page.locator(".relation-mobile-detail [data-relation-heading]"));
      assert.equal(await page.locator(".relation-person-detail").getAttribute("id"), "person-thomas");
      assert.ok(await page.locator(".relation-mobile-detail").isVisible());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (reducedMotion === "reduce") {
        assert.equal(await page.locator(".relation-link-mask").first().evaluate(el => getComputedStyle(el).animationName), "none");
        assert.equal(await page.locator(".relation-camera").evaluate(el => getComputedStyle(el).transitionDuration), "0s");
      }
      await page.close();
    });
  }

  await t.test("gallery expands from its source, changes direction, and retracts to the original trigger", async () => {
    const page = await newPage();
    await page.goto(`${base}/gallery`, { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: /^查看大图：/ }).nth(1);
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    const scroll = await page.evaluate(() => scrollY);
    // Capture the actual browser animations while exercising the UI, not a duplicate animation implementation.
    await page.evaluate(() => {
      window.recordedImageMotion = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function(frames, options) {
        if (this.matches(".gallery-lightbox-image")) window.recordedImageMotion.push(frames);
        return animate.call(this, frames, options);
      };
    });
    await trigger.press("Enter");
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    await settledImage(page);
    assert.match(await page.evaluate(() => window.recordedImageMotion[0][0].transform), /^translate\(.*scale\(/);
    await page.keyboard.press("D");
    await settledImage(page);
    assert.equal(await page.evaluate(() => window.recordedImageMotion.at(-1)[0].transform), "translateX(28px)");
    await page.keyboard.press("A");
    await settledImage(page);
    assert.equal(await page.evaluate(() => window.recordedImageMotion.at(-1)[0].transform), "translateX(-28px)");
    await dialog.getByRole("button", { name: "下一张", exact: true }).press("Enter");
    await dialog.getByRole("button", { name: "下一张", exact: true }).press("Enter");
    await settledImage(page);
    assert.equal(await dialog.locator("img").getAttribute("src"), "/media/rooftop.jpg");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.match(await page.evaluate(() => window.recordedImageMotion.at(-1)[1].transform), /^translate\(.*scale\(/);
    await focusIs(trigger);
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - scroll) < 2);
    await page.close();
  });

  await t.test("gallery closes during entry and cancelled exit motion cannot strand the modal", async () => {
    const page = await newPage();
    await page.goto(`${base}/gallery`, { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: /^查看大图：/ }).first();
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await focusIs(trigger);
    await page.keyboard.press("Enter");
    await settledImage(page);
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.querySelector(".gallery-lightbox-image")?.getAnimations().forEach(animation => animation.cancel()));
    await page.keyboard.press("Escape");
    await page.keyboard.press("Enter");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await focusIs(trigger);
    assert.equal(await page.getByRole("dialog").count(), 0);
    await page.close();
  });

  for (const [width, locale, reducedMotion] of [[1280, "zh", "no-preference"], [390, "zh", "no-preference"], [320, "en", "reduce"]]) {
    await t.test(`gallery detail zoom ${width}px ${locale} centers the clicked region and keeps controls reachable`, async () => {
      const page = await newPage({ viewport: { width, height: 844 }, reducedMotion, hasTouch: width < 600 }, locale);
      const { dialog } = await openGallery(page);
      const image = dialog.locator("img");
      const bounds = await image.boundingBox();
      await image.click({ position: { x: bounds.width * 0.75, y: bounds.height * 0.5 } });
      const stage = page.locator(".gallery-image-stage");
      assert.equal(await stage.getAttribute("data-zoomed"), "true");
      const pan = await stage.evaluate(el => ({ x: el.scrollLeft, max: el.scrollWidth - el.clientWidth }));
      assert.ok(pan.max > 0 && pan.x > pan.max / 2, "zoom aims towards the clicked right-hand detail");
      const original = await image.getAttribute("src");
      await image.evaluate(el => {
        for (const [type, property, x] of [["touchstart", "touches", 250], ["touchend", "changedTouches", 100]]) {
          const event = new Event(type, { bubbles: true });
          Object.defineProperty(event, property, { value: [{ clientX: x }] });
          el.dispatchEvent(event);
        }
      });
      assert.equal(await image.getAttribute("src"), original);
      const reset = dialog.getByRole("button", { name: locale === "zh" ? "还原原始大小" : "Reset zoom", exact: true });
      await reset.click();
      assert.equal(await stage.evaluate(el => el.scrollLeft), 0);
      const close = dialog.getByRole("button", { name: locale === "zh" ? "关闭" : "Close", exact: true });
      const closeBounds = await close.boundingBox();
      assert.ok(closeBounds.width >= 44 && closeBounds.x + closeBounds.width <= width);
      if (reducedMotion === "reduce") assert.equal(await image.evaluate(el => el.getAnimations().length), 0);
      await close.click();
      await dialog.waitFor({ state: "detached" });
      await page.close();
    });
  }

  await t.test("slow and failed images stay dismissible and a late load cannot override the latest selection", async () => {
    const page = await newPage();
    let release;
    const delayed = new Promise(resolve => { release = resolve; });
    await page.route("**/media/still-sunset.jpg", async route => { await delayed; await route.continue(); });
    await page.route("**/media/rooftop.jpg", route => route.abort());
    const { dialog } = await openGallery(page, 0, "domcontentloaded");
    await page.keyboard.press("D");
    await page.locator('.gallery-lightbox[data-loading="true"]').waitFor();
    assert.equal(await dialog.locator("img").evaluate(el => getComputedStyle(el).opacity), "0");
    await dialog.getByRole("button", { name: "放大查看", exact: true }).click();
    assert.equal(await page.locator(".gallery-image-stage").getAttribute("data-zoomed"), "false");
    await page.keyboard.press("D");
    await settledImage(page);
    release();
    assert.equal(await dialog.locator("img").getAttribute("src"), "/media/street.jpg");
    await page.keyboard.press("D");
    await dialog.getByRole("status").waitFor();
    assert.equal(await dialog.getByRole("status").innerText(), "图片暂时无法显示");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    await page.close();
  });
});
