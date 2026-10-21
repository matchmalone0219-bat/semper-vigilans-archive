import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { cp, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("static page URLs stay unique across route navigation, history and reload", { timeout: 120000 }, async (t) => {
  // Static Router and Start generate different route-tree footers. A private source copy prevents
  // their watchers from endlessly rewriting the same file while the 8080 preview stays running.
  const workspace = await mkdtemp(join(tmpdir(), "semper-page-urls-"));
  t.after(() => rm(workspace, { recursive: true, force: true }));
  for (const name of ["src", "scripts", "server", "package.json", "tsconfig.json", "vite.config.ts", "index.html"]) {
    await cp(join(root, name), join(workspace, name), { recursive: true, filter: source => source !== join(root, "src/local-tools") });
  }
  for (const name of ["node_modules", "public", "src/local-tools"]) await symlink(join(root, name), join(workspace, name), "dir");
  await writeFile(join(workspace, "vite.acceptance.config.mjs"), `import config from "./vite.config.ts";
export default env => ({ ...config(env), cacheDir: "./.vite-acceptance" });
`);
  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());

  for (const [mode, port, pathBase, publicBase] of [
    ["github-pages", 4198, "/semper-vigilans-archive", "https://matchmalone0219-bat.github.io/semper-vigilans-archive/"],
    ["edgeone", 4199, "", "https://archive.batcavecn.com/"],
  ]) {
    await t.test(mode, async (t) => {
      const base = `http://127.0.0.1:${port}${pathBase}`;
      const server = spawn("npx", ["vite", "dev", "--config", "vite.acceptance.config.mjs", "--mode", mode, "--host", "127.0.0.1", "--port", String(port), "--strictPort"], {
        cwd: workspace, stdio: "pipe", detached: true, env: { ...process.env, BROWSER: "none", VITE_PUBLIC_URL: publicBase },
      });
      let log = "";
      for (const stream of [server.stdout, server.stderr]) stream.on("data", (chunk) => { log = (log + chunk).slice(-4000); });
      t.after(() => {
        if (server.pid) {
          try { process.kill(-server.pid, "SIGKILL"); }
          catch { server.kill("SIGKILL"); }
        }
      });
      let ready = false;
      for (let attempt = 0; attempt < 120; attempt++) {
        if (server.exitCode !== null) throw new Error(log);
        try { ready = (await fetch(`${base}/`)).ok; } catch { /* Wait for this private preview. */ }
        if (ready) break;
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      assert.ok(ready, log);
      const page = await browser.newPage({ reducedMotion: "reduce" });
      t.after(() => page.close());
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      async function check(route) {
        const expected = `${publicBase}${route ? `${route}/` : ""}`;
        await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true");
        await page.waitForFunction((expected) => {
          const canonical = document.querySelectorAll('link[rel="canonical"]');
          const og = document.querySelectorAll('meta[property="og:url"]');
          return canonical.length === 1 && canonical[0].getAttribute("href") === expected
            && og.length === 1 && og[0].getAttribute("content") === expected;
        }, expected, { timeout: 10000 });
      }

      await page.goto(`${base}/people/bruce`, { waitUntil: "networkidle" });
      await check("people/bruce");
      await page.evaluate(() => { window.__pageUrlTest = true; });
      await page.locator(`a[href="${pathBase}/dossier"]`).first().click();
      await page.waitForURL((url) => url.pathname === `${pathBase}/dossier`);
      await check("dossier");
      assert.equal(await page.evaluate(() => window.__pageUrlTest), true, "the URL updates without a document reload");
      await page.reload({ waitUntil: "networkidle" });
      await check("dossier");
      await page.goBack({ waitUntil: "networkidle" });
      await check("people/bruce");
      await page.goForward({ waitUntil: "networkidle" });
      await check("dossier");
      await page.locator(`header a[href="${pathBase}/"]`).first().click();
      await check("");
      await page.goto(`${base}/search?q=bruce&category=people#top`, { waitUntil: "networkidle" });
      await check("search");
      assert.deepEqual(errors, []);
    });
  }
});
