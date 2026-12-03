// IDEARE_VIEWPORT_SLIDING_20261203 — shared fullscreen and camera controls.
const ICONS={
 fullscreen:'<path d="M13 4h7v7m0-7-9 9"/><path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>',
 exit:'<path d="M20 4l-9 9m0-7v7h7"/><path d="M20 15v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3"/>',
 center:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>'
};
const svg=key=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg>`;
export function mountViewportControls(host,{recenter,zoomIn,zoomOut,legacy=[]}={}){
 if(!host||host.querySelector('.ideare-viewport-controls'))return;
 const rail=document.createElement('div');rail.className='ideare-viewport-controls';rail.setAttribute('role','group');rail.setAttribute('aria-label','Viewport camera controls');
 const button=(key,label,callback)=>{const b=document.createElement('button');b.type='button';b.innerHTML=svg(key);b.title=label;b.setAttribute('aria-label',label);b.addEventListener('click',e=>{e.stopPropagation();callback();});return b;};
 let fallback=false,busy=false;
 const current=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const active=()=>fallback||current()===host;
 const sync=()=>{const on=active();full.innerHTML=svg(on?'exit':'fullscreen');full.title=on?'Exit fullscreen':'Enter fullscreen';full.setAttribute('aria-label',full.title);full.setAttribute('aria-pressed',String(on));};
 const setFallback=on=>{fallback=on;host.classList.toggle('ideare-viewport-fullscreen',on);document.documentElement.classList.toggle('ideare-viewport-lock',on);sync();};
 async function toggle(){
  if(busy)return;busy=true;
  try{
   if(fallback){setFallback(false);return;}
   if(current()===host){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);return;}
   if(current())return;
   const request=host.requestFullscreen||host.webkitRequestFullscreen;
   if(request){try{await request.call(host);if(current()===host)return;if(document.fullscreenEnabled||document.webkitFullscreenEnabled)return;}catch(_){/* Browser blocks native fullscreen: use an in-page expanded preview. */}}
   setFallback(true);
  }finally{busy=false;sync();}
 }
 const full=button('fullscreen','Enter fullscreen',toggle);rail.append(full,button('center','Recenter camera',()=>recenter?.()));
 const pair=document.createElement('div');pair.className='ideare-zoom-pair';pair.append(button('plus','Zoom in',()=>zoomIn?.()),button('minus','Zoom out',()=>zoomOut?.()));rail.append(pair);
 // The rail never forwards pointer gestures to drawing, selection, or orbit handlers.
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','dblclick','contextmenu','wheel'])rail.addEventListener(type,e=>{e.stopPropagation();if(type==='contextmenu'||type==='wheel')e.preventDefault();},{passive:false});
 host.append(rail);for(const selector of legacy){const el=host.querySelector(selector);if(el){el.classList.add('ideare-viewport-legacy');el.hidden=true;}}
 document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback){e.preventDefault();e.stopImmediatePropagation();setFallback(false);full.focus();}},true);
 // If the user changes editor phase while expanded, release the in-page fallback.
 const editor=host.closest('#hc,#id3-app');if(editor&&typeof MutationObserver==='function')new MutationObserver(()=>{if(fallback)setFallback(false);}).observe(editor,{attributes:true,attributeFilter:['data-stage','data-studio-step']});
 sync();
}
