import {notifySubmission} from "./submission-notifications.mjs";
import { productionWritesReady } from "./production-admission.mjs";
import { uploadPdf } from "./design-pdf.mjs";
import { detailStatements } from "./design-details.mjs";
// Local-only development milestone: private revision snapshots, room and item records.
// Never enable on public previews or against real customer data.
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2,"0")).join("");
const hash = async s => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
const tokenOK = s => typeof s==="string" && /^[a-f0-9]{64}$/.test(s);
const object = x => x!==null && typeof x==="object" && !Array.isArray(x);
const text = (x,n) => typeof x==="string"?x.trim().slice(0,n):"";
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow",...headers}});
class Invalid extends Error {constructor(message,status=422){super(message);this.status=status;}}
function requireValue(ok,message,status=422){if(!ok)throw new Invalid(message,status);}
function num(v,min,max,label){requireValue(typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max,"Invalid "+label+".");return Math.round(v*100)/100;}
function list(v,max,min=0){return Array.isArray(v)&&v.length>=min&&v.length<=max;}
function originOK(req,url){return (!req.headers.has("Origin")||req.headers.get("Origin")===url.origin)&&!["cross-site","same-site"].includes(req.headers.get("Sec-Fetch-Site"));}
function cookie(req){return (req.headers.get("Cookie")||"").split(";").map(s=>s.trim()).find(s=>s.startsWith("ideare_local_csrf="))?.slice('ideare_local_csrf='.length)||"";}
function checkCsrf(req,url){requireValue(originOK(req,url),"Invalid request origin.",403);const t=cookie(req);requireValue(tokenOK(t)&&t===req.headers.get("X-CSRF-Token"),"Session token expired. Reload the designer.",419);}
async function body(req){
 requireValue((req.headers.get("Content-Type")||"").split(";")[0].trim().toLowerCase()==="application/json","JSON content type required.",415);
 const limit=1500000;requireValue(Number(req.headers.get("Content-Length")||0)<=limit,"Design payload too large.",413);
 const chunks=[];let size=0;const reader=req.body?.getReader();requireValue(reader,"Invalid JSON.");
 try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw new Invalid("Design payload too large.",413);}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
 try{return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));}catch{throw new Invalid("Invalid JSON.");}
}
function validate(p){
 requireValue(object(p)&&object(p.scene)&&object(p.contact)&&object(p.scene.room),"Incomplete design data.");
 const s=p.scene,c=p.contact,r=s.room,mode=p.mode??"save";
 requireValue(c.consent===true,"Consent is required to save.");
 requireValue(["save","submit"].includes(mode),"Invalid save mode.");
 const name=text(c.customer_name,150),phone=text(c.customer_phone,50),email=text(c.customer_email,180);
 requireValue(name.length>=2&&phone.length>=7&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),"Please enter a valid name, phone and email.");
 const width=num(r.width,1200,20000,"room width"),depth=num(r.depth,1200,20000,"room length"),height=num(r.height,1800,8000,"ceiling height");
 requireValue(["rectangle","notch","angled","open","l_open","u_open"].includes(r.shape),"Invalid room shape.");
 requireValue(list(s.vertices,16,3)&&s.vertices.every(object),"Invalid room outline.");
 const vertices=s.vertices.map(v=>({x:num(v.x,0,20000,"room vertex X"),z:num(v.z,0,20000,"room vertex Z")}));
 requireValue(list(s.cabinets,100,1)&&s.cabinets.every(object),"Please add between 1 and 100 cabinets.");
 for(const [k,max] of [["features",40],["shared",40],["extras",500]])requireValue(list(s[k]??[],max)&&(s[k]??[]).every(object),"Invalid "+k+" list.");
 requireValue(list(r.backsplashes??[],500)&&(r.backsplashes??[]).every(object),"Invalid backsplash list.");
 for(const entry of s.shared??[])requireValue(list(entry.cabinetUids??[],100)&&(entry.cabinetUids??[]).every(u=>typeof u==="string"),"Invalid cabinet links.");
 for(const i of s.cabinets){
  requireValue(Number.isSafeInteger(Number(i.templateId))&&Number(i.templateId)>0,"Invalid cabinet template.");
  for(const k of ["width","height","depth"])num(i[k],100,10000,"cabinet "+k);
  for(const [k,lo,hi] of [["thickness",10,50],["x",-20000,20000],["z",-20000,20000],["rotation",-360,360],["mountHeightMm",0,8000],["plinthHeight",0,10000]])if(i[k]!=null)num(i[k],lo,hi,k);
  for(const k of ["shelfPositions","bayShelves","drawerRatios"])if(i[k]!=null)requireValue(Array.isArray(i[k]),"Invalid cabinet configuration.");
 }
 const contact={design_name:text(c.design_name??"Untitled design",150),customer_name:name,customer_email:email,customer_phone:phone,room_type:text(s.roomType??"Kitchen",100),property_type:text(c.property_type,80),project_location:text(c.project_location,255),budget_range:text(c.budget_range,80),preferred_contact_method:text(c.preferred_contact_method??"whatsapp",30),notes:text(c.notes,3000)};
 return {s,r,mode,contact,width,depth,height,vertices};
}
const contactKeys=["design_name","customer_name","customer_email","customer_phone","room_type","property_type","project_location","budget_range","preferred_contact_method","notes"];
const prep=(db,sql,...args)=>db.prepare(sql).bind(...args);
async function owner(db,code,token){
 if(!code||!tokenOK(token))return null;
 return prep(db,"SELECT d.* FROM designs d JOIN designer_access_tokens t ON t.design_id=d.id WHERE d.design_code=? AND t.token_hash=? AND t.revoked_at IS NULL AND (t.expires_at IS NULL OR t.expires_at>CURRENT_TIMESTAMP) LIMIT 1",code,await hash(token)).first();
}
async function save(req,env,url,ctx){
 checkCsrf(req,url);const p=await body(req);const v=validate(p),db=env.DB;
 const oldCode=text(p.design_code,50);
 const existing=oldCode?await owner(db,oldCode,p.edit_token):null;
 requireValue(!oldCode||existing,"Saved-design link is invalid or expired.",403);
 const code=oldCode||"IDR3D-"+new Date().toISOString().slice(2,10).replaceAll("-","")+"-"+hex(8).toUpperCase();
 const token=existing?null:hex(32),rev=existing?Number(existing.current_revision_no)+1:1;
 const status=v.mode==="submit"||existing?.status==="submitted"?"submitted":"saved";
 const vals=contactKeys.map(k=>v.contact[k]);
 const result=await db.prepare("SELECT t.id,t.min_width,t.max_width,t.min_height,t.max_height,t.min_depth,t.max_depth,c.slug AS category_slug FROM cabinet_templates t JOIN cabinet_categories c ON c.id=t.category_id WHERE t.is_active=1").all();
 const templates=new Map(result.results.map(x=>[Number(x.id),x]));
 const items=v.s.cabinets.map((i,n)=>{
  const t=templates.get(Number(i.templateId));requireValue(t,"An inactive or unknown cabinet template was selected.");
  const mount=t.category_slug==="wall-cabinets"?num(i.mountHeightMm??1350,0,v.height,"cabinet mounting height"):0;
  requireValue(mount+i.height<=v.height+.01,"Cabinet exceeds ceiling height.");
  return {uuid:crypto.randomUUID(),template:Number(i.templateId),n:n+1,x:i.x??0,y:mount,z:i.z??0,rotation:i.rotation??0,width:i.width,height:i.height,depth:i.depth,thickness:i.thickness??18,config:i};
 });
 const statements=[];
 if(!existing){
  statements.push(prep(db,"INSERT INTO designs (design_code,designer_version,"+contactKeys.join(",")+",status,submitted_at,staff_review_status,current_revision_no) VALUES (?,'3d-v1',"+contactKeys.map(()=>"?").join(",")+",?,CASE WHEN ?='submitted' THEN CURRENT_TIMESTAMP ELSE NULL END,?,1)",code,...vals,status,status,status==="submitted"?"pending":"not_requested"));
  statements.push(prep(db,"INSERT INTO designer_access_tokens (design_id,token_hash) SELECT id,? FROM designs WHERE design_code=?",await hash(token),code));
 }
 // Unique (design_id, revision_no) serializes competing edits; authorization is checked again
 // inside the batch by a NOT NULL design_id subquery so revocation rolls back every write.
 const authorized=existing?"SELECT d.id FROM designs d JOIN designer_access_tokens t ON t.design_id=d.id WHERE d.design_code=? AND t.token_hash=? AND t.revoked_at IS NULL AND (t.expires_at IS NULL OR t.expires_at>CURRENT_TIMESTAMP) AND d.current_revision_no=?":"SELECT id FROM designs WHERE design_code=?";
 const authArgs=existing?[code,await hash(p.edit_token),rev-1]:[code];
 statements.push(prep(db,"INSERT INTO designer_revisions (design_id,revision_no,scene_json,change_summary,author_type) VALUES (("+authorized+"),?,?,?,'customer')",...authArgs,rev,JSON.stringify(v.s),v.mode==="submit"?"Customer submitted design":"Customer saved draft"));
 if(existing){
  statements.push(prep(db,"UPDATE designs SET "+contactKeys.map(k=>k+"=?").join(",")+",status=?,submitted_at=CASE WHEN ?='submitted' THEN CURRENT_TIMESTAMP ELSE submitted_at END,staff_review_status=CASE WHEN ?='submitted' THEN 'pending' ELSE staff_review_status END,current_revision_no=?,updated_at=CURRENT_TIMESTAMP WHERE design_code=?",...vals,status,status,status,rev,code));
  for(const table of ["designer_validation_findings","designer_shared_elements","designer_rooms","design_items"])statements.push(prep(db,"DELETE FROM "+table+" WHERE design_id=(SELECT id FROM designs WHERE design_code=?)",code));
 }
 statements.push(prep(db,"INSERT INTO designer_rooms (design_id,room_name,shape_type,ceiling_height_mm,wall_polygon_json,room_metadata_json) SELECT id,'Room 1',?,?,?,? FROM designs WHERE design_code=?",v.r.shape,v.height,JSON.stringify(v.vertices),JSON.stringify({width:v.width,depth:v.depth,roomType:v.contact.room_type}),code));
 // Insert individually to avoid large JSON parameters and preserve exact configuration.
 for(const i of items)statements.push(prep(db,"INSERT INTO design_items (design_id,object_uuid,cabinet_template_id,position_order,pos_x_mm,pos_y_mm,pos_z_mm,rotation_y_deg,width,height,depth,carcass_thickness_mm,config_json,validation_state) SELECT id,?,?,?,?,?,?,?,?,?,?,?,?,? FROM designs WHERE design_code=?",i.uuid,i.template,i.n,i.x,i.y,i.z,i.rotation,i.width,i.height,i.depth,i.thickness,JSON.stringify(i.config),"review",code));
 statements.push(prep(db,"INSERT INTO designer_validation_findings (design_id,design_item_id,finding_code,severity,message) SELECT i.design_id,i.id,'workshop_verification_pending','review','Final structure, hardware selection, component clearances and site measurements must be verified by IDEARE staff.' FROM design_items i JOIN designs d ON d.id=i.design_id WHERE d.design_code=?",code));
 statements.push(...detailStatements(db,v,items,templates,code,{num,requireValue,text}));
 await db.batch(statements);
 const d=await prep(db,"SELECT id FROM designs WHERE design_code=?",code).first();
 if(v.mode==="submit")notifySubmission(env,url,ctx,"cabinet",code);
 return json({ok:true,design_id:d.id,design_code:code,edit_token:token,revision_no:rev,status});
}
async function load(env,url){
 const code=text(url.searchParams.get("code"),50),token=url.searchParams.get("token");
 const d=await owner(env.DB,code,token);requireValue(d,"Design link not found or no longer valid.",403);
 const r=await prep(env.DB,"SELECT scene_json,revision_no FROM designer_revisions WHERE design_id=? ORDER BY revision_no DESC LIMIT 1",d.id).first();requireValue(r,"The saved design has no 3D scene.",404);
 return json({ok:true,design_code:code,status:d.status,revision_no:r.revision_no,scene:JSON.parse(r.scene_json),contact:Object.fromEntries(contactKeys.filter(k=>k!=="room_type").map(k=>[k,d[k]]))});
}
export async function localDesign(request,env,url,ctx){
 const p=url.pathname;
 if(!["/api/designer3d/csrf.php","/api/designer3d/save.php","/api/designer3d/load.php","/api/designer3d/upload-pdf.php"].includes(p))return null;
 if(!productionWritesReady(env,url)&&(env.IDEARE_LOCAL_DESIGN_TEST!=="1"||!["localhost","127.0.0.1"].includes(url.hostname)))return null;
 try{
  if(p.endsWith("/csrf.php")){
   requireValue(request.method==="GET","GET required.",405);requireValue(originOK(request,url),"Invalid request origin.",403);
   const t=tokenOK(cookie(request))?cookie(request):hex(32);
   return json({ok:true,csrf:t,local_test:!productionWritesReady(env,url)},200,{"Set-Cookie":"ideare_local_csrf="+t+"; Path=/; HttpOnly; SameSite=Strict; Max-Age=1800"+(url.protocol==="https:"?"; Secure":"")});
  }
  if(p.endsWith("/upload-pdf.php")){requireValue(request.method==="POST","POST required.",405);return await uploadPdf(request,env,url,{checkCsrf,requireValue,text,owner,hash,prep,json});}
  if(p.endsWith("/save.php")){requireValue(request.method==="POST","POST required.",405);return await save(request,env,url,ctx);}
  requireValue(request.method==="GET","GET required.",405);return await load(env,url);
 }catch(e){return e instanceof Invalid?json({ok:false,error:e.message},e.status):json({ok:false,error:"Unable to process local design. Check database or retry the revision."},503);}
}
