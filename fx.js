const root=document.documentElement,calm=matchMedia("(prefers-reduced-motion: reduce)");
window.animOn=()=>!root.classList.contains("no-animations")&&!calm.matches;
window.viewChange=fn=>animOn()&&document.startViewTransition?document.startViewTransition(fn):fn();
addEventListener("scroll",()=>{
 document.querySelector(".site-header").classList.toggle("shrink",scrollY>60);
 const y=animOn()&&scrollY<900?scrollY:0;
 document.querySelectorAll(".hero-gold-panel,.floating-note,.hero-spark").forEach((e,i)=>e.style.translate=y?`0 ${y*(i?-.12:.16)}px`:"");
},{passive:true});
const box=document.createElement("dialog");box.className="lightbox";box.innerHTML='<img alt="">';document.body.append(box);box.onclick=()=>box.close?box.close():box.removeAttribute("open");
const open=f=>{const i=f?.querySelector("img");if(!i)return;box.firstChild.src=i.src;box.firstChild.alt=i.alt;box.showModal?box.showModal():box.setAttribute("open","")};
const gallery=document.querySelector("#galleryGrid");
gallery.onclick=e=>open(e.target.closest("figure"));
gallery.onkeydown=e=>{if(e.key==="Enter")open(e.target.closest("figure"))};
