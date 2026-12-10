import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4204";
// The suit stage peels by layer; only the current layer's parts are on the figure, and the cape is worn only on the first.
const LAYER_OF = { cape: "cape", belt: "kit", cowl: "armor", "chest-armor": "armor", "chest-blade": "armor", "shoulder-armor": "armor", "forearm-armor": "armor", undersuit: "base", boots: "base" };
test("PhotoCraft material regions preserve boundaries, selection and view scope", { timeout: 180000 }, async (t) => {
  const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "dev", "--host", "127.0.0.1", "--port", "4204", "--strictPort"], { cwd: root, stdio: "pipe", detached: true });
  let log = "", browser;
  for (const stream of [server.stdout, server.stderr]) stream.on("data", (chunk) => { log = (log + chunk).slice(-4000); });
  t.after(async () => { await browser?.close(); try { process.kill(-server.pid, "SIGKILL"); } catch { server.kill("SIGKILL"); } });
  let ready = false;
  for (let i = 0; i < 120; i++) { if (server.exitCode !== null) throw new Error(log); if (log.includes(`Local:   ${base}/`)) { try { ready = (await fetch(base)).ok; } catch { /* not ready yet */ } } if (ready) break; await new Promise((r) => setTimeout(r, 250)); }
  assert.ok(ready, log);
  browser = await chromium.launch({ headless: true });
  for (const [width, height, locale, motion] of [[1280, 720, "zh", "no-preference"], [390, 844, "zh", "no-preference"], [320, 568, "en", "reduce"]]) {
    await t.test(`${width}px ${locale} ${motion}`, async () => {
      const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width, height }, reducedMotion: motion }));
      const errors = []; page.on("pageerror", (error) => errors.push(error.message));
      await page.addInitScript((value) => { localStorage.setItem("sv_lang", JSON.stringify({ state: { locale: value }, version: 0 })); }, locale);
      await page.goto(`${base}/gear#batsuit-look`, { waitUntil: "networkidle" });
      const stage = page.locator(".gear-body-stage"), chest = stage.locator('[data-equipment="chest-armor"]'), emblem = stage.locator('[data-equipment="chest-blade"]');
      const checkDossier = async (zh, en) => {
        const summary = await page.locator(".gear-focus-card p").textContent();
        assert.ok(summary.trim(), "selected part has a brief description");
        await page.locator(".gear-focus-card button").click();
        const dossier = page.locator(".gear-dossier");
        await dossier.waitFor();
        assert.equal(await dossier.locator("h2").textContent(), locale === "zh" ? zh : en);
        assert.equal(await dossier.locator(".gear-summary").textContent(), summary);
        // Every plate is pinned at once: the physical photograph first, then the art-book concept.
        const plates = dossier.locator(".gear-attachment");
        assert.equal(await plates.count(), 2, "each garment has a physical photograph and an art-book concept");
        const physicalPhoto = await plates.nth(0).locator(".gear-sheet-page img").getAttribute("src");
        if (zh === "披风与翼装") assert.equal(physicalPhoto, "/media/gear-archive/cape-real.jpg", "the current cape photograph comes first");
        else assert.match(physicalPhoto, /dossier-.*-photo(-preview)?\.jpg$/, "physical photograph comes first");
        assert.match(await plates.nth(1).locator(".gear-attachment-label").textContent(), locale === "zh" ? /设定集/ : /Art-book/);
        assert.equal(await dossier.locator(".gear-plate-options").count(), 0, "no plate switching");

        // Film use and design process are both on the page, in that order.
        const sections = dossier.locator(".gear-record-section");
        assert.equal(await sections.count(), 2);
        assert.notEqual(await sections.nth(0).locator(".gear-record-prose").textContent(), await sections.nth(1).locator(".gear-record-prose").textContent(), "design explains the part separately from its film use");
        assert.equal(await dossier.locator(".gear-record-tabs").count(), 0, "no text tabs");
        const sources = await dossier.locator(".gear-record-sources a").evaluateAll((links) => links.map((link) => ({ href: link.href, text: link.textContent, rel: link.rel })));
        assert.ok(sources.length && sources.every((source) => source.href.startsWith("https://") && source.text.trim() && source.rel.includes("noopener")), "part-specific sources are accessible links");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "description fits narrow screens");
        await page.keyboard.press("Escape");
        await dossier.waitFor({ state: "detached" });
        assert.equal(await stage.getAttribute("data-focused"), "true", "closing the dossier retains the selected material");
      };
      await stage.scrollIntoViewIfNeeded();
      await page.locator(".gear-material-layer").evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
      // The layer picker hides during a close-up, so leave the close-up before changing layer.
      const layer = async (id) => {
        const button = page.locator(`.gear-suit-layers [data-suit-layer="${LAYER_OF[id] ?? id}"]`);
        if (await button.getAttribute("aria-checked") === "true") return;
        if (await stage.getAttribute("data-focused") === "true") {
          await page.locator(".gear-focus-reset").click();
          await page.waitForFunction(()=>[".gear-body-pan",".gear-body-zoom"].every((selector)=>{const transform=getComputedStyle(document.querySelector(selector)).transform;return transform==="none"||transform==="matrix(1, 0, 0, 1, 0, 0)";}));
        }
        await button.click(); await page.mouse.move(1,1);
      };
      const hit = (x, y, offset = 16) => stage.evaluate((el, xy) => { const svg = el.querySelector(".gear-body-outlines"), point = svg.createSVGPoint(); point.x = xy[2] + xy[0] / 8; point.y = xy[1] / 1234 * 100; let client = point.matrixTransform(svg.getScreenCTM()); if(client.y<90||client.y>innerHeight-20){window.scrollBy(0,client.y-innerHeight/2);client=point.matrixTransform(svg.getScreenCTM());} const target = document.elementFromPoint(client.x, client.y); return target?.getAttribute("data-equipment") ?? target?.getAttribute("data-equipment-halo"); }, [x, y, offset]);
      assert.equal(await hit(160, 255), "cape", "the stage opens on the cape layer and the cape is selectable from the front");
      assert.equal(await stage.locator(".gear-outline-hit").count(), 1, "only the cape is on the first layer");
      await layer("base");
      assert.equal(await hit(260, 440), "undersuit", "abdomen belongs to the continuous undersuit");
      await layer("armor");
      assert.equal(await hit(245, 330), "chest-blade", "the emblem hole cannot be taken by the chest hit region");
      assert.equal(await hit(185, 350), "chest-armor");
      assert.equal(await hit(145, 290), "shoulder-armor");
      assert.equal(await hit(420, 295), "shoulder-armor", "both shoulders select the same region");
      const alpha = await page.locator('[data-material="chest-armor"]').evaluate((image) => { const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; const ctx = canvas.getContext("2d"); ctx.drawImage(image, 0, 0); return [[245,330],[185,350],[265,360]].map(([x,y]) => ctx.getImageData(x,y,1,1).data[3]); });
      assert.deepEqual(alpha, [0,255,0], "exported color excludes the emblem and central seam");
      await chest.focus(); await page.keyboard.press("Enter");
      assert.equal(await page.locator(".gear-dossier").count(), 0);
      await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-material="chest-armor"]')).opacity === "1");
      await checkDossier("胸甲", "Chest armor");
      assert.equal(await emblem.count(), 1, "the emblem stays reachable in a chest close-up");
      await emblem.focus(); await page.keyboard.press("Space");
      await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-material="chest-blade"]')).opacity === "1" && getComputedStyle(document.querySelector('[data-material="chest-armor"]')).opacity === "0");
      assert.equal(await page.locator(".gear-dossier").count(), 0);
      await checkDossier("胸前蝙蝠徽记", "Chest emblem");
      assert.equal(await stage.getAttribute("data-focused"), "true");
      await page.locator(".gear-focus-reset").click();
      await page.waitForFunction(() => [...document.querySelectorAll(".gear-material-layer")].every((el) => getComputedStyle(el).opacity === "0"));
      for (const [id, zh, en] of [["shoulder-armor", "肩甲", "Shoulder armor"]]) {
        const region = stage.locator(`[data-equipment="${id}"]`);
        await region.focus(); await page.keyboard.press("Enter");
        await page.waitForFunction((value) => [...document.querySelectorAll(".gear-material-layer")].every((el) => getComputedStyle(el).opacity === (el.dataset.material === value ? "1" : "0")), id, {timeout:5000}).catch(async(error)=>{throw new Error(id+": "+await page.locator(".gear-focus-card strong").textContent()+"; "+JSON.stringify(await page.locator(".gear-material-layer").evaluateAll((els)=>els.map((el)=>[el.dataset.material,el.dataset.selected,el.dataset.hovered,getComputedStyle(el).opacity])))+"; "+error.message);});
        assert.equal(await page.locator(".gear-dossier").count(), 0);
        assert.equal(await page.locator(".gear-focus-card strong").textContent(), locale === "zh" ? zh : en);
        assert.equal(await chest.count(), 1, "other material regions remain reachable during selection");
        const pixels = await page.locator(`[data-material="${id}"]`).evaluate((image, points) => { const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; const ctx = canvas.getContext("2d"); ctx.drawImage(image,0,0); return points.map(([x,y]) => ctx.getImageData(x,y,1,1).data[3]); }, id === "shoulder-armor" ? [[145,290],[420,295],[160,255],[400,250]] : [[260,440],[300,480],[220,540],[260,555]]);
        // The armour layer is shown without the cape, so the shoulder rims it used to hide are covered too.
        assert.deepEqual(pixels, [255,255,255,255], "both shoulder surfaces are covered once the cape is off");
        await checkDossier(zh, en);
        await page.locator(".gear-focus-reset").click();
      }
      await page.waitForFunction(() => document.querySelector(".gear-body-stage").dataset.focused==="false" && [".gear-body-pan",".gear-body-zoom"].every((selector) => { const transform=getComputedStyle(document.querySelector(selector)).transform; return transform==="none" || transform==="matrix(1, 0, 0, 1, 0, 0)"; }));
      await stage.scrollIntoViewIfNeeded();
      // 466,387 sits 0.4 sheet pixels inside the arm edge; the stage is drawn small enough at 1280 × 720 that an edge point rounds out.
      for (const [x, y, id] of [[277,129,"cowl"],[277,270,"cowl"],[310,260,"cowl"],[350,275,"chest-armor"],[82,525,"forearm-armor"],[470,605,"undersuit"],[277,554,"belt"],[240,820,"undersuit"],[370,890,"undersuit"],[418,990,"boots"],[200,704,"undersuit"],[133,720,"undersuit"],[100,400,"undersuit"],[93,450,"undersuit"],[102,380,"undersuit"],[124,350,"undersuit"],[466,387,"undersuit"]]) {
        await layer(id);
        assert.equal(await hit(x,y), id, `physical point ${x},${y} selects ${id}`);
      }
      await layer("armor");
      if (width >= 390) for (const [x,y] of [[232,205],[321,205]]) assert.equal(await hit(x,y), "cowl", "visible cheek-to-neck bridges belong to the cowl");
      await page.mouse.move(1,1);
      for (const [id, zh, en] of [["forearm-armor","战术护臂","Tactical gauntlet"],["cowl","蝙蝠头罩","Bat cowl"],["belt","实用腰带","Utility belt"],["boots","军靴与皮革护腿","Combat boots and gaiters"],["undersuit","底衣","Undersuit"]]) {
        await layer(id);
        const region = stage.locator(`[data-equipment="${id}"]`);
        assert.equal(await region.count(),1, "equipment appears once after adding materials");
        await region.focus(); await page.keyboard.press("Enter");
        await page.waitForFunction((value) => [...document.querySelectorAll(".gear-material-layer")].every((el) => getComputedStyle(el).opacity === (el.dataset.material === value ? "1" : "0")), id, {timeout:5000}).catch(async(error)=>{throw new Error(id+": "+await page.locator(".gear-focus-card strong").textContent()+"; "+JSON.stringify(await page.locator(".gear-material-layer").evaluateAll((els)=>els.map((el)=>[el.dataset.material,el.dataset.selected,el.dataset.hovered,getComputedStyle(el).opacity])))+"; "+error.message);});
        assert.equal(await page.locator(".gear-focus-card strong").textContent(), locale === "zh" ? zh : en);
        assert.equal(await page.locator(".gear-dossier").count(),0);
        // The cowl's outer ear and temple edge are checked against its own armour-layer silhouette further down.
        const points = id === "forearm-armor" ? [[82,525],[470,525],[100,400],[93,450],[470,605]] : id === "undersuit" ? [[260,440],[240,820],[370,890],[130,710],[200,711],[93,450],[470,605],[277,554],[185,350],[277,129],[418,990]] : id === "boots" ? [[418,990],[416,1040],[275,1060],[350,900]] : id === "cowl" ? [[277,129],[250,200],[249,171],[277,270],[310,260],[232,205],[321,205],[250,195],[250,198],[278,198],[278,201],[300,194],[300,198],[237,218],[240,217],[267,252],[267,249]] : [[171,589],[229,597],[397,550],[278,612],[278,605],[200,615]];
        const alpha = await page.locator(`[data-material="${id}"]`).evaluate((image, pts) => { const canvas = document.createElement("canvas"); canvas.width=image.naturalWidth; canvas.height=image.naturalHeight; const ctx=canvas.getContext("2d"); ctx.drawImage(image,0,0); return pts.map(([x,y]) => ctx.getImageData(x,y,1,1).data[3]); }, points);
        assert.deepEqual(alpha, id === "forearm-armor" ? [255,255,0,0,0] : id === "undersuit" ? [255,255,255,255,255,255,255,0,0,0,0] : id === "belt" ? [255,255,255,255,0,0] : id === "cowl" ? [255,0,0,255,255,255,255,255,0,255,0,255,0,255,0,255,0] : [255,255,0,0], "unified garments cover sleeves, abdomen and legs while excluding belt, armor, skin and boots");
        if (id === "cowl") {
          assert.equal(await hit(250,200),null,"the exposed face cannot select the cowl or a head instrument");
          assert.equal(await hit(249,171),"contact-lens","the eye instrument stays inside the actual aperture");
          const details=await stage.locator('.gear-outline:has([data-equipment="contact-lens"]), .gear-outline:has([data-equipment="surveillance-earpiece"])').evaluateAll((els)=>els.map((el)=>({stroke:getComputedStyle(el.querySelector(".gear-outline-hit")).strokeWidth,opacity:getComputedStyle(el.querySelector(".gear-outline-visible")).opacity})));
          assert.ok(details.every((el)=>el.stroke === "0px" && el.opacity === "0"),"unselected head instruments add no displaced outline or broad hit stroke");
        }
        if (id === "undersuit") assert.equal(await stage.locator('[data-equipment="pants"], [data-equipment="abdominal-armor"], [data-equipment="gauntlet"], [data-equipment="gloves"], [data-equipment="thigh-straps"], [data-equipment="thigh-holster"]').count(),0,"old clothing pieces no longer split the front selection");
        if (id === "belt") {
          const luminance=await page.locator('[data-material="belt"]').evaluate((image)=>{const canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");ctx.drawImage(image,0,0);return [[285,552],[200,542],[320,548],[345,540]].map(([x,y])=>{const c=ctx.getImageData(x,y,1,1).data;return(c[0]+c[1]+c[2])/3;});});
          assert.ok(luminance[0]>luminance[1]+25 && luminance[0]>luminance[3]+15,"metal buckle is distinct from dark leather and hard housings");
        }
        await checkDossier(zh, en);
      }
      await page.locator(".gear-focus-reset").click();
      const shoulderPixels = await page.locator('[data-material="shoulder-armor"]').evaluate((image) => { const canvas=document.createElement("canvas"); canvas.width=image.naturalWidth; canvas.height=image.naturalHeight; const ctx=canvas.getContext("2d"); ctx.drawImage(image,0,0); return [[394,319],[402,322],[415,329],[396,344]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[3]); });
      assert.deepEqual(shoulderPixels,[255,255,255,0],"shoulder rim is covered while underlying cloth stays excluded");
      await layer("armor");
      assert.match(await page.locator('[data-material="chest-armor"]').getAttribute("src"), /front-armor\.png$/);
      await page.locator('[data-material="shoulder-armor"]').evaluate((image) => image.decode());
      assert.equal(await hit(160, 255), "shoulder-armor", "uncovered shoulder returns when the cape is hidden");
      for (const point of [[200,270],[350,275]]) assert.equal(await hit(...point),"chest-armor","shoulder straps belong to chest when uncovered");
      const exactArmorCowl=await page.locator('[data-material="cowl"]').evaluate((image)=>{const canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");ctx.drawImage(image,0,0);return [[235,45],[327,114],[329,114],[250,195],[250,198],[278,198],[278,201],[267,252],[267,249]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[3]);});
      assert.deepEqual(exactArmorCowl.slice(0,2),[255,255],"uncovered cowl covers its own true ear and temple edges");
      assert.ok(exactArmorCowl[2]<=2,"uncovered cowl uses its own silhouette instead of the wider cape-mode head");
      assert.deepEqual(exactArmorCowl.slice(3),[255,0,255,0,255,0],"uncovered cowl keeps precise face and collar opening boundaries");
      await page.locator(".gear-body-stage").getByRole("button", { name: /^(下一视角|Next angle)$/ }).click();
      await page.waitForFunction(() => document.querySelector(".gear-body-stage").dataset.view === "three-quarter" && document.querySelector(".gear-body-stage").dataset.dimmed === "false");
      // Points sit well inside thin parts: at 1280×720 the stage is ~411px tall, so one source pixel is ~0.33px and an edge point can round onto the neighbour.
      for (const [angle, offset, points, shoulder] of [
        ["three-quarter",-46.6,[[746,150,"cowl"],[757,265,"cowl"],[817,226,"cowl"],[830,252,"chest-armor"],[816,276,"chest-armor"],[786,345,"chest-armor"],[788,302,"chest-blade"],[882,295,"shoulder-armor"],[737,552,"belt"],[866,1050,"boots"],[822,765,"undersuit"],[620,520,"forearm-armor"],[923,510,"forearm-armor"],[900,380,"undersuit"]],[858,247]],
        ["side",-96.6,[[1120,120,"cowl"],[1188,206,"cowl"],[1141,262,"chest-armor"],[1116,327,"chest-armor"],[1104,316,"chest-blade"],[1190,287,"shoulder-armor"],[1164,525,"belt"],[1180,1080,"boots"],[1185,730,"undersuit"],[1205,354,"undersuit"],[1189,546,"forearm-armor"]],[1218,249]],
      ]) {
        await page.waitForFunction((value)=>document.querySelector(".gear-body-stage").dataset.view===value && document.querySelector(".gear-body-stage").dataset.dimmed==="false",angle);
        await page.locator(".gear-material-layer").evaluateAll((images)=>Promise.all(images.map((image)=>image.decode())));
        await page.waitForFunction(()=>[".gear-body-pan",".gear-body-zoom"].every((selector)=>{const value=getComputedStyle(document.querySelector(selector)).transform;return value==="none"||value==="matrix(1, 0, 0, 1, 0, 0)";}));
        await stage.scrollIntoViewIfNeeded(); await page.mouse.move(1,1);
        assert.equal(await page.locator(".gear-material-layer").count(),8,"each angle renders its own material layers");
        for (const [x,y,id] of points) { await layer(id); assert.equal(await hit(x,y,offset),id,`${angle} physical point ${x},${y} reaches ${id}`); }
        for (const [x,y,id] of points) {
          await layer(id);
          const region=stage.locator(`[data-equipment="${id}"]`);
          assert.equal(await region.count(),1,"same-named material markers stay unique");
          await region.focus(); await page.keyboard.press("Enter");
          await page.waitForFunction((value)=>[...document.querySelectorAll(".gear-material-layer")].every((el)=>getComputedStyle(el).opacity===(el.dataset.material===value?"1":"0")),id);
          assert.equal(await stage.getAttribute("data-view"),angle,"selecting material keeps the current angle");
          assert.equal(await page.locator(".gear-dossier").count(),0);
          const image=page.locator(`[data-material="${id}"]`);
          assert.match(await image.getAttribute("src"),new RegExp(`${angle}-armor\\.png$`),"new angle never reuses the front image");
          const alpha=await image.evaluate((image,xy)=>{const canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");ctx.drawImage(image,0,0);return ctx.getImageData(xy[0],xy[1],1,1).data[3];},[x,y]);
          assert.equal(alpha,255,"selected native color covers the physical hit point");
        }
        await checkDossier(...(angle === "three-quarter" ? ["底衣", "Undersuit"] : ["战术护臂", "Tactical gauntlet"]));
        await page.locator(".gear-focus-reset").click();
        await page.waitForFunction(()=>[".gear-body-pan",".gear-body-zoom"].every((selector)=>{const transform=getComputedStyle(document.querySelector(selector)).transform;return transform==="none"||transform==="matrix(1, 0, 0, 1, 0, 0)";}));
        await stage.scrollIntoViewIfNeeded();await layer("cape");
        await page.locator(".gear-material-layer").evaluateAll((images)=>Promise.all(images.map((image)=>image.decode())));
        const alpha=await page.locator('[data-material="shoulder-armor"]').evaluate((image,xy)=>{const canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");ctx.drawImage(image,0,0);return ctx.getImageData(xy[0],xy[1],1,1).data[3];},shoulder);
        assert.equal(alpha,0,"cape-covered shoulder is excluded for this angle");
        assert.equal(await hit(...shoulder,offset),"cape","covered shoulder selects the cape instead of the armour beneath");
        assert.equal(await stage.locator('[data-equipment="cape"]').count(),1,"the cape is selectable at this angle");
        assert.equal(await page.locator('[data-material="cape"]').count(),0,"the cape colour layer remains back-only");
        if (angle === "side") {
          const samples = async (id, points) => page.locator(`[data-material="${id}"]`).evaluate((image, pts) => { const canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");ctx.drawImage(image,0,0);return pts.map(([x,y])=>ctx.getImageData(x,y,1,1).data[3]); }, points);
          assert.deepEqual(await samples("boots",[[1240,1170],[1255,1130],[1255,1000]]),[255,255,0],"both boot heels are covered; the higher cape stays excluded");
          assert.equal(await stage.locator('[data-equipment="upper-arm-armor"]').count(),0,"upper arm armor is part of the undersuit, with no separate entry");
          assert.deepEqual(await samples("forearm-armor",[[1189,546],[1193,453],[1255,445],[1290,479],[1205,354],[1280,430]]),[255,255,255,255,0,0],"forearm plate, components and foreground retaining tabs are covered independently");
          assert.deepEqual(await samples("undersuit",[[1205,354],[1189,546],[1290,479],[1220,399]]),[255,0,0,255],"upper arm armor and flexible elbow belong to the undersuit while the forearm stays separate");
          for (const [x,y,id] of [[1240,1170,"boots"],[1255,1130,"boots"],[1205,354,"undersuit"],[1189,546,"forearm-armor"],[1290,479,"forearm-armor"]]) { await layer(id); assert.equal(await hit(x,y,offset),id,"repaired side surface selects its own region"); }
          for (const [id,label] of [["undersuit",locale === "zh" ? "底衣" : "Undersuit"],["forearm-armor",locale === "zh" ? "战术护臂" : "Tactical gauntlet"]]) {
            await layer(id);
            await stage.locator(`[data-equipment="${id}"]`).focus();await page.keyboard.press("Enter");
            await page.waitForFunction((value)=>[...document.querySelectorAll(".gear-material-layer")].every((el)=>getComputedStyle(el).opacity===(el.dataset.material===value?"1":"0")),id);
            assert.equal(await page.locator(".gear-focus-card strong").textContent(),label,"arm armor selections stay distinct in both languages");
            assert.equal(await page.locator(".gear-dossier").count(),0);
          }
          await page.locator(".gear-focus-reset").click();
        }

        await layer("armor");
        await page.locator(".gear-body-stage").getByRole("button", { name: /^(下一视角|Next angle)$/ }).click();
      }
      await page.waitForFunction(()=>document.querySelector(".gear-body-stage").dataset.view==="back"&&document.querySelector(".gear-body-stage").dataset.dimmed==="false");
      assert.equal(await stage.locator('[data-equipment="cape"][data-material-hit="true"]').count(),0,"hidden cape has no material hit region");
      await layer("cape");
      await page.locator('[data-material="cape"]').evaluate((image)=>image.decode());
      const backCape=stage.locator('[data-equipment="cape"]');
      assert.equal(await hit(1610,650,-152.6),"cape","back material uses its own source-sheet crop coordinates");
      assert.equal(await backCape.count(),1); await backCape.focus(); await page.keyboard.press("Enter");
      await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-material="cape"]')).opacity==="1");
      assert.equal(await page.locator('[data-material="cape"]').getAttribute("src"),"/media/gear-archive/material-cape-back-cape.png");
      const capeAlpha=await page.locator('[data-material="cape"]').evaluate((image) => { const canvas=document.createElement("canvas"); canvas.width=image.naturalWidth; canvas.height=image.naturalHeight; const ctx=canvas.getContext("2d"); ctx.drawImage(image,0,0); return [[1799,263],[1610,900],[1600,175],[1840,500],[1740,1170]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[3]); });
      assert.deepEqual(capeAlpha,[255,255,0,0,0],"cape shoulder edge and folds are covered; cowl, forearm and boots stay excluded");
      assert.equal(await stage.locator('[data-equipment="pants"], [data-equipment="thigh-straps"], [data-equipment="thigh-holster"]').count(),0,"retired clothing pieces stay out of the back view");
      assert.equal(await page.locator('[data-material="boots"], [data-material="undersuit"]').count(),0,"front garments do not reuse their colour masks on the back");
      await checkDossier("披风与翼装", "Cape & wingsuit");
      await page.locator(".gear-focus-reset").click();
      await page.goto(`${base}/gear#upper-arm-armor`, {waitUntil:"networkidle"});
      assert.equal(await page.locator('[data-material="undersuit"][data-selected="true"]').count(),1,"former upper-arm URL restores the unified undersuit");
      await page.goto(`${base}/gear#pants`, {waitUntil:"networkidle"});
      assert.equal(await page.locator(".gear-focus-card strong").textContent(),locale==="zh"?"底衣":"Undersuit");
      assert.equal(await page.locator(".gear-dossier").count(),0);
      assert.equal(await page.locator('[data-material="undersuit"][data-selected="true"]').count(),1,"legacy trousers URL restores unified undersuit");
      await page.waitForFunction(()=>getComputedStyle(document.querySelector(".gear-body-zoom")).transform==="matrix(1.04, 0, 0, 1.04, 0, 0)");
      assert.equal(await page.locator(".gear-body-zoom").evaluate((el)=>getComputedStyle(el).transform),"matrix(1.04, 0, 0, 1.04, 0, 0)","whole undersuit stays visible instead of zooming into one separate plate");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.goto(`${base}/gear#chest-armor`, { waitUntil: "networkidle" });
      assert.equal(await stage.getAttribute("data-focused"), "true");
      assert.equal(await page.locator(".gear-dossier").count(), 0, "the new region deep link preserves an explicit dossier action");
      assert.equal(await page.locator(".gear-focus-card strong").textContent(), locale === "zh" ? "胸甲" : "Chest armor");
      if (motion === "reduce") assert.equal(await page.locator('[data-material="chest-armor"]').evaluate((el) => getComputedStyle(el).transitionDuration), "0s");
      assert.deepEqual(errors, []); await page.close();
    });
  }
});
