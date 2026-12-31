import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const QA_DIR = path.resolve("qa");
fs.mkdirSync(QA_DIR, { recursive: true });

const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

// Start vite preview
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], {
  stdio: "pipe",
});

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Preview server did not start in time");
}

const consoleErrors = [];
const pageErrors = [];

try {
  await waitForServer(BASE_URL);
  console.log("Preview server is up at", BASE_URL);

  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  // 1. Desktop Sales Page (1440x900)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push("[sales-desktop] " + m.text()); });
    page.on("pageerror", (e) => pageErrors.push("[sales-desktop] " + e.message));

    await page.goto(BASE_URL + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(QA_DIR, "sales-desktop-top.png") });
    await page.screenshot({ path: path.join(QA_DIR, "sales-desktop-full.png"), fullPage: true });

    const salesChecks = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const greenCtas = [...document.querySelectorAll('a[href="#checkout-placeholder"]')].length;
      const waLinks = [...document.querySelectorAll('a[href*="wa.me/5565998194741"]')].length;
      const text = document.body.innerText;
      return {
        overflow,
        greenCtas,
        waLinks,
        hasPrice47: text.includes("R$ 47,00"),
        hasAnchor147: text.includes("R$ 147,00"),
        hasPix: text.includes("PIX"),
        hasElo: text.toLowerCase().includes("elo"),
      };
    });
    console.log("SALES DESKTOP CHECKS:", JSON.stringify(salesChecks));
    await ctx.close();
  }

  // 2. Mobile Sales Page (390x844)
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push("[sales-mobile] " + m.text()); });
    page.on("pageerror", (e) => pageErrors.push("[sales-mobile] " + e.message));

    await page.goto(BASE_URL + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(QA_DIR, "sales-mobile-top.png") });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    console.log("SALES MOBILE OVERFLOW:", overflow);
    await ctx.close();
  }

  // 3. Desktop WebApp Demo + Full Interactive E2E (/app?demo=1)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") { console.log("CONSOLE ERR:", m.text()); consoleErrors.push("[app-desktop] " + m.text()); } });
    page.on("pageerror", (e) => { console.log("PAGE ERR:", e.message); pageErrors.push("[app-desktop] " + e.message); });

    await page.goto(BASE_URL + "/app?demo=1", { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(QA_DIR, "app-desktop-demo.png") });

    // 3a. Edit family name & verify persistence
    const familyInput = page.locator('input[placeholder="Ex.: Família Silva"]');
    await familyInput.fill("Família Mendes (QA)");
    await page.waitForTimeout(300);
    const lsBefore = await page.evaluate(() => localStorage.getItem("pasta_familia_digital_v1_demo")?.length);
    console.log("LS BEFORE RELOAD:", lsBefore);
    await page.reload({ waitUntil: "networkidle" });
    const lsAfter = await page.evaluate(() => localStorage.getItem("pasta_familia_digital_v1_demo")?.slice(0, 120));
    console.log("LS AFTER RELOAD:", lsAfter);
    const persistedVal = await page.locator('input[placeholder="Ex.: Família Silva"]').inputValue();
    console.log("PERSISTED FAMILY NAME:", persistedVal);
    if (persistedVal !== "Família Mendes (QA)") throw new Error("localStorage persistence failed");

    // 3b. Test Emergency Hospital Full-Screen Modal
    await page.getByRole("button", { name: /Ficha Hospitalar/i }).click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(QA_DIR, "app-emergency-modal.png") });
    await page.getByRole("button", { name: /Fechar ficha de emergência/i }).click();
    await page.waitForTimeout(200);

    // 3c. Test PIN activation, lock screen & unlock
    await page.getByRole("button", { name: /^PIN$/i }).click();
    await page.locator('input[placeholder="Ex.: 1234"]').fill("2468");
    await page.locator('input[placeholder="Repita os 4 números"]').fill("2468");
    await page.getByRole("button", { name: /Ativar Trava de PIN/i }).click();
    await page.waitForTimeout(250);

    // Reopen PIN modal and click "Bloquear Tela Agora"
    await page.getByRole("button", { name: /PIN Ativo/i }).click();
    await page.getByRole("button", { name: /Bloquear Tela Agora/i }).click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(QA_DIR, "app-pin-lock.png") });

    // Unlock using keypad buttons 2, 4, 6, 8
    for (const d of ["2", "4", "6", "8"]) {
      await page.getByRole("button", { name: d, exact: true }).click();
    }
    await page.waitForTimeout(350);
    const unlockedHeading = await page.locator("h1").textContent();
    console.log("UNLOCKED HEADING:", unlockedHeading?.trim());

    // 3d. Test 1-Click Filled PDF Generation
    await page.getByRole("button", { name: /Gerar PDF/i }).click();
    const [filledDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Gerar PDF Preenchido em 1 Clique/i }).click(),
    ]);
    const filledPath = path.join(QA_DIR, filledDownload.suggestedFilename());
    await filledDownload.saveAs(filledPath);
    const filledSize = fs.statSync(filledPath).size;
    console.log("FILLED PDF GENERATED:", filledDownload.suggestedFilename(), filledSize, "bytes");
    if (filledSize < 5000) throw new Error("Filled PDF too small: " + filledSize);

    // 3e. Test Blank Printable PDF Generation
    await page.getByRole("button", { name: /Gerar PDF/i }).click();
    const [blankDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Baixar PDF em Branco/i }).click(),
    ]);
    const blankPath = path.join(QA_DIR, blankDownload.suggestedFilename());
    await blankDownload.saveAs(blankPath);
    const blankSize = fs.statSync(blankPath).size;
    console.log("BLANK PDF GENERATED:", blankDownload.suggestedFilename(), blankSize, "bytes");
    if (blankSize < 3000) throw new Error("Blank PDF too small: " + blankSize);

    await ctx.close();
  }

  // 4. Mobile WebApp Demo (390x844)
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push("[app-mobile] " + m.text()); });
    page.on("pageerror", (e) => pageErrors.push("[app-mobile] " + e.message));

    await page.goto(BASE_URL + "/app?demo=1", { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(QA_DIR, "app-mobile-demo.png") });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    console.log("APP MOBILE OVERFLOW:", overflow);
    await ctx.close();
  }

  await browser.close();
  console.log("CONSOLE ERRORS:", consoleErrors.length, consoleErrors);
  console.log("PAGE ERRORS:", pageErrors.length, pageErrors);

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    process.exitCode = 1;
  }
} finally {
  server.kill("SIGTERM");
}
