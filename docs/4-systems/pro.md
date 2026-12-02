# Free and Pro, the simple tabs, and the sales site

Focus Deck is sold as **Free** plus a one-time **Pro** licence (decided 2026-12-02, see
`docs/6-decisions/Decisions.md`). Code: `app/js/pro.js`, tested by `app/js/pro.test.mjs` and
`scripts/check-pro-browser.mjs`.

## What each plan has

| | Free | Pro |
|---|---|---|
| Today, Sort, Focus, Jot | yes | yes |
| Save a copy / Bring back a saved copy (Settings) | yes | yes |
| Organize, Projects, Roadmap, Review tabs | no | yes (Settings > Tabs > All tools) |
| GitHub sync setup (`app/setup.html`) | no | yes |

Hidden tabs are hidden, not blocked: in-app links such as Focus's "Go to Roadmap" still open them,
so a free user can make a project from an empty Focus screen.

## How it works

- **Decided once per device.** `initPlan` runs in `app/js/app.js` before the first paint. If the
  key `focusdeck-tools` is unset: a device that already has projects, jotted thoughts, a GitHub key
  or a sync Gist is a **founder** (`focusdeck-founder` = `1`, Pro for good on that device, tabs
  `all`); anything else starts on `simple`. A later load never re-decides, so a new person who
  gains data, or brings back a saved copy, stays free.
- **Tabs.** `toolsMode` is `all` only while `isPro` is true. `renderRail(..., simple)` in
  `app/js/render.js` draws Today, Sort, Focus and a **More tools** link to
  `settings.html#tools-section`.
- **Licence.** Settings > Your plan > Focus Deck Pro takes a key and calls `activateLicence`, which
  posts it to Lemon Squeezy's licence `validate` endpoint and keeps it in `focusdeck-licence` when it
  is valid and its `meta.product_id` equals `PRODUCT_ID`. `validate` does not use up an activation,
  so one key works on every device of the buyer's.
- **Sync gate.** `render()` in `app/js/sync-setup.js` shows "Sync comes with Pro" unless the device
  is Pro or already has a GitHub key.
- **Onboarding.** Its last screen (`sync(pro)` in `app/js/onboarding-view.js`) offers sync on Pro;
  on Free it explains the three tabs and links to Pro.

## Moving devices without sync

Settings > Save a copy of my data writes a JSON file; Settings > Bring back a saved copy reads one and
folds it in with `mergeStates` (`app/js/merge.js`, the same merge sync uses), so nothing already on
the device is lost and bringing back the same file twice adds nothing.

## Opening the shop (needs the owner)

1. Make a Lemon Squeezy store and a product with **licence keys** turned on.
2. Put the product id in `PRODUCT_ID` (`app/js/pro.js`) and the checkout link in `CHECKOUT_URL`
   (`site.js`). Until then the page's Buy button says the shop opens soon, and keys are refused with
   "The shop isn't open yet".
3. Bump the cache version in `app/service-worker.js` so installed copies pick up the change.

## Traps

- The licence check could not be run against the real store from the build sandbox (the host is
  blocked there); it is written to Lemon Squeezy's documented response and tested with fakes. Test
  one real key after step 2, including that the browser call is allowed from the site (CORS).
- shortcut: the licence lives in browser storage, so anyone can fake it in the developer tools.
  That's accepted for a low-priced app; a server check is the upgrade if piracy ever matters.
- A founder is a founder per device. On a new device a founder gets Pro by setting up GitHub sync
  (an existing key counts), or the owner can issue them a free key from the store.

## The sales site

`index.html` (root): hero, How it works, Features with screenshots (`img/*.png`, made by
`node scripts/shoot-site.mjs`), Install it, Pricing, Moving between devices, Questions.
`privacy.html` and `terms.html` are plain-English drafts that match the behaviour above and are
not legal advice. `scripts/check-site-browser.mjs` checks the sections, images, links and Buy
button. Links back to the site from the app use `?about`, because `forward.js` sends returning users
into the app.
