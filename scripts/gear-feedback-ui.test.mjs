import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";
import { enterCaveArea, pauseGearClock } from "./lib/gear-ui-harness.mjs";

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
const base = "http://127.0.0.1:4201";
test(
  "gear feedback preserves selection intent and returns to the same equipment",
  { timeout: 120000 },
  async (t) => {
    const server = spawn(
      "npx",
      ["vite", "dev", "--host", "127.0.0.1", "--port", "4201", "--strictPort"],
      { cwd: root, stdio: "pipe", detached: true, env: { ...process.env, BROWSER: "none" } },
    );
    let log = "",
      browser;
    for (const stream of [server.stdout, server.stderr])
      stream.on("data", (chunk) => {
        log = (log + chunk).slice(-4000);
      });
    t.after(async () => {
      await browser?.close();
      try {
        process.kill(-server.pid, "SIGKILL");
      } catch {
        server.kill("SIGKILL");
      }
    });
    let ready = false;
    for (let i = 0; i < 120; i++) {
      if (server.exitCode !== null) throw new Error(log);
      try {
        ready = (await fetch(base)).ok;
      } catch { /* not ready yet */ }
      if (ready) break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    assert.ok(ready, log);
    browser = await chromium.launch({ headless: true });
    for (const [width, height, locale, motion] of [
      [1280, 720, "zh", "no-preference"],
      [390, 844, "zh", "no-preference"],
      [320, 568, "en", "no-preference"],
      [390, 844, "en", "reduce"],
    ]) {
      await t.test(
        `${width}px ${locale} ${motion}: cancel confirmation, open and retract dossier`,
        async () => {
          const page = waitForHydrationOnGoto(await browser.newPage({
            viewport: { width, height },
            reducedMotion: motion,
          }));
          await page.clock.install();
          page.setDefaultTimeout(10000);
          await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
            route.abort(),
          );
          await page.addInitScript(
            (locale) =>
              localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 })),
            locale,
          );
          await page.goto(`${base}/gear#batcave`, { waitUntil: "networkidle" });
          // The Bruce Wayne outline is the trigger once the wheel has locked on to it.
          const bodyEntry = page.locator('[data-cave-area="body"]');
          await page.locator(".gear-cave-catalog").click();
          await page
            .locator(".gear-cave-wheel")
            .getByRole("option", { name: locale === "zh" ? "布鲁斯·韦恩" : "Bruce Wayne", exact: true })
            .click();
          await page.waitForFunction(() => document.activeElement?.hasAttribute("data-cave-area"));
          await page.keyboard.press("Enter");
          if (motion !== "reduce") {
            await page.locator('[data-form-choice="drifter-kit"]').focus();
            await page.keyboard.press("Enter");
            await page.waitForFunction(
              () =>
                document.querySelector('[data-form-choice="drifter-kit"]')?.getBoundingClientRect()
                  .width >
                innerWidth * 0.6,
            );
            await page.keyboard.press("Escape");
            await page.locator(".gear-form-picker").waitFor({ state: "detached" });
            await page.waitForTimeout(520);
            assert.match(page.url(), /#batcave$/);
            assert.ok(
              await bodyEntry.evaluate((el) => el === document.activeElement),
              "cancel returns focus and never commits later",
            );
            await bodyEntry.click();
          }
          await page.locator('[data-form-choice="suit"]').focus();
          await page.keyboard.press("Enter");
          await page.locator(".gear-form-picker").waitFor({ state: "detached" });
          assert.match(page.url(), /#batsuit-look$/);
          const stage = page.locator(".gear-body-stage");
          assert.ok(await stage.evaluate((el) => el === document.activeElement));
          await page.locator('.gear-suit-layers [data-suit-layer="armor"]').click();
          const blade = stage.locator('[data-equipment="chest-blade"]');
          await blade.click({ position: await insidePoint(blade) });
          const archive = page.locator(".gear-focus-card button");
          await archive.waitFor();
          assert.equal(
            await page.locator(".gear-dossier").count(),
            0,
            "locking equipment does not open the dossier",
          );
          await archive.click();
          const dossier = page.locator(".gear-dossier");
          await dossier.waitFor();
          const stageView = await stage.getAttribute("data-view");
          const scroll = await page.evaluate(() => scrollY);
          if (motion !== "reduce") {
            // Hold the real exit animation and its fallback timer while checking keyboard isolation.
            // Otherwise separate protocol calls can observe opposite sides of the 240ms transition.
            await pauseGearClock(page);
            await dossier.locator(".gear-sheet-enlarge").first().focus();
            await dossier.evaluate(el => {
              const holder = el.parentElement;
              window.__fileExitAnimations = null;
              const observer = new MutationObserver(() => {
                if (holder.dataset.closing !== "true") return;
                window.__fileExitAnimations = holder.getAnimations({ subtree: true }).filter(animation => animation.effect?.getTiming().iterations !== Infinity);
                window.__fileExitAnimations.forEach(animation => animation.pause());
                observer.disconnect();
              });
              observer.observe(holder, { attributes: true, attributeFilter: ["data-closing"] });
            });
            await page.keyboard.press("Escape");
            await page.waitForFunction(() => window.__fileExitAnimations !== null);
            assert.equal(await dossier.locator("..").getAttribute("data-closing"), "true");
            assert.ok(
              await page.locator(".gear-loadout").evaluate((el) => el.inert),
              "background stays inert while the file retracts",
            );
            await page.keyboard.press("Enter");
            await page.keyboard.press("Escape");
            assert.equal(await dossier.locator("..").getAttribute("data-closing"), "true", "covered keys cannot finish or reopen the held exit");
            await page.evaluate(() => window.__fileExitAnimations.forEach(animation => animation.play()));
            await page.clock.resume();
          } else {
            assert.equal(
              await dossier.evaluate((el) => getComputedStyle(el).animationName),
              "none",
            );
            await page.keyboard.press("Escape");
          }
          await dossier.waitFor({ state: "detached" });
          assert.equal(
            await page.getByRole("dialog").count(),
            0,
            "closing cannot open a new image layer",
          );
          assert.equal(
            await stage.getAttribute("data-focused"),
            "true",
            "repeated Escape does not also leave the close-up",
          );
          assert.equal(await stage.getAttribute("data-view"), stageView);
          assert.ok(await archive.evaluate((el) => el === document.activeElement));
          assert.equal(await page.evaluate(() => scrollY), scroll);
          assert.equal(await page.locator(".gear-loadout").evaluate((el) => el.inert), false);
          assert.equal(await page.evaluate(() => document.body.style.overflow), "");
          await archive.click();
          await dossier.waitFor();
          await page.waitForFunction(
            () => getComputedStyle(document.querySelector(".gear-dossier")).transform === "none",
          );
          const note = dossier.locator(".gear-sheet-note");
          await note.scrollIntoViewIfNeeded();
          await note.click();
          const reading = page.locator(".gear-sheet-reading");
          await reading.waitFor();
          await page.keyboard.press("Escape");
          if (motion !== "reduce") await page.keyboard.press("Escape");
          await reading.waitFor({ state: "hidden" });
          assert.ok(await dossier.isVisible(), "retracting the paper preserves the dossier");
          assert.ok(await note.evaluate((el) => el === document.activeElement));
          if (width === 1280) {
            await page.addStyleTag({
              content: ".gear-sheet-reading { animation: none !important; }",
            });
            await note.click();
            await reading.waitFor();
            await reading.locator("button").click();
            await reading.waitFor({ state: "hidden" });
            assert.ok(
              await note.evaluate((el) => el === document.activeElement),
              "paper fallback also returns focus",
            );
          }
          await dossier.locator(".gear-dossier-close").click();
          await dossier.waitFor({ state: "detached" });
          assert.ok(await archive.evaluate((el) => el === document.activeElement));
          assert.ok(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          );
          await page.close();
        },
      );
    }
    await t.test(
      "both motorcycle forms commit once, and missing animation events cannot strand a selection or dossier",
      async () => {
        const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1280, height: 720 } }));
        page.setDefaultTimeout(10000);
        await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
        await page.goto(`${base}/gear#batcave`, { waitUntil: "networkidle" });
        await page.addStyleTag({
          content: ".gear-form-choices > button, .gear-dossier { animation: none !important; }",
        });
        for (const [id, hash] of [
          ["batcycle", "batcycle-look"],
          ["drifter", "drifter-bike-look"],
        ]) {
          await enterCaveArea(page, "摩托");
          // The bay opens on the two-bike comparison; inspecting a bike is one more history entry.
          await page.locator('[data-form-view="compare"]').waitFor({ timeout: 30000 });
          const historyLength = await page.evaluate(() => history.length);
          const inspect = page.getByRole("button", { name: `细看 ${id === "batcycle" ? "蝙蝠机车" : "流浪者机车"}`, exact: true });
          await inspect.focus();
          await page.keyboard.press("Enter");
          await page.keyboard.press("Enter");
          await page.locator('[data-form-view="compare"]').waitFor({ state: "detached" });
          assert.ok(page.url().endsWith(`#${hash}`));
          assert.equal(
            await page.evaluate(() => history.length),
            historyLength + 1,
            "rapid confirmation records exactly one navigation",
          );
          const form = page.locator(`[data-form-view="${id}"]`);
          await form.locator(".gear-form-dossier").click();
          await page.locator(".gear-dossier").waitFor();
          await page.locator(".gear-dossier-close").click();
          await page.locator(".gear-dossier").waitFor({ state: "detached" });
          assert.ok(
            await form
              .locator(".gear-form-dossier")
              .evaluate((el) => el === document.activeElement),
          );
          await form.getByRole("button", { name: "返回机车对照", exact: true }).click();
          await page.locator('[data-form-view="compare"]').getByRole("button", { name: "返回蝙蝠洞", exact: true }).click();
        }
        await page.goto(`${base}/gear#corvette`, { waitUntil: "networkidle" });
        await page
          .locator(".gear-dossier h2")
          .getByText("雪佛兰 Corvette Sting Ray", { exact: true })
          .waitFor();
        await page.goto(`${base}/gear#signal`, { waitUntil: "networkidle" });
        await page.locator(".gear-dossier h2").getByText("蝙蝠信号灯", { exact: true }).waitFor();
        await page.keyboard.press("Escape");
        await page.goBack();
        await page
          .locator(".gear-dossier h2")
          .getByText("雪佛兰 Corvette Sting Ray", { exact: true })
          .waitFor();
        await page.waitForTimeout(360);
        assert.equal(
          await page.locator(".gear-dossier").locator("..").getAttribute("data-closing"),
          "false",
          "history opens the previous file without inheriting a pending close",
        );
        await page.close();
      },
    );
  },
);
