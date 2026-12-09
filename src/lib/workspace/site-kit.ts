/**
 * Starter websites and drop-in blocks for the visual site builder. Everything is self-contained (no network
 * assets), responsive, and coloured through --accent so the theme panel can restyle a whole page.
 */

/** A picture placeholder the user can replace: a soft gradient with a simple shape. */
export function art(from: string, to: string, width = 640, height = 420): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient></defs><rect width='${width}' height='${height}' fill='url(#g)'/><circle cx='${width * 0.76}' cy='${height * 0.28}' r='${height * 0.16}' fill='#fff' opacity='.35'/><path d='M0 ${height}L${width * 0.32} ${height * 0.52}L${width * 0.52} ${height * 0.76}L${width * 0.68} ${height * 0.6}L${width} ${height}Z' fill='#fff' opacity='.28'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27")}`;
}

export const img = (alt: string, from: string, to: string, w = 640, h = 420) => `<img alt="${alt}" src="${art(from, to, w, h)}">`;

export const BASE = `*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1f2937;line-height:1.65;background:#fff}
img{max-width:100%;height:auto;display:block}a{color:inherit}
h1,h2,h3{line-height:1.15;margin:0 0 .5em}h1{font-size:clamp(34px,6vw,62px);letter-spacing:-.02em}h2{font-size:clamp(26px,4vw,40px);letter-spacing:-.01em}h3{font-size:20px}p{margin:0 0 1em}
.container{width:100%;max-width:1100px;margin:0 auto;padding:0 24px}
.section{padding:clamp(48px,8vw,96px) 0}.center{text-align:center}.muted{opacity:.72}.lead{font-size:clamp(17px,2.2vw,21px);max-width:640px}.center .lead{margin-left:auto;margin-right:auto}
.btn{display:inline-block;padding:13px 26px;border-radius:12px;background:var(--accent,#4f46e5);color:#fff;text-decoration:none;font-weight:600;border:2px solid var(--accent,#4f46e5)}
.btn.ghost{background:transparent;color:inherit;border-color:currentColor}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}.center .actions{justify-content:center}
.eyebrow{display:inline-block;color:var(--accent,#4f46e5);font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:12px}
.grid{display:grid;gap:24px}.cols-2{grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:center}.cols-3{grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}.cols-4{grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}
.card{padding:28px;border-radius:18px;background:#fff;color:#1f2937;box-shadow:0 8px 30px rgba(15,23,42,.08);border:1px solid rgba(15,23,42,.06)}
.card img{border-radius:12px;margin-bottom:16px;width:100%}
.rounded{border-radius:20px;width:100%}
.nav{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.9);backdrop-filter:blur(10px);border-bottom:1px solid rgba(15,23,42,.08)}
.nav .container{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;min-height:68px}
.nav nav{display:flex;flex-wrap:wrap;gap:22px}.nav a{text-decoration:none;font-weight:500}.brand{font-size:20px;font-weight:800}
.dark{background:#0f172a;color:#e2e8f0}.soft{background:#f8fafc}
footer{padding:36px 0;text-align:center;font-size:14px;opacity:.7}
@media(max-width:600px){.nav nav{gap:14px;font-size:14px;padding-bottom:10px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}`;

