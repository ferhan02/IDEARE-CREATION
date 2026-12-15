import { publicCanonical, searchDiscovery } from "./search-discovery.mjs";
import { staffRoute } from "./staff-dashboard.mjs";
import { productionHost, customerConfig, admitProductionWrite } from "./production-admission.mjs";
import { canonicalMaterialPath } from "./material-path.mjs";
import { guardWrite } from "./usage-guard.mjs";
import { publicPages } from "./public-pages.mjs";
import { localHome } from "./home-local.mjs";
import { localDesign } from "./design-local.mjs";
import { publicCatalogue } from "./catalogue.mjs";
import { productionCache, publicResponseCache } from "./public-cache.mjs";
// Preview and separate production-read-only candidate. Public writes remain disabled.
const pages = new Set([
  "/index.php", "/public/pages/about.php", "/public/pages/services.php",
  "/pages/where-we-are.php", "/pages/privacy.php", "/pages/inspiration.php", "/home-configurator/build.php",
  "/cabinet-designer/cabinet-designer.php",
]);
const feeds = new Set(["/api/concepts.php", "/api/portfolio.php"]);
const redirects = new Map([
  // Exact legacy entry points only; never redirect unknown or private paths.
  ["/favicon.ico", "/assets/images/ideare-favicon.png"],
  ["/home-configurator", "/home-configurator/build.php"],
  ["/designer", "/cabinet-designer/cabinet-designer.php"],
  ["/cabinet-designer", "/cabinet-designer/cabinet-designer.php"],
  ["/cabinet-designer/", "/cabinet-designer/cabinet-designer.php"],
  ["/pages/about.php", "/public/pages/about.php"],
  ["/pages/services.php", "/public/pages/services.php"],
  ["/pages/portfolio.php", "/public/pages/about.php#portfolio"],
  ["/public/pages/portfolio.php", "/public/pages/about.php#portfolio"],
  ["/home-configurator/index.php", "/home-configurator/build.php"],
  ["/home-configurator/", "/home-configurator/build.php"],
  ["/designer.php", "/cabinet-designer/cabinet-designer.php"],
  ["/designer/index.php", "/cabinet-designer/cabinet-designer.php"],
  ["/designer/", "/cabinet-designer/cabinet-designer.php"],
]);
function reply(message, status) {
  return new Response(message, {status, headers: {
    "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow",
  }});
}
function redirect(url, path, preserveQuery = false) {
  const target = new URL(path, url);
  if (preserveQuery) target.search = url.search;
  return Response.redirect(target, 302);
}
async function asset(request, env, url, path) {
  const target = new URL(url);
  target.pathname = path;
  target.search = "";
  const result = await env.ASSETS.fetch(new Request(target, {
    method: request.method, headers: request.headers,
  }));
  const headers = new Headers(result.headers);
  const canonical = publicCanonical(env,url,result);
  if (canonical) {
    headers.delete("X-Robots-Tag");
    headers.set("Link", '<' + canonical + '>; rel="canonical"');
  } else {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-IDEARE-Delivery", "worker");
  return new Response(result.body, {status: result.status, headers});
}
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;
    // Staff routes retain their original fail-closed authentication path.
    if (p === "/staff" || p.startsWith("/staff/")) {
      const staff = await staffRoute(request,env,url);
      return staff || reply("Not found", 404);
    }
    const isRead = request.method === "GET" || request.method === "HEAD";
    // Keep the preview and production candidate separated; local test flags
    // can never activate on the production candidate.
    const onProductionHost = url.hostname === "idearecd.com" || url.hostname === "www.idearecd.com";
    if (env.IDEARE_PRODUCTION_READONLY === "1") {
      if (!productionHost(url)) return reply("Production hostname required.", 404);
      if (p === "/api/customer-security.json" && request.method === "GET") return customerConfig(env,url);
      if (!isRead) {
        const denied = await admitProductionWrite(request,env,url);
        if (denied) return denied;
      }
    } else if (onProductionHost) {
      return reply("Production migration is not complete.", 503);
    }
    const discovery = searchDiscovery(request,env,url);
    if (discovery) return discovery;
    // Known public build assets never need a database or a write guard.
    // Only GET/HEAD take this path, after hostname and discovery checks.
    if (isRead) {
      if (p === "/") return asset(request, env, url, "/_ideare-rendered/index.php.html");
      if (redirects.has(p)) return redirect(url, redirects.get(p), true);
      if (p === "/pages/inspiration.php" && !url.searchParams.get("style")?.trim()) {
        return redirect(url, "/index.php#inspiration");
      }
      if (pages.has(p)) return asset(request, env, url, "/_ideare-rendered" + p + ".html");
      if (feeds.has(p)) return asset(request, env, url, "/_ideare-rendered" + p + ".json");
      if (p.startsWith("/assets/") || p.startsWith("/public/uploads/materials/")) {
        return asset(request, env, url, canonicalMaterialPath(p));
      }
    }
    if (request.method === "POST") {
      const blocked = await guardWrite(request, env, url);
      if (blocked) return blocked;
    }
    const local = await localDesign(request, env, url, ctx);
    if (local) return local;
    const home = await localHome(request, env, url, ctx);
    if (home) return home;
    if (!isRead) {
      return reply("Writes are disabled until the D1/R2 migration is verified.", 503);
    }
    const dynamic = await publicResponseCache(request,url,productionCache(env,url),ctx,async()=>{
      const catalogue=await publicCatalogue(request,env,url);
      return catalogue || await publicPages(request,env,url,ctx);
    });
    if (dynamic) return dynamic;
    if (p.endsWith(".php") && !p.startsWith("/config/") && !p.startsWith("/includes/")) {
      return reply("This IDEARE feature is not yet migrated.", 503);
    }
    return reply("Not found", 404);
  },
};
