import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const QA_DIR = path.resolve("qa");
fs.mkdirSync(QA_DIR, { recursive: true });
const PORT = 4392;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort", "--bypass-lock", "--host", "127.0.0.1"], { stdio: "pipe" });

async function waitForServer() {
  for (let i = 0; i < 80; i++) {
    try { const r = await fetch(BASE_URL); if (r.ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("preview did not start");
}

const consoleErrors = [];
const pageErrors = [];
function watch(page, label) {
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(label + ": " + m.text()); });
  page.on("pageerror", (e) => pageErrors.push(label + ": " + e.message));
  page.on("response", (res) => {
    if (res.status() >= 400) consoleErrors.push(label + ": HTTP " + res.status() + " " + res.url());
  });
}

async function revealAll(page) {
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
}

try {
  await waitForServer();
  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  // Desktop sales
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    watch(page, "sales-desktop");
    await page.goto(BASE_URL + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(QA_DIR, "sales-desktop-v2.png") });

    const hero = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll(".hero-stage img")].filter((img) => img.getClientRects().length);
      return imgs.map((img) => {
        const r = img.getBoundingClientRect();
        return { alt: img.getAttribute("alt"), top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), loaded: img.complete && img.naturalWidth > 0 };
      });
    });
    console.log("DESKTOP HERO IMAGES", JSON.stringify(hero));

    await revealAll(page);
    await page.locator("#galeria").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(QA_DIR, "sales-gallery-v2.png") });

    await page.locator(".gallery-card").first().click();
    await page.waitForTimeout(300);
    const dialog = await page.locator('[role="dialog"]').count();
    console.log("LIGHTBOX OPEN", dialog);
    await page.screenshot({ path: path.join(QA_DIR, "sales-lightbox-v2.png") });
    await page.getByRole("button", { name: "Fechar ampliação" }).click();

    const checks = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      art794: document.body.innerText.includes("Art. 794"),
      conjuge: document.body.innerText.includes("Modo Cônjuge"),
      bcb: document.body.innerText.includes("Valores a Receber"),
      green: document.querySelectorAll('a[href="#checkout-placeholder"]').length,
      brokenImgs: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
    }));
    console.log("DESKTOP CHECKS", JSON.stringify(checks));
    await ctx.close();
  }

  // Mobile sales
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    watch(page, "sales-mobile");
    await page.goto(BASE_URL + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(QA_DIR, "sales-mobile-v2.png") });

    const mobile = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll(".hero-stage img")].filter((img) => img.getClientRects().length);
      const wa = document.querySelector('a[aria-label="Falar no WhatsApp"]');
      const waBox = wa ? wa.getBoundingClientRect() : null;
      return {
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        hero: imgs.map((img) => {
          const r = img.getBoundingClientRect();
          return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), loaded: img.complete && img.naturalWidth > 0 };
        }),
        wa: waBox ? { top: Math.round(waBox.top), bottom: Math.round(waBox.bottom), left: Math.round(waBox.left), right: Math.round(waBox.right), w: Math.round(waBox.width), h: Math.round(waBox.height) } : null,
      };
    });
    console.log("MOBILE FIRST FOLD", JSON.stringify(mobile));

    // scroll to bottom and check WA doesn't cover footer text badly: compare overlap with text nodes is hard; check padding
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(QA_DIR, "sales-mobile-bottom-v2.png") });
    await ctx.close();
  }

  // App demo still works
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    const page = await ctx.newPage();
    watch(page, "app");
    await page.goto(BASE_URL + "/app?demo=1", { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(QA_DIR, "app-mobile-demo-v2.png") });
    await page.getByRole("button", { name: /Gerar PDF/i }).click();
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Gerar PDF Preenchido em 1 Clique/i }).click(),
    ]);
    const p = path.join(QA_DIR, "v2-" + dl.suggestedFilename());
    await dl.saveAs(p);
    console.log("PDF", dl.suggestedFilename(), fs.statSync(p).size);
    await ctx.close();
  }

  await browser.close();
  console.log("CONSOLE ERRORS", consoleErrors.length, consoleErrors);
  console.log("PAGE ERRORS", pageErrors.length, pageErrors);
  if (consoleErrors.length || pageErrors.length) process.exitCode = 1;
} finally {
  server.kill("SIGTERM");
}
