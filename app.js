const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const img=(u,a,f)=>`<img src="${esc(u||f+".webp")}" data-file="${esc(f)}" alt="${esc(a)}" loading="lazy" onerror="nkimg(this)">`;
const cfg=window.SUPABASE_CONFIG||{},live=cfg.url&&!cfg.url.includes("YOUR-PROJECT");
const sb=live?window.supabase.createClient(cfg.url,cfg.anonKey):null;
let cats=[],prods=[],gal=[],revs=[],set={whatsapp:"917698667669",...(window.NK_ANIM_DEFAULTS||{})},pick=null;
const catGrid=$("#categoryGrid"),grid=$("#productGrid");

let io=null;
function setupObserver(){
 if(!("IntersectionObserver" in window))return;
 document.documentElement.classList.add("io");
 if(!io){
  io=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}
  }),{threshold:0.08,rootMargin:"0px 0px -24px 0px"});
 }
 observeElements();
}
function observeElements(){
 if(!io)return;
 $$(".reveal,.footer-main").forEach(el=>{
  if(el.classList.contains("visible"))return;
  if(el.closest(".hero")){el.classList.add("visible");return}
  const r=el.getBoundingClientRect();
  if(r.top<window.innerHeight*0.96&&r.bottom>0){el.classList.add("visible");return}
  io.observe(el);
 });
}

function groupOf(p){
 const n=cats.find(c=>c.id===p.category_id)?.name||"";
 if(n==="Nuts"||n==="Seeds")return n;
 return /Mixes|Sweets/.test(n)?"Gifts":"Dry Fruits";
}

function products(){
 const list=prods.filter(p=>pick===null?p.bestseller:p.category_id===pick),cat=cats.find(c=>c.id===pick);
 $("#products h2").innerHTML=cat?esc(cat.name):"Our <em>Bestsellers</em>";
 $$(".category").forEach(b=>b.classList.toggle("active",pick!==null&&b.dataset.category===String(pick)));
 const card=(p,i)=>{
  const price=p.starting_price||cats.find(c=>c.id===p.category_id)?.starting_price;
  const label=p.subcategory||cats.find(c=>c.id===p.category_id)?.name||groupOf(p);
  return `<article class="product-card pop" style="--i:${i%8}"><div class="product-photo">${img(p.image_url,p.name,"assets/"+slug(p.name))}${p.bestseller?'<span class="product-badge badge">Best Seller</span>':''}</div><div class="product-info"><small>${esc(label)}</small><h3>${esc(p.name)}</h3><p>${esc(p.description||"A wholesome favourite from our collection.")}</p><div class="product-bottom"><span class="price">${price?"Starting at ₹"+Number(price).toLocaleString("en-IN"):"Price on request"}</span><a class="enquire" target="_blank" rel="noopener" href="https://wa.me/${esc(set.whatsapp)}?text=${encodeURIComponent(`Hello New Krishna Dry Fruits and More, I would like to enquire about ${p.name}. Please share the details.`)}">Enquire</a></div></div></article>`;
 };
 const html=pick===null
  ?["Nuts","Seeds","Dry Fruits","Gifts"].map(g=>list.filter(p=>groupOf(p)===g)).flat().map(card).join("")
  :list.map(card).join("");
 grid.innerHTML=html||`<p class="empty-msg">No products here yet.</p>`;
 $("#showBest").hidden=pick===null;
}

function catMarkup(c,i,clone){
 return `<button class="category pop${pick===c.id?" active":""}" style="--i:${i%10}" data-category="${esc(c.id)}"${clone?' aria-hidden="true" tabindex="-1"':""}><span class="category-image">${img(c.image_url,c.name,"assets/"+slug(c.name))}</span><b>${esc(c.name)}</b></button>`;
}

function renderCategories(){
 // Duplicate items when there are enough categories for a seamless endless slideshow
 const loop=cats.length>=4;
 catGrid.innerHTML=cats.map((c,i)=>catMarkup(c,i,false)).join("")+(loop?cats.map((c,i)=>catMarkup(c,i,true)).join(""):"");
 catGrid.dataset.loop=loop?"1":"0";
 $$(".category").forEach(b=>b.onclick=()=>{
  const id=b.dataset.category;
  pick=cats.find(c=>String(c.id)===id)?.id??id;
  viewChange(products);
  $("#products").scrollIntoView({behavior:window.animOn?.()?"smooth":"auto"});
 });
 products();

 const galSection=$("#gallery");
 if(galSection){
  galSection.hidden=gal.length===0;
  $("#galleryGrid").innerHTML=gal.map((g,i)=>`<figure class="pop" style="--i:${i%8}" tabindex="0">${img(g.image_url,g.title,"assets/"+slug(g.title))}<figcaption>${esc(g.title)}</figcaption></figure>`).join("");
 }

 const revSection=document.querySelector(".testimonials");
 if(revSection){
  revSection.hidden=revs.length===0;
  $("#testimonialGrid").innerHTML=revs.map((r,i)=>{
   const count=Math.max(1,Math.min(5,+r.rating||5));
   const stars=Array.from({length:count},(_,si)=>`<i style="--si:${si}">★</i>`).join("");
   return `<blockquote class="pop" style="--i:${i%6}"><span class="stars" aria-label="${count} out of 5 stars">${stars}</span><p>${esc(r.review)}</p><b>${esc(r.name)}</b></blockquote>`;
  }).join("");
 }

 const s=set||{};
 if(window.NKMotion)window.NKMotion.applySettings(s);
 else if(window.applyAnimFlags)window.applyAnimFlags(s);

 if(s.whatsapp)$$('a[href^="https://wa.me/"]:not(.enquire)').forEach(a=>a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+s.whatsapp));
 if(s.phone){$$('a[href^="tel:"]').forEach(a=>{a.href="tel:"+s.phone;a.textContent="Call "+s.phone})}
 if(s.address)$(".contact-card p").textContent=s.address;
 $("#hours").textContent=[s.opening_hours,s.email].filter(Boolean).join(" | ");
 $("#social").innerHTML=["instagram","facebook"].filter(k=>/^https:/.test(s[k])).map(k=>`<a href="${esc(s[k])}" target="_blank" rel="noopener">${k[0].toUpperCase()+k.slice(1)}</a>`).join(" · ");
 if(s.logo_url)$$(".brand-symbol").forEach(e=>e.innerHTML=img(s.logo_url,"Logo","assets/logo"));
 observeElements();
 window.NKMotion?.refresh();
}

