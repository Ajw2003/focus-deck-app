// scripts/check-site-browser.mjs -- the sales page (index.html), privacy.html and terms.html: every section is
// there, every same-site link and image resolves, Buy explains itself before the shop exists, and nothing
// scrolls sideways on a phone. Run: node scripts/check-site-browser.mjs [screenshot dir]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');

const PORT = 8241, B = 'http://127.0.0.1:' + PORT + '/', shots = process.argv[2];
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: new URL('..', import.meta.url).pathname, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const results = [];
const check = (ok, name) => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name); };
try {
  for (const [label, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 900 }]]) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(B); await page.waitForLoadState('load');
    for (const id of ['hero', 'features', 'how', 'pricing', 'install', 'github', 'faq']) check(!!(await page.$('#' + id)), `[${label}] section #${id}`);
    for (const img of await page.$$('.shots img, .shot-wide img')) await img.scrollIntoViewIfNeeded(); // they load lazily
    await page.waitForTimeout(500);
    check(await page.$$eval('.shots img, .shot-wide img', (imgs) => imgs.length === 4 && imgs.every((i) => i.complete && i.naturalWidth > 0)), `[${label}] all 4 screenshots load`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `[${label}] nothing scrolls sideways`);
    if (shots) await page.screenshot({ path: join(shots, 'site-' + label + '.png'), fullPage: true });
    await page.click('#buy-btn');
    check((await page.textContent('#buy-note')).includes('shop opens soon'), `[${label}] Buy explains the shop isn't open yet`);
    check(errors.length === 0, `[${label}] no page errors ${errors.join(' | ')}`);
    await page.close();
  }
  // every same-site link on the three pages resolves
  const page = await browser.newPage();
  const hrefs = new Set();
  for (const p of ['', 'privacy.html', 'terms.html']) {
    await page.goto(B + p);
    (await page.$$eval('a[href]', (as) => as.map((a) => a.href))).filter((h) => h.startsWith(B)).forEach((h) => hrefs.add(h.split('#')[0]));
  }
  for (const h of hrefs) { const r = await page.request.get(h); check(r.ok(), 'link ' + h.replace(B, '/') + ' ' + r.status()); }
} finally { await browser.close(); srv.kill(); }
console.log(results.filter(Boolean).length + '/' + results.length + ' passed');
process.exit(results.every(Boolean) ? 0 : 1);
