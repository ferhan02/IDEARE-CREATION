// Edge-only cache for explicitly public, non-personal catalogue content.
// Bump this revision when catalogue data, response shapes or templates change.
const REVISION = "catalogue-snapshot-v2";
const routes = new Map([
  ["/hpl-catalogue.php", {ttl:900, keys:["supplier","category","series","sort","page","q"]}],
  ["/stone-catalogue.php", {ttl:900, keys:["stone_type","surface","thickness","sort","page","q"]}],
  ["/material-catalogue.php", {ttl:900, keys:[]}],
  ["/api/designer3d/catalog.php", {ttl:3600, keys:[]}],
  ["/api/designer3d/materials.php", {ttl:3600, keys:["source","q"]}],
]);
export function productionCache(env,url) {
  if(env.IDEARE_PRODUCTION_READONLY!=="1" || url.protocol!=="https:" ||
     !["idearecd.com","www.idearecd.com"].includes(url.hostname)) return null;
  return globalThis.caches?.default ?? null;
}
function key(url,scope,params) {
  const target=new URL(url.origin);
  target.pathname="/__ideare_edge_cache/"+REVISION+"/"+scope;
  target.search=params.toString();
  return new Request(target.toString(),{method:"GET"});
}
async function read(cache,cacheKey) {
  try{return await cache.match(cacheKey);}catch{return undefined;}
}
async function write(cache,cacheKey,response,ctx) {
  const task=Promise.resolve().then(()=>cache.put(cacheKey,response)).catch(()=>{});
  if(ctx?.waitUntil)ctx.waitUntil(task);else await task;
}
// Cache only known GET routes. Never cache arbitrary search text, auth headers,
// duplicate/unknown query parameters, cookies set by origin, or failed responses.
export async function publicResponseCache(request,url,cache,ctx,load) {
  const route=routes.get(url.pathname);
  if(!cache||!route||request.method!=="GET"||request.headers.has("Authorization")||
     request.headers.has("Cf-Access-Jwt-Assertion")||request.headers.has("Range"))return load();
  const params=new URLSearchParams(),seen=new Set();
  if(url.search.length>1024)return load();
  for(const [k,v] of url.searchParams) {
    if(seen.has(k)||!route.keys.includes(k)||v.length>150|| (k==="q"&&v.trim()))return load();
    seen.add(k);if(v!=="")params.set(k,v);
  }
  params.sort();
  const cacheKey=key(url,"response"+url.pathname,params);
  const found=await read(cache,cacheKey);
  if(found?.status===200) {
    const headers=new Headers(found.headers);
    headers.set("Cache-Control","no-store");headers.set("X-IDEARE-Public-Cache","HIT");
    return new Response(found.body,{status:200,headers});
  }
  const response=await load();
  if(!response||response.status!==200||response.headers.has("Set-Cookie")||
     response.headers.has("Vary"))return response;
  const copy=response.clone(),headers=new Headers(copy.headers);
  headers.set("Cache-Control","public, max-age="+route.ttl);
  await write(cache,cacheKey,new Response(copy.body,{status:200,headers}),ctx);
  const clientHeaders=new Headers(response.headers);
  clientHeaders.set("Cache-Control","no-store");clientHeaders.set("X-IDEARE-Public-Cache","MISS");
  return new Response(response.body,{status:200,headers:clientHeaders});
}
// Counts and filter options do not depend on search, sort, or pagination.
export async function catalogueMetadata(cache,url,kind,ctx,load) {
  if(!cache)return load();
  const cacheKey=key(url,"metadata/"+kind,new URLSearchParams());
  const found=await read(cache,cacheKey);
  if(found?.ok) {
    try {
      const data=await found.json();
      if(Array.isArray(data.counts)&&Array.isArray(data.facets))return data;
    }catch{}
  }
  const data=await load();
  await write(cache,cacheKey,new Response(JSON.stringify(data),{headers:{
    "Content-Type":"application/json","Cache-Control":"public, max-age=86400"
  }}),ctx);
  return data;
}
