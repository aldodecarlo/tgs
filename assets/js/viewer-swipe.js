(() => {
  const plates = document.querySelector('.plates');
  const links = [...plates.querySelectorAll('a')];
  const frame = document.createElement('div');
  frame.style.cssText = 'position:relative;overflow:hidden;user-select:none;-webkit-user-select:none';
  links[0].before(frame);
  frame.append(...links);
  for (const link of links) {
    link.draggable = false;
    link.querySelector('img').draggable = false;
    link.style.webkitTouchCallout = 'none';
  }
  setup(document.querySelector('#viewer'), false);
  setup(frame, true);

  function setup(viewer, inline) {
  const active = () => inline ? frame.querySelector('a:not([hidden]) img') : viewer.querySelector('img');
  let photo = active();
  const urls = Array.from(document.querySelectorAll('.plates a'), a => a.href);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const layers = [0,1].map(() => {
    const img = new Image();
    img.alt = '';
    img.setAttribute('aria-hidden','true');
    Object.assign(img.style,{position:'absolute',pointerEvents:'none',display:'none'});
    viewer.append(img);
    return img;
  });
  const [current, adjacent] = layers;
  let drag, blocked = false, animation, cache = [];
  if (!inline) {
  photo.draggable = false;
  Object.assign(photo.style,{userSelect:'none',webkitTouchCallout:'none',cursor:'grab'});
  }
  viewer.style.touchAction = 'pan-y pinch-zoom';
  viewer.style.overflow = 'hidden';

  function neighbor(step) {
    return urls[(urls.indexOf(photo.src)+step+urls.length)%urls.length];
  }
  function preload() {
    if (!viewer.open) return;
    cache = [...new Set([neighbor(-1),neighbor(1)])].map(src => {
      const img = new Image();
      img.src = src;
      img.decode().catch(()=>{});
      return img;
    });
  }
  if(!inline) new MutationObserver(preload).observe(viewer,{attributes:true,attributeFilter:['open']});
  if(!inline) photo.addEventListener('load',preload);

  function clear() {
    animation?.cancel();
    animation = null;
    photo.style.opacity = '';
    if(inline) for(const link of links) link.style.opacity = '';
    for (const img of layers) {
      img.getAnimations().forEach(a=>a.cancel());
      img.style.display = 'none';
    }
  }
  const translate = x => 'translate3d('+x+'px,0,0)';
  function prepare(d, direction) {
    d.direction = direction;
    current.src = photo.src;
    adjacent.src = neighbor(direction);
    const next = cache.find(img=>img.src===adjacent.src);
    const width = img => img?.naturalHeight ?
      Math.min(d.w,d.h*img.naturalWidth/img.naturalHeight) : d.w;
    d.distance = (width(photo)+width(next))/2 + Math.min(42,d.w*.055);
    for(const img of layers) Object.assign(img.style,{
      left:d.left+'px',top:d.top+'px',width:d.w+'px',height:d.h+'px',display:'block'
    });
    if(inline) for(const link of links) link.style.opacity = '0';
    else photo.style.opacity = '0';
  }
  function move(d,dx) {
    if (reduced.matches) return;
    const direction = dx<0 ? 1 : -1;
    if (d.direction!==direction) prepare(d,direction);
    d.offset = -direction*Math.min(Math.abs(dx),d.distance);
    current.style.transform = translate(d.offset);
    adjacent.style.transform = translate(d.offset+direction*d.distance);
    adjacent.style.opacity = Math.min(1,Math.abs(dx)/55);
  }
  function finish(e,cancel=false) {
    if (!drag || (e && drag.id!==e.pointerId)) return;
    const d=drag;
    drag=null;
    if (viewer.hasPointerCapture(d.id)) viewer.releasePointerCapture(d.id);
    photo.style.cursor=inline?'':'grab';
    if(cancel){ clear(); return; }
    const dx=e.clientX-d.x;
    blocked=d.active || Math.hypot(dx,e.clientY-d.y)>7;
    if(!d.active) return;
    if(dx && Math.sign(dx)!==-d.direction) move(d,dx);
    const speed=e.timeStamp-d.time<90 ? d.speed : 0;
    const flick=Math.abs(dx)>18 && speed*Math.sign(dx)>.42;
    const change=flick || Math.abs(dx)>=Math.min(86,d.w*.16);
    if(change) {
      if(inline) plates.querySelectorAll('button')[dx<0?1:0].click();
      else viewer.querySelector(dx<0?'#next':'#prev').click();
    }
    if(reduced.matches || !d.direction){clear();return;}
    const target=change ? -d.direction*d.distance : 0;
    const duration=Math.min(315,150+Math.abs(target-d.offset)*.24/(1+Math.abs(speed)));
    const timing={duration,easing:'cubic-bezier(.2,.72,.24,1)',fill:'forwards'};
    animation=current.animate([
      {transform:translate(d.offset),opacity:1},
      {transform:translate(target),opacity:change?0:1}
    ],timing);
    adjacent.animate([
      {transform:translate(d.offset+d.direction*d.distance),opacity:adjacent.style.opacity},
      {transform:translate(target+d.direction*d.distance),opacity:change?1:0}
    ],timing);
    animation.onfinish=event=>{if(event.target===animation)clear()};
  }
  viewer.addEventListener('pointerdown',e=>{
    if(!e.isPrimary){finish(null,true);return;}
    blocked=false;
    clear();
    photo=active();
    if(e.button!==0 || ![viewer,photo].includes(e.target) || window.visualViewport?.scale>1.01)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,speed:0,
      w:photo.clientWidth,h:photo.clientHeight,left:photo.offsetLeft,top:photo.offsetTop};
  });
  viewer.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active){
      if(Math.abs(dx)<Math.max(6,Math.abs(dy)*1.2))return;
      drag.active=true;
      viewer.setPointerCapture(e.pointerId);
      photo.style.cursor='grabbing';
    }
    const dt=e.timeStamp-drag.time;
    if(dt>0)drag.speed=(e.clientX-drag.last)/dt;
    drag.time=e.timeStamp;
    drag.last=e.clientX;
    move(drag,dx);
  });
  viewer.addEventListener('pointerup',e=>finish(e));
  viewer.addEventListener('pointercancel',e=>finish(e,true));
  viewer.addEventListener('lostpointercapture',e=>{if(e.target===viewer)finish(e,true)});
  viewer.addEventListener('keydown',()=>{finish(null,true);clear()});
  viewer.addEventListener('close',()=>{finish(null,true);clear();blocked=false;cache=[]});
  viewer.addEventListener('click',e=>{
    if(blocked && e.detail && !e.target.closest('button')){
      e.preventDefault();
      e.stopImmediatePropagation();
      blocked=false;
    }
  },true);
  if(inline) {
    plates.addEventListener('pointerdown', e=>{if(e.target.closest('button'))clear()});
    plates.addEventListener('keydown',clear);
  }
  }
})();
