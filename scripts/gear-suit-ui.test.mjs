// The Batsuit stage on desktop and phone: rotation hint, catalogue, layers, head close-up, hand tools, drag
// rotation, chest-blade dossier with its handwritten slip and lightbox, history and English. Split from gear-body-ui (10-18).
import test from "node:test";
import assert from "node:assert/strict";
import { startGearPreview, pickSuitLayer, insidePoint } from "./lib/gear-ui-harness.mjs";

test(
  "Batsuit stage opens art-book dialogs without losing the viewing position",
  { timeout: 180000 },
  async (t) => {
    const { base, browser } = await startGearPreview(t, 4186);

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
          // The orbit ring at the feet replaced the rotation hint (10-18); its near arc draws in on the first visit only.
          const ring = stage.locator(".gear-orbit-front");
          assert.ok(await ring.isVisible());
          await page.waitForFunction(() => document.querySelector(".gear-body-stage .gear-orbit-front")?.dataset.intro === "true");
          assert.equal(await page.evaluate(() => localStorage.getItem("gear_orbit_seen")), "1");
          await page.reload({ waitUntil: "networkidle" });
          assert.equal(await ring.getAttribute("data-intro"), "false", "first-visit motion does not repeat");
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
        // Angle controls are the orbit ring's arrowheads at the figure's feet, inside the stage (10-18).
        for (const arrow of await stage.locator(".gear-orbit-control").all()) {
          const box = await arrow.boundingBox();
          const middle = box.y + box.height / 2;
          assert.ok(middle >= stageBounds.y + stageBounds.height * 0.8 && middle <= stageBounds.y + stageBounds.height, "angle controls sit at the figure's feet");
        }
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
        // Measure the same settled frame after the actual note face and unfolding animation finish.
        await dossier.evaluate(async (element) => {
          await document.fonts.load('400 22px "SV Note"', "磁吸");
          await document.fonts.ready;
          await Promise.all(element.getAnimations({ subtree: true })
            .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
            .map((animation) => animation.finished.catch(() => {})));
        });
        const { note, cover } = await dossier.evaluate((element) => {
          const bounds = (selector) => {
            const box = element.querySelector(selector).getBoundingClientRect();
            return { y: box.y, height: box.height };
          };
          return { note: bounds(".gear-sheet-note"), cover: bounds(".gear-sheet-cover") };
        });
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
  },
);
