import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

// CSS-only migration. Preserve the user's current files rather than replacing
// them with the older GitHub versions. No packages or network required.
const here=path.dirname(fileURLToPath(import.meta.url));
const root=fs.realpathSync(path.join(here,'..'));
const groups={
  core:['site','ui-polish','theme-icons','global-ui','logo-theme','ideare-unified-theme'],
  pages:['about','booking','services','where-we-are','customer-projects'],
  homepage:['homepage','home-services-story','home-portfolio','home-motion','home-project-journey','homepage-compact','homepage-editorial-fix','homepage-viewport','home-gallery-navigation'],
  inspiration:['concept-orbit','concept-orbit-premium','concept-orbit-theme','concept-showroom','inspiration-refined','inspiration-showroom','orbit-browser-fix'],
  portfolio:['portfolio-exhibition','portfolio-pov','portfolio-showcase','portfolio-showcase-overrides','portfolio-theme'],
  studio:['design-studio-popups','design-studio-spacing'],
  'cabinet-designer':['designer'],
  'home-configurator':['home-configurator','home-configurator-header'],
  materials:['material-catalogue','material-library'],
  staff:['style','staff-alerts']
};
const base='assets/css/';
const mapping=new Map(Object.entries(groups).flatMap(([dir,names])=>names.map(n=>[base+n+'.css',base+dir+'/'+n+'.css'])));
const pos=path.posix;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const id=sha(process.platform==='win32'?root.toLowerCase():root).slice(0,20);
const backups=path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'.local','share'),'IDEARE','phase6',id);
const manifestPath=path.join(backups,'manifest.json');
const doc='docs/css-phase6.md';
const abs=p=>path.join(root,...p.split('/'));
const exists=p=>fs.existsSync(abs(p));
const read=p=>fs.readFileSync(abs(p));
const utf=b=>{const s=b.toString('utf8');if(!Buffer.from(s,'utf8').equals(b))throw Error('Non-UTF-8 source; migration stopped');return s;};
const buf=s=>Buffer.from(s,'utf8');
const fail=m=>{throw Error(m);};
const safe=p=>{if(typeof p!=='string'||p.includes('\\')||p.startsWith('/')||p.split('/').some(x=>!x||x==='.'||x==='..'))fail('Unsafe relative path: '+p);let a=root;for(const part of p.split('/')){a=path.join(a,part);if(fs.existsSync(a)&&fs.lstatSync(a).isSymbolicLink())fail('Symlink in migration path: '+p);}return a;};
const skipDirs=new Set(['.git','.svn','node_modules','vendor','uploads','private','backup','backups','results','coverage','dist','.cache','.idea','.vscode']);
function* walk(dir=''){
  for(const e of fs.readdirSync(dir?abs(dir):root,{withFileTypes:true})){
    const p=dir?dir+'/'+e.name:e.name;
    if(e.isSymbolicLink()) continue;
    if(e.isDirectory()){
      if(skipDirs.has(e.name.toLowerCase())||/^ideare-phase.*installer/i.test(e.name)||/^\.ideare/i.test(e.name)||e.name==='docs')continue;
      yield* walk(p);
    }else if(e.isFile()&&(/\.(?:php|phtml|inc|html?|css|js|mjs|cjs|ts|json|xml|svg|webmanifest)$/i.test(e.name)||e.name==='.htaccess'||p==='README.md')){
      // npm manifests and lockfiles are not stylesheet sources.
      if(/(?:^|\/)(?:package(?:-lock)?\.json|composer(?:\.lock|\.json))$/i.test(p))continue;
      yield p;
    }
  }
}
const regexEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// Rewrite literal paths, including the PHP regex used by designer/index.php.
// Prefix can be assets/css/, /assets/css/, ../css/, etc.; preserve the prefix.
function updateRefs(s,map=mapping){
  for(const [from,to] of map){
    const a=pos.basename(from), b=to.slice(base.length);
    const stem=a.slice(0,-4);
    const targetStem=b.slice(0,-4);
    const re=new RegExp('(^|[^A-Za-z0-9_.-])(css/)'+regexEscape(stem)+'(\\\\{0,2})\\.css(?![A-Za-z0-9_.-])','g');
    s=s.replace(re,(_,lead,prefix,slashes)=>lead+prefix+targetStem+slashes+'.css');
  }
  return s;
}
// Match CSS URL/import tokens while ignoring comments and unrelated strings.
const cssTokens=/\/\*[\s\S]*?\*\/|(@import\s+)("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(url\(\s*)("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^)"']*?)(\s*\))|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/gi;
function rebaseCss(s,from,to,map=mapping){
  const oldDir=pos.dirname(from),newDir=pos.dirname(to);
  function value(raw){
    const q=/^["']/.test(raw)?raw[0]:'';
    const v=q?raw.slice(1,-1):raw.trim();
    if(!v||/^(?:[a-z][a-z0-9+.-]*:|\/|#|\?)/i.test(v))return raw;
    if(v.includes('\\')||/\bvar\(/.test(v))fail('Complex relative CSS URL requires review: '+from+' '+v);
    const m=v.match(/^([^?#]*)([?#][\s\S]*)?$/);
    const target=pos.normalize(pos.join(oldDir,m[1]));
    if(target.startsWith('../'))fail('CSS URL escapes website root: '+from+' '+v);
    const dest=map.get(target)||target;
    if(oldDir===newDir&&dest===target)return raw;
    const next=pos.relative(newDir,dest)+(m[2]||'');
    return q+next+q;
  }
  return s.replace(cssTokens,(full,imp,quoted,open,arg,close)=>imp?imp+value(quoted):open?open+value(arg)+close:full);
}
function bareRef(s,name){
  // Only suspicious literal references, not explanatory comments or historical docs.
  const n=regexEscape(name);
  return new RegExp('["\'`]'+n+'(?:[?\"\'`#])','i').test(s);
}
function build(){
  if(!exists('index.php')||!exists('includes/customer/header.php')||!exists('assets/js/responsive/shared.js'))fail('Extract installer directly into the IDEARE website root.');
  if(!exists('tests/compatibility/smoke.mjs')||!utf(read('tests/compatibility/smoke.mjs')).includes('roundedBoundary'))fail('Phase 5.2 test runner not found. Apply Phase 5.2 first.');
  if(!utf(read('index.php')).includes('data-services-cards'))fail('Phase 5.1 server-rendered service cards not found.');
  const header=utf(read('includes/customer/header.php'));
  if(!header.includes('width < 1200px')||!header.includes('width < 768px'))fail('Phase 5.1 responsive stylesheet boundaries not found.');
  if(exists(doc))fail('Phase 6 documentation already exists. Check whether migration was already applied.');
  const sources=new Map();
  for(const p of walk()){
    const b=read(p);
    if(b.length>12*1024*1024)fail('Oversized source needs manual review: '+p);
    sources.set(p,b);
  }
  for(const [a,b] of mapping){if(!sources.has(a))fail('Expected repository CSS missing: '+a);if(exists(b))fail('Destination already exists: '+b);safe(a);safe(b);}
  // One conservative consolidation: the homepage's three consecutive, unconditional
  // pageStyles entries. Only merge if the two secondary sheets are not referenced
  // by any other live source, and no special import/charset/namespace is involved.
  const index=utf(sources.get('index.php'));
  const bundle=[base+'homepage.css',base+'home-services-story.css',base+'home-portfolio.css'];
  const arr="['assets/css/homepage.css', 'assets/css/home-services-story.css', 'assets/css/home-portfolio.css']";
  let merge=index.split(arr).length===2;
  const why=[];
  for(const p of bundle){if(/@(import|charset|namespace)\b/i.test(utf(sources.get(p)))){merge=false;why.push(p+' has special at-rules');}}
  for(const p of bundle.slice(1)){
    const name=pos.basename(p);
    for(const [f,b] of sources){
      if(f===p||f===doc||f==='README.md')continue;
      let s=utf(b);
      if(f==='index.php')s=s.replace(arr,'');
      if(f.endsWith('.css'))s=s.replace(/\/\*[\s\S]*?\*\//g,'');
      if(s.includes(name)||s.includes(name.replace('.css','\\.css'))){merge=false;why.push(f+' refers to '+name);}
    }
  }
  const map=new Map(mapping);
  if(merge)for(const p of bundle.slice(1))map.set(p,map.get(bundle[0]));
  const after=new Map(),before=new Map();
  const set=(p,b)=>{safe(p);if(!before.has(p))before.set(p,exists(p)?read(p):null);after.set(p,b);};
  for(const [p,b] of sources){
    let s=utf(b);
    if(p==='index.php'&&merge)s=s.replace(arr,"['assets/css/homepage.css']");
    const target=map.get(p)||p;
    if(p.endsWith('.css'))s=rebaseCss(s,p,target,map);
    s=updateRefs(s,map);
    if(!p.endsWith('.css')){
      for(const from of map.keys())if(bareRef(s,pos.basename(from)))fail('Bare CSS filename requires manual review: '+p+' -> '+pos.basename(from));
    }
    if(map.has(p)){
      set(p,null);
      if(merge&&bundle.includes(p))continue;
      set(target,buf(s));
    }else if(!buf(s).equals(b))set(p,buf(s));
  }
  if(merge){
    const target=map.get(bundle[0]);
    const parts=bundle.map(p=>`/* Phase 6 section: ${pos.basename(p)} */\n`+updateRefs(rebaseCss(utf(sources.get(p)).replace(/^\uFEFF/,''),p,target,map),map));
    set(target,buf(parts.join('\n\n')+'\n'));
  }
  // Verify all original references were rewritten. Keep responsive paths and media attributes intact.
  for(const [p,b] of sources){
    const target=map.get(p)||p;
    const next=after.has(target)?after.get(target):b;
    if(next&&updateRefs(utf(next),map)!==utf(next))fail('Unresolved stylesheet path: '+target);
  }
  const newHeader=utf(after.get('includes/customer/header.php')||sources.get('includes/customer/header.php'));
  const responsive=s=>s.split(/\r?\n/).filter(l=>l.includes('assets/css/responsive/'));
  if(JSON.stringify(responsive(header))!==JSON.stringify(responsive(newHeader)))fail('Responsive link change is forbidden.');
  const smoke='tests/compatibility/smoke.mjs';if(after.has(smoke))fail('Do not modify Phase 5.2 test runner.');
  const lines=['# CSS organization (Phase 6)','', 'Repository audit baseline: `d8368365e337c1d7ff95992ffbd0907947e7a0f2`.', 'Migration uses local Phase 5.2 source files. Responsive styles remain in `assets/css/responsive/`.', '', '## Layout','', ...Object.entries(groups).map(([dir,names])=>`- \`assets/css/${dir}/\` — ${names.join(', ')}.`), '', '## Consolidation','',merge?'The three homepage pageStyles sheets were concatenated into `assets/css/homepage/homepage.css` in original cascade order. The old two secondary files were removed.':'Homepage files were kept separate because exclusive, consecutive loading could not be confirmed. '+why.join('; '), '', 'No selector or theme changes, no database changes. Staff/legacy styles retained. CSS imports and relative URLs preserved. Do not reorder links: late overrides are intentional. Designer inline split marker retained.', '', '## Migration map','', '| Old | New |','| --- | --- |',...Array.from(map,([a,b])=>`| \`${a}\` | \`${b}\` |`),'', 'Run the unchanged 72-case browser suite and manually inspect animations, portfolio, navigation, theme, and other pages before release.',''];
  set(doc,buf(lines.join('\n')));
  return {after,before,merge,why,map};
}
function writeFile(p,b){const f=safe(p);if(b===null){if(fs.existsSync(f))fs.unlinkSync(f);return;}fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);if(sha(fs.readFileSync(f))!==sha(b))fail('Write verification failed: '+p);}
function describe(plan){
  console.log('Repository CSS files: '+mapping.size+'; responsive paths unchanged.');
  console.log('Homepage consolidation: '+(plan.merge?'YES (3 sheets -> 1)':'SKIPPED (safe fallback)'));
  for(const reason of plan.why.slice(0,12))console.log('  '+reason);
  for(const [p,b] of plan.after)console.log((b===null?'REMOVE ':plan.before.get(p)===null?'CREATE ':'UPDATE ')+p);
  console.log('Changed paths: '+plan.after.size+'; backup: '+backups);
}
function rollback(force=false){
  if(!fs.existsSync(manifestPath))fail('No Phase 6 backup for this website.');
  const m=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
  if(m.root!==root||!['applied','applying'].includes(m.state))fail('Backup is not for an active Phase 6 installation.');
  // Validate all backup bytes before modifying any project file.
  for(const e of m.entries){safe(e.path);if(e.before!==null&&sha(fs.readFileSync(path.join(backups,'original',...e.path.split('/'))))!==e.before)fail('Corrupt backup: '+e.path);}
  if(!force&&m.state==='applied')for(const e of m.entries){const actual=exists(e.path)?sha(read(e.path)):null;if(actual!==e.after)fail('Local edits since migration: '+e.path+'. Back up your edits before rollback.');}
  if(!force&&m.state==='applying')for(const e of m.entries){const actual=exists(e.path)?sha(read(e.path)):null;if(actual!==e.before&&actual!==e.after)fail('Unexpected local edits during interrupted migration: '+e.path);}
  for(const e of m.entries.filter(x=>x.before!==null))writeFile(e.path,fs.readFileSync(path.join(backups,'original',...e.path.split('/'))));
  for(const e of m.entries.filter(x=>x.before===null))writeFile(e.path,null);
  m.state='rolled-back';fs.writeFileSync(manifestPath,JSON.stringify(m,null,2));
  console.log('Rollback complete. Original files restored.');
}
function lintPhp(plan){
  // XAMPP PHP usually sits two folders above the project (htdocs/<website>).
  const xampp=path.resolve(root,'..','..','php',process.platform==='win32'?'php.exe':'php');
  const php=fs.existsSync(xampp)?xampp:'php';
  for(const [p,b] of plan.after)if(b&&p.endsWith('.php')){
    const r=spawnSync(php,['-l'],{input:b,encoding:'utf8'});
    if(r.error||r.status!==0)fail('PHP lint failed for '+p+': '+(r.error?.message||r.stderr||r.stdout));
  }
}
function apply(plan){
  if(fs.existsSync(manifestPath)){
    const old=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
    if(old.state!=='rolled-back')fail('Existing Phase 6 backup. Roll back first; do not overwrite it.');
    fs.renameSync(backups,backups+'-rolled-back-'+Date.now());
  }
  // Back up every original, record creation/deletion hashes, then apply.
  fs.mkdirSync(backups,{recursive:true});
  const m={root,state:'applying',created:new Date().toISOString(),entries:[]};
  for(const [p,b] of plan.after){const old=plan.before.get(p);if(old!==null){const dest=path.join(backups,'original',...p.split('/'));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,old);if(sha(fs.readFileSync(dest))!==sha(old))fail('Backup verification failed: '+p);}m.entries.push({path:p,before:old===null?null:sha(old),after:b===null?null:sha(b)});}
  fs.writeFileSync(manifestPath,JSON.stringify(m,null,2));
  try{
    for(const [p,b] of plan.after)if(b!==null)writeFile(p,b);
    for(const [p,b] of plan.after)if(b===null)writeFile(p,b);
    m.state='applied';fs.writeFileSync(manifestPath,JSON.stringify(m,null,2));
  }catch(e){console.error('Migration failed; restoring original files:',e.message);rollback(true);throw e;}
  console.log('Phase 6 applied. Restart Apache and run the existing compatibility tests.');
}
try{
  const action=process.argv[2]||'check';
  if(action==='rollback')rollback();
  else if(action==='check'||action==='apply'){
    const plan=build();lintPhp(plan);describe(plan);
    if(action==='apply')apply(plan);else console.log('CHECK PASSED. No project files changed.');
  }else fail('Usage: node phase6.mjs check|apply|rollback');
}catch(e){console.error('STOP: '+e.message);process.exitCode=1;}
