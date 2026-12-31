(()=>{const works=[{"i":6,"name":"The ultimate goal of world history, the amen of the universe","W":80,"H":100,"year":"2010","pic":tgsTextures[0],"patina":tgsTextures[1],"card":tgsTextures[2],"extra":tgsTextures[3],"z":"","pts":[]}],el=s=>document.getElementById(s),C=document.querySelector('canvas'),g=C.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true});if(!g)return;const p=g.createProgram()
function shader(type,src){let s=g.createShader(type);g.shaderSource(s,'#version 300 es\n'+src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(p,s)}
shader(g.VERTEX_SHADER,`layout(location=0)in vec3 pos;layout(location=1)in vec3 col;layout(location=2)in vec2 uv;
uniform ivec2 wheelRange;uniform float wheelAngle;flat out float disc;uniform float spin;uniform int first;uniform vec2 pan;uniform vec4 r;uniform vec3 scale;out vec3 P,K,localPos;out vec2 U;
void main(){disc=gl_VertexID>=first?1.:0.;vec3 pt=pos;
if(gl_VertexID>=wheelRange.x && gl_VertexID<wheelRange.y){
 vec2 center=vec2(0.,1.1);
 float c=cos(wheelAngle),s=sin(wheelAngle);
 pt.xy=center+mat2(c,-s,s,c)*(pt.xy-center);
}if(gl_VertexID>=first){vec2 o=vec2(32.85,10.5);pt.yz=o+mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*(pt.yz-o);}vec3 q=mat3(1.,0.,0.,0.,r.z,r.w,0.,-r.w,r.z)*mat3(r.x,0.,-r.y,0.,1.,0.,r.y,0.,r.x)*pt;localPos=pos;P=q;K=col;U=uv;gl_Position=vec4(q.xy*scale.xy,-q.z*scale.z,1.-q.z*scale.z*.32);gl_Position.xy+=pan*gl_Position.w;}`)
shader(g.FRAGMENT_SHADER,`precision highp float;flat in float disc;uniform vec4 r;uniform bool pick;in vec3 P,K,localPos;uniform float spin;uniform bool medalScene;in vec2 U;uniform sampler2D tex,extra,front,backside;out vec4 outColor;
uniform bool canvasScene;
float linen(vec2 cm){
 vec2 p=cm*vec2(12.36,11.4);
 p+=.072*sin(p.yx*.9)+.035*sin(p.yx*3.47);
 vec2 f=fract(p)-.5;
 float alt=mod(floor(p.x)+floor(p.y),2.);
 float x=mix(f.x,f.y,alt),y=mix(f.y,f.x,alt);
 float yarn=exp(-6.5*x*x)*(1.-1.4*y*y);
 float lint=fract(sin(dot(floor(p*9.),vec2(17.33,61.17)))*4199.34)-.5;
 float visibility=1.-smoothstep(.26,1.15,max(fwidth(p.x),fwidth(p.y)));
 return visibility*(.155*(yarn-.51)-.095*x+.047*lint)+.012*sin(cm.x*12.+sin(cm.y*2.))*sin(cm.y*9.);
}
float arrowShade(vec3 point){
 // Fixed studio light transformed to canvas coordinates.
 vec3 L=normalize(vec3(.51,-.36,1.));
 float z=r.y*L.x+r.x*L.z;
 vec3 localL=vec3(r.x*L.x-r.y*L.z,r.z*L.y+r.w*z,r.z*z-r.w*L.y);
 vec2 slope=-localL.xy/max(.045,localL.z);
 vec2 q=point.xy-vec2(.18,-.16);
 float t=dot(q,slope)/max(.0001,dot(slope,slope));
 float h=clamp(t,0.,37.-point.z);
 float d=length(q-slope*h);
 float blur=.065+.029*h;
 float shaft=(1.-smoothstep(.32-blur,.32+blur,d))*.54/(1.+.034*h);
 float ft=clamp(t,18.3-point.z,27.8-point.z);
 float wing=length(q-slope*ft);
 float plume=(1.-smoothstep(.28,2.1,wing))*.23;
 return smoothstep(.025,.25,localL.z)*max(shaft,plume);
}


// Intersect light rays in the rotating cylinder's own coordinates.
float castShade(vec2 xy){
 vec2 p=xy-vec2(22.725,32.85);
 if(p.x< -24.||p.x>11.||p.y< -9.||p.y>24.)return 0.;
 float cs=cos(spin),sn=sin(spin);
 vec3 a=vec3(p.x,cs*p.y-10.5*sn,-sn*p.y-10.5*cs);
 float blocked=0.;
 vec2 v=vec2(1.,0.);
 for(int j=0;j<40;j++){
  vec2 slope=vec2(.45,-.49)+.205*sqrt((float(j)+.5)/40.)*v;
  v=mat2(-.737369,.67549,-.67549,-.737369)*v;
  vec3 b=vec3(slope.x,cs*slope.y+sn,cs-sn*slope.y);
  float iz=1./(abs(b.z)<.00001?.00001:b.z);
  float mid=-a.z*iz,halfWidth=.72*abs(iz);
  float lo=max(0.,mid-halfWidth),hi=min(19.,mid+halfWidth);
  float t=max(lo,min(hi,-dot(a.xy,b.xy)/max(.000001,dot(b.xy,b.xy))));
  float dist=length(a.xy+t*b.xy);
  blocked+=step(lo,hi)*(1.-smoothstep(7.13,7.63,dist));
 }
 return blocked/40.;
}
void main(){if(pick){outColor=vec4(disc,0.,0.,1.);return;}vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.z<0.)n=-n;
if(canvasScene && K.x<-.44 && K.x>-.49){
 vec3 lamp=normalize(vec3(.51,-.36,1.));
 float sideLight=.74+.26*max(0.,dot(n,lamp));

 vec3 cotton=vec3(.967,.968,.979)+linen(U);
 outColor=vec4(cotton*sideLight*(1.-arrowShade(localPos)),1.);return;
}
if(K.x< -9.5){
 vec3 lamp=normalize(vec3(-.44,-.64,1.));
 float lum=max(0.,dot(n,lamp)),spec=max(0.,dot(n,normalize(vec3(-.44,-.64,2.1))));
 float grain=fract(sin(dot(floor(localPos.xy*64.+localPos.z*41.),vec2(12.991,78.233)))*43758.)-.5;
 vec3 mat;float gloss=.012;
 if(K.x< -14.5){
 float wave=sin(U.x*6.283185*211.);
 float layers=smoothstep(.22,.32,U.y)*(1.-smoothstep(.72,.82,U.y));
 mat=mix(vec3(.48,.327,.205),vec3(.29,.187,.115)+.125*wave,layers)+.083*grain;
 }else if(K.x< -13.5){
 float braid=cos(3.*(6.283185*(U.x+22.5*U.y)+K.y));
 mat=vec3(.463,.336,.216)+.066*braid+.076*grain;
 }else if(K.x< -12.5){
 float t=clamp((-localPos.y-26.9)/18.62,0.,1.);
 vec2 uv=vec2(.5+.473*sin((U.x-.5)*6.283),1.-t);
 if(localPos.y> -26.9)uv.y=clamp((localPos.y+26.9)/30.,.015,.99);
 mat=texture(extra,uv).rgb;gloss=.09;
 }else if(K.x< -11.5){
 float t=U.y+.0022*sin(39.*U.x+U.y*10.)+.0018*grain;
 mat=t<.383?vec3(.375,.701,.916):t<.53?vec3(1.,.823,.107):t<.665?vec3(.775,.882,.722):vec3(.851,.055,.084);gloss=.085;
 }else if(K.x< -10.5){
 mat=texture(backside,U).rgb+.025*grain;
 gloss=clamp(.46-1.6*mat.g,.07,.37);lum*=.87;
 }else{
 vec2 xy=localPos.xy/60.+.5;
 float fiber=texture(front,xy).r-.5;
 float fine=texture(front,abs(fract(xy*1.73)*2.-1.)).r-.5;
 float flutes=localPos.x*12.4+.12*sin(localPos.y*1.3);
 float rib=(sin(flutes)+.24*sin(2.*flutes))*(1.-smoothstep(1.2,3.8,fwidth(flutes)));
 mat=vec3(.665,.477,.331)+.78*fiber+.36*fine+.024*grain+.012*rib;
 }
 outColor=vec4(mat*(.72+.35*lum)+gloss*pow(spec,29.)+.014*grain,1.);return;
}
if(K.x< -7.5){
 vec3 lamp=normalize(vec3(.79,-.56,.95));
 float grain=fract(sin(dot(floor(U*175.),vec2(12.9898,78.233)))*43758.5)-.5;
 if(K.x< -8.5){
 float streak=sin(U.x*257.61+.56*sin(U.y*12.))+grain+.48*sin(U.x*144.51);
 outColor=vec4(vec3(.31,.22,.155)*(.65+.57*max(0.,dot(n,lamp))+.082*streak),1.);return;}
 vec2 thread=U*67.86;
 float weave=(sin(thread.x)*sin(thread.y)*.035+grain*.07)*(1.-smoothstep(.85,4.,length(fwidth(thread))));
 float light=smoothstep(-.85,1.,dot(n,lamp));
 vec3 cloth=mix(vec3(.66,.53,.42),vec3(1.,.992,.965),light);
 cloth*=.83+.17*smoothstep(0.,.85,localPos.z);
 outColor=vec4((cloth+linen(U)+.22*weave)*(1.-arrowShade(localPos)),1.);return;
}
if(K.x>3.5){
 float patina=fract(sin(dot(floor(localPos.xy*120.+localPos.z*100.),vec2(23.61,74.9)))*1519.8);
 float shine=pow(max(0.,dot(n,normalize(vec3(-.25,-.28,1.)))),15.);
 outColor=vec4(vec3(.48,.45,.32)*(.76+.26*n.z+.17*K.y)+.22*shine+.064*(patina-.5),1.);return;
}
if(K.x>2.5){
 float footprint=max(fwidth(U.y),.004);
 float dist=abs(U.y-.5);
 float pigment=smoothstep(.04,.82,textureLod(extra,vec2(clamp(U.x,.001,.999),K.y),0.).r);
 float halfW=.04025+.05655*pigment;
 float f=max(footprint*.57,.005);
 float alpha=clamp((halfW+f-dist)/(2.*f),0.,1.)*min(1.,(2.*halfW)/(f+halfW));
 float glint=pow(.5+.5*cos(1077.*K.y+6.*r.y+3.*r.w+U.x*3.),5.);
 vec3 nylon=mix(vec3(.115),vec3(.235),glint);
 vec3 orange=vec3(.82,.267,.038);
 if(K.z>.5){outColor=vec4(.27,.18,.015,.13*exp(-dist*dist/.016));return;}
 outColor=vec4(mix(nylon,orange,pigment),alpha*mix(.175,.98,pigment));return;
}
if(K.x>1.9){
 vec3 L=normalize(vec3(-.69,-.38,1.));
 float diffuse=max(0.,dot(n,L));
 vec3 refl=reflect(vec3(0.,0.,-1.),n);
 float key=exp(-pow(abs((refl.x+.46)/.146),2.)-pow(abs((refl.y+.23)/.78),2.))*smoothstep(-.05,.42,refl.z);
 float fill=exp(-pow(abs((refl.x-.77)/.105),2.)-pow(abs(refl.y/.82),2.))*smoothstep(-.15,.22,refl.z);
 float rim=pow(1.-n.z,3.);
 float ao=smoothstep(.03,.46,localPos.z);
 float base=(.681+.236*diffuse+.032*n.z)*(.78+.22*ao);
 vec3 glaze=vec3(1.,.997,.989)*base+vec3(.25*key+.16*fill+.066*rim);
 outColor=vec4(glaze,1.);return;
}
if(K.x < -5.5){
 bool under=K.x < -6.5;
 float v=under?U.y:1.;
 vec2 uv=vec2(U.x,under?.82+.18*v:U.y);
 vec3 detail=texture(extra,uv).rgb;
 vec3 N=normalize(vec3((detail.xy-vec2(.502))*4.,1.));
 vec3 seam=normalize(vec3(N.x*.6,.91,.58));
 if(under){
   vec3 fold=normalize(vec3(K.y,1.,K.z)+.09*(detail.b-.5)*vec3(1.,0.,1.));
   N=normalize(mix(fold,seam,smoothstep(.72,1.,v)));
 }else N=normalize(mix(N,seam,smoothstep(.985,1.,U.y)));
 N=mat3(1.,0.,0.,0.,r.z,r.w,0.,-r.w,r.z)*mat3(r.x,0.,-r.y,0.,1.,0.,r.y,0.,r.x)*N;
 vec3 L=normalize(vec3(-.84,-.46,1.));
 vec3 base=texture(tex,uv).rgb;
 float reliefMask=under?1.:smoothstep(.01,.65,localPos.z);
 vec3 pigment=mix(base,vec3(.923,.917,.939),.15+.46*smoothstep(.965,1.,uv.y)+.46*(1.-smoothstep(.80,1.,v)))+.095*(detail.b-.502);
 float shine=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),36.);
 vec3 plaster=pigment*(.855+.222*dot(N,L))+vec3(.115*shine*(.68+detail.b));
 plaster-=.65*max(plaster-vec3(.947),vec3(0.));
 outColor=vec4(mix(base,plaster,reliefMask),1.);return;
}
vec3 c=K.x< -1.5?texture(extra,U).rgb:K.x<0.?texture(tex,U).rgb:K;
if(!medalScene && K.x < -1.9 && K.x > -2.1){
 vec3 base=texture(extra,U).rgb;
 float luma=dot(base,vec3(.2126,.7152,.0722));
 vec3 paint=mix(vec3(luma),base,1.055);
 float wrist=(1.-smoothstep(10.,31.,localPos.z))*(1.-smoothstep(-13.,-2.,localPos.y));
 float chroma=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
 float vibrance=1.55-.42*smoothstep(.22,.62,chroma);
 vec3 vivid=vec3((luma-.35)*1.17+.369)+(base-vec3(luma))*vibrance;
 paint=mix(paint,vivid,wrist);
 float light=dot(n,normalize(vec3(-.44,-.58,1.)));
 // Continuous soft reflection from the front to the upper plane of the wrist.
 vec3 frontHalf=normalize(vec3(-.21,-.26,1.));
 vec3 topHalf=normalize(vec3(-.21,-1.,.04));
 float along=clamp(atan(-n.y,max(n.z,.00001)),.2544,1.5308);
 vec3 strip=normalize(vec3(-.205,-sin(along),cos(along)));
 float gloss=pow(max(0.,dot(n,strip)),22.);
 gloss=max(gloss,pow(max(0.,max(dot(n,frontHalf),dot(n,topHalf))),22.));
 outColor=vec4(clamp(paint*(1.025+.135*light)+(.024+.060*wrist)*gloss+.014,0.,1.),1.);return;
}
if(medalScene){
 if(K.x< -4.5){
 vec3 paint=texture(backside,U).rgb;
 c=vec3(1.,.844,.075)*clamp((paint.g-.84)*1.32+1.,.68,1.1);
 }else if(K.x< -2.5){
 vec2 uv=U;
 if(abs(uv.x-.48)<.177 && abs(uv.y-.493)<.274)uv.x=uv.x<.48?.298-(uv.x-.30)*.69:.676+(.66-uv.x)*.69;
 if(K.x< -3.5){vec3 b=texture(backside,uv).rgb;c=vec3(.99,.979,.958)*clamp(b.g*1.08-.065,.63,1.025);}
 else c=texture(front,uv).rgb;
 }else if(K.x<-.5){
 vec2 d7=(U-vec2(.803,.865))*vec2(75.,90.);
 float clean=1.-smoothstep(10.,12.5,length(d7*vec2(.93,1.)));
 clean=max(clean,(1.-smoothstep(6.,12.,length((d7-vec2(-7.,6.))*vec2(.83,1.))))*smoothstep(.77,.85,U.y));
 c=mix(texture(extra,U).rgb,c,clean);
 }
}
if(medalScene && K.x<-.5 && K.x> -1.5 && abs(localPos.z)<.001){
 c*=vec3(1.)-vec3(.39,.375,.34)*castShade(localPos.xy);
}
if(canvasScene && K.x>-.4 && K.x<0.){
 float fabric=linen(localPos.xy);
 float white=smoothstep(.22,.79,c.g);
 float brush=.009*sin(localPos.x*48.+sin(localPos.y*.37));
 vec3 base=c+mix(brush,fabric,white);
 outColor=vec4(base*(.966+.034*max(0.,n.z))*(1.-arrowShade(localPos)),1.);return;
}
if(K.x>-.4&&K.x<0.){outColor=vec4(c*(.966+.034*max(0.,n.z)),1.);return;}
float d=max(0.,dot(n,normalize(vec3(-.5,-.7,1.))));
float noise=fract(sin(dot(floor(P.xy*27.),vec2(12.9898,78.233)))*43758.5)-.5;
outColor=vec4(c*(.77+.304*d)+noise*(K.x<0.?.008:.035),1.);}`)
g.linkProgram(p);g.useProgram(p);g.enable(g.DEPTH_TEST)
for(let t of [g.ARRAY_BUFFER,g.ELEMENT_ARRAY_BUFFER])g.bindBuffer(t,g.createBuffer())
for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i==2?2:3,g.FLOAT,false,32,i*12)}
g.bindTexture(g.TEXTURE_2D,g.createTexture());for(let t of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,t,g.CLAMP_TO_EDGE)
let wireStart=0,idx=0,count=0,yaw=-.28,tilt=.075,zoom=1,grab,job=0
const {cos,sin,PI,hypot}=Math,T=2*PI
let panX=0,panY=0;let spin=0,first=9999999,anim=0
let ready=false;
let wheelStart=0,wheelEnd=0,wheelAngle=0,wheelFrame=0
const wheelButton=el('wheelSpin')
let wheelSeen=false,wheelTimer=0,wheelInView=false
function cancelIntro(){
 clearTimeout(wheelTimer);wheelTimer=0;wheelSeen=true
}
function scheduleWheel(){
 clearTimeout(wheelTimer);wheelTimer=0
 if(wheelSeen||!ready||!wheelInView||document.hidden||works[idx].i!==6)return
 wheelTimer=setTimeout(()=>{
  if(!wheelSeen&&ready&&wheelInView&&!document.hidden&&works[idx].i===6)wheelButton.click()
 },2000)
}
new IntersectionObserver(([entry])=>{wheelInView=entry.intersectionRatio>=.5;scheduleWheel()},{threshold:.5}).observe(C)
document.addEventListener('visibilitychange',scheduleWheel)
function stopWheel(){
 cancelAnimationFrame(wheelFrame);wheelFrame=0;wheelAngle=0
 wheelButton.disabled=!ready
}
wheelButton.onclick=()=>{
 if(!ready||works[idx].i!==6||wheelFrame)return;cancelIntro()
 wheelButton.disabled=true
 let start
 function step(now){
  if(start===undefined)start=now
  const t=Math.min(1,(now-start)/5400)
  wheelAngle=4*PI*t*t*(3-2*t)
  if(t<1)wheelFrame=requestAnimationFrame(step)
  else stopWheel()
  draw()
 }
 wheelFrame=requestAnimationFrame(step)
}
function draw(pick=false){
 g.uniform2i(g.getUniformLocation(p,'wheelRange'),wheelStart,wheelEnd)
 g.uniform1f(g.getUniformLocation(p,'wheelAngle'),wheelAngle)
 g.uniform2f(g.getUniformLocation(p,'pan'),panX,panY)
 g.uniform1i(g.getUniformLocation(p,'canvasScene'),works[idx].i===1?1:0)
 g.uniform1i(g.getUniformLocation(p,'medalScene'),works[idx].i===7?1:0)
 g.uniform1i(g.getUniformLocation(p,'pick'),pick===true?1:0)
 g.uniform1f(g.getUniformLocation(p,'spin'),spin);g.uniform1i(g.getUniformLocation(p,'first'),first)
 let {W,H}=works[idx],w=C.width,h=C.height,s=.84*zoom*Math.min(w/W,h/H)
 g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform4f(g.getUniformLocation(p,'r'),cos(yaw),sin(yaw),cos(tilt),sin(tilt));g.uniform3f(g.getUniformLocation(p,'scale'),2*s/w,-2*s/h,.84/Math.max(W,H));g.drawElements(g.TRIANGLES,wireStart||count,g.UNSIGNED_INT,0)
 if(wireStart){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.drawElements(g.TRIANGLES,count-wireStart,g.UNSIGNED_INT,wireStart*4);g.depthMask(true);g.disable(g.BLEND)}
}
function resize(){const r=Math.min(devicePixelRatio,2),w=Math.floor(C.clientWidth*r),h=Math.floor(C.clientHeight*r);
 if(C.width===w && C.height===h)return;
 C.width=w;C.height=h;g.viewport(0,0,C.width,C.height);draw()}
