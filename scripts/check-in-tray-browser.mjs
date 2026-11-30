// scripts/check-in-tray-browser.mjs -- real-Chromium check of the Unsorted in-tray (#121).
// Usage: CHROMIUM=/opt/pw-browsers/chromium-1194/chrome-linux/chrome node scripts/check-in-tray-browser.mjs
// Serves the repo root itself on 127.0.0.1:8126 for the length of the run (no separate server),
// seeds localStorage, and checks the tray in dark and light: the top slip, choosing a folder and
// flags (and choosing again to undo), filing into the right project with the right labels, Later,
// a task slip (no folder wallet, Save, Save with nothing = to the back), Done already and Delete.
// Screenshots: docs/generated/pr121/.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { join, extname, normalize } from 'node:path';
import { cab, everyFile, fileKeys, chooseFile, openFile, openKey } from './lib/cabinet.mjs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'docs/generated/pr121/');
mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8126/app/';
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
await new Promise((ok) => server.listen(8126, '127.0.0.1', ok));

const task = (id, title, cats) => ({ id, title, status: 'next', categoryIds: cats, priority: null, sortOrder: 0 });
const now = Date.now();
const seed = (mode) => ({
  projects: [
    { id: 'pHome', name: 'Home', color: '#3E8E5E', tasks: [task('h1', 'Bins', ['c_chore']), task('h2', 'Mop', ['c_chore']), task('h3', 'Fix the gate latch', [])] },
    { id: 'pSchool', name: 'School', color: '#4D6FB8', tasks: [task('s1', 'Read chapter 4', ['c_study'])] },
  ],
  categories: [{ id: 'c_chore', name: 'Chore', color: '#3E8E5E' }, { id: 'c_study', name: 'Study', color: '#4D6FB8' }, { id: 'c_art', name: 'Art', color: '#C2731E' }],
  inbox: [
    { id: 'th1', text: 'Buy a birthday card for Gran before Saturday', createdAt: now - 3 * 60000 },
    { id: 'th2', text: 'Email Ms Patel about the trip', createdAt: now - 60000 },
    { id: 'th3', text: 'Old phone charger in the drawer', createdAt: now - 30000 },
  ],
  completedLog: [], deletedTaskIds: [],
  choosingMode: { mode, updatedAt: 1 },
});

const results = [];
const check = (name, ok, extra = '') => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  [' + extra + ']' : '')); };

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });

async function open(mode, scheme) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => check(`[${mode}/${scheme}] no page error: ` + e.message, false));
  page.on('dialog', (d) => d.accept());
  await page.addInitScript(([s, key]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(s)); if (!localStorage.getItem('focusdeck-screen')) localStorage.setItem('focusdeck-screen', 'sort'); }, [seed(mode), STATE_KEY]);
  await page.goto(BASE);
  await page.click('[data-action="set-screen"][data-screen="sort"]');
  await page.waitForSelector('.jot-slip');
  await page.waitForTimeout(300);
  return { ctx, page };
}
const stored = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STATE_KEY);
const slipText = (page) => page.$eval('.jot-slip .slip-text', (e) => e.textContent);
const trayCount = (page) => page.$eval('.tray-count', (e) => e.textContent.trim());
const flagsOnSlip = (page) => page.$$eval('.slip-flags .slip-flag', (els) => els.map((e) => e.textContent));
// Flip a tray wallet to a card (as a swipe would: a card off the edge can't be tapped), then tap
// it; in tap-twice mode the first tap lifts it, the second chooses.
async function choose(page, wallet, key, mode) {
  if (wallet === 'tray-folders') return chooseFile(page, wallet, key); // projects are files in the filing cabinet (2026-11-15): open one, then tap it again
  const sel = '[data-wallet="' + wallet + '"] .sleeve[data-key="' + key + '"] .icard';
  await page.$eval(sel, (el) => el.scrollIntoView({ block: 'center', inline: 'center' }));
  await page.waitForTimeout(300); // the snap settles and the wallet records the facing card
  for (let i = 0; i < (mode === 'twice' ? 2 : 1); i++) {
    const box = await (await page.$(sel)).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(450); // let a flip settle before the next tap
  }
  await page.waitForTimeout(150);
}

const stamp = (page) => page.$eval('.sort-foot .file-btn, .one-stamp .file-btn', (b) => ({ text: b.textContent.trim(), disabled: b.disabled }));
const skipTo = async (page, n) => { for (let i = 0; i < n; i++) { await page.click('.sort-foot .dk-skip'); await page.waitForTimeout(120); } };

