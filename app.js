const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const slug=n=>String(n).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
window.nkimg=el=>{const base=el.dataset.file,ext=["png","webp","jpeg"],i=+el.dataset.try||0;
 if(i<ext.length){el.dataset.try=i+1;el.src=`assets/${base}.${ext[i]}`;return}
 el.onerror=null;el.src="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#eadfca"/><text x="200" y="205" font-size="22" text-anchor="middle" fill="#54382a">${base}.jpg</text></svg>`)};
const img=(u,a,f=slug(a))=>`<img src="${esc(u||`assets/${f}.jpg`)}" data-file="${esc(f)}" alt="${esc(a)}" onerror="nkimg(this)">`;
const cfg=window.SUPABASE_CONFIG||{},live=cfg.url&&!cfg.url.includes("YOUR-PROJECT");
const sb=live?window.supabase.createClient(cfg.url,cfg.anonKey):null;
let cats=[],prods=[],gal=[],revs=[],set={whatsapp:"917698667669",animations:true},pick=null;

function categoryImage(c){return c.image_url||`assets/categories/${c.slug}.webp`}

function products(){
 const list=prods.filter(p=>pick===null?p.bestseller:p.category_id===pick),cat=cats.find(c=>c.id===pick);
 $("#products h2").textContent=cat?cat.name:"Our Bestsellers";$("#showBest").hidden=!cat;
 $("#productGrid").innerHTML=list.map((p,i)=>{const price=p.starting_price||cats.find(c=>c.id===p.category_id)?.starting_price;return `<article class="product-card pop" style="--i:${i%8}"><div class="product-photo">${img(p.image_url,p.name)}${p.bestseller?'<span class="badge">Best Seller</span>':''}</div><div class="product-info"><small>${esc(p.subcategory||"")}</small><h3>${esc(p.name)}</h3><p>${esc(p.description||"A wholesome favourite from our collection.")}</p><div class="product-bottom"><span class="price">${price?"Starting at ₹"+Number(price).toLocaleString("en-IN"):"Price on request"}</span><a class="enquire" target="_blank" rel="noopener" href="https://wa.me/${esc(set.whatsapp)}?text=${encodeURIComponent(`Hello New Krishna Dry Fruits and More, I would like to enquire about ${p.name}. Please share the details.`)}">Enquire</a></div></div></article>`}).join("")||"<p>No products here yet.</p>";
}

function renderCategories(){
 catGrid.innerHTML=cats.map((c,i)=>`<button class="category pop" style="--i:${i}" data-category="${esc(c.id)}"><span class="category-image">${img(c.image_url,c.name,"cat-"+slug(c.name))}</span><b>${esc(c.name)}</b></button>`).join("");
 $$(".category").forEach((b,i)=>b.onclick=()=>{pick=cats[i].id;products();$("#products").scrollIntoView()});
 products();
 $("#gallery").hidden=!gal.length;$("#galleryGrid").innerHTML=gal.map(g=>`<figure>${img(g.image_url,g.title,g.file||slug(g.title))}<figcaption>${esc(g.title)}</figcaption></figure>`).join("");
 $("#reviewList").innerHTML=revs.map(r=>`<blockquote><span>${"★".repeat(r.rating)}</span><p>${esc(r.review)}</p><b>${esc(r.name)}</b></blockquote>`).join("");
 const s=set;
 document.documentElement.classList.toggle("no-animations",!s.animations);
 $$('a[href^="https://wa.me/"]:not(.enquire)').forEach(a=>a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+s.whatsapp));
 if(s.phone){$$('a[href^="tel:"]').forEach(a=>{a.href="tel:"+s.phone;a.textContent="Call "+s.phone})}
 if(s.address)$(".contact-card p").textContent=s.address;
 $("#hours").textContent=[s.opening_hours,s.email].filter(Boolean).join(" | ");
 $("#social").innerHTML=["instagram","facebook"].filter(k=>/^https:/.test(s[k])).map(k=>`<a href="${esc(s[k])}" target="_blank" rel="noopener">${k}</a>`).join(" ");
 if(s.logo_url)$$(".brand-symbol").forEach(e=>e.innerHTML=img(s.logo_url,"Logo","logo"));
}

async function load(){
 if(sb){
  const q=(t,o)=>sb.from(t).select("*").eq("enabled",true).order(o);
  const r=await Promise.all([q("categories","sort_order"),q("products","name"),q("gallery","sort_order"),q("testimonials","sort_order"),sb.from("site_settings").select("*").eq("id",1).maybeSingle()]);
  if(r.some(x=>x.error))return console.warn(r.find(x=>x.error).error);
  [cats,prods,gal,revs]=r.map(x=>x.data);const on=new Set(cats.map(c=>c.id));prods=prods.filter(p=>on.has(p.category_id));set=r[4].data||set;
 } else {
  const catsRaw=JSON.parse(localStorage.getItem("nk_demo_categories")||"[]");
  const prodsRaw=JSON.parse(localStorage.getItem("nk_demo_products")||"[]");
  const galRaw=JSON.parse(localStorage.getItem("nk_demo_gallery")||"[]");
  const revsRaw=JSON.parse(localStorage.getItem("nk_demo_testimonials")||"[]");
  const setRaw=JSON.parse(localStorage.getItem("nk_demo_settings")||"null");
  cats=catsRaw.filter(c=>c.enabled).map(c=>({id:c.id,name:c.name,starting_price:c.starting_price}));
  prods=prodsRaw.filter(p=>p.enabled).map(p=>({name:p.name,category_id:p.category_id,bestseller:p.bestSeller||p.bestseller}));
  gal=galRaw.filter(g=>g.enabled).map(g=>({title:g.title,file:g.image_url?g.image_url:"gallery-"+(Math.floor(Math.random()*6)+1)}));
  revs=revsRaw.filter(r=>r.enabled).map(r=>({rating:r.rating,review:r.review,name:r.name}));
  set=setRaw||set;
 }
 renderCategories();
}

$(".rail-prev").onclick=()=>catGrid.scrollBy({left:-360,behavior:"smooth"});
$(".rail-next").onclick=()=>catGrid.scrollBy({left:360,behavior:"smooth"});
$("#menuToggle").onclick=()=>$("#menuToggle").setAttribute("aria-expanded",$("#navLinks").classList.toggle("open"));
$$("#navLinks a").forEach(a=>a.onclick=()=>$("#navLinks").classList.remove("open"));
$("#showBest").onclick=()=>{pick=null;products()};
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}}),{threshold:.1});
$$(".reveal,.section h2,.footer").forEach(e=>{e.classList.add("reveal");io.observe(e)});
const logo=new Image();logo.onload=()=>$$(".brand-symbol").forEach(e=>e.innerHTML='<img src="assets/logo.png" alt="Logo">');logo.src="assets/logo.png";

function adminModal(){if($(".admin-modal"))return;const modal=document.createElement("div");modal.className="admin-modal";modal.innerHTML=`<div class="admin-box"><button class="admin-close" aria-label="Close">×</button><span class="eyebrow">STORE MANAGEMENT</span><h2>Admin Sign In</h2><p>Sign in with your store administrator account.</p><input id="adminEmail" type="email" placeholder="Admin email" autocomplete="username"><input id="adminPassword" type="password" placeholder="Password" autocomplete="current-password"><p id="adminError" role="alert"></p><button class="button dark" id="adminLogin">Sign In ↗</button></div>`;document.body.append(modal);modal.querySelector(".admin-close").onclick=()=>modal.remove();modal.onclick=e=>{if(e.target===modal)modal.remove()};modal.querySelector("#adminLogin").onclick=async()=>{const cfg=window.SUPABASE_CONFIG||{},err=$("#adminError");if(!cfg.url||!cfg.anonKey){err.textContent="Supabase is not configured. Add the new project's URL and anon key in supabase-config.js.";return}try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");const sb=createClient(cfg.url,cfg.anonKey);const {error}=await sb.auth.signInWithPassword({email:$("#adminEmail").value,password:$("#adminPassword").value});if(error)throw error;location.href="admin.html"}catch(e){err.textContent=e.message||"Sign-in failed."}}}
$("#adminAccess").addEventListener("click",adminModal);
load();
