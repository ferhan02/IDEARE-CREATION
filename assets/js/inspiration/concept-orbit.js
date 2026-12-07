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
const cards=styles.map(s=>{const a=link('ci-orbit-card','',styleUrl(s.id));a.draggable=false;const face=el('span','ci-orbit-face'),im=el('span','ci-orbit-image'),info=el('span','ci-orbit-card-info');photo(im,s.cover,s.name);info.append(el('strong','',s.name),el('small','','Explore style ↗'));face.append(im,info);a.append(face);ring.append(a);return a;});
const n=cards.length,mod=x=>((x%n)+n)%n;let pos=0,target=0,last=0,until=performance.now()+1200,drag=null,blocked=false,playing=true,visible=true,width=0,cw=0,active=-1,raf=0;const pause=()=>{until=performance.now()+3200;wake();};
function size(){width=frame.clientWidth;cw=Math.min(310,width*(width<700?.70:.235));frame.style.setProperty('--ref-card-width',cw+'px');draw();}
function draw(){const compact=width<700,spacing=cw+Math.max(18,width*.025);cards.forEach((a,i)=>{let d=mod(i-pos+n/2)-n/2;const abs=Math.abs(d),x=d*spacing,scale=1-Math.min(abs,3)*.055;const show=abs<(compact?1.4:2.65);if(a.dataset.orbitShown!==String(show)){a.dataset.orbitShown=String(show);a.style.visibility=show?'visible':'hidden';a.style.pointerEvents=show?'auto':'none';a.tabIndex=show?0:-1;}if(!show)return;a.style.setProperty('opacity',String(Math.max(0,Math.min(1,(compact?1.4:2.65)-abs)*2)),'important');a.style.transform=`translate3d(calc(-50% + ${x}px),calc(-50% + ${Math.min(abs,3)*9}px),0) scale(${scale}) rotateY(${Math.max(-13,Math.min(13,-d*8))}deg)`;a.style.zIndex=String(20-Math.round(abs*4));});const i=mod(Math.round(pos));if(i!==active){active=i;title.textContent=styles[i].name;cards.forEach((a,j)=>j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));}}
/* IDEARE_PHASE3_OPTIMIZATION: stop the carousel clock while offscreen or idle. */
let wakeTimer=0;
function sleep(){if(raf)cancelAnimationFrame(raf);raf=0;clearTimeout(wakeTimer);wakeTimer=0;last=0;}
function wake(){clearTimeout(wakeTimer);wakeTimer=0;if(!visible||document.hidden||raf)return;raf=requestAnimationFrame(tick);}
function tick(t){raf=0;if(!visible||document.hidden){sleep();return;}const dt=last?Math.min(.05,(t-last)/1000):0;last=t;const auto=!drag&&playing&&!reduced.matches;if(auto&&t>until)target+=dt*.24;const delta=target-pos;if(Math.abs(delta)>.0001){pos+=reduced.matches?delta:delta*(1-Math.exp(-dt*13));draw();wake();return;}if(delta!==0){pos=target;draw();}if(auto&&t>=until){wake();return;}last=0;if(auto)wakeTimer=setTimeout(wake,Math.max(16,until-performance.now()+16));}
function step(d){target=Math.round(target)+d;pause();}buttons[0].onclick=()=>step(-1);buttons[1].onclick=()=>step(1);buttons[2].onclick=()=>{playing=!playing;buttons[2].textContent=playing?'Ⅱ':'▶';buttons[2].setAttribute('aria-label',playing?'Pause rotation':'Resume rotation');pause();};
// Native link/image drag prevention and carousel movement share one pointer owner.
frame.addEventListener('dragstart', e => e.preventDefault(), true);
frame.addEventListener('selectstart', e => e.preventDefault(), true);
frame.addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey) return;
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (!d) return;
  e.preventDefault(); e.stopPropagation();
  target += Math.sign(d) * Math.min(1, Math.max(.08, Math.abs(d) * (e.deltaMode === 1 ? 16 : 1) / 350));
  pause();
}, {passive:false});
frame.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.isPrimary === false || drag || e.target.closest?.('button')) return;
  blocked = false;
  drag = {id:e.pointerId, x:e.clientX, y:e.clientY, start:pos, moved:false, mouse:e.pointerType !== 'touch'};
  if (drag.mouse) frame.classList.add('ci-pointer-pressed');
  target = pos; pause();
});
window.addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy))) return;
  if (!drag.moved) {
    drag.moved = true;
    try { frame.setPointerCapture(e.pointerId); } catch (_) {}
    frame.classList.add('ci-dragging');
    if (drag.mouse) frame.classList.add('ci-pointer-dragging');
  }
  target = drag.start - dx / (cw + 20); pause();
});
function end(e) {
  if (!drag || drag.id !== e.pointerId) return;
  blocked = drag.moved;
  const id = drag.id;
  drag = null;
  frame.classList.remove('ci-dragging', 'ci-pointer-pressed', 'ci-pointer-dragging');
  if (blocked) target = Math.round(target);
  try { if (frame.hasPointerCapture(id)) frame.releasePointerCapture(id); } catch (_) {}
  pause();
}
frame.addEventListener('pointerup', end);
frame.addEventListener('pointercancel', end);
frame.addEventListener('lostpointercapture', end);
window.addEventListener('pointerup', end);
window.addEventListener('pointercancel', end);
window.addEventListener('blur', () => { if (drag) end({pointerId:drag.id}); });
frame.addEventListener('click', e => {
  if (blocked && e.detail !== 0) { e.preventDefault(); e.stopImmediatePropagation(); blocked = false; }
}, true);
frame.addEventListener('keydown', e => {
  if (e.key === 'Escape' && drag) { end({pointerId:drag.id}); return; }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
});
frame.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) pause(); });
// Fall back to native resize and keep the orbit usable without observer APIs.
if (typeof ResizeObserver === 'function') new ResizeObserver(size).observe(frame);
else window.addEventListener('resize',size,{passive:true});
if (typeof IntersectionObserver === 'function') new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)wake();else sleep();},{threshold:.05}).observe(frame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep();else wake();});
if (reduced.addEventListener) reduced.addEventListener('change',wake);
else if (reduced.addListener) reduced.addListener(wake);
size();wake();
}
function detail(styles){let current=styles.find(s=>s.id===new URLSearchParams(location.search).get('style'));if(!current){location.replace(url('index.php#inspiration'));return;}app.classList.add('ci-is-detail','ci-refined');let filter='All',page=0;const section=el('section','ci-detail'),wrap=el('div','ci-shell');section.append(wrap);app.replaceChildren(section);const dialog=el('dialog','ci-dialog');document.body.append(dialog);function open(item){dialog.replaceChildren();const collection=current.concepts.slice(),style=current.name;let index=Math.max(0,collection.indexOf(item));const inner=el('div','ci-dialog-inner'),close=el('button','ci-dialog-close','×'),media=el('div','ci-dialog-photo'),copy=el('div','ci-dialog-copy'),prev=el('button','ci-image-nav ci-image-prev','‹'),next=el('button','ci-image-nav ci-image-next','›');close.type=prev.type=next.type='button';close.setAttribute('aria-label','Close');prev.setAttribute('aria-label','Previous image');next.setAttribute('aria-label','Next image');prev.hidden=next.hidden=collection.length<2;close.onclick=()=>dialog.close();const move=d=>{if(collection.length<2)return;index=(index+d+collection.length)%collection.length;paintImage();};prev.onclick=()=>move(-1);next.onclick=()=>move(1);function paintImage(){const entry=collection[index];media.querySelector('img')?.remove();photo(media,entry.src,entry.title);copy.replaceChildren(el('p','ci-dialog-kicker',style+' / '+entry.room),el('h2','',entry.title),link('ci-detail-consult','Discuss this concept on WhatsApp ↗',inspirationContact(style,entry.title)));dialog.setAttribute('aria-label',entry.title);}media.append(prev,next);inner.append(close,media,copy);dialog.append(inner);dialog.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}};paintImage();dialog.showModal();}dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
function render(){document.title=current.name+' | Interior Inspirations | IDEARE Creation';wrap.replaceChildren();const nav=el('nav','ci-detail-nav');nav.append(link('ci-back','← ALL DESIGN STYLES',url('index.php#inspiration')),el('span','ci-detail-mast-label','IDEARE / INTERIOR INSPIRATIONS'));const header=el('header','ci-detail-heading'),copy=el('div');copy.append(el('p','ci-detail-eyebrow','DESIGN DIRECTION'),el('h1','',current.name),el('p','ci-detail-description',current.description));header.append(copy);const tabs=el('nav','ci-style-tabs');tabs.setAttribute('aria-label','Design styles');styles.forEach(s=>{const a=link('ci-style-tab'+(s===current?' ci-selected':''),s.name,styleUrl(s.id));if(s===current)a.setAttribute('aria-current','page');a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();current=s;filter='All';page=0;history.pushState({},'',styleUrl(s.id));render();};tabs.append(a);});const bar=el('div','ci-gallery-bar'),filters=el('div','ci-room-filters');['All','Living Room','Bedroom','Kitchen',...(current.concepts.some(c=>c.room==='Other')?['Other']:[])].forEach(r=>{const b=el('button','ci-room-chip'+(filter===r?' ci-selected':''),r==='All'?'All rooms':r);b.type='button';b.setAttribute('aria-pressed',String(filter===r));b.onclick=()=>{filter=r;page=0;render();};filters.append(b);});const items=current.concepts.filter(c=>filter==='All'||c.room===filter),grid=el('div','ci-detail-grid');bar.append(filters);items.slice(page*3,page*3+3).forEach(item=>{const card=el('button','ci-concept-card'),media=el('span','ci-concept-photo'),info=el('span','ci-concept-overlay');card.type='button';photo(media,item.src,item.title);info.append(el('small','',item.room),el('strong','',item.title),el('span','ci-concept-view','VIEW CONCEPT ↗'));card.append(media,info);card.onclick=()=>open(item);grid.append(card);});if(!items.length)grid.append(el('p','ci-no-results','New concepts are coming soon. Explore another design direction.'));const bottom=el('div','ci-detail-bottom'),message=el('div','ci-refined-message');message.append(el('strong','','Inspired by this style?'),el('p','','Bring this design direction to life with a space tailored to you.'));bottom.append(message);if(items.length>3){const pager=el('div','ci-refined-pager');for(const [label,d] of [['←',-1],['→',1]]){const b=el('button','ci-room-chip',label);b.disabled=page+d<0||page+d>=Math.ceil(items.length/3);b.onclick=()=>{page+=d;render();};pager.append(b);}bottom.append(pager);}bottom.append(link('ci-refined-cta','Discuss your project on WhatsApp ↗',inspirationContact(current.name)));wrap.append(nav,header,tabs,bar,grid,bottom);fit();}
function fit(){const top=app.getBoundingClientRect().top+window.scrollY;app.style.setProperty('--ref-top',Math.max(0,top)+'px');}window.addEventListener('resize',fit);window.addEventListener('popstate',()=>{current=styles.find(s=>s.id===new URLSearchParams(location.search).get('style'))||current;filter='All';page=0;render();});render();}
fetch(url('api/concepts.php'),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(data=>{const styles=data.styles;if(!Array.isArray(styles)||!styles.length)throw Error('No styles');if(home){const available=styles.filter(s=>s.cover);if(available.length)landing(available);}else detail(styles);}).catch(e=>{console.warn('Interior Inspirations',e);if(app)app.textContent='Unable to load inspiration collections. Please refresh.';});
})();
