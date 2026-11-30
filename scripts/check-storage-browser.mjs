// scripts/check-storage-browser.mjs -- the save is compressed, old localStorage backups move to IndexedDB,
// and an unreadable save is restored from IndexedDB on reload. Node tests can't reach IndexedDB; this can.
// Run: node scripts/check-storage-browser.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');

const PORT = 8241;
const KEY = 'focusdeck-state-v1';
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: new URL('..', import.meta.url).pathname, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const now = Date.now();
const seed = JSON.stringify({ projects: [{ id: 'p1', name: 'Home', tasks: Array.from({ length: 150 }, (_, i) => ({ id: 't' + i, title: 'Task number ' + i + ' for the house', status: 'todo', updatedAt: now - i * 977 })) }], categories: [], noteFace: { face: 'print', updatedAt: 1 } });
const legacy = JSON.stringify([1, 2, 3].map((n) => ({ at: now - n * 60e3, reason: 'old backup ' + n, raw: JSON.stringify({ projects: [{ id: 'old' + n, name: 'Old ' + n, tasks: [] }] }) })));

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const checks = {};
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.addInitScript(([s, b]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('focusdeck-state-v1', s);
    localStorage.setItem('focusdeck-state-backups', b);
    localStorage.setItem('focusdeck-onboarding', JSON.stringify({ done: true }));
  }, [seed, legacy]);
  await page.goto('http://127.0.0.1:' + PORT + '/app/');
  await page.fill('#today-input', 'Storage check task');
  await page.press('#today-input', 'Enter');
  await page.waitForTimeout(800);

  const raw = await page.evaluate((k) => localStorage.getItem(k), KEY);
  const backups = await page.evaluate(() => window.focusDeckBackups());
  checks['an old plain-JSON save still loads'] = (await page.evaluate(() => window.focusDeckSaved().projects[0].tasks.length)) === 150;
  checks['the save is written compressed'] = raw.startsWith('lz1:');
  checks['the compressed save is under a third of the JSON (' + raw.length + ' vs ' + seed.length + ' chars)'] = raw.length * 3 < seed.length;
  checks['the old localStorage backups are gone from localStorage'] = (await page.evaluate(() => localStorage.getItem('focusdeck-state-backups'))) === null;
  checks['all three old backups are in IndexedDB'] = [1, 2, 3].every((n) => backups.some((b) => b.reason === 'old backup ' + n));
  checks['the font choice has its own key for the early script'] = (await page.evaluate(() => localStorage.getItem('focusdeck-note-face'))) === 'print';
  checks['index.html sets the font from that key'] = (await page.evaluate(() => document.documentElement.dataset.noteFace)) === 'print';

  await page.reload();
  await page.waitForTimeout(800);
  checks['the new task survives a reload'] = (await page.textContent('body')).includes('Storage check task');

  // Corrupt the live save the way the old persist() bug did, then reload: recovery comes from IndexedDB.
  await page.evaluate((k) => localStorage.setItem(k, 'undefined'), KEY);
  await page.reload();
  await page.waitForTimeout(1500);
  checks['an unreadable save is restored from the IndexedDB backups'] = (await page.textContent('body')).includes('Storage check task');
  checks['the restored save is readable again'] = !!(await page.evaluate(() => window.focusDeckSaved()));
  checks['the user is told a backup was restored'] = (await page.textContent('body')).includes('restored the most recent backup');
  checks['the unreadable value itself is kept as a backup'] = (await page.evaluate(() => window.focusDeckBackups())).some((b) => b.raw === 'undefined');
} finally { await browser.close(); srv.kill(); }
Object.entries(checks).forEach(([k, v]) => console.log((v ? 'PASS ' : 'FAIL ') + k));
process.exit(Object.values(checks).length && Object.values(checks).every(Boolean) ? 0 : 1);
