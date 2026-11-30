// scripts/check-today-browser.mjs -- the Today tab (#292) in real Chromium at 390x844 and 1440x900, light and dark:
// opens on Today, add 3 via Enter, tick/untick keeps position, reload reopens on Today, the midnight rule on load, no sideways scroll.
// Usage: CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux/chrome node scripts/check-today-browser.mjs
// Serves the repo root on 127.0.0.1:8150. Screenshots: docs/generated/today-list/built-<phone|desk>-<light|dark>.png
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { join, extname, normalize } from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'docs/generated/today-list/');
mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8150/app/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const server = createServer((req, res) => {
  const rel = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '');
  let file = join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(8150, '127.0.0.1', ok));
let failed = 0;
const check = (name, ok, extra = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  [' + extra + ']' : '')); };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });
const SIZES = { phone: { width: 390, height: 844 }, desk: { width: 1440, height: 900 } };
const baseState = () => ({ projects: [{ id: 'pA', name: 'Home', color: '#3E8E5E', sortOrder: 1, tasks: [] }], inbox: [], completedLog: [], deletedTaskIds: {}, categories: [], projectCategories: [], today: [] });
const localDay = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const yesterday = localDay(new Date(Date.now() - 864e5));
const seed = (page, st, screen) => page.addInitScript(([s, scr]) => {
  if (localStorage.getItem('seeded')) return;
  localStorage.setItem('seeded', '1'); localStorage.setItem('focusdeck-onboarding', 'done');
  if (scr) localStorage.setItem('focusdeck-screen', scr);
  localStorage.setItem('focusdeck-state-v1', s);
}, [JSON.stringify(st), screen]);
const titles = (page) => page.$$eval('.td-row .td-title', (els) => els.map((e) => e.textContent));
const ticks = (page) => page.$$eval('.td-tick', (els) => els.map((e) => e.checked));

for (const size of Object.keys(SIZES)) for (const scheme of ['light', 'dark']) {
  const tag = size + '-' + scheme;
  const ctx = await browser.newContext({ viewport: SIZES[size], colorScheme: scheme, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => check(`[${tag}] no page error: ` + e.message, false));
  await seed(page, baseState(), 'review'); // a remembered tab must not win
  await page.goto(BASE + 'index.html');
  await page.waitForSelector('.screen-today');
  check(`[${tag}] fresh load opens on Today`, (await page.$eval('.rail-item.is-on .rail-label', (e) => e.textContent)) === 'Today');
  check(`[${tag}] Today is the first tab`, (await page.$eval('.rail > .rail-item .rail-label', (e) => e.textContent)) === 'Today');
  check(`[${tag}] empty state shown`, !!(await page.$('.td-none')));
  for (const t of ['one', 'two', 'three']) { await page.fill('#today-input', t); await page.press('#today-input', 'Enter'); }
  check(`[${tag}] three tasks added with Enter`, (await titles(page)).join() === 'one,two,three');
  check(`[${tag}] focus stays in the add box`, await page.evaluate(() => document.activeElement.id === 'today-input'));
  const box = await page.$eval('.td-tick', (e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); });
  check(`[${tag}] tick box at least 24px`, box >= 24, String(box));
  await page.click('.td-row:nth-child(2) .td-tick'); await page.waitForTimeout(150);
  check(`[${tag}] ticked row stays in place, crossed out`, (await titles(page)).join() === 'one,two,three' && (await ticks(page)).join() === 'false,true,false'
    && (await page.$eval('.td-row:nth-child(2) .td-title', (e) => getComputedStyle(e).textDecorationLine)) === 'line-through');
  await page.screenshot({ path: OUT + `built-${size}-${scheme}.png` });
  await page.click('.td-row:nth-child(2) .td-tick'); await page.waitForTimeout(150);
  check(`[${tag}] unticked again`, (await ticks(page)).join() === 'false,false,false');
  await page.reload(); await page.waitForSelector('.screen-today');
  check(`[${tag}] reload opens on Today with the 3 rows`, (await titles(page)).join() === 'one,two,three');
  check(`[${tag}] no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await ctx.close();

  // Bring in from projects (#293): the sheet, due-today first, add, tick
  const ctx3 = await browser.newContext({ viewport: SIZES[size], colorScheme: scheme, serviceWorkers: 'block' });
  const p3 = await ctx3.newPage();
  const sb = baseState(); const tdy = localDay(new Date());
  sb.projects[0].tasks = [{ id: 'k1', title: 'no date', status: 'todo' }, { id: 'k2', title: 'due now', status: 'todo', deadline: tdy }, { id: 'k3', title: 'another', status: 'todo' }, { id: 'k4', title: 'finished one', status: 'done' }];
  await seed(p3, sb);
  await p3.goto(BASE + 'index.html'); await p3.waitForSelector('.screen-today');
  check(`[${tag}] no view switch on Today`, !(await p3.$('.vs-tape')));
  await p3.click('.td-bring'); await p3.waitForSelector('.td-offer');
  const offered = await p3.$$eval('.td-offer .vs-name', (els) => els.map((e) => e.textContent));
  check(`[${tag}] sheet: due-today first, done not listed`, offered[0] === 'due now' && offered.length === 3 && !offered.includes('finished one'), offered.join());
  check(`[${tag}] sheet: due-today note`, (await p3.$eval('.td-offer .td-due', (e) => e.textContent)) === 'due today');
  const mids = await p3.evaluate(() => ['.org .dk-board', '.vs-pop.dk-sheet'].map((s) => { const b = document.querySelector(s).getBoundingClientRect(); return Math.round(b.left + b.width / 2); }));
  check(`[${tag}] sheet centred under the Today clipboard`, Math.abs(mids[0] - mids[1]) <= 2, mids.join(' vs '));
  await p3.screenshot({ path: OUT + `built-bring-${size}-${scheme}.png` });
  await p3.click('.td-offer'); await p3.waitForTimeout(150);
  check(`[${tag}] picked task is on the list with its chip, no longer offered`, (await titles(p3)).join() === 'due now' && (await p3.$$eval('.td-row .td-chip', (e) => e.map((x) => x.textContent))).join() === 'Home'
    && (await p3.$$eval('.td-offer .vs-name', (els) => els.map((e) => e.textContent))).join() === 'no date,another');
  await p3.keyboard.press('Escape');
  check(`[${tag}] Escape closes the sheet`, !(await p3.$('.td-offer')));
  await p3.click('.td-tick'); await p3.waitForTimeout(150);
  check(`[${tag}] ticking marks the project task done`, await p3.evaluate(() => JSON.parse(localStorage.getItem('focusdeck-state-v1')).projects[0].tasks.find((t) => t.id === 'k2').status === 'done'));
  check(`[${tag}] bring: no sideways scroll`, await p3.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await ctx3.close();

  // the midnight rule: yesterday's ticked row goes, the unticked one is first
  const ctx2 = await browser.newContext({ viewport: SIZES[size], colorScheme: scheme, serviceWorkers: 'block' });
  const p2 = await ctx2.newPage();
  const st = baseState();
  st.today = [{ id: 'td1', text: 'finished', taskId: null, done: true, day: yesterday, createdAt: 1, updatedAt: 1 }, { id: 'td2', text: 'carried', taskId: null, done: false, day: yesterday, createdAt: 2, updatedAt: 2 }];
  await seed(p2, st);
  await p2.goto(BASE + 'index.html'); await p2.waitForSelector('.screen-today');
  check(`[${tag}] yesterday: ticked row gone, unticked first`, (await titles(p2)).join() === 'carried' && (await ticks(p2)).join() === 'false', (await titles(p2)).join());
  check(`[${tag}] yesterday: no sideways scroll`, await p2.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await ctx2.close();
}
await browser.close(); server.close();
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
process.exit(failed ? 1 : 0);
