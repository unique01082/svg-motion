// Usage: node scripts/bench-fps.mjs  (needs Chromium installed for Playwright)
import { createServer } from "vite";
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../test/bench/", import.meta.url));
const repo = fileURLToPath(new URL("../", import.meta.url));
const server = await createServer({
  root,
  server: { host: "127.0.0.1", port: 42872, fs: { allow: [repo] } },
  logLevel: "error",
});
await server.listen();
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
);
const runs = Number(process.env.RUNS ?? 3);
const out = [];
for (const preset of ["draw", "fade"]) {
  for (const paths of [100, 1000, 5000]) {
    const samples = [];
    for (let r = 0; r < runs; r++) {
      const ctx = await browser.newContext({
        viewport: { width: 800, height: 600 },
        reducedMotion: "no-preference",
      });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:42872/index.html");
      await page.waitForFunction(() => typeof window.runBench === "function");
      samples.push(
        await page.evaluate(
          ([n, p]) => window.runBench(n, p, 4000),
          [paths, preset],
        ),
      );
      await ctx.close();
    }
    samples.sort((a, b) => a.medianFps - b.medianFps);
    out.push({ ...samples[Math.floor(samples.length / 2)], runs });
    console.log(JSON.stringify(out.at(-1)));
  }
}
console.log("UA", await browser.version());
await browser.close();
await server.close();
