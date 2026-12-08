/* IDEARE About Phase 3: passive navigation/gallery indicators and tiny photo
   parallax. Never mutate Our Story, scroll coordinates or Phase 2 animations. */
(() => {
  'use strict';
  const root=document.documentElement;
  const main=document.querySelector('main.ae-page');
  if(root.dataset.idearePage!=='about'||!main||main.dataset.aboutRefinement)return;
  main.dataset.aboutRefinement='phase3';
  const header=document.querySelector('.site-header');
  const nav=header?.querySelector('.ae-header-nav');
  const portfolio=main.querySelector(':scope > #portfolio');
  const photos=[main.querySelector(':scope > #about'),main.querySelector(':scope > #connect')].filter(Boolean);
  const depth=matchMedia('(min-width:1200px) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  let frame=0, gallery=null, indicator=null, thumb=null, galleryRO=null, observer=null, navRO=null;
  let activeLine=null, pageLine=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function decorative(className){const el=document.createElement('span');el.className=className;el.setAttribute('aria-hidden','true');return el;}
  if(nav){activeLine=decorative('ae-nav-active-line');pageLine=decorative('ae-nav-progress');nav.append(activeLine,pageLine);}
  function bindGallery(){
    const next=portfolio?.querySelector('.portfolio-viewport');
    if(next===gallery)return;
    gallery?.removeEventListener('scroll',schedule);galleryRO?.disconnect();indicator?.remove();
    gallery=next;indicator=thumb=null;
    const host=gallery?.closest('.portfolio-gallery');
    if(!host)return;
    indicator=decorative('ae-gallery-progress');thumb=decorative('ae-gallery-thumb');indicator.hidden=true;indicator.append(thumb);host.append(indicator);
    gallery.addEventListener('scroll',schedule,{passive:true});
    if(typeof ResizeObserver==='function'){
      galleryRO=new ResizeObserver(schedule);galleryRO.observe(gallery);
      const track=gallery.querySelector('.portfolio-track');if(track)galleryRO.observe(track);
    }
  }
  function draw(){
    frame=0;if(document.hidden)return;
    // Batch geometry reads, then update only decorative style properties.
    const h=header?.getBoundingClientRect().bottom||0;
    const view=Math.max(1,innerHeight-h);
    const mainRect=main.getBoundingClientRect();
    const start=mainRect.top+scrollY-h;
    const progress=clamp((scrollY-start)/Math.max(1,mainRect.height-view),0,1);
    const active=nav?.querySelector('a[aria-current="location"]');
    let navPos=null;
    if(active&&nav.clientWidth>=nav.scrollWidth-1){
      const a=active.getBoundingClientRect(),n=nav.getBoundingClientRect();
      navPos=[a.left-n.left+nav.scrollLeft+3,Math.max(0,a.width-6)];
    }
    const galleryValues=gallery&&indicator?[gallery.clientWidth,gallery.scrollWidth,gallery.scrollLeft]:null;
    const positions=photos.map(section=>{
      const rect=section.getBoundingClientRect();
      const visible=rect.bottom>h&&rect.top<innerHeight;
      const offset=depth.matches&&visible?clamp((h+view/2-(rect.top+rect.height/2))/Math.max(1,view)*10,-9,9):0;
      return [section,offset];
    });
    pageLine?.style.setProperty('--ae-page-progress',progress.toFixed(4));
    if(nav){
      nav.toggleAttribute('data-ae-refined-nav',!!navPos&&depth.matches);
      if(navPos){activeLine.style.setProperty('--ae-active-x',`${navPos[0]}px`);activeLine.style.setProperty('--ae-active-width',`${navPos[1]}px`);}
    }
    if(galleryValues){
      const [client,total,x]=galleryValues;const max=total-client;
      indicator.hidden=client<=0||max<2;
      if(!indicator.hidden){
        const fraction=clamp(client/total,.10,1);
        const offset=clamp(x/max,0,1)*(1-fraction)/fraction*100;
        thumb.style.setProperty('--ae-gallery-thumb',`${fraction*100}%`);
        thumb.style.setProperty('--ae-gallery-offset',`${offset}%`);
      }
    }
    for(const [section,offset] of positions)section.style.setProperty('--ae-depth-y',`${offset.toFixed(2)}px`);
  }
  function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);}
  function connect(){
    bindGallery();schedule();
    if(nav&&typeof MutationObserver==='function'){
      observer?.disconnect();observer=new MutationObserver(schedule);
      observer.observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
    }
    if(typeof ResizeObserver==='function'){
      navRO?.disconnect();navRO=new ResizeObserver(schedule);navRO.observe(main);if(header)navRO.observe(header);
    }
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  document.addEventListener('portfolio:ready',()=>{bindGallery();schedule();});
  document.fonts?.ready.then(schedule);
  if(depth.addEventListener)depth.addEventListener('change',schedule);else depth.addListener(schedule);
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;observer?.disconnect();navRO?.disconnect();galleryRO?.disconnect();});
  window.addEventListener('pageshow',e=>{if(e.persisted){gallery?.removeEventListener('scroll',schedule);gallery=null;connect();}});
  document.addEventListener('visibilitychange',schedule);
  connect();
})();
