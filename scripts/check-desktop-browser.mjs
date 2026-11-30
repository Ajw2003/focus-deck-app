// scripts/check-desktop-browser.mjs -- real-Chromium check of the wide-screen desk (#128, #130, #129)
// at 1440x900 in dark and light: one screen at a time from the rail (#135), the wallets laid flat with every
// card showing, one click to pick a folder (the categories narrow), a click on a category draws, the
// in-tray filed by clicks alone, project folders on paper in both themes, and resizing to a phone
// width brings the flip-through wallets back (and back again).
// Usage: CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome node scripts/check-desktop-browser.mjs
// Serves the repo root itself on 127.0.0.1:8134 for the length of the run (no separate server).
// Screenshots: docs/generated/pr128/.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { join, extname, normalize } from 'node:path';
import { cab, fileKeys, chooseFile, openKey } from './lib/cabinet.mjs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'docs/generated/pr128/');
mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8134/app/';
const STATE_KEY = 'focusdeck-state-v1';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const rel = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '');
  let file = join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(8134, '127.0.0.1', ok));

const results = [];
const check = (name, ok, extra = '') => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  [' + extra + ']' : '')); };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });

const cats = ['Chore', 'Study', 'Bug', 'Art', 'Errand', 'Music'].map((n, i) => ({ id: 'c' + i, name: n, color: ['#3E8E5E', '#4D6FB8', '#C9584F', '#C2731E', '#8A6FB8', '#2F8F8F'][i] }));
const names = { Home: ['Bins out Thursday', 'Mop the kitchen', 'Fix the gate latch'], School: ['Read chapter 4', 'History essay draft'], Website: ['Footer link to old blog', 'Contact form sends twice'], Band: ['Learn the bridge'], Garden: ['Plant the bulbs', 'Fix the hose'] };
const projects = Object.entries(names).map(([n, ts], i) => ({ id: 'p' + i, name: n, color: ['#3E8E5E', '#4D6FB8', '#C9584F', '#8A6FB8', '#2F8F8F'][i],
  tasks: ts.map((t, j) => ({ id: 'p' + i + 't' + j, title: t, status: 'next', categoryIds: [cats[(i + j) % 6].id], priority: ['high', 'medium', 'low'][j % 3] })) }));
const seed = { projects, categories: cats, inbox: [{ id: 'i1', text: 'Call the dentist', createdAt: Date.now() - 3600e3 }], completedLog: [], deletedTaskIds: {}, choosingMode: { mode: 'twice', updatedAt: 1 } };

async function open(scheme, viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport, colorScheme: scheme, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => check(`[${scheme}] no page error: ` + e.message, false));
  await page.addInitScript(([s, k]) => { if (!localStorage.getItem(k)) { localStorage.setItem('focusdeck-onboarding', 'done'); localStorage.setItem('focusdeck-screen', 'focus'); localStorage.setItem(k, JSON.stringify(s)); } }, [seed, STATE_KEY]);
  await page.goto(BASE);
  await page.click('[data-action="set-screen"][data-screen="focus"]');
  await page.waitForSelector('.focus-active'); await page.click('[data-action="focus-choose"]'); // #283: Focus opens on a task; Choose… leads to the questions
  await page.waitForSelector('.cab');
  await page.waitForTimeout(400);
  return { ctx, page };
}
const keys = (page, w) => page.$$eval(`[data-wallet="${w}"] .sleeve`, (els) => els.map((e) => e.dataset.key));
const visibleCards = (page, w) => page.$$eval(`[data-wallet="${w}"] .sleeve`, (els) => {
  const row = els[0].parentElement.getBoundingClientRect(); // the strip clips what is past its edge (#253)
  return els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= row.left - 2 && r.right <= row.right + 2; }).length;
});
const drawersShown = (page) => page.$$eval(cab('projects') + ' .cab-drawer', (ds) => ds.filter((d) => { const b = d.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth; }).length);
const click = async (page, w, key) => {
  const b = await (await page.$(`[data-wallet="${w}"] .sleeve[data-key="${key}"] .icard`)).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(300);
};

