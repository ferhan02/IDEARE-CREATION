import {productionWritesReady} from "./production-admission.mjs";
const recipient="idearecreation27@gmail.com";
const sender="notifications@idearecd.com";
// Only called after durable submission storage. No customer PII, links with tokens,
// attachments, or customer-controlled recipient/subject fields leave the staff dashboard.
export function notifySubmission(env,url,ctx,kind,reference){
 try{
  if(!productionWritesReady(env,url)||!ctx||typeof ctx.waitUntil!=="function")return;
  const valid=kind==="cabinet"?/^IDR3D-[0-9]{6}-[A-F0-9]{16}$/.test(reference):kind==="home"&&/^[a-f0-9]{24}$/.test(reference);
  if(!valid)return;
  const type=kind==="cabinet"?"Cabinet design":"Home concept";
  const task=Promise.resolve().then(async()=>{
   if(typeof env.IDEARE_NOTIFICATIONS?.send!=="function")throw new Error("missing email binding");
   await env.IDEARE_NOTIFICATIONS.send({
    from:{email:sender,name:"IDEARE Notifications"},
    to:recipient,
    subject:"IDEARE | New "+type.toLowerCase()+" submission",
    text:"A customer has submitted a "+type.toLowerCase()+" through the IDEARE website.\n\nReference: "+reference+"\n\nView the secure staff dashboard:\nhttps://idearecd.com/staff/\n\nFor privacy, customer contact details and documents are available only in the staff dashboard."
   });
  }).catch(()=>{console.warn("IDEARE submission notification failed",kind,reference)});
  ctx.waitUntil(task);
 }catch{console.warn("IDEARE submission notification scheduling failed")}
}
