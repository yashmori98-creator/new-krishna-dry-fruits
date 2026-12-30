const $=s=>document.querySelector(s),cfg=window.SUPABASE_CONFIG||{};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const isLocal=location.protocol==="file:"||location.hostname==="localhost"||["127.0.0.1","[::1]","[::]"].includes(location.hostname);
const isDemoMode=(!cfg.url||cfg.url.includes("YOUR-PROJECT"))&&isLocal;
const sb=cfg.url&&!cfg.url.includes("YOUR-PROJECT")?window.supabase.createClient(cfg.url,cfg.anonKey):null;

const F={
  products:"name,category_id,subcategory,description,image_url,starting_price,bestseller,enabled",
  categories:"name,image_url,starting_price,sort_order,enabled",
  gallery:"title,image_url,sort_order,enabled",
  testimonials:"name,review,rating,sort_order,enabled",
  site_settings:"phone,whatsapp,address,opening_hours,email,instagram,facebook,logo_url,animations,anim_scroll,anim_parallax,anim_hover,anim_float,anim_transitions,anim_speed"
};
const TAB_META={
  overview:{label:"Overview",icon:"◈"},
  products:{label:"Products",icon:"✦"},
  categories:{label:"Categories",icon:"◉"},
  gallery:{label:"Gallery",icon:"▣"},
  testimonials:{label:"Testimonials",icon:"★"},
  site_settings:{label:"Settings",icon:"⚙"}
};
const LABELS={
  name:"Name",category_id:"Category",subcategory:"Subcategory / Tag",
  description:"Description",image_url:"Image",starting_price:"Starting Price (₹)",
  bestseller:"Bestseller",enabled:"Visible on Website",title:"Title",
  sort_order:"Sort Order",review:"Customer Review",rating:"Rating (1–5)",
  phone:"Phone Number",whatsapp:"WhatsApp Number (with 91)",address:"Store Address",
  opening_hours:"Opening Hours",email:"Email Address",instagram:"Instagram URL",
  facebook:"Facebook URL",logo_url:"Brand Logo",animations:"Master Animations",
  anim_scroll:"Scroll Reveal",anim_parallax:"Parallax Effects",
  anim_hover:"Hover Effects",anim_float:"Floating Animations",
  anim_transitions:"View Transitions",anim_speed:"Animation Speed"
};
const bools=["enabled","bestseller","animations","anim_scroll","anim_parallax","anim_hover","anim_float","anim_transitions"],nums=["sort_order","rating","starting_price"];
const textareas=["description","review","address"];
let tab="overview",data={},prodSearch="",prodCat="",prodStatus="all";

const thumb=(url,name)=>`<img src="${esc(url||"assets/"+slug(name)+".webp")}" data-file="assets/${esc(slug(name))}" onerror="nkimg(this)" alt="${esc(name)}">`;

let toastTimer;
function toast(msg){
  const el=$("#toast");
  el.textContent=msg;el.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,2400);
}

$("#connection").textContent=sb?"Supabase connected":(isDemoMode?"Demo mode · localStorage":"Add keys in supabase-config.js");

function demoSet(t,v){
  try{localStorage.setItem("nk2_"+t,JSON.stringify(v));return true}
  catch(e){toast("Storage full! Delete some uploaded images first.");return false}
}

async function saveRecord(table,obj,isUpdate){
  if(sb){
    const r=await sb.from(table).upsert(obj);
    if(r.error)return {error:r.error.message};
  }else{
    const arr=data[table]||[];
    if(table==="site_settings"){
      if(!demoSet(table,[obj]))return {error:"Storage full"};
    }else if(isUpdate){
      const idx=arr.findIndex(x=>x.id===obj.id);
      if(idx>=0)arr[idx]=obj;else arr.push(obj);
      if(!demoSet(table,arr))return {error:"Storage full"};
    }else{
      arr.push(obj);
      if(!demoSet(table,arr))return {error:"Storage full"};
    }
  }
  return {ok:true};
}

async function deleteRecord(table,id){
  if(sb){
    const r=await sb.from(table).delete().eq("id",id);
    if(r.error){toast(r.error.message);return false}
  }else{
    const arr=(data[table]||[]).filter(x=>x.id!==id);
    if(!demoSet(table,arr))return false;
  }
  return true;
}

