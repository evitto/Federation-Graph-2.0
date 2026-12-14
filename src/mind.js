"use strict";
// Mind view: a tree layout computed from the links. It never changes Node view positions.
const mm=$("mm"),mg=mm.firstChild,MV={x:0,y:0,k:1,pid:"",C:new Set(),root:{},T:new Map(),box:null};
const mclean=v=>String(v).replace(/[\u2062-\u2064]/g,"");
function mmTree(){const ns=S.d.nodes.filter(n=>!n.kind),adj=new Map(ns.map(n=>[n.id,[]])),seen=new Set,T=new Map;
S.d.links.forEach(l=>{if(adj.has(l.from)&&adj.has(l.to)){adj.get(l.from).push(l.to);adj.get(l.to).push(l.from)}});
const want=MV.root[S.pj.cur],order=[...ns].sort((a,b)=>(b.id===want)-(a.id===want)||adj.get(b.id).length-adj.get(a.id).length),roots=[];
for(const r of order){if(seen.has(r.id))continue;seen.add(r.id);const q=[{id:r.id,n:r,kids:[]}];roots.push(q[0]);T.set(r.id,q[0]);
for(let i=0;i<q.length;i++){const p=q[i];[...new Set(adj.get(p.id))].filter(c=>!seen.has(c)).map(N).sort((a,b)=>a.y-b.y).forEach(c=>{seen.add(c.id);const t={id:c.id,n:c,kids:[],up:p};p.kids.push(t);q.push(t);T.set(c.id,t)})}}
let root=roots[0];if(roots.length!==1){root={id:"",kids:roots};roots.forEach(r=>r.up=root)}MV.T=T;return root}
function mmLayout(root){const size=(t,d)=>{t.d=d;t.lines=mclean(t.n?t.n.name:curName()).split("\n");mc.font=(d<2?"600 ":"")+"13px Inter, Segoe UI, sans-serif";
t.w=Math.max(40,...t.lines.map(x=>mc.measureText(x).width))+(d?24:40);t.h=t.lines.length*17+(d?11:25);
t.shown=MV.C.has(t.id)?[]:t.kids;t.shown.forEach(k=>size(k,d+1));t.H=Math.max(t.h+10,t.shown.reduce((a,k)=>a+k.H,0))};
size(root,0);const sides=[[],[]],sum=[0,0];root.shown.forEach(k=>{const i=sum[1]<sum[0]?1:0;sides[i].push(k);sum[i]+=k.H});
const out=[root];root.x=root.y=0;
const place=(p,kids,dir)=>{let y=p.y-kids.reduce((a,k)=>a+k.H,0)/2;kids.forEach(k=>{k.dir=dir;k.x=p.x+dir*(p.w/2+56+k.w/2);k.y=y+k.H/2;y+=k.H;out.push(k);place(k,k.shown,dir)})};
place(root,sides[0],1);place(root,sides[1],-1);return out}
function mmApply(){mg.setAttribute("transform","translate("+MV.x+" "+MV.y+") scale("+MV.k+")")}
function mmFit(){const b=MV.box,r=mm.getBoundingClientRect();if(!b||!r.width)return;MV.k=Math.min(1.4,(r.width-80)/(b.x1-b.x0),(r.height-90)/(b.y1-b.y0));MV.x=r.width/2-(b.x0+b.x1)/2*MV.k;MV.y=r.height/2-(b.y0+b.y1)/2*MV.k;mmApply()}
function mmDraw(){const cs=getComputedStyle(document.documentElement),V=v=>cs.getPropertyValue("--"+v).trim(),L=mmLayout(mmTree()),q=S.q.toLowerCase();mg.replaceChildren();
L.slice(1).forEach(t=>{const p=t.up,d=t.dir,x0=p.x+d*p.w/2,y0=p.d>1?p.y+p.h/2:p.y,x1=t.x-d*t.w/2,y1=t.d>1?t.y+t.h/2:t.y,c=(x0+x1)/2;
mg.append(s("path",{d:`M${x0} ${y0}C${c} ${y0} ${c} ${y1} ${x1} ${y1}`,fill:"none",stroke:colOf(t.n),"stroke-width":Math.max(1.5,5-t.d),"stroke-linecap":"round"}))});
const at=new Map(L.map(t=>[t.id,t]));S.d.links.forEach(l=>{const a=at.get(l.from),b=at.get(l.to);if(!a||!b||a.up===b||b.up===a||(S.sel!==a.id&&S.sel!==b.id))return;mg.append(s("path",{d:`M${a.x} ${a.y}Q${(a.x+b.x)/2} ${(a.y+b.y)/2-60} ${b.x} ${b.y}`,fill:"none",stroke:V("mu"),"stroke-dasharray":"5 5"}))});
L.forEach(t=>{const g=s("g",{"data-m":t.id,opacity:q&&!t.lines.join(" ").toLowerCase().includes(q)?.3:1}),x=t.x-t.w/2,y=t.y-t.h/2,on=t.n&&(S.sel===t.id||S.ms.has(t.id)),col=t.n?colOf(t.n):V("ac");
g.append(s("rect",{x,y,width:t.w,height:t.h,rx:t.d?8:t.h/2,fill:!t.d?col:t.d===1?V("pop"):V("bg"),"fill-opacity":t.d>1&&!on?0:1,stroke:on?V("ac"):t.d===1?col:"none","stroke-width":on?2.5:1.5}));
if(t.d>1)g.append(s("path",{d:`M${x} ${y+t.h}h${t.w}`,stroke:col,"stroke-width":Math.max(1.5,5-t.d)}));
t.lines.forEach((l,i)=>g.append(s("text",{x:t.x,y:t.y+(i-(t.lines.length-1)/2)*17+4.5,"text-anchor":"middle","font-family":"Inter, Segoe UI, sans-serif","font-size":13,"font-weight":t.d<2?600:400,fill:t.d?V("tx"):"#10151a"},l)));mg.append(g);
if(t.d&&t.kids.length){const shut=MV.C.has(t.id),cx=t.x+t.dir*(t.w/2+9),cy=t.d>1?t.y+t.h/2:t.y,b=s("g",{"data-c":t.id});b.append(s("circle",{cx,cy,r:shut?9:6,fill:V("bg"),stroke:col,"stroke-width":1.5}),s("text",{x:cx,y:cy+3.5,"text-anchor":"middle","font-size":10,fill:V("tx"),"font-family":"sans-serif"},shut?t.kids.length:"−"));mg.append(b)}});
MV.box={x0:Math.min(...L.map(t=>t.x-t.w/2))-20,x1:Math.max(...L.map(t=>t.x+t.w/2))+20,y0:Math.min(...L.map(t=>t.y-t.h/2))-10,y1:Math.max(...L.map(t=>t.y+t.h/2))+10};
if(MV.pid!==S.pj.cur){MV.pid=S.pj.cur;mmFit()}else mmApply();
$("hint").textContent="Tab adds a child · Enter adds a sibling · Double-click renames · Space folds a branch"}
function mmRename(id){const n=N(id),g=mg.querySelector('[data-m="'+id+'"]');if(!n||!g)return;const r=g.getBoundingClientRect(),inp=richBox(n.name,"Rename node");let done=false;
Object.assign(inp.style,{position:"fixed",zIndex:30,left:r.left+"px",top:r.top+"px",minWidth:Math.max(140,r.width)+"px",background:"var(--pop)",border:"1.5px solid var(--ac)",borderRadius:"8px",padding:"5px 10px",whiteSpace:"pre"});
const end=ok=>{if(done)return;done=true;const v=inp.value;inp.remove();if(ok&&mclean(v).trim()){n.name=v;save()}render()};
inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();end(true)}else if(e.key==="Escape")end(false)});inp.addEventListener("blur",()=>end(true));
document.body.append(inp);inp.focus();getSelection().selectAllChildren(inp)}
function mmAdd(sibling){const root=mmTree();let t=MV.T.get(S.sel)||root;if(sibling&&t.up)t=t.up;const p=t.n,base=p||N(S.sel)||{x:0,y:0};let x=base.x+240,y=base.y;
while(S.d.nodes.some(o=>Math.abs(o.x-x)<180&&Math.abs(o.y-y)<60))y+=70;
const n=node({x,y});S.d.nodes.push(n);if(p){addLink(p.id,n.id,$("dl").value,$("ds").value);MV.C.delete(p.id)}MV.C.delete("");S.sel=n.id;S.ms=new Set();S.selL=null;S.view="node";save();render();mmRename(n.id)}
function mmFold(id){if(!id||!MV.T.get(id)||!MV.T.get(id).kids.length)return;MV.C.has(id)?MV.C.delete(id):MV.C.add(id);draw()}
function setView(v){const on=v==="mind";if(ED)ED.end(true);hideSM();S.mm=on;document.body.classList.toggle("mind",on);["vNode","vMind"].forEach((i,k)=>$(i).setAttribute("aria-pressed",k===+on));["bNote","bImg"].forEach(i=>$(i).disabled=on);
S.mode=S.brush=S.wt=false;S.st="all";S.from=null;S.crop=null;S.view="node";MV.pid="";try{localStorage.setItem("federationGraph.view",v)}catch(e){}if(S.d.nodes)render()}
const mbtn=(t,title,run)=>h("button",{type:"button",title,on:{click:run}},t);
$("tb").after(h("div",{id:"mb",cls:"bar",role:"toolbar","aria-label":"Mind map tools"},mbtn("+ Child","Add child (Tab)",()=>mmAdd()),mbtn("Center","Put the selected node in the middle",()=>{if(N(S.sel)){MV.root[S.pj.cur]=S.sel;MV.C.delete(S.sel);MV.pid="";draw()}else note("Select a node first")}),
mbtn("Fold","Fold all branches",()=>{mmTree();MV.T.forEach(t=>{if(t.up&&t.up.n&&t.kids.length)MV.C.add(t.id)});mmTree().kids.forEach(t=>{if(t.kids.length)MV.C.add(t.id)});MV.pid="";draw()}),mbtn("Unfold","Unfold all branches",()=>{MV.C.clear();MV.pid="";draw()}),mbtn("Fit","Fit view",mmFit),mbtn("Undo","Undo (Ctrl+Z)",undo),mbtn("Redo","Redo (Ctrl+Shift+Z)",redo)));
$("vNode").onclick=()=>setView("node");$("vMind").onclick=()=>setView("mind");
const mp=new Map;let md=null;
const mzoom=(f,cx,cy)=>{const r=mm.getBoundingClientRect(),k=Math.max(.1,Math.min(3,MV.k*f)),x=cx-r.left,y=cy-r.top;MV.x=x-(x-MV.x)*k/MV.k;MV.y=y-(y-MV.y)*k/MV.k;MV.k=k;mmApply()};
mm.addEventListener("pointerdown",e=>{mp.set(e.pointerId,[e.clientX,e.clientY]);md={x:e.clientX,y:e.clientY,moved:false,el:e.target.closest("[data-m],[data-c]")};mm.setPointerCapture(e.pointerId)});
mm.addEventListener("pointermove",e=>{const o=mp.get(e.pointerId);if(!o)return;const u=[e.clientX,e.clientY];
if(mp.size===2){const b=[...mp].find(a=>a[0]!==e.pointerId)[1],d0=Math.hypot(o[0]-b[0],o[1]-b[1]),d1=Math.hypot(u[0]-b[0],u[1]-b[1]);if(d0)mzoom(d1/d0,(u[0]+b[0])/2,(u[1]+b[1])/2);if(md)md.moved=true}
else if(md&&(md.moved||Math.hypot(u[0]-md.x,u[1]-md.y)>4)){md.moved=true;MV.x+=u[0]-o[0];MV.y+=u[1]-o[1];mmApply()}mp.set(e.pointerId,u)});
let last={id:"",t:0};
mm.addEventListener("pointerup",e=>{mp.delete(e.pointerId);const d=md;md=null;if(!d||d.moved)return;const el=d.el;if(el&&el.dataset.c){mmFold(el.dataset.c);return}const id=el&&el.dataset.m;
if(id&&id===last.id&&Date.now()-last.t<400){mmRename(id);return}last={id,t:Date.now()};S.sel=id||null;S.ms=new Set();S.selL=null;S.selG=null;S.view="node";render()});
mm.addEventListener("pointercancel",e=>{mp.delete(e.pointerId);md=null});
mm.addEventListener("wheel",e=>{e.preventDefault();mzoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
window.addEventListener("keydown",e=>{if(!S.mm||$("mdl")||$("pm")||e.ctrlKey||e.metaKey||e.target.isContentEditable||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName))return;const k=e.key,stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
if(k==="Tab"&&N(S.sel)){stop();mmAdd()}else if(k==="Enter"&&N(S.sel)){stop();mmAdd(true)}else if(k==="F2"){stop();mmRename(S.sel)}else if(k===" "){stop();mmFold(S.sel)}else if(e.altKey||/^[vntiwg]$/i.test(k))stop()},true);
function mmPng(){const b=MV.box,w=b.x1-b.x0,hh=b.y1-b.y0,z=Math.min(2,8000/w,8000/hh),c=mg.cloneNode(true),sv=s("svg",{xmlns:NS,width:w*z,height:hh*z,viewBox:`${b.x0} ${b.y0} ${w} ${hh}`});c.removeAttribute("transform");sv.append(s("rect",{x:b.x0,y:b.y0,width:w,height:hh,fill:T.bg}),c);
const img=new Image;img.onload=()=>{const cn=h("canvas",{width:Math.ceil(w*z),height:Math.ceil(hh*z)});cn.getContext("2d").drawImage(img,0,0);cn.toBlob(bl=>{const u=URL.createObjectURL(bl);h("a",{href:u,download:curName()+"-mind.png"}).click();setTimeout(()=>URL.revokeObjectURL(u),2000)})};img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(sv))}
window.addEventListener("click",e=>{if(!S.mm)return;const b=e.target.closest&&e.target.closest("#bAdd,#bPng");if(!b)return;e.stopImmediatePropagation();b.id==="bAdd"?mmAdd():mmPng()},true);
{let v="node";try{v=localStorage.getItem("federationGraph.view")||v}catch(e){}S.mm=v==="mind";document.body.classList.toggle("mind",S.mm);$("vNode").setAttribute("aria-pressed",!S.mm);$("vMind").setAttribute("aria-pressed",S.mm);$("bNote").disabled=$("bImg").disabled=S.mm}