function load(){initialView();
 let {i,W,H,name,year,pic,z,pts}=works[idx],D=atob(z),V=new Float32Array(3323920),I=new Uint32Array(2223822),nv=0,ni=0,seed=321,rand=()=>((seed=seed*16807%2147483647)/2147483647),ver=++job
 const paper=[.94,.93,.91],dark=[.09,.075,.07],tex=[-1,0,0]
 function grid(m,n,fn,col){
 let offset=nv/8
 for(let b=0;b<=n;b++)for(let a=0;a<=m;a++){
 let u=a/m,v=b/n,[x,y,h,r=u,s=v]=fn(u,v),k=offset+b*(m+1)+a
 V[nv++]=x;V[nv++]=y;V[nv++]=h;V[nv++]=col[0];V[nv++]=col[1];V[nv++]=col[2];V[nv++]=r;V[nv++]=s
 if(a*b){I[ni++]=k-m-2;I[ni++]=k-m-1;I[ni++]=k;I[ni++]=k;I[ni++]=k-1;I[ni++]=k-m-2}
 }}
 function tube(A,B,r,c,end=r,n=12){
 let [x,y,z]=A,[l,m,h]=B.map((v,k)=>v-A[k]),d=hypot(l,m,h)||1,q=hypot(l,m),a=q?m/q:1,b=q?-l/q:0
 grid(n,3,(u,v)=>{let t=v>.5?1:0,w=v==0||v==1?0:t?end:r,X=w*cos(T*u),Y=w*sin(T*u);return [x+l*t+a*X-h*b/d*Y,y+m*t+b*X+h*a/d*Y,z+h*t+(l*b-m*a)/d*Y]},c)
 }
 function rod(x,y,z,h,r,c,R=r,n=16){tube([x,y,z],[x,y,h],r,c,R,n)}
 let edge=({1:[.955,.95,.94],3:[.915,.81,.053],7:[.08,.32,.6],9:[.53,.5,.45],10:[.28,.27,.3],12:[.45,.37,.31]})[i]||paper
 let dep=i===4?0.30:1.35
 const relief=(u,v)=> i===1||i===6?0:(D.charCodeAt(Math.round(v*260)*201+Math.round(u*200))-12)/19
 grid(200,260,(u,v)=>[(u-.5)*(i===1?W-.36:W),(v-.5)*(i===1?H-.36:H),relief(u,v)],i===13?[-6,0,0]:(i===1||i===11||i===3||i===6)?[-.25,0,0]:tex)
 for(let t of [-1,1]){
 if(i===7){
 grid(500,3,(u,v)=>[t*W/2,(u-.5)*H,-dep*v,t>0?.997:.003,u-t*v*dep/H*(u<.44?.25:u<.61?-.31:.39)],tex)
 grid(500,3,(u,v)=>[(u-.5)*W,t*H/2,-dep*v,u-t*v*dep/W*(u<.34||u>.68?-.48:.29),t>0?.997:.003],tex)
 continue}
 grid(1,1,(u,v)=>[t*W/2,(u-.5)*H,-dep*v],edge);grid(1,1,(u,v)=>[(u-.5)*W,t*H/2,-dep*v],edge)}
 grid(1,1,(u,v)=>[(u-.5)*W,(v-.5)*H ,-dep],edge)
 let wireAt=0
 if(i===6){
 const shift=2.30,firstWheel=nv
 const Y=1.1, steel=[.245,.203,.18],rim=[.09,.076,.073],silver=[.655,.65,.66]
 const polar=(a,r,z)=>[r*cos(a),Y+r*sin(a),z]
 function ring(r,z,b,c,n=320){grid(n,10,(u,v)=>polar(u*T,r+b*cos(v*T),z+b*sin(v*T)),c)}
 function band(r,R,z,h,col){
 grid(384,15,(u,v)=>{let a=T*u,d=r+(R-r)*v+.067*sin(9*a)+.038*sin(31*a);return [...polar(a,d,z+(h-z)*v+.024*sin(15*a)),u,v]},col)
 }
 band(22.8,28.6,4.35,4.35,[-10,0,0]);band(22.8,28.6,3.54,3.54,[-10,0,0])
 for(const r of [22.8,28.6]){grid(1280,8,(u,v)=>polar(u*T,r+.042*sin(211*T*u)*sin(PI*v)+.067*sin(9*T*u)+.038*sin(31*T*u),3.54+.81*v),[-15,0,0]);ring(r,4.36,r===22.8?.21:.39,rim);ring(r,3.56,.18,rim)}
 rod(0,Y,3.49,4.4,4.18,silver,4.18,96);ring(4.16,4.4,.23,rim,128)
 rod(0,Y,4.41,4.56,.52,[.45,.42,.4])
 const holes=[[273,55],[310,54],[355,59],[404,78],[436,101],[466,124],[490,147],[508,171],[519,200],[525,226],[529,246],[540,286],[542,316],[536,356],[526,384],[505,417],[494,434],[472,463],[455,483],[429,503],[405,518],[378,525],[355,533],[301,539],[277,539],[237,531],[216,525],[180,502],[162,491],[124,462],[104,437],[83,405],[72,379],[62,348],[56,328],[55,282],[58,254],[68,218],[78,195],[97,169],[106,156],[126,127],[144,112],[166,93],[186,84],[212,74],[230,65]]
 holes.forEach(([x,y],j)=>{
 const a=Math.atan2(y-294,x-298),b=a+.062*sin(j*4),r=Math.max(23.62,Math.min(24.55,hypot(x-298,y-294)/10))
 const A=polar(a,r,4.53),B=polar(b,3.56,4.54)
 for(const [x,y,z] of [A,B]){
 rod(x,y,z-.18,z,.328,[.95,.935,.904],.308,16);rod(x,y,z,z+.012,.145,rim,.14,12)
 }
 function cord(back){
 const phi=rand()*T,dir=back?-1:1,depth=back?3.29:4.79
 const point=t=>{
 const off=sin(PI*t)*(.056*sin(PI*t+phi)+.016*sin(t*19+phi)+(back?.11:-.055))
 const z=depth-dir*(.24*Math.exp(-t*48)+.22*Math.exp((t-1)*50))+.021*sin(14*t+phi)
 return [A[0]*(1-t)+B[0]*t-off*sin(a),A[1]*(1-t)+B[1]*t+off*cos(a),z]
 }
 grid(10,165,(u,t)=>{
 const p=point(t),theta=T*u,twist=theta+T*t*22.5+phi
 const d=(.093+.009*sin(18*t+phi))*(1+.155*cos(3*twist)),o=d*cos(theta)
 return [p[0]-sin(a)*o,p[1]+cos(a)*o,p[2]+d*sin(theta),u,t]
 },[-14,phi,dir])
 for(let f=0;f<18;f++){
 const t=.03+.93*rand(),p=point(t),q=point(t+.006+rand()*.015),a1=T*rand(),d=.108+rand()*.084
 tube(p,[q[0]-sin(a)*d*cos(a1),q[1]+cos(a)*d*cos(a1),q[2]+d*sin(a1)],.014,[.59,.441,.294],.003,4)
 }
 }
 cord(false);cord(true)
 for(const [x,y] of [A,B])rod(x,y,3.28,4.59,.098,[.41,.295,.176],.106,9)
 })
 wheelStart=firstWheel/8;wheelEnd=nv/8
 rod(0,Y,.1-shift,10.48,.24,steel)
 // Rolled edges and curved section of steel mudguard
 function fender(u,v,inner=0){
 const a=-1.477+2.205*u,k=v*2-1,rad=32.25-1.09*k*k+.18*cos(a*3)-inner
 return polar(a+.022*k*(1-2*u),rad,4.08+2.78*k)
 }
 for(let h of [0,.16])grid(300,42,(u,v)=>fender(u,v,h),h?steel:[-11,0,0])
 for(let v of [0,1])grid(260,5,(u,h)=>fender(u,v,.16*h),steel)
 for(let u of [0,1])grid(42,5,(v,h)=>fender(u,v,.16*h),steel)
 for(let v of [.038,.96])for(let n=0;n<115;n++)tube(fender(n/115,v),fender((n+1)/115,v),.095,[.37,.19,.15],.095,7)
 for(const a of [-1.09,-.46]){
 const q=polar(a,32,5.37)
 tube([0,Y,5.15],q,.172,steel,.155,12);rod(...q,5.61,.39,steel)
 }
 function fork(path,kind){
 const sample=t=>{
 const s=Math.max(0,Math.min(.999999,t))*(path.length-1),k=Math.floor(s),v=s-k
 return path[k].map((p,l)=>{let a=path[Math.max(0,k-1)][l],b=path[k+1][l],c=path[Math.min(path.length-1,k+2)][l];return p+.5*v*(b-a+v*(2*a-5*p+4*b-c+v*(3*(p-b)+c-a)))})
 }
 grid(96,276,(u,v)=>{
 const [x,y,z,r]=sample(v),p=sample(v-.001),q=sample(v+.001),a=T*(u-.5),f=Math.atan2(q[1]-p[1],q[0]-p[0])+PI/2
 const radius=r*(1+.024*sin(5*a+27*v)+.012*sin(9*a-56*v)+.009*cos(16*a+153*v))
 const d=radius*sin(a)
 return [x+d*cos(f),y+d*sin(f),z+radius*cos(a)*.78,u,v]
 },[kind,0,0])
 }
 fork([[-2.2,3.25,8.85,.02],[-1.24,2.38,8.78,1.82],[.8,.4,8.65,2.12],[4.4,-2.62,8.6,2.14],[7.54,-6.5,8.38,2.12],[9.63,-11,8.38,2.13],[10.34,-15.6,8.51,2.16],[10.53,-20.4,8.57,2.21],[10.28,-24.95,8.53,2.38],[10.15,-26.8,8.42,1.92],[10,-27.45,8.35,.02]],-12)
 const mangaStart=nv
 fork([[-1,2.25,1.76,.02],[0,1,1.76,1.7],[5,-3.6,1.72,1.76],[10,-12,1.77,1.82],[13,-20,1.85,1.82],[13.62,-27,1.94,1.93],[13.81,-31.6,3.12,2.02],[13.78,-34.2,5.75,2.38],[13.46,-37.4,6.65,2.38],[13.45,-42.6,6.49,2.3],[13.4,-45.1,6.32,1.78],[13.4,-45.8,6.32,.015]],-13)
 rod(0,Y,10.32,11.38,.46,[.58,.346,.46],.42,22);rod(0,Y,11.38,11.55,.42,[.71,.486,.591],.31,18)
 
 for(let k=firstWheel;k<nv;k+=8)if(k<mangaStart||V[k+3]!==-13)V[k+2]+=shift
 }
 if(nv!==V.length||ni!==I.length)throw Error("Unexpected model size");
 g.bufferData(g.ARRAY_BUFFER,V,g.STATIC_DRAW);g.bufferData(g.ELEMENT_ARRAY_BUFFER,I,g.STATIC_DRAW);
 const image=src=>new Promise(resolve=>{let b=new Image();b.onerror=()=>C.parentElement.classList.remove("ready");b.onload=()=>resolve(b);b.src=src})
 Promise.all([image(pic),image(works[idx].extra||pic),...(i===6?[image(works[idx].card),image(works[idx].patina)]:[])]).then(images=>{
 if(ver!=job)return;

 images.forEach((b,k)=>{g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,textures[k]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,b);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.generateMipmap(g.TEXTURE_2D);let ext=g.getExtension('EXT_texture_filter_anisotropic');if(ext)g.texParameterf(g.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,g.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));g.uniform1i(g.getUniformLocation(p,['tex','extra','front','backside'][k]),k)})
 wireStart=wireAt;count=I.length;draw();ready=true;wheelButton.disabled=false;scheduleWheel();C.parentElement.classList.add('ready')
})}
const textures=[g.getParameter(g.TEXTURE_BINDING_2D),g.createTexture(),g.createTexture(),g.createTexture()]
let requested=false
function upgradeTextures(){
 if(requested||!count)return
 requested=true
 const file=document.createElement('script')
 file.src='../assets/js/models/detail-6.js'
 file.onerror=()=>{requested=false;file.remove()}
 file.upgrade=async data=>{
  file.remove()
  for(const [key,encoded] of Object.entries(data)){
   const image=new Image()
   image.src='data:image/jpeg;base64,'+encoded
   try{await image.decode()}catch{continue}
   if(g.isContextLost())return
   let source=image
   const max=Math.min(4096,g.getParameter(g.MAX_TEXTURE_SIZE))
   const ratio=max/Math.max(image.width,image.height)
   if(ratio<1){
    source=document.createElement('canvas')
    source.width=Math.round(image.width*ratio);source.height=Math.round(image.height*ratio)
    source.getContext('2d').drawImage(image,0,0,source.width,source.height)
   }
   const k=Number(key)
   g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,textures[k])
   g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,source);g.generateMipmap(g.TEXTURE_2D)
   draw()
  }
 }
 document.head.append(file)
}
function mag(f,e){
 let next=Math.max(.55,Math.min([6].includes(works[idx].i)?8:3,zoom*f)),ratio=next/zoom
 if([6].includes(works[idx].i)){
 let r=C.getBoundingClientRect(),px=e?2*(e.clientX-r.left)/r.width-1:0,py=e?1-2*(e.clientY-r.top)/r.height:0
 panX=next<=1?0:px+(panX-px)*ratio;panY=next<=1?0:py+(panY-py)*ratio
 }
 zoom=next;draw();if(next>1.3)upgradeTextures()
}
function turn(x,y){yaw=Math.max(-1.25,Math.min(1.25,x));tilt=Math.max(-.91,Math.min(.91,y));draw()}
function initialView(){yaw=-.28;tilt=.075;zoom=1;panX=panY=0}
function endDrag(e){
 if(!grab||(e&&e.pointerId!==grab.id))return
 const id=grab.id;grab=null
 if(C.hasPointerCapture(id))C.releasePointerCapture(id)
}
C.onpointerdown=e=>{
 if(grab||e.button!==0||!e.isPrimary)return
 C.setPointerCapture(e.pointerId)
 grab={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt}
}
C.onpointermove=e=>{
 if(!grab||e.pointerId!==grab.id)return
 if(!(e.buttons&1))return
 turn(grab.yaw+(e.clientX-grab.x)*.008,grab.tilt-(e.clientY-grab.y)*.007)
}
C.onpointerup=e=>{if(grab&&e.pointerId===grab.id)turn(grab.yaw+(e.clientX-grab.x)*.008,grab.tilt-(e.clientY-grab.y)*.007);endDrag(e)}
C.onpointercancel=C.onlostpointercapture=endDrag
window.addEventListener('blur',()=>endDrag())
C.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();mag(Math.exp(-e.deltaY*.005),e)}}
const reset=()=>{cancelIntro();stopWheel();endDrag();initialView();draw()}
el('straight').onclick=C.ondblclick=reset
C.onkeydown=e=>{if(e.key==='Home')reset();else if(e.key.startsWith('Arrow'))turn(yaw+.12*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),tilt+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')));else if(['+','=','-'].includes(e.key))mag(e.key==='-'?.8:1.25);else return;e.preventDefault()}
C.onwebglcontextlost=()=>C.parentElement.classList.remove('ready')
new ResizeObserver(resize).observe(C);resize();load()})();