async function load(){
  if(sb){
    for(const t in F){
      const r=await sb.from(t).select("*");
      if(r.error)return toast(r.error.message);
      data[t]=(r.data||[]).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
    }
  }else if(isDemoMode){
    for(const t in F)data[t]=demoGet(t);
  }
  show(tab);
}

function renderTabs(t){
  $("#tabs").innerHTML=Object.keys(TAB_META).map(k=>{
    const m=TAB_META[k];
    return `<button class="side-link ${k===t?"active":""}" data-t="${k}" type="button"><span class="ico">${m.icon}</span><span>${m.label}</span></button>`;
  }).join("");
  document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>show(b.dataset.t));
}

function show(t){
  tab=t;
  $("#pageTitle").textContent=TAB_META[t]?.label||t;
  renderTabs(t);
  const c=$("#content");
  const p=data.products||[],cats=data.categories||[],gal=data.gallery||[],revs=data.testimonials||[];

  if(t==="overview"){
    const s={...(window.NK_ANIM_DEFAULTS||{}),...((data.site_settings&&data.site_settings[0])||{id:1})};
    const stats=[
      ["Active Products",p.filter(x=>x.enabled).length,"Shown on site"],
      ["Categories",cats.filter(x=>x.enabled).length,`${cats.length} total`],
      ["Bestsellers",p.filter(x=>x.bestseller).length,"Featured picks"],
      ["Hidden Items",p.filter(x=>!x.enabled).length,"Not visible"],
      ["Gallery Photos",gal.filter(x=>x.enabled).length,`${gal.length} total`],
      ["Testimonials",revs.filter(x=>x.enabled).length,"Customer reviews"]
    ];
    c.innerHTML=`
      <div class="stats">${stats.map(([a,b,sub])=>`<article class="stat-card"><small>${a}</small><strong>${b}</strong><span>${sub}</span></article>`).join("")}</div>
      <div class="panel anim-bar">
        <label class="anim-toggle"><input type="checkbox" id="anim" class="switch" role="switch" ${s.animations!==false?"checked":""}> <span>Master animations: <b>${s.animations!==false?"ON":"OFF"}</b> · Speed: <b>${esc(s.anim_speed||"normal")}</b></span></label>
        <div class="quick-actions">
          <button class="primary" id="qaProd" type="button">+ Add Product</button>
          <button class="btn outline" id="qaCat" type="button">+ Add Category</button>
          <button class="btn outline" id="qaGal" type="button">+ Add Gallery</button>
          <button class="btn outline" id="qaSet" type="button">Animation &amp; Settings</button>
        </div>
      </div>`;
    $("#anim").onchange=async e=>{
      const o={...s,id:1,animations:e.target.checked};
      const res=await saveRecord("site_settings",o,true);
      if(res.error)return toast(res.error);
      window.applyAnimFlags?.(o);
      toast(`Animations turned ${o.animations?"ON":"OFF"}`);
      load();
    };
    $("#qaProd").onclick=()=>{tab="products";edit(null)};
    $("#qaCat").onclick=()=>{tab="categories";edit(null)};
    $("#qaGal").onclick=()=>{tab="gallery";edit(null)};
    $("#qaSet").onclick=()=>show("site_settings");
    return;
  }

  if(t==="site_settings"){
    renderSettings(c);
    return;
  }

  if(t==="products"){
    renderProducts(c);
    return;
  }

  if(t==="gallery"){
    c.innerHTML=`
      <div class="toolbar"><p class="muted">${gal.length} gallery photos</p><button class="primary" id="add" type="button">+ Add Photo</button></div>
      <div class="gal-grid">${gal.map((g,i)=>`
        <article class="gal-card">
          ${thumb(g.image_url,g.title)}
          <div class="meta">
            <b>${esc(g.title)}</b>
            <div><span class="tag ${g.enabled?"ok":"off"}">${g.enabled?"Visible":"Hidden"}</span><small>Order: ${esc(g.sort_order??0)}</small></div>
            <div class="item-actions">
              <input type="checkbox" class="switch" title="Toggle visibility" data-vis="${i}" ${g.enabled?"checked":""}>
              <button class="btn ghost" data-e="${i}" type="button">Edit</button>
              <button class="btn danger" data-d="${i}" type="button">Delete</button>
            </div>
          </div>
        </article>`).join("")||`<div class="empty-state">No gallery photos yet. Click "+ Add Photo".</div>`}
      </div>`;
    bindListActions(c,gal,"gallery");
    return;
  }

  if(t==="testimonials"){
    c.innerHTML=`
      <div class="toolbar"><p class="muted">${revs.length} customer reviews</p><button class="primary" id="add" type="button">+ Add Review</button></div>
      <div class="list">${revs.map((r,i)=>`
        <article class="item">
          <div class="item-body">
            <b>${esc(r.name)} <span style="color:#c49a50;margin-left:6px">${"★".repeat(Math.max(1,Math.min(5,+r.rating||5)))}</span></b>
            <small><span class="tag ${r.enabled?"ok":"off"}">${r.enabled?"Visible":"Hidden"}</span> Order: ${esc(r.sort_order??0)}</small>
            <p class="quote">"${esc(r.review)}"</p>
          </div>
          <div class="item-actions">
            <input type="checkbox" class="switch" title="Toggle visibility" data-vis="${i}" ${r.enabled?"checked":""}>
            <button class="btn ghost" data-e="${i}" type="button">Edit</button>
            <button class="btn danger" data-d="${i}" type="button">Delete</button>
          </div>
        </article>`).join("")||`<div class="empty-state">No testimonials yet. Click "+ Add Review".</div>`}
      </div>`;
    bindListActions(c,revs,"testimonials");
    return;
  }

  if(t==="categories"){
    c.innerHTML=`
      <div class="toolbar"><p class="muted">${cats.length} categories</p><button class="primary" id="add" type="button">+ Add Category</button></div>
      <div class="list">${cats.map((r,i)=>{
        const count=p.filter(x=>x.category_id===r.id).length;
        return `<article class="item">
          ${thumb(r.image_url,r.name)}
          <div class="item-body">
            <b>${esc(r.name)}</b>
            <small><span class="tag ${r.enabled?"ok":"off"}">${r.enabled?"Visible":"Hidden"}</span> ${count} products · ${r.starting_price?"From ₹"+esc(r.starting_price):"No base price"} · Order: ${esc(r.sort_order??0)}</small>
          </div>
          <div class="item-actions">
            <input type="checkbox" class="switch" title="Toggle visibility" data-vis="${i}" ${r.enabled?"checked":""}>
            <button class="btn ghost" data-e="${i}" type="button">Edit</button>
            <button class="btn danger" data-d="${i}" type="button">Delete</button>
          </div>
        </article>`;
      }).join("")||`<div class="empty-state">No categories yet.</div>`}</div>`;
    bindListActions(c,cats,"categories");
  }
}

