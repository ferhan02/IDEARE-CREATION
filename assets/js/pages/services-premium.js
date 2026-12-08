(() => {
 const page=document.querySelector('.sp-page'); if(!page || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('sp-visible',e.isIntersecting)),{threshold:0.04});
 page.querySelectorAll('[data-sp-reveal], .service-story-header, .sx-showcase-heading, .sx-guidance-inner > header').forEach(el=>{el.setAttribute('data-sp-reveal','');el.classList.add('sp-armed');observer.observe(el);});
})();
