// Category-wise overview drill-down (flat assets/ paths)
let cur=null,q="",flt="all";
const prior=show;
const picture=c=>{
  const f="assets/"+slug(c.name);
  return `<img src="${esc(c.image_url||f+".webp")}" data-file="${esc(f)}" onerror="nkimg(this)" alt="${esc(c.name)}">`;
};
const mine=id=>(data.products||[]).filter(p=>p.category_id===id);

show=t=>{
  prior(t);
  if(cur&&!(data.categories||[]).some(c=>c.id===cur))cur=null;
  if(cur&&t==="overview")return detail();
  if(t!=="overview")return;
  const cats=data.categories||[];
  $("#content").insertAdjacentHTML("beforeend",`
    <div class="section-title">
      <span>Browse by Category</span>
      <small style="font:400 12px 'DM Sans',sans-serif;color:var(--muted)">Click a category to manage its products</small>
    </div>
    <div class="cat-grid">
      ${cats.map((c,i)=>{
        const l=mine(c.id);
        return `<button class="cat-card" data-i="${i}" type="button">
          ${picture(c)}
          <b>${esc(c.name)}</b>
          <span>${l.filter(p=>p.enabled).length} active · ${l.filter(p=>!p.enabled).length} hidden</span>
          <span class="pill">★ ${l.filter(p=>p.bestseller).length} bestseller</span>
        </button>`;
      }).join("")}
    </div>`);
  document.querySelectorAll(".cat-card").forEach(b=>b.onclick=()=>{
    cur=cats[b.dataset.i].id;q="";flt="all";detail();
  });
};

function detail(){
  const c=data.categories.find(x=>x.id===cur);
  if(!c){cur=null;return show("overview")}
  $("#pageTitle").textContent=c.name;
  $("#content").innerHTML=`
    <div class="toolbar">
      <div class="quick-actions">
        <button class="btn outline" id="back" type="button">← Back</button>
        <button class="btn outline" id="editCat" type="button">Edit Category</button>
      </div>
      <button class="primary" id="addP" type="button">+ Add Product</button>
    </div>
    <div class="panel cat-head">
      ${picture(c)}
      <div>
        <h3>${esc(c.name)}</h3>
        <small>
          <span class="tag ${c.enabled?"ok":"off"}">${c.enabled?"Visible":"Hidden"}</span>
          Starting price: ${c.starting_price?"₹"+esc(c.starting_price):"not set"} · Order: ${esc(c.sort_order??0)}
        </small>
      </div>
    </div>
    <div class="toolbar">
      <div class="filters">
        <input id="find" type="search" placeholder="Search in ${esc(c.name)}…" value="${esc(q)}">
        <select id="filter">${[["all","All"],["active","Visible"],["hidden","Hidden"],["bestseller","Bestseller"]].map(([v,l])=>`<option value="${v}" ${v===flt?"selected":""}>${l}</option>`).join("")}</select>
      </div>
    </div>
    <div class="list" id="rows"></div>`;
  $("#back").onclick=()=>{cur=null;show("overview")};
  $("#editCat").onclick=()=>{tab="categories";edit(c)};
  $("#addP").onclick=()=>{tab="products";edit(null);$("#form").elements.category_id.value=cur};
  $("#find").oninput=e=>{q=e.target.value;rows()};
  $("#filter").onchange=e=>{flt=e.target.value;rows()};
  rows();
}

function rows(){
  const l=mine(cur).filter(p=>
    p.name.toLowerCase().includes(q.toLowerCase())&&
    (flt==="all"||flt==="active"&&p.enabled||flt==="hidden"&&!p.enabled||flt==="bestseller"&&p.bestseller)
  );
  $("#rows").innerHTML=l.map((p,i)=>`
    <article class="item">
      ${thumb(p.image_url,p.name)}
      <div class="item-body">
        <b>${esc(p.name)}</b>
        <small>
          <span class="tag ${p.enabled?"ok":"off"}">${p.enabled?"Visible":"Hidden"}</span>
          ${p.bestseller?`<span class="tag best">★ Bestseller</span>`:""}
          ${p.starting_price?"₹"+esc(p.starting_price):""}
        </small>
      </div>
      <div class="item-actions">
        <button class="btn star ${p.bestseller?"on":""}" title="Toggle bestseller" data-bs="${i}" type="button">★</button>
        <input type="checkbox" class="switch" title="Toggle visibility" data-vis="${i}" ${p.enabled?"checked":""}>
        <button class="btn ghost" data-e="${i}" type="button">Edit</button>
        <button class="btn danger" data-d="${i}" type="button">Delete</button>
      </div>
    </article>`).join("")||`<div class="empty-state">No products match. Try clearing your search/filter.</div>`;
  $("#rows").querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{tab="products";edit(l[b.dataset.e])});
  $("#rows").querySelectorAll("[data-vis]").forEach(b=>b.onchange=async()=>{
    const r={...l[b.dataset.vis],enabled:b.checked};
    const res=await saveRecord("products",r,true);
    if(res.error)return toast(res.error);
    toast(r.enabled?"Visible on website":"Hidden from website");
    tab="overview";load();
  });
  $("#rows").querySelectorAll("[data-bs]").forEach(b=>b.onclick=async()=>{
    const p=l[b.dataset.bs];
    const r={...p,bestseller:!p.bestseller};
    const res=await saveRecord("products",r,true);
    if(res.error)return toast(res.error);
    toast(r.bestseller?"Marked bestseller":"Removed from bestsellers");
    tab="overview";load();
  });
  $("#rows").querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{
    if(b.textContent!=="Confirm?")return b.textContent="Confirm?";
    if(await deleteRecord("products",l[b.dataset.d].id)){toast("Product deleted");tab="overview";load()}
  });
}

$("#tabs").addEventListener("click",()=>cur=null,true);