function renderProducts(c){
  const cats=data.categories||[];
  c.innerHTML=`
    <div class="toolbar">
      <div class="filters">
        <input id="pSearch" type="search" placeholder="Search products…" value="${esc(prodSearch)}">
        <select id="pCat"><option value="">All Categories</option>${cats.map(x=>`<option value="${esc(x.id)}" ${x.id===prodCat?"selected":""}>${esc(x.name)}</option>`).join("")}</select>
        <select id="pStat">${[["all","All status"],["active","Visible"],["hidden","Hidden"],["bestseller","Bestseller"]].map(([v,l])=>`<option value="${v}" ${v===prodStatus?"selected":""}>${l}</option>`).join("")}</select>
      </div>
      <button class="primary" id="add" type="button">+ Add Product</button>
    </div>
    <div class="list" id="pList"></div>`;
  $("#add").onclick=()=>edit(null);
  $("#pSearch").oninput=e=>{prodSearch=e.target.value;drawProdList()};
  $("#pCat").onchange=e=>{prodCat=e.target.value;drawProdList()};
  $("#pStat").onchange=e=>{prodStatus=e.target.value;drawProdList()};
  drawProdList();
}

function drawProdList(){
  const cats=data.categories||[];
  const list=(data.products||[]).filter(p=>{
    if(prodSearch&&!p.name.toLowerCase().includes(prodSearch.toLowerCase()))return false;
    if(prodCat&&p.category_id!==prodCat)return false;
    if(prodStatus==="active"&&!p.enabled)return false;
    if(prodStatus==="hidden"&&p.enabled)return false;
    if(prodStatus==="bestseller"&&!p.bestseller)return false;
    return true;
  });
  const el=$("#pList");
  if(!el)return;
  el.innerHTML=list.map((r,i)=>{
    const cn=cats.find(x=>x.id===r.category_id)?.name||r.category_id;
    return `<article class="item">
      ${thumb(r.image_url,r.name)}
      <div class="item-body">
        <b>${esc(r.name)}</b>
        <small>
          <span class="tag ${r.enabled?"ok":"off"}">${r.enabled?"Visible":"Hidden"}</span>
          ${r.bestseller?`<span class="tag best">★ Bestseller</span>`:""}
          ${esc(cn)}${r.starting_price?" · ₹"+esc(r.starting_price):""}
        </small>
      </div>
      <div class="item-actions">
        <button class="btn star ${r.bestseller?"on":""}" title="Toggle bestseller" data-bs="${i}" type="button">★</button>
        <input type="checkbox" class="switch" title="Toggle visibility" data-vis="${i}" ${r.enabled?"checked":""}>
        <button class="btn ghost" data-e="${i}" type="button">Edit</button>
        <button class="btn danger" data-d="${i}" type="button">Delete</button>
      </div>
    </article>`;
  }).join("")||`<div class="empty-state">No products match your search/filter.</div>`;
  el.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>edit(list[b.dataset.e]));
  el.querySelectorAll("[data-vis]").forEach(b=>b.onchange=async()=>{
    const r={...list[b.dataset.vis],enabled:b.checked};
    const res=await saveRecord("products",r,true);
    if(res.error)return toast(res.error);
    toast(r.enabled?"Product visible on website":"Product hidden");load();
  });
  el.querySelectorAll("[data-bs]").forEach(b=>b.onclick=async()=>{
    const cur=list[b.dataset.bs];
    const r={...cur,bestseller:!cur.bestseller};
    const res=await saveRecord("products",r,true);
    if(res.error)return toast(res.error);
    toast(r.bestseller?"Added to Bestsellers":"Removed from Bestsellers");load();
  });
  el.querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{
    if(b.textContent!=="Confirm?")return b.textContent="Confirm?";
    if(await deleteRecord("products",list[b.dataset.d].id)){toast("Product deleted");load()}
  });
}

