import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createJiti } from "jiti";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@": join(root, "src") } });
const { TESTS, EMPTY_PROGRESS, normalizeAnswer } = jiti(join(root, "src/lib/rataalada.ts"));
const base = "http://127.0.0.1:4191";
const storageKey = "sv-rataalada-v2";

async function focused(locator) {
  try {
    await locator.page().waitForFunction(el => el === document.activeElement, await locator.elementHandle({ timeout: 5000 }), { timeout: 5000 });
  } catch (error) {
    const active = await locator.page().evaluate(() => document.activeElement?.outerHTML.slice(0, 500));
    throw new Error(`Expected focus on ${locator}; actual active element: ${active}`, { cause: error });
  }
}

async function focusLoop(page, dialog) {
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press(key);
      assert.equal(await dialog.evaluate(el => el.contains(document.activeElement)), true, `${key} remains in the active dialog`);
    }
  }
}

async function seedProgress(page, progress, locale = "zh") {
  await page.addInitScript(({ key, progress, locale }) => {
    localStorage.setItem(key, JSON.stringify(progress));
    localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 }));
  }, { key: storageKey, progress, locale });
}

async function stored(page) {
  return page.evaluate(key => localStorage.getItem(key), storageKey);
}

async function swipe(image) {
  await image.evaluate(el => {
    for (const [type, property, clientX] of [["touchstart", "touches", 250], ["touchend", "changedTouches", 100]]) {
      const event = new Event(type, { bubbles: true });
      Object.defineProperty(event, property, { value: [{ clientX }] });
      el.dispatchEvent(event);
    }
  });
}

