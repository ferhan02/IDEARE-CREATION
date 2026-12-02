// Read-only, local-only baseline for the pre-migration IDEARE routes.
// Node 20+, no npm dependencies. Never logs API bodies, tokens or contact data.
import assert from 'node:assert/strict';

const arg = process.argv[2];
let base;
try {
  if (!arg) throw Error('Provide the local XAMPP project URL.');
  base = new URL(arg);
  if (!['http:', 'https:'].includes(base.protocol) ||
      !['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) ||
      base.username || base.password || base.search || base.hash) {
    throw Error('Only a local HTTP(S) project URL without credentials, query or hash is allowed.');
  }
  if (!base.pathname.endsWith('/')) base.pathname += '/';
} catch (e) {
  console.error('Preflight: ' + (arg ? 'Invalid or non-local project URL.' : e.message));
  process.exit(2);
}

let passed = 0, failed = 0;
const at = route => new URL(route, base);
async function get(route) {
  return fetch(at(route), { redirect: 'manual', signal: AbortSignal.timeout(15000),
    headers: { Accept: '*/*' }, cache: 'no-store' });
}
async function html(route) {
  const r = await get(route);
  assert.equal(r.status, 200, `HTTP ${r.status}; expected 200`);
  return r.text();
}
async function json(route, status = 200) {
  const r = await get(route);
  assert.equal(r.status, status, `HTTP ${r.status}; expected ${status}`);
  assert.match(r.headers.get('content-type') || '', /application\/json/i, 'Expected JSON');
  try { return await r.json(); } catch { throw Error('Invalid JSON response'); }
}
function has(source, re, message) { assert.ok(re.test(source), message); }
async function test(name, run) {
  try { await run(); passed++; console.log('PASS  ' + name); }
  catch (e) {
    failed++;
    // Assertion messages are deliberately authored; never print response data.
    console.error('FAIL  ' + name + ' — ' + (e?.code === 'ERR_ASSERTION' ? e.message.split('\n')[0] : e?.name === 'TimeoutError' ? 'Request timed out' : e?.message === 'Invalid JSON response' ? e.message : 'Request or check failed'));
  }
}
console.log('IDEARE Cabinet Phase 1 — read-only HTTP baseline');
console.log('No design saves, submissions or PDF uploads are performed.');
await test('Homepage and current designer/inspiration anchors', async () => {
  const s = await html('index.php');
  has(s, /data-ideare-page=["']home["']/i, 'Expected homepage classification');
  has(s, /id=["']cabinet-designer["']/i, 'Missing existing designer selector anchor');
  has(s, /id=["']inspiration["']/i, 'Missing existing inspiration anchor');
  has(s, /href=["'][^"']*cabinet-designer\/cabinet-designer\.php(?:[?"'])/i, 'Missing current cabinet editor link');
  has(s, /href=["'][^"']*home-configurator\//i, 'Missing home editor link');
});
if (failed) {
  console.error('Homepage preflight failed. Confirm XAMPP and the project URL before continuing.');
  process.exit(2);
}
await test('Legacy designer redirect preserves query string', async () => {
  const query = '?code=phase1-probe&token=dummy-not-a-real-token&design_id=123&extra=a%20b';
  for (const legacy of ['designer.php', 'designer/index.php']) {
  const r = await get(legacy + query);
  assert.equal(r.status, 302, 'Expected legacy HTTP 302');
  const location = r.headers.get('location');
  assert.ok(location, 'Missing redirect location');
  const target = new URL(location, at(legacy));
  assert.ok(target.origin === base.origin && target.pathname === at('cabinet-designer/cabinet-designer.php').pathname, 'Wrong legacy redirect destination');
  assert.ok(target.search === query, 'Legacy redirect changed query string');
  }
});
await test('Cabinet editor markup and all four stages', async () => {
  const s = await html('cabinet-designer/cabinet-designer.php');
  has(s, /data-ideare-page=["']designer["']/i, 'Expected editor classification');
  has(s, /id=["']id3-app["']/i, 'Missing editor root');
  for (let i = 1; i <= 4; i++) {
    has(s, new RegExp(`data-step=["']${i}["']`), `Missing stage ${i} button`);
    has(s, new RegExp(`data-panel=["']${i}["']`), `Missing stage ${i} panel`);
  }
  has(s, /id=["']designer-canvas["']/i, 'Missing editor canvas');
  has(s, /IDEARE_DESIGNER3D\s*=\s*\{\s*api\s*:\s*['"]\.\.\/api\/designer3d\//, 'Editor API relative URL changed');
  has(s, /assets\/js\/cabinet-designer\/designer\.js/i, 'Missing editor module');
});
await test('Home editor route still works', async () => {
  const s = await html('home-configurator/build.php');
  has(s, /data-ideare-page=["']home-configurator["']/i, 'Expected home editor classification');
  has(s, /id=["']hc["']/i, 'Missing home editor root');
});
await test('Concept catalogue has usable cover images', async () => {
  const j = await json('api/concepts.php');
  assert.ok(Array.isArray(j.styles) && j.styles.length > 0, 'No inspiration styles');
  assert.ok(j.styles.some(s => typeof s.cover === 'string' && s.cover.length > 0), 'No inspiration covers');
});
await test('Active cabinet catalogue data', async () => {
  const j = await json('api/designer3d/catalog.php');
  assert.ok(j.ok === true, 'Catalogue API did not report success');
  for (const k of ['categories','templates','doors','handles','finishes']) {
    assert.ok(Array.isArray(j[k]), `Missing catalogue list: ${k}`);
  }
  assert.ok(j.categories.length && j.templates.length, 'Cabinet categories or templates are empty');
});
await test('CSRF endpoint returns a session token', async () => {
  const j = await json('api/designer3d/csrf.php');
  assert.ok(j.ok === true && typeof j.csrf === 'string' && /^[a-f0-9]{64}$/i.test(j.csrf), 'Missing or malformed session token');
});
await test('Private design load rejects missing credentials', async () => {
  const j = await json('api/designer3d/load.php', 403);
  assert.ok(j.ok === false, 'Missing credentials must be rejected');
});
console.log(`\nBaseline: ${passed} passed, ${failed} failed.`);
console.log('HTTP checks do not verify WebGL, browser storage or actual save/restore.');
console.log('Next run RUN-BROWSER-TESTS.bat and the manual checklist in docs/cabinet-designer-phase1-audit.md.');
process.exitCode = failed ? 1 : 0;