function bindListActions(container,arr,table){
  const add=$("#add");if(add)add.onclick=()=>edit(null);
  container.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>edit(arr[b.dataset.e]));
  container.querySelectorAll("[data-vis]").forEach(b=>b.onchange=async()=>{
    const r={...arr[b.dataset.vis],enabled:b.checked};
    const res=await saveRecord(table,r,true);
    if(res.error)return toast(res.error);
    toast(r.enabled?"Now visible on website":"Hidden from website");load();
  });
  container.querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{
    if(b.textContent!=="Confirm?")return b.textContent="Confirm?";
    if(await deleteRecord(table,arr[b.dataset.d].id)){toast("Deleted successfully");load()}
  });
}

function renderSettings(c){
  const s={...(window.NK_ANIM_DEFAULTS||{}),...((data.site_settings&&data.site_settings[0])||{id:1})};
  const infoKeys=["phone","whatsapp","address","opening_hours","email","instagram","facebook","logo_url"];
  const animBoolKeys=["animations","anim_scroll","anim_parallax","anim_hover","anim_float","anim_transitions"];
  c.innerHTML=`
    <form class="panel" id="settingsForm">
      <h2>Store Contact &amp; Branding</h2>
      <p style="color:var(--muted);margin:0 0 18px;font-size:13px">Changes here update your live website immediately.</p>
      <div class="settings-grid">
        ${infoKeys.map(k=>{
          if(textareas.includes(k)){
            return `<label>${LABELS[k]||k}<textarea name="${k}">${esc(s[k]||"")}</textarea></label>`;
          }
          if(k==="logo_url"){
            return `<label>${LABELS[k]||k}
              <input name="${k}" type="text" value="${esc(s[k]||"")}" placeholder="Leave blank for default assets/logo.png">
              <div class="preview-box">${s[k]?`<img src="${esc(s[k])}" class="preview-img" id="logoPrev">`:`<img src="assets/logo.png" class="preview-img" id="logoPrev" onerror="this.style.display='none'">`}<input type="file" accept="image/*" data-up="${k}"></div>
            </label>`;
          }
          return `<label>${LABELS[k]||k}<input name="${k}" type="text" value="${esc(s[k]||"")}"></label>`;
        }).join("")}
      </div>

      <h2 style="margin-top:28px;padding-top:20px;border-top:1px solid var(--line)">Website Animation Settings</h2>
      <p style="color:var(--muted);margin:0 0 14px;font-size:13px">Control motion across the public website without editing code.</p>
      <div class="settings-grid">
        ${animBoolKeys.map(k=>`<label class="switch-row"><span>${LABELS[k]||k}</span><input type="checkbox" class="switch" name="${k}" ${s[k]!==false?"checked":""}></label>`).join("")}
        <label>${LABELS.anim_speed}
          <select name="anim_speed">
            ${[["slow","Slow (Relaxed & Luxury)"],["normal","Normal (Balanced)"],["fast","Fast (Snappy)"]].map(([v,l])=>`<option value="${v}" ${(s.anim_speed||"normal")===v?"selected":""}>${l}</option>`).join("")}
          </select>
        </label>
      </div>

      <div class="editor-actions" style="justify-content:flex-start">
        <button class="primary" type="submit">Save All Settings</button>
      </div>
    </form>`;
  const f=$("#settingsForm");
  const up=f.querySelector("[data-up]");
  if(up)up.onchange=()=>{const file=up.files[0];if(file){const p=$("#logoPrev");p.style.display="block";p.src=URL.createObjectURL(file)}};
  f.onsubmit=async e=>{
    e.preventDefault();
    const o={id:1};
    for(const k of infoKeys){o[k]=f.elements[k].value.trim()}
    for(const k of animBoolKeys){o[k]=f.elements[k].checked}
    o.anim_speed=f.elements.anim_speed.value;
    if(up&&up.files[0]){
      const d=await resizeImage(up.files[0]);
      if(d){o.logo_url=sb?await toStorage(d):d}
    }
    const res=await saveRecord("site_settings",o,true);
    if(res.error)return toast(res.error);
    window.applyAnimFlags?.(o);
    toast("Settings & animation controls saved!");
    load();
  };
}

