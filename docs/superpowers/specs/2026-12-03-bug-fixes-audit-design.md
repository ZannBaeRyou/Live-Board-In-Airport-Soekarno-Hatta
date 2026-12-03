# Design Spec: Bug Fixes & Dead Code Cleanup (Liveboard CGK)

**Date:** 2026-12-03
**Scope:** Fix all 10 findings from the read-only bug scan on `D:\Project\Liveboard` without committing or pushing to git.

## Goals
1. Restore broken runtime behaviors (60s terminal auto-refresh, realtime row highlight, `airlines.html` hero batik parallax, preserving status filter on language switch).
2. Eliminate XSS vectors in dynamic `innerHTML` templates (`initQuickSearch`, `openModal`, `showSyncStatus`).
3. Fix light-mode contrast on `.airline-card-bento` and remove stray `\n` syntax error in `assets/css/style.css`.
4. Ensure unique DOM row IDs in `renderFIDS()` (`flight.id` fallback to `cleanFlightNo`).
5. Remove unused 3D Globe dead code (~500 lines) from `assets/js/main.js` (approved by user: Option 1).
6. Improve mobile accessibility (allow pinch-to-zoom) and page-specific `<title>` tags.

## Approaches Considered
- **Targeted in-place fixes + dead code removal (Selected):** Fix each bug directly in `main.js`, `supabase-service.js`, `style.css`, and the 5 HTML pages, preserving the zero-build vanilla JS/CSS architecture.
- **Full refactor / module split:** Rejected as unnecessary churn for a zero-build static site.

## Planned Changes
1. **`assets/js/main.js`**
   - `initAutoRefresh()`: call `fetchFlights(currentTerminal)` instead of non-existent `fetchFlightsForTerminal`.
   - `renderFIDS()`: add `row.setAttribute('data-flight-id', flight.id || cleanFlightNo)` and make `row.id` unique using `flight.id || cleanFlightNo` (keeping `flight-row-${cleanFlightNo}` only when `flight.id` is absent, or wait: check `targetRow` deep-link `?flight=...` which looks up `flight-row-${cleanTarget}` — use `data-flight-num="${cleanFlightNo}"` for deep-link lookup or keep `id` unique and query by `[data-flight-num]`).
   - `populateStatusFilterOptions()`: preserve `statusFilter.value` if still present in new options, or save/restore across `languageChanged`.
   - `initQuickSearch()` & `openModal()`: sanitize all interpolated strings with `escapeHtml()`.
   - `initParallaxScroll()`: include `.banner-batik-watermark` in selector so `airlines.html` hero batik responds to scroll.
   - Remove unused 3D Globe code (`worldLandGeoJSON` fetch, `AIRPORT_COORDS`, `COUNTRY_LABELS`, `LAND_POLYGONS`, `getAirportCode`, `project3D`, `project3DPoint`, `getArcPoint3D`, `drawRealEarth`, `drawPolygon3D`, `toggleFullscreenMap`, `startFlightMapAnimation`, `stopFlightMapAnimation`, `mapAnimationId`).
2. **`assets/js/supabase-service.js`**
   - `showSyncStatus()`: escape `message` before inserting into `innerHTML`.
3. **`assets/css/style.css`**
   - Remove stray literal `\n` at line 3117.
   - Update `.airline-card-bento` to light-mode card styling (`background: var(--surface-card)`, soft light hover shadow) so dark text is legible.
   - Remove unused `.flight-map-wrapper.fullscreen-map` / `.map-fullscreen-backdrop` only if safe, or leave CSS minimal.
4. **HTML pages (`index.html`, `terminal1.html`, `terminal2.html`, `terminal3.html`, `airlines.html`)**
   - Remove `maximum-scale=1.0, user-scalable=no` from viewport meta.
   - Give each page a distinct, descriptive `<title>`.
5. **Tests**
   - Add `tests/test_bug_fixes_audit.js` verifying all JS/CSS/HTML fixes.
