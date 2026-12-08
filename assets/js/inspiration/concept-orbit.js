(() => {
'use strict';
const script=document.currentScript, app=document.getElementById('ci-app'), home=document.documentElement.dataset.idearePage==='home';
if(!script?.src||(!home&&!app))return;
if(home && /Firefox\//i.test(navigator.userAgent)) document.documentElement.classList.add('ci-is-firefox');
const root=new URL('../../../',script.src), url=p=>new URL(p,root).href;
const css=document.createElement('link');css.rel='stylesheet';css.href=url('assets/css/inspiration/inspiration-refined.css');document.head.append(css);
const el=(tag,cls='',txt)=>{const n=document.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const link=(cls,txt,href)=>{const n=el('a',cls,txt);n.href=href;return n;};
const styleUrl=id=>url('pages/inspiration.php?style='+encodeURIComponent(id));
const inspirationContact=(s,c='')=>'https://wa.me/60122267004?text='+encodeURIComponent('Hi IDEARE! I would like to discuss an interior design project.'+(s?'\nStyle: '+s:'')+(c?'\nConcept: '+c:''));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function photo(host,src,alt){if(!src)return;const img=el('img');img.src=url(src);img.alt=alt;img.draggable=false;img.decoding='async';host.append(img);img.addEventListener('error',()=>img.remove(),{once:true});}
function landing(styles){let mount=document.getElementById('inspiration');if(!mount){mount=el('section');mount.id='inspiration';document.getElementById('portfolio')?.after(mount);if(!mount.isConnected){const closing=document.getElementById('home-connect');if(closing?.parentElement?.matches('main'))closing.before(mount);else document.querySelector('main')?.append(mount);}}mount.className='home-section ci-home-section ci-refined';mount.innerHTML=`<section class="ci-landing ci-home-landing"><div class="ci-shell"><div class="ci-masthead"><span>IDEARE / INTERIOR INSPIRATIONS</span><span>EXPLORE YOUR STYLE</span></div><header class="ci-heading"><div><p class="ci-kicker">DESIGN DIRECTIONS</p><h2>A space that feels <em>like you.</em></h2></div><p>Discover interiors that reflect your personality and the way you live.</p></header><div class="ci-orbit-area"><div class="ci-orbit-frame" tabindex="0" role="region" aria-label="Interior styles carousel"><div class="ci-orbit-ring"></div></div><div class="ci-orbit-controls"><div class="ci-active-meta"><strong class="ci-active-title"></strong><span class="ci-active-subtitle">SELECT A STYLE TO EXPLORE</span></div><div class="ci-control-right"><span class="ci-wheel-hint">DRAG / SCROLL TO EXPLORE</span><button class="ci-arrow" type="button" aria-label="Previous">←</button><button class="ci-arrow" type="button" aria-label="Next">→</button><button class="ci-arrow ci-play" type="button" aria-label="Pause rotation">Ⅱ</button></div></div></div></div></section>`;
const frame=mount.querySelector('.ci-orbit-frame'),ring=mount.querySelector('.ci-orbit-ring'),title=mount.querySelector('.ci-active-title'),buttons=mount.querySelectorAll('.ci-arrow');
const cards=styles.map(s=>{const a=link('ci-orbit-card','',styleUrl(s.id));a.draggable=false;const face=el('span','ci-orbit-face'),im=el('span','ci-orbit-image'),info=el('span','ci-orbit-card-info');if(s.cover){const img=el('img');img.alt=s.name;img.draggable=false;img.decoding='async';img.dataset.orbitSrc=url(s.cover);img.addEventListener('error',()=>img.remove(),{once:true});im.append(img);}info.append(el('strong','',s.name),el('small','','Explore style ↗'));face.append(im,info);a.append(face);ring.append(a);return a;});
/* IDEARE PREMIUM PHASE 5 — single homepage orbit controller. */
mount.classList.add('ci-premium-orbit');
const n=cards.length, mod=x=>((x%n)+n)%n, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const isFirefox=document.documentElement.classList.contains('ci-is-firefox');
const ambient={
  'contemporary-luxury':'151,108,76','japandi':'161,127,88','mid-century-modern':'154,91,57',
  'modern-classic':'166,135,106','modern-contemporary':'135,113,98','modern-farmhouse':'159,123,83',
  'modern-industrial':'106,119,120','modern-luxury':'175,128,74','modern-minimalist':'151,145,132',
  'modern-tropical':'105,132,93','muji':'166,140,105','organic-modern':'126,139,101',
  'scandinavian':'157,151,137','wabi-sabi':'146,115,88'
};
/* IDEARE_ORBIT_QUICK_RESUME_20261208 */
const resumeDelay=450, viewDelay=300, wheelIdleDelay=120;
let pos=0,target=0,last=0,until=performance.now()+viewDelay,drag=null,blocked=false;
let playing=true,visible=typeof IntersectionObserver!=='function',suspended=false;
let width=0,cw=0,spacing=1,active=-1,raf=0,wakeTimer=0,wheelTimer=0,dirty=true,wheelBase=null,wheelSum=0;
const images=cards.map(a=>a.querySelector('.ci-orbit-image img'));
const titleHint=mount.querySelector('.ci-wheel-hint');
let keyboardFocus=false;
const canAuto=()=>n>1&&playing&&!reduced.matches&&!drag&&!keyboardFocus;
// Only request covers near the visible orbit. Keep decoded covers for revisits.
function loadCover(i){
  const img=images[i];
  if(!img||!img.dataset.orbitSrc)return;
  img.src=img.dataset.orbitSrc;
  delete img.dataset.orbitSrc;
}
const now=()=>performance.now();
function cancelWheel(){clearTimeout(wheelTimer);wheelTimer=0;wheelBase=null;wheelSum=0;}
function sleep(){if(raf)cancelAnimationFrame(raf);raf=0;clearTimeout(wakeTimer);wakeTimer=0;last=0;frame.removeAttribute('data-orbit-moving');}
function wake(){clearTimeout(wakeTimer);wakeTimer=0;if(!visible||document.hidden||suspended||raf)return;raf=requestAnimationFrame(tick);}
function pause(ms=resumeDelay){until=now()+ms;wake();}
function updatePlay(){const enabled=n>1&&!reduced.matches;buttons[0].disabled=buttons[1].disabled=n<2;buttons[2].disabled=!enabled;buttons[2].textContent=enabled&&playing?'Ⅱ':'▶';buttons[2].setAttribute('aria-label',!enabled?'Automatic rotation unavailable':playing?'Pause rotation':'Resume rotation');}
function size(){
  width=frame.clientWidth;
  if(width<=0)return;
  const compact=width<700;
  cw=Math.min(310,width*(compact?.66:.23));
  spacing=cw+Math.max(compact?18:25,width*.025);
  const height=Math.min(350,Math.max(100,frame.clientHeight-34),cw*1.29);
  frame.style.setProperty('--ref-card-width',cw.toFixed(2)+'px');
  frame.style.setProperty('--p5-card-height',height.toFixed(2)+'px');
  dirty=true;draw();wake();
}
function draw(){
  if(!width)return;
  dirty=false;
  const compact=width<700;
  const index=mod(Math.round(pos));
  cards.forEach((a,i)=>{
    const d=mod(i-pos+n/2)-n/2, abs=Math.abs(d), x=d*spacing;
    const edge=width/2+cw/2-Math.abs(x);
    const alpha=clamp(edge/(cw*.44),0,1)*(1-Math.min(abs*.075,.22));
    const show=edge>0&&abs<(compact?1.65:3.1);
    if(visible&&!document.hidden&&!suspended&&abs<(compact?2.1:3.5))loadCover(i);
    if(a.dataset.orbitShown!==String(show)){
      a.dataset.orbitShown=String(show);
      a.style.visibility=show?'visible':'hidden';
      a.setAttribute('aria-hidden',String(!show));
    }
    const interactive=show&&alpha>.17;
    if(a.dataset.orbitInteractive!==String(interactive)){a.dataset.orbitInteractive=String(interactive);a.style.setProperty('pointer-events',interactive?'auto':'none','important');}
    // A single tab stop on the current card; side cards remain clickable.
    const tab=show&&i===index?0:-1;if(a.tabIndex!==tab)a.tabIndex=tab;
    if(!show)return;
    const scale=1-Math.min(abs,3)*(compact?.07:.085);
    const y=Math.min(30,Math.pow(abs,1.45)*(compact?7:10));
    const yaw=clamp(-d*(compact?9:13),-28,28);
    const roll=clamp(d*1.5,-4,4);
    a.style.setProperty('opacity',alpha.toFixed(3),'important');
    a.style.setProperty('z-index',String(100-Math.round(abs*20)),'important');
    a.style.transform=`translate3d(calc(-50% + ${x.toFixed(2)}px),calc(-50% + ${y.toFixed(2)}px),0) perspective(1000px) rotateY(${yaw.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    if(!compact&&!isFirefox&&!reduced.matches){
      const img=images[i];
      if(img)img.style.setProperty('transform',`translateX(${clamp(-d*2.5,-5,5).toFixed(2)}px) scale(1.045)`,'important');
    }else{
      const img=images[i];
      if(img&&img.style.transform)img.style.removeProperty('transform');
    }
  });
  if(index!==active){
    active=index;title.textContent=styles[index].name;
    cards.forEach((a,j)=>j===index?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    frame.style.setProperty('--p5-ambient',`rgba(${ambient[styles[index].id]||'151,118,86'},.19)`);
    // Replay only the title's short fade, not its surrounding layout.
    if(visible&&!document.hidden&&!suspended&&!reduced.matches&&typeof title.animate==='function'){
      title.getAnimations?.().forEach(a=>a.cancel());
      title.animate([{opacity:.38,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.22,.8,.22,1)'});
    }
  }
}
function tick(t){
  raf=0;
  if(!visible||document.hidden||suspended){sleep();return;}
  const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
  const auto=canAuto()&&t>=until;
  if(auto)target+=dt*.18;
  if(drag||reduced.matches){if(pos!==target){pos=target;dirty=true;}}
  else if(Math.abs(target-pos)>.001){pos+=(target-pos)*(1-Math.exp(-dt*12));dirty=true;}
  else if(pos!==target){pos=target;dirty=true;}
  // Keep the circular coordinates bounded during long autoplay sessions.
  if(!drag&&Math.abs(pos)>n*100){const shift=Math.trunc(pos/n)*n;pos-=shift;target-=shift;}
  if(dirty)draw();
  const moving=auto||target!==pos;
  frame.toggleAttribute('data-orbit-moving',moving||Boolean(drag?.moved));
  if(moving){wake();return;}
  last=0;
  if(canAuto())wakeTimer=setTimeout(wake,Math.max(16,until-now()+16));
}
function settle(){cancelWheel();target=Math.round(target);pause();}
function step(d){if(n<2)return;cancelWheel();target=Math.round(target)+d;pause();}
buttons[0].onclick=()=>step(-1);buttons[1].onclick=()=>step(1);
buttons[2].onclick=()=>{if(reduced.matches||n<2)return;playing=!playing;updatePlay();settle();};
frame.addEventListener('dragstart',e=>e.preventDefault(),true);
frame.addEventListener('selectstart',e=>e.preventDefault(),true);
frame.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||n<2||drag)return;
  const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(!d)return;
  e.preventDefault();e.stopPropagation();
  // Wheel input is a pointer interaction, not a keyboard reading session.
  keyboardFocus=false;
  const pixels=d*(e.deltaMode===1?16:e.deltaMode===2?width:1);
  if(wheelBase===null){wheelBase=Math.round(target);wheelSum=0;}
  const increment=clamp(pixels/(spacing*1.18),-1.1,1.1);
  wheelSum+=increment;target+=increment;
  clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{
    if(Math.round(target)===wheelBase&&Math.abs(wheelSum)>.12)target=wheelBase+Math.sign(wheelSum);
    settle();
  },wheelIdleDelay);pause();
},{passive:false});
frame.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.isPrimary===false||drag||e.target.closest?.('button')||n<2)return;
  cancelWheel();blocked=false;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,moved:false,lastX:e.clientX,lastT:now(),velocity:0};
  if(e.pointerType!=='touch')frame.classList.add('ci-pointer-pressed');
  target=pos;pause();
});
window.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,t=now();
  if(!drag.moved&&(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy)))return;
  if(!drag.moved){drag.moved=true;if(cards.includes(document.activeElement))frame.focus({preventScroll:true});try{frame.setPointerCapture(e.pointerId);}catch(_){}frame.classList.add('ci-dragging','ci-pointer-dragging');if(titleHint)titleHint.textContent='DRAG TO EXPLORE';}
  const elapsed=t-drag.lastT;
  if(elapsed>0){const v=clamp(-(e.clientX-drag.lastX)/spacing/(elapsed/1000),-8,8);drag.velocity=elapsed>100?v:drag.velocity*.25+v*.75;}
  drag.lastT=t;drag.lastX=e.clientX;
  // Direct one-to-one manipulation while held, no easing lag behind the hand.
  target=drag.start-dx/spacing;dirty=true;pause();
});
function end(e,cancelled=false){
  if(!drag||drag.id!==e.pointerId)return;
  const state=drag;drag=null;blocked=state.moved;
  frame.classList.remove('ci-dragging','ci-pointer-pressed','ci-pointer-dragging');
  if(titleHint)titleHint.textContent='DRAG / SCROLL TO EXPLORE';
  if(state.moved){
    pos=target;dirty=true;
    const momentum=!cancelled&&!reduced.matches&&now()-state.lastT<100?clamp(state.velocity*.18,-1.15,1.15):0;
    target=Math.round(pos+momentum);
  }else target=Math.round(pos);
  try{if(frame.hasPointerCapture(state.id))frame.releasePointerCapture(state.id);}catch(_){}
  pause();
}
const cancel=e=>end(e,true);
frame.addEventListener('pointerup',end);frame.addEventListener('pointercancel',cancel);
frame.addEventListener('lostpointercapture',cancel);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',cancel);
window.addEventListener('blur',()=>{if(drag)cancel({pointerId:drag.id});});
frame.addEventListener('click',e=>{
  if(blocked&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();blocked=false;}
},true);
frame.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&drag){cancel({pointerId:drag.id});return;}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(e.target!==frame)frame.focus({preventScroll:true});step(e.key==='ArrowLeft'?-1:1);}
});
mount.addEventListener('focusin',e=>{
  keyboardFocus=!drag&&e.target.matches(':focus-visible');
  if(!drag&&keyboardFocus){target=Math.round(pos);pause();}
});
mount.addEventListener('focusout',e=>{keyboardFocus=Boolean(e.relatedTarget&&mount.contains(e.relatedTarget)&&e.relatedTarget.matches(':focus-visible'));pause();});
mount.addEventListener('keydown',e=>{if(e.key==='Tab')return;keyboardFocus=true;pause();});
mount.addEventListener('pointerdown',()=>{keyboardFocus=false;},{capture:true,passive:true});
function stopOffscreen(){if(drag)cancel({pointerId:drag.id});cancelWheel();target=Math.round(target);pos=target;dirty=true;title.getAnimations?.().forEach(a=>a.cancel());sleep();}
if(typeof ResizeObserver==='function')new ResizeObserver(size).observe(frame);
else window.addEventListener('resize',size,{passive:true});
if(typeof IntersectionObserver==='function')new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){dirty=true;pause(viewDelay);}else stopOffscreen();},{threshold:0}).observe(frame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopOffscreen();else {dirty=true;pause(viewDelay);}});
window.addEventListener('pagehide',()=>{suspended=true;stopOffscreen();});
window.addEventListener('pageshow',()=>{suspended=false;size();pause(viewDelay);});
function motionChanged(){if(drag)cancel({pointerId:drag.id});cancelWheel();target=Math.round(pos);if(reduced.matches){pos=target;title.getAnimations?.().forEach(a=>a.cancel());}dirty=true;updatePlay();pause();}
if(reduced.addEventListener)reduced.addEventListener('change',motionChanged);else if(reduced.addListener)reduced.addListener(motionChanged);
updatePlay();size();wake();
}
function detail(styles){let current=styles.find(s=>s.id===new URLSearchParams(location.search).get('style'));if(!current){location.replace(url('index.php#inspiration'));return;}app.classList.add('ci-is-detail','ci-refined');let filter='All',page=0;const section=el('section','ci-detail'),wrap=el('div','ci-shell');section.append(wrap);app.replaceChildren(section);const dialog=el('dialog','ci-dialog');document.body.append(dialog);function open(item){dialog.replaceChildren();const collection=current.concepts.slice(),style=current.name;let index=Math.max(0,collection.indexOf(item));const inner=el('div','ci-dialog-inner'),close=el('button','ci-dialog-close','×'),media=el('div','ci-dialog-photo'),copy=el('div','ci-dialog-copy'),prev=el('button','ci-image-nav ci-image-prev','‹'),next=el('button','ci-image-nav ci-image-next','›');close.type=prev.type=next.type='button';close.setAttribute('aria-label','Close');prev.setAttribute('aria-label','Previous image');next.setAttribute('aria-label','Next image');prev.hidden=next.hidden=collection.length<2;close.onclick=()=>dialog.close();const move=d=>{if(collection.length<2)return;index=(index+d+collection.length)%collection.length;paintImage();};prev.onclick=()=>move(-1);next.onclick=()=>move(1);function paintImage(){const entry=collection[index];media.querySelector('img')?.remove();photo(media,entry.src,entry.title);copy.replaceChildren(el('p','ci-dialog-kicker',style+' / '+entry.room),el('h2','',entry.title),link('ci-detail-consult','Discuss this concept on WhatsApp ↗',inspirationContact(style,entry.title)));dialog.setAttribute('aria-label',entry.title);}media.append(prev,next);inner.append(close,media,copy);dialog.append(inner);dialog.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}};paintImage();dialog.showModal();}dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
function render(){document.title=current.name+' | Interior Inspirations | IDEARE Creation';wrap.replaceChildren();const nav=el('nav','ci-detail-nav');nav.append(link('ci-back','← ALL DESIGN STYLES',url('index.php#inspiration')),el('span','ci-detail-mast-label','IDEARE / INTERIOR INSPIRATIONS'));const header=el('header','ci-detail-heading'),copy=el('div');copy.append(el('p','ci-detail-eyebrow','DESIGN DIRECTION'),el('h1','',current.name),el('p','ci-detail-description',current.description));header.append(copy);const tabs=el('nav','ci-style-tabs');tabs.setAttribute('aria-label','Design styles');styles.forEach(s=>{const a=link('ci-style-tab'+(s===current?' ci-selected':''),s.name,styleUrl(s.id));if(s===current)a.setAttribute('aria-current','page');a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();current=s;filter='All';page=0;history.pushState({},'',styleUrl(s.id));render();};tabs.append(a);});const bar=el('div','ci-gallery-bar'),filters=el('div','ci-room-filters');['All','Living Room','Bedroom','Kitchen',...(current.concepts.some(c=>c.room==='Other')?['Other']:[])].forEach(r=>{const b=el('button','ci-room-chip'+(filter===r?' ci-selected':''),r==='All'?'All rooms':r);b.type='button';b.setAttribute('aria-pressed',String(filter===r));b.onclick=()=>{filter=r;page=0;render();};filters.append(b);});const items=current.concepts.filter(c=>filter==='All'||c.room===filter),grid=el('div','ci-detail-grid');bar.append(filters);items.slice(page*3,page*3+3).forEach(item=>{const card=el('button','ci-concept-card'),media=el('span','ci-concept-photo'),info=el('span','ci-concept-overlay');card.type='button';photo(media,item.src,item.title);info.append(el('small','',item.room),el('strong','',item.title),el('span','ci-concept-view','VIEW CONCEPT ↗'));card.append(media,info);card.onclick=()=>open(item);grid.append(card);});if(!items.length)grid.append(el('p','ci-no-results','New concepts are coming soon. Explore another design direction.'));const bottom=el('div','ci-detail-bottom'),message=el('div','ci-refined-message');message.append(el('strong','','Inspired by this style?'),el('p','','Bring this design direction to life with a space tailored to you.'));bottom.append(message);if(items.length>3){const pager=el('div','ci-refined-pager');for(const [label,d] of [['←',-1],['→',1]]){const b=el('button','ci-room-chip',label);b.disabled=page+d<0||page+d>=Math.ceil(items.length/3);b.onclick=()=>{page+=d;render();};pager.append(b);}bottom.append(pager);}bottom.append(link('ci-refined-cta','Discuss your project on WhatsApp ↗',inspirationContact(current.name)));wrap.append(nav,header,tabs,bar,grid,bottom);fit();}
function fit(){const top=app.getBoundingClientRect().top+window.scrollY;app.style.setProperty('--ref-top',Math.max(0,top)+'px');}window.addEventListener('resize',fit);window.addEventListener('popstate',()=>{current=styles.find(s=>s.id===new URLSearchParams(location.search).get('style'))||current;filter='All';page=0;render();});render();}
fetch(url('api/concepts.php'),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(data=>{const styles=data.styles;if(!Array.isArray(styles)||!styles.length)throw Error('No styles');if(home){const available=styles.filter(s=>s.cover);if(available.length)landing(available);}else detail(styles);}).catch(e=>{console.warn('Interior Inspirations',e);if(app)app.textContent='Unable to load inspiration collections. Please refresh.';});
})();
