const $=s=>document.querySelector(s),cfg=window.SUPABASE_CONFIG||{};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const isLocal=location.hostname==="localhost"||location.hostname==="127.0.0.1";
const isDemoMode=(!cfg.url||cfg.url.includes("YOUR-PROJECT"))&&isLocal;
const sb=cfg.url&&!cfg.url.includes("YOUR-PROJECT")?window.supabase.createClient(cfg.url,cfg.anonKey):null;

const STORAGE_KEYS={products:"nk_demo_products",categories:"nk_demo_categories",gallery:"nk_demo_gallery",testimonials:"nk_demo_testimonials",settings:"nk_demo_settings"};
const DEMO_SEED={
 products:[
  {id:"d1",name:"California Almonds",category_id:"Nuts",subcategory:"Premium",description:"Crunchy wholesome almonds.",image_url:"",starting_price:850,bestseller:true,enabled:true,sort_order:1},
  {id:"d2",name:"W320 Cashews",category_id:"Nuts",subcategory:"W320",description:"Creamy cashew nuts.",image_url:"",starting_price:700,bestseller:true,enabled:true,sort_order:2},
  {id:"d3",name:"Medjool Dates",category_id:"Dates & Khajoor",subcategory:"Premium",description:"Soft juicy dates.",image_url:"",starting_price:450,bestseller:true,enabled:true,sort_order:3},
  {id:"d4",name:"Roasted Makhana",category_id:"Makhana",subcategory:"Plain",description:"Crunchy fox nuts.",image_url:"",starting_price:120,bestseller:true,enabled:true,sort_order:4}
 ],
 categories:[
  {id:"c1",name:"Nuts",image_url:"",starting_price:null,sort_order:1,enabled:true},
  {id:"c2",name:"Seeds",image_url:"",starting_price:null,sort_order:2,enabled:true},
  {id:"c3",name:"Dried Fruits",image_url:"",starting_price:null,sort_order:3,enabled:true},
  {id:"c4",name:"Dates & Khajoor",image_url:"",starting_price:null,sort_order:4,enabled:true},
  {id:"c5",name:"Makhana",image_url:"",starting_price:null,sort_order:5,enabled:true}
 ],
 gallery:[
  {id:"g1",title:"Premium Dry Fruits",image_url:"",sort_order:1,enabled:true},
  {id:"g2",title:"Fresh Nuts",image_url:"",sort_order:2,enabled:true}
 ],
 testimonials:[
  {id:"t1",name":"Rahul Sharma",review:"Best quality dry fruits in Ahmedabad!",rating:5,sort_order:1,enabled:true}
 ],
 settings:{id:1,store_name:"New Krishna Dry Fruits and More",phone:"+91 76986 67669",whatsapp:"+91 76986 67669",address:"Nr. Star Bazar, C-04, Home Town-5, New Ranip, Ahmedabad",opening_hours:"10:00 AM – 8:00 PM",email:"",instagram:"",facebook:"",logo_url:"",animations:true}
};

const F={products:"name,category_id,subcategory,description,image_url,starting_price,bestseller,enabled",categories:"name,image_url,starting_price,sort_order,enabled",gallery:"title,image_url,sort_order,enabled",testimonials:"name,review,rating,sort_order,enabled",site_settings:"phone,whatsapp,address,opening_hours,email,instagram,facebook,logo_url,animations"};
const bools=["enabled","bestseller","animations"],nums=["sort_order","rating","starting_price"];
let tab="overview",data={};

$("#connection").textContent=sb?"Supabase configured":(isDemoMode?"Demo mode — localStorage":"Add keys in supabase-config.js");

function demoGet(key){try{const raw=localStorage.getItem(STORAGE_KEYS[key]);return raw?JSON.parse(raw):JSON.parse(JSON.stringify(DEMO_SEED[key]))}catch(e){return JSON.parse(JSON.stringify(DEMO_SEED[key]))}}
function demoSet(key,val){try{localStorage.setItem(STORAGE_KEYS[key],JSON.stringify(val));return true}catch(e){if(e.name==="QuotaExceededError"){alert("Browser storage is full. Please delete some items or images before adding more.");return false}return false}}
async function load(){
 if(sb){for(const t in F){const r=await sb.from(t).select("*");if(r.error)return alert(r.error.message);data[t]=r.data.sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))}}
 else{data.products=demoGet("products");data.categories=demoGet("categories");data.gallery=demoGet("gallery");data.testimonials=demoGet("testimonials");data.site_settings=[demoGet("settings")]}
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
  for(const u of f.querySelectorAll("[data-up]")){const file=u.files[0];if(!file)continue;const dataUrl=await resizeImage(file);if(!dataUrl)return;o[u.dataset.up]=dataUrl}
  if(tab==="site_settings")o.id=1;else if(row)o.id=row.id;else o.id="d"+Date.now();
  o.sort_order=o.sort_order??0;
  if(sb){const r=await sb.from(tab).upsert(o);if(r.error)return $("#err").textContent=r.error.message;}
  else{const arr=data[t];if(row){const idx=arr.findIndex(x=>x.id===row.id);if(idx>=0)arr[idx]=o}else arr.push(o);if(!demoSet(t,arr))return;}
  $("#editor").hidden=true;load();
 };
}
async function resizeImage(file){const maxW=1200,maxH=1200,quality=0.75;return new Promise(resolve=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);const cvs=document.createElement("canvas");let w=img.width,h=img.height;if(w>maxW){h*=maxW/w;w=maxW}if(h>maxH){w*=maxH/h;h=maxH}cvs.width=w;cvs.height=h;const ctx=cvs.getContext("2d");ctx.drawImage(img,0,0,w,h);cvs.toBlob(b=>{resolve(b?URL.createObjectURL(b):null)},"image/jpeg",quality)};img.src=url})}
async function enter(){$("#loginView").hidden=true;$("#appView").hidden=false;await load()}
$("#login").onclick=async()=>{
 if(!sb&&!isDemoMode){return $("#loginError").textContent="Supabase is not configured. Demo mode is only available on localhost."}
 if(sb){const {error}=await sb.auth.signInWithPassword({email:$("#email").value,password:$("#password").value});if(error)return $("#loginError").textContent=error.message;enter();return}
 if($("#email").value==="admin"&&$("#password").value==="admin123"){enter()}else{$("#loginError").textContent="Invalid demo credentials."}
};
$("#logout").onclick=async()=>{if(sb)await sb.auth.signOut();location.reload()};
sb?.auth.getSession().then(r=>r.data.session&&enter());