function edit(row){
  const f=$("#form"),keys=F[tab].split(",");
  const val=k=>row?.[k]??(k==="enabled"||k==="animations"?true:k==="rating"?5:k==="sort_order"?0:"");
  const title=`${row?"Edit":"Add"} ${TAB_META[tab]?.label?.replace(/s$/,"")||tab}`;
  f.innerHTML=`
    <div class="editor-head">
      <h2>${esc(title)}</h2>
      <button type="button" class="close-btn" id="closeModal" aria-label="Close">×</button>
    </div>
    ${keys.map(k=>{
      const label=LABELS[k]||k;
      if(bools.includes(k)){
        return `<label class="switch-row"><span>${label}</span><input type="checkbox" class="switch" name="${k}" ${val(k)?"checked":""}></label>`;
      }
      if(k==="category_id"){
        return `<label>${label}<select name="${k}" required>${(data.categories||[]).map(c=>`<option value="${esc(c.id)}" ${c.id===val(k)?"selected":""}>${esc(c.name)}</option>`).join("")}</select></label>`;
      }
      if(textareas.includes(k)){
        return `<label>${label}<textarea name="${k}" ${["review"].includes(k)?"required":""}>${esc(val(k))}</textarea></label>`;
      }
      if(k.endsWith("_url")){
        const curUrl=val(k);
        const fallbackSlug=slug(row?.name||row?.title||"");
        return `<label>${label}
          <input name="${k}" type="text" value="${esc(curUrl)}" placeholder="Paste URL or upload below (blank uses assets/${esc(fallbackSlug||"name")}.webp)">
          <div class="preview-box">
            <img id="editPrev" class="preview-img" src="${esc(curUrl||(fallbackSlug?"assets/"+fallbackSlug+".webp":""))}" ${curUrl||fallbackSlug?"":"hidden"} data-file="${fallbackSlug?"assets/"+esc(fallbackSlug):""}" onerror="this.hidden=true">
            <input type="file" accept="image/*" data-up="${k}">
          </div>
        </label>`;
      }
      return `<label>${label}<input name="${k}" type="${nums.includes(k)?"number":"text"}" ${k==="rating"?'min="1" max="5"':""} value="${esc(val(k))}" ${["name","title"].includes(k)?"required":""}></label>`;
    }).join("")}
    <p class="error" id="err"></p>
    <div class="editor-actions">
      <button type="button" class="btn outline" id="cancel">Cancel</button>
      <button class="primary" type="submit">Save Changes</button>
    </div>`;

  const close=()=>{$("#editor").hidden=true};
  $("#editor").hidden=false;
  $("#cancel").onclick=close;
  $("#closeModal").onclick=close;

  const up=f.querySelector("[data-up]");
  if(up)up.onchange=()=>{
    const file=up.files[0];
    if(file){const p=$("#editPrev");p.hidden=false;p.src=URL.createObjectURL(file)}
  };

  f.onsubmit=async e=>{
    e.preventDefault();
    const o={};
    for(const k of keys){
      const el=f.elements[k];
      o[k]=bools.includes(k)?el.checked:nums.includes(k)?(el.value===""?null:+el.value):el.value.trim();
    }
    for(const u of f.querySelectorAll("[data-up]")){
      const file=u.files[0];if(!file)continue;
      const dataUrl=await resizeImage(file);
      if(!dataUrl)return;
      o[u.dataset.up]=sb?await toStorage(dataUrl):dataUrl;
      if(!o[u.dataset.up])return;
    }
    if(tab==="site_settings")o.id=1;
    else if(row)o.id=row.id;
    else if(!sb)o.id="d"+Date.now();
    if(keys.includes("sort_order"))o.sort_order=o.sort_order??0;
    const res=await saveRecord(tab,o,Boolean(row));
    if(res.error)return $("#err").textContent=res.error;
    $("#editor").hidden=true;
    toast(row?"Updated successfully!":"Added successfully!");
    load();
  };
}

