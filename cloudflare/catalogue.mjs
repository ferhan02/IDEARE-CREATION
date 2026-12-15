import { readCatalogueSnapshot, containsLike, orderRows } from "./catalogue-snapshot.mjs";
import { publicImage } from "./public-pages.mjs";
// Public catalogue endpoints only. No access to customer data or private objects.
const selections = {
  categories: "SELECT id,name,slug FROM cabinet_categories WHERE is_active=1 AND slug<>'demo-cabinets' ORDER BY sort_order",
  templates: "SELECT id,category_id,name,slug,description,default_width,default_height,default_depth,min_width,max_width,min_height,max_height,min_depth,max_depth,geometry_type,allow_custom_dimensions,base_price FROM cabinet_templates WHERE is_active=1 AND slug<>'demo-base-cabinet' ORDER BY sort_order",
  doors: "SELECT id,name FROM door_styles WHERE is_active=1 ORDER BY sort_order",
  handles: "SELECT id,name FROM handles WHERE is_active=1 ORDER BY sort_order",
  finishes: "SELECT id,name FROM finishes WHERE is_active=1 ORDER BY sort_order"
};
const legacy = Object.fromEntries(Object.entries({templates:"cabinet_templates",finishes:"finishes",colors:"colors",doors:"door_styles",handles:"handles"}).map(([k,t])=>[k,"SELECT * FROM "+t+" WHERE is_active=1 ORDER BY sort_order"]));
const materials = {
  topmix: "SELECT id,product_code,product_name,image_path AS image,category,series FROM topmix WHERE is_active=1 AND (product_code LIKE ? OR product_name LIKE ?) ORDER BY product_name LIMIT 48",
  dgtango: "SELECT id,product_code,product_name,image_path AS image,category,series FROM dgtango WHERE is_active=1 AND (product_code LIKE ? OR product_name LIKE ?) ORDER BY product_name LIMIT 48",
  casero_stone_sintered: "SELECT id,product_code,product_name,primary_image AS image,collection AS category,surface_finish AS series FROM casero_stone_sintered WHERE is_active=1 AND (product_code LIKE ? OR product_name LIKE ?) ORDER BY product_name LIMIT 48",
  casero_stone_quartz: "SELECT quartz_id AS id,sku AS product_code,quartz_name AS product_name,image_file AS image,series_name AS category,finish AS series FROM casero_stone_quartz WHERE available=1 AND (sku LIKE ? OR quartz_name LIKE ?) ORDER BY quartz_name LIMIT 48"
};
const json=(data,status=200,head=false,snapshot=false)=>new Response(head?null:JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer",...(snapshot?{"X-IDEARE-Catalogue-Source":"deployment-snapshot"}:{})}});
async function rows(db,sql,args=[]){let statement=db.prepare(sql);if(args.length)statement=statement.bind(...args);const result=await statement.all();return result.results;}
const legacyPaths=new Set(["/api/catalog.php","/cabinet-designer/api/catalog.php","/designer/api/catalog.php"]);
export async function publicCatalogue(request,env,url){
  const path=url.pathname,head=request.method==="HEAD";
  if(path==="/api/designer3d/csrf.php"){
    // Compatibility handshake for read-only preview only. All writes remain blocked.
    if(request.headers.has("Origin")&&request.headers.get("Origin")!==url.origin)return json({ok:false,error:"Invalid request origin."},403,head);
    const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
    return json({ok:true,csrf:token,preview_read_only:true},200,head);
  }
  if(path!=="/api/designer3d/catalog.php"&&path!=="/api/designer3d/materials.php"&&!legacyPaths.has(path))return null;
  try{
    if(path==="/api/designer3d/materials.php"){
      const source=url.searchParams.get("source")||"";
      if(!Object.hasOwn(materials,source))return json({ok:false,error:"Invalid catalogue."},400,head);
      const q=(url.searchParams.get("q")||"").trim().slice(0,100);
      const snapshot=await readCatalogueSnapshot(env,url,source.startsWith("casero_")?"stone":"hpl");
      const ordered=Array.isArray(snapshot.orders?.material_api)?snapshot.orders.material_api.map(i=>snapshot.products[i]):orderRows([...snapshot.products],["product_name","product_code","source_table","id"]);
      const data=ordered.filter(r=>r.source_table===source&&(containsLike(r.product_code,q)||containsLike(r.product_name,q))).slice(0,48).map(r=>({id:r.id,product_code:r.product_code,product_name:r.product_name,image:r.image_path,category:source.startsWith("casero_")?r.series:r.category,series:source.startsWith("casero_")?r.surface:r.series}));
      const items=data.map(r=>({...r,source,image:publicImage(r.image).replace(/^\/+/,"")}));
      return json({ok:true,items,message:items.length?null:"No matching materials. The supplier catalogue may not be populated yet."},200,head,true);
    }
    if(!legacyPaths.has(path)){
      const {version,...data}=await readCatalogueSnapshot(env,url,"cabinet");
      return json({ok:true,...Object.fromEntries(Object.keys(selections).map(k=>[k,data[k]]))},200,head,true);
    }
    const queries=legacy;
    const data=await Promise.all(Object.entries(queries).map(async ([key,sql])=>[key,await rows(env.DB,sql)]));
    return json({ok:true,...Object.fromEntries(data)},200,head);
  }catch{return json({ok:false,error:"Catalogue could not be loaded."},503,head);}
}
