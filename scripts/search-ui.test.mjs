import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";
import { createJiti } from "jiti";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, {
  alias: { "@": join(rootDir, "src") },
});
const { INTERVIEWS } = jiti(join(rootDir, "src/data/interviews.ts"));
const { BRUCE_JOURNALS } = jiti(join(rootDir, "src/lib/cases.ts"));

const PORT = 4179;
const BASE = `http://127.0.0.1:${PORT}`;

function waitForServer(url, timeoutMs = 30000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const res = await fetch(url, { redirect: "manual" });
        if (res.ok || (res.status >= 300 && res.status < 500)) {
          resolve(undefined);
          return;
        }
      } catch {
        /* still booting */
      }
      if (Date.now() - started > timeoutMs) {
        reject(new Error(`timed out waiting for ${url}`));
        return;
      }
      setTimeout(tick, 250);
    };
    tick();
  });
}

test("desktop, mobile, and keyboard search page", { timeout: 180000 }, async (t) => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", String(PORT)], {
    stdio: "pipe",
    detached: true,
    env: { ...process.env, BROWSER: "none" },
  });
  // Drain both pipes: a full Vite output buffer otherwise stalls the server.
  let serverLog = "";
  for (const stream of [server.stdout, server.stderr]) stream.on("data", data => { serverLog = (serverLog + data).slice(-4000); });
  let browser;
  t.after(async () => {
    if (server.exitCode !== null && server.exitCode !== 0) t.diagnostic(serverLog);
    await browser?.close();
    if (server.pid) {
      try {
        process.kill(-server.pid, "SIGKILL");
      } catch {
        server.kill("SIGKILL");
      }
    }
  });

  await waitForServer(BASE);
  try {
    browser = await chromium.launch({ headless: true });
  } catch (err) {
    if (String(err).includes("Executable doesn't exist")) {
      t.skip("Playwright browser binary not installed in environment");
      return;
    }
    throw err;
  }

  await t.test("desktop 1720×900 nav search, type, and follow hash", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1720, height: 900 } }));
    page.setDefaultTimeout(8000);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "搜索全站" }).click();
    await page.waitForURL(/\/search\/?(?:\?.*)?$/);
    const input = page.getByPlaceholder("搜索人物、地点、装备、日志、线索……");
    await input.waitFor({ state: "visible" });
    assert.notEqual(await page.evaluate(() => document.body.style.overflow), "hidden");
    assert.equal(
      await page.evaluate(() => document.querySelector("[role=dialog]")),
      null,
    );
    await input.fill("缄默");
    const hush = page.getByRole("option").filter({ hasText: "缄默" }).first();
    await hush.waitFor({ state: "visible" });
    await hush.click();
    await page.waitForURL(/\/dossier#debunked-hush-main-villain/);
    await page.waitForSelector("#debunked-hush-main-villain");
    await page.close();
  });

  await t.test("desktop / from any page opens /search", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1280, height: 800 } }));
    await page.goto(`${BASE}/dossier`, { waitUntil: "networkidle" });
    await page.keyboard.press("/");
    await page.waitForURL(/\/search\/?(?:\?.*)?$/);
    await page.getByPlaceholder("搜索人物、地点、装备、日志、线索……").waitFor({ state: "visible" });
    await page.close();
  });

  await t.test("mobile click opens /search and shows results", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 390, height: 844 } }));
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "搜索全站" }).click();
    await page.waitForURL(/\/search\/?(?:\?.*)?$/);
    const input = page.getByPlaceholder("搜索人物、地点、装备、日志、线索……");
    await input.fill("蝙蝠战车");
    await assert.notEqual(await page.getByRole("option").count(), 0);
    await page.close();
  });

  await t.test("category search includes matches beyond the first 50 global results", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage());
    await page.goto(
      `${BASE}/search?q=${encodeURIComponent("蝙蝠侠")}&category=log&shown=10000`,
      { waitUntil: "networkidle" },
    );
    const historicalResult = page.getByRole("option").filter({
      hasText: "马特·里夫斯接任导演与编剧",
    });
    await historicalResult.waitFor({ state: "visible" });
    assert.ok(await page.locator("main li button").count() > 0);
    await page.close();
  });

  await t.test("IME candidate keys do not navigate or consume input", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage());
    await page.goto(`${BASE}/search`, { waitUntil: "networkidle" });
    const input = page.locator("[data-site-search-input]");
    await input.fill("缄默");
    await page.getByRole("option").filter({ hasText: "缄默" }).first().waitFor();
    for (const init of [
      { key: "Enter", isComposing: true },
      { key: "ArrowDown", isComposing: true },
      { key: "Escape", isComposing: true },
      { key: "Enter", keyCode: 229 },
    ]) {
      const allowed = await input.evaluate((el, init) =>
        el.dispatchEvent(new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true })), init);
      assert.equal(allowed, true);
      assert.match(page.url(), /\/search\/?(?:\?.*)?$/);
      assert.equal(await input.inputValue(), "缄默");
    }
    await input.press("Enter");
    await page.waitForURL(/\/dossier#debunked-hush-main-villain/);
    await page.close();
  });

  await t.test("individual months remain usable after expand-all and collapse-all", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage());
    await page.goto(`${BASE}/dossier`, { waitUntil: "networkidle" });
    const month = page.locator("#log details").first();
    await page.getByRole("button", { name: "展开全部月份" }).click();
    await page.waitForFunction(() => [...document.querySelectorAll("#log details")].every(el => el.open));
    await page.getByRole("button", { name: "折叠全部月份" }).click();
    await page.waitForFunction(() => [...document.querySelectorAll("#log details")].every(el => !el.open));
    await month.locator("summary").click();
    await page.waitForFunction(() => {
      const el = document.querySelector("#log details");
      return el?.open && getComputedStyle(el.querySelector(":scope > div")).opacity === "1";
    });
    assert.ok(await month.locator("li").first().isVisible());
    await month.locator("summary").click();
    await page.waitForFunction(() => !document.querySelector("#log details").open);
    await page.getByRole("button", { name: "展开全部月份" }).click();
    await page.waitForFunction(() => [...document.querySelectorAll("#log details")].every(el => el.open));
    await month.locator("summary").click();
    await page.waitForFunction(() => !document.querySelector("#log details").open);
    await page.close();
  });

  await t.test("zoomed mobile image pans without changing image; unzoomed swipe still works", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true }));
    await page.goto(`${BASE}/gallery`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /^查看大图：/ }).first().click();
    const dialog = page.getByRole("dialog");
    const image = dialog.locator("img");
    const original = await image.getAttribute("src");
    await dialog.getByRole("button", { name: "放大查看", exact: true }).click();
    const swipe = () => image.evaluate(el => {
      for (const [type, property, clientX] of [
        ["touchstart", "touches", 250],
        ["touchend", "changedTouches", 100],
      ]) {
        const event = new Event(type, { bubbles: true });
        Object.defineProperty(event, property, { value: [{ clientX }] });
        el.dispatchEvent(event);
      }
    });
    await swipe();
    assert.equal(await image.getAttribute("src"), original);
    await dialog.getByRole("button", { name: "还原原始大小", exact: true }).waitFor();
    await dialog.getByRole("button", { name: "还原原始大小", exact: true }).click();
    await swipe();
    await page.waitForFunction(src => document.querySelector('[role="dialog"] img')?.getAttribute("src") !== src, original);
    await page.close();
  });


  await t.test("search totals, pagination, reload, and back preserve URL state", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage());
    await page.goto(`${BASE}/search?q=蝙蝠侠&category=merch`, { waitUntil: "networkidle" });
    const rows = page.locator("main li button");
    assert.equal(await rows.count(), 16);
    const total = Number((await page.getByText(/^共 \d+ 条匹配/).innerText()).match(/共 (\d+)/)[1]);
    assert.ok(total > 16);
    await page.getByRole("button", { name: "加载更多", exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll("main li button").length === 32);
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await rows.count(), 32);
    await rows.first().click();
    await page.waitForURL(/\/merch#/);
    await page.goBack({ waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-site-search-input]").inputValue(), "蝙蝠侠");
    assert.equal(await rows.count(), 32);
    while (await page.getByRole("button", { name: "加载更多", exact: true }).count()) {
      const previousCount = await rows.count();
      await page.getByRole("button", { name: "加载更多", exact: true }).click();
      await page.waitForFunction(count => document.querySelectorAll("main li button").length > count, previousCount);
    }
    assert.equal(await rows.count(), total);
    await page.close();
  });

  await t.test("historical log search opens its month and direct links survive reload", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage());
    await page.goto(`${BASE}/search?q=马特·里夫斯接任导演与编剧&category=log`, { waitUntil: "networkidle" });
    await page.locator("main li button").first().click();
    await page.waitForURL(/#log-2017-02-23$/);
    const checkTarget = () => page.waitForFunction(() => {
      const el = document.getElementById("log-2017-02-23");
      return el?.closest("details")?.open && el.classList.contains("ring-blood") && el.getBoundingClientRect().height > 0;
    });
    await checkTarget();
    await page.reload({ waitUntil: "domcontentloaded" });
    await checkTarget();
    await page.close();
  });


  await t.test("homepage latest and recent shoot cards deep-link to exact expandable log entries", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1280, height: 800 } }));
    page.setDefaultTimeout(10000);

    await page.goto(BASE, { waitUntil: "networkidle" });
    // This case covers the signals hub cards.
    const shootLinks = page.locator('main .signals-hub a[href^="/dossier#log-"]');
    assert.ok((await shootLinks.count()) >= 2, "Expected latest and recent shoot links");
    const latestHref = await shootLinks.first().getAttribute("href");
    const latestId = latestHref?.split("#")[1];
    assert.match(latestId ?? "", /^log-/);
    await shootLinks.first().click();
    await page.waitForURL(new RegExp("#" + latestId + "$"));
    await page.waitForFunction((id) => {
      const target = document.getElementById(id);
      return target?.classList.contains("ring-blood") && target.getBoundingClientRect().height > 0;
    }, latestId);

    await page.goto(BASE, { waitUntil: "networkidle" });
    const recentHref = await page.locator('main .signals-hub a[href^="/dossier#log-"]').nth(1).getAttribute("href");
    const recentId = recentHref?.split("#")[1];
    assert.match(recentId ?? "", /^log-/);
    assert.notEqual(recentId, latestId, "Recent dispatch should open a different log entry");
    await page.locator('main .signals-hub a[href^="/dossier#log-"]').nth(1).click();
    await page.waitForURL(new RegExp("#" + recentId + "$"));
    const waitForExpandedTarget = () => page.waitForFunction((id) => {
      const target = document.getElementById(id);
      const details = target?.closest("details");
      const content = details?.querySelector(":scope > div");
      return details?.open && target.classList.contains("ring-blood") &&
        target.getBoundingClientRect().height > 0 &&
        content && getComputedStyle(content).opacity === "1";
    }, recentId);
    await waitForExpandedTarget();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForExpandedTarget();
    await page.close();
  });


  await t.test("homepage featured interview links to its individual highlighted quote", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1280, height: 800 } }));
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(BASE, { waitUntil: "networkidle" });
    const featured = page.getByRole("link", { name: "查看最新访谈详情" });
    const href = await featured.getAttribute("href");
    const id = href?.split("#")[1];
    const expectedId = [...INTERVIEWS].sort((a, b) => b.iso.localeCompare(a.iso))[0]?.id;
    assert.equal(id, expectedId);
    await featured.click();
    await page.waitForURL(new RegExp("/interviews#" + id + "$"));
    const targetReady = () => page.waitForFunction((anchor) => {
      const el = document.getElementById(anchor);
      return el?.classList.contains("ring-blood") && el.getBoundingClientRect().height > 0;
    }, id);
    await targetReady();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "domcontentloaded" });
    await targetReady();
    assert.deepEqual(errors, [], "anchor resolution must not mutate route markup before hydration");
    await page.close();
  });

  await t.test("homepage voices card toggles between interviews and creator social drops", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1280, height: 800 } }));
    page.setDefaultTimeout(12000);
    await page.goto(BASE, { waitUntil: "networkidle" });

    // Initial state: interview tab is active
    const interviewLink = page.getByRole("link", { name: "查看最新访谈详情" });
    await assert.doesNotReject(interviewLink.waitFor({ state: "visible" }));

    // Switch to social drops tab
    const socialTabBtn = page.getByRole("button", { name: /社媒动态/ });
    await socialTabBtn.click();

    // Verify creator social content is rendered
    const socialLink = page.getByRole("link", { name: "查看这条动态" });
    await assert.doesNotReject(socialLink.waitFor({ state: "visible" }));
    const href = await socialLink.getAttribute("href");
    assert.match(href || "", /^\/dossier#/);

    // Switch back to interviews tab
    const interviewTabBtn = page.getByRole("button", { name: "深度专访" });
    await interviewTabBtn.click();
    await assert.doesNotReject(interviewLink.waitFor({ state: "visible" }));

    await page.close();
  });

  await t.test("interview and case search results land on exact records and journals", async () => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width: 1280, height: 800 } }));
    page.setDefaultTimeout(12000);
    for (const entry of [
      { category: "interviews", query: "incredibly dense", href: "/interviews#pattinson-collider-2026-dense-script" },
      { category: "cases", query: "市长唐·米切尔官邸遇害案", href: "/places#case-01-mitchell" },
      { category: "cases", query: BRUCE_JOURNALS.find(entry => entry.id === "journal-nov-06").title, href: "/gear#journal-nov-06" },
    ]) {
      await page.goto(`${BASE}/search?q=${encodeURIComponent(entry.query)}&category=${entry.category}`, {
        waitUntil: "networkidle",
      });
      const result = page.locator("main li button").first();
      await result.waitFor({ state: "visible" });
      await result.click();
      await page.waitForURL((url) => url.pathname + url.hash === entry.href);
      if (entry.href.startsWith("/places#")) {
        await page.locator(`#drawer-${entry.href.split("#")[1]}`).waitFor({ state: "visible" });
        await page.getByRole("button", { name: "收起案卷 (Esc)" }).click();
        continue;
      }
      // The journal opens in the workbench reading dialog instead of the shared hash highlight.
      await page.waitForFunction(([anchor, inDialog]) => {
        const el = document.getElementById(anchor);
        if (!el || el.getBoundingClientRect().height <= 0) return false;
        return inDialog ? Boolean(el.closest(".gear-dossier")) : el.classList.contains("ring-blood");
      }, [entry.href.split("#")[1], entry.href.startsWith("/gear")]);
    }
    await page.close();
  });

});
