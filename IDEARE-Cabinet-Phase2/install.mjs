import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
const here = path.dirname(fileURLToPath(import.meta.url));
const version = '20261202-cabinet-phase2';
const exact = (s, from, to, n=1) => {
  const count = s.split(from).length-1;
  if (count !== n) throw Error('Expected patch anchor count '+n+'; got '+count+' ('+from.slice(0,72)+')');
  return s.split(from).join(to);
};
const patches = [
  ['includes/customer/header.php','572a1c6938173bd6bb9d34d8d8916052c9c6e0c8',s=>exact(s,"    str_contains($currentRoute, '/designer/') => 'designer',","    str_contains($currentRoute, '/designer/') => 'designer',\n    str_ends_with($currentRoute, '/cabinet-designer.php') => 'cabinet-landing',")],
  ['includes/customer/footer.php','c6f1e64ff87613e7dc00e4a2eae81aa7f1b8d16b',s=>exact(s,'concept-orbit.js?v=20261202-no-booking3','concept-orbit.js?v='+version)],
  ['pages/inspiration.php','8a4b1402fc662810faa536d06c6f9a3e7004a088',s=>{
    s=exact(s,"header('Location: ../index.php#inspiration', true, 302);","header('Location: '.(($_GET['from'] ?? null) === 'cabinet' ? '../cabinet-designer.php#inspiration' : '../index.php#inspiration'), true, 302);");
    return exact(s,'concept-orbit.js?v=20261202-no-booking3','concept-orbit.js?v='+version);
  }],
  ['assets/js/inspiration/concept-orbit.js','b217e0a7729716ee5149608fc3b3f6104c9c1388',s=>{
    s=exact(s,"const script=document.currentScript, app=document.getElementById('ci-app'), home=document.documentElement.dataset.idearePage==='home';\nif(!script?.src||(!home&&!app))return;\nif(home && /Firefox\\//i.test(navigator.userAgent)) document.documentElement.classList.add('ci-is-firefox');",`const script=document.currentScript, app=document.getElementById('ci-app'), home=document.documentElement.dataset.idearePage==='home';
const cabinet=document.documentElement.dataset.idearePage==='cabinet-landing';
const gallery=home||(cabinet&&!!document.getElementById('inspiration'));
const fromCabinet=cabinet||new URLSearchParams(location.search).get('from')==='cabinet';
const galleryReturn=fromCabinet?'cabinet-designer.php#inspiration':'index.php#inspiration';
if(!script?.src||(!gallery&&!app))return;
if(gallery && /Firefox\\//i.test(navigator.userAgent)) document.documentElement.classList.add('ci-is-firefox');`);
    s=exact(s,"const styleUrl=id=>url('pages/inspiration.php?style='+encodeURIComponent(id));","const styleUrl=id=>url('pages/inspiration.php?style='+encodeURIComponent(id)+(fromCabinet?'&from=cabinet':''));");
    s=exact(s,"url('index.php#inspiration')","url(galleryReturn)",2);
    s=exact(s,"if(home){const available=styles.filter(s=>s.cover);if(available.length)landing(available);}else detail(styles);","if(gallery){const available=styles.filter(s=>s.cover);if(available.length)landing(available);else if(cabinet){const status=document.getElementById('cd-inspiration-status');if(status)status.textContent='No inspiration images are available right now.';}}else detail(styles);");
    return exact(s,"if(app)app.textContent='Unable to load inspiration collections. Please refresh.';","if(app)app.textContent='Unable to load inspiration collections. Please refresh.';if(cabinet){const status=document.getElementById('cd-inspiration-status');if(status)status.textContent='Unable to load inspiration collections. Please refresh or visit the original gallery.';}");
  }],
  ['assets/js/cabinet-designer/designer.js','2f3e309d7441c72ff435424bcbe15dcf0ec90b0e',s=>{
    const from=` const isLoadedProject=new URL(location.href).searchParams.has('code')||new URL(location.href).searchParams.has('staff_design');
 let stored=null;try{if(!isLoadedProject)stored=localStorage.getItem('ideare3d_draft_v1');}catch(_){}
 const originalConfirm=window.confirm;
 if(stored)window.confirm=()=>false;
 try{await bootBefore(...args);}finally{window.confirm=originalConfirm;}
 if(stored){const ok=await studioConfirm('Restore your saved design?','Continue where you left off in the cabinet designer.','Restore design');if(ok){try{const json=JSON.parse(stored);applyHistory(JSON.stringify(json.scene));showStep(cabinetRestoreStep(json.scene));notify('Your saved design has been restored.');}catch(err){console.warn('Unable to restore local design',err);}}}`;
    const to=` // Phase 2: explicit landing intent; saved private links retain precedence.
 const entry=new URL(location.href),params=entry.searchParams;
 const isLoadedProject=params.has('code')||params.has('staff_design');
 const intent=(!isLoadedProject&&!params.has('token')&&['new','resume'].includes(params.get('intent')))?params.get('intent'):null;
 let stored=null;try{if(!isLoadedProject)stored=localStorage.getItem('ideare3d_draft_v1');}catch(_){}
 const originalConfirm=window.confirm;
 if(stored)window.confirm=()=>false;
 try{await bootBefore(...args);}finally{window.confirm=originalConfirm;}
 if(intent&&!loaded)return; // Do not consume intent or change drafts on failed startup.
 if(stored){
   let restore;
   if(intent==='resume')restore=true;
   else if(intent==='new'){
     // Never delete a draft on entry. Only confirmed new edits can replace it.
     const start=await studioConfirm('Start a new design?','Your previous browser draft will be replaced when you edit this new design. Private saved-design links are not affected. Cancel to restore the previous draft.','Start new design');
     restore=!start;
   }else restore=await studioConfirm('Restore your saved design?','Continue where you left off in the cabinet designer.','Restore design');
   if(restore){try{const json=JSON.parse(stored);applyHistory(JSON.stringify(json.scene));showStep(cabinetRestoreStep(json.scene));notify('Your saved design has been restored.');}catch(err){console.warn('Unable to restore local design',err);if(intent)notify('Could not restore the browser draft.',true);}}
 }else if(intent==='resume')notify('No browser draft was found. Start a new design or reopen your private saved-design link.');
 // Intent is one-shot. Refresh uses the regular draft restoration path.
 if(intent){try{entry.searchParams.delete('intent');window.history.replaceState(window.history.state,'',entry.href);}catch(_){}}
`;
    return exact(s,from,to.trimEnd());
  }],
];
const payloadFiles = ['cabinet-designer.php','assets/css/cabinet-designer/cabinet-landing.css','assets/js/pages/cabinet-landing.js','docs/cabinet-designer-phase2.md','tests/compatibility/cabinet-phase2.mjs','tests/compatibility/RUN-CABINET-PHASE2.bat'];
const gitHash = b => createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const exists = async p => fs.access(p).then(()=>true,()=>false);
async function main(){
  if(Number(process.versions.node.split('.')[0])<20)throw Error('Node.js 20+ required.');
  const args=process.argv.slice(2),dry=args.includes('--dry-run'),provided=args.find(a=>a!=='--dry-run');
  let root=provided;
  if(!root){const parent=path.dirname(here),fallback=await exists(path.join(parent,'index.php'))?parent:process.platform==='win32'?'C:\\xampp\\htdocs\\IDEARE CREATION':parent;
    const rl=createInterface({input:stdin,output:stdout});try{root=(await rl.question('IDEARE project root ['+fallback+']: ')).trim()||fallback;}finally{rl.close();}}
  root=path.resolve(root.replace(/^"|"$/g,''));
  if(!await exists(path.join(root,'index.php'))||!await exists(path.join(root,'designer/index.php'))||!await exists(path.join(root,'docs/cabinet-designer-phase1-audit.md')))throw Error('Not the Phase 1 IDEARE project root. No files changed.');
  const writes=[];
  for(const [rel,sha,transform] of patches){const target=path.join(root,rel),old=await fs.readFile(target),raw=old.toString('utf8'),lf=raw.replace(/\r\n/g,'\n');
    // Git may check out CRLF on Windows. Compare normalized source when necessary.
    if(gitHash(old)!==sha&&gitHash(Buffer.from(lf))!==sha)throw Error(rel+' differs from the audited main commit. No files changed; do not force this patch.');
    let updated=transform(lf);if(raw.includes('\r\n'))updated=updated.replace(/\n/g,'\r\n');writes.push({rel,target,old,data:Buffer.from(updated)});}
  for(const rel of payloadFiles){const target=path.join(root,rel);if(await exists(target))throw Error(rel+' already exists. No files changed; resolve the conflict first.');writes.push({rel,target,old:null,data:await fs.readFile(path.join(here,'payload',rel))});}
  console.log('Verified all 5 source files against audited Git blobs.');
  for(const w of writes)console.log((w.old?'PATCH ':'ADD   ')+w.rel);
  if(dry){console.log('Dry run: no files changed.');return;}
  const backup=await fs.mkdtemp(path.join(here,'backup-'));
  for(const w of writes.filter(w=>w.old)){const p=path.join(backup,w.rel);await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,w.old);}
  const done=[];
  try{for(const w of writes){await fs.mkdir(path.dirname(w.target),{recursive:true});done.push(w);await fs.writeFile(w.target,w.data);}}
  catch(err){for(const w of done.reverse()){try{if(w.old)await fs.writeFile(w.target,w.old);else await fs.rm(w.target,{force:true});}catch(e){console.error('Rollback failed for '+w.rel+'; restore from backup.');}}throw err;}
  console.log('Installed Phase 2. Original patched files backed up at '+backup);
  console.log('Open cabinet-designer.php under your local project URL. Run tests/compatibility/RUN-CABINET-PHASE2.bat.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error('INSTALL STOPPED: '+e.message);process.exitCode=1;});
export {patches,exact,gitHash};
