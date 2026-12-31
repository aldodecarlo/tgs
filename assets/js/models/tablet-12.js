;(()=>{
const panel=document.getElementById('work3d'),gl=panel.getContext('webgl2',{alpha:true,antialias:true}),rest=document.getElementById('straight'),frame=panel.parentElement;
if(!gl)return;panel.addEventListener('webglcontextlost',()=>frame.classList.remove('ready'));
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
 gl_Position=vec4(q.xy*scale,-.007*q.z,1.-q.z*mix(.003,.011,detail));N=R*n;local=p;type=kind;
}`);
compile(gl.FRAGMENT_SHADER,"\nprecision highp float;\nin vec3 local,N;in float type;uniform vec2 angle;uniform sampler2D grains;out vec4 color;\nvoid main(){\n float c=cos(angle.x),s=sin(angle.x),b=cos(angle.y),a=sin(angle.y);\n mat3 R=mat3(1.,0.,0.,0.,b,a,0.,-a,b)*mat3(c,0.,-s,0.,1.,0.,s,0.,c);\n vec3 light=normalize(vec3(-.93,-.16,.83)),l=transpose(R)*light;\n vec3 n=normalize(N),axis=normalize(transpose(R)*n);\n vec3 blend=pow(abs(axis),vec3(4.));blend/=dot(blend,vec3(1.));\n vec2 uv=local.xy/vec2(60.,100.)+.5;\n vec3 grain=blend.z*texture(grains,uv+local.z*vec2(.039,.023),-.74).rgb\n +blend.x*texture(grains,local.zy/vec2(60.,100.)+local.x*.019,-.48).rgb\n +blend.y*texture(grains,local.xz/vec2(60.,100.)+local.y*.016,-.48).rgb;\n \n float grainHeight=dot(grain,vec3(.30,.58,.12));\n vec3 dx=dFdx(local),dy=dFdy(local);\n vec3 grad=normalize(dx)*dFdx(grainHeight)+normalize(dy)*dFdy(grainHeight);\n vec3 bump=R*(grad-axis*dot(grad,axis));\n n=normalize(n-.33*bump);\n float shade=1.;\n if(type<.5){\n vec2 p=local.xy-vec2(0.,-45.5);\n vec2 ray=-l.xy/max(.42,l.z);\n for(int j=0;j<5;j++){\n float t=float(j)*.25;\n vec2 q=p-ray*4.25*t;\n vec2 cell=clamp(round(q/vec2(12.85,12.6)),vec2(-2,0),vec2(2,7));\n float r=length(q-cell*vec2(12.85,12.6));\n float soft=.45+t*1.65;\n shade=min(shade,.37+.12*t+(.63-.12*t)*smoothstep(2.8-.35*t-soft,2.95-.35*t+soft,r));\n }\n shade=mix(1.,shade,smoothstep(-.1,.42,l.z));\n }else if(type>1.5)shade=.68+.32*smoothstep(0.,1.15,local.z);\n float falloff=1.-.19*uv.x-.085*abs(uv.y-.45);\n vec3 sand=vec3(.53,.452,.374)*max(vec3(.32),1.+(grain-.502)*.91);\n float glint=smoothstep(.72,.95,grainHeight)*pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),12.);color=vec4(.07*glint*shade+sand*(.39+.72*max(0.,dot(n,light)))*falloff*shade,1.);\n}");
gl.linkProgram(program);gl.useProgram(program);

const geo=new Float32Array(699090);
function tri(A,B,C,N,t){const out=geo;let j=out.cursor||0; for(const p of [A,B,C]){out[j++]=p[0];out[j++]=p[1];out[j++]=p[2];out[j++]=N[0];out[j++]=N[1];out[j++]=N[2];out[j++]=t}out.cursor=j}
function quad(a,b,c,d,n,t){tri(a,b,c,n,t);tri(a,c,d,n,t)}
const corners=[[-30,-50],[30,-50],[30,50],[-30,50]];
quad(...corners.map(p=>[...p,0]),[0,0,1],0);
corners.forEach((v,i)=>{const b=corners[(i+1)%4];quad([...v,0],[...b,0],[...b,-1.25],[...v,-1.25],[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]][i],1)});
for(let i=-2;i<=2;i++)for(let j=0;j<8;j++){
 const cx=i*12.85,cy=-45.5+j*12.6,h=4.25+.14*Math.sin(47*i+j*3);
 const rings=[[3.02,0],[2.85,.14],[2.78,.34],[2.54,h-.31],[2.50,h-.16],[2.42,h-.055],[2.27,h]];
 function at(a,[r,z]){r+=.03*Math.sin(9*a+cy)+.021*Math.cos(17*a+cx);r+=.033*Math.sin(23*a+cx+z*2);return [cx+r*Math.cos(a),cy+r*Math.sin(a),z+Math.min(1,z)*.042*Math.sin(13*a+cy)]}
 for(let k=0;k<64;k++){
 const a=k*Math.PI/32,b=(k+1)*Math.PI/32,m=(a+b)/2;
 rings.slice(1).forEach((q,l)=>{const p=rings[l];quad(at(a,p),at(b,p),at(b,q),at(a,q),[Math.cos(m),Math.sin(m),(p[0]-q[0])/(q[1]-p[1])],2)});
 tri(at(a,rings[6]),at(b,rings[6]),[cx,cy,h],[0,0,1],2);
 }
}
const V=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,V);gl.bufferData(gl.ARRAY_BUFFER,geo,gl.STATIC_DRAW);
for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?1:3,gl.FLOAT,false,28,j*12)}
const angle=gl.getUniformLocation(program,'angle'),scale=gl.getUniformLocation(program,'scale'),detail=gl.getUniformLocation(program,'detail');

let x=-.34,y=.11,X=x,Y=y,z=0,Z=0,grab=null,raf=0,ready=false;
const mobileStage=matchMedia('(max-width:800px), (pointer:coarse), (hover:none)');
function draw(){if(!ready)return;const w=panel.width,h=panel.height,k=.91*Math.min(w/(mobileStage.matches&&h>w*1.35?71:82),h/(111+12*Math.abs(Math.sin(x)*Math.sin(y))))*(1+z*3.65);
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(scale,2*k/w,-2*k/h);gl.uniform2f(angle,x,y);gl.uniform1f(detail,z);
gl.drawArrays(gl.TRIANGLES,0,geo.length/7);
frame.style.setProperty('--shift',(-x*16+8)+'px')}
function resizeWork(){const r=Math.min(2,devicePixelRatio);panel.width=panel.clientWidth*r;panel.height=panel.clientHeight*r;gl.viewport(0,0,panel.width,panel.height);draw()}
const sandMap=new Image();sandMap.onload=()=>{
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,sandMap);gl.generateMipmap(gl.TEXTURE_2D);
gl.enable(gl.DEPTH_TEST);ready=true;resizeWork();frame.classList.add('ready')};
sandMap.onerror=()=>frame.classList.remove('ready');sandMap.src=tgsTextures[0];
new ResizeObserver(resizeWork).observe(panel);
function tick(){raf=0;let k=matchMedia('(prefers-reduced-motion: reduce)').matches?1:.155;x+=(X-x)*k;y+=(Y-y)*k;z+=(Z-z)*k;draw();if(Math.abs(X-x)+Math.abs(Y-y)+Math.abs(Z-z)>.0005)raf=requestAnimationFrame(tick)}
function turn(a,b){X=Math.min(1.25,Math.max(-1.25,a));Y=Math.min(.91,Math.max(-.91,b));if(!raf)raf=requestAnimationFrame(tick)}
rest.onclick=()=>turn(-.34,.11);
panel.onpointerdown=e=>{panel.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,X,Y]};
panel.onpointermove=e=>{if(grab)turn(grab[2]+(e.clientX-grab[0])*3.6/panel.clientWidth,grab[3]-(e.clientY-grab[1])*3/panel.clientHeight)};
panel.onlostpointercapture=()=>grab=null;
panel.onkeydown=e=>{if(e.key==='Home')rest.click();else if(e.key.startsWith('Arrow'))turn(X+.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),Y+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')));else return;e.preventDefault()}
})();
