(() => {
  const opening = document.querySelector('.opening');
  const dots = [...opening.querySelectorAll('.sequence .dot')];
  const controls = [...document.querySelectorAll('.opening .to-model'), ...dots];
  // Small brightness grids in photo order also work in offline file previews.
  const maps = JSON.parse(document.getElementById('photo-luma').textContent)
    .map(([w,h,data]) => [w,h,atob(data)]);
  const style = document.createElement('style');
  style.textContent = `
    .opening > .sequence .dot {color:var(--dot-ink)}
    .opening > .sequence .dot:is(:hover,[aria-current=true]):before {background:currentColor}
  `;
  document.head.append(style);

  function tone([w,h,map], box, rect, dot) {
    // Match object-fit: cover, with the photo centred in the opening.
    const scale = Math.max(box.width/w,box.height/h);
    const x = rect.left + rect.width/2 - box.left - box.width/2;
    const y = rect.top + rect.height/2 - box.top - box.height/2;
    const radius = dot ? 5 : rect.width/2;
    let dark = 0, total = 0;
    for(let dx=-radius; dx<=radius; dx+=3) {
      for(let dy=-6; dy<=6; dy+=3) {
        const col = Math.min(95,Math.max(0,Math.floor(96*(.5+(x+dx)/(w*scale)))));
        const row = Math.min(59,Math.max(0,Math.floor(60*(.5+(y+dy)/(h*scale)))));
        const value = map.charCodeAt(row*96+col);
        if(value<118) dark++;
        total++;
      }
    }
    const black = dark <= total/2;
    return {black};
  }

  let previous = -1;
  function refresh(force=false) {
    const index = Math.max(0,dots.findIndex(d=>d.getAttribute('aria-current')==='true'));
    if((!force && previous===index) || opening.querySelector('#fullPhotos[open]')) return;
    previous = index;
    const box = opening.getBoundingClientRect();
    const tones = controls.map(el=>tone(maps[index],box,el.getBoundingClientRect(),
      dots.includes(el)));
    controls.forEach((el,i)=>{
      const {black} = tones[i];
      const color = black ? '#000' : '#fff';
      if(dots.includes(el)) el.style.setProperty('--dot-ink',color);
      else {
        el.style.color = color;
      }
    });
  }
  const changes = new MutationObserver(()=>refresh());
  dots.forEach(dot=>changes.observe(dot,{attributeFilter:['aria-current']}));
  const resize = new ResizeObserver(()=>refresh(true));
  resize.observe(opening);
  opening.addEventListener('close',()=>requestAnimationFrame(()=>refresh(true)),true);
  document.fonts.ready.then(()=>refresh(true));
  refresh();
})();
