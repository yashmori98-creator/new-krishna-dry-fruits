// Shared by website and admin: image fallback and demo data
window.slug=n=>String(n).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
window.nkimg=el=>{const base=el.dataset.file,ext=["webp","jpg","png","jpeg"],i=+el.dataset.try||0;
 if(i<ext.length){el.dataset.try=i+1;el.src=base+"."+ext[i];return}
 el.onerror=null;el.src="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#eadfca"/><text x="200" y="205" font-size="20" text-anchor="middle" fill="#54382a">${base.split("/").pop()}</text></svg>`)};
window.demoSeed=()=>{
 const cats=Object.keys(CATALOG),best=["Almonds","W320 Cashews","Pumpkin Seeds","Medjool Dates","Premium Dry Fruit Mix"];
 return{categories:cats.map((name,i)=>({id:name,name,image_url:"",starting_price:PRICES[name],sort_order:i+1,enabled:true})),
 products:cats.flatMap(c=>CATALOG[c].map(name=>({id:c+"/"+name,name,category_id:c,subcategory:"",description:"",image_url:"",starting_price:null,bestseller:best.includes(name),enabled:true}))),
 gallery:[1,2,3,4,5,6].map(i=>({id:"g"+i,title:"Gallery "+i,image_url:"",sort_order:i,enabled:true})),
 testimonials:[],
 site_settings:[{id:1,phone:"+917698667669",whatsapp:"917698667669",address:"",opening_hours:"",email:"",instagram:"",facebook:"",logo_url:"",animations:true}]};
};
window.demoGet=t=>{try{const v=localStorage.getItem("nk2_"+t);if(v)return JSON.parse(v)}catch(e){}return demoSeed()[t]};
// Apply the saved animation switch before the page paints
try{const k=localStorage.getItem("nk_anim");const on=k!==null&&!window.SUPABASE_CONFIG?.url?.includes("YOUR-PROJECT")?k==="1":demoGet("site_settings")[0].animations;if(!on)document.documentElement.classList.add("no-animations")}catch(e){}
