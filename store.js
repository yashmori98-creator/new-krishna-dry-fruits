// Shared by website and admin: image fallback, animation defaults, and demo data
window.slug=n=>String(n).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
window.nkimg=el=>{const base=el.dataset.file,ext=["webp","jpg","png","jpeg"],i=+el.dataset.try||0;
 if(i<ext.length){el.dataset.try=i+1;el.src=base+"."+ext[i];return}
 el.onerror=null;el.src="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#eadfca"/><text x="200" y="205" font-size="20" text-anchor="middle" fill="#54382a">${base.split("/").pop()}</text></svg>`)};

window.NK_ANIM_DEFAULTS={
 animations:true,
 anim_scroll:true,
 anim_parallax:true,
 anim_hover:true,
 anim_float:true,
 anim_transitions:true,
 anim_speed:"normal"
};

window.NK_SPEED_MAP={slow:1.45,normal:1,fast:0.62};

window.applyAnimFlags=s=>{
 const root=document.documentElement;
 const cfg={...window.NK_ANIM_DEFAULTS,...(s||{})};
 const master=cfg.animations!==false;
 root.classList.toggle("no-animations",!master);
 root.classList.toggle("no-scroll-anim",!master||cfg.anim_scroll===false);
 root.classList.toggle("no-parallax",!master||cfg.anim_parallax===false);
 root.classList.toggle("no-hover-anim",!master||cfg.anim_hover===false);
 root.classList.toggle("no-float",!master||cfg.anim_float===false);
 root.classList.toggle("no-transitions",!master||cfg.anim_transitions===false);
 const speed=cfg.anim_speed==="slow"||cfg.anim_speed==="fast"?cfg.anim_speed:"normal";
 root.style.setProperty("--anim-scale",String(window.NK_SPEED_MAP[speed]));
 try{localStorage.setItem("nk_anim_cfg",JSON.stringify(cfg));localStorage.setItem("nk_anim",master?"1":"0")}catch(e){}
 return cfg;
};

window.demoSeed=()=>{
 const cats=Object.keys(CATALOG),best=["Almonds","W320 Cashews","Pumpkin Seeds","Medjool Dates","Premium Dry Fruit Mix"];
 return{
  categories:cats.map((name,i)=>({id:name,name,image_url:"",starting_price:PRICES[name],sort_order:i+1,enabled:true})),
  products:cats.flatMap(c=>CATALOG[c].map(name=>({id:c+"/"+name,name,category_id:c,subcategory:"",description:"",image_url:"",starting_price:null,bestseller:best.includes(name),enabled:true}))),
  gallery:[1,2,3,4,5,6].map(i=>({id:"g"+i,title:"Gallery "+i,image_url:"",sort_order:i,enabled:true})),
  testimonials:[],
  site_settings:[{id:1,phone:"+917698667669",whatsapp:"917698667669",address:"",opening_hours:"",email:"",instagram:"",facebook:"",logo_url:"",...window.NK_ANIM_DEFAULTS}]
 };
};

window.demoGet=t=>{try{const v=localStorage.getItem("nk2_"+t);if(v)return JSON.parse(v)}catch(e){}return demoSeed()[t]};

// Apply saved animation settings before paint to prevent flash
try{
 const raw=localStorage.getItem("nk_anim_cfg");
 const cached=raw?JSON.parse(raw):null;
 const s=(!window.SUPABASE_CONFIG?.url?.includes("YOUR-PROJECT")&&cached)?cached:(demoGet("site_settings")[0]||cached);
 window.applyAnimFlags(s);
}catch(e){}
