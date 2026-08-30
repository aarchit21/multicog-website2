import { existsSync } from 'node:fs';
import { cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { root } from './tooling.mjs';
import { startServer } from './serve.mjs';

process.env.PLAYWRIGHT_BROWSERS_PATH ||= path.join(root, '.tools', 'playwright');
const { chromium } = await import('playwright');
const { server, port } = await startServer({ port: 0, quiet: true });
const presentationRoot = `/${(process.env.PRESENTATION_ROOT || 'multicog-website').replace(/^\/+|\/+$/g, '')}/`;
const base = `http://127.0.0.1:${port}${presentationRoot}`;
const installedChrome = process.platform === 'win32' && existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : undefined;
const browser = await chromium.launch({ executablePath: installedChrome });
const hubShots = path.join(root, 'presentation', 'screenshots');
const artifacts = path.join(root, 'artifacts', 'screenshots');
await mkdir(hubShots, { recursive: true });
await mkdir(artifacts, { recursive: true });

async function capture(url, viewport, target, action) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight * 0.75, 320);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 35));
    }
    window.scrollTo(0, 0);
  });
  if (action) await action(page);
  await page.screenshot({ path: target, fullPage: true });
  await context.close();
}

for (const design of ['design-1', 'design-2', 'design-3', 'design-4']) {
  const desktop = path.join(hubShots, `${design}-home-desktop.png`);
  await capture(`${base}${design}/`, { width: 1440, height: 900 }, desktop);
  await cp(desktop, path.join(artifacts, `${design}-home-desktop.png`));
  await capture(`${base}${design}/`, { width: 390, height: 844 }, path.join(artifacts, `${design}-home-mobile.png`));
  await capture(`${base}${design}/`, { width: 390, height: 844 }, path.join(artifacts, `${design}-menu-mobile.png`), async (page) => {
    await page.locator('[data-mobile-toggle]').click();
    await page.waitForTimeout(150);
  });
  await capture(`${base}${design}/publication/`, { width: 1024, height: 768 }, path.join(artifacts, `${design}-publications.png`));
  await capture(`${base}${design}/publication/praxis/`, { width: 1024, height: 768 }, path.join(artifacts, `${design}-detail-praxis.png`));
}

const outputThumbs = path.join(root, 'dist', 'presentation-assets', 'screenshots');
await mkdir(outputThumbs, { recursive: true });
await cp(hubShots, outputThumbs, { recursive: true, force: true });
await capture(base, { width: 1440, height: 900 }, path.join(artifacts, 'hub-desktop.png'));
await capture(base, { width: 390, height: 844 }, path.join(artifacts, 'hub-mobile.png'));
await browser.close();
await new Promise((resolve) => server.close(resolve));
console.log(`Updated hub thumbnails and captured review screenshots in ${artifacts}`);
