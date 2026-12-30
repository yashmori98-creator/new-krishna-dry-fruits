const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const img=(u,a,f)=>`<img src="${esc(u||f+".webp")}" data-file="${esc(f)}" alt="${esc(a)}" onerror="nkimg(this)">`;
const cfg=window.SUPABASE_CONFIG||{},live=cfg.url&&!cfg.url.includes("YOUR-PROJECT");
const sb=live?window.supabase.createClient(cfg.url,cfg.anonKey):null;
let cats=[],prods=[],gal=[],revs=[],set={whatsapp:"917698667669",animations:true},pick=null;
const catGrid=$("#categoryGrid"),grid=$("#productGrid");

function products(){
 const list=prods.filter(p=>pick===null?p.bestseller:p.category_id===pick),cat=cats.find(c=>c.id===pick);
 $("#products h2").textContent=cat?cat.name:"Our Bestsellers";
 const card=(p,i)=>{const price=p.starting_price||cats.find(c=>c.id===p.category_id)?.starting_price;return `<article class="product-card pop" style="--i:${i%8}"><div class="product-photo">${img(p.image_url,p.name,"assets/products/"+slug(p.name))}${p.bestseller?'<span class="badge">Best Seller</span>':''}</div><div class="product-info"><small>${esc(p.subcategory||group(p))}</small><h3>${esc(p.name)}</h3><p>${esc(p.description||"A wholesome favourite from our collection.")}</p><div class="product-bottom"><span class="price">${price?"Starting at ₹"+Number(price).toLocaleString("en-IN"):"Price on request"}</span><a class="enquire" target="_blank" rel="noopener" href="https://wa.me/${esc(set.whatsapp)}?text=${encodeURIComponent(`Hello New Krishna Dry Fruits and More, I would like to enquire about ${p.name}. Please share the details.`)}">Enquire</a></div></div></article>`};
 const group=p=>{const n=cats.find(c=>c.id===p.category_id)?.name;return n==="Nuts"||n==="Seeds"?n:/Mixes|Sweets/.test(n)?"Gifts":"Dry Fruits"};
 grid.innerHTML=(pick===null?["Nuts","Seeds","Dry Fruits","Gifts"].map(g=>{const l=list.filter(p=>group(p)===g);return l.length?l.map(card).join(""):""}).join(""):list.map(card).join(""))||"<p>No products here yet.</p>";
 $("#showBest").hidden=pick===null;
}

function renderCategories(){
 catGrid.innerHTML=cats.map((c,i)=>`<button class="category pop" style="--i:${i}" data-category="${esc(c.id)}"><span class="category-image">${img(c.image_url,c.name,"assets/categories/"+slug(c.name))}</span><b>${esc(c.name)}</b></button>`).join("");
 $$(".category").forEach((b,i)=>b.onclick=()=>{pick=cats[i].id;viewChange(products);$("#products").scrollIntoView()});
 products();
 $("#galleryGrid").innerHTML=gal.map(g=>`<figure tabindex="0">${img(g.image_url,g.title,"assets/"+slug(g.title))}<figcaption>${esc(g.title)}</figcaption></figure>`).join("");
 $("#testimonialGrid").innerHTML=revs.map(r=>`<blockquote><span>${"★".repeat(r.rating)}</span><p>${esc(r.review)}</p><b>${esc(r.name)}</b></blockquote>`).join("");
 const s=set;
 document.documentElement.classList.toggle("no-animations",!s.animations);
 try{localStorage.setItem("nk_anim",s.animations?"1":"0")}catch(e){}
 $$('a[href^="https://wa.me/"]:not(.enquire)').forEach(a=>a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+s.whatsapp));
 if(s.phone){$$('a[href^="tel:"]').forEach(a=>{a.href="tel:"+s.phone;a.textContent="Call "+s.phone})}
 if(s.address)$(".contact-card p").textContent=s.address;
 $("#hours").textContent=[s.opening_hours,s.email].filter(Boolean).join(" | ");
 $("#social").innerHTML=["instagram","facebook"].filter(k=>/^https:/.test(s[k])).map(k=>`<a href="${esc(s[k])}" target="_blank" rel="noopener">${k}</a>`).join(" ");
 if(s.logo_url)$$(".brand-symbol").forEach(e=>e.innerHTML=img(s.logo_url,"Logo","assets/logo"));
}

let hold=false,pos=0,dir=1;
["pointerenter","touchstart","focusin"].forEach(t=>catGrid.addEventListener(t,()=>hold=true,{passive:true}));
["pointerleave","touchend","focusout"].forEach(t=>catGrid.addEventListener(t,()=>hold=false,{passive:true}));
(function auto(){requestAnimationFrame(auto);
 if(hold||!set.animations||matchMedia("(prefers-reduced-motion: reduce)").matches){pos=catGrid.scrollLeft;return}
 const max=catGrid.scrollWidth-catGrid.clientWidth;pos+=.4*dir;if(pos>=max)dir=-1;if(pos<=0)dir=1;catGrid.scrollLeft=pos})();
async function load(){
 if(sb){
  const q=(t,o)=>sb.from(t).select("*").eq("enabled",true).order(o);
  const r=await Promise.all([q("categories","sort_order"),q("products","name"),q("gallery","sort_order"),q("testimonials","sort_order"),sb.from("site_settings").select("*").eq("id",1).maybeSingle()]);
  if(r.some(x=>x.error)){$("#productGrid").textContent="Products could not load. Please refresh.";return}
  [cats,prods,gal,revs]=r.map(x=>x.data);const on=new Set(cats.map(c=>c.id));prods=prods.filter(p=>on.has(p.category_id));set=r[4].data||set;
 } else {
  const on=t=>demoGet(t).filter(x=>x.enabled).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
  cats=on("categories");const ids=new Set(cats.map(c=>c.id));prods=on("products").filter(p=>ids.has(p.category_id));
  gal=on("gallery");revs=on("testimonials");set=demoGet("site_settings")[0];
 }
 renderCategories();
}

$(".rail-prev").onclick=()=>catGrid.scrollBy({left:-360,behavior:set.animations?"smooth":"instant"});
$(".rail-next").onclick=()=>catGrid.scrollBy({left:360,behavior:set.animations?"smooth":"instant"});
$("#menuToggle").onclick=()=>$("#menuToggle").setAttribute("aria-expanded",$("#navLinks").classList.toggle("open"));
$$("#navLinks a").forEach(a=>a.onclick=()=>$("#navLinks").classList.remove("open"));
if("IntersectionObserver" in window){document.documentElement.classList.add("io");
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}}),{threshold:.1});
$$(".reveal,.section h2,.footer").forEach(e=>{e.classList.add("reveal");io.observe(e)});}
const logo=new Image();logo.onload=()=>$$(".brand-symbol").forEach(e=>e.innerHTML='<img src="assets/logo.png" alt="Logo">');logo.src="assets/logo.png";

$("#showBest").onclick=()=>{pick=null;viewChange(products)};
addEventListener("storage",load);
load();
addEventListener("scroll",()=>$("#progress").style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight||1)})`,{passive:true});