export const page = (title: string, css: string, body: string, script = "") =>
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${BASE}
${css}
</style>
</head>
<body>
${body}${script ? `\n<script>\n${script}\n</script>` : ""}
</body>
</html>
`;

export const nav = (brand: string, links: string[]) =>
  `<header class="nav"><div class="container"><span class="brand">${brand}</span><nav>${links.map((l) => `<a href="#${l.toLowerCase().replace(/\s+/g, "-")}">${l}</a>`).join("")}</nav></div></header>`;
export const cards = (items: [string, string][]) => items.map(([h, p]) => `<div class="card"><h3>${h}</h3><p class="muted">${p}</p></div>`).join("");


/** More picture placeholders than the default hills: each is a soft gradient with a different simple scene. */
export type Scene = "hills" | "waves" | "sun" | "circles" | "stripes" | "grid" | "peaks" | "dots";
export function scene(kind: Scene, from: string, to: string, w = 640, h = 420): string {
  const shapes: Record<Scene, string> = {
    hills: `<circle cx='${w * 0.76}' cy='${h * 0.28}' r='${h * 0.16}' fill='#fff' opacity='.35'/><path d='M0 ${h}L${w * 0.32} ${h * 0.52}L${w * 0.52} ${h * 0.76}L${w * 0.68} ${h * 0.6}L${w} ${h}Z' fill='#fff' opacity='.28'/>`,
    waves: [0.55, 0.68, 0.8].map((y, i) => `<path d='M0 ${h * y}Q${w * 0.25} ${h * (y - 0.12)} ${w * 0.5} ${h * y}T${w} ${h * y}V${h}H0Z' fill='#fff' opacity='${0.16 + i * 0.1}'/>`).join(""),
    sun: `<circle cx='${w / 2}' cy='${h * 0.55}' r='${h * 0.3}' fill='#fff' opacity='.55'/><rect y='${h * 0.7}' width='${w}' height='${h * 0.3}' fill='#000' opacity='.18'/>`,
    circles: [0.25, 0.5, 0.75].map((x, i) => `<circle cx='${w * x}' cy='${h * (0.35 + i * 0.12)}' r='${h * (0.2 + i * 0.04)}' fill='#fff' opacity='${0.18 + i * 0.1}'/>`).join(""),
    stripes: Array.from({ length: 7 }, (_, i) => `<rect x='${(i * w) / 7}' width='${w / 14}' height='${h}' fill='#fff' opacity='.16'/>`).join(""),
    grid: Array.from({ length: 8 }, (_, i) => `<path d='M${(i * w) / 8} 0V${h}M0 ${(i * h) / 8}H${w}' stroke='#fff' stroke-opacity='.3'/>`).join(""),
    peaks: `<path d='M0 ${h}L${w * 0.2} ${h * 0.45}L${w * 0.38} ${h * 0.8}L${w * 0.58} ${h * 0.3}L${w * 0.8} ${h * 0.75}L${w} ${h * 0.5}V${h}Z' fill='#fff' opacity='.3'/>`,
    dots: Array.from({ length: 24 }, (_, i) => `<circle cx='${((i % 6) + 0.5) * (w / 6)}' cy='${(Math.floor(i / 6) + 0.5) * (h / 4)}' r='${Math.min(w, h) * 0.035}' fill='#fff' opacity='.4'/>`).join(""),
  };
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient></defs><rect width='${w}' height='${h}' fill='url(#g)'/>${shapes[kind]}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27")}`;
}
export const pic = (kind: Scene, alt: string, from: string, to: string, w = 640, h = 420, cls = "") => `<img${cls ? ` class="${cls}"` : ""} alt="${alt}" src="${scene(kind, from, to, w, h)}">`;

export type Model = "knot" | "torus" | "blob" | "cube" | "gem";

/**
 * A small WebGL renderer for the 3D templates. It draws one lit model per <canvas data-model>, drags to
 * rotate, pauses off screen and when the visitor prefers less motion, and hides the CSS fallback behind it.
 * Without scripts (inside the editor, or if WebGL is missing) the CSS fallback stays visible.
 */
