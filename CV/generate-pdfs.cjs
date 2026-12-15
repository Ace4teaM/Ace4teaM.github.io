const { chromium } = require("playwright");
const fs = require("node:fs/promises");
const path = require("node:path");

(async () => {
    const browser = await chromium.launch({ headless: true });
    try {
        await fs.mkdir(path.join(__dirname, "pdf"), { recursive: true });
        for (const profile of ["general", "development", "industrial", "ai"]) {
            const page = await browser.newPage();
            await page.goto("http://127.0.0.1:8000/CV/", { waitUntil: "load" });
            await page.locator("#btn-filter-" + profile).click();
            await page.evaluate(async () => {
                await document.fonts.ready;
                await Promise.all(Array.from(document.images, image => image.decode()));
            });
            await page.pdf({
                path: path.join(__dirname, "pdf", "CV_Thomas_AUGUEY_" + profile + ".pdf"),
                format: "A4",
                preferCSSPageSize: true,
                printBackground: true,
                displayHeaderFooter: false
            });
            await page.close();
        }
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
