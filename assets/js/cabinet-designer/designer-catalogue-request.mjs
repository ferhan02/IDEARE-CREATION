// Per-tab, bounded cache for public cabinet catalogues only. No persistent storage.
export function createCatalogueRequest(load,{ttl=60000,maxEntries=48,now=Date.now}={}){
 const entries=new Map(),pending=new Map();
 const publicPath=path=>path==="catalog.php"||/^materials\.php\?source=(?:topmix|dgtango|casero_stone_sintered|casero_stone_quartz)&q=[^&]*$/.test(path);
 return async function request(path,options={}){
  // Explicit options, authentication, customer design loads and writes bypass this cache.
  if(!publicPath(path)||Object.keys(options).length)return load(path,options);
  const cached=entries.get(path);
  if(cached&&cached.expires>now()){
   entries.delete(path);entries.set(path,cached);
   return JSON.parse(cached.json);
  }
  entries.delete(path);
  let task=pending.get(path);
  if(!task){
   task=Promise.resolve().then(()=>load(path,options)).then(data=>{
    const json=JSON.stringify(data);
    if(data?.ok===true){
     entries.set(path,{json,expires:now()+ttl});
     while(entries.size>maxEntries)entries.delete(entries.keys().next().value);
    }
    return json;
   }).finally(()=>pending.delete(path));
   pending.set(path,task);
  }
  // Independent copies prevent client-side mutations from changing cached catalogue data.
  return JSON.parse(await task);
 };
}
