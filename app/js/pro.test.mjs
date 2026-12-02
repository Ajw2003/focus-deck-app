// focus-deck-app/app/js/pro.test.mjs -- run with: node --test app/js/pro.test.mjs
// Focus Deck Pro: founders, the simple tabs, and the licence check. See docs/4-systems/pro.md
import test from 'node:test';
import assert from 'node:assert';
import { isPro, initPlan, toolsMode, setToolsMode, activateLicence, removeLicence, LICENCE_KEY } from './pro.js';

const memStore = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const reply = (body) => async () => ({ json: async () => body });
const good = { valid: true, license_key: { status: 'inactive' }, meta: { product_id: 42 } };

test('a new person starts free on the simple tabs and cannot switch to all', () => {
  const s = memStore();
  initPlan(s, false);
  assert.strictEqual(isPro(s), false);
  assert.strictEqual(toolsMode(s), 'simple');
  assert.strictEqual(setToolsMode(s, 'all'), false);
  assert.strictEqual(toolsMode(s), 'simple');
});

test('someone with data already is a founder with every tool, and a later load does not undo it', () => {
  const s = memStore();
  initPlan(s, true);
  initPlan(s, false);
  assert.strictEqual(isPro(s), true);
  assert.strictEqual(toolsMode(s), 'all');
  assert.strictEqual(setToolsMode(s, 'simple'), true);
  assert.strictEqual(toolsMode(s), 'simple');
});

test('a new person later gaining data stays free (the plan is decided once)', () => {
  const s = memStore();
  initPlan(s, false);
  initPlan(s, true);
  assert.strictEqual(isPro(s), false);
});

test('a valid key for this product unlocks Pro; removing it locks again', async () => {
  const s = memStore();
  initPlan(s, false);
  assert.deepStrictEqual(await activateLicence(' abc ', { store: s, fetchFn: reply(good), productId: 42 }), { ok: true });
  assert.strictEqual(JSON.parse(s.getItem(LICENCE_KEY)).key, 'abc');
  assert.strictEqual(setToolsMode(s, 'all'), true);
  assert.strictEqual(toolsMode(s), 'all');
  removeLicence(s);
  assert.strictEqual(toolsMode(s), 'simple');
});

test('refusals: empty key, shop not open, offline, unknown key, other product, disabled key', async () => {
  const s = memStore();
  const msg = async (key, opts) => (await activateLicence(key, Object.assign({ store: s, productId: 42 }, opts))).message;
  assert.match(await msg('', { fetchFn: reply(good) }), /Paste/);
  assert.match(await msg('abc', { fetchFn: reply(good), productId: null }), /shop isn’t open/);
  assert.match(await msg('abc', { fetchFn: async () => { throw new Error('offline'); } }), /Couldn’t reach/);
  assert.match(await msg('abc', { fetchFn: reply({ valid: false }) }), /wasn’t recognised/);
  assert.match(await msg('abc', { fetchFn: reply({ ...good, meta: { product_id: 7 } }) }), /different product/);
  assert.match(await msg('abc', { fetchFn: reply({ ...good, license_key: { status: 'disabled' } }) }), /disabled/);
  assert.strictEqual(isPro(s), false);
});
