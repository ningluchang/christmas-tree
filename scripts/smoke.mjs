import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const server = await createServer({
  server: { port: 4178, host: "127.0.0.1", strictPort: true },
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      "--enable-webgl",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:4178");
  await page.locator("canvas").waitFor();
  await page.waitForTimeout(2200);
  await mkdir("artifacts", { recursive: true });
  await page.screenshot({ path: "artifacts/desktop.png" });
  await page.getByRole("button", { name: "冰晶蓝", exact: true }).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "ice");
  assert.equal(
    await page.locator("#tree-label").textContent(),
    "A WINTER REVERIE",
  );
  await page.getByRole("button", { name: "玫瑰红", exact: true }).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "rose");
  await page.getByRole("switch", { name: "冬日飘雪" }).click();
  assert.equal(
    await page.locator("#snow").getAttribute("aria-checked"),
    "false",
  );
  await page.getByRole("switch", { name: "自动旋转" }).click();
  assert.equal(
    await page.locator("#rotate").getAttribute("aria-checked"),
    "false",
  );
  await page.locator("#wish-open").click();
  await page.locator("#wish-input").fill("愿每一个冬夜都温暖明亮。");
  await page.locator("#wish-form button").click();
  assert.equal(
    await page.evaluate(() => localStorage.getItem("noel-wish")),
    "愿每一个冬夜都温暖明亮。",
  );
  await page.locator("#wish-open").click();
  assert.equal(
    await page.locator("#wish-input").inputValue(),
    "愿每一个冬夜都温暖明亮。",
  );
  await page.keyboard.press("Escape");
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#save").click();
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), "NOEL-christmas.png");
  await download.saveAs("artifacts/saved-tree.png");
  await page.locator("#sound").click();
  assert.equal(
    await page.locator("#sound").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("#sound").click();
  await page.getByRole("button", { name: "香槟金", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "artifacts/mobile.png", fullPage: true });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.locator("#wish-open").click();
  assert.equal(
    await page.locator("#wish-dialog").evaluate((d) => d.open),
    true,
  );
  await page.keyboard.press("Escape");
  assert.deepEqual(errors, []);
  console.log(
    "PASS: WebGL render, 3 palettes, snow/rotation switches, wish persistence, dialog, PNG download, audio toggle, responsive layout; zero page errors.",
  );
} finally {
  await browser?.close();
  await server.close();
}