for (const scheme of ['dark', 'light']) {
  const tag = `[${scheme}]`;
  const { ctx, page } = await open(scheme);

  // one screen at a time (#135): the rail on the left, Focus alone on its screen
  const rail = await (await page.$('.rail')).boundingBox();
  const screen = await (await page.$('.screen-focus')).boundingBox();
  check(`${tag} the rail sits on the left, beside the Focus screen`, rail.x + rail.width <= screen.x && rail.width < 300, JSON.stringify({ rail: Math.round(rail.x + rail.width), screen: Math.round(screen.x) }));
  check(`${tag} the Focus screen shows only the picker: no tray, no folders`, !(await page.$('.inbox-card')) && !(await page.$(cab('projects-tab'))));
  check(`${tag} + Jot is in the header, no jot box`, await page.isVisible('#jot-open') && !(await page.$('#capture-input')));
  check(`${tag} Sort shows its count on the rail`, ((await page.$eval('.rail [data-screen="sort"]', (e) => e.textContent)) || '').includes('1'));
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(`${tag} no sideways page scroll`, wide <= 0, 'overflow ' + wide + 'px');

  // the filing cabinet: every drawer showing at once on a wide screen (2026-11-15)
  check(`${tag} every drawer shows at once`, (await drawersShown(page)) === (await page.$$(cab('projects') + ' .cab-drawer')).length);
  await page.screenshot({ path: OUT + `desktop-${scheme}.png` });

  // typing a name opens its file: the categories narrow to it, nothing drawn yet
  await page.focus(cab('projects'));
  await page.keyboard.type('band'); // Band: one task, category c3 (Art)
  await page.waitForTimeout(500);
  check(`${tag} typing a name opens that project's file`, (await openKey(page, 'projects')) === 'p3' && !(await page.$('.focus-active')));
  await page.click('[data-action="focus-next"]'); // the second question, "What kind of work?"
  await page.waitForSelector('[data-wallet="categories"] .sleeve');
  const catKeys = await keys(page, 'categories');
  check(`${tag} five category cards show at once (was: every card)`, (await visibleCards(page, 'categories')) === Math.min(5, catKeys.length), catKeys.length + ' cards');
  check(`${tag} no hint line on the Focus questions`, !(await page.$('.flip-hint')));
  const narrowed = await keys(page, 'categories');
  check(`${tag} the categories narrow to that folder`, narrowed.includes('c3') && !narrowed.includes('c1'), narrowed.join());
  // one click on a category draws
  await click(page, 'categories', 'c3');
  if (await page.$('[data-action="focus-show"]')) await page.click('[data-action="focus-show"]'); // a kind card draws on its own (#270)
  await page.waitForSelector('.focus-active', { timeout: 3000 }).catch(() => {});
  const title = await page.$eval('.focus-title', (e) => e.textContent).catch(() => '');
  check(`${tag} one click on a category draws from the picked folder`, title === 'Learn the bridge', title);
  await page.screenshot({ path: OUT + `desktop-${scheme}-drawn.png` });

  // the Projects tab: the project cards, nothing else
  await page.click('.rail [data-screen="projects"]');
  await page.waitForTimeout(300);
  check(`${tag} Projects shows the project files, not the picker or the tray`, (await fileKeys(page, 'projects-tab')).length === 5 && !(await page.$('.focus-card')) && !(await page.$('.inbox-card')));
  await page.screenshot({ path: OUT + `desktop-${scheme}-projects.png` });
  await page.reload();
  await page.waitForTimeout(300);
  check(`${tag} the app reopens on Today after a reload`, !!(await page.$('.rail [data-screen="today"][aria-current="page"]')));
  await ctx.close();
}

// the in-tray by clicks alone
{
  const { ctx, page } = await open('dark');
  await page.click('.rail [data-screen="sort"]');
  await page.waitForTimeout(300);
  check('Sort: its own screen, the tray alone', !!(await page.$('.screen-sort .inbox-card')) && !(await page.$('.focus-card')) && !(await page.$(cab('projects-tab'))));
  await page.click('[data-action="sort-next"]'); // the first Sort screen is the slip; step 1 is the project carousel
  await page.waitForSelector('[data-wallet="tray-folders"]');
  await chooseFile(page, 'tray-folders', 'p1');
  await page.click('.sort-foot .file-btn');
  await page.click('.sort-picks [data-field="priority"][data-value="high"]');
  await page.click('.sort-foot .file-btn');
  await page.waitForSelector('[data-wallet="tray-flags"]');
  await page.waitForTimeout(300);
  await click(page, 'tray-flags', 'c1');
  check('in-tray: a click picks the folder and one sticks a flag', ((await page.$eval('.slip-dest', (e) => e.textContent)) || '').includes('School') && (await page.$$('.slip-flag')).length === 1);
  await page.screenshot({ path: OUT + 'desktop-dark-tray.png' });
  await page.click('.sort-foot .file-btn');
  for (let i = 0; i < 5; i++) { await page.click('.sort-foot .dk-skip'); await page.waitForTimeout(100); }
  await page.click('.file-btn[data-action="unsorted-file"]');
  await page.waitForTimeout(300);
  const st = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), STATE_KEY));
  const filed = st.projects.find((p) => p.id === 'p1').tasks.find((t) => t.title === 'Call the dentist');
  check('in-tray: filed into School with the flag', !!filed && filed.categoryIds.includes('c1'));
  await ctx.close();
}

// resizing: phone width shows one drawer at a time with labels, and wide shows every drawer again
{
  const { ctx, page } = await open('dark');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  check('narrowed to a phone: one drawer at a time, with labels', (await drawersShown(page)) === 1 && await page.isVisible(cab('projects') + ' .cab-labels'));
  const bar = await page.evaluate(() => { const r = document.querySelector('.rail').getBoundingClientRect(); return { bottom: Math.round(r.bottom), width: Math.round(r.width) }; });
  check('narrowed to a phone: the rail becomes a bar along the bottom', bar.bottom === 844 && bar.width === 390, JSON.stringify(bar));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  check('widened again: every drawer shows again, no labels', (await drawersShown(page)) === (await page.$$(cab('projects') + ' .cab-drawer')).length && !(await page.isVisible(cab('projects') + ' .cab-labels')));
  await ctx.close();
}

await browser.close();
server.close();
const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
