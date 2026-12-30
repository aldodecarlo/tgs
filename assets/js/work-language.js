(()=>{
const switches=document.querySelectorAll('.tgs-language button'),copy=document.querySelector('.tgs-copy');
let end;
switches.forEach(button=>button.onclick=()=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 clearTimeout(end);copy.classList.remove('reveal');
 copy.classList.toggle('reverse',button.lang==='en');
 switches.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 for(const block of copy.children){const off=block.lang!==button.lang;block.setAttribute('aria-hidden',String(off));block.inert=off}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){void copy.offsetWidth;copy.classList.add('reveal');end=setTimeout(()=>copy.classList.remove('reveal'),670)}
});
})();

document.addEventListener('DOMContentLoaded',()=>{
 const button=document.querySelector('.work-share');
 const mobile=/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) ||
   (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
 if(!button || !mobile || typeof navigator.share!=='function')return;
 const data={title:document.title,url:button.dataset.url};
 if(navigator.canShare && !navigator.canShare(data))return;
 button.hidden=false;
 button.addEventListener('click',async()=>{
   try{await navigator.share(data)}
   catch(error){if(error.name!=='AbortError')window.prompt('Copy link',data.url)}
 });
});
