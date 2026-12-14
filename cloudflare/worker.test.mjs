import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";
const origin = "https://preview.example.test";
const env = {ASSETS: {fetch: async request => new Response(new URL(request.url).pathname)}};
const fetch = (path, init) => worker.fetch(new Request(origin + path, init), env);
test("preserves legacy URLs without publishing PHP source", async () => {
  assert.equal(await (await fetch("/")).text(), "/_ideare-rendered/index.php.html");
  assert.equal(await (await fetch("/public/pages/about.php")).text(), "/_ideare-rendered/public/pages/about.php.html");
  assert.equal(await (await fetch("/api/portfolio.php")).text(), "/_ideare-rendered/api/portfolio.php.json");
});
test("redirects compatibility routes", async () => {
  assert.equal((await fetch("/pages/portfolio.php")).headers.get("location"), origin + "/public/pages/about.php#portfolio");
});
test("private files and raw build outputs are not public", async () => {
  for (const path of ["/ideare_db.sql","/config/db.php","/private/lead.json","/uploads/file.pdf","/_ideare-rendered/index.php.html"]) {
    assert.equal((await fetch(path)).status, 404, path);
  }
});
test("not-yet-migrated APIs fail closed", async () => {
  assert.equal((await fetch("/api/designer3d/save.php", {method:"POST"})).status, 503);
  assert.equal((await fetch("/api/designer3d/load.php")).status, 503);
  assert.equal((await worker.fetch(new Request("https://idearecd.com/"), env)).status, 503);
});
test("assets retain path and preview is not indexable", async () => {
  const r = await fetch("/assets/images/example.webp?v=1");
  assert.equal(await r.text(), "/assets/images/example.webp");
  assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
});
