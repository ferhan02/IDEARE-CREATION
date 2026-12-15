// Maintenance-only single-record cleanup, invoked by the separately authorized staff maintenance route.
// Before invocation: disable customer writes, drain in-flight requests and prevent other DB/R2 writers.
// D1 batch is atomic; R2 work is durable and retryable after that commit.
const prep=(db,sql,...args)=>db.prepare(sql).bind(...args);
const idOK=x=>typeof x==="string"&&/^[1-9][0-9]{0,14}$/.test(x);
const refOK=x=>typeof x==="string"&&/^[a-f0-9]{24}$/.test(x);
const jobOK=x=>typeof x==="string"&&/^[a-f0-9-]{36}$/.test(x);
const valid=(kind,ref)=>kind==="cabinet"?idOK(ref):kind==="home"&&refOK(ref);
const safeKey=(kind,ref,key)=>typeof key==="string"&&(kind==="home"?key==="home-leads/"+ref+".json":new RegExp("^designer-pdfs/"+ref+"/[1-9][0-9]*/[a-f0-9-]{36}\\.pdf$").test(key));
const failure=msg=>{throw new Error(msg)};
const maintenance=env=>{if(env.IDEARE_RETENTION_MAINTENANCE!=="1"||env.IDEARE_CUSTOMER_WRITES!=="0"||!env.DB||!env.STORAGE)failure("Retention maintenance disabled")};
const protectedDesign=`d.project_id IS NULL AND d.customer_id IS NULL AND d.created_by_staff_id IS NULL
 AND d.approved_at IS NULL AND d.approved_by_customer=0
 AND NOT EXISTS(SELECT 1 FROM inspiration_designs i WHERE i.base_design_id=d.id)`;
const cabinetEligible=`(${protectedDesign}) AND (
 (d.status IN ('draft','saved') AND d.submitted_at IS NULL AND datetime(d.updated_at)<=datetime('now','-30 days')
  AND NOT EXISTS(SELECT 1 FROM ideare_enquiry_status s WHERE s.kind='cabinet' AND s.reference=CAST(d.id AS TEXT)))
 OR (d.status IN ('submitted','quoted') AND EXISTS(SELECT 1 FROM ideare_enquiry_status s
  WHERE s.kind='cabinet' AND s.reference=CAST(d.id AS TEXT) AND s.disposition='unsuccessful' AND s.legal_hold=0
  AND s.source_version=CAST(d.current_revision_no AS TEXT) AND datetime(s.closed_at)<=datetime('now','-180 days')))
 )`;
// Reject anomalous cross-design relations that could cascade into a different design.
const isolated=`NOT EXISTS(SELECT 1 FROM designer_material_selections m JOIN design_items i ON i.id=m.design_item_id WHERE i.design_id=d.id AND m.design_id<>d.id)
 AND NOT EXISTS(SELECT 1 FROM designer_material_selections m JOIN designer_components c ON c.id=m.component_id JOIN design_items i ON i.id=c.design_item_id WHERE i.design_id=d.id AND m.design_id<>d.id)
 AND NOT EXISTS(SELECT 1 FROM designer_material_selections m JOIN designer_shared_elements e ON e.id=m.shared_element_id WHERE e.design_id=d.id AND m.design_id<>d.id)
 AND NOT EXISTS(SELECT 1 FROM designer_validation_findings f JOIN design_items i ON i.id=f.design_item_id WHERE i.design_id=d.id AND f.design_id<>d.id)
 AND NOT EXISTS(SELECT 1 FROM designer_shared_element_items x JOIN design_items i ON i.id=x.design_item_id JOIN designer_shared_elements e ON e.id=x.element_id WHERE (i.design_id=d.id AND e.design_id<>d.id) OR (e.design_id=d.id AND i.design_id<>d.id))
 AND NOT EXISTS(SELECT 1 FROM designer_components c JOIN designer_components p ON p.id=c.parent_component_id JOIN design_items i ON i.id=c.design_item_id JOIN design_items j ON j.id=p.design_item_id WHERE (i.design_id=d.id AND j.design_id<>d.id) OR (j.design_id=d.id AND i.design_id<>d.id))
 AND NOT EXISTS(SELECT 1 FROM designer_shared_elements e JOIN designer_rooms r ON r.id=e.room_id WHERE r.design_id=d.id AND e.design_id<>d.id)`;