export const GL_SCRIPT = `(function(){
var nrm=function(v){var l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
var cross=function(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
function grid(nu,nv,f){var pos=[],idx=[],i,j,q;for(i=0;i<=nu;i++)for(j=0;j<=nv;j++){q=f(i/nu,j/nv);pos.push(q[0],q[1],q[2])}
for(i=0;i<nu;i++)for(j=0;j<nv;j++){var a=i*(nv+1)+j,b=a+nv+1;idx.push(a,b,a+1,b,b+1,a+1)}return{pos:pos,idx:idx}}
function face(m,k){var a=m.idx[k]*3,b=m.idx[k+1]*3,c=m.idx[k+2]*3,p=m.pos;return[[p[a],p[a+1],p[a+2]],[p[b],p[b+1],p[b+2]],[p[c],p[c+1],p[c+2]],[a,b,c]]}
function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function smooth(m){var n=m.pos.map(function(){return 0}),k,t,f;for(k=0;k<m.idx.length;k+=3){t=face(m,k);f=cross(sub(t[1],t[0]),sub(t[2],t[0]));t[3].forEach(function(o){n[o]+=f[0];n[o+1]+=f[1];n[o+2]+=f[2]})}
for(k=0;k<n.length;k+=3){f=nrm([n[k],n[k+1],n[k+2]]);n[k]=f[0];n[k+1]=f[1];n[k+2]=f[2]}m.nor=n;return m}
function flat(m){var pos=[],nor=[],idx=[],k,t,f;for(k=0;k<m.idx.length;k+=3){t=face(m,k);f=nrm(cross(sub(t[1],t[0]),sub(t[2],t[0])));[0,1,2].forEach(function(i){pos.push(t[i][0],t[i][1],t[i][2]);nor.push(f[0],f[1],f[2]);idx.push(idx.length)})}return{pos:pos,nor:nor,idx:idx}}
var MODELS={
knot:function(){var P=2,Q=3,K=.3;function at(u){var c=u*Q/P,r=.5*(2+Math.cos(c));return[r*Math.cos(u)*K*2.2,r*Math.sin(u)*K*2.2,.5*Math.sin(c)*K*2.2*1.6]}
return smooth(grid(240,20,function(s,t){var u=s*P*Math.PI*2,p1=at(u),p2=at(u+.01),T=sub(p2,p1),N=[p2[0]+p1[0],p2[1]+p1[1],p2[2]+p1[2]],B=nrm(cross(T,N));N=nrm(cross(B,T));var v=t*Math.PI*2,x=-.2*Math.cos(v),y=.2*Math.sin(v);return[p1[0]+x*N[0]+y*B[0],p1[1]+x*N[1]+y*B[1],p1[2]+x*N[2]+y*B[2]]}))},
torus:function(){return smooth(grid(72,36,function(s,t){var u=s*Math.PI*2,v=t*Math.PI*2,r=1+.4*Math.cos(v);return[r*Math.cos(u)*.9,.36*Math.sin(v)*.9,r*Math.sin(u)*.9]}))},
blob:function(){return smooth(grid(64,48,function(s,t){var a=s*Math.PI*2,b=t*Math.PI;return[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)]}))},
cube:function(){var v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],q=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]],pos=[],idx=[];v.forEach(function(p){pos.push(p[0]*.85,p[1]*.85,p[2]*.85)});q.forEach(function(f){idx.push(f[0],f[1],f[2],f[0],f[2],f[3])});return flat({pos:pos,idx:idx})},
gem:function(){var pos=[0,-1.25,0,0,.8,0],idx=[],i,n=8,g,t;for(i=0;i<n;i++){g=i/n*Math.PI*2;pos.push(Math.cos(g)*1.05,.15,Math.sin(g)*1.05)}for(i=0;i<n;i++){t=(i+.5)/n*Math.PI*2;pos.push(Math.cos(t)*.58,.8,Math.sin(t)*.58)}
for(i=0;i<n;i++){var a=2+i,b=2+(i+1)%n,c=2+n+i,d=2+n+(i+n-1)%n;idx.push(0,b,a,a,b,c,a,c,d,1,c,2+n+(i+1)%n,b,2+n+(i+1)%n,c)}return flat({pos:pos,idx:idx})}};
var VS='attribute vec3 p;attribute vec3 n;uniform mat4 mvp;uniform mat3 rot;uniform float t;uniform float morph;varying vec3 vn;void main(){vec3 q=p;vec3 nn=n;if(morph>0.){float d=.16*sin(3.*p.x+t)*sin(3.*p.y+t*1.3)*sin(3.*p.z+t*.7)+.07*sin(5.*p.y-t*1.1);q=p*(1.+d*1.6);nn=normalize(p+.35*vec3(sin(4.*p.y+t),sin(4.*p.z+t*1.2),sin(4.*p.x-t)));}vn=rot*nn;gl_Position=mvp*vec4(q,1.);}';
var FS='precision mediump float;varying vec3 vn;uniform vec3 c1;uniform vec3 c2;void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;vec3 L=normalize(vec3(-.5,.7,.8));float d=max(dot(n,L),0.);float rim=pow(1.-max(n.z,0.),2.6);vec3 h=normalize(L+vec3(0.,0.,1.));float s=pow(max(dot(n,h),0.),44.);vec3 base=mix(c1,c2,n.y*.5+.5);gl_FragColor=vec4(base*(.32+.78*d)+rim*.5*c2+s*.55,1.);}';
function hex(h){h=(h||'#8b5cf6').replace('#','');return[parseInt(h.substr(0,2),16)/255,parseInt(h.substr(2,2),16)/255,parseInt(h.substr(4,2),16)/255]}
function mul(a,b){var o=[],i,j,k;for(i=0;i<4;i++)for(j=0;j<4;j++){o[j*4+i]=0;for(k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k]}return o}
function start(c){var gl=c.getContext('webgl',{antialias:true,alpha:true});if(!gl)return;var mk=MODELS[c.getAttribute('data-model')]||MODELS.knot,m=mk();if(!m.nor)smooth(m);
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
function buf(d,name,n,type){var b=gl.createBuffer();gl.bindBuffer(type||gl.ARRAY_BUFFER,b);gl.bufferData(type||gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);if(name){var l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0)}}
buf(new Float32Array(m.pos),'p',3);buf(new Float32Array(m.nor),'n',3);buf(new Uint16Array(m.idx),null,0,gl.ELEMENT_ARRAY_BUFFER);
var U=function(n){return gl.getUniformLocation(pr,n)},c1=hex(c.getAttribute('data-c1')),c2=hex(c.getAttribute('data-c2'));
gl.uniform3fv(U('c1'),c1);gl.uniform3fv(U('c2'),c2);gl.uniform1f(U('morph'),c.getAttribute('data-model')==='blob'?1:0);
gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
var rx=.5,ry=.6,vx=0,vy=.006,drag=false,lx=0,ly=0,vis=true,still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,t0=0;
function size(){var r=window.devicePixelRatio||1,w=Math.max(2,Math.round(c.clientWidth*r)),h=Math.max(2,Math.round(c.clientHeight*r));if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h)}
function draw(ts){size();var a=c.width/c.height,f=1/Math.tan(.35),pj=[f/a,0,0,0,0,f,0,0,0,0,-1.02,-1,0,0,-.2,0];
var cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry);
var RX=[1,0,0,0,0,cx,sx,0,0,-sx,cx,0,0,0,0,1],RY=[cy,0,-sy,0,0,1,0,0,sy,0,cy,0,0,0,0,1],TR=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,-4.4,1];
var mv=mul(TR,mul(RY,RX)),mvp=mul(pj,mv);
gl.uniformMatrix4fv(U('mvp'),false,new Float32Array(mvp));gl.uniformMatrix3fv(U('rot'),false,new Float32Array([mv[0],mv[1],mv[2],mv[4],mv[5],mv[6],mv[8],mv[9],mv[10]]));gl.uniform1f(U('t'),(ts||0)/900);
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,m.idx.length,gl.UNSIGNED_SHORT,0)}
function tick(ts){if(vis&&!still){if(!drag){ry+=vy;rx+=vx;vx*=.96}draw(ts);}requestAnimationFrame(tick)}
c.addEventListener('pointerdown',function(e){drag=true;lx=e.clientX;ly=e.clientY;c.setPointerCapture(e.pointerId)});
c.addEventListener('pointermove',function(e){if(!drag)return;ry+=(e.clientX-lx)*.01;rx+=(e.clientY-ly)*.01;lx=e.clientX;ly=e.clientY;if(still)draw(0)});
c.addEventListener('pointerup',function(){drag=false});c.addEventListener('pointercancel',function(){drag=false});
if(window.IntersectionObserver)new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(c);
var fb=c.parentNode.querySelector('.gl-fallback');if(fb)fb.style.display='none';draw(0);requestAnimationFrame(tick)}
document.querySelectorAll('canvas[data-model]').forEach(function(c){if(c.getAttribute('data-ready'))return;c.setAttribute('data-ready','1');try{start(c)}catch(e){}})})();`;

