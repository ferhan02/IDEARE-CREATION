/* IDEARE Phase 4: shared numeric, escaping and identity helpers. Extracted from the audited implementation. */
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=(v,def=0)=>Number.isFinite(Number(v))?Number(v):def;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,n(v,min)));
const uuid=()=>crypto.randomUUID?crypto.randomUUID():`id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const deep=v=>JSON.parse(JSON.stringify(v));
const roomShapes={rectangle:'Rectangular',notch:'Notched',angled:'Angled',open:'Open plan',l_open:'L-shaped',u_open:'U-style open'};

export { safe, n, clamp, uuid, deep, roomShapes };
