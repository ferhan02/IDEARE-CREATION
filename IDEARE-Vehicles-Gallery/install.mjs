import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {files} from './patches.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2);
const root=path.resolve(args[0]||'.');
const dry=args.includes('--dry-run');
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const news={
 'assets/js/home-configurator/home-vehicles.js':'home-vehicles.js',
 'assets/js/home-configurator/home-vehicle-models.js':'home-vehicle-models.js',
 'assets/models/vehicles/README.md':'VEHICLES-README.md'
};
const staged=[];let backup=null, temp=null, applied=[];
function fail(s){throw new Error(s);}
function safe(p){const dest=path.join(root,...p.split('/'));if(!dest.startsWith(root+path.sep))fail('Invalid path '+p);let d=dest;while(d!==root){if(fs.existsSync(d)&&fs.lstatSync(d).isSymbolicLink())fail('Refusing symlink: '+p);d=path.dirname(d);}return dest;}
function patch(s,rules,p){for(const [from,to,count=1] of rules){const n=s.split(from).length-1;if(n!==count)fail(`${p}: expected ${count} matching anchors, found ${n}`);s=s.split(from).join(to);}return s;}
function phpExe(){const candidates=process.platform==='win32'?['C:\\xampp\\php\\php.exe','php']:['php'];for(const x of candidates){const r=spawnSync(x,['-v'],{encoding:'utf8'});if(r.status===0)return x;}return null;}
function checked(cmd,args,p){const r=spawnSync(cmd,args,{encoding:'utf8',windowsHide:true});if(r.error||r.status!==0)fail(`${p}: syntax check failed.\n${r.stderr||r.stdout||r.error?.message}`);}
try{
 if(!args[0]||!fs.existsSync(path.join(root,'index.php'))||!fs.existsSync(path.join(root,'home-configurator','build.php')))fail('Choose the IDEARE website root directory.');
 for(const [p,[sha,rules]] of Object.entries(files)){
  const dest=safe(p);if(!fs.existsSync(dest))fail('Missing original file: '+p);
  const raw=fs.readFileSync(dest),original=raw.toString('utf8'),lf=original.replace(/\r\n/g,'\n');
  if(blob(raw)!==sha&&blob(Buffer.from(lf))!==sha)fail('Source does not match audited GitHub version: '+p+'\nNo files changed. Commit/backup your edits and obtain a compatible patch.');
  let result=patch(lf,rules,p);if(original.includes('\r\n'))result=result.replace(/\n/g,'\r\n');
  staged.push({p,dest,raw,result:Buffer.from(result)});
 }
 for(const [p,file] of Object.entries(news)){const dest=safe(p);if(fs.existsSync(dest))fail('New file already exists: '+p);staged.push({p,dest,raw:null,result:fs.readFileSync(path.join(here,'payload',file))});}
 temp=fs.mkdtempSync(path.join(os.tmpdir(),'ideare-vehicle-check-'));
 const php=phpExe();if(!php)console.warn('PHP CLI not found; PHP lint skipped.');
 for(const [i,x] of staged.entries()){
  const ext=path.extname(x.p);if(!['.js','.php'].includes(ext))continue;
  const check=path.join(temp,`${i}${ext==='.js'?'.mjs':'.php'}`);fs.writeFileSync(check,x.result);
  if(ext==='.js')checked(process.execPath,['--check',check],x.p);else if(php)checked(php,['-l',check],x.p);
 }
 console.log('Source hashes, patch anchors and available syntax checks passed.');
 if(dry){console.log('DRY RUN: no website changes.');process.exitCode=0;}else{
  backup=fs.mkdtempSync(path.join(os.tmpdir(),'IDEARE-vehicles-backup-'));
  for(const x of staged){if(x.raw){const b=path.join(backup,x.p);fs.mkdirSync(path.dirname(b),{recursive:true});fs.writeFileSync(b,x.raw);}}
  fs.writeFileSync(path.join(backup,'manifest.json'),JSON.stringify({root,files:staged.map(x=>({path:x.p,new:x.raw===null}))},null,2));
  for(const x of staged){fs.mkdirSync(path.dirname(x.dest),{recursive:true});applied.push(x);fs.writeFileSync(x.dest,x.result);console.log('UPDATED '+x.p);}
  console.log('\nSUCCESS: '+staged.length+' files installed.');
  console.log('Backup outside website: '+backup);
  console.log('Copy the two GLBs into: '+path.join(root,'assets','models','vehicles'));
  console.log('Refresh the website (Ctrl+F5). Review changes and run browser tests before committing.');
 }
}catch(e){console.error('INSTALL FAILED: '+e.message);if(applied.length){for(const x of applied.reverse()){try{if(x.raw===null)fs.rmSync(x.dest,{force:true});else fs.writeFileSync(x.dest,x.raw);}catch(err){console.error('Rollback failed for '+x.p+': '+err.message);}}console.error('Rollback attempted; originals in '+backup);}process.exitCode=1;}finally{if(temp)fs.rmSync(temp,{recursive:true,force:true});}
