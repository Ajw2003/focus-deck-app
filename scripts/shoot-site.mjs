// scripts/shoot-site.mjs -- the screenshots on the sales page (index.html), taken from the real app with
// made-up everyday data. Run: node scripts/shoot-site.mjs   Writes img/*.png at the repo root.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');

const ROOT = new URL('..', import.meta.url).pathname, PORT = 8239, B = 'http://127.0.0.1:' + PORT + '/app/';
mkdirSync(ROOT + 'img', { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));

const now = Date.now(), day = new Date().toISOString().slice(0, 10);
const inDays = (n) => new Date(now + n * 864e5).toISOString().slice(0, 10);
let n = 0;
const task = (title, extra = {}) => Object.assign({ id: 't' + (++n), title, status: 'next', source: 'manual', categoryIds: ['cat_chore'], updatedAt: now }, extra);
const demo = {
  projects: [
    { id: 'pHome', name: 'House jobs', color: '#3E8E5E', categoryId: 'pcat_home', sortOrder: 1, tasks: [task('Book the boiler service', { priority: 'high', deadline: inDays(1), categoryIds: ['cat_call'] }), task('Sort the recycling', { status: 'doing' }), task('Fix the wobbly shelf'), task('Return library books', { deadline: inDays(3), categoryIds: ['cat_errand'] })] },
    { id: 'pWork', name: 'Work', color: '#4D6FB8', categoryId: 'pcat_work', sortOrder: 2, tasks: [task('Reply to Sam about the brief', { priority: 'urgent' }), task('Draft the quarterly update', { deadline: inDays(5) }), task('Tidy the shared drive')] },
    { id: 'pHealth', name: 'Health', color: '#C9584F', categoryId: 'pcat_personal', sortOrder: 3, tasks: [task('Book a dentist check-up'), task('Refill prescription', { priority: 'high' }), task('Walk 20 minutes')] },
    { id: 'pCourse', name: 'Pottery course', color: '#B07A2A', categoryId: 'pcat_personal', sortOrder: 4, tasks: [task('Buy clay and glaze'), task('Practise centring', { status: 'doing' })] },
  ],
  inbox: [{ id: 'c1', text: 'Birthday present for Mum', createdAt: now }, { id: 'c2', text: 'Look into cheaper phone plan', createdAt: now }, { id: 'c3', text: 'Ask about the parking permit', createdAt: now }],
  today: [
    { id: 'd1', text: 'Take the bins out', taskId: null, done: true, day, createdAt: now, updatedAt: now },
    { id: 'd2', text: '', taskId: 't5', done: false, day, createdAt: now, updatedAt: now },
    { id: 'd3', text: 'Call the bank', taskId: null, done: false, day, createdAt: now, updatedAt: now },
    { id: 'd4', text: '', taskId: 't10', done: false, day, createdAt: now, updatedAt: now },
  ],
  categories: [{ id: 'cat_chore', name: 'Chore', color: 'hsl(150 45% 40%)' }, { id: 'cat_call', name: 'Call', color: 'hsl(210 55% 45%)' }, { id: 'cat_errand', name: 'Errand', color: 'hsl(25 65% 48%)' }],
  completedLog: [], deletedTaskIds: {},
};

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
async function shoot(name, viewport, scheme, screen, founder) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: scheme, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error('page error in ' + name + ': ' + e.message); process.exitCode = 1; });
  await page.addInitScript(([s, f]) => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1'); localStorage.setItem('focusdeck-onboarding', 'done');
    localStorage.setItem('focusdeck-state-v1', s);
    if (!f) localStorage.setItem('focusdeck-tools', 'simple'); // a new buyer's view, not a founder's
  }, [JSON.stringify(demo), founder]);
  await page.goto(B); await page.waitForTimeout(700);
  if (screen !== 'today') { await page.click('.rail [data-screen="' + screen + '"]'); await page.waitForTimeout(700); }
  await page.screenshot({ path: ROOT + 'img/' + name + '.png' });
  console.log('wrote img/' + name + '.png');
  await ctx.close();
}
try {
  const phone = { width: 390, height: 760 };
  await shoot('today-phone', phone, 'light', 'today', false);
  await shoot('focus-phone', phone, 'dark', 'focus', false);
  await shoot('sort-phone', phone, 'light', 'sort', false);
  await shoot('roadmap-desktop', { width: 1280, height: 760 }, 'light', 'roadmap', true);
} finally { await browser.close(); srv.kill(); }
