// Category-wise dashboard
let cur=null,q="",flt="all";
const prior=show;
const picture=c=>{const f="assets/categories/"+slug(c.name);return `<img src="${esc(c.image_url||f+".webp")}" data-file="${f}" onerror="nkimg(this)" alt="${esc(c.name)}">`};
const mine=id=>data.products.filter(p=>p.category_id===id);
show=t=>{prior(t);
 if(cur&&!data.categories.some(c=>c.id===cur))cur=null;
 if(cur&&["overview","products","categories"].includes(t))return detail();
 if(t!=="overview")return;
 $("#content").insertAdjacentHTML("beforeend",`<h2>Categories</h2><div class="cat-grid">${data.categories.map((c,i)=>{const l=mine(c.id);return `<button class="cat-card" data-i="${i}">${picture(c)}<b>${esc(c.name)}</b><span>${l.length} total, ${l.filter(p=>p.enabled).length} active</span><span>${l.filter(p=>!p.enabled).length} hidden, ${l.filter(p=>p.bestseller).length} bestseller</span></button>`}).join("")}</div>`);
 document.querySelectorAll(".cat-card").forEach(b=>b.onclick=()=>{cur=data.categories[b.dataset.i].id;q="";flt="all";detail()});
};
function detail(){
 const c=data.categories.find(x=>x.id===cur);$("#pageTitle").textContent=c.name;
 $("#content").innerHTML=`<div class="cat-bar"><button id="back">Back</button><button id="editCat">Edit category</button><button class="primary" id="addP">Add product</button></div>
 <div class="panel cat-head">${picture(c)}<div><b>${c.enabled?"Visible":"Hidden"}</b><small>Starting price: ${c.starting_price?"₹"+esc(c.starting_price):"not set"} | Order: ${esc(c.sort_order)}</small></div></div>
 <div class="cat-bar"><input id="find" type="search" placeholder="Search products" value="${esc(q)}"><select id="filter">${["all","active","hidden","bestseller"].map(v=>`<option ${v===flt?"selected":""}>${v}</option>`).join("")}</select></div><div class="list" id="rows"></div>`;
 $("#back").onclick=()=>{cur=null;show("overview")};
 $("#editCat").onclick=()=>{tab="categories";edit(c)};
 $("#addP").onclick=()=>{tab="products";edit(null);$("#form").elements.category_id.value=cur};
 $("#find").oninput=e=>{q=e.target.value;rows()};
 $("#filter").onchange=e=>{flt=e.target.value;rows()};
 rows();
}
function rows(){
 const l=mine(cur).filter(p=>p.name.toLowerCase().includes(q.toLowerCase())&&(flt==="all"||flt==="active"&&p.enabled||flt==="hidden"&&!p.enabled||flt==="bestseller"&&p.bestseller));
 $("#rows").innerHTML=l.map((p,i)=>`<article class="item"><div><b>${esc(p.name)}</b><small>${p.enabled?"Visible":"Hidden"}${p.bestseller?", Bestseller":""}${p.starting_price?", ₹"+esc(p.starting_price):""}</small></div><button data-e="${i}">Edit</button><button class="danger" data-d="${i}">Delete</button></article>`).join("")||"<p>No products match. Change the search or filter.</p>";
 $("#rows").querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{tab="products";edit(l[b.dataset.e])});
 $("#rows").querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{
  if(b.textContent!=="Confirm delete")return b.textContent="Confirm delete";
  const id=l[b.dataset.d].id;
  if(sb){const r=await sb.from("products").delete().eq("id",id);if(r.error)return alert(r.error.message)}else if(!demoSet("products",data.products.filter(p=>p.id!==id)))return;
  tab="products";load()});
}
$("#tabs").addEventListener("click",()=>cur=null,true);