const eligibleHome="kind='home' AND disposition='unsuccessful' AND legal_hold=0 AND datetime(closed_at)<=datetime('now','-180 days')";
export async function previewCleanup(env,kind,reference){
 if(!valid(kind,reference))failure("Invalid reference");
 const db=env.DB;
 if(await prep(db,"SELECT job_id FROM ideare_retention_jobs WHERE kind=? AND reference=?",kind,reference).first())failure("Cleanup already recorded");
 if(kind==="home"){
  const row=await prep(db,"SELECT source_version,version FROM ideare_enquiry_status WHERE reference=? AND "+eligibleHome,reference).first();
  const key="home-leads/"+reference+".json";
  const object=await env.STORAGE.head(key);
  if(!row||!object||object.etag!==row.source_version)failure("Home enquiry not eligible or changed");
  return {kind,reference,sourceVersion:row.source_version,statusVersion:row.version,keys:[key]};
 }
 const row=await prep(db,"SELECT d.current_revision_no,d.updated_at,(SELECT s.version FROM ideare_enquiry_status s WHERE s.kind='cabinet' AND s.reference=CAST(d.id AS TEXT)) AS status_version FROM designs d WHERE d.id=? AND "+cabinetEligible+" AND "+isolated,Number(reference)).first();
 if(!row)failure("Cabinet design not eligible");
 const docs=(await prep(db,"SELECT storage_path FROM designer_documents WHERE design_id=? ORDER BY storage_path LIMIT 101",Number(reference)).all()).results;
 const keys=docs.map(x=>x.storage_path);
 if(keys.length>100||new Set(keys).size!==keys.length||keys.some(k=>!safeKey(kind,reference,k)))failure("Document inventory requires manual reconciliation");
 for(const key of keys)if(await prep(db,"SELECT id FROM designer_documents WHERE storage_path=? AND design_id<>? LIMIT 1",key,Number(reference)).first())failure("Shared document requires manual reconciliation");
 const listed=await env.STORAGE.list({prefix:"designer-pdfs/"+reference+"/",limit:101});
 if(listed.truncated||listed.objects.some(x=>!keys.includes(x.key)))failure("Untracked R2 objects require manual reconciliation");
 return {kind,reference,sourceVersion:String(row.current_revision_no),updatedAt:row.updated_at,statusVersion:row.status_version??null,keys};
}
// Approval must be an exact reviewed preview, not simply a record ID.
export async function queueCleanup(env,reviewed,approvedBy){
 maintenance(env);
 if(typeof approvedBy!=="string"||!approvedBy.trim()||approvedBy.length>254)failure("Missing staff approval");
 const fresh=await previewCleanup(env,reviewed?.kind,reviewed?.reference);
 if(JSON.stringify(fresh)!==JSON.stringify(reviewed))failure("Reviewed record changed");
 const {kind,reference,sourceVersion,statusVersion,keys}=fresh;
 const db=env.DB,job=crypto.randomUUID(),objects=JSON.stringify(keys);
 const base="INSERT INTO ideare_retention_jobs(job_id,kind,reference,source_version,object_keys_json,approved_by) SELECT ?,?,?,?,?,?";
 const args=[job,kind,reference,sourceVersion,objects,approvedBy];
 let statements;
 if(kind==="home"){
  statements=[
   prep(db,base+" WHERE EXISTS(SELECT 1 FROM ideare_enquiry_status WHERE reference=? AND "+eligibleHome+" AND source_version=? AND version=?)",...args,reference,sourceVersion,statusVersion),
   prep(db,"DELETE FROM ideare_enquiry_status WHERE kind='home' AND reference=? AND EXISTS(SELECT 1 FROM ideare_retention_jobs WHERE job_id=?)",reference,job)
  ];
 }else{
  const id=Number(reference);
  const gate="EXISTS(SELECT 1 FROM ideare_retention_jobs WHERE job_id=?)";
  statements=[
   prep(db,base+" WHERE EXISTS(SELECT 1 FROM designs d WHERE d.id=? AND CAST(d.current_revision_no AS TEXT)=? AND d.updated_at=? AND "+cabinetEligible+" AND "+isolated+" AND (SELECT s.version FROM ideare_enquiry_status s WHERE s.kind='cabinet' AND s.reference=CAST(d.id AS TEXT)) IS ? AND (SELECT COUNT(*) FROM designer_documents x WHERE x.design_id=d.id)=? AND NOT EXISTS(SELECT 1 FROM designer_documents x WHERE x.design_id=d.id AND x.storage_path NOT IN (SELECT value FROM json_each(?))) AND NOT EXISTS(SELECT 1 FROM designer_documents x WHERE x.design_id<>d.id AND x.storage_path IN (SELECT value FROM json_each(?))))",...args,id,sourceVersion,fresh.updatedAt,statusVersion,keys.length,objects,objects),
   prep(db,"DELETE FROM design_item_options WHERE design_item_id IN (SELECT id FROM design_items WHERE design_id=?) AND "+gate,id,job),
   prep(db,"DELETE FROM design_items WHERE design_id=? AND "+gate,id,job),
   prep(db,"DELETE FROM designs WHERE id=? AND "+gate,id,job),
   prep(db,"DELETE FROM ideare_enquiry_status WHERE kind='cabinet' AND reference=? AND "+gate,reference,job)
  ];
 }
 const results=await db.batch(statements);
 if(results[0]?.meta?.changes!==1)failure("Eligibility changed; no cleanup queued");
 return job;
}
// Retry after a failure using the same job ID. Never reset the cumulative allocation counter.
export async function finishCleanup(env,job){
 maintenance(env);
 if(!jobOK(job))failure("Invalid job");
 const db=env.DB,row=await prep(db,"SELECT kind,reference,source_version,object_keys_json,state FROM ideare_retention_jobs WHERE job_id=?",job).first();
 if(!row||!valid(row.kind,row.reference))failure("Unknown job");
 if(row.state==="complete")return {complete:true};
 const keys=JSON.parse(row.object_keys_json);
 if(!Array.isArray(keys)||keys.length>100||keys.some(k=>!safeKey(row.kind,row.reference,k))||(row.kind==="home"&&keys.length!==1))failure("Invalid cleanup inventory");
 if(row.kind==="cabinet"&&await prep(db,"SELECT id FROM designs WHERE id=?",Number(row.reference)).first())failure("Design still exists");
 for(const key of keys){
  if(await prep(db,"SELECT id FROM designer_documents WHERE storage_path=? LIMIT 1",key).first())failure("Document still referenced");
  const object=await env.STORAGE.head(key);
  if(row.kind==="home"&&object&&object.etag!==row.source_version)failure("Home object changed; manual reconciliation required");
  if(object)await env.STORAGE.delete(key);
  if(await env.STORAGE.head(key))failure("Storage deletion not verified");
 }
 await prep(db,"UPDATE ideare_retention_jobs SET state='complete',completed_at=CURRENT_TIMESTAMP,object_keys_json='[]' WHERE job_id=? AND state='pending'",job).run();
 return {complete:true};
}
