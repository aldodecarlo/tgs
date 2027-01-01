;(()=>{
const panel=document.getElementById('work3d'),gl=panel.getContext('webgl2',{alpha:true,antialias:true}),rest=document.getElementById('straight'),frame=panel.parentElement;
if(!gl)return;
const workTexture=document.currentScript.dataset.workTexture;
const threshold=workTexture?.length ? .5 : .45;
panel.addEventListener('webglcontextlost',()=>frame.classList.remove('ready'));
const program=gl.createProgram();
function compile(kind,source){let s=gl.createShader(kind);gl.shaderSource(s,'#version 300 es\n'+source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
compile(gl.VERTEX_SHADER,`
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float kind;
uniform vec2 angle,scale;uniform float detail;
out vec3 local,N;out float type;
void main(){
 float c=cos(angle.x),s=sin(angle.x),b=cos(angle.y),a=sin(angle.y);
 mat3 R=mat3(1.,0.,0.,0.,b,a,0.,-a,b)*mat3(c,0.,-s,0.,1.,0.,s,0.,c);
 vec3 q=R*(p-vec3(-16.75,36.3,1.9)*detail);
 gl_Position=vec4(q.xy*scale,-.007*q.z,1.-q.z*mix(.003,.011,detail));N=kind==5.?n:R*n;local=p;type=kind;
}`);
compile(gl.FRAGMENT_SHADER,`
precision highp float;in vec3 local,N;in float type;uniform sampler2D paint;uniform vec2 effect;uniform float detail;out vec4 color;
float noise(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(12.9898,78.233)))*43758.545);}
void main(){
 if(type>5.5){
  color=vec4(vec3(244.,75.,150.)/255.,(type>6.5?1.0:.42)*effect.y);
  return;
 }
 if(type>4.5){
  float r=length(N.xy);
  float halo=(.74*exp(-r*r*39.)+.36*exp(-r*r*5.5))*(1.-smoothstep(.72,1.,r));
  color=vec4(vec3(1.),effect.x*halo);
  return;
 }
 vec3 n=normalize(N),L=normalize(vec3(-.57,-.72,.88));float light=dot(n,L);
 if(type<1.5){
 vec2 uv=local.xy/vec2(67.,100.)+.5;
 vec2 p=vec2(7.,6.)+uv*vec2(476.,737.);
 vec2 ij=clamp(floor(uv*vec2(6.,11.)+.5),vec2(1.),vec2(5.,10.));
 // Match all ten rows of photographed nail heads before rendering geometry.
 vec2 center=vec2(245.5+(ij.x-3.)*81.6,66.5+(ij.y-1.)*67.85);
 center.x+=mix(3.,-1.6,uv.y);
 vec2 delta=p-center;
 vec2 pix=vec2(1./1920.,1./1200.);
 vec2 tex=(p+vec2(716.,226.))*pix;
 vec3 base=texture(paint,tex).rgb;
 float weight=1.-smoothstep(.58,1.,length(delta/vec2(15.,17.)));
 if(weight>.0){
 vec3 total=vec3(0.); float den=0.;
 for(int i=0;i<16;i++){
 float a=float(i)*.3926991;
 vec2 v=vec2(cos(a),sin(a))*vec2(17.,19.);
 float w=1./(36.+dot(v-delta,v-delta));
 total+=w*textureLod(paint,(center+v+vec2(716.,226.))*pix,1.).rgb;den+=w;
 }
 vec3 fine=textureLod(paint,tex+vec2(0.,27.)*pix,0.8).rgb-textureLod(paint,tex+vec2(0.,27.)*pix,2.4).rgb;
 base=mix(base,total/den+clamp(fine,vec3(-.055),vec3(.055))*.65,weight);
 }
 vec2 region=p-vec2(126.,641.);
 float cluster=1.-smoothstep(.69,1.,length(region/vec2(42.,51.)));
 vec2 sampleP=vec2(365.,512.)+region*.54;
 vec3 newpaint=texture(paint,(sampleP+vec2(716.,226.))*pix).rgb;
 base=mix(base,newpaint*vec3(.93,.88,.88),cluster);
 float grain=noise(floor(local.xy*16.))-.5;
 if(type>.5)base=vec3(.59,.12,.08);
 color=vec4(base*(.64+.50*light)+vec3(grain*.048+.049*pow(max(0.,dot(n,normalize(vec3(-.25,-.2,1.)))),15.)),1.);
 }else if(type<2.5){color=vec4(.15,.024,.016,.41);}
 else{
 float shine=pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),20.);
 vec3 iron=mix(vec3(.12,.085,.077),vec3(.995,.99,.958),step(3.5,type));
 color=vec4(type>3.5?iron*(.88+.16*max(light,0.)):iron*(.51+.70*max(light,0.))+.16*shine,1.);if(type>3.5)color.rgb=mix(color.rgb,vec3(1.),effect.x);
 }
}`);
gl.linkProgram(program);gl.useProgram(program);
const tips=[],geo=[],shadow=[],metal=[];
function tri(out,A,B,C,N,t){out.push(...A,...N,t,...B,...N,t,...C,...N,t)}
function quad(out,A,B,C,D,N,t){tri(out,A,B,C,N,t);tri(out,A,C,D,N,t)}
const corners=[[-33.5,-50],[33.5,-50],[33.5,50],[-33.5,50]];
quad(geo,...corners.map(p=>[...p,0]),[0,0,1],0);
corners.forEach((v,i)=>{let b=corners[(i+1)%4];quad(geo,[...v,0],[...b,0],[...b,-2.8],[...v,-2.8],[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]][i],1)});
let seed=649;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function nail(x,y,h,r,tip,t){
 let dx=(rand()-.5)*.24,dy=(rand()-.5)*.24;
 if(t===4)tips.push([x+dx,y+dy,h]);
 function ring(a,z,w){return [x+dx*z/h+w*Math.cos(a),y+dy*z/h+w*Math.sin(a),z]}
 for(let k=0;k<16;k++){
 let a=k*Math.PI/8,b=a+Math.PI/8,m=(a+b)/2,N=[Math.cos(m),Math.sin(m),0];
 quad(metal,ring(a,0,r),ring(b,0,r),ring(b,h-.1,r),ring(a,h-.1,r),N,3);
 quad(metal,ring(a,h-.14,r),ring(b,h-.14,r),ring(b,h-.065,tip),ring(a,h-.065,tip),N,3);
 quad(metal,ring(a,h-.065,tip),ring(b,h-.065,tip),ring(b,h,tip),ring(a,h,tip),N,3);
 tri(metal,ring(a,h,tip),ring(b,h,tip),ring(0,h,0),[0,0,1],t);
 }


}
for(let i=1;i<=5;i++)for(let j=1;j<=10;j++)nail((i/6-.5)*67,(j/11-.5)*100,3.75+rand()*.45,.129,.33,((j===4&&i===3)||((j===5||j===6)&&(i===2||i===4))||(j>=7&&(i===1||i===5)))?4:3);
for(let j=0;j<64;j++){let a=j*2.39996+rand()*.16,r=Math.sqrt(j/64);nail(-16.75+2.72*r*Math.cos(a),36.3+3.46*r*Math.sin(a),2.95+rand()*1.34,.115,.205,3)}
const halos=[],bust=[],outline=[];
const profile=[[0,-10.9]];
function curve(ax,ay,bx,by,cx,cy){
 const [sx,sy]=profile.at(-1);
 for(let j=1;j<=40;j++){
  const t=j/40,u=1-t;
  const point=(a,b,c,d)=>u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;
  const w=point(sx,ax,bx,cx),v=point(sy,ay,by,cy);
  const [r,q]=profile.at(-1);
  quad(bust,[-r,q,7.2],[r,q,7.2],[w,v,7.2],[-w,v,7.2],[0,0,1],6);
  profile.push([w,v]);
 }
}
curve(5.1,-10.9,8.35,-7.2,8.35,-2);
curve(8.35,4.2,5.25,5.6,5.25,8.5);
curve(5.25,12.6,12.65,11.55,16.55,14.95);
curve(19.45,17.48,19.45,24.4,19.45,30);
curve(19.45,36,19.45,38.2,17.1,38.2);
// A continuous ribbon around the mirrored profile, including the base.
const path=profile.concat(profile.slice(1).reverse().map(([x,y])=>[-x,y]));
const sides=path.map(([x,y],i)=>{
 const [a,b]=path[(i+path.length-1)%path.length], [c,d]=path[(i+1)%path.length];
 const k=.23/Math.hypot(d-b,c-a);
 return [-k,k].map(s=>[x+s*(d-b),y-s*(c-a),7.2]);
});
sides.forEach(([a,b],i)=>{
 const [c,d]=sides[(i+1)%sides.length];
 quad(outline,a,b,d,c,[0,0,1],7);
});
for(const [x,y,z] of tips){
 for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])
  halos.push(x+u*4,y+v*4,z+.025,u,v,1,5);
}
const V=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,V);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...geo,...shadow,...metal,...halos,...bust,...outline]),gl.STATIC_DRAW);
for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?1:3,gl.FLOAT,false,28,j*12)}
const angle=gl.getUniformLocation(program,'angle'),scale=gl.getUniformLocation(program,'scale'),detail=gl.getUniformLocation(program,'detail');
let x=-.32,y=.07,X=x,Y=y,z=0,Z=0,grab=null,raf=0,ready=false;
function draw(){if(!ready)return;const w=panel.width,h=panel.height,k=workTexture
 ? Math.min(w/82,h/(111+12*Math.abs(Math.sin(x)*Math.sin(y))))*(1+z*3.65)
 : Math.min(w/94,h/127)*(1+z*4.25);
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(scale,2*k/w,-2*k/h);gl.uniform2f(angle,x,y);gl.uniform1f(detail,z);gl.uniform2f(effect,glow,veil);
gl.drawArrays(gl.TRIANGLES,0,geo.length/7);gl.enable(gl.BLEND);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,geo.length/7,shadow.length/7);gl.depthMask(true);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,(geo.length+shadow.length)/7,metal.length/7);
if(glow>0||veil>0){
 const offset=(geo.length+shadow.length+metal.length)/7;
 gl.enable(gl.BLEND);gl.depthMask(false);
 if(glow>0)gl.drawArrays(gl.TRIANGLES,offset,halos.length/7);
 if(veil>0)gl.drawArrays(gl.TRIANGLES,offset+halos.length/7,(bust.length+outline.length)/7);
 gl.depthMask(true);gl.disable(gl.BLEND);
}
frame.style.setProperty('--shift',(-x*16+8)+'px')}
function resizeWork(){const r=Math.min(2,devicePixelRatio);panel.width=panel.clientWidth*r;panel.height=panel.clientHeight*r;gl.viewport(0,0,panel.width,panel.height);draw()}
const pic=new Image();pic.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,pic);gl.generateMipmap(gl.TEXTURE_2D);gl.enable(gl.DEPTH_TEST);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);ready=true;reveal.hidden=false;reveal.disabled=false;schedule();resizeWork();frame.classList.add('ready')};pic.onerror=()=>frame.classList.remove('ready');
pic.src=workTexture || 'assets/fast/texture/2-dc8f4333a586.jpg';
new ResizeObserver(resizeWork).observe(panel);
const reveal=document.getElementById('revealBust');
const effect=gl.getUniformLocation(program,'effect');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let glow=0,veil=0,sequence=null,timer=0,automatic=true,visible=false;
function schedule(){
 clearTimeout(timer);
 if(automatic&&visible&&ready&&!document.hidden)timer=setTimeout(startReveal,2000);
}
function cancelAuto(){automatic=false;clearTimeout(timer)}
function startReveal(){
 cancelAuto();
 if(!ready||grab)return;
 sequence={start:performance.now(),fromX:x,fromY:y};
 glow=veil=0;
 reveal.textContent='Replay';
 if(!raf)raf=requestAnimationFrame(tick);
}
function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function tick(now){
 raf=0;
 if(sequence){
  const elapsed=now-sequence.start;
  const move=reducedMotion.matches?0:1-ease(elapsed/2000);
  x=X=sequence.fromX*move;y=Y=sequence.fromY*move;
  veil=ease((elapsed-3900)/2800);
  glow=ease((elapsed-2000)/1600)*(1-veil);
  if(veil===1)sequence=null;
 }else{
  const k=reducedMotion.matches?1:.155;
  x+=(X-x)*k;y+=(Y-y)*k;z+=(Z-z)*k;
 }
 draw();
 if(sequence||Math.abs(X-x)+Math.abs(Y-y)+Math.abs(Z-z)>.0005)raf=requestAnimationFrame(tick);
}
function turn(a,b){
 cancelAuto();
 if(sequence){sequence=null;glow=0;veil=1}
 X=Math.min(1.25,Math.max(-1.25,a));Y=Math.min(.91,Math.max(-.91,b));
 if(!raf)raf=requestAnimationFrame(tick);
}
rest.onclick=()=>{
 sequence=null;glow=veil=0;reveal.textContent='Reveal';turn(-.32,.07);
};
reveal.onclick=startReveal;
reveal.disabled=!ready;
const observer=new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting&&entry.intersectionRatio>=threshold;schedule();
},{threshold:[0,threshold]});
observer.observe(panel);
document.addEventListener('visibilitychange',schedule);
panel.onpointerdown=e=>{cancelAuto();panel.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,X,Y]};
panel.onpointermove=e=>{if(grab)turn(grab[2]+(e.clientX-grab[0])*3.6/panel.clientWidth,grab[3]-(e.clientY-grab[1])*3/panel.clientHeight)};
panel.onlostpointercapture=()=>grab=null;
panel.onkeydown=e=>{if(e.key==='Home')rest.click();else if(e.key.startsWith('Arrow'))turn(X+.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),Y+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')));else return;e.preventDefault()}
})();
