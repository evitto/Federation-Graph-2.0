"use strict";
// Mind view: a 3D force-directed graph of the nodes and their links, like Obsidian's graph view.
// Drag to rotate, scroll to zoom, drag a node to move it. Positions live only in this view: they are never saved in
// the project and never change the Node view. Plain canvas, no libraries.
const mm=$("mm"),mcx=mm.getContext("2d"),
MV={k:1,kt:null,px:0,py:0,yaw:.6,pitch:.35,alpha:1,auto:true,ctr:true,tx:0,ty:0,tz:0,tg:null,fov:900,fk:1,R:100,
spin:Prefs.get("g3spin")==="1",labels:Prefs.get("g3labels")!=="0",
F:{rep:+Prefs.get("g3rep")||260,dist:+Prefs.get("g3dist")||70,link:+Prefs.get("g3link")||.9,cen:+Prefs.get("g3cen")||.08,cut:600},
pts:new Map,P:[],L:[],adj:new Map,sig:"",pid:"",hover:"",drag:null,raf:0,t0:0,tk:0,near:new Map,sp:new Map,th:{bg:"#111",tx:"#ddd",mu:"#888",ac:"#5fd4c8"},W:800,H:600,dpr:1},
FDEF={rep:260,dist:70,link:.9,cen:.08},
REDUCE=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),
mclean=v=>String(v).replace(/[\u2062-\u2064]/g,""),
mhash=s=>{let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return(x>>>0)/4294967296},
mmKick=()=>{if(!MV.raf&&S.mm)MV.raf=requestAnimationFrame(mmFrame)};
// <physics>
// One simulation step for the 3D graph. P: points {x,y,z,vx,vy,vz,pin}; L: links {a,b,s,bias}; F: forces; alpha: heat (1 -> 0).
function mmTick(P,L,F,alpha,tk){const n=P.length,st=n>600?Math.ceil(n/500):1,c2=F.cut*F.cut;
for(let i=0;i<n;i++){const a=P[i];for(let j=i+1+((tk+i)%st);j<n;j+=st){const b=P[j];let dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d2=dx*dx+dy*dy+dz*dz;
if(d2>c2)continue;if(d2<1){dx=Math.sin(i*12.9+j)*.5;dy=Math.cos(i*7.1+j*3.3)*.5;dz=Math.sin(j*5.7)*.5;d2=dx*dx+dy*dy+dz*dz+.01}
const w=F.rep*alpha*st/d2;a.vx-=dx*w;a.vy-=dy*w;a.vz-=dz*w;b.vx+=dx*w;b.vy+=dy*w;b.vz+=dz*w}}
for(let i=0;i<L.length;i++){const l=L[i],a=l.a,b=l.b;let dx=b.x+b.vx-a.x-a.vx,dy=b.y+b.vy-a.y-a.vy,dz=b.z+b.vz-a.z-a.vz,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
const f=(d-F.dist)/d*alpha*F.link*l.s;dx*=f;dy*=f;dz*=f;b.vx-=dx*l.bias;b.vy-=dy*l.bias;b.vz-=dz*l.bias;a.vx+=dx*(1-l.bias);a.vy+=dy*(1-l.bias);a.vz+=dz*(1-l.bias)}
const g=F.cen*alpha;for(let i=0;i<n;i++){const p=P[i];if(p.pin){p.vx=p.vy=p.vz=0;continue}p.vx-=p.x*g;p.vy-=p.y*g;p.vz-=p.z*g;p.vx*=.6;p.vy*=.6;p.vz*=.6;p.x+=p.vx;p.y+=p.vy;p.z+=p.vz}}
// </physics>

