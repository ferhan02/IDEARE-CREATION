// Only explicitly reviewed business pages are eligible for search indexing.
import { productionHost } from "./production-admission.mjs";
const canonicalOrigin="https://idearecd.com";
const canonicalPaths=new Map([
 ["/","/"],
 ["/index.php","/"],
 ["/public/pages/about.php","/public/pages/about.php"],
 ["/public/pages/services.php","/public/pages/services.php"],
 ["/pages/where-we-are.php","/pages/where-we-are.php"],
]);
const enabled=(env,url)=>env.IDEARE_PUBLIC_INDEXING==="1"&&env.IDEARE_PRODUCTION_READONLY==="1"&&productionHost(url);
export function publicCanonical(env,url,response){
 if(!enabled(env,url)||response.status!==200||!/^text\/html(?:\s*;|$)/i.test(response.headers.get("Content-Type")||""))return null;
 const path=canonicalPaths.get(url.pathname);
 return path?canonicalOrigin+path:null;
}
export function searchDiscovery(request,env,url){
 if(!enabled(env,url)||!["GET","HEAD"].includes(request.method))return null;
 let body,type;
 if(url.pathname==="/robots.txt"){
  // Keep public CSS, scripts and data feeds crawlable for page rendering.
  body="User-agent: *\nDisallow: /staff\nDisallow: /_ideare-rendered/\nSitemap: "+canonicalOrigin+"/sitemap.xml\n";
  type="text/plain; charset=utf-8";
 }else if(url.pathname==="/sitemap.xml"){
  body='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(canonicalPaths.values())].map(path=>"  <url><loc>"+canonicalOrigin+path+"</loc></url>").join("\n")+"\n</urlset>\n";
  type="application/xml; charset=utf-8";
 }else return null;
 return new Response(request.method==="HEAD"?null:body,{headers:{"Content-Type":type,"Cache-Control":"public, max-age=300","X-Content-Type-Options":"nosniff"}});
}
