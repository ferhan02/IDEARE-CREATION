import { readCatalogueSnapshot, snapshotCatalogueData } from "./catalogue-snapshot.mjs";
import { canonicalMaterialPath } from "./material-path.mjs";
import { catalogueMetadata } from "./public-cache.mjs";
// D1-backed public pages. Preserve the build-time header, hero, dialog and footer.
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=v=>Number(v||0).toLocaleString("en-US");
const str=v=>String(v??"");
const hpl=["topmix","dgtango"].map(t=>"SELECT id,'"+t+"' source_table,supplier,brand,product_code,product_name,finish_code,category,series,image_path FROM "+t+" WHERE is_active=1").join(" UNION ALL ");
const stone="SELECT id,'casero_stone_sintered' source_table,'Sintered Stone' stone_type,'Casero Stone' brand,product_code,product_name,surface_finish surface,thickness_mm thickness,slab_size_display slab_size,collection series,'Sintered Stone' category,primary_image image_path FROM casero_stone_sintered WHERE is_active=1 UNION ALL SELECT quartz_id id,'casero_stone_quartz' source_table,'Quartz Stone' stone_type,'Casero Stone' brand,sku product_code,quartz_name product_name,finish surface,available_thickness thickness,'' slab_size,series_name series,'Quartz Stone' category,image_file image_path FROM casero_stone_quartz WHERE available=1";
export const config={
 hpl:{base:hpl,filters:[["supplier","Supplier","All suppliers"],["category","Category","All categories"],["series","Series","All series"]],search:["product_code","product_name","finish_code","brand","supplier","category","series"],sort:{name:["Name A–Z","product_name, product_code"],code:["Product code","product_code, product_name"],supplier:["Supplier","supplier, product_name"],category:["Category","category, series, product_name"]},label:"HPL",singular:"finish",plural:"finishes",placeholder:"Code, name, finish, brand...",empty:"No HPL finishes found"},
 stone:{base:stone,filters:[["stone_type","Stone type","All stone"],["surface","Surface","All surfaces"],["thickness","Thickness","All thicknesses"]],search:["product_code","product_name","surface","thickness","slab_size","series","category","brand"],sort:{name:["Name A–Z","product_name, product_code"],code:["Product code","product_code, product_name"],type:["Stone type","stone_type, product_name"],surface:["Surface","surface, product_name"]},label:"stone",singular:"product",plural:"products",placeholder:"Code, name, surface, size...",empty:"No stone products found"}
};
async function all(db,sql,args=[]){let s=db.prepare(sql);if(args.length)s=s.bind(...args);return (await s.all()).results;}
async function total(db,base,where="",args=[]){return Number((await all(db,"SELECT COUNT(*) n FROM ("+base+") catalogue "+where,args))[0].n);}
export function publicImage(value){
 let p=str(value).trim().replace(/\\/g,"/");
 if(!p||p.startsWith("//")||/[\u0000-\u001f]/.test(p))return "";
 // Catalogue image links are limited to approved public local directories.
 p=p.replace(/^\/+/,"");if(p.startsWith("uploads/materials/"))p="public/"+p;
 if(!/^(assets\/|public\/uploads\/materials\/)/.test(p))return "";
 try{if(decodeURIComponent(p).split("/").some(x=>x===".."||x==="."))return "";}catch{return "";}
 if(!/\.(?:png|jpe?g|webp|gif|avif|svg)$/i.test(p))return "";
 return canonicalMaterialPath("/"+p);
}
export async function catalogueData(db,kind,url,cache=null,ctx=null){
 const c=config[kind], params={q:(url.searchParams.get("q")||"").trim().slice(0,150)};
 for(const [k] of c.filters)params[k]=(url.searchParams.get(k)||"").trim().slice(0,150);
 params.sort=url.searchParams.get("sort")||"name";if(!Object.hasOwn(c.sort,params.sort))params.sort="name";
 const where=[],args=[];
 if(params.q){where.push("("+c.search.map(k=>k+" LIKE ?").join(" OR ")+")");args.push(...c.search.map(()=>"%"+params.q+"%"));}
 for(const [k] of c.filters)if(params[k]){where.push(k+" = ? COLLATE NOCASE");args.push(params[k]);}
 const clause=where.length?"WHERE "+where.join(" AND "):"";
 const group=c.filters[0][0];
 const [metadata,filteredCount]=await Promise.all([
  catalogueMetadata(cache,url,kind,ctx,async()=>{
   const [counts,facets]=await Promise.all([
    all(db,"SELECT "+group+" name,COUNT(*) n FROM ("+c.base+") catalogue GROUP BY "+group+" ORDER BY "+group),
    Promise.all(c.filters.map(([k])=>all(db,"SELECT DISTINCT "+k+" value FROM ("+c.base+") catalogue WHERE "+k+" IS NOT NULL AND "+k+" <> '' ORDER BY "+k)))
   ]);
   return {counts,facets};
  }),
  where.length?total(db,c.base,clause,args):Promise.resolve(null)
 ]);
 const {counts,facets}=metadata;
 const catalogueTotal=counts.reduce((s,r)=>s+Number(r.n),0);
 const filtered=filteredCount??catalogueTotal;
 const pages=Math.max(1,Math.ceil(filtered/24)),page=Math.min(pages,Math.max(1,Math.floor(Number(url.searchParams.get("page"))||1)));
 const products=await all(db,"SELECT * FROM ("+c.base+") catalogue "+clause+" ORDER BY "+c.sort[params.sort][1]+", source_table, id LIMIT ? OFFSET ?",[...args,24,(page-1)*24]);
 return {params,counts,facets,total:catalogueTotal,filtered,pages,page,products};
}
function option(v,label,selected){return '<option value="'+esc(v)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>';}
function pageUrl(params,page){const p=new URLSearchParams();for(const [k,v] of Object.entries(params))if(v)p.set(k,v);p.set("page",String(page));return "?"+p.toString();}
function productCard(p,kind){
 const isStone=kind==="stone",image=publicImage(p.image_path),name=str(p.product_name).trim()||(isStone?str(p.product_code)||"Stone product":"Unnamed finish");
 const payload={supplier:str(isStone?p.stone_type:p.supplier),brand:str(p.brand),code:str(p.product_code),name,finish:str(isStone?p.thickness:p.finish_code),category:str(isStone?p.stone_type:p.category),series:isStone?[p.surface,p.slab_size].filter(Boolean).join(" · "):str(p.series),image};
 const meta=isStone?[p.surface,p.thickness,p.slab_size]:[p.category,p.series,p.finish_code];
 return '<article class="material-card'+(isStone?' stone-material-card':'')+'"><div class="material-image-wrap">'+(image?'<img src="'+esc(image)+'" alt="'+esc(name)+'" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false;"><div class="material-image-fallback" hidden>':'<div class="material-image-fallback">')+'<span>Image unavailable</span></div><span class="material-supplier-badge">'+esc(payload.supplier)+'</span></div><div class="material-card-body"><div class="material-code">'+esc(payload.code)+'</div><h3>'+esc(name)+'</h3><div class="material-meta">'+meta.filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join("")+'</div><button type="button" class="material-view-btn" data-material="'+esc(JSON.stringify(payload))+'">View '+(isStone?'stone':'finish')+' <span aria-hidden="true">↗</span></button></div></article>';
}
export function renderCatalogue(kind,d){
 const c=config[kind],p=d.params;
 const filters=c.filters.map(([k,label,empty],i)=>'<label>'+esc(label)+'<select name="'+k+'" data-auto-submit>'+option("",empty,!p[k])+d.facets[i].map(r=>option(r.value,r.value,p[k]===str(r.value))).join("")+'</select></label>').join("");
 const sort='<label>Sort by<select name="sort" data-auto-submit>'+Object.entries(c.sort).map(([k,v])=>option(k,v[0],p.sort===k)).join("")+'</select></label>';
 const form='<form class="catalogue-filter-panel" method="get" id="catalogueFilters"><div class="catalogue-search-field"><label for="catalogueSearch">Search '+c.label+'</label><div class="catalogue-search-control"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 21-4.35-4.35m1.35-5.65a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="catalogueSearch" type="search" name="q" value="'+esc(p.q)+'" placeholder="'+esc(c.placeholder)+'" autocomplete="off"></div></div>'+filters+sort+'<div class="catalogue-filter-actions"><button class="btn primary" type="submit">Search</button><a class="btn" href="'+kind+'-catalogue.php">Clear</a></div></form>';
 const showing=d.filtered?'Showing '+fmt((d.page-1)*24+1)+'–'+fmt(Math.min(d.filtered,d.page*24)):'No results';
 const header='<div class="catalogue-results-head"><div><p class="eyebrow">Browse '+c.label+'</p><h2>'+fmt(d.filtered)+' '+(d.filtered===1?c.singular:c.plural)+'</h2></div><span>'+showing+'</span></div>';
 let body;
 if(!d.products.length)body='<div class="catalogue-empty"><div class="catalogue-empty-icon">◇</div><h2>'+c.empty+'</h2><p>'+(kind==="stone"&&!d.total?'The supplier catalogue has not been populated yet. Contact IDEARE for available stone finishes.':'Try a different search term or clear the filters.')+'</p><a class="btn primary" href="'+kind+'-catalogue.php">View all '+c.label+'</a></div>';
 else{
  body='<div class="material-grid">'+d.products.map(r=>productCard(r,kind)).join("")+'</div>';
  if(d.pages>1){
   const link=(n,label,active=false)=>'<a'+(active?' class="active" aria-current="page"':'')+' href="'+esc(pageUrl(p,n))+'">'+esc(label)+'</a>';
   let nums="";for(let i=Math.max(1,d.page-2);i<=Math.min(d.pages,d.page+2);i++)nums+=link(i,i,i===d.page);
   body+='<nav class="catalogue-pagination" aria-label="Catalogue pages">'+(d.page>1?link(d.page-1,"← Previous"):"")+'<div class="catalogue-pagination-pages">'+nums+'</div>'+(d.page<d.pages?link(d.page+1,"Next →"):"")+'</nav>';
  }
 }
 const summary=d.counts.map(r=>'<a class="supplier-summary-row" href="?'+esc(new URLSearchParams({[c.filters[0][0]]:str(r.name)}).toString())+'"><span>'+esc(r.name)+'</span><b>'+fmt(r.n)+'</b></a>').join("");
 return {"__IDEARE_TOTAL__":fmt(d.total),"__IDEARE_SUMMARY__":summary,"__IDEARE_BROWSER__":form+header+body};
}
async function assetText(env,url,path){const target=new URL(path,url);const r=await env.ASSETS.fetch(new Request(target));if(!r.ok)throw Error("Missing preview template");return r.text();}
function substitute(s,values){for(const k of Object.keys(values))if(s.split(k).length!==2)throw Error("Invalid template marker "+k);return s.replace(/__IDEARE_[A-Z_]+__/g,k=>Object.hasOwn(values,k)?values[k]:k);}
const headers={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"};
const html=(req,body,status=200)=>new Response(req.method==="HEAD"?null:body,{status,headers});
export async function publicPages(req,env,url,ctx){
 const p=url.pathname;
 if(!["/hpl-catalogue.php","/stone-catalogue.php","/material-catalogue.php","/pages/projects.php","/api/inspiration.php"].includes(p))return null;
 try{
  if(p==="/api/inspiration.php"){
   // Do not disclose private base-design IDs or generate edit links.
   const rows=await all(env.DB,"SELECT id,title,style_name,room_type,description,cover_image,is_featured FROM inspiration_designs WHERE is_published=1 ORDER BY is_featured DESC,sort_order ASC,created_at DESC LIMIT 150");
   const manifest=JSON.parse(await assetText(env,url,"/_ideare-rendered/inspiration-assets.json"));
   const projects=rows.map(r=>{
    const id=Number(r.id),extra=manifest[String(id)]??{},cover=publicImage(r.cover_image);
    const photos=[...(cover?[{src:cover,label:"Design overview"}]:[]),...(extra.photos??[]).filter(x=>publicImage(x.src)&&x.src!==cover)];
    const meta=extra.metadata??{},tags=v=>Array.isArray(v)?v.filter(x=>typeof x==="string"&&x.trim()).slice(0,8).map(x=>x.trim().slice(0,70)):[];
    return {id,title:r.title||"Cabinet concept",style:r.style_name||"IDEARE design",room:r.room_type||"Custom cabinetry",description:r.description??"",featured:!!r.is_featured,cover:photos[0]??null,photos,finishes:tags(meta.finishes),features:tags(meta.features),note:typeof meta.note==="string"?meta.note.slice(0,500):"",hasBaseDesign:false,designerUrl:"/cabinet-designer/cabinet-designer.php"};
   });
   return new Response(req.method==="HEAD"?null:JSON.stringify({projects}),{headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
  }
  const template=await assetText(env,url,"/_ideare-rendered"+p+".html");
  let values;
  if(p==="/material-catalogue.php"){
   const [h,s]=await Promise.all([readCatalogueSnapshot(env,url,"hpl"),readCatalogueSnapshot(env,url,"stone")]);
   const a=h.products.length,b=s.products.length;
   values={"__IDEARE_HPL_COUNT__":fmt(a)+" finishes","__IDEARE_STONE_COUNT__":fmt(b)+" products"};
  }else if(p==="/pages/projects.php"){
   const rows=await all(env.DB,"SELECT title,category,short_description,cover_image,location_label,completion_date FROM project_gallery_entries WHERE is_published=1 ORDER BY is_featured DESC,sort_order,completion_date DESC LIMIT 150");
   values={"__IDEARE_PROJECTS__":rows.length?'<div class="customer-projects-grid">'+rows.map(r=>{const image=publicImage(r.cover_image);return '<article class="customer-project-card">'+(image?'<img src="'+esc(image)+'" alt="'+esc(r.title)+'" loading="lazy">':"")+'<div class="customer-project-copy"><small>'+esc(r.category||"Project")+'</small><h2>'+esc(r.title)+'</h2><p>'+esc(r.short_description)+'</p><small>'+esc(r.location_label)+' '+esc(r.completion_date)+'</small></div></article>';}).join("")+'</div>':'<p>Explore our curated portfolio on the homepage.</p>'};
  }else{const kind=p==="/hpl-catalogue.php"?"hpl":"stone";values=renderCatalogue(kind,snapshotCatalogueData(await readCatalogueSnapshot(env,url,kind),config[kind],url));}
  const response=html(req,substitute(template,values));
  if(["/hpl-catalogue.php","/stone-catalogue.php","/material-catalogue.php"].includes(p))response.headers.set("X-IDEARE-Catalogue-Source","deployment-snapshot");
  return response;
 }catch{
  if(p==="/api/inspiration.php")return new Response(req.method==="HEAD"?null:JSON.stringify({error:"Inspirations are temporarily unavailable."}),{status:503,headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
  return html(req,'<!doctype html><html lang="en"><meta charset="utf-8"><title>Catalogue unavailable | IDEARE</title><body><h1>Temporarily unavailable</h1><p>Please try again later.</p><a href="/">Return to IDEARE</a></body></html>',503);
 }
}
