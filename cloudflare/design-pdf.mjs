import { reserveStorage } from "./usage-guard.mjs";
// Private concept PDF attachments, local test mode only until production controls are ready.
export const MAX_PDF=5_000_000;
export async function uploadPdf(req,env,url,{checkCsrf,requireValue,text,owner,hash,prep,json}){
 checkCsrf(req,url);
 const type=req.headers.get("Content-Type")||"";
 requireValue(/^multipart\/form-data\s*;/i.test(type),"Multipart upload required.",415);
 const limit=MAX_PDF+32768;
 requireValue(Number(req.headers.get("Content-Length")||0)<=limit,"PDF must be at most 5 MB.",413);
 const reader=req.body?.getReader();requireValue(reader,"Invalid PDF upload.");
 let total=0;const chunks=[];
 try{for(;;){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit){await reader.cancel();requireValue(false,"PDF must be at most 5 MB.",413);}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(total);let off=0;for(const chunk of chunks){bytes.set(chunk,off);off+=chunk.byteLength;}
 let form;
 try{form=await new Response(bytes,{headers:{"Content-Type":type}}).formData();}catch{requireValue(false,"Invalid multipart upload.");}
 for(const field of ["design_code","edit_token","pdf"])requireValue(form.getAll(field).length===1,"Invalid PDF upload.");
 const code=text(form.get("design_code"),50),token=form.get("edit_token"),file=form.get("pdf");
 const db=env.DB,d=await owner(db,code,token);
 requireValue(d,"No permission to attach PDF.",403);
 requireValue(d.status==="submitted","Submit the design before attaching a PDF.",409);
 requireValue(file instanceof Blob&&file.size>=20&&file.size<=MAX_PDF,"PDF must be at most 5 MB.");
 requireValue(await file.slice(0,5).text()==="%PDF-","Invalid PDF format.");
 const prior=await prep(db,"SELECT id FROM designer_documents WHERE design_id=? AND revision_no=? LIMIT 1",d.id,d.current_revision_no).first();
 requireValue(!prior,"A PDF is already attached to this revision.",409);
 requireValue(env.STORAGE,"Private storage unavailable.",503);
 const key="designer-pdfs/"+d.id+"/"+d.current_revision_no+"/"+crypto.randomUUID()+".pdf";
 requireValue(await reserveStorage(env,url,file.size),"Private storage allowance reached.",507);
 const result=await env.STORAGE.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:"application/pdf",contentDisposition:"attachment",cacheControl:"private, no-store"}});
 requireValue(result,"PDF upload failed.",503);
 let recorded;
 try{
  recorded=await prep(db,"INSERT INTO designer_documents (design_id,revision_no,file_name,storage_path,mime_type,file_size) SELECT d.id,d.current_revision_no,?,?,'application/pdf',? FROM designs d JOIN designer_access_tokens t ON t.design_id=d.id WHERE d.id=? AND d.current_revision_no=? AND d.status='submitted' AND t.token_hash=? AND t.revoked_at IS NULL AND (t.expires_at IS NULL OR t.expires_at>CURRENT_TIMESTAMP) AND NOT EXISTS (SELECT 1 FROM designer_documents x WHERE x.design_id=d.id AND x.revision_no=d.current_revision_no) RETURNING id",code+"-concept.pdf",key,file.size,d.id,d.current_revision_no,await hash(token)).first();
 }catch{
  // An ambiguous database error may have committed the row. Check before deleting.
  try{const attached=await prep(db,"SELECT id FROM designer_documents WHERE storage_path=? LIMIT 1",key).first();if(attached)return json({ok:true});await env.STORAGE.delete(key);}catch{/* Production reconciliation is still required. */}
  requireValue(false,"PDF attachment could not be recorded.",503);
 }
 if(!recorded){await env.STORAGE.delete(key);requireValue(false,"Design changed or a PDF is already attached.",409);}
 return json({ok:true});
}
