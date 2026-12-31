import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";

const PORT = 4391;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort", "--bypass-lock", "--host", "127.0.0.1"], { stdio: "pipe" });
async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(BASE_URL); if (r.ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("no server");
}
fs.mkdirSync("/tmp/appshots", { recursive: true });
try {
  await waitForServer();
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, acceptDownloads: true, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE_URL + "/app?demo=1", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // hide demo banner for clean product screenshots
  await page.addStyleTag({ content: ".bg-amber-100.border-b { display: none !important; }" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: "/tmp/appshots/app-documentos.png" });

  const tabs = [
    ["Bancos & Pix", "app-bancos"],
    ["Senhas", "app-senhas"],
    ["Hospital", "app-hospital"],
    ["12 Cartas", "app-cartas"],
  ];
  for (const [label, name] of tabs) {
    const ok = await page.evaluate((lbl) => {
      const btns = [...document.querySelectorAll("button")].filter((b) => b.offsetParent !== null && (b.textContent || "").trim() === lbl);
      if (!btns.length) return false;
      btns[0].click();
      return true;
    }, label);
    if (!ok) {
      console.log("URL", page.url());
      console.log(await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => JSON.stringify(b.textContent)).join(" | ")));
      throw new Error("tab not found: " + label);
    }
    await page.waitForTimeout(350);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `/tmp/appshots/${name}.png` });
  }

  await page.getByRole("button", { name: "SOS", exact: true }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "/tmp/appshots/app-sos.png" });
  await page.getByRole("button", { name: /Fechar ficha de emergência/i }).click();
  await page.waitForTimeout(200);

  await page.getByRole("button", { name: /Gerar PDF/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/appshots/app-pdf-modal.png" });
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Gerar PDF Preenchido em 1 Clique/i }).click(),
  ]);
  await dl.saveAs("/tmp/appshots/demo.pdf");
  await browser.close();
  console.log("captured", fs.readdirSync("/tmp/appshots"));
} finally {
  server.kill("SIGTERM");
}
