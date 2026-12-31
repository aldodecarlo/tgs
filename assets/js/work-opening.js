(()=>{
const options=document.getElementById('arOptions');
if(options){
 document.getElementById('viewAR').onclick=()=>options.showModal();
 options.addEventListener('click',e=>{if(e.target.closest('a'))options.close()});
}
const opening=document.querySelector('.opening'),plates=opening.querySelector('.plates');
const photos=[...plates.querySelectorAll('img')],dots=[...opening.querySelectorAll('.dot')];
const title=document.title.split(' — ')[0];
if(photos.length===2){
 for(const photo of photos.slice()){const copy=photo.parentElement.cloneNode(true);plates.append(copy);photos.push(copy.querySelector('img'))}
}
let index=0,drag=null;
const iphone=/iPhone/i.test(navigator.userAgent);
let fullPhotos,counter;
if(iphone){
 const sequence=opening.querySelector('.sequence');
 fullPhotos=document.createElement('dialog');
 fullPhotos.id='fullPhotos';
 fullPhotos.setAttribute('aria-label',title+' · Full photographs');
 fullPhotos.innerHTML='<div class="photoBar"><output></output><button type="button" class="closePhoto" aria-label="Close photographs">×</button></div>';
 counter=fullPhotos.querySelector('output');
 opening.insertBefore(fullPhotos,plates);
 const portrait=matchMedia('(orientation: portrait)');
 function syncOrientation(){
  drag=null;
  if(!portrait.matches&&fullPhotos.open)fullPhotos.close();
  plates.setAttribute('aria-haspopup',portrait.matches?'dialog':'false');
  plates.setAttribute('aria-label',portrait.matches?title+'. Tap to view the full photographs.':'Photographs of '+title);
 }
 portrait.addEventListener('change',syncOrientation);
 syncOrientation();
 fullPhotos.querySelector('button').onclick=()=>fullPhotos.close();

 // Distinguish the actual contained photograph from the empty space in its box.
 function outsidePhoto(e){
  if(!plates.contains(e.target))return true;
  const photo=photos[index],box=plates.getBoundingClientRect();
  if(!photo.naturalWidth||!photo.naturalHeight)return false;
  const scale=Math.min(box.width/photo.naturalWidth,box.height/photo.naturalHeight);
  return Math.abs(e.clientX-box.left-box.width/2)>photo.naturalWidth*scale/2 ||
         Math.abs(e.clientY-box.top-box.height/2)>photo.naturalHeight*scale/2;
 }
 let frameTap=null;
 fullPhotos.addEventListener('pointerdown',e=>{
  frameTap=e.isPrimary&&e.button===0&&!e.target.closest('button')&&outsidePhoto(e)?e:null;
 });
 fullPhotos.addEventListener('pointermove',e=>{
  if(frameTap&&Math.hypot(e.clientX-frameTap.clientX,e.clientY-frameTap.clientY)>5)frameTap=null;
 });
 fullPhotos.addEventListener('pointercancel',()=>{frameTap=null});
 fullPhotos.addEventListener('pointerup',e=>{
  const start=frameTap;
  frameTap=null;
  if(start&&start.pointerId===e.pointerId&&!e.target.closest('button')&&
     Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<=5&&outsidePhoto(e))fullPhotos.close();
 });
 fullPhotos.onclose=()=>{
  drag=null;
  fullPhotos.after(plates,sequence);
  layout();
  plates.focus({preventScroll:true});
 };
 const expand=()=>{
  if(!portrait.matches||fullPhotos.open)return;
  fullPhotos.append(plates,sequence);
  fullPhotos.showModal();
  layout();
 };
 plates.addEventListener('click',e=>{if(e.detail===0)expand()});
 plates.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();expand()}
 });
 plates.addEventListener('pointerup',e=>{
  if(!portrait.matches||!drag||drag.id!==e.pointerId||drag.active||fullPhotos.open)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9){
   drag=null;
   expand();
  }
 });
}
const count=photos.length,wrap=i=>(i+count)%count;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Keep the cover and next frame available. Start the opposite slide on intent.
function prepare(i){
 const photo=photos[wrap(i)];
 if(photo.dataset.src){
  photo.loading='eager';
  photo.addEventListener('load',()=>photo.style.removeProperty('visibility'),{once:true});
  photo.addEventListener('error',()=>{
   photo.dataset.src=photo.getAttribute('src');
   photo.removeAttribute('src');
  },{once:true});
  const source=photo.previousElementSibling;
  if(source?.dataset.srcset)source.srcset=source.dataset.srcset;
  photo.src=photo.dataset.src;
  delete photo.dataset.src;
 }
 return photo;
}
let pending=0;
function layout(offset=0,animate=false){
 if(counter)counter.textContent=String(index%dots.length+1).padStart(2,"0")+" / "+String(dots.length).padStart(2,"0");
 photos.forEach((photo,j)=>{
  let slot=wrap(j-index);
  if(slot>count/2)slot-=count;
  const previous=Number(photo.dataset.slot);
  const jumps=Math.abs(previous-slot)>count/2;
  photo.style.transition=animate&&!reduced.matches&&!jumps?'transform 460ms cubic-bezier(.22,.7,.25,1)':'none';
  photo.dataset.slot=slot;
  photo.style.transform='translate3d('+(slot*100+offset)+'%,0,0)';
  photo.setAttribute('aria-hidden',String(j!==index));
  if(j<dots.length)dots[j].setAttribute('aria-current',String(j===index%dots.length));
  if(slot===1 || (slot===-1 && index!==0))prepare(j).loading='eager';
 });
}
function show(i,animate=true){
 const token=++pending, next=wrap(i), target=prepare(next);
 const commit=()=>{if(token===pending){index=next;layout(0,animate)}};
 if(next===index || (target.complete && target.naturalWidth))commit();
 else{
  layout(0,animate);
  target.addEventListener('load',commit,{once:true});
 }
}
dots.forEach((dot,i)=>{
 dot.addEventListener('pointerenter',()=>prepare(i));
 dot.addEventListener('focus',()=>prepare(i));
});
dots.forEach((dot,i)=>dot.onclick=()=>show(dots.length===2&&index%dots.length!==i?index+1:dots.length===2?index:i));
opening.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 const destination=wrap(index+(e.key==='ArrowRight'?1:-1));
 show(destination);
 if(dots.includes(e.target))dots[destination%dots.length].focus({preventScroll:true});
};
plates.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 ++pending;
 prepare(index-1);prepare(index+1);
 plates.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp};
};
plates.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(!drag.active&&Math.abs(dx)>Math.max(5,Math.abs(e.clientY-drag.y)))drag.active=true;
 if(drag.active && prepare(index+(dx<0?1:-1)).naturalWidth)layout(Math.max(-100,Math.min(100,dx*100/plates.clientWidth)));
};
plates.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 const threshold=Math.min(100,plates.clientWidth*.17);
 const flick=Math.abs(dx)>24&&Math.abs(dx)>.45*(e.timeStamp-drag.time);
 drag=null;
 const change=Math.abs(dx)>Math.abs(dy)&&(Math.abs(dx)>threshold||flick);
 show(index+(change?(dx<0?1:-1):0));
};
plates.onpointercancel=plates.onlostpointercapture=()=>{if(drag){drag=null;layout(0,true)}};
document.addEventListener('sand-first-photo',()=>show(0,false));
document.querySelectorAll('a[href^="#"]').forEach(link=>{
 link.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const target=document.getElementById(link.hash.slice(1));
  if(!target)return;
  e.preventDefault();
  target.scrollIntoView({block:'start'});
 });
});
show(0,false);
// Small mobile slides can be fetched before the first swipe.
if(tgsFastMedia){
 const warmSlides=()=>photos.forEach((_,i)=>prepare(i));
 if(!tgsTablet)warmSlides();
 else{
  // First and next slide are already queued. Do not compete with 3D for the rest.
  const stage=document.querySelector('.artstage');
  const observer=new MutationObserver(()=>{if(stage.classList.contains('ready'))finish()});
  const timer=setTimeout(finish,1800);
  function finish(){clearTimeout(timer);observer.disconnect();warmSlides()}
  if(stage.classList.contains('ready'))finish();
  else observer.observe(stage,{attributes:true,attributeFilter:['class']});
 }
}
})();