// Build / refresh the points and links from the project. Existing points keep their place; new nodes start near their parent.
function mmBuild(){const ns=S.d.nodes.filter(n=>!n.kind),ids=new Set(ns.map(n=>n.id)),ls=S.d.links.filter(l=>l.from!==l.to&&ids.has(l.from)&&ids.has(l.to)),
sig=ns.map(n=>n.id).join()+"|"+ls.map(l=>l.from+">"+l.to).join(),fresh=MV.pid!==S.pj.cur;
if(fresh){MV.pid=S.pj.cur;MV.pts=new Map;MV.near.clear();MV.auto=MV.ctr=true;MV.tg=null;MV.kt=null;MV.k=1;MV.px=MV.py=0;MV.alpha=1;MV.sig=""}
let cx=0,cy=0;if(ns.length){cx=ns.reduce((a,n)=>a+n.x,0)/ns.length;cy=ns.reduce((a,n)=>a+n.y,0)/ns.length}
const old=MV.pts,pts=new Map;
ns.forEach(n=>{let p=old.get(n.id);if(!p){const q=MV.near.get(n.id),b=q&&old.get(q);MV.near.delete(n.id);
p=b?{x:b.x+(mhash(n.id+"x")-.5)*60,y:b.y+(mhash(n.id+"y")-.5)*60,z:b.z+(mhash(n.id+"z")-.5)*60}:{x:(n.x-cx)*.5,y:(n.y-cy)*.5,z:(mhash(n.id)-.5)*220};Object.assign(p,{vx:0,vy:0,vz:0,pin:false})}
p.n=n;pts.set(n.id,p)});
const adj=new Map(ns.map(n=>[n.id,new Set]));ls.forEach(l=>{adj.get(l.from).add(l.to);adj.get(l.to).add(l.from)});
MV.P=[...pts.values()];MV.P.forEach(p=>{p.deg=adj.get(p.n.id).size});
MV.L=ls.map(l=>{const a=pts.get(l.from),b=pts.get(l.to);return{a,b,l,s:1/Math.max(1,Math.min(a.deg,b.deg)),bias:a.deg/((a.deg+b.deg)||1)}});
MV.pts=pts;MV.adj=adj;
if(sig!==MV.sig){MV.sig=sig;MV.alpha=Math.max(MV.alpha,fresh?1:.6);
if(fresh&&REDUCE){let a=1;for(let i=0;i<300;i++){mmTick(MV.P,MV.L,MV.F,a,i);a*=.9772}MV.alpha=0}}}
// Rotation + perspective (independent of zoom), then zoom / pan to screen pixels.
function mmProject(){const cy=Math.cos(MV.yaw),sy=Math.sin(MV.yaw),cp=Math.cos(MV.pitch),sp=Math.sin(MV.pitch);let R=1;
MV.P.forEach(p=>{R=Math.max(R,Math.hypot(p.x-MV.tx,p.y-MV.ty,p.z-MV.tz))});MV.R=R;const fov=MV.fov=Math.max(700,R*2.4);let ex=1,ey=1;
MV.P.forEach(p=>{const dx=p.x-MV.tx,dy=p.y-MV.ty,dz=p.z-MV.tz,x1=dx*cy+dz*sy,z1=-dx*sy+dz*cy,y2=dy*cp-z1*sp,z2=dy*sp+z1*cp,s=fov/(fov+z2);
p.z2=z2;p.s=s;p.ux=x1*s;p.uy=y2*s;p.a=Math.max(.3,Math.min(1,.42+.58*(1-(z2+R)/(2*R))));ex=Math.max(ex,Math.abs(p.ux));ey=Math.max(ey,Math.abs(p.uy))});
MV.fk=Math.max(.1,Math.min(6,(MV.W/2-70)/ex,(MV.H/2-60)/ey))}
function mmScreen(){const ox=MV.W/2+MV.px,oy=MV.H/2+MV.py,k=MV.k,rk=.65+.5*Math.min(2.4,Math.sqrt(k));
MV.P.forEach(p=>{p.sx=ox+p.ux*k;p.sy=oy+p.uy*k;p.r=(4.2+Math.sqrt(p.deg)*2.6)*rk*p.s})}
function mmHit(x,y){let best="",bz=1e9;for(const p of MV.P){const dx=p.sx-x,dy=p.sy-y,r=Math.max(p.r,5)+3;if(dx*dx+dy*dy<=r*r&&p.z2<bz){bz=p.z2;best=p.n.id}}return best}
// Sphere sprites are drawn once per colour and then scaled, which keeps hundreds of nodes fast.
function mmSprite(col){let c=MV.sp.get(col);if(c)return c;c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");
g.fillStyle=col;g.beginPath();g.arc(32,32,30,0,7);g.fill();const r=g.createRadialGradient(22,20,2,32,32,31);
r.addColorStop(0,"rgba(255,255,255,.75)");r.addColorStop(.35,"rgba(255,255,255,0)");r.addColorStop(.7,"rgba(0,0,0,0)");r.addColorStop(1,"rgba(0,0,0,.45)");
g.fillStyle=r;g.beginPath();g.arc(32,32,30,0,7);g.fill();MV.sp.set(col,c);return c}
function mmPaint(){const{W,H,th}=MV,c=mcx;c.setTransform(MV.dpr,0,0,MV.dpr,0,0);c.globalAlpha=1;c.fillStyle=th.bg;c.fillRect(0,0,W,H);
if(!MV.P.length){c.fillStyle=th.mu;c.font="14px Inter, Segoe UI, sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("No nodes yet. Press + Node to add one.",W/2,H/2);return}
const q=S.q.toLowerCase(),sel=new Set(S.sel?[S.sel]:S.ms),hv=MV.hover,
focus=hv?new Set([hv,...MV.adj.get(hv)]):sel.size?new Set([...sel].flatMap(id=>[id,...(MV.adj.get(id)||[])])):null,
hit=p=>!q||mclean(p.n.name).toLowerCase().includes(q),items=[];
MV.L.forEach(L=>items.push({z:(L.a.z2+L.b.z2)/2,L}));MV.P.forEach(p=>items.push({z:p.z2,p}));items.sort((u,v)=>v.z-u.z);
const sk=Math.sqrt(MV.k);
for(const it of items){if(it.L){const{a,b,l}=it.L,ia=a.n.id,ib=b.n.id,strong=focus&&(hv?ia===hv||ib===hv:sel.has(ia)||sel.has(ib));
c.globalAlpha=Math.min(a.a,b.a)*(strong?.95:focus?.06:.42);c.strokeStyle=strong?th.ac:hexOk(l.color)?l.color:th.mu;c.lineWidth=Math.max(.6,(strong?1.9:1.1)*(a.s+b.s)/2*sk);
c.beginPath();c.moveTo(a.sx,a.sy);c.lineTo(b.sx,b.sy);c.stroke();continue}
const p=it.p,id=p.n.id,on=sel.has(id);c.globalAlpha=p.a*(focus&&!focus.has(id)?.14:1)*(hit(p)?1:.18);
c.drawImage(mmSprite(colOf(p.n)),p.sx-p.r,p.sy-p.r,p.r*2,p.r*2);
if(on||id===hv){c.globalAlpha=1;c.strokeStyle=on?th.ac:th.tx;c.lineWidth=2;c.beginPath();c.arc(p.sx,p.sy,p.r+3.5,0,7);c.stroke()}}
c.globalAlpha=1;
// labels: nearer and better connected nodes first; hovered / selected / neighbours always; skip labels that would overlap
const cand=MV.P.map(p=>{const id=p.n.id,pri=id===hv?4:sel.has(id)?3:(focus&&focus.has(id))||(q&&hit(p))?2:MV.labels?1:0,
za=Math.min(1,Math.max(0,(p.s*MV.k*(.7+p.deg*.1)-.55)/.6));return{p,pri,a:pri>=2?1:za*p.a}}).filter(o=>o.pri>0&&o.a>.06).sort((u,v)=>v.pri-u.pri||v.a-u.a).slice(0,140);
c.font="12px Inter, Segoe UI, sans-serif";c.textAlign="center";c.textBaseline="top";c.lineJoin="round";c.lineWidth=3.5;const boxes=[];
for(const o of cand){const p=o.p;let t=mclean(p.n.name).split("\n")[0];if(t.length>34)t=t.slice(0,33)+"…";const w=c.measureText(t).width,x=p.sx-w/2,y=p.sy+p.r+3;
if(o.pri<3&&boxes.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+14>b[1]))continue;boxes.push([x,y,x+w,y+14]);
c.globalAlpha=o.a*(focus&&!focus.has(p.n.id)?.3:1);c.strokeStyle=th.bg;c.strokeText(t,p.sx,y);c.fillStyle=th.tx;c.fillText(t,p.sx,y)}
c.globalAlpha=1}
function mmFrame(ts){MV.raf=0;if(!S.mm||document.hidden)return;
const r=mm.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);if(!r.width||!r.height)return;MV.W=r.width;MV.H=r.height;MV.dpr=dpr;
const bw=Math.round(r.width*dpr),bh=Math.round(r.height*dpr);if(mm.width!==bw||mm.height!==bh){mm.width=bw;mm.height=bh}
const dt=Math.min(.05,(ts-(MV.t0||ts))/1000)||.016;MV.t0=ts;let busy=false;const dragging=MV.drag&&MV.drag.moved;
if(MV.alpha>.002||dragging){if(dragging)MV.alpha=Math.max(MV.alpha,.3);mmTick(MV.P,MV.L,MV.F,MV.alpha,MV.tk++);MV.alpha*=.9772;busy=true}
if(MV.spin&&!dragging){MV.yaw+=.3*dt;busy=true}
// the view orbits around the middle of the graph, or around a focused node
let gx=MV.tx,gy=MV.ty,gz=MV.tz;
if(MV.ctr&&MV.P.length){gx=gy=gz=0;MV.P.forEach(p=>{gx+=p.x;gy+=p.y;gz+=p.z});gx/=MV.P.length;gy/=MV.P.length;gz/=MV.P.length}else if(MV.tg){gx=MV.tg.x;gy=MV.tg.y;gz=MV.tg.z}
if(Math.hypot(gx-MV.tx,gy-MV.ty,gz-MV.tz)>.5){MV.tx+=(gx-MV.tx)*.2;MV.ty+=(gy-MV.ty)*.2;MV.tz+=(gz-MV.tz)*.2;busy=true}else{MV.tx=gx;MV.ty=gy;MV.tz=gz}
mmProject();
if(MV.auto){MV.k+=(MV.fk-MV.k)*.14;MV.px*=.85;MV.py*=.85;if(Math.abs(MV.fk-MV.k)>.003*MV.fk||Math.abs(MV.px)+Math.abs(MV.py)>.5)busy=true}
else if(MV.kt!=null){MV.k+=(MV.kt-MV.k)*.16;MV.px*=.85;MV.py*=.85;if(Math.abs(MV.kt-MV.k)>.003*MV.kt)busy=true;else MV.kt=null}
mmScreen();mmPaint();if(busy)mmKick()}
function mmDraw(){const cs=getComputedStyle(document.documentElement),V=v=>cs.getPropertyValue("--"+v).trim();MV.th={bg:T.bg,tx:V("tx")||"#ddd",mu:V("mu")||"#888",ac:V("ac")||"#5fd4c8"};
mmBuild();$("hint").textContent="Drag to rotate · Scroll to zoom · Shift-drag to pan · Drag a node to move it · Tab adds a child · Double-click renames";mmKick()}
function mmView(){const r=mm.getBoundingClientRect();if(r.width){MV.W=r.width;MV.H=r.height}mmProject();mmScreen()}
function mmRename(id){const n=N(id),p=MV.pts.get(id);if(!n||!p)return;mmView();const r=mm.getBoundingClientRect(),inp=richBox(n.name,"Rename node");let done=false;
Object.assign(inp.style,{position:"fixed",zIndex:30,left:Math.max(8,r.left+p.sx-75)+"px",top:Math.max(8,r.top+p.sy-15)+"px",minWidth:"150px",background:"var(--pop)",border:"1.5px solid var(--ac)",borderRadius:"8px",padding:"5px 10px",whiteSpace:"pre"});
const end=ok=>{if(done)return;done=true;const v=inp.value;inp.remove();if(ok&&mclean(v).trim()){n.name=v;save()}render()};
inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();end(true)}else if(e.key==="Escape")end(false)});inp.addEventListener("blur",()=>end(true));
document.body.append(inp);inp.focus();getSelection().selectAllChildren(inp)}
// Tab adds a child of the selected node; Enter adds a node linked to the same neighbour as the selected node (a sibling)
function mmAdd(sibling){const cur=N(S.sel);let par=cur;if(sibling&&cur){const nb=[...(MV.adj.get(cur.id)||[])][0];par=nb?N(nb):null}
const base=par||cur||{x:0,y:0};let x=base.x+240,y=base.y;while(S.d.nodes.some(o=>Math.abs(o.x-x)<180&&Math.abs(o.y-y)<60))y+=70;
const n=node({x,y});S.d.nodes.push(n);if(par){addLink(par.id,n.id,$("dl").value,$("ds").value);MV.near.set(n.id,par.id)}
S.sel=n.id;S.ms=new Set();S.selL=null;S.view="node";save();render();mmRename(n.id)}
function mmFocus(){const p=MV.pts.get(S.sel);if(!p){note("Select a node first");return}MV.ctr=false;MV.tg=p;MV.auto=false;MV.kt=Math.max(MV.k,1.6);mmKick()}
function mmFit(){MV.auto=MV.ctr=true;MV.tg=null;MV.kt=null;mmKick()}
function setSpin(on){MV.spin=on;Prefs.flag("g3spin",on);mmKick()}
function setView(v){const on=v==="mind";if(ED)ED.end(true);hideSM();S.mm=on;document.body.classList.toggle("mind",on);["vNode","vMind"].forEach((i,k)=>$(i).setAttribute("aria-pressed",k===+on));["bNote","bImg"].forEach(i=>$(i).disabled=on);
S.mode=S.brush=S.wt=false;S.st="all";S.from=null;S.crop=null;S.view="node";try{localStorage.setItem("federationGraph.view",v)}catch(e){}if(S.d.nodes)render()}
const mbtn=(t,title,run)=>h("button",{type:"button",title,on:{click:e=>{run();if(e.detail)e.currentTarget.blur()}}},t),
mtog=(t,title,get,set)=>{const b=h("button",{type:"button",title,on:{click:e=>{set(!get());sync();if(e.detail)e.currentTarget.blur()}}},t),sync=()=>{b.setAttribute("aria-pressed",String(get()));b.classList.toggle("on",get())};sync();return b},
mf=h("div",{id:"mf",role:"group","aria-label":"Forces"},[["rep","Repel",60,600,10],["dist","Link distance",20,200,5],["link","Link force",.1,1.5,.05],["cen","Center force",.01,.3,.01]].map(([k,l,lo,hi,st])=>
h("label",null,h("span",null,l),h("input",{type:"range",min:lo,max:hi,step:st,value:MV.F[k],"aria-label":l,on:{input:e=>{MV.F[k]=+e.target.value;Prefs.set("g3"+k,MV.F[k]);MV.alpha=Math.max(MV.alpha,.5);mmKick()}}}))),
h("button",{type:"button",on:{click:()=>{Object.assign(MV.F,FDEF);["rep","dist","link","cen"].forEach(k=>Prefs.set("g3"+k,FDEF[k]));mf.querySelectorAll("input").forEach((i,j)=>{i.value=FDEF[["rep","dist","link","cen"][j]]});MV.alpha=1;mmKick()}}},"Reset forces"));
$("tb").after(h("div",{id:"mb",cls:"bar",role:"toolbar","aria-label":"Graph tools"},mbtn("+ Child","Add child (Tab)",()=>mmAdd()),mbtn("Focus","Focus on selection",mmFocus),
mtog("Spin","Spin (Space)",()=>MV.spin,setSpin),mtog("Labels","Labels",()=>MV.labels,v=>{MV.labels=v;Prefs.flag("g3labels",v);mmKick()}),
mbtn("Forces","Forces",()=>mf.classList.toggle("open")),mbtn("Fit","Fit view",mmFit),mbtn("Undo","Undo (Ctrl+Z)",undo),mbtn("Redo","Redo (Ctrl+Shift+Z)",redo)));
$("mb").after(mf);
$("vNode").onclick=()=>setView("node");$("vMind").onclick=()=>setView("mind");
window.addEventListener("pointerdown",e=>{if(mf.classList.contains("open")&&!e.target.closest("#mf")&&!e.target.closest("#mb"))mf.classList.remove("open")});
// pointer input: drag background = rotate (Shift / right button = pan), drag a node = move it, click = select, double-click = rename
const mp=new Map;let md=null,last={id:"",t:0};
const mpos=e=>{const r=mm.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},
mzoom=(f,x,y)=>{const k=Math.max(.1,Math.min(8,MV.k*f)),cx=x-MV.W/2,cy=y-MV.H/2;MV.px=cx-(cx-MV.px)*k/MV.k;MV.py=cy-(cy-MV.py)*k/MV.k;MV.k=k;MV.auto=false;MV.kt=null;mmKick()};
mm.addEventListener("contextmenu",e=>e.preventDefault());
mm.addEventListener("pointerdown",e=>{mp.set(e.pointerId,[e.clientX,e.clientY]);const[x,y]=mpos(e),pan=e.shiftKey||e.button===1||e.button===2,id=mp.size===1&&!pan?mmHit(x,y):"";
md={x:e.clientX,y:e.clientY,moved:false,id,pan,shift:e.shiftKey};MV.drag=id?{id,p:MV.pts.get(id),moved:false}:null;mm.setPointerCapture(e.pointerId);mm.classList.add("dr")});
mm.addEventListener("pointermove",e=>{const o=mp.get(e.pointerId);
if(!o){if(e.pointerType==="mouse"){const[x,y]=mpos(e),id=mmHit(x,y);if(id!==MV.hover){MV.hover=id;mm.classList.toggle("hov",!!id);mmKick()}}return}
const u=[e.clientX,e.clientY],dx=u[0]-o[0],dy=u[1]-o[1];
if(mp.size===2){const b=[...mp].find(a=>a[0]!==e.pointerId)[1],d0=Math.hypot(o[0]-b[0],o[1]-b[1]),d1=Math.hypot(u[0]-b[0],u[1]-b[1]),r=mm.getBoundingClientRect();
if(d0)mzoom(d1/d0,(u[0]+b[0])/2-r.left,(u[1]+b[1])/2-r.top);MV.px+=dx/2;MV.py+=dy/2;MV.auto=false;if(md)md.moved=true;MV.drag=null;mmKick()}
else if(md&&(md.moved||Math.hypot(u[0]-md.x,u[1]-md.y)>4)){md.moved=true;
if(MV.drag){const p=MV.drag.p;MV.drag.moved=true;p.pin=true;const cy=Math.cos(MV.yaw),sy=Math.sin(MV.yaw),cp=Math.cos(MV.pitch),sp=Math.sin(MV.pitch),f=1/(p.s*MV.k),vx=dx*f,vy=dy*f;
p.x+=vx*cy+vy*sp*sy;p.y+=vy*cp;p.z+=vx*sy-vy*sp*cy}
else if(md.pan){MV.px+=dx;MV.py+=dy;MV.auto=false;MV.kt=null}
else{MV.yaw+=dx*.006;MV.pitch=Math.max(-1.5,Math.min(1.5,MV.pitch+dy*.006));MV.auto=false;MV.kt=null}mmKick()}
mp.set(e.pointerId,u)});
const mup=e=>{mp.delete(e.pointerId);mm.classList.remove("dr");const d=md;md=null;if(MV.drag){MV.drag.p.pin=false;MV.drag=null;MV.alpha=Math.max(MV.alpha,.2);mmKick()}
if(!d||d.moved||e.type==="pointercancel")return;const id=d.id;
if(id&&id===last.id&&Date.now()-last.t<400){last={id:"",t:0};mmRename(id);return}last={id,t:Date.now()};
if(d.shift&&id){const cur=new Set(S.sel?[S.sel]:[...S.ms]);cur.has(id)?cur.delete(id):cur.add(id);setSel(cur)}else{S.sel=id||null;S.ms=new Set();S.selL=null;S.selG=null}
S.view="node";render()};
mm.addEventListener("pointerup",mup);mm.addEventListener("pointercancel",mup);
mm.addEventListener("pointerleave",e=>{if(MV.hover&&e.pointerType==="mouse"){MV.hover="";mm.classList.remove("hov");mmKick()}});
mm.addEventListener("wheel",e=>{e.preventDefault();const[x,y]=mpos(e);mzoom(Math.exp(-e.deltaY*.0015),x,y)},{passive:false});
new ResizeObserver(()=>mmKick()).observe(mm);
window.addEventListener("keydown",e=>{if(!S.mm||$("mdl")||$("pm")||e.ctrlKey||e.metaKey||e.target.isContentEditable||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName))return;const k=e.key,stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
if(k==="Tab"&&N(S.sel)){stop();mmAdd()}else if(k==="Enter"&&N(S.sel)){stop();mmAdd(true)}else if(k==="F2"){stop();mmRename(S.sel)}else if(k===" "){stop();setSpin(!MV.spin);$("mb").querySelectorAll("button").forEach(b=>{if(b.textContent==="Spin"){b.setAttribute("aria-pressed",String(MV.spin));b.classList.toggle("on",MV.spin)}})}else if(e.altKey||/^[vntiwg]$/i.test(k))stop()},true);
function mmPng(){mmView();mmPaint();mm.toBlob(bl=>{if(!bl)return;const u=URL.createObjectURL(bl);h("a",{href:u,download:curName()+"-graph.png"}).click();setTimeout(()=>URL.revokeObjectURL(u),2000)})}
window.addEventListener("click",e=>{if(!S.mm)return;const b=e.target.closest&&e.target.closest("#bAdd,#bPng");if(!b)return;e.stopImmediatePropagation();b.id==="bAdd"?mmAdd():mmPng()},true);
{let v="node";try{v=localStorage.getItem("federationGraph.view")||v}catch(e){}S.mm=v==="mind";document.body.classList.toggle("mind",S.mm);$("vNode").setAttribute("aria-pressed",!S.mm);$("vMind").setAttribute("aria-pressed",S.mm);$("bNote").disabled=$("bImg").disabled=S.mm}