test("modal focus, layered dismissal, and terminal keyboard isolation", { timeout: 180000 }, async t => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4191", "--strictPort"], {
    cwd: root, stdio: "pipe", detached: true, env: { ...process.env, BROWSER: "none" },
  });
  let startupLog = "";
  for (const stream of [server.stdout, server.stderr]) {
    stream.on("data", chunk => { startupLog = (startupLog + chunk).slice(-4000); });
  }
  let browser;
  t.after(async () => {
    await browser?.close();
    if (server.pid) {
      try { process.kill(-server.pid, "SIGKILL"); }
      catch { server.kill("SIGKILL"); }
    }
  });
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(`Preview exited: ${startupLog}`);
    if (startupLog.includes(`Local:   ${base}/`)) {
      try { ready = (await fetch(base)).ok; } catch { /* Vite is starting. */ }
    }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, `local preview starts: ${startupLog}`);
  browser = await chromium.launch({ headless: true });
  const newPage = async options => {
    const page = await browser.newPage(options);
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    page.setDefaultTimeout(10000);
    return page;
  };

  await t.test("gallery keyboard focus returns to the original image without moving the page", async () => {
    const page = await newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    await page.goto(`${base}/gallery`, { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: /^查看大图：/ }).first();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    const scroll = await page.evaluate(() => scrollY);
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    const close = dialog.getByRole("button", { name: "关闭", exact: true });
    await focused(close);
    assert.ok(await dialog.getAttribute("aria-label"), "dialog has an accessible name");
    assert.equal(await page.locator("main").evaluate(el => Boolean(el.closest('[aria-hidden="true"]'))), true);
    await focusLoop(page, dialog);
    await close.focus();
    const image = dialog.locator("img");
    const original = await image.getAttribute("src");
    await page.keyboard.press("Control+d");
    assert.equal(await image.getAttribute("src"), original, "modifier shortcuts do not switch images");
    await page.keyboard.press("D");
    await page.waitForFunction(src => document.querySelector('[role="dialog"] img')?.getAttribute("src") !== src, original);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    await focused(trigger);
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - scroll) < 2, "closing preserves the reading position");
    assert.equal(await page.locator("main").getAttribute("aria-hidden"), null);
    await page.close();
  });

  for (const width of [390, 320]) {
    await t.test(`mobile ${width}px keeps close visible and distinguishes zoomed pan from image swipe`, async () => {
      const page = await newPage({ viewport: { width, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
      await page.goto(`${base}/gallery`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: /^查看大图：/ }).first().click();
      const dialog = page.getByRole("dialog");
      const close = dialog.getByRole("button", { name: "关闭", exact: true });
      await focused(close);
      const bounds = await close.boundingBox();
      assert.ok(bounds.width >= 44 && bounds.height >= 44 && bounds.x >= 0 && bounds.x + bounds.width <= width, "44px close fits on screen");
      await focusLoop(page, dialog);
      const image = dialog.locator("img");
      const original = await image.getAttribute("src");
      await dialog.getByRole("button", { name: "放大查看", exact: true }).click();
      await swipe(image);
      assert.equal(await image.getAttribute("src"), original, "zoomed pan does not change the image");
      await dialog.getByRole("button", { name: "还原原始大小", exact: true }).click();
      await swipe(image);
      await page.waitForFunction(src => document.querySelector('[role="dialog"] img')?.getAttribute("src") !== src, original);
      await close.click();
      await dialog.waitFor({ state: "detached" });
      await page.close();
    });
  }

  await t.test("homepage video dialog is named, traps focus and restores its trigger on escape and backdrop click", async () => {
    const page = await newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    // Isolate local modal behavior from the external video service.
    await page.route("https://player.bilibili.com/**", route => route.fulfill({ contentType: "text/html", body: '<button type="button">Player control</button>' }));
    await page.goto(base, { waitUntil: "networkidle" });
    const trigger = page.locator("button.archive-image-entry").first();
    await trigger.click();
    const dialog = page.getByRole("dialog");
    const close = dialog.getByRole("button", { name: "关闭视频", exact: true });
    await focused(close);
    assert.ok(await dialog.getAttribute("aria-label"));
    await focusLoop(page, dialog);
    await close.focus();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    await focused(trigger);
    await trigger.click();
    await focused(close);
    await dialog.click({ position: { x: 4, y: 4 } });
    await dialog.waitFor({ state: "detached" });
    await focused(trigger);
    await page.close();
  });

  await t.test("cipher panel prevents Y/N answers and delayed CLI focus, then resumes keyboard play", async () => {
    const page = await newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await page.goto(`${base}/rataalada`, { waitUntil: "networkidle" });
    await page.locator('.crt-shell button').filter({ hasText: "CLI MODE" }).click();
    const trigger = page.getByRole("button", { name: "密码本 [A-Z]", exact: true });
    await trigger.click();
    const panel = page.getByRole("dialog", { name: "档案与密码本", exact: true });
    await focused(panel.getByRole("button", { name: "关闭", exact: true }));
    await focusLoop(page, panel);
    const before = await stored(page);
    for (const key of ["y", "n", "a", "b", "1", "2"]) await page.keyboard.press(key);
    assert.equal(await stored(page), before, "covered terminal does not start or answer a puzzle");
    assert.equal(await panel.evaluate(el => el.contains(document.activeElement)), true, "terminal does not steal focus");
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
    await focused(trigger);
    await page.keyboard.press("y");
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key) || "null")?.started, storageKey);
    await page.close();
  });

  await t.test("nested file lightbox closes before its panel and A/D never answer the covered riddle", async () => {
    const page = await newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const progress = { ...EMPTY_PROGRESS, started: true, solved: TESTS[0].riddles.map(riddle => riddle.id), lounge: true };
    await seedProgress(page, progress, "en");
    await page.goto(`${base}/rataalada`, { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: /^Files \(/ });
    await trigger.click();
    const panel = page.getByRole("dialog", { name: "Files & Cipher Key", exact: true });
    await focused(panel.getByRole("button", { name: "Close", exact: true }));
    const file = panel.getByRole("button", { name: /^View / }).first();
    await file.click();
    const lightbox = page.getByRole("dialog");
    await focused(lightbox.getByRole("button", { name: "Close", exact: true }));
    assert.equal(await page.locator('[role="dialog"]').count(), 2, "panel remains underneath the lightbox");
    const before = await stored(page);
    const transcript = await page.locator('.crt-shell').textContent();
    await focusLoop(page, lightbox);
    for (const key of ["d", "a", "1", "2", "3", "4", "y", "n"]) await page.keyboard.press(key);
    assert.equal(await stored(page), before);
    assert.equal(await page.locator('.crt-shell').textContent(), transcript, "lightbox shortcuts leave the terminal transcript unchanged");
    await page.keyboard.press("Escape");
    await focused(file);
    assert.equal(await page.locator('[role="dialog"]').count(), 1, "first Escape only closes the lightbox");
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
    await focused(trigger);
    const riddle = TESTS[1].riddles[0];
    const correct = riddle.options.find(option => riddle.answers.includes(normalizeAnswer(option.value)));
    await page.keyboard.press(correct.key.toLowerCase());
    await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key) || "null")?.solved.includes(id), { key: storageKey, id: riddle.id });
    await page.close();
  });

  await t.test("CLI OPEN creates two layers without stealing focus and returns to the command input", async () => {
    const page = await newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    const progress = { ...EMPTY_PROGRESS, started: true, solved: TESTS[0].riddles.map(riddle => riddle.id), lounge: true };
    await seedProgress(page, progress);
    await page.goto(`${base}/rataalada`, { waitUntil: "networkidle" });
    await page.locator('.crt-shell button').filter({ hasText: "CLI MODE" }).click();
    const input = page.locator('.crt-shell input');
    await input.fill(`OPEN ${TESTS[0].stills[0].file}`);
    await input.press("Enter");
    await page.waitForFunction(() => document.querySelectorAll('[role="dialog"]').length === 2);
    await focused(page.getByRole("dialog").getByRole("button", { name: "关闭", exact: true }));
    await page.keyboard.press("Escape");
    const panel = page.getByRole("dialog", { name: "档案与密码本", exact: true });
    await focused(panel.getByRole("button", { name: "关闭", exact: true }));
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
    await focused(input);
    assert.equal(await stored(page), JSON.stringify(progress), "opening an existing file does not alter puzzle progress");
    await page.close();
  });
});
