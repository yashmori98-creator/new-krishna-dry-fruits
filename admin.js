const $=s=>document.querySelector(s),cfg=window.SUPABASE_CONFIG||{};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const isLocal=location.protocol==="file:"||location.hostname==="localhost"||["127.0.0.1","[::1]","[::]"].includes(location.hostname);
const isDemoMode=(!cfg.url||cfg.url.includes("YOUR-PROJECT"))&&isLocal;
const sb=cfg.url&&!cfg.url.includes("YOUR-PROJECT")?window.supabase.createClient(cfg.url,cfg.anonKey):null;

const F={products:"name,category_id,subcategory,description,image_url,starting_price,bestseller,enabled",categories:"name,image_url,starting_price,sort_order,enabled",gallery:"title,image_url,sort_order,enabled",testimonials:"name,review,rating,sort_order,enabled",site_settings:"phone,whatsapp,address,opening_hours,email,instagram,facebook,logo_url,animations"};
const bools=["enabled","bestseller","animations"],nums=["sort_order","rating","starting_price"];
let tab="overview",data={};

$("#connection").textContent=sb?"Supabase configured":(isDemoMode?"Demo mode — localStorage":"Add keys in supabase-config.js");

function demoSet(t,v){try{localStorage.setItem("nk2_"+t,JSON.stringify(v));return true}catch(e){alert("Browser storage is full. Delete some images and try again.");return false}}
async function load(){
 if(sb){for(const t in F){const r=await sb.from(t).select("*");if(r.error)return alert(r.error.message);data[t]=r.data.sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))}}
 else if(isDemoMode){for(const t in F)data[t]=demoGet(t)}
 show(tab);
}
function show(t){
 tab=t;$("#pageTitle").textContent=t.replace("site_","");
 $("#tabs").innerHTML=["overview",...Object.keys(F)].map(k=>`<button class="side-link ${k===t?"active":""}" data-t="${k}">${k.replace("site_","")}</button>`).join("");
 document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>show(b.dataset.t));
 const c=$("#content"),p=data.products;
 if(t==="overview"){c.innerHTML=`<div class="stats">${[["Active products",p.filter(x=>x.enabled).length],["Categories",data.categories.length],["Bestsellers",p.filter(x=>x.bestseller).length],["Hidden",p.filter(x=>!x.enabled).length]].map(([a,b])=>`<article class="panel"><small>${a}</small><strong>${b}</strong></article>`).join("")}</div>`;return}
 const one=t==="site_settings";
 c.innerHTML=`<button class="primary" id="add">${one?"Edit settings":"Add new"}</button><div class="list">${one?"":data[t].map((r,i)=>`<article class="item">${r.image_url?`<img src="${esc(r.image_url)}" alt="">`:""}<div><b>${esc(r.name||r.title)}</b><small>${r.enabled?"Visible":"Hidden"}</small></div><button data-e="${i}">Edit</button><button class="danger" data-d="${i}">Delete</button></article>`).join("")}</div>`;
 $("#add").onclick=()=>edit(one?data[t][0]:null);
 c.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>edit(data[t][b.dataset.e]));
 c.querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{if(b.textContent!=="Confirm delete"){b.textContent="Confirm delete";return}if(sb){const r=await sb.from(t).delete().eq("id",data[t][b.dataset.d].id);r.error?alert(r.error.message):load()}else{const arr=data[t];arr.splice(b.dataset.d,1);demoSet(t,arr);load()}});
}
function edit(row){
 const f=$("#form"),keys=F[tab].split(","),val=k=>row?.[k]??(k==="enabled"||k==="animations"?true:k==="rating"?5:k==="sort_order"?0:"");
 f.innerHTML=keys.map(k=>`<label>${k.replace(/_id|_url/,"").replace("_"," ")}${
 bools.includes(k)?`<input type="checkbox" name="${k}" ${val(k)?"checked":""}>`:
 k==="category_id"?`<select name="${k}" required>${data.categories.map(c=>`<option value="${c.id}" ${c.id===val(k)?"selected":""}>${esc(c.name)}</option>`).join("")}</select>`:
 `<input name="${k}" type="${nums.includes(k)?"number":"text"}" value="${esc(val(k))}" ${["name","title","review"].includes(k)?"required":""}>`}${k.endsWith("_url")?`<input type="file" accept="image/*" data-up="${k}">`:""}</label>`).join("")+`<p class="error" id="err"></p><button class="primary">Save</button><button type="button" id="cancel">Cancel</button>`;
 $("#editor").hidden=false;$("#cancel").onclick=()=>$("#editor").hidden=true;
 f.onsubmit=async e=>{
  e.preventDefault();const o={};
  for(const k of keys){const el=f.elements[k];o[k]=bools.includes(k)?el.checked:nums.includes(k)?(el.value===""?null:+el.value):el.value.trim()}
  for(const u of f.querySelectorAll("[data-up]")){const file=u.files[0];if(!file)continue;const dataUrl=await resizeImage(file);if(!dataUrl)return;o[u.dataset.up]=sb?await toStorage(dataUrl):dataUrl;if(!o[u.dataset.up])return}
  if(tab==="site_settings")o.id=1;else if(row)o.id=row.id;else if(!sb)o.id="d"+Date.now();
  if(keys.includes("sort_order"))o.sort_order=o.sort_order??0;
  if(sb){const r=await sb.from(tab).upsert(o);if(r.error)return $("#err").textContent=r.error.message;}
  else{const arr=data[tab];if(row){const idx=arr.findIndex(x=>x.id===row.id);if(idx>=0)arr[idx]=o}else arr.push(o);if(!demoSet(tab,arr))return;}
  $("#editor").hidden=true;load();
 };
}
async function resizeImage(file){const maxW=700,maxH=700,quality=0.75;return new Promise(resolve=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);const cvs=document.createElement("canvas");let w=img.width,h=img.height;if(w>maxW){h*=maxW/w;w=maxW}if(h>maxH){w*=maxH/h;h=maxH}cvs.width=w;cvs.height=h;const ctx=cvs.getContext("2d");ctx.drawImage(img,0,0,w,h);resolve(cvs.toDataURL("image/jpeg",quality))};img.src=url})}
async function enter(){$("#loginView").hidden=true;$("#appView").hidden=false;await load()}
$("#login").onclick=async()=>{
 if(!sb&&!isDemoMode){return $("#loginError").textContent="Supabase is not configured. Demo mode is only available on localhost."}
 if(sb){const {error}=await sb.auth.signInWithPassword({email:$("#email").value,password:$("#password").value});if(error)return $("#loginError").textContent=error.message;enter();return}
 if($("#email").value==="admin"&&$("#password").value==="admin123"){enter()}else{$("#loginError").textContent="Invalid demo credentials."}
};
$("#logout").onclick=async()=>{if(sb)await sb.auth.signOut();location.reload()};
sb?.auth.getSession().then(r=>r.data.session&&enter());
async function toStorage(d){const p=Date.now()+".jpg",r=await sb.storage.from("media").upload(p,await(await fetch(d)).blob());if(r.error){$("#err").textContent=r.error.message;return null}return sb.storage.from("media").getPublicUrl(p).data.publicUrl}
if(isDemoMode)$("#demoBadge").style.display="";
if(!sb){
 $("#email").type="text";$("#email").parentNode.firstChild.textContent="Username";
 $("#loginView h2").nextElementSibling.textContent=isDemoMode?"Demo mode: username admin, password admin123":"Demo login works only on http://localhost:8000/admin.html";
 $("#password").onkeydown=e=>{if(e.key==="Enter")$("#login").click()};
}
if(isDemoMode){$("#email").type="text";$("#email").parentElement.firstChild.textContent="Username";$("#loginView p:not(.eyebrow)").textContent="Demo login: admin / admin123. Changes stay in this browser only."}
["#email","#password"].forEach(s=>$(s).onkeydown=e=>{if(e.key==="Enter")$("#login").click()});
// Dashboard animation switch
const baseShow=show;
show=t=>{baseShow(t);if(t!=="overview")return;
 const s=data.site_settings[0]||{id:1,animations:true};
 $("#content").insertAdjacentHTML("beforeend",`<label class="panel" style="display:flex;gap:12px;align-items:center"><input type="checkbox" id="anim" class="switch" role="switch" ${s.animations?"checked":""}> Website animations: <b>${s.animations?"ON":"OFF"}</b>${matchMedia("(prefers-reduced-motion: reduce)").matches?"<small>This device has reduce motion on, so animations stay off here.</small>":""}</label>`);
 $("#anim").onchange=async e=>{const o={...s,id:1,animations:e.target.checked};
  if(sb){const r=await sb.from("site_settings").upsert(o);if(r.error)return alert(r.error.message)}else if(!demoSet("site_settings",[o]))return;
  load()};
};
