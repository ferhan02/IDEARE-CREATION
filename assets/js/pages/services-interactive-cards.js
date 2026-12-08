/* IDEARE_SERVICES_PHASE3 — one native service detail dialog. No scroll handler,
   no changes to Phase 2 reveals or the shared design studio controller. */
(() => {
  'use strict';
  const main=document.querySelector('main.sp-four');
  if(document.documentElement.dataset.idearePage!=='services'||!main||main.dataset.spCardsReady) return;
  const grid=main.querySelector('#services-overview .service-story-grid');
  const dialog=main.querySelector('#sp-service-dialog');
  if(!grid||!dialog||typeof dialog.showModal!=='function'||getComputedStyle(main).getPropertyValue('--sp-cards-installed').trim()!=='1') return;
  const close=dialog.querySelector('.sp-detail-close');
  const title=dialog.querySelector('#sp-detail-title');
  const description=dialog.querySelector('#sp-detail-description');
  const topics=dialog.querySelector('.sp-detail-topics');
  const photo=dialog.querySelector('.sp-detail-photo img');
  const primary=dialog.querySelector('[data-sp-detail-primary]');
  const secondary=dialog.querySelector('[data-sp-detail-secondary]');
  if(![close,title,description,topics,photo,primary,secondary].every(Boolean))return;
  main.dataset.spCardsReady='true';
  const triggers=[...grid.querySelectorAll('a[data-sp-service]')];
  triggers.forEach(a=>{a.setAttribute('aria-haspopup','dialog');a.setAttribute('aria-controls',dialog.id);});
  let opener=null, backdropDown=false;
  const setLink=(anchor,label,href)=>{
    anchor.href=href;anchor.querySelector('[data-sp-detail-label]').textContent=label;
  };
  function show(trigger){
    let data;try{data=JSON.parse(trigger.dataset.spService);}catch(_){return false;}
    if(!data||typeof data.title!=='string'||typeof data.description!=='string'||!Array.isArray(data.topics))return false;
    const source=trigger.closest('.service-card')?.querySelector('.service-card-media img');
    if(!source)return false;
    title.textContent=data.title;description.textContent=data.description;
    topics.replaceChildren(...data.topics.map(topic=>{const li=document.createElement('li');li.textContent=topic;return li;}));
    photo.src=source.currentSrc||source.src;photo.alt=source.alt;
    setLink(primary,'Discuss this service',trigger.href);
    secondary.hidden=!(data.secondaryLabel&&data.secondaryUrl);
    if(!secondary.hidden)setLink(secondary,data.secondaryLabel,data.secondaryUrl);
    else secondary.removeAttribute('href');
    try{dialog.showModal();}catch(_){return false;}
    opener=trigger;dialog.scrollTop=0;close.focus({preventScroll:true});return true;
  }
  grid.addEventListener('click',event=>{
    const a=event.target.closest?.('a[data-sp-service]');
    if(!a||!grid.contains(a)||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    if(show(a))event.preventDefault();
  });
  close.addEventListener('click',()=>dialog.close());
  const outside=e=>{const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
  dialog.addEventListener('pointerdown',e=>{backdropDown=e.target===dialog&&outside(e);});
  dialog.addEventListener('pointercancel',()=>{backdropDown=false;});
  dialog.addEventListener('click',e=>{if(backdropDown&&e.target===dialog&&outside(e))dialog.close();backdropDown=false;});
  dialog.addEventListener('close',()=>{
    const target=opener;opener=null;backdropDown=false;
    if(target?.isConnected)target.focus({preventScroll:true});
  });
  window.addEventListener('pagehide',()=>{if(dialog.open)dialog.close();});
})();
