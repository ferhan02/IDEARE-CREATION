// Deployment snapshots contain public catalogue data only. Never fall back to D1
// on a missing snapshot: this would reintroduce uncontrolled quota consumption.
const pending = new WeakMap();
const kinds = new Set(["hpl","stone","cabinet"]);
export async function readCatalogueSnapshot(env,url,kind){
 if(!kinds.has(kind))throw Error("Unknown catalogue");
 let byKind=pending.get(env.ASSETS);
 if(!byKind){byKind=new Map();pending.set(env.ASSETS,byKind);}
 if(!byKind.has(kind)){
  const task=(async()=>{
   const target=new URL("/_ideare-rendered/catalogue-"+kind+".json",url);
   const response=await env.ASSETS.fetch(new Request(target));
   if(!response.ok)throw Error("Missing catalogue snapshot");
   const data=await response.json();
   if(data.version!==1)throw Error("Invalid catalogue snapshot");
   if(kind==="cabinet"){
    if(!["categories","templates","doors","handles","finishes"].every(k=>Array.isArray(data[k])))throw Error("Invalid cabinet snapshot");
   }else if(!Array.isArray(data.products)||!Array.isArray(data.counts)||!Array.isArray(data.facets)||data.facets.length!==3)throw Error("Invalid material snapshot");
   return data;
  })();
  byKind.set(kind,task);
  task.catch(()=>{if(byKind.get(kind)===task)byKind.delete(kind);});
 }
 return byKind.get(kind);
}
// Match SQLite's default ASCII-only case folding and LIKE wildcards without
// building a potentially expensive regex from user-controlled search text.
export const fold=value=>String(value??"").replace(/[A-Z]/g,c=>c.toLowerCase());
export function containsLike(value,query){
 if(value===null||value===undefined)return false;
 const folded=fold(value),needle=fold(query);
 if(!/[%_]/.test(needle))return folded.includes(needle);
 const text=Array.from(folded), pattern=Array.from("%"+needle+"%");
 let i=0,j=0,star=-1,mark=0;
 while(i<text.length){
  if(j<pattern.length&&(pattern[j]==="_"||pattern[j]===text[i]&&pattern[j]!=="%")){i++;j++;}
  else if(pattern[j]==="%"){star=j++;mark=i;}
  else if(star!==-1){j=star+1;i=++mark;}
  else return false;
 }
 while(pattern[j]==="%")j++;
 return j===pattern.length;
}
export function sqlCompare(a,b){
 if(a===b)return 0;
 if(a==null)return -1;if(b==null)return 1;
 if(typeof a==="number"&&typeof b==="number")return a-b;
 if(typeof a==="number")return -1;if(typeof b==="number")return 1;
 const x=Array.from(String(a)),y=Array.from(String(b));
 for(let i=0;i<Math.min(x.length,y.length);i++)if(x[i]!==y[i])return x[i].codePointAt(0)-y[i].codePointAt(0);
 return x.length-y.length;
}
export function orderRows(rows,keys){
 return rows.sort((a,b)=>{for(const k of keys){const n=sqlCompare(a[k],b[k]);if(n)return n;}return 0;});
}
export function snapshotCatalogueData(snapshot,c,url){
 const params={q:(url.searchParams.get("q")||"").trim().slice(0,150)};
 for(const [k] of c.filters)params[k]=(url.searchParams.get(k)||"").trim().slice(0,150);
 params.sort=url.searchParams.get("sort")||"name";if(!Object.hasOwn(c.sort,params.sort))params.sort="name";
 const order=snapshot.orders?.[params.sort];
 const ordered=Array.isArray(order)?order.map(i=>snapshot.products[i]):orderRows([...snapshot.products],[...c.sort[params.sort][1].split(",").map(k=>k.trim()),"source_table","id"]);
 const matching=ordered.filter(row=>(!params.q||c.search.some(k=>containsLike(row[k],params.q)))&&c.filters.every(([k])=>!params[k]||(row[k]!=null&&fold(row[k])===fold(params[k]))));
 const filtered=matching.length,pages=Math.max(1,Math.ceil(filtered/24)),page=Math.min(pages,Math.max(1,Math.floor(Number(url.searchParams.get("page"))||1)));
 return {params,counts:snapshot.counts,facets:snapshot.facets,total:snapshot.products.length,filtered,pages,page,products:matching.slice((page-1)*24,page*24)};
}