// Close modal on backdrop click or Escape
$("#editor").addEventListener("click",e=>{if(e.target===$("#editor"))$("#editor").hidden=true});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#editor").hidden)$("#editor").hidden=true});

async function resizeImage(file){
  const maxW=800,maxH=800,quality=0.8;
  return new Promise(resolve=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      URL.revokeObjectURL(url);
      const cvs=document.createElement("canvas");
      let w=img.width,h=img.height;
      if(w>maxW){h*=maxW/w;w=maxW}
      if(h>maxH){w*=maxH/h;h=maxH}
      cvs.width=w;cvs.height=h;
      cvs.getContext("2d").drawImage(img,0,0,w,h);
      resolve(cvs.toDataURL("image/jpeg",quality));
    };
    img.onerror=()=>resolve(null);
    img.src=url;
  });
}

async function enter(){$("#loginView").hidden=true;$("#appView").hidden=false;await load()}
$("#login").onclick=async()=>{
  if(!sb&&!isDemoMode){return $("#loginError").textContent="Supabase is not configured. Demo mode is only available on localhost."}
  if(sb){
    const {error}=await sb.auth.signInWithPassword({email:$("#email").value,password:$("#password").value});
    if(error)return $("#loginError").textContent=error.message;
    enter();return;
  }
  if($("#email").value==="admin"&&$("#password").value==="admin123"){enter()}
  else{$("#loginError").textContent="Invalid demo credentials. Use admin / admin123."}
};
$("#logout").onclick=async()=>{if(sb)await sb.auth.signOut();location.reload()};
sb?.auth.getSession().then(r=>r.data.session&&enter());

async function toStorage(d){
  const p=Date.now()+".jpg";
  const r=await sb.storage.from("media").upload(p,await(await fetch(d)).blob());
  if(r.error){$("#err").textContent=r.error.message;return null}
  return sb.storage.from("media").getPublicUrl(p).data.publicUrl;
}

if(isDemoMode){
  $("#demoBadge").hidden=false;
  $("#email").type="text";
  $("#email").placeholder="admin";
  $("#email").parentElement.firstChild.textContent="Username";
  $(".login-desc").textContent="Demo login: username admin, password admin123. Changes save in this browser and appear live on the website.";
}
["#email","#password"].forEach(s=>$(s).onkeydown=e=>{if(e.key==="Enter")$("#login").click()});
