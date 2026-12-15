import {staffIdentity} from "./staff-auth.mjs";
import {productionHost} from "./production-admission.mjs";
import {previewCleanup,queueCleanup,finishCleanup} from "./retention-cleanup.mjs";
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
const reply=(message,status=200,type="text/plain; charset=utf-8",extra={})=>new Response(message,{status,headers:{...headers,"Content-Type":type,...extra}});
const prep=(db,sql,...args)=>db.prepare(sql).bind(...args);
const idOK=s=>/^[1-9][0-9]{0,14}$/.test(s);
const refOK=s=>/^[a-f0-9]{24}$/.test(s);
const layout=(email,title,body)=>'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | IDEARE</title><style> *{box-sizing:border-box}body{margin:0;background:#191613;color:#eee4d7;font:15px system-ui,sans-serif;line-height:1.5}header{border-bottom:1px solid #55483c;padding:22px 5vw;display:flex;justify-content:space-between;gap:15px;flex-wrap:wrap}header strong{letter-spacing:.25em}main{max-width:1280px;margin:auto;padding:42px 5vw}h1{font:italic 44px Georgia,serif;margin:12px 0 24px}h2{font:26px Georgia,serif;margin-top:38px}a{color:#e2c4a3}small,.muted{color:#baa99a}.panel{border:1px solid #55483c;background:#231e19;padding:20px;border-radius:10px;margin-bottom:20px;overflow:auto}table{border-collapse:collapse;width:100%;min-width:620px}td,th{padding:12px;text-align:left;border-bottom:1px solid #514438;vertical-align:top;overflow-wrap:anywhere}th{color:#baa99a;font-size:12px;text-transform:uppercase}dl{display:grid;grid-template-columns:minmax(100px,180px) 1fr;gap:10px}dt{color:#baa99a}dd{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}pre{white-space:pre-wrap;overflow-wrap:anywhere}nav{display:flex;gap:18px;flex-wrap:wrap}footer{margin-top:40px;color:#baa99a}</style><header><strong>IDEARE / STAFF</strong><small>'+esc(email)+' · <a href="/cdn-cgi/access/logout">Sign out</a></small></header><main><nav><a href="/staff/">Overview</a><a href="/staff/retention">Retention review</a><a href="/">Public website</a></nav><h1>'+esc(title)+'</h1>'+body+'<footer>Private customer information · Authorized personnel only</footer></main></html>';
const html=(identity,title,body,extra={})=>reply(layout(identity.email,title,body),200,"text/html; charset=utf-8",extra);
const fields=o=>'<dl>'+Object.entries(o).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join("")+'</dl>';
function download(body,name,type){return reply(body,200,type,{"Content-Disposition":'attachment; filename="'+name+'"'})}
const dispositions={open:"Open",in_review:"In review",confirmed:"Confirmed project",unsuccessful:"Closed unsuccessful"};
async function statusSource(env,kind,ref){
 if(kind==="cabinet"){
  const row=await prep(env.DB,"SELECT current_revision_no,status,project_id,approved_at,approved_by_customer FROM designs WHERE id=? AND status IN ('submitted','quoted')",Number(ref)).first();
  return row?{version:String(row.current_revision_no),protected:row.project_id!==null||row.approved_at!==null||Number(row.approved_by_customer)===1}:null;
 }
 const file=await env.STORAGE.head("home-leads/"+ref+".json");
 return file&&file.size<=600000&&typeof file.etag==="string"?{version:file.etag,protected:false}:null;
}
async function smallForm(request){
 if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(request.headers.get("Content-Type")||"")||!request.body)return null;
 const reader=request.body.getReader();let data="",n=0;const decoder=new TextDecoder("utf-8",{fatal:true});
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>2048){await reader.cancel();return null}data+=decoder.decode(value,{stream:true})}data+=decoder.decode();return new URLSearchParams(data)}catch{return null}
}
async function enquiryStatus(request,env,url,identity,match){
 const [kind,ref]=match.slice(1),path=url.pathname;
 if(request.method==="POST"&&(request.headers.get("Origin")!==url.origin||!["","same-origin"].includes(request.headers.get("Sec-Fetch-Site")||"")))return reply("Invalid request origin",403);
 const source=await statusSource(env,kind,ref);
 if(!source)return reply("Not found",404);
 const row=await prep(env.DB,"SELECT disposition,legal_hold,closed_at,source_version,version,updated_at FROM ideare_enquiry_status WHERE kind=? AND reference=?",kind,ref).first();
 if(request.method==="POST"){
  const form=await smallForm(request);
  const keys=["disposition","legal_hold","version","source_version"];
  if(!form||[...form.keys()].some(k=>!keys.includes(k))||keys.some(k=>form.getAll(k).length!==1))return reply("Invalid form",400);
  const disposition=form.get("disposition"),hold=form.get("legal_hold"),version=form.get("version");
  if(!Object.hasOwn(dispositions,disposition)||!["0","1"].includes(hold)||! /^(0|[1-9][0-9]{0,8})$/.test(version))return reply("Invalid status",400);
  if(Number(version)!==Number(row?.version??0)||form.get("source_version")!==source.version)return reply("Record changed. Reopen the status page and review.",409);
  if(source.protected&&disposition==="unsuccessful")return reply("Approved or project-linked design cannot be marked unsuccessful.",409);
  // Reclosing a revised or reopened enquiry restarts the retention clock.
  const closed=disposition==="unsuccessful"?(row?.disposition==="unsuccessful"&&row.source_version===source.version?row.closed_at:new Date().toISOString()):null;
  const result=await prep(env.DB,"INSERT INTO ideare_enquiry_status(kind,reference,disposition,legal_hold,closed_at,source_version,version,updated_by) VALUES(?,?,?,?,?,?,1,?) ON CONFLICT(kind,reference) DO UPDATE SET disposition=excluded.disposition,legal_hold=excluded.legal_hold,closed_at=excluded.closed_at,source_version=excluded.source_version,version=ideare_enquiry_status.version+1,updated_at=CURRENT_TIMESTAMP,updated_by=excluded.updated_by WHERE ideare_enquiry_status.version=? AND ? > 0",kind,ref,disposition,Number(hold),closed,source.version,identity.email,Number(version),Number(version)).run();
  if(result.meta?.changes!==1)return reply("Record changed. Reopen the status page and review.",409);
  return reply(null,303,"text/plain; charset=utf-8",{"Location":path});
 }
 const stale=!!row&&row.source_version!==source.version;
 const selected=stale?"open":row?.disposition??"open";
 const options=Object.entries(dispositions).map(([k,v])=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+esc(v)+'</option>').join("");
 const back="/staff/"+kind+"/"+ref;
 return html(identity,"Enquiry status",'<div class="panel"><p><a href="'+back+'">Return to submission</a></p>'+fields({"Type":kind,"Reference":ref,"Recorded status":row?dispositions[row.disposition]:"Not classified","Retention hold":row?.legal_hold?"Yes":"No","Closed":row?.closed_at??"Not closed","Last status update":row?.updated_at??"Not recorded"})+(stale?'<p>Submission changed since classification. Review again before treating it as closed.</p>':'')+(source.protected?'<p>Approved or linked to a project. Do not mark unsuccessful.</p>':'')+'<form method="post" action="'+path+'"><input type="hidden" name="version" value="'+Number(row?.version??0)+'"><input type="hidden" name="source_version" value="'+esc(source.version)+'"><p><label>Status <select name="disposition">'+options+'</select></label></p><p><label>Legal / retention hold <select name="legal_hold"><option value="0"'+(!row?.legal_hold?' selected':'')+'>No</option><option value="1"'+(row?.legal_hold?' selected':'')+'>Yes</option></select></label></p><p>Mark unsuccessful only after explicit closure. This saves a classification; no records are deleted.</p><button type="submit">Save status</button></form></div>',{"Content-Security-Policy":headers["Content-Security-Policy"].replace("form-action 'none'","form-action 'self'")});
}
const maintenancePath="/staff/retention/maintenance";
const maintenanceAllowed=(env,identity)=>env.IDEARE_RETENTION_MAINTENANCE==="1"&&env.IDEARE_CUSTOMER_WRITES==="0"&&typeof env.IDEARE_RETENTION_OPERATORS==="string"&&env.IDEARE_RETENTION_OPERATORS.split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).includes(identity.email.toLowerCase());
const formCsp={"Content-Security-Policy":headers["Content-Security-Policy"].replace("form-action 'none'","form-action 'self'")};
const fingerprint=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(value)))),x=>x.toString(16).padStart(2,"0")).join("");
function exactForm(form,keys){return !!form&&[...form.keys()].every(k=>keys.includes(k))&&keys.every(k=>form.getAll(k).length===1)}
async function maintenanceRoute(request,env,url,identity){
 if(!maintenanceAllowed(env,identity))return reply("Retention maintenance unavailable.",403);
 if(request.method==="HEAD")return reply(null);
 if(request.method==="POST"){
  if(request.headers.get("Origin")!==url.origin||!["","same-origin"].includes(request.headers.get("Sec-Fetch-Site")||""))return reply("Invalid request origin",403);
  const form=await smallForm(request);
  if(form?.get("action")==="queue"){
   if(!exactForm(form,["action","kind","reference","fingerprint","confirmation"])||form.get("confirmation")!=="DELETE "+form.get("reference"))return reply("Explicit matching confirmation required.",400);
   const reviewed=await previewCleanup(env,form.get("kind"),form.get("reference"));
   if(await fingerprint(reviewed)!==form.get("fingerprint"))return reply("Record changed. Preview again.",409);
   const job=await queueCleanup(env,reviewed,identity.email);
   // Deliberately separate database deletion from the retryable object phase.
   return reply(null,303,"text/plain; charset=utf-8",{"Location":maintenancePath+"?job="+encodeURIComponent(job)});
  }
  if(form?.get("action")==="finish"){
   if(!exactForm(form,["action","job","confirmation"])||form.get("confirmation")!=="FINISH "+form.get("job"))return reply("Explicit matching confirmation required.",400);
   await finishCleanup(env,form.get("job"));
   return reply(null,303,"text/plain; charset=utf-8",{"Location":maintenancePath+"?job="+encodeURIComponent(form.get("job"))});
  }
  return reply("Invalid maintenance action",400);
 }
 const job=url.searchParams.get("job"),kind=url.searchParams.get("kind"),ref=url.searchParams.get("reference");
 let detail="";
 if(job!==null){
  if(!/^[a-f0-9-]{36}$/.test(job))return reply("Invalid job",400);
  const row=await prep(env.DB,"SELECT job_id,kind,reference,state,created_at,completed_at FROM ideare_retention_jobs WHERE job_id=?",job).first();
  if(!row)return reply("Job not found",404);
  detail='<h2>Cleanup job</h2><div class="panel">'+fields(row)+(row.state==="pending"?'<p>Database removal has been committed. Verify the maintenance window is still active before removing the queued private objects.</p><form method="post" action="'+maintenancePath+'"><input type="hidden" name="action" value="finish"><input type="hidden" name="job" value="'+esc(job)+'"><label>Type FINISH '+esc(job)+' <input name="confirmation" required autocomplete="off"></label><button type="submit">Finish / retry storage cleanup</button></form>':'<p>Storage cleanup verified complete.</p>')+'</div>';
 }else if(kind!==null||ref!==null){
  if(!kind||!ref)return reply("Missing record reference",400);
  const reviewed=await previewCleanup(env,kind,ref),digest=await fingerprint(reviewed);
  detail='<h2>Review exact record</h2><div class="panel">'+fields({"Type":reviewed.kind,"Reference":reviewed.reference,"Source version":reviewed.sourceVersion,"Private objects":reviewed.keys.length})+'<pre>'+esc(reviewed.keys.join("\n")||"No associated private objects")+'</pre><p>Confirm off-platform project status, linked enquiries, retention register, legal holds, backup requirements and that all other writers are paused. This action permanently removes the eligible database record and queues its files for removal.</p><form method="post" action="'+maintenancePath+'"><input type="hidden" name="action" value="queue"><input type="hidden" name="kind" value="'+esc(kind)+'"><input type="hidden" name="reference" value="'+esc(ref)+'"><input type="hidden" name="fingerprint" value="'+digest+'"><label>Type DELETE '+esc(ref)+' <input name="confirmation" required autocomplete="off"></label><button type="submit">Approve database cleanup</button></form></div>';
 }
 const jobs=(await env.DB.prepare("SELECT job_id,kind,reference,created_at FROM ideare_retention_jobs WHERE state='pending' ORDER BY created_at,job_id LIMIT 25").all()).results;
 const pending=jobs.map(j=>'<p><a href="'+maintenancePath+'?job='+esc(encodeURIComponent(j.job_id))+'">'+esc(j.kind)+' '+esc(j.reference)+'</a> · '+esc(j.created_at)+'</p>').join("");
 return html(identity,"Retention maintenance",'<p class="muted">Restricted maintenance only. Customer writes must be disabled, outstanding requests drained, and all other D1/R2 writers paused. Review one record at a time. No scheduled deletion runs.</p><div class="panel"><form method="get" action="'+maintenancePath+'"><label>Type <select name="kind"><option value="cabinet">Cabinet</option><option value="home">Home</option></select></label> <label>Database design ID / home reference <input name="reference" required maxlength="24"></label> <button type="submit">Preview eligibility</button></form></div>'+detail+'<h2>Pending storage cleanup</h2><div class="panel">'+(pending||"No pending jobs.")+'</div>',formCsp);
}
export async function staffRoute(request,env,url,authenticate=staffIdentity){
 const p=url.pathname;
 if(p!=="/staff"&&!p.startsWith("/staff/"))return null;
 if(env.IDEARE_PRODUCTION_READONLY!=="1"||!productionHost(url))return reply("Not found",404);
 const statusMatch=p.match(/^\/staff\/(cabinet)\/([1-9][0-9]{0,14})\/status$/)||p.match(/^\/staff\/(home)\/([a-f0-9]{24})\/status$/);
 const isMaintenance=p===maintenancePath;
 if(!["GET","HEAD"].includes(request.method)&&!(request.method==="POST"&&(statusMatch||isMaintenance)))return reply("Method not allowed",405);
 const identity=await authenticate(request,env);
 if(!identity)return reply("Staff authentication required.",403);
 if(isMaintenance&&!maintenanceAllowed(env,identity))return reply("Retention maintenance unavailable.",403);
 if(request.method==="HEAD")return reply(null);
 if(!env.DB||!env.STORAGE)return reply("Staff services unavailable.",503);
 if(statusMatch&&request.method==="POST"&&env.IDEARE_RETENTION_MAINTENANCE==="1")return reply("Classification paused during retention maintenance.",409);
 try{
  if(isMaintenance){try{return await maintenanceRoute(request,env,url,identity)}catch{return reply("Cleanup could not proceed. Review eligibility or check pending jobs before retrying.",409)}}
  if(statusMatch)return await enquiryStatus(request,env,url,identity,statusMatch);
  if(p==="/staff/retention"){
   // Review only: age is not permission to delete. Never return contact data.
   const before=url.searchParams.get("before");
   if(before!==null&&!idOK(before))return reply("Invalid page",400);
   const where=" WHERE d.status IN ('draft','saved') AND d.submitted_at IS NULL AND d.project_id IS NULL AND d.created_by_staff_id IS NULL AND d.approved_at IS NULL AND d.approved_by_customer=0 AND datetime(d.updated_at)<=datetime('now','-30 days') AND NOT EXISTS (SELECT 1 FROM inspiration_designs i WHERE i.base_design_id=d.id)"+(before?" AND d.id<?":"");
   const q=env.DB.prepare("SELECT d.id,d.design_code,d.status,d.updated_at FROM designs d"+where+" ORDER BY d.id DESC LIMIT 26");
   const rows=(await (before?q.bind(Number(before)):q).all()).results;
   const entries=rows.slice(0,25).map(d=>'<tr><td>'+esc(d.design_code)+' · ID '+Number(d.id)+'</td><td>'+esc(d.status)+'</td><td>'+esc(d.updated_at)+'</td></tr>').join("");
   return html(identity,"Retention review",(maintenanceAllowed(env,identity)?'<p><a href="'+maintenancePath+'">Open restricted maintenance</a></p>':'')+'<p class="muted">Read-only review. No records are deleted here. Verify customer activity, linked records and legal holds before authorizing removal.</p><h2>Potential abandoned cabinet drafts</h2><div class="panel">'+(entries?'<table><thead><tr><th>Reference</th><th>Status</th><th>Last update (UTC)</th></tr></thead><tbody>'+entries+'</tbody></table>':'No potential abandoned drafts on this page.')+(rows.length>25?'<p><a href="/staff/retention?before='+Number(rows[24].id)+'">Next page</a></p>':'')+'</div><h2>Submitted cabinet and home enquiries</h2><div class="panel"><p>Review closed unsuccessful enquiries 180 days after explicit closure. Active and confirmed projects and records under a hold must be excluded. PDFs and revisions follow their parent record. Use the restricted retention register until disposition and coordinated deletion are implemented. Submission age alone does not establish expiry.</p></div>');
  }
  if(p==="/staff"||p==="/staff/"){
   const before=url.searchParams.get("before");
   if(before!==null&&!idOK(before))return reply("Invalid page",400);
   const where=" WHERE status IN ('submitted','quoted')"+(before?" AND id<?":"");
   const q=env.DB.prepare("SELECT id,design_code,design_name,customer_name,customer_email,customer_phone,staff_review_status,submitted_at FROM designs"+where+" ORDER BY id DESC LIMIT 26");
   const rows=(await (before?q.bind(Number(before)):q).all()).results;
   const cabinet=rows.slice(0,25).map(d=>'<tr><td><a href="/staff/cabinet/'+Number(d.id)+'">'+esc(d.design_code)+'</a><br>'+esc(d.design_name)+'</td><td>'+esc(d.customer_name)+'<br>'+esc(d.customer_email)+'<br>'+esc(d.customer_phone)+'</td><td>'+esc(d.staff_review_status)+'</td><td>'+esc(d.submitted_at)+'</td></tr>').join("");
   const cursor=url.searchParams.get("home_cursor");
   if(cursor&&cursor.length>2048)return reply("Invalid page",400);
   const listed=await env.STORAGE.list({prefix:"home-leads/",limit:25,...(cursor?{cursor}:{})});
   const homes=listed.objects.filter(o=>/^home-leads\/[a-f0-9]{24}\.json$/.test(o.key)).map(o=>{const ref=o.key.slice(11,-5);return '<tr><td><a href="/staff/home/'+ref+'">'+ref+'</a></td><td>'+esc(o.uploaded?.toISOString())+'</td></tr>'}).join("");
   return html(identity,"Customer submissions",'<p class="muted">Staff workspace. Open a submission to manage its enquiry status. Only submitted cabinet concepts are listed. Home references are ordered by storage key.</p><h2>Cabinet designs</h2><div class="panel">'+(cabinet?'<table><thead><tr><th>Design</th><th>Customer</th><th>Review status</th><th>Submitted</th></tr></thead><tbody>'+cabinet+'</tbody></table>':'No cabinet submissions.')+(rows.length>25?'<p><a href="/staff/?before='+Number(rows[24].id)+'">Next cabinet page</a></p>':'')+'</div><h2>Home concepts</h2><div class="panel">'+(homes?'<table><thead><tr><th>Reference</th><th>Received</th></tr></thead><tbody>'+homes+'</tbody></table>':'No home submissions.')+(listed.truncated&&listed.cursor?'<p><a href="/staff/?home_cursor='+esc(encodeURIComponent(listed.cursor))+'">Next home page</a></p>':'')+'</div>');
  }
  const cabinet=p.match(/^\/staff\/cabinet\/([1-9][0-9]{0,14})(\/scene)?$/);
  if(cabinet){
   const id=Number(cabinet[1]);
   const d=await prep(env.DB,"SELECT id,design_code,design_name,customer_name,customer_email,customer_phone,room_type,property_type,project_location,budget_range,preferred_contact_method,notes,status,staff_review_status,current_revision_no FROM designs WHERE id=? AND status IN ('submitted','quoted')",id).first();
   if(!d)return reply("Not found",404);
   if(cabinet[2]){
    const rev=await prep(env.DB,"SELECT scene_json FROM designer_revisions WHERE design_id=? AND revision_no=?",id,d.current_revision_no).first();
    if(!rev)return reply("Not found",404);
    return download(rev.scene_json,"cabinet-"+id+"-scene.json","application/json; charset=utf-8");
   }
   const docs=(await prep(env.DB,"SELECT id,revision_no,file_size FROM designer_documents WHERE design_id=? ORDER BY revision_no DESC LIMIT 25",id).all()).results;
   const materials=(await prep(env.DB,"SELECT application,product_code_snapshot,product_name_snapshot FROM designer_material_selections WHERE design_id=? ORDER BY id LIMIT 200",id).all()).results;
   return html(identity,d.design_code,'<div class="panel">'+fields({"Design":d.design_name,"Customer":d.customer_name,"Email":d.customer_email,"Phone":d.customer_phone,"Room":d.room_type,"Property":d.property_type,"Location":d.project_location,"Budget":d.budget_range,"Preferred contact":d.preferred_contact_method,"Notes":d.notes,"Review":d.staff_review_status})+'<p><a href="/staff/cabinet/'+id+'/status">Manage enquiry status</a></p></div><h2>Design files</h2><div class="panel"><p><a href="/staff/cabinet/'+id+'/scene">Download current scene JSON</a></p>'+docs.map(x=>'<p><a href="/staff/pdf/'+Number(x.id)+'">Download revision '+esc(x.revision_no)+' PDF</a> · '+esc(x.file_size)+' bytes</p>').join("")+'</div><h2>Material selections (up to 200)</h2><div class="panel">'+(materials.map(x=>'<p>'+esc(x.application)+' · '+esc(x.product_code_snapshot)+' · '+esc(x.product_name_snapshot)+'</p>').join("")||"No selections.")+'</div>');
  }
  const pdf=p.match(/^\/staff\/pdf\/([1-9][0-9]{0,14})$/);
  if(pdf){
   const id=Number(pdf[1]),d=await prep(env.DB,"SELECT x.storage_path,x.design_id,x.revision_no,x.file_size FROM designer_documents x JOIN designs d ON d.id=x.design_id WHERE x.id=? AND x.mime_type='application/pdf' AND d.status IN ('submitted','quoted')",id).first();
   if(!d||!Number.isSafeInteger(Number(d.design_id))||!Number.isSafeInteger(Number(d.revision_no))||!new RegExp("^designer-pdfs/"+Number(d.design_id)+"/"+Number(d.revision_no)+"/[a-f0-9-]{36}\\.pdf$").test(d.storage_path)||d.file_size>5000000)return reply("Not found",404);
   const file=await env.STORAGE.get(d.storage_path);
   if(!file||file.size>5000000)return reply("Not found",404);
   return download(file.body,"cabinet-"+id+".pdf","application/pdf");
  }
  const home=p.match(/^\/staff\/home\/([a-f0-9]{24})(\/download)?$/);
  if(home&&refOK(home[1])){
   const ref=home[1],file=await env.STORAGE.get("home-leads/"+ref+".json");
   if(!file||file.size>600000)return reply("Not found",404);
   const data=await file.json();
   if(data.reference!==ref)return reply("Not found",404);
   if(home[2])return download(JSON.stringify(data),"home-"+ref+".json","application/json; charset=utf-8");
   return html(identity,"Home concept",'<div class="panel">'+fields({"Reference":ref,"Received":data.received_at,"Name":data.contact?.name,"Phone":data.contact?.phone,"Location":data.contact?.location,"Floors":data.plan?.floors?.length})+'<p><a href="/staff/home/'+ref+'/status">Manage enquiry status</a></p><p><a href="/staff/home/'+ref+'/download">Download concept JSON</a></p></div>');
  }
  return reply("Not found",404);
 }catch{return reply("Unable to retrieve staff records.",503);}
}
