"use strict";
// Mind view: a 3D force-directed graph of the nodes and their links, like Obsidian's graph view.
// Drag to rotate, scroll to zoom, drag a node to move it. Positions live only in this view: they are never saved in
// the project and never change the Node view. Plain canvas, no libraries.
// Motion: every visual change is eased (highlights fade, hovered nodes grow, the camera flies and drifts to a stop,
// zoom glides, nodes pop in). All easing is time based, so it looks the same at 60 and 120 Hz, and it is switched off
// when the system asks for reduced motion. The loop stops by itself as soon as nothing is moving.
const mm=$("mm"),mcx=mm.getContext("2d"),
REDUCE=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),
MV={k:1,px:0,py:0,yaw:.6,pitch:.35,alpha:1,auto:true,ctr:true,tx:0,ty:0,tz:0,tg:null,fly:null,zt:null,za:[0,0],iy:0,ip:0,spd:0,first:false,fov:900,fk:1,R:100,
spin:Prefs.get("g3spin")==="1",idle:Prefs.get("g3idle")==="1",follow:Prefs.get("g3follow")!=="0",labels:Prefs.get("g3labels")!=="0",
F:{rep:+Prefs.get("g3rep")||260,dist:+Prefs.get("g3dist")||70,link:+Prefs.get("g3link")||.9,cen:+Prefs.get("g3cen")||.08,cut:600},
pts:new Map,P:[],L:[],lst:new Map,adj:new Map,sig:"",pid:"",hover:"",drag:null,raf:0,t0:0,now:0,tk:0,near:new Map,sp:new Map,rip:[],lm:false,lastInt:0,
fs:{focus:null,sel:new Set,hv:"",q:"",hit:()=>true},th:{bg:"#111",tx:"#ddd",mu:"#888",ac:"#5fd4c8"},W:800,H:600,dpr:1},
FDEF={rep:260,dist:70,link:.9,cen:.08};let md=null;
const mclean=v=>String(v).replace(/[\u2062-\u2064]/g,""),
mhash=s=>{let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return(x>>>0)/4294967296},
mkick=()=>{if(!MV.raf&&S.mm)MV.raf=requestAnimationFrame(mmFrame)},mclamp=(v,a,b)=>Math.max(a,Math.min(b,v)),
mpulse=()=>{MV.lastInt=performance.now()};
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