let hold=false,pos=0,lastTs=0;
["pointerenter","touchstart","focusin"].forEach(t=>catGrid.addEventListener(t,()=>hold=true,{passive:true}));
["pointerleave","touchend","focusout"].forEach(t=>catGrid.addEventListener(t,()=>{hold=false;pos=catGrid.scrollLeft},{passive:true}));
(function auto(ts){
 requestAnimationFrame(auto);
 const dt=lastTs?Math.min(50,ts-lastTs):16;
 lastTs=ts;
 const disabled=document.documentElement.classList.contains("no-animations")||document.documentElement.classList.contains("no-float");
 if(hold||disabled||cats.length<2){pos=catGrid.scrollLeft;return}
 const max=catGrid.scrollWidth-catGrid.clientWidth;
 if(max<=0)return;
 const speedMul=set.anim_speed==="slow"?0.6:set.anim_speed==="fast"?1.55:1;
 const pxPerSec=42*speedMul;
 pos+=pxPerSec*(dt/1000);
 if(catGrid.dataset.loop==="1"){
  const half=catGrid.scrollWidth/2;
  if(half>0&&pos>=half)pos-=half;
 }else if(pos>=max){
  pos=0;
 }
 catGrid.scrollLeft=pos;
})();

async function load(){
 if(sb){
  const q=(t,o)=>sb.from(t).select("*").eq("enabled",true).order(o);
  const r=await Promise.all([q("categories","sort_order"),q("products","name"),q("gallery","sort_order"),q("testimonials","sort_order"),sb.from("site_settings").select("*").eq("id",1).maybeSingle()]);
  if(r.some(x=>x.error)){$("#productGrid").textContent="Products could not load. Please refresh.";return}
  [cats,prods,gal,revs]=r.map(x=>x.data||[]);
  const on=new Set(cats.map(c=>c.id));
  prods=prods.filter(p=>on.has(p.category_id));
  set={...(window.NK_ANIM_DEFAULTS||{}),...(r[4].data||{})};
 } else {
  const on=t=>demoGet(t).filter(x=>x.enabled).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
  cats=on("categories");
  const ids=new Set(cats.map(c=>c.id));
  prods=on("products").filter(p=>ids.has(p.category_id));
  gal=on("gallery");
  revs=on("testimonials");
  set={...(window.NK_ANIM_DEFAULTS||{}),...(demoGet("site_settings")[0]||{})};
 }
 renderCategories();
}

let arrowPause=null;
const nudgeRail=delta=>{
 hold=true;
 clearTimeout(arrowPause);
 catGrid.scrollBy({left:delta,behavior:window.animOn?.()?"smooth":"instant"});
 arrowPause=setTimeout(()=>{pos=catGrid.scrollLeft;hold=false},650);
};
$(".rail-prev").onclick=()=>nudgeRail(-320);
$(".rail-next").onclick=()=>nudgeRail(320);
$("#menuToggle").onclick=()=>{
 const open=$("#navLinks").classList.toggle("open");
 $("#menuToggle").setAttribute("aria-expanded",open);
 $("#menuToggle").classList.toggle("open",open);
};
$$("#navLinks a").forEach(a=>a.onclick=()=>{
 $("#navLinks").classList.remove("open");
 $("#menuToggle").classList.remove("open");
 $("#menuToggle").setAttribute("aria-expanded","false");
});

const logo=new Image();logo.onload=()=>$$(".brand-symbol").forEach(e=>e.innerHTML='<img src="assets/logo.png" alt="Logo">');logo.src="assets/logo.png";

$("#showBest").onclick=()=>{pick=null;viewChange(products)};
addEventListener("storage",load);

// Start loader fade and reveal hero animations smoothly
setupObserver();
const finishLoader=()=>{
 const l=$("#loader");
 if(l)l.classList.add("done");
 document.body.classList.add("loaded");
 window.NKMotion?.refresh();
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(finishLoader,500));
else setTimeout(finishLoader,500);

load();
