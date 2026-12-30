/* =====================================================================
   New Krishna Dry Fruits and More — Reusable Motion & Micro-Interaction
   Engine (60 FPS GPU-composited, accessible, zero CDN dependency)
   ===================================================================== */
(()=>{
 const root=document.documentElement;
 const calm=matchMedia("(prefers-reduced-motion: reduce)");
 const finePtr=matchMedia("(pointer: fine)");
 let currentCfg={...(window.NK_ANIM_DEFAULTS||{})};
 let rafId=null;
 let heroMouseBound=false;

 const canAnimate=()=>!root.classList.contains("no-animations")&&!calm.matches;
 const canParallax=()=>canAnimate()&&!root.classList.contains("no-parallax")&&window.innerWidth>640;
 const canHover=()=>canAnimate()&&!root.classList.contains("no-hover-anim")&&finePtr.matches;
 const canTransition=()=>canAnimate()&&!root.classList.contains("no-transitions");

 window.animOn=canAnimate;
 window.viewChange=fn=>canTransition()&&document.startViewTransition?document.startViewTransition(fn):fn();

 /* 1. Word-by-word masked reveal for Hero Heading */
 function splitHeroWords(){
  const h1=document.querySelector(".hero h1");
  if(!h1||h1.dataset.split)return;
  h1.dataset.split="1";
  let idx=0;
  const wrapWords=node=>{
   if(node.nodeType===Node.TEXT_NODE){
    const parts=node.textContent.split(/(\s+)/);
    const frag=document.createDocumentFragment();
    parts.forEach(part=>{
     if(!part)return;
     if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));return}
     const outer=document.createElement("span");
     outer.className="word-mask";
     const inner=document.createElement("span");
     inner.className="word-inner";
     inner.style.setProperty("--w",String(idx++));
     inner.textContent=part;
     outer.appendChild(inner);
     frag.appendChild(outer);
    });
    return frag;
   }
   if(node.nodeType===Node.ELEMENT_NODE){
    const clone=node.cloneNode(false);
    node.childNodes.forEach(ch=>clone.appendChild(wrapWords(ch)));
    return clone;
   }
   return node.cloneNode(true);
  };
  const frag=document.createDocumentFragment();
  h1.childNodes.forEach(ch=>frag.appendChild(wrapWords(ch)));
  h1.innerHTML="";
  h1.appendChild(frag);
 }

 /* 2. Scroll handler: header shrink, progress bar, parallax */
 function onScroll(){
  const y=window.scrollY||0;
  const header=document.querySelector(".site-header");
  if(header)header.classList.toggle("shrink",y>60);

  const prog=document.getElementById("progress");
  if(prog){
   const max=document.documentElement.scrollHeight-window.innerHeight;
   prog.style.transform=`scaleX(${max>0?Math.min(1,y/max):0})`;
  }

  const topBtn=document.getElementById("backToTop");
  if(topBtn)topBtn.classList.toggle("show",y>420);

  if(rafId)return;
  rafId=requestAnimationFrame(()=>{
   rafId=null;
   updateParallax(y);
  });
 }

 function updateParallax(y){
  const heroItems=document.querySelectorAll(".hero-gold-panel,.floating-note,.hero-spark");
  if(!canParallax()){
   heroItems.forEach(el=>el.style.removeProperty("translate"));
   document.querySelectorAll(".special-image img,.about-photo img").forEach(el=>el.style.removeProperty("--py"));
   return;
  }
  const factor=window.innerWidth>900?1:0.5;
  if(y<950){
   heroItems.forEach((el,i)=>{
    const mult=i===0?0.12*factor:-0.09*factor;
    el.style.translate=`0 ${(y*mult).toFixed(1)}px`;
   });
  }
  document.querySelectorAll(".special-image img,.about-photo img").forEach(img=>{
   const rect=img.parentElement.getBoundingClientRect();
   if(rect.bottom<-100||rect.top>window.innerHeight+100)return;
   const center=(rect.top+rect.height/2)-window.innerHeight/2;
   const offset=Math.max(-24,Math.min(24,-center*0.045*factor));
   img.style.setProperty("--py",`${offset.toFixed(1)}px`);
  });
 }

 /* 3. Subtle mouse-based interaction on Hero Art (desktop only) */
 function initHeroMouse(){
  if(heroMouseBound)return;
  const hero=document.querySelector(".hero");
  const art=document.querySelector(".hero-art");
  if(!hero||!art)return;
  heroMouseBound=true;
  hero.addEventListener("pointermove",e=>{
   if(!canHover()||!canParallax())return;
   const r=hero.getBoundingClientRect();
   const dx=((e.clientX-r.left)/r.width-0.5)*14;
   const dy=((e.clientY-r.top)/r.height-0.5)*10;
   art.style.setProperty("--mx",`${dx.toFixed(1)}px`);
   art.style.setProperty("--my",`${dy.toFixed(1)}px`);
  },{passive:true});
  hero.addEventListener("pointerleave",()=>{
   art.style.setProperty("--mx","0px");
   art.style.setProperty("--my","0px");
  },{passive:true});
 }

 /* 4. Magnetic button micro-interaction (desktop only) */
 function initMagnetic(){
  document.querySelectorAll(".hero-actions .button,.nav-button,.contact-buttons .button").forEach(btn=>{
   if(btn.dataset.mag)return;
   btn.dataset.mag="1";
   btn.addEventListener("pointermove",e=>{
    if(!canHover())return;
    const r=btn.getBoundingClientRect();
    const dx=((e.clientX-r.left)-r.width/2)*0.16;
    const dy=((e.clientY-r.top)-r.height/2)*0.18;
    btn.style.setProperty("--mag-x",`${dx.toFixed(1)}px`);
    btn.style.setProperty("--mag-y",`${dy.toFixed(1)}px`);
   });
   btn.addEventListener("pointerleave",()=>{
    btn.style.setProperty("--mag-x","0px");
    btn.style.setProperty("--mag-y","0px");
   });
  });
 }

 /* 5. Subtle 3D tilt on product cards (desktop only) */
 function initTilt(){
  const grid=document.getElementById("productGrid");
  if(!grid||grid.dataset.tiltBound)return;
  grid.dataset.tiltBound="1";
  grid.addEventListener("pointermove",e=>{
   if(!canHover())return;
   const card=e.target.closest(".product-card");
   if(!card)return;
   const r=card.getBoundingClientRect();
   const rx=(((e.clientY-r.top)/r.height)-0.5)*-5;
   const ry=(((e.clientX-r.left)/r.width)-0.5)*5;
   card.style.setProperty("--rx",`${rx.toFixed(2)}deg`);
   card.style.setProperty("--ry",`${ry.toFixed(2)}deg`);
  },{passive:true});
  grid.addEventListener("pointerout",e=>{
   const card=e.target.closest(".product-card");
   if(!card)return;
   if(e.relatedTarget&&card.contains(e.relatedTarget))return;
   card.style.removeProperty("--rx");
   card.style.removeProperty("--ry");
  });
 }

 /* 6. Scroll-spy active link indicator in navbar */
 function initScrollSpy(){
  const links=[...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections=links.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if(!("IntersectionObserver" in window)||!sections.length)return;
  const spy=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const id="#"+entry.target.id;
    links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")===id));
   });
  },{rootMargin:"-38% 0px -52% 0px"});
  sections.forEach(s=>spy.observe(s));
 }

 /* 7. Smooth Back-to-Top Button */
 function initBackToTop(){
  if(document.getElementById("backToTop"))return;
  const btn=document.createElement("button");
  btn.id="backToTop";
  btn.type="button";
  btn.className="back-to-top";
  btn.setAttribute("aria-label","Back to top");
  btn.innerHTML="↑";
  btn.onclick=()=>window.scrollTo({top:0,behavior:canAnimate()?"smooth":"auto"});
  document.body.appendChild(btn);
 }

 /* 8. Gallery Lightbox */
 function initLightbox(){
  const gallery=document.getElementById("galleryGrid");
  if(!gallery||gallery.dataset.lbBound)return;
  gallery.dataset.lbBound="1";
  const box=document.createElement("dialog");
  box.className="lightbox";
  box.innerHTML='<img alt="">';
  document.body.appendChild(box);
  box.onclick=()=>box.close?box.close():box.removeAttribute("open");
  const open=f=>{
   const i=f?.querySelector("img");
   if(!i)return;
   box.firstChild.src=i.src;
   box.firstChild.alt=i.alt;
   box.showModal?box.showModal():box.setAttribute("open","");
  };
  gallery.onclick=e=>open(e.target.closest("figure"));
  gallery.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(e.target.closest("figure"))}};
 }

 /* Public API */
 window.NKMotion={
  applySettings(s){
   currentCfg=window.applyAnimFlags?window.applyAnimFlags(s):{...currentCfg,...(s||{})};
   onScroll();
   return currentCfg;
  },
  refresh(){
   initMagnetic();
   initTilt();
   onScroll();
  },
  init(){
   splitHeroWords();
   initHeroMouse();
   initMagnetic();
   initTilt();
   initScrollSpy();
   initBackToTop();
   initLightbox();
   onScroll();
  }
 };

 addEventListener("scroll",onScroll,{passive:true});
 addEventListener("resize",()=>updateParallax(window.scrollY||0),{passive:true});
 calm.addEventListener?.("change",()=>onScroll());

 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>window.NKMotion.init());
 else window.NKMotion.init();
})();