// Pre-settle the layout before the first frame so the picture starts calm (bounded by a time budget).
function mmWarm(maxMs){const t=performance.now();let a=MV.alpha,i=0;while(a>.04&&i<300&&performance.now()-t<maxMs){mmTick(MV.P,MV.L,MV.F,a,MV.tk++);a*=.9772;i++}MV.alpha=Math.max(a,.04)}
// Build / refresh the points and links from the project. Existing points keep their place; new nodes start near their parent.
function mmBuild(){const ns=S.d.nodes.filter(n=>!n.kind),ids=new Set(ns.map(n=>n.id)),ls=S.d.links.filter(l=>l.from!==l.to&&ids.has(l.from)&&ids.has(l.to)),
sig=ns.map(n=>n.id).join()+"|"+ls.map(l=>l.from+">"+l.to).join(),fresh=MV.pid!==S.pj.cur,now=performance.now();
if(fresh){MV.pid=S.pj.cur;MV.pts=new Map;MV.lst=new Map;MV.near.clear();MV.auto=MV.ctr=true;MV.tg=null;MV.fly=null;MV.zt=null;MV.iy=MV.ip=0;MV.k=1;MV.px=MV.py=0;MV.alpha=1;MV.sig="";MV.first=true;MV.rip=[]}
let cx=0,cy=0;if(ns.length){cx=ns.reduce((a,n)=>a+n.x,0)/ns.length;cy=ns.reduce((a,n)=>a+n.y,0)/ns.length}
const old=MV.pts,pts=new Map;
ns.forEach(n=>{let p=old.get(n.id);if(!p){const q=MV.near.get(n.id),b=q&&old.get(q);MV.near.delete(n.id);
p=b?{x:b.x+(mhash(n.id+"x")-.5)*60,y:b.y+(mhash(n.id+"y")-.5)*60,z:b.z+(mhash(n.id+"z")-.5)*60}:{x:(n.x-cx)*.5,y:(n.y-cy)*.5,z:(mhash(n.id)-.5)*220};
Object.assign(p,{vx:0,vy:0,vz:0,pin:false,fa:1,sc:1,la:0,en:0,born:now})}
p.n=n;pts.set(n.id,p)});
const adj=new Map(ns.map(n=>[n.id,new Set]));ls.forEach(l=>{adj.get(l.from).add(l.to);adj.get(l.to).add(l.from)});
MV.P=[...pts.values()];MV.P.forEach(p=>{p.deg=adj.get(p.n.id).size});
MV.L=ls.map(l=>{const a=pts.get(l.from),b=pts.get(l.to);let st=MV.lst.get(l.id);if(!st){st={v:.42,hi:0};MV.lst.set(l.id,st)}
return{a,b,l,st,s:1/Math.max(1,Math.min(a.deg,b.deg)),bias:a.deg/((a.deg+b.deg)||1)}});
MV.pts=pts;MV.adj=adj;
if(fresh){const order=[...MV.P].sort((u,v)=>v.deg-u.deg),step=650/Math.max(1,order.length);order.forEach((p,i)=>{p.born=now+Math.min(650,i*step)})}
if(sig!==MV.sig){MV.sig=sig;MV.alpha=Math.max(MV.alpha,fresh?1:.4);
if(fresh){if(REDUCE){MV.alpha=1;mmWarm(400);MV.alpha=0}else mmWarm(40)}}}
// Rotation + perspective (independent of zoom), then zoom / pan to screen pixels.
function mmProject(){const cy=Math.cos(MV.yaw),sy=Math.sin(MV.yaw),cp=Math.cos(MV.pitch),sp=Math.sin(MV.pitch);let R=1;
MV.P.forEach(p=>{R=Math.max(R,Math.hypot(p.x-MV.tx,p.y-MV.ty,p.z-MV.tz))});MV.R=R;const fov=MV.fov=Math.max(700,R*2.4);let ex=1,ey=1;
MV.P.forEach(p=>{const dx=p.x-MV.tx,dy=p.y-MV.ty,dz=p.z-MV.tz,x1=dx*cy+dz*sy,z1=-dx*sy+dz*cy,y2=dy*cp-z1*sp,z2=dy*sp+z1*cp,s=fov/(fov+z2);
p.z2=z2;p.s=s;p.ux=x1*s;p.uy=y2*s;p.a=Math.max(.3,Math.min(1,.42+.58*(1-(z2+R)/(2*R))));ex=Math.max(ex,Math.abs(p.ux));ey=Math.max(ey,Math.abs(p.uy))});
MV.fk=mclamp(Math.min((MV.W/2-70)/ex,(MV.H/2-60)/ey),.1,6)}
function mmScreen(){const ox=MV.W/2+MV.px,oy=MV.H/2+MV.py,k=MV.k,rk=.65+.5*Math.min(2.4,Math.sqrt(k));
MV.P.forEach(p=>{p.sx=ox+p.ux*k;p.sy=oy+p.uy*k;p.r=(4.2+Math.sqrt(p.deg)*2.6)*rk*p.s*p.sc*Math.max(0,p.en)})}
function mmHit(x,y){let best="",bz=1e9;for(const p of MV.P){const dx=p.sx-x,dy=p.sy-y,r=Math.max(p.r,5)+3;if(dx*dx+dy*dy<=r*r&&p.z2<bz){bz=p.z2;best=p.n.id}}return best}
// Sphere sprites are drawn once per colour and then scaled, which keeps hundreds of nodes fast.
function mmSprite(col){let c=MV.sp.get(col);if(c)return c;c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");
g.fillStyle=col;g.beginPath();g.arc(32,32,30,0,7);g.fill();const r=g.createRadialGradient(22,20,2,32,32,31);
r.addColorStop(0,"rgba(255,255,255,.75)");r.addColorStop(.35,"rgba(255,255,255,0)");r.addColorStop(.7,"rgba(0,0,0,0)");r.addColorStop(1,"rgba(0,0,0,.45)");
g.fillStyle=r;g.beginPath();g.arc(32,32,30,0,7);g.fill();MV.sp.set(col,c);return c}
// Move every animated value a step toward its target. Returns true while anything is still moving.
function mmAnim(dt,snap){const now=MV.now,q=S.q.toLowerCase(),sel=new Set(S.sel?[S.sel]:S.ms),hv=MV.hover,
focus=hv?new Set([hv,...MV.adj.get(hv)]):sel.size?new Set([...sel].flatMap(id=>[id,...(MV.adj.get(id)||[])])):null,
hit=p=>!q||mclean(p.n.name).toLowerCase().includes(q),fast=snap||REDUCE,f=r=>fast?1:1-Math.exp(-r*dt),fa=f(11),fs=f(16),fl=f(12);let mv=false;
MV.fs={focus,sel,hv,q,hit};
MV.P.forEach(p=>{const id=p.n.id,ta=(focus&&!focus.has(id)?.14:1)*(hit(p)?1:.18),tsc=id===hv?1.3:sel.has(id)?1.15:1,
e=fast?1:mclamp((now-p.born)/480,0,1);p.en=e>=1?1:1+2.70158*Math.pow(e-1,3)+1.70158*Math.pow(e-1,2);
p.fa+=(ta-p.fa)*fa;p.sc+=(tsc-p.sc)*fs;
if(Math.abs(ta-p.fa)>.004||Math.abs(tsc-p.sc)>.004||e<1)mv=true;else{p.fa=ta;p.sc=tsc}});
MV.L.forEach(L=>{const ia=L.a.n.id,ib=L.b.n.id,strong=!!focus&&(hv?ia===hv||ib===hv:sel.has(ia)||sel.has(ib)),tv=strong?.95:focus?.06:.42,th=strong?1:0,s=L.st;
s.v+=(tv-s.v)*fl;s.hi+=(th-s.hi)*fl;if(Math.abs(tv-s.v)>.004||Math.abs(th-s.hi)>.01)mv=true;else{s.v=tv;s.hi=th}});
return mv}
function mmPaint(snap){const{W,H,th}=MV,c=mcx,{focus,sel,hv,q,hit}=MV.fs;c.setTransform(MV.dpr,0,0,MV.dpr,0,0);c.globalAlpha=1;c.fillStyle=th.bg;c.fillRect(0,0,W,H);
if(!MV.P.length){c.fillStyle=th.mu;c.font="14px Inter, Segoe UI, sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("No nodes yet. Press + Node to add one.",W/2,H/2);return}
const items=[],sk=Math.sqrt(MV.k);
MV.L.forEach(L=>items.push({z:(L.a.z2+L.b.z2)/2,L}));MV.P.forEach(p=>items.push({z:p.z2,p}));items.sort((u,v)=>v.z-u.z);
for(const it of items){if(it.L){const{a,b,l,st}=it.L,vis=st.v*Math.min(1,Math.min(a.en,b.en)),w=Math.max(.6,(1.1+.8*st.hi)*(a.s+b.s)/2*sk),col=hexOk(l.color)?l.color:th.mu;
if(vis<.01)continue;c.lineWidth=w;c.beginPath();c.moveTo(a.sx,a.sy);c.lineTo(b.sx,b.sy);
if(st.hi<.02){c.globalAlpha=Math.min(a.a,b.a)*vis;c.strokeStyle=col;c.stroke()}
else{if(st.hi<.98){c.globalAlpha=Math.min(a.a,b.a)*vis*(1-st.hi);c.strokeStyle=col;c.stroke()}c.globalAlpha=Math.min(a.a,b.a)*vis*st.hi;c.strokeStyle=th.ac;c.stroke()}continue}
const p=it.p,id=p.n.id;if(p.r<.3)continue;c.globalAlpha=p.a*p.fa*Math.min(1,p.en*1.6);c.drawImage(mmSprite(colOf(p.n)),p.sx-p.r,p.sy-p.r,p.r*2,p.r*2);
const ra=mclamp((p.sc-1)/.14,0,1);if(ra>.01){c.globalAlpha=ra;c.strokeStyle=sel.has(id)?th.ac:th.tx;c.lineWidth=2;c.beginPath();c.arc(p.sx,p.sy,p.r+3.5,0,7);c.stroke()}}
// selection ripple
if(MV.rip.length){MV.rip=MV.rip.filter(r=>MV.now-r.t0<700);for(const r of MV.rip){const p=MV.pts.get(r.id);if(!p)continue;const u=(MV.now-r.t0)/700,e=1-Math.pow(1-u,3);
c.globalAlpha=(1-u)*.7;c.strokeStyle=th.ac;c.lineWidth=2;c.beginPath();c.arc(p.sx,p.sy,p.r+4+e*28,0,7);c.stroke()}}
c.globalAlpha=1;
// labels: nearer and better connected nodes first; hovered / selected / neighbours always; labels that would overlap are skipped; all of them fade in and out
const cand=MV.P.map(p=>{const id=p.n.id,pri=id===hv?4:sel.has(id)?3:(focus&&focus.has(id))||(q&&hit(p))?2:MV.labels?1:0,
za=Math.min(1,Math.max(0,(p.s*MV.k*(.7+p.deg*.1)-.55)/.6));return{p,pri,a:(pri>=2?1:za*p.a)*Math.min(1,p.en)}}).filter(o=>o.pri>0&&o.a>.06).sort((u,v)=>v.pri-u.pri||v.a-u.a).slice(0,140);
c.font="12px Inter, Segoe UI, sans-serif";c.textAlign="center";c.textBaseline="top";c.lineJoin="round";c.lineWidth=3.5;
const boxes=[],want=new Map,lbl=p=>{let t=mclean(p.n.name).split("\n")[0];return t.length>34?t.slice(0,33)+"…":t};
for(const o of cand){const p=o.p,t=lbl(p),w=c.measureText(t).width,x=p.sx-w/2,y=p.sy+p.r+3;
if(o.pri<3&&boxes.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+14>b[1]))continue;boxes.push([x,y,x+w,y+14]);want.set(p,o.a*(focus&&!focus.has(p.n.id)?.3:1))}
const lr=snap||REDUCE?1:1-Math.exp(-10*(MV.dt||.016));MV.lm=false;
for(const p of MV.P){const tg=want.get(p)||0;p.la+=(tg-p.la)*lr;if(Math.abs(tg-p.la)>.01)MV.lm=true;else p.la=tg;if(p.la<.02)continue;
const t=lbl(p),y=p.sy+p.r+3;c.globalAlpha=p.la;c.strokeStyle=th.bg;c.strokeText(t,p.sx,y);c.fillStyle=th.tx;c.fillText(t,p.sx,y)}
c.globalAlpha=1}
function mmFrame(ts){MV.raf=0;if(!S.mm||document.hidden)return;
const r=mm.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);if(!r.width||!r.height)return;MV.W=r.width;MV.H=r.height;MV.dpr=dpr;
const bw=Math.round(r.width*dpr),bh=Math.round(r.height*dpr);if(mm.width!==bw||mm.height!==bh){mm.width=bw;mm.height=bh}
const dt=Math.min(.05,(ts-(MV.t0||ts))/1000)||.016,rr=v=>REDUCE?1:1-Math.exp(-v*dt);MV.t0=ts;MV.now=ts;MV.dt=dt;let busy=false;const dragging=!!(MV.drag&&MV.drag.moved);
if(MV.alpha>.002||dragging){if(dragging)MV.alpha=Math.max(MV.alpha,.3);mmTick(MV.P,MV.L,MV.F,MV.alpha,MV.tk++);MV.alpha*=.9772;busy=true}
// auto-rotate: ramps up and down smoothly; "when idle" starts it after a few seconds without input
const spinT=(MV.spin||(MV.idle&&ts-MV.lastInt>5000))&&!dragging&&!MV.fly&&!md&&!REDUCE?.3:0;MV.spd+=(spinT-MV.spd)*rr(2.2);
if(spinT||Math.abs(MV.spd)>.004){MV.yaw+=MV.spd*dt;busy=true}else MV.spd=0;
// rotation keeps drifting after you let go, then slows to a stop
if(!md&&Math.abs(MV.iy)+Math.abs(MV.ip)>.02){MV.yaw+=MV.iy*dt;MV.pitch=mclamp(MV.pitch+MV.ip*dt,-1.5,1.5);const d=Math.exp(-3.2*dt);MV.iy*=d;MV.ip*=d;busy=true}else MV.iy=MV.ip=0;
// the view orbits around the middle of the graph, or around a focused node
let gx=MV.tx,gy=MV.ty,gz=MV.tz;
if(MV.ctr&&MV.P.length){gx=gy=gz=0;MV.P.forEach(p=>{gx+=p.x;gy+=p.y;gz+=p.z});gx/=MV.P.length;gy/=MV.P.length;gz/=MV.P.length}else if(MV.tg){gx=MV.tg.x;gy=MV.tg.y;gz=MV.tg.z}
if(!MV.fly){if(Math.hypot(gx-MV.tx,gy-MV.ty,gz-MV.tz)>.5){const a=rr(9);MV.tx+=(gx-MV.tx)*a;MV.ty+=(gy-MV.ty)*a;MV.tz+=(gz-MV.tz)*a;busy=true}else{MV.tx=gx;MV.ty=gy;MV.tz=gz}}
mmProject();
if(MV.first){MV.first=false;MV.k=REDUCE?MV.fk:MV.fk*.8}
if(MV.fly){const f=MV.fly;if(f.t0==null)f.t0=ts;const u=f.dur?Math.min(1,(ts-f.t0)/f.dur):1,e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,T=f.to(),F0=f.from;
MV.tx=F0.tx+(T.tx-F0.tx)*e;MV.ty=F0.ty+(T.ty-F0.ty)*e;MV.tz=F0.tz+(T.tz-F0.tz)*e;MV.k=F0.k+(T.k-F0.k)*e;MV.px=F0.px*(1-e);MV.py=F0.py*(1-e);busy=true;if(u>=1){MV.fly=null;if(f.end)f.end()}}
else if(MV.auto){MV.k+=(MV.fk-MV.k)*rr(6);const d=1-rr(8);MV.px*=d;MV.py*=d;if(Math.abs(MV.fk-MV.k)>.003*MV.fk||Math.abs(MV.px)+Math.abs(MV.py)>.5)busy=true}
else if(MV.zt!=null){const nk=REDUCE||Math.abs(MV.zt-MV.k)<.002*MV.zt?MV.zt:MV.k+(MV.zt-MV.k)*rr(14),ra=nk/MV.k,cx=MV.za[0]-MV.W/2,cy=MV.za[1]-MV.H/2;
MV.px=cx-(cx-MV.px)*ra;MV.py=cy-(cy-MV.py)*ra;MV.k=nk;if(nk===MV.zt)MV.zt=null;busy=true}
if(mmAnim(dt))busy=true;mmScreen();mmPaint();if(MV.lm||MV.rip.length)busy=true;if(busy)mkick()}
function mmDraw(){const cs=getComputedStyle(document.documentElement),V=v=>cs.getPropertyValue("--"+v).trim();MV.th={bg:T.bg,tx:V("tx")||"#ddd",mu:V("mu")||"#888",ac:V("ac")||"#5fd4c8"};
mmBuild();$("hint").textContent="Drag to rotate · Scroll to zoom · Shift-drag to pan · Drag a node to move it · Click flies to a node · Tab adds a child · Double-click renames";mkick()}
function mmView(){const r=mm.getBoundingClientRect();if(r.width){MV.W=r.width;MV.H=r.height}mmProject();mmScreen()}
function mmRename(id){const n=N(id),p=MV.pts.get(id);if(!n||!p)return;MV.fly=null;mmView();const r=mm.getBoundingClientRect(),inp=richBox(n.name,"Rename node");let done=false;
Object.assign(inp.style,{position:"fixed",zIndex:30,left:Math.max(8,r.left+p.sx-75)+"px",top:Math.max(8,r.top+p.sy-15)+"px",minWidth:"150px",background:"var(--pop)",border:"1.5px solid var(--ac)",borderRadius:"8px",padding:"5px 10px",whiteSpace:"pre"});
const end=ok=>{if(done)return;done=true;const v=inp.value;inp.remove();if(ok&&mclean(v).trim()){n.name=v;save()}render()};
inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();end(true)}else if(e.key==="Escape")end(false)});inp.addEventListener("blur",()=>end(true));
document.body.append(inp);inp.focus();getSelection().selectAllChildren(inp)}
// Tab adds a child of the selected node; Enter adds a node linked to the same neighbour as the selected node (a sibling)
function mmAdd(sibling){const cur=N(S.sel);let par=cur;if(sibling&&cur){const nb=[...(MV.adj.get(cur.id)||[])][0];par=nb?N(nb):null}
const base=par||cur||{x:0,y:0};let x=base.x+240,y=base.y;while(S.d.nodes.some(o=>Math.abs(o.x-x)<180&&Math.abs(o.y-y)<60))y+=70;
const n=node({x,y});S.d.nodes.push(n);if(par){addLink(par.id,n.id,$("dl").value,$("ds").value);MV.near.set(n.id,par.id)}
S.sel=n.id;S.ms=new Set();S.selL=null;S.view="node";save();render();mmRename(n.id)}
// Smooth camera flight to a node: the view centres on it and zooms in a little (eased over 0.85 s), then keeps following it
function mmFlyTo(id){const p=MV.pts.get(id);if(!p)return;const from={tx:MV.tx,ty:MV.ty,tz:MV.tz,k:MV.k,px:MV.px,py:MV.py},k1=Math.max(MV.k,Math.min(6,MV.fk*1.5));
MV.ctr=false;MV.auto=false;MV.tg=null;MV.zt=null;MV.fly={t0:null,dur:REDUCE?0:850,from,to:()=>({tx:p.x,ty:p.y,tz:p.z,k:k1}),end:()=>{MV.tg=p}};mkick()}
function mmFocus(){if(!MV.pts.get(S.sel)){note("Select a node first");return}mmFlyTo(S.sel)}
function mmFit(){const from={tx:MV.tx,ty:MV.ty,tz:MV.tz,k:MV.k,px:MV.px,py:MV.py};MV.ctr=false;MV.auto=false;MV.tg=null;MV.zt=null;
MV.fly={t0:null,dur:REDUCE?0:800,from,to:()=>{let gx=0,gy=0,gz=0;const n=Math.max(1,MV.P.length);MV.P.forEach(p=>{gx+=p.x;gy+=p.y;gz+=p.z});return{tx:gx/n,ty:gy/n,tz:gz/n,k:MV.fk}},end:()=>{MV.auto=MV.ctr=true}};mkick()}
function setSpin(on){MV.spin=on;Prefs.flag("g3spin",on);if(spinBtn)spinBtn.sync();mkick()}
function setView(v){const on=v==="mind";if(ED)ED.end(true);hideSM();S.mm=on;document.body.classList.toggle("mind",on);["vNode","vMind"].forEach((i,k)=>$(i).setAttribute("aria-pressed",k===+on));["bNote","bImg"].forEach(i=>$(i).disabled=on);
S.mode=S.brush=S.wt=false;S.st="all";S.from=null;S.crop=null;S.view="node";try{localStorage.setItem("federationGraph.view",v)}catch(e){}if(S.d.nodes)render()}
let spinBtn=null;
const mbtn=(t,title,run)=>h("button",{type:"button",title,on:{click:e=>{run();if(e.detail)e.currentTarget.blur()}}},t),
mtog=(t,title,get,set)=>{const b=h("button",{type:"button",title,on:{click:e=>{set(!get());sync();if(e.detail)e.currentTarget.blur()}}},t),sync=()=>{b.setAttribute("aria-pressed",String(get()));b.classList.toggle("on",get())};b.sync=sync;sync();return b},
mchk=(t,get,set)=>{const i=h("input",{type:"checkbox",on:{change:()=>set(i.checked)}});i.checked=get();return h("label",{cls:"chk"},i,h("span",null,t))},
mf=h("div",{id:"mf",role:"group","aria-label":"Forces"},[["rep","Repel",60,600,10],["dist","Link distance",20,200,5],["link","Link force",.1,1.5,.05],["cen","Center force",.01,.3,.01]].map(([k,l,lo,hi,st])=>
h("label",null,h("span",null,l),h("input",{type:"range",min:lo,max:hi,step:st,value:MV.F[k],"aria-label":l,on:{input:e=>{MV.F[k]=+e.target.value;Prefs.set("g3"+k,MV.F[k]);MV.alpha=Math.max(MV.alpha,.5);mkick()}}}))),
mchk("Fly to a node when clicked",()=>MV.follow,v=>{MV.follow=v;Prefs.flag("g3follow",v)}),mchk("Rotate when idle",()=>MV.idle,v=>{MV.idle=v;Prefs.flag("g3idle",v);mpulse();mkick()}),
h("button",{type:"button",on:{click:()=>{Object.assign(MV.F,FDEF);["rep","dist","link","cen"].forEach(k=>Prefs.set("g3"+k,FDEF[k]));mf.querySelectorAll("input[type=range]").forEach((i,j)=>{i.value=FDEF[["rep","dist","link","cen"][j]]});MV.alpha=1;mkick()}}},"Reset forces"));
spinBtn=mtog("Spin","Spin (Space)",()=>MV.spin,setSpin);
$("tb").after(h("div",{id:"mb",cls:"bar",role:"toolbar","aria-label":"Graph tools"},mbtn("+ Child","Add child (Tab)",()=>mmAdd()),mbtn("Focus","Focus on selection",mmFocus),
spinBtn,mtog("Labels","Labels",()=>MV.labels,v=>{MV.labels=v;Prefs.flag("g3labels",v);mkick()}),
mbtn("Forces","Forces",()=>mf.classList.toggle("open")),mbtn("Fit","Fit view",mmFit),mbtn("Undo","Undo (Ctrl+Z)",undo),mbtn("Redo","Redo (Ctrl+Shift+Z)",redo)));
$("mb").after(mf);
$("vNode").onclick=()=>setView("node");$("vMind").onclick=()=>setView("mind");
window.addEventListener("pointerdown",e=>{if(mf.classList.contains("open")&&!e.target.closest("#mf")&&!e.target.closest("#mb"))mf.classList.remove("open")});
// pointer input: drag background = rotate (Shift / right button = pan), drag a node = move it, click = select, double-click = rename
const mp=new Map;let last={id:"",t:0};
const mpos=e=>{const r=mm.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},
mzoom=(f,x,y)=>{const k=mclamp(MV.k*f,.1,8),cx=x-MV.W/2,cy=y-MV.H/2;MV.px=cx-(cx-MV.px)*k/MV.k;MV.py=cy-(cy-MV.py)*k/MV.k;MV.k=k;MV.auto=false;MV.fly=null;MV.zt=null;mkick()};
mm.addEventListener("contextmenu",e=>e.preventDefault());
mm.addEventListener("pointerdown",e=>{mpulse();mp.set(e.pointerId,[e.clientX,e.clientY]);MV.fly=null;MV.iy=MV.ip=0;MV.zt=null;
const[x,y]=mpos(e),pan=e.shiftKey||e.button===1||e.button===2,id=mp.size===1&&!pan?mmHit(x,y):"";
md={x:e.clientX,y:e.clientY,moved:false,id,pan,shift:e.shiftKey,vy:0,vp:0,lt:e.timeStamp,lm:0};MV.drag=id?{id,p:MV.pts.get(id),moved:false}:null;mm.setPointerCapture(e.pointerId);mm.classList.add("dr");mkick()});
mm.addEventListener("pointermove",e=>{const o=mp.get(e.pointerId);
if(!o){if(e.pointerType==="mouse"){const[x,y]=mpos(e),id=mmHit(x,y);if(id!==MV.hover){MV.hover=id;mm.classList.toggle("hov",!!id);mkick()}}return}
mpulse();const u=[e.clientX,e.clientY],dx=u[0]-o[0],dy=u[1]-o[1];
if(mp.size===2){const b=[...mp].find(a=>a[0]!==e.pointerId)[1],d0=Math.hypot(o[0]-b[0],o[1]-b[1]),d1=Math.hypot(u[0]-b[0],u[1]-b[1]),r=mm.getBoundingClientRect();
if(d0)mzoom(d1/d0,(u[0]+b[0])/2-r.left,(u[1]+b[1])/2-r.top);MV.px+=dx/2;MV.py+=dy/2;MV.auto=false;if(md)md.moved=true;MV.drag=null;mkick()}
else if(md&&(md.moved||Math.hypot(u[0]-md.x,u[1]-md.y)>4)){md.moved=true;
if(MV.drag){const p=MV.drag.p;MV.drag.moved=true;p.pin=true;const cy=Math.cos(MV.yaw),sy=Math.sin(MV.yaw),cp=Math.cos(MV.pitch),sp=Math.sin(MV.pitch),f=1/(p.s*MV.k),vx=dx*f,vy=dy*f;
p.x+=vx*cy+vy*sp*sy;p.y+=vy*cp;p.z+=vx*sy-vy*sp*cy}
else if(md.pan){MV.px+=dx;MV.py+=dy;MV.auto=false}
else{const dtm=Math.max(.008,(e.timeStamp-md.lt)/1000);md.vy=.6*md.vy+.4*(dx*.006/dtm);md.vp=.6*md.vp+.4*(dy*.006/dtm);md.lt=e.timeStamp;md.lm=performance.now();
MV.yaw+=dx*.006;MV.pitch=mclamp(MV.pitch+dy*.006,-1.5,1.5);MV.auto=false}mkick()}
mp.set(e.pointerId,u)});
const mup=e=>{mp.delete(e.pointerId);mm.classList.remove("dr");const d=md;md=null;if(MV.drag){MV.drag.p.pin=false;MV.drag=null;MV.alpha=Math.max(MV.alpha,.2)}
if(d&&d.moved&&!d.id&&!d.pan&&mp.size===0&&!REDUCE&&performance.now()-d.lm<90){MV.iy=mclamp(d.vy,-8,8);MV.ip=mclamp(d.vp,-8,8)}
mkick();if(!d||d.moved||e.type==="pointercancel")return;const id=d.id;
if(id&&id===last.id&&Date.now()-last.t<400){last={id:"",t:0};mmRename(id);return}last={id,t:Date.now()};
if(d.shift&&id){const cur=new Set(S.sel?[S.sel]:[...S.ms]);cur.has(id)?cur.delete(id):cur.add(id);setSel(cur)}else{S.sel=id||null;S.ms=new Set();S.selL=null;S.selG=null}
if(id&&!d.shift){if(!REDUCE)MV.rip.push({id,t0:performance.now()});if(MV.follow)mmFlyTo(id)}
S.view="node";render()};
mm.addEventListener("pointerup",mup);mm.addEventListener("pointercancel",mup);
mm.addEventListener("pointerleave",e=>{if(MV.hover&&e.pointerType==="mouse"){MV.hover="";mm.classList.remove("hov");mkick()}});
// the wheel sets a zoom target that the frame loop glides toward, keeping the point under the cursor fixed
mm.addEventListener("wheel",e=>{e.preventDefault();mpulse();const[x,y]=mpos(e);MV.fly=null;MV.auto=false;MV.za=[x,y];MV.zt=mclamp((MV.zt==null?MV.k:MV.zt)*Math.exp(-e.deltaY*.0015),.1,8);mkick()},{passive:false});
new ResizeObserver(()=>mkick()).observe(mm);
window.addEventListener("keydown",e=>{if(!S.mm)return;mpulse();if($("mdl")||$("pm")||e.ctrlKey||e.metaKey||e.target.isContentEditable||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName))return;const k=e.key,stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
if(k==="Tab"&&N(S.sel)){stop();mmAdd()}else if(k==="Enter"&&N(S.sel)){stop();mmAdd(true)}else if(k==="F2"){stop();mmRename(S.sel)}else if(k===" "){stop();setSpin(!MV.spin)}else if(e.altKey||/^[vntiwg]$/i.test(k))stop()},true);
function mmPng(){mmProject();mmAnim(0,true);mmScreen();mmPaint(true);mm.toBlob(bl=>{if(!bl)return;const u=URL.createObjectURL(bl);h("a",{href:u,download:curName()+"-graph.png"}).click();setTimeout(()=>URL.revokeObjectURL(u),2000)})}
window.addEventListener("click",e=>{if(!S.mm)return;const b=e.target.closest&&e.target.closest("#bAdd,#bPng");if(!b)return;e.stopImmediatePropagation();b.id==="bAdd"?mmAdd():mmPng()},true);
{let v="node";try{v=localStorage.getItem("federationGraph.view")||v}catch(e){}S.mm=v==="mind";document.body.classList.toggle("mind",S.mm);$("vNode").setAttribute("aria-pressed",!S.mm);$("vMind").setAttribute("aria-pressed",S.mm);$("bNote").disabled=$("bImg").disabled=S.mm}
