// scripts/check-pro-browser.mjs -- Free vs Pro (docs/4-systems/pro.md): a new person gets the simple tabs and
// More tools; all tools and sync setup are refused without Pro; a saved copy can be brought back; someone with
// data from before Pro is a founder with every tab. Run: node scripts/check-pro-browser.mjs [screenshot dir]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');

const PORT = 8237, B = 'http://127.0.0.1:' + PORT + '/app/', shots = process.argv[2];
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: new URL('..', import.meta.url).pathname, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const results = [], errors = [];
const check = (ok, name) => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name); };
const shot = (p, name) => shots ? p.screenshot({ path: join(shots, name) }) : null;
const now = Date.now();
const copy = { projects: [{ id: 'p1', name: 'Garden', updatedAt: now, tasks: [{ id: 't1', title: 'Water the tomatoes', status: 'next', updatedAt: now }] }], inbox: [], categories: [] };
async function open(viewport) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  return [ctx, page];
}
try {
  // A new person
  let [ctx, page] = await open({ width: 390, height: 844 });
  await page.goto(B); await page.waitForTimeout(700);
  check(await page.evaluate(() => localStorage.getItem('focusdeck-tools')) === 'simple', 'a new person starts on the simple plan');
  await page.evaluate(() => localStorage.setItem('focusdeck-onboarding', 'done'));
  await page.reload(); await page.waitForTimeout(700);
  const tabs = await page.$$eval('.rail .rail-label', (els) => els.map((e) => e.textContent));
  check(tabs.join() === 'Today,Sort,Focus,More tools', 'simple tabs: ' + tabs.join(', '));
  await shot(page, 'simple-phone.png');
  await page.click('.rail-more'); await page.waitForTimeout(600);
  check(page.url().endsWith('settings.html#tools-section'), 'More tools opens Settings at Tabs');
  check(await page.$eval('#tools-section', (e) => e.classList.contains('open')), 'the Tabs row is open');
  await page.click('input[name=tools][value=all]');
  check((await page.textContent('#tools-msg')).includes('come with Pro'), 'All tools is refused without Pro');
  check(await page.$eval('input[name=tools][value=simple]', (e) => e.checked), 'the choice falls back to Simple');
  await page.click('#plan-section .set-head');
  await page.click('#licence-save');
  check((await page.textContent('#licence-msg')).includes('Paste the licence key'), 'an empty key asks for the key');
  await page.fill('#licence-input', 'ABC-123'); await page.click('#licence-save'); await page.waitForTimeout(200);
  check((await page.textContent('#licence-msg')).includes('shop isn’t open'), 'before the shop exists, a key is refused plainly');
  await shot(page, 'settings-plan.png');
  await page.goto(B + 'setup.html'); await page.waitForTimeout(400);
  check((await page.textContent('#setup')).includes('Sync comes with Pro'), 'sync setup says it comes with Pro');

  // Bring back a saved copy
  const file = join(mkdtempSync(join(tmpdir(), 'fd-')), 'focus-deck-copy-2026-12-02.json');
  writeFileSync(file, JSON.stringify(copy));
  await page.goto(B + 'settings.html'); await page.click('#restore-section .set-head');
  let [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#restore-choose')]);
  await chooser.setFiles(file); await page.waitForTimeout(400);
  check(/1 projects and 1 tasks/.test(await page.textContent('#restore-status')), 'restore says what it brought back');
  [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#restore-choose')]);
  await chooser.setFiles(file); await page.waitForTimeout(400);
  check(/1 projects and 1 tasks/.test(await page.textContent('#restore-status')), 'restoring the same copy twice makes no duplicates');
  const bad = file.replace('.json', '-bad.json'); writeFileSync(bad, '{"hello":1}');
  [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#restore-choose')]);
  await chooser.setFiles(bad); await page.waitForTimeout(300);
  check((await page.textContent('#restore-status')).includes('isn’t a Focus Deck copy'), 'a wrong file is refused');
  await page.goto(B); await page.waitForTimeout(700);
  check(await page.evaluate(() => JSON.stringify(window.focusDeckSaved()).includes('Water the tomatoes')), 'the restored task is saved');
  check(await page.evaluate(() => localStorage.getItem('focusdeck-tools')) === 'simple', 'restoring a copy does not make a founder');
  await ctx.close();

  // Someone with data from before Pro
  [ctx, page] = await open({ width: 1440, height: 900 });
  await page.addInitScript((s) => { if (!localStorage.getItem('focusdeck-state-v1')) { localStorage.setItem('focusdeck-state-v1', s); localStorage.setItem('focusdeck-onboarding', 'done'); } }, JSON.stringify(copy));
  await page.goto(B); await page.waitForTimeout(900);
  const all = await page.$$eval('.rail .rail-label', (els) => els.map((e) => e.textContent));
  check(all.includes('Roadmap') && all.includes('Review') && !all.includes('More tools'), 'a founder keeps every tab: ' + all.join(', '));
  await shot(page, 'founder-desktop.png');
  await page.goto(B + 'settings.html#plan-section'); await page.waitForTimeout(500);
  check((await page.textContent('#plan-status')).includes('before Pro existed'), 'Settings thanks the founder');
  check(await page.$eval('#plan-buy', (e) => e.hidden), 'a founder sees no Buy box');
  await page.goto(B + 'setup.html'); await page.waitForTimeout(400);
  check(!(await page.textContent('#setup')).includes('Sync comes with Pro'), 'a founder can set up sync');
  await ctx.close();
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
} finally { await browser.close(); srv.kill(); }
console.log(results.filter(Boolean).length + '/' + results.length + ' passed');
process.exit(results.every(Boolean) ? 0 : 1);