for (const [mode, scheme] of [['tap', 'dark'], ['twice', 'light']]) {
  const tag = `[${mode}/${scheme}]`;
  const { ctx, page } = await open(mode, scheme);

  check(`${tag} tray shows the oldest thought first`, (await slipText(page)).startsWith('Buy a birthday card'), await slipText(page));
  check(`${tag} count reads "4 to sort" (3 thoughts + 1 unlabelled task)`, (await trayCount(page)) === '4 to sort', await trayCount(page));
  check(`${tag} the start screen is the slip and a Sort this one stamp, no choices yet`, (await stamp(page)).text === 'Sort this one' && !(await page.$('[data-wallet]')));
  await page.click('[data-action="sort-next"]');
  await page.waitForSelector('[data-wallet="tray-folders"]');
  check(`${tag} step 1 has a folder wallet and Next is off until a folder is chosen`, (await stamp(page)).text === 'Next' && (await stamp(page)).disabled && !(await page.$('.step-why')));
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`${tag} no sideways page scroll`, wide <= 0, 'overflow ' + wide + 'px');
  await page.screenshot({ path: OUT + `${scheme}-${mode}-thought.png` });

  await choose(page, 'tray-folders', 'pSchool', mode);
  check(`${tag} choosing a folder puts it on the slip`, (await page.$eval('.slip-dest', (e) => e.textContent)).trim() === 'School', await page.$eval('.slip-dest', (e) => e.textContent));
  check(`${tag} Next is on once there is a folder`, !(await stamp(page)).disabled);
  await choose(page, 'tray-folders', 'pSchool', mode);
  check(`${tag} choosing the folder again clears it`, (await page.$eval('.slip-dest', (e) => e.textContent)) === 'No project yet');
  await choose(page, 'tray-folders', 'pHome', mode);

  await page.click('.sort-foot .file-btn');
  check(`${tag} step 2 waits for a priority (a thought needs one)`, (await page.textContent('.sort-q')) === 'How important?' && (await stamp(page)).disabled && !(await page.$('.sort-foot .dk-skip')));
  await page.click('.sort-flags [data-level="high"]');
  await page.click('.sort-foot .file-btn');
  await page.waitForSelector('[data-wallet="tray-flags"]');
  await page.waitForTimeout(300);
  await choose(page, 'tray-flags', 'c_chore', mode);
  await choose(page, 'tray-flags', 'kind:reminder', mode);
  check(`${tag} chosen flags stick to the slip`, JSON.stringify(await flagsOnSlip(page)) === '["Chore","Reminder"]', (await flagsOnSlip(page)).join());
  await choose(page, 'tray-flags', 'c_chore', mode);
  check(`${tag} choosing a flag again takes it off`, JSON.stringify(await flagsOnSlip(page)) === '["Reminder"]', (await flagsOnSlip(page)).join());
  await choose(page, 'tray-flags', 'c_chore', mode);
  await page.screenshot({ path: OUT + `${scheme}-${mode}-flagged.png` });

  await page.click('.sort-foot .file-btn'); // labels -> due, then Skip on through steps 4 to 8 to the receipt
  await skipTo(page, 5);
  check(`${tag} step 9 is the receipt with Save to Home`, (await page.textContent('.sort-q')) === 'All good?' && (await stamp(page)).text === 'Save to Home');
  await page.click('[data-action="unsorted-file"]');
  await page.waitForTimeout(300);
  let st = await stored(page);
  const filed = st.projects.find((p) => p.id === 'pHome').tasks.find((t) => t.title.startsWith('Buy a birthday card'));
  const reminder = st.categories.find((c) => c.name === 'reminder');
  check(`${tag} Save puts the thought in Home with its flags`, !!filed && !!reminder && filed.categoryIds.includes('c_chore') && filed.categoryIds.includes(reminder.id) && filed.priority === 'high', JSON.stringify(filed && filed.categoryIds));
  check(`${tag} the thought leaves the tray`, !st.inbox.some((i) => i.id === 'th1') && (await trayCount(page)) === '3 to sort', await trayCount(page));
  check(`${tag} a "Filed to Home ✓" slip says where it went, with Open`, ((await page.textContent('.toast')) || '').includes('Filed to Home ✓') && !!(await page.$('.toast [data-action="open-added-task"]')));
  check(`${tag} the next slip starts clean`, (await slipText(page)).startsWith('Email Ms Patel') && (await flagsOnSlip(page)).length === 0 && (await stamp(page)).text === 'Sort this one');

  await page.click('[data-action="sort-menu"]');
  check(`${tag} the ⋯ drawer offers Add notes, Done already, Later and Delete`, JSON.stringify(await page.$$eval('.sort-drawer .dk-choice', (e) => e.map((x) => x.dataset.action))) === '["sort-add-notes","unsorted-complete","unsorted-skip","unsorted-delete"]');
  await page.click('.sort-drawer [data-action="unsorted-skip"]');
  await page.waitForTimeout(200);
  check(`${tag} Later shows the next slip, the count is unchanged`, (await slipText(page)).startsWith('Old phone charger') && (await trayCount(page)) === '3 to sort');

  // Delete asks first (#220): Cancel keeps the thought, the card's Delete discards it
  await page.click('[data-action="sort-menu"]');
  await page.click('.sort-drawer [data-action="unsorted-delete"]');
  await page.waitForSelector('.move-dialog');
  check(`${tag} Delete asks first`, (await page.textContent('.move-dialog-text')).startsWith('Delete "Old phone charger') && (await page.textContent('.move-dialog [data-dialog="move"]')) === 'Delete');
  await page.click('.move-dialog [data-dialog="cancel"]');
  await page.waitForTimeout(200);
  st = await stored(page);
  check(`${tag} Cancel keeps the thought`, !(await page.$('.move-dialog')) && st.inbox.some((i) => i.id === 'th3') && (await trayCount(page)) === '3 to sort');
  await page.click('.sort-drawer [data-action="unsorted-delete"]');
  await page.click('.move-dialog [data-dialog="move"]');
  await page.waitForTimeout(200);
  st = await stored(page);
  check(`${tag} Delete discards the thought`, !st.inbox.some((i) => i.id === 'th3') && (await trayCount(page)) === '2 to sort');

  check(`${tag} next is the unlabelled task (Later sent the email to the back)`, (await slipText(page)) === 'Fix the gate latch', await slipText(page));
  await page.click('[data-action="sort-next"]');
  await page.waitForSelector('[data-wallet="tray-folders"]');
  check(`${tag} a task slip starts in its own project, Next is on`, (await page.$eval('.slip-dest', (e) => e.textContent)).trim() === 'Home' && !(await stamp(page)).disabled);
  for (let i = 0; i < 8; i++) { await page.click('.sort-foot .file-btn'); await page.waitForTimeout(100); }
  check(`${tag} a task slip reaches the receipt with Save to Home`, (await stamp(page)).text === 'Save to Home');
  await page.click('.sort-foot .file-btn'); // nothing chosen: to the back
  await page.waitForTimeout(200);
  check(`${tag} Save with no flags sends the task to the back`, (await slipText(page)).startsWith('Email Ms Patel'));
  await page.click('[data-action="sort-menu"]');
  await page.click('.sort-drawer [data-action="unsorted-skip"]');
  await page.waitForTimeout(200);
  await page.click('[data-action="sort-next"]');
  await page.click('.sort-foot .file-btn');
  await page.click('.sort-foot .file-btn');
  await page.waitForSelector('[data-wallet="tray-flags"]');
  await page.waitForTimeout(300);
  await choose(page, 'tray-flags', 'kind:fix', mode);
  check(`${tag} the Fix flag sticks to the task slip`, JSON.stringify(await flagsOnSlip(page)) === '["Fix"]', (await flagsOnSlip(page)).join() + ' facing=' + (await page.$eval('[data-wallet="tray-flags"]', (t) => t.dataset.facing + ' centre=' + (t.querySelector('.sleeve.is-centre') || {}).dataset?.key)));
  await page.screenshot({ path: OUT + `${scheme}-${mode}-task.png` });
  for (let i = 0; i < 6; i++) { await page.click('.sort-foot .file-btn'); await page.waitForTimeout(100); }
  await page.click('.sort-foot .file-btn');
  await page.waitForTimeout(300);
  st = await stored(page);
  const latch = st.projects.find((p) => p.id === 'pHome').tasks.find((t) => t.id === 'h3');
  const fixLabel = st.categories.find((c) => c.name === 'fix');
  check(`${tag} Save puts the flag on the task (Fix label made on first use)`, !!fixLabel && latch.categoryIds.includes(fixLabel.id), JSON.stringify(latch.categoryIds));

  await page.click('[data-action="sort-menu"]');
  await page.click('.sort-drawer [data-action="unsorted-complete"]');
  await page.waitForTimeout(300);
  st = await stored(page);
  check(`${tag} Done already clears the last thought`, !st.inbox.some((i) => i.id === 'th2'));
  check(`${tag} the empty tray says "All sorted ✓" and offers Organize`, ((await page.textContent('.tray-count')) || '').includes('All sorted ✓') && (await page.textContent('.sortflow [data-screen="tidy"]')).trim() === 'Organize');
  await page.screenshot({ path: OUT + `${scheme}-${mode}-empty.png` });
  await ctx.close();
}

await browser.close();
server.close();
const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
