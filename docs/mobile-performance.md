# dStore mobile performance

This document describes the UI optimization plan (`views/dstore.html`): what is done and what is queued.

Updated: 2026-06-07

---

## Problem

On phones, scrolling the catalog and opening an app card feels laggy:

- the main screen stays in the DOM under the overlay card;
- horizontal sliders keep all icons/posters in memory;
- the background icon wall and poster tilt effects keep running.

---

## Priorities

| Priority | Code | Task | Status |
|----------|------|------|--------|
| — | — | HTML template cache + gzip/br on server | ✅ Done |
| — | — | Deferred script loading, lazy web3, defer vendors | ✅ Done |
| — | — | Lazy catalog category loading (`IntersectionObserver` + `pipe`) | ✅ Done |
| — | — | Battery / weak-device saver, pause app wall off-screen | ✅ Done |
| — | — | User notes in AI audit (public + private + `type`) | ✅ Done |
| — | — | RIP / closed apps: hide Get/APK/TestFlight, show closed date | ✅ Done |
| **A** | `view-tab--suspended` | When card is open — `content-visibility: hidden` + `contain: strict` on tabs, pause animations, stop app wall and tilt | ✅ Done |
| **B** | `catalogImgEvict*` | Evict `src` from icons/posters outside viewport in sliders (mobile / weak device) | ✅ Done |
| **C** | — | When card is open, collapse heavy blocks (public collections, long feeds) to placeholders | 📋 Planned |
| **D** | — | Virtualize long lists (render only visible N cards) | 📋 Planned |
| **E** | — | Lazy-load screenshots on the app page | 📋 Planned |

---

## A — Suspend tabs under the card

**Goal:** the browser should not spend resources rendering catalog/list/search while `#app_page` is open.

**Implementation:**

- `syncCatalogSuspendedState()` runs when opening/closing the card (`paintAppPage`, `closeAppPageToMain`, …).
- `#view-apps`, `#view-list`, `#view-search` get class `view-tab--suspended`.
- `<html>` gets `dstore-catalog-suspended` (pause CSS animations).
- `isAppWallActive()` returns `false` when the card is open.
- `destroyMediaPosterTilt()` on suspend; restore tilt after close.
- On suspend, also strip `src` from all catalog images (strengthens B).

**CSS:**

```css
#view-apps.view-tab--suspended,
#view-list.view-tab--suspended,
#view-search.view-tab--suspended {
    content-visibility: hidden;
    contain: strict;
    pointer-events: none;
}
```

**Risks:** low; Back navigation still works — DOM is not removed, only frozen.

---

## B — Image eviction in sliders

**Goal:** reduce RAM on horizontal rails and media posters.

**Implementation:**

- `IntersectionObserver` with `rootMargin: 120% 0px` on:
  - `li` in `.apps-table-list-scrollable`;
  - `.media-poster-card` in `.media-poster-rail`;
  - `.group[data-catalog-slug]` (vertical sections).
- Outside viewport: `src` → `data-dstore-src`, flag `data-dstore-evicted="1"`.
- Inside viewport: restore from `data-dstore-src`.
- Enabled on **mobile** and **weak devices** (`isMobilePerfContext`, `dstorePerfSaver.weakDevice`).
- Re-attach observer after DOM updates: `scheduleCatalogImgEvictRefresh()` from `initAppsListScrollControls`, `initCatalogLazyLoad`, Vue `updated`.

**Risks:** brief icon flicker on fast scroll; Vue `:src` may overwrite eviction on full category re-render (rare).

---

## C — Collapse heavy blocks (next step)

When `isAppPageOpen()`:

- Public collections: keep collapsed shell without inner `<img>`.
- Long categories: height placeholder instead of full list.

Restore on `syncCatalogSuspendedState(false)` + `$nextTick` re-init scroll controls.

---

## D — Virtualization

For categories with > N apps, render a ±K window from scroll position. Requires noticeable Vue template refactor.

---

## E — Screenshots on the card

`app-screenshots`: load only items visible in horizontal scroll; others use `data-src` + observer (same as B).

---

## How to verify

1. Phone / DevTools → mobile, CPU throttle 4×.
2. Open home, scroll 3–4 categories, check smoothness.
3. Open an app card — catalog underneath should not cause jank.
4. Back — slider icons should return (may briefly reload).
5. Chrome Performance → Memory: fewer active `img` decode with card open.

**After an update:** hard refresh (Ctrl+F5).

---

## Related files

| File | What |
|------|------|
| `views/dstore.html` | CSS suspend, JS evict/suspend, observers |
