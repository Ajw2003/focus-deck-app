// Focus Deck Pro: free covers Today, Sort and Focus; a one-time licence key from the store unlocks
// every tool (Organize, Projects, Roadmap, Review) and GitHub sync. People who already had data when
// this arrived keep everything as founders. See docs/4-systems/pro.md

// The shop. Fill both in once the Lemon Squeezy store exists; until then Buy says the shop isn't open.
// The landing page's Buy buttons (../index.html) carry the same checkout link.
export const CHECKOUT_URL = '';
export const PRODUCT_ID = null; // the Lemon Squeezy product id, so a key for another product is refused
const VALIDATE_URL = 'https://api.lemonsqueezy.com/v1/licenses/validate';

export const LICENCE_KEY = 'focusdeck-licence';
export const TOOLS_KEY = 'focusdeck-tools';
export const FOUNDER_KEY = 'focusdeck-founder';
export const SIMPLE_SCREENS = ['today', 'sort', 'focus'];

const read = (store, key) => { try { return store.getItem(key); } catch (e) { console.error('Could not read ' + key + ':', e); return null; } };
const write = (store, key, value) => { try { store.setItem(key, value); } catch (e) { console.error('Could not save ' + key + ':', e); } };

// shortcut: the licence lives in this browser's storage, so a determined person can fake it; upgrade
// to a server-side check only if piracy ever costs more than the server would.
export function isPro(store) {
  if (read(store, FOUNDER_KEY)) return true;
  try { return JSON.parse(read(store, LICENCE_KEY) || 'null')?.status === 'active'; } catch (e) { return false; }
}

// Runs once per device, on the first load of this version: someone with data already is a founder
// and keeps all the tools; a new person starts on the three simple tabs.
export function initPlan(store, hasExistingData) {
  if (read(store, TOOLS_KEY)) return;
  if (hasExistingData) { write(store, FOUNDER_KEY, '1'); write(store, TOOLS_KEY, 'all'); }
  else write(store, TOOLS_KEY, 'simple');
}

// 'all' only counts with Pro: a lapsed or never-bought licence shows the simple tabs.
export function toolsMode(store) { return read(store, TOOLS_KEY) === 'all' && isPro(store) ? 'all' : 'simple'; }
export function setToolsMode(store, mode) {
  if (mode === 'all' && !isPro(store)) return false;
  write(store, TOOLS_KEY, mode === 'all' ? 'all' : 'simple');
  return true;
}

// Checks a key with the store and saves it when it is active and for this product. Returns
// { ok: true } or { ok: false, message } with words a person can act on.
export async function activateLicence(key, { store, fetchFn = globalThis.fetch, productId = PRODUCT_ID } = {}) {
  const trimmed = String(key || '').trim();
  if (!trimmed) return { ok: false, message: 'Paste the licence key from your receipt email first.' };
  if (productId == null) return { ok: false, message: 'The shop isn’t open yet, so keys can’t be checked. Nothing was changed.' };
  let body;
  try {
    const res = await fetchFn(VALIDATE_URL, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'license_key=' + encodeURIComponent(trimmed) });
    body = await res.json();
  } catch (e) {
    console.error('Licence check failed to reach the store:', e);
    return { ok: false, message: 'Couldn’t reach the store to check the key. Check you’re online and try again.' };
  }
  if (!body || !body.valid) return { ok: false, message: 'That key wasn’t recognised. Copy it again from your receipt email, with no spaces.' };
  if (String(body.meta && body.meta.product_id) !== String(productId)) return { ok: false, message: 'That key is for a different product.' };
  if (body.license_key && body.license_key.status !== 'active' && body.license_key.status !== 'inactive') return { ok: false, message: 'That key has been ' + body.license_key.status + '. Contact support from your receipt email.' };
  write(store, LICENCE_KEY, JSON.stringify({ key: trimmed, status: 'active', checkedAt: Date.now() }));
  return { ok: true };
}

export function removeLicence(store) { try { store.removeItem(LICENCE_KEY); } catch (e) { console.error('Could not remove the licence:', e); } }
