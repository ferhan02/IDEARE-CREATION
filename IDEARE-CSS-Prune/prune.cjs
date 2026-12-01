'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const postcss = require('./vendor/node_modules/postcss');
const selectorParser = require('./vendor/node_modules/postcss-selector-parser');
const HERE = __dirname;
const BASELINE = 'd1fdf7caba46e3031b4625c5ceb03741a6f6c487';
const cssRoot = 'assets/css/';
const reportFile = path.join(HERE, 'audit.json');
const reviewFile = path.join(HERE, 'audit.txt');
const retired = new Set(`service-story-opening service-story-opening-grid service-story-overline service-story-opening-side service-story-opening-line service-story-opening-hint service-story-runway service-story-sticky service-story-backdrop service-story-topline service-story-stages service-story-stage service-story-stage-inner service-story-copy service-story-index service-story-category service-story-category-line service-story-description service-story-keywords service-story-photo service-story-nav service-story-nav-track service-story-nav-fill service-story-nav-item service-story-nav-name service-story-scroll-note service-story-outro service-story-outro-inner service-story-outro-label service-story-outro-actions`.split(' '));
// External widgets, dynamic states and generated classes are intentionally retained.
const protectedPrefix = /^(?:is-|has-|js-|swal2-|fa-|fas-|far-|fab-|bi-|icon-|lucide-|material-icons|select2-|flatpickr-|leaflet-|gm-|goog-|pac-|p5d-|planner5d-|swiper-|splide-|slick-|tooltip-|tippy-|toast-|modal-|popover-|dropdown-|aria-|data-|sr-|visually-|no-|not-|webgl-|three-|hljs-|language-|token-|ui-|theme-|animate-|animation-)/i;
const wordRE = /[A-Za-z0-9_-]+/g;
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const norm = p => p.split(path.sep).join('/');
const read = p => fs.readFileSync(p);
const exists = p => fs.existsSync(p);
const slash = p => p.replace(/\\/g, '/');
const sortBy = (a,b)=>a.localeCompare(b,'en');
function fail(m) { throw new Error(m); }
function walk(root, dir = root, results = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes:true}).sort((a,b)=>sortBy(a.name,b.name))) {
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink()) continue;
    if (e.isDirectory()) {
      if (/^(?:\.git|\.github|node_modules|vendor|docs|tests|backup|backups|results|dist|\.cache|\.idea|\.vscode)$/i.test(e.name) || /^IDEARE-(?:Phase|JS-|CSS-Prune)/i.test(e.name)) continue;
      walk(root,p,results);
    } else if (e.isFile()) results.push(norm(path.relative(root,p)));
  }
  return results;
}
function indexSources(root, files) {
  const tokens=new Set(), prefixes=new Set(), suffixes=new Set(), foundRetiredMarkup=new Set(), sourceHashes=[];
  let n=0;
  const addPrefix = s => {if(s.length>=2) prefixes.add(s.toLowerCase());};
  const addSuffix = s => {if(s.length>=2) suffixes.add(s.toLowerCase());};
  for(const f of files) {
    if(!/\.(?:php[0-9]?|phtml|inc|js|mjs|cjs|jsx|ts|tsx|html?|vue|svelte|json|sql|xml|svg|twig|tpl|txt|webmanifest)$/i.test(f))continue;
    const b=read(path.join(root,f));
    // Reject an unreadable file rather than silently treating its selectors as unused.
    const s=new TextDecoder('utf-8',{fatal:true}).decode(b);
    n++; sourceHashes.push([f,hash(b)]);
    for(const m of s.matchAll(wordRE)) {
      const t=m[0].toLowerCase();tokens.add(t);
      // A literal partial identifier may be used in concatenation or dynamic markup.
      if(t.length>=3 && /[-_]$/.test(t))addPrefix(t);
      if(t.length>=3 && /^[-_]/.test(t))addSuffix(t);
    }
    // Also catch concatenation/interpolation without a delimiter (e.g. `pane${n}`).
    for(const m of s.matchAll(/([A-Za-z][\w-]{1,})\s*(?:\$\{|<\?(?:php|=)?|['"`]\s*(?:\+|\.)\s*[$\w(])/g))addPrefix(m[1]);
    for(const m of s.matchAll(/(?:\}|\?>|\+\s*['"`]|\.\s*['"`])([\w-]{2,})/g))addSuffix(m[1]);
    // Match class attributes in HTML/PHP/JS templates, including escaped quotes.
    // If retired markup reappears locally, disable that explicit retirement.
    const unescaped=s.replace(/\\(["'])/g,'$1');
    for(const m of unescaped.matchAll(/\bclass(?:Name)?\s*[:=]\s*["'`]([^"'`\n]{0,1000})/gi)){
      for(const t of m[1].matchAll(wordRE)) if(retired.has(t[0].toLowerCase()))foundRetiredMarkup.add(t[0].toLowerCase());
    }
    for(const m of unescaped.matchAll(/(?:classList\.(?:add|toggle|replace)|setAttribute\(\s*['"]class['"]\s*,)\s*\(?[^;\n]{0,250}/gi)){
      for(const t of m[0].matchAll(wordRE)) if(retired.has(t[0].toLowerCase()))foundRetiredMarkup.add(t[0].toLowerCase());
    }
  }
  // A local optional safelist: exact names, or prefix* / *suffix.
  const safePath=path.join(HERE,'keep-selectors.txt');
  const safe=read(safePath).toString('utf8');
  const explicitKeep=[];
  for(let l of safe.split(/\r?\n/)){
    l=l.trim(); if(!l||l.startsWith('//'))continue;
    l=l.replace(/^[.#]/,'').toLowerCase();
    explicitKeep.push(l);
    if(/^\*[\w-]+$/.test(l))addSuffix(l.slice(1));
    else if(/^[\w-]+\*$/.test(l))addPrefix(l.slice(0,-1));
    else if(/^[\w-]+$/.test(l))tokens.add(l);
    else fail('Invalid keep-selectors.txt entry: '+l);
    if(retired.has(l))foundRetiredMarkup.add(l);
  }
  const index=read(path.join(root,'index.php')).toString('utf8');
  // Only enable this repo-specific cleanup on the canonical eight-card homepage.
  const enableRetired = /data-services-cards/.test(index) && /service-card-media/.test(index) && !/data-service-runway|data-service-stage\s*=/.test(index);
  // A single retired marker reappearing in real markup indicates possible restoration of the whole feature.
  const canRetire = enableRetired && foundRetiredMarkup.size===0; 
  return {tokens,prefixes:[...prefixes],suffixes:[...suffixes],sourceHashes,n,canRetire,foundRetiredMarkup:[...foundRetiredMarkup],safeHash:hash(safe),explicitKeep};
}
function impossibleToken(node, idx) {
  if(node.type!=='class' && node.type!=='id')return null;
  const name=node.value.toLowerCase();
  // Do not touch escaped/unusual selectors, simple state names or external widget classes.
  if(!/^[a-z_][a-z0-9_-]*$/.test(name)||node.raws?.value?.includes('\\'))return null;
  if((idx.explicitKeep||[]).some(p=>p.startsWith('*')?name.endsWith(p.slice(1)):p.endsWith('*')?name.startsWith(p.slice(0,-1)):p===name))return null;
  if(idx.canRetire && node.type==='class' && retired.has(name))return {token:'.'+node.value,reason:'retired five-stage service markup'};
  if(!/[-_]/.test(name)||protectedPrefix.test(name)||idx.tokens.has(name))return null;
  // Prefix/suffix safeguards for string concatenations and dynamic attributes.
  if(idx.prefixes.some(p=>name.startsWith(p))||idx.suffixes.some(p=>name.endsWith(p)))return null;
  return {token:(node.type==='class'?'.':'#')+node.value,reason:'compound class/ID absent from scanned runtime sources'};
}
function reasonFor(sel,idx){
  // Only positive, mandatory selectors at the outer level can prove a branch absent.
  // Ignore :not(), :has(), :is(), :where(), attributes, and other pseudo arguments.
  // Do not alter nested selector-list specificity or keyframe rules.
  for(const n of sel.nodes){const r=impossibleToken(n,idx);if(r)return r;}
  return null;
}
function cleanCss(input, filename, idx){
  const bom=input.startsWith('\uFEFF');let tree;
  try{tree=postcss.parse(input,{from:filename});}catch(e){return {output:input,removed:[],skipped:[`CSS parse error: ${e.reason||e.message}`]};}
  const removed=[],skipped=[];
  tree.walkRules(rule=>{
    // Do not touch nested CSS rules, keyframes, font feature values or unusual at-rules.
    for(let p=rule.parent;p&&p.type!=='root';p=p.parent){
      if(p.type==='rule'||(p.type==='atrule'&&!/^(media|supports|container|layer|document|starting-style)$/i.test(p.name)))return;
    }
    if(rule.nodes?.some(n=>n.type==='rule'||(n.type==='atrule'&&n.nodes)))return;
    let list;try{list=selectorParser().astSync(rule.selector);}catch(e){skipped.push('Selector parse skipped: '+rule.selector);return;}
    if(list.nodes.some(s=>s.nodes.some(n=>n.type==='nesting')))return;
    const keep=[],dead=[];
    for(const branch of list.nodes){const reason=reasonFor(branch,idx);if(reason)dead.push({selector:branch.toString().trim(),...reason,line:rule.source?.start?.line??null});else keep.push(branch);}
    if(!dead.length)return;
    // Browser support for vendor-only selector lists can invalidate the entire original rule.
    // Keep mixed lists containing vendor pseudo selectors unchanged.
    if(keep.length&&/::?-(?:webkit|moz|ms|o)-/i.test(rule.selector))return;
    removed.push(...dead);
    if(!keep.length)rule.remove();
    else rule.selector=keep.map((s,i)=>i===0?s.toString().trimStart():s.toString()).join(',');
  });
  let output=removed.length?tree.toString():input;
  if(bom&&!output.startsWith('\uFEFF'))output='\uFEFF'+output;
  if(removed.length)postcss.parse(output,{from:filename});
  return {output,removed,skipped};
}
function validateRoot(root){
  for(const f of ['index.php','includes/customer/header.php','includes/customer/footer.php','assets/js/pages/homepage.js','assets/js/cabinet-designer/designer.js','assets/js/home-configurator/home-configurator.js','assets/css/homepage/homepage.css','assets/css/responsive/base.css','assets/css/cabinet-designer/designer.css','tests/compatibility/smoke.mjs']) if(!exists(path.join(root,f)))fail('Wrong root or Phase 6 incomplete: missing '+f);
}
function makePlan(root){
  validateRoot(root);const files=walk(root); const idx=indexSources(root,files);
  const css=files.filter(f=>f.startsWith(cssRoot)&&f.endsWith('.css'));
  if(css.length<45||idx.n<65)fail(`Incomplete source tree (${css.length} CSS / ${idx.n} source files). No changes made.`);
  const changes=[], all=[], warnings=[];let totalBefore=0,totalAfter=0;
  for(const f of css){const original=read(path.join(root,f));const input=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(original);const out=cleanCss(input,f,idx);const output=Buffer.from(out.output,'utf8');
    const row={path:f,before:original.length,after:output.length,originalHash:hash(original),newHash:hash(output),removed:out.removed,skipped:out.skipped};
    all.push(row);totalBefore+=original.length;totalAfter+=output.length;
    if(out.skipped.length)warnings.push({file:f,details:out.skipped});
    if(out.removed.length&&row.originalHash!==row.newHash)changes.push({...row,original,output});
  }
  const report={baseline:BASELINE,root,sourceFiles:idx.n,cssFiles:css.length,retiredCleanupEnabled:idx.canRetire,retiredMarkupFound:idx.foundRetiredMarkup,changedFiles:changes.length,removedSelectors:all.reduce((n,f)=>n+f.removed.length,0),bytesBefore:totalBefore,bytesAfter:totalAfter,bytesSaved:totalBefore-totalAfter,warnings,files:all};
  report.planHash=hash(JSON.stringify({root,sourceHashes:idx.sourceHashes,safelist:idx.safeHash,files:all}));
  return {report,changes};
}
function writeReport(report){
  fs.writeFileSync(reportFile,JSON.stringify(report,null,2)+'\n');
  const lines=[`IDEARE Phase 6.1 - aggressive selector cleanup`, `Repository tree: ${BASELINE}`,`Root: ${report.root}`,`Scanned ${report.sourceFiles} runtime/data files and ${report.cssFiles} CSS files.`,`Changed CSS files: ${report.changedFiles}`,`Selector branches to remove: ${report.removedSelectors}`,`CSS bytes saved: ${report.bytesSaved} (${(100*report.bytesSaved/report.bytesBefore).toFixed(2)}%)`,`Retired five-stage cleanup: ${report.retiredCleanupEnabled?'enabled':'disabled (local markup/keep list check)'}`,'','A static candidate is not proof of non-use. Retest dynamic UI and manually inspect all pages.',''];
  for(const f of report.files.filter(f=>f.removed.length||f.skipped.length)){
    lines.push(`${f.path}  |  ${f.removed.length} selector branches  |  ${f.before-f.after} bytes`);
    for(const r of f.removed)lines.push(`  line ${r.line}: ${r.selector}  [${r.token}: ${r.reason}]`);
    for(const s of f.skipped)lines.push('  SKIP: '+s);
    lines.push('');
  }
  fs.writeFileSync(reviewFile,lines.join('\n')+'\n');
  console.log(lines.slice(0,9).join('\n'));console.log('Full review: '+reviewFile);
}
function backupBase(root){return path.join(os.homedir(),'IDEARE-CSS-Backups',hash(slash(root).toLowerCase()).slice(0,16));}
function safeFile(base,f){if(!/^assets\/css\/[\w./-]+\.css$/.test(f)||f.split('/').includes('..'))fail('Unsafe CSS path '+f);return path.join(base,...f.split('/'));}
function atomicWrite(p,b){const tmp=p+'.phase61-'+process.pid+'-'+crypto.randomBytes(4).toString('hex')+'.tmp';try{fs.writeFileSync(tmp,b,{flag:'wx'});fs.renameSync(tmp,p);}finally{if(exists(tmp))fs.unlinkSync(tmp);}}
function stateWrite(dir,m){atomicWrite(path.join(dir,'manifest.json'),Buffer.from(JSON.stringify(m,null,2)+'\n'));}
function apply(root){
  if(!exists(reportFile))fail('Run CHECK-CSS-PRUNE.bat first.');
  const saved=JSON.parse(read(reportFile));const plan=makePlan(root);
  if(saved.planHash!==plan.report.planHash)fail('Source or safelist changed since audit. Run CHECK again and review the new plan.');
  if(!plan.changes.length){console.log('Nothing to remove.');return;}
  const base=backupBase(root),dir=path.join(base,new Date().toISOString().replace(/[:.]/g,'-')+'-'+crypto.randomBytes(3).toString('hex'));fs.mkdirSync(dir,{recursive:true});
  const m={root,status:'prepared',created:new Date().toISOString(),files:plan.changes.map(c=>({path:c.path,originalHash:c.originalHash,newHash:c.newHash}))};
  for(const c of plan.changes){const p=safeFile(path.join(dir,'original'),c.path);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c.original,{flag:'wx'});if(hash(read(p))!==c.originalHash)fail('Backup integrity failure: '+c.path);}
  fs.writeFileSync(path.join(dir,'audit.json'),JSON.stringify(plan.report,null,2));stateWrite(dir,m);
  try{for(const c of plan.changes){const p=safeFile(root,c.path);if(hash(read(p))!==c.originalHash)fail('File changed before apply: '+c.path);atomicWrite(p,c.output);if(hash(read(p))!==c.newHash)fail('Write verification failure: '+c.path);}m.status='applied';stateWrite(dir,m);}
  catch(e){console.error('Apply interrupted; restoring files from '+dir);try{restore(root,dir,m);}catch(r){console.error('Automatic restoration incomplete: '+r.message+'; use ROLLBACK or restore originals from '+dir);}throw e;}
  console.log(`Removed ${plan.report.removedSelectors} selector branches from ${plan.report.changedFiles} CSS files; saved ${plan.report.bytesSaved} bytes.`);console.log('Backup (outside website): '+dir);console.log('Restart Apache / hard refresh, then rerun the unchanged 72-test suite.');
}
function restore(root,dir,m){
  if(m.root!==root)fail('Backup belongs to a different project.');
  // Verify every original and current file before restoring any.
  for(const f of m.files){const p=safeFile(root,f.path),b=safeFile(path.join(dir,'original'),f.path);if(hash(read(b))!==f.originalHash)fail('Corrupt backup: '+f.path);const h=hash(read(p));if(h!==f.originalHash&&h!==f.newHash)fail('Current file has unrelated edits; refusing to overwrite '+f.path);}
  for(const f of m.files){const p=safeFile(root,f.path);if(hash(read(p))!==f.originalHash)atomicWrite(p,read(safeFile(path.join(dir,'original'),f.path)));if(hash(read(p))!==f.originalHash)fail('Restore verification failed: '+f.path);}
  m.status='rolled-back';stateWrite(dir,m);console.log('Restored '+m.files.length+' original CSS files from '+dir);
}
function rollback(root){const base=backupBase(root);if(!exists(base))fail('No Phase 6.1 backup found.');for(const name of fs.readdirSync(base).sort().reverse()){const dir=path.join(base,name);const p=path.join(dir,'manifest.json');if(!exists(p))continue;const m=JSON.parse(read(p));if(['prepared','applied'].includes(m.status)){restore(root,dir,m);return;}}fail('No active backup to roll back.');}
function main(){const mode=process.argv[2],root=fs.realpathSync(path.resolve(process.argv[3]||path.join(HERE,'..')));if(mode==='audit'){writeReport(makePlan(root).report);}else if(mode==='apply'){apply(root);}else if(mode==='rollback'){rollback(root);}else fail('Usage: node prune.cjs audit|apply|rollback PROJECT_ROOT');}
if(require.main===module){try{main();}catch(e){console.error('ERROR: '+e.message);process.exitCode=1;}}
module.exports={cleanCss,indexSources,makePlan,restore,walk,hash};
