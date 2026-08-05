#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

function usage(exitCode = 1) {
  console.error("Usage: node export-pdf.mjs <in.html> <out.pdf>");
  process.exit(exitCode);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) usage(0);
  const [htmlPath, pdfPath] = args;
  if (!htmlPath || !pdfPath) usage(1);

  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    console.error(
      "Missing playwright. Run: cd skills/resume && npm install && npx playwright install chromium",
    );
    process.exit(1);
  }

  const absHtml = resolve(htmlPath);
  const absPdf = resolve(pdfPath);
  mkdirSync(dirname(absPdf), { recursive: true });

  const browser = await playwright.chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(absHtml).href, { waitUntil: "networkidle" });
    await page.pdf({
      path: absPdf,
      format: "A4",
      printBackground: true,
      margin: {
        top: "12mm",
        right: "14mm",
        bottom: "12mm",
        left: "14mm",
      },
    });
    console.log(`Wrote ${absPdf}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
