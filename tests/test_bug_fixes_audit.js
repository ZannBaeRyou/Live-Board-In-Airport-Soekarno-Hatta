const assert = require('assert');
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const mainJs = fs.readFileSync(path.join(rootDir, 'assets/js/main.js'), 'utf8');
const supabaseServiceJs = fs.readFileSync(path.join(rootDir, 'assets/js/supabase-service.js'), 'utf8');
const styleCss = fs.readFileSync(path.join(rootDir, 'assets/css/style.css'), 'utf8');
const htmlPages = ['index.html', 'terminal1.html', 'terminal2.html', 'terminal3.html', 'airlines.html']
    .map(file => ({ file, content: fs.readFileSync(path.join(rootDir, file), 'utf8') }));

// 1. Auto-refresh calls fetchFlights(currentTerminal), not fetchFlightsForTerminal
assert.ok(!mainJs.includes('fetchFlightsForTerminal'), 'main.js must not reference non-existent fetchFlightsForTerminal');
assert.ok(mainJs.includes('fetchFlights(currentTerminal)'), 'main.js must call fetchFlights(currentTerminal)');

// 2. renderFIDS sets data-flight-id and data-flight-num and unique row.id
assert.ok(mainJs.includes("row.setAttribute('data-flight-id'"), 'renderFIDS must set data-flight-id for realtime highlight');
assert.ok(mainJs.includes("row.setAttribute('data-flight-num'"), 'renderFIDS must set data-flight-num for deep-linking');
assert.ok(mainJs.includes('const uniqueRowId = escapeHtml(String(flight.id || cleanFlightNo))'), 'row.id must use unique flight.id');

// 3. populateStatusFilterOptions preserves selected filter value across language switch
assert.ok(mainJs.includes('const prevValue = statusFilter.value;'), 'populateStatusFilterOptions must preserve selected value');

// 4. XSS sanitization in initQuickSearch, openModal, and showSyncStatus
assert.ok(mainJs.includes('${escapeHtml(noMatchMsg)} "${escapeHtml(query)}"'), 'initQuickSearch must escape query');
assert.ok(mainJs.includes('${safeFlightNum}'), 'openModal/quickSearch must use escaped flight number');
assert.ok(supabaseServiceJs.includes('${safeMessage}'), 'showSyncStatus must escape message');

// 5. Parallax includes airlines banner watermark
assert.ok(
    mainJs.includes("document.querySelector('.hero-batik-watermark, .terminal-hero-batik-watermark, .banner-batik-watermark')"),
    'initParallaxScroll must include .banner-batik-watermark'
);

// 6. 3D Globe dead code removed
assert.ok(!mainJs.includes('startFlightMapAnimation'), 'unused 3D Globe code must be removed');
assert.ok(!mainJs.includes('AIRPORT_COORDS'), 'unused AIRPORT_COORDS must be removed');

// 7. CSS fixes: no stray literal \n, light-mode airline-card-bento
assert.ok(!/^\s*\\n\s*$/m.test(styleCss), 'style.css must not contain stray literal \\n');
assert.ok(!styleCss.includes('background: rgba(18, 22, 34, 0.65)'), '.airline-card-bento must use light-mode surface background');

// 8. HTML viewport allows zoom & distinct page titles
const titles = new Set();
for (const { file, content } of htmlPages) {
    assert.ok(!content.includes('user-scalable=no'), `${file} must allow pinch-to-zoom`);
    const titleMatch = content.match(/<title>(.*?)<\/title>/);
    assert.ok(titleMatch, `${file} must have a <title>`);
    titles.add(titleMatch[1]);
}
assert.strictEqual(titles.size, htmlPages.length, 'Each HTML page must have a distinct <title>');

console.log('test_bug_fixes_audit.js: ALL ASSERTIONS PASSED');