/** A 3D model stage: the canvas draws over a CSS fallback that shows wherever scripts or WebGL are unavailable. */
export const stage3d = (model: Model, c1: string, c2: string, fallback: string, cls = "") =>
  `<div class="gl-wrap${cls ? ` ${cls}` : ""}"><div class="gl-fallback">${fallback}</div><canvas data-model="${model}" data-c1="${c1}" data-c2="${c2}" aria-label="3D model, drag to rotate"></canvas></div>`;

/** Shared styles for every 3D stage and CSS 3D building block. */
export const CSS3D = `.gl-wrap{position:relative;width:100%;aspect-ratio:1/1;max-width:520px;margin:0 auto;display:grid;place-items:center;perspective:900px}
.gl-wrap canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}.gl-wrap canvas:active{cursor:grabbing}
.gl-fallback{position:absolute;inset:0;display:grid;place-items:center;transform-style:preserve-3d}
.cube3d{--s:150px;width:var(--s);height:var(--s);position:relative;transform-style:preserve-3d;animation:cube-spin 14s linear infinite}
.cube3d i{position:absolute;inset:0;border:2px solid rgba(255,255,255,.55);background:linear-gradient(135deg,var(--c1,#6366f1),var(--c2,#ec4899));opacity:.9;display:grid;place-items:center;font-style:normal;font-weight:800;color:#fff;font-size:30px}
.cube3d i:nth-child(1){transform:translateZ(calc(var(--s)/2))}.cube3d i:nth-child(2){transform:rotateY(180deg) translateZ(calc(var(--s)/2))}
.cube3d i:nth-child(3){transform:rotateY(90deg) translateZ(calc(var(--s)/2))}.cube3d i:nth-child(4){transform:rotateY(-90deg) translateZ(calc(var(--s)/2))}
.cube3d i:nth-child(5){transform:rotateX(90deg) translateZ(calc(var(--s)/2))}.cube3d i:nth-child(6){transform:rotateX(-90deg) translateZ(calc(var(--s)/2))}
@keyframes cube-spin{from{transform:rotateX(-24deg) rotateY(0)}to{transform:rotateX(-24deg) rotateY(360deg)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
.tilt{transition:transform .35s ease,box-shadow .35s ease;transform:perspective(900px) rotateX(0) rotateY(0)}
.tilt:hover{transform:perspective(900px) rotateX(7deg) rotateY(-11deg) translateY(-8px);box-shadow:0 30px 60px -20px rgba(0,0,0,.35)}`;

/** The CSS-only cube used as a fallback (and as a template element in its own right). */
export const cubeCss = (c1: string, c2: string, label = ["◆", "●", "▲", "■", "★", "✦"], size = 150) =>
  `<div class="cube3d" style="--c1:${c1};--c2:${c2};--s:${size}px">${label.map((l) => `<i>${l}</i>`).join("")}</div>`;

export type TemplateCategory = "3D" | "Creative" | "Business" | "Personal";

export interface SiteTemplate {
  id: string;
  name: string;
  desc: string;
  category?: TemplateCategory;
  html: string;
}
