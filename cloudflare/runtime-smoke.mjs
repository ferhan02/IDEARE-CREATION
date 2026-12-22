// HTTP tests through real local workerd, D1 and R2 bindings; synthetic data only.
import assert from "node:assert/strict";
const origin="http://127.0.0.1:8787";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function request(path,init={}){
 return fetch(origin+path,{redirect:"manual",signal:AbortSignal.timeout(25000),...init});
}
let ready=false;
for(let n=0;n<45;n++){
 try{const r=await request("/");if(r.ok){ready=true;break;}}catch{}
 await sleep(1000);
}
assert.ok(ready,"Local Wrangler server did not start");
async function expect(path,status=200,init={}){
 const r=await request(path,init);
 assert.equal(r.status,status,path+": "+(await r.clone().text()).slice(0,300));
 return r;
}
for(const path of ["/","/public/pages/about.php","/public/pages/services.php","/pages/where-we-are.php","/home-configurator/build.php?engine=native","/cabinet-designer/cabinet-designer.php","/hpl-catalogue.php","/stone-catalogue.php","/material-catalogue.php","/pages/projects.php","/pages/inspiration.php?style=preview"]){
 const r=await expect(path);const body=await r.text();
 assert.match(body,/<\/html>/i,path);assert.doesNotMatch(body,/<\?php|__IDEARE_[A-Z_]+__/i,path);
}
// Confirm real built public HTML contains unique SEO metadata and valid business JSON-LD.
const seoPages=[
 {
  "path": "/",
  "title": "Interior Design & Renovation | IDEARE Design & Build",
  "description": "IDEARE Creation Design & Build offers architecture, interior design, renovation and construction across Negeri Sembilan, Kuala Lumpur and Selangor.",
  "business": true,
  "website": true,
  "image": "/assets/images/editorial-optimized/Homepage%20Hero.webp"
 },
 {
  "path": "/public/pages/services.php",
  "title": "Renovation, Construction & Kitchen Cabinets | IDEARE",
  "description": "Home and commercial renovation, construction, kitchen cabinets and custom wardrobes. Serving Negeri Sembilan, Kuala Lumpur and Selangor.",
  "business": false,
  "website": false,
  "image": "/assets/images/editorial-optimized/Services/Interior.webp"
 },
 {
  "path": "/public/pages/about.php",
  "title": "About IDEARE Creation Design & Build | Since 2007",
  "description": "Established in 2007, IDEARE combines architecture, interior design, construction and in-house cabinetry. Explore our craftsmanship and selected projects.",
  "business": false,
  "website": false,
  "image": "/assets/images/editorial-optimized/Homepage%20Hero.webp"
 },
 {
  "path": "/pages/where-we-are.php",
  "title": "IDEARE Location | Seremban 2, Negeri Sembilan",
  "description": "Based in Seremban 2, IDEARE serves Negeri Sembilan, Kuala Lumpur and Selangor. View our general location and contact our team to discuss your project.",
  "business": true,
  "website": false,
  "image": "/assets/images/ideare-logo.png"
 }
];
// PHP uses htmlspecialchars(..., ENT_QUOTES) for all public SEO tags.
// Compare raw markup with escaped expectations rather than comparing HTML entities to plain text.
const escapeHtml=value=>value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
const seenDescriptions=new Set();
for(const item of seoPages){
 const r=await expect(item.path),html=await r.text();
 const encodedTitle=escapeHtml(item.title);
 const encodedDescription=escapeHtml(item.description);
 const title=html.match(/<title>([^<]+)<\/title>/i)?.[1];
 assert.equal(title,encodedTitle,item.path+" title");
 const description=html.match(/<meta name="description" content="([^"]+)">/)?.[1];
 assert.equal(description,encodedDescription,item.path+" description");
 assert.ok(html.includes('<meta property="og:title" content="'+encodedTitle+'">'));
 assert.ok(html.includes('<meta property="og:description" content="'+description+'">'));
 assert.ok(html.includes('<meta name="twitter:title" content="'+encodedTitle+'">'));
 assert.ok(html.includes('<meta name="twitter:description" content="'+description+'">'));
 assert.ok(!seenDescriptions.has(description),"Duplicate page description");seenDescriptions.add(description);
 assert.ok(html.includes('<link rel="canonical" href="https://idearecd.com'+item.path+'">'));
 assert.ok(html.includes('<meta property="og:url" content="https://idearecd.com'+item.path+'">'));
 assert.ok(html.includes('<meta property="og:image" content="https://idearecd.com'+item.image+'">'));
 await expect(item.image,200);
 if(item.business){
  const json=html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];assert.ok(json);
  const graph=JSON.parse(json)["@graph"];
  const business=graph.find(x=>x["@type"]==="LocalBusiness");
  assert.equal(business.name,"IDEARE Creation Design & Build");
  assert.equal(business.address.addressLocality,"Seremban 2");
  assert.equal(business.address.addressRegion,"Negeri Sembilan");
  assert.ok(!("streetAddress" in business.address),"Public business schema must omit the street address");
  assert.ok(!("postalCode" in business.address),"Public business schema must omit the postal code");
  assert.ok(!("geo" in business),"Public business schema must not reveal exact coordinates");
  assert.ok(!("hasMap" in business),"Public business schema must not reveal an exact premises map");
  assert.deepEqual(business.areaServed,[
   {"@type":"AdministrativeArea","name":"Negeri Sembilan"},
   {"@type":"AdministrativeArea","name":"Kuala Lumpur"},
   {"@type":"AdministrativeArea","name":"Selangor"}
  ]);
  assert.equal(business.telephone,"+60122267004");
  assert.equal(graph.some(x=>x["@type"]==="WebSite"),item.website);
 }
}
// Public location links must show the general area, not directions to business premises.
const locationHtml=await (await expect("/pages/where-we-are.php")).text();
assert.match(locationHtml,/<address>Seremban 2, Negeri Sembilan<\/address>/);
assert.match(locationHtml,/serve projects across Negeri Sembilan, Kuala Lumpur and Selangor/);
const mapQuery="Seremban%202%2C%20Negeri%20Sembilan%2C%20Malaysia";
const mapSrc=locationHtml.match(/<iframe[^>]*src="([^"]+)"/)?.[1];
assert.ok(mapSrc?.includes("q="+mapQuery)&&mapSrc.includes("output=embed"),"Map must show the Seremban 2 area");
assert.equal(locationHtml.split("https://www.google.com/maps/search/?api=1&amp;query="+mapQuery).length-1,2,"Page and footer map links must open the general area");
assert.doesNotMatch(locationHtml,/google\.com\/maps\/dir\//);
const privacyHtml=await (await expect("/pages/privacy.php")).text();
assert.match(privacyHtml,/<p>Seremban 2, Negeri Sembilan\.<\/p>/);
for(const path of ["/cabinet-designer/cabinet-designer.php","/home-configurator/build.php","/hpl-catalogue.php"]){
 const r=await expect(path);assert.match(r.headers.get("X-Robots-Tag")||"",/noindex/);
 assert.doesNotMatch(await r.text(),/<link rel="canonical"/);
}
for(const path of ["/api/concepts.php","/api/portfolio.php","/api/inspiration.php"])await (await expect(path)).json();
const cat=await (await expect("/api/designer3d/catalog.php")).json();
assert.equal(cat.ok,true);assert.ok(cat.templates.length>100);
const category=cat.categories.find(c=>c.slug!=="wall-cabinets"&&cat.templates.some(t=>Number(t.category_id)===Number(c.id)));
assert.ok(category,"No suitable cabinet template");
const template=cat.templates.find(t=>Number(t.category_id)===Number(category.id));
const mats=await (await expect("/api/designer3d/materials.php?source=topmix")).json();
assert.ok(mats.ok&&mats.items.length>0);
const page=await (await expect("/hpl-catalogue.php?page=2")).text();
assert.match(page,/catalogue-pagination/);assert.match(page,/material-view-btn/);
for(const path of ["/ideare_db.sql","/config/database-connection.php","/_ideare-rendered/index.php.html","/private/example.pdf"])await expect(path,404);
// The local config exercises the exact same selective asset routing as production.
for(const [path,target] of [["/favicon.ico","/assets/images/ideare-favicon.png"],["/home-configurator","/home-configurator/build.php"],["/designer","/cabinet-designer/cabinet-designer.php"],["/cabinet-designer/","/cabinet-designer/cabinet-designer.php"]]){
 const r=await expect(path,302);
 assert.equal(r.headers.get("Location"),origin+target);
 await expect(target,200);
}
const directCss=await expect("/assets/css/core/logo-theme.css");
assert.equal(directCss.headers.get("x-ideare-delivery"),"static");
assert.equal(directCss.headers.get("x-content-type-options"),"nosniff");
assert.equal(directCss.headers.get("referrer-policy"),"no-referrer");
assert.equal(directCss.headers.get("x-robots-tag"),"noindex, nofollow");
assert.equal((await expect("/")).headers.get("x-ideare-delivery"),"worker");
const material="/"+mats.items[0].image;
assert.ok(material.startsWith("/public/uploads/materials/Topmix/"));
assert.equal((await expect(material)).headers.get("x-ideare-delivery"),"static");
assert.equal((await expect(material.replace("/Topmix/","/topmix/"))).headers.get("x-ideare-delivery"),"worker");
for(const path of ["/_headers","/_ideare-rendered/inspiration-assets.json","/assets/does-not-exist-ideare.png","/public/uploads/materials/Topmix/does-not-exist-ideare.jpg"])await expect(path,404);
console.log("Public routes, direct static delivery, real D1 catalogue and private-path checks passed.");
const sec=await expect("/api/designer3d/csrf.php");
const {csrf}=await sec.json(),cookie=sec.headers.get("set-cookie").split(";")[0];
const client={"Origin":origin,"CF-Connecting-IP":"192.0.2.1"};
const headers={...client,"Content-Type":"application/json","X-CSRF-Token":csrf,Cookie:cookie};
const scene={room:{shape:"rectangle",width:4000,depth:4000,height:2700},vertices:[{x:0,z:0},{x:4000,z:0},{x:4000,z:4000},{x:0,z:4000}],cabinets:[{uid:"runtime-cabinet",templateId:template.id,width:600,height:850,depth:600}]};
const payload={scene,contact:{customer_name:"Synthetic runtime test",customer_phone:"0123456789",customer_email:"test@example.invalid",consent:true},mode:"save"};
const save=async(p)=>expect("/api/designer3d/save.php",200,{method:"POST",headers,body:JSON.stringify(p)});
const saved=await (await save(payload)).json();assert.ok(saved.ok);assert.match(saved.edit_token,/^[a-f0-9]{64}$/);
const link="/api/designer3d/load.php?code="+encodeURIComponent(saved.design_code)+"&token=";
await expect(link+"0".repeat(64),403);
const loaded=await (await expect(link+saved.edit_token)).json();assert.deepEqual(loaded.scene,scene);
const revised=await (await save({...payload,mode:"submit",design_code:saved.design_code,edit_token:saved.edit_token})).json();assert.equal(revised.revision_no,2);
const form=new FormData();
form.append("design_code",saved.design_code);form.append("edit_token",saved.edit_token);
form.append("pdf",new Blob(["%PDF-1.7\nsynthetic runtime fixture only\n%%EOF"],{type:"application/pdf"}),"fixture.pdf");
await expect("/api/designer3d/upload-pdf.php",200,{method:"POST",headers:{...client,"X-CSRF-Token":csrf,Cookie:cookie},body:form});
const lead={contact:{name:"Synthetic",phone:"0123456789",location:"Test",consent:"on"},plan:{version:2,level:0,settings:{},floors:[[{type:"Room",x:0,y:0,w:4,h:5}]]}};
const submit=()=>({method:"POST",headers:{...client,"Content-Type":"application/json"},body:JSON.stringify(lead)});
const result=await (await expect("/home-configurator/submit.php",200,submit())).json();assert.match(result.reference,/^[a-f0-9]{24}$/);
await expect("/home-leads/"+result.reference+".json",404);
await expect("/home-configurator/submit.php",200,submit());
await expect("/home-configurator/submit.php",429,submit());
console.log("Real local D1/R2 save, load, revision, PDF, home submission and throttle checks passed.");

const notice=await (await expect("/pages/privacy.php")).text();
assert.match(notice,/id="english"/);
assert.match(notice,/id="bahasa-melayu"/);
assert.match(notice,/idearecreation27@gmail\.com/);
assert.match(notice,/30 days/);
assert.match(notice,/180 days/);
await expect("/assets/css/pages/privacy.css");
for(const path of ["/","/cabinet-designer/cabinet-designer.php","/home-configurator/build.php"]){
 const html=await (await expect(path)).text();
 assert.match(html,/href="(?:\.\.\/)*pages\/privacy\.php"/,path);
 if(path!=="/"){
  assert.match(html,/name="consent"/,path);
  assert.match(html,/I have read the Privacy Notice/,path);
 }
}
await expect("/_ideare-rendered/pages/privacy.php.html",404);
console.log("Bilingual privacy notice and consent links verified.");
