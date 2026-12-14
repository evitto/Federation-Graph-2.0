"use strict";
// ---- PNG export (whole graph, or only what is selected)
const hasSel=()=>!!(S.sel||S.ms.size||S.selG&&GR(S.selG)||S.gl.size>1||S.selL||S.wl.size>1);
// legend of node types, in the bottom-right corner of the picture and never on top of anything
function exportLegend(nodes,rects,polys,X,Y,W,H){const mode=S.xpL||"none";if(mode==="none")return null;
const used=new Set(nodes.filter(n=>!n.kind).map(n=>n.type)),order=typeList(),types=mode==="all"?order:order.filter(t=>used.has(t));if(!types.length)return null;
mc.font="12px Inter,'Segoe UI',system-ui,sans-serif";const tw=Math.max(...types.map(t=>mc.measureText(t).width)),pd=10,rh=20,lw=Math.ceil(pd*2+18+tw),lh=pd*2+types.length*rh,mg=12;
const free=(rx,ry)=>{const x0=rx-8,y0=ry-8,x1=rx+lw+8,y1=ry+lh+8;return!rects.some(r=>r[2]>=x0&&r[0]<=x1&&r[3]>=y0&&r[1]<=y1)&&!polys.some(P=>P.some((q,i)=>i?segX(P[i-1],q,x0,y0,x1,y1):(q[0]>=x0&&q[0]<=x1&&q[1]>=y0&&q[1]<=y1)))};
let w=W,h=H,lx=X+W-lw-mg,ly=Y+H-lh-mg;
if(lx<X+mg||!free(lx,ly)){w=Math.max(W,lw+2*mg);h=H+4+lh+mg;lx=X+w-lw-mg;ly=Y+H+4}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
let g='<g font-family="Inter,\'Segoe UI\',system-ui,sans-serif" font-size="12"><rect x="'+lx+'" y="'+ly+'" width="'+lw+'" height="'+lh+'" rx="8" fill="'+T.nd+'" stroke="'+T.ns+'"/>';
types.forEach((t,i)=>{const cy=ly+pd+i*rh+rh/2;g+='<circle cx="'+(lx+pd+5)+'" cy="'+cy+'" r="5" fill="'+typeCol(t)+'"/><text x="'+(lx+pd+18)+'" y="'+(cy+4)+'" fill="'+T.nt+'">'+esc(t)+'</text>'});
return{svg:g+'</g>',W:w,H:h,box:[lx,ly,lw,lh]}}
// PNG export with the selection highlighted: everything else in the export is dimmed
function selHl(){const ns=new Set(),ls=new Set(),gs=new Set(),mark=new Set();
gsel().forEach(id=>{const g=GR(id);if(g){[g,...gdesc(g)].forEach(x=>gs.add(x.id));gall(g).forEach(n=>ns.add(n.id))}});
(S.sel?[S.sel]:[...S.ms]).forEach(i=>{if(N(i)){ns.add(i);mark.add(i)}});
(S.wl.size>1?[...S.wl]:S.selL?[S.selL]:[]).forEach(id=>{const l=S.d.links.find(x=>x.id===id);if(l&&N(l.from)&&N(l.to)){ls.add(l.id);ns.add(l.from);ns.add(l.to);mark.add(l.from);mark.add(l.to)}});
if(!ns.size&&!gs.size)return null;S.d.links.forEach(l=>{if(ns.has(l.from)&&ns.has(l.to))ls.add(l.id)});
const SS=new Set(S.sel?[S.sel]:S.ms);if(SS.size){const foc=new Set([...SS].flatMap(i=>[...nb(i)])),deep=S.reach&&S.reach!=="direct";foc.forEach(i=>{if(N(i))ns.add(i)});S.d.links.forEach(l=>{if(deep?foc.has(l.from)&&foc.has(l.to):SS.has(l.from)||SS.has(l.to))ls.add(l.id)})}
return{nodes:ns,links:ls,groups:gs,mark}}
function buildExport(mode){let ex=null,hl=null;if(mode==="sel-hl"||mode==="all-hl"){hl=selHl();if(!hl)return null}
if(mode==="sel"||mode==="sel-hl"){const ns=new Set(),ls=new Set(),gs=new Set(),inc=new Set();
const addGroup=g=>{[g,...gdesc(g)].forEach(x=>gs.add(x.id));gall(g).forEach(n=>{ns.add(n.id);inc.add(n.id)})},chain=g=>{let c=g,k=0;while(c&&k++<60){gs.add(c.id);c=c.pid?GR(c.pid):null}};
gsel().forEach(id=>{const g=GR(id);if(g)addGroup(g)});
const base=(S.sel?[S.sel]:[...S.ms]).filter(i=>N(i)),wl=S.wl.size>1?[...S.wl]:S.selL?[S.selL]:[],seeds=new Set(base);
base.forEach(i=>{ns.add(i);inc.add(i)});if(hl)hl.nodes.forEach(i=>{ns.add(i);seeds.add(i)});
wl.forEach(id=>{const l=S.d.links.find(x=>x.id===id);if(l&&N(l.from)&&N(l.to)){ls.add(l.id);ns.add(l.from);ns.add(l.to);seeds.add(l.from);seeds.add(l.to)}});
// every selected node / note / image / wire end brings its whole group (all members, nested groups) and the frames above it
seeds.forEach(i=>{const g=GR((N(i)||{}).gid);if(g){addGroup(g);chain(g)}});
S.d.links.forEach(l=>{if(inc.has(l.from)&&inc.has(l.to))ls.add(l.id)});
if(!ns.size)return null;ex={nodes:ns,links:ls,groups:gs};if(hl){hl.nodes.forEach(i=>ex.nodes.add(i));hl.links.forEach(i=>ex.links.add(i));hl.groups.forEach(i=>ex.groups.add(i))}}
const prevExp=S.exp;S.exp=ex;let nodes,links,groups,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const rects=[],polys=[];try{nodes=S.d.nodes.filter(n=>!ex||ex.nodes.has(n.id));links=S.d.links.filter(l=>N(l.from)&&N(l.to)&&(!ex||ex.links.has(l.id)));groups=G().filter(g=>!ex||ex.groups.has(g.id));if(!nodes.length)return null;
const add=(a,b,c,d)=>{x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,c);y1=Math.max(y1,d)};
nodes.forEach(n=>{const[a,b]=dim(n);add(n.x-a,n.y-b,n.x+a,n.y+b);rects.push([n.x-a,n.y-b,n.x+a,n.y+b])});groups.forEach(g=>{const b=gbox(g);if(b){add(b.x,b.y,b.x+b.w,b.y+b.h);rects.push([b.x,b.y,b.x+b.w,b.y+b.h])}});
const lg=linkGroups();links.forEach(l=>{const g=lgeo(l,lg);if(!g)return;g.pts.forEach(q=>add(q[0],q[1],q[0],q[1]));polys.push(g.pts);if(l.label){const lw=l.label.length*3.3+6;add(g.mx-lw,g.my-18,g.mx+lw,g.my+4);rects.push([g.mx-lw,g.my-18,g.mx+lw,g.my+4])}});
}finally{S.exp=prevExp}
const KEYS=["sel","ms","selL","wl","selG","q","mode","from","crop","dropG","ed","box","tmp","cf","brush","exp","expHl","vx","vy","k","nocull"],keep={};KEYS.forEach(k=>{keep[k]=S[k]});
Object.assign(S,{sel:null,ms:new Set(),selL:null,wl:new Set(),selG:null,q:"",mode:false,from:null,crop:null,dropG:null,ed:null,box:null,tmp:null,cf:null,brush:false,exp:ex,expHl:hl,vx:0,vy:0,k:1,nocull:true});
let kids;try{draw();kids=[...vp.children].map(c=>c.cloneNode(true))}finally{Object.assign(S,keep);draw()}
kids.forEach(k=>{if(k.querySelectorAll)k.querySelectorAll("[data-link],title").forEach(e=>e.remove())});
const pad=24,X=x0-pad,Y=y0-pad;let W=x1-x0+2*pad,H=y1-y0+2*pad;const LG=exportLegend(nodes,rects,polys,X,Y,W,H);if(LG){W=LG.W;H=LG.H}const cs=getComputedStyle(document.documentElement),cvr=v=>(cs.getPropertyValue(v)||"").trim()||"#888",ser=new XMLSerializer();
const body=kids.map(k=>ser.serializeToString(k)).join("").replace(/var\((--[a-z0-9-]+)\)/gi,(m,v)=>cvr(v));
const AC=[...new Set([...body.matchAll(/url\(#ar([0-9a-f]{6})\)/gi)].map(m=>m[1].toLowerCase()))],svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="'+X+' '+Y+' '+W+' '+H+'"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8.4" markerHeight="8.4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+cvr("--mu")+'"/></marker>'+AC.map(c=>'<marker id="ar'+c+'" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8.4" markerHeight="8.4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#'+c+'"/></marker>').join('')+'</defs>'+(S.xpT?"":'<rect x="'+X+'" y="'+Y+'" width="'+W+'" height="'+H+'" fill="'+T.bg+'"/>')+'<g font-family="Inter,\'Segoe UI\',system-ui,sans-serif">'+body+'</g>'+(LG?LG.svg:'')+'</svg>';
return{svg,w:W,h:H}}
async function pngPromise(mode){const sc=buildExport(mode);if(!sc)throw new Error("none");
const k=Math.max(.25,Math.min(2,8192/Math.max(sc.w,sc.h),Math.sqrt(36e6/(sc.w*sc.h)))),img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error("render"));img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(sc.svg)});
const c=document.createElement("canvas");c.width=Math.max(1,Math.round(sc.w*k));c.height=Math.max(1,Math.round(sc.h*k));c.getContext("2d").drawImage(img,0,0,c.width,c.height);
const blob=await new Promise(r=>c.toBlob(r,"image/png"));if(!blob)throw new Error("blob");return blob}
async function exportPNG(mode){let blob;try{blob=await pngPromise(mode)}catch(e){note(e&&e.message==="none"?(mode!=="all"?"Select something first":"Nothing to export"):"Could not create the PNG");return}
const m=S.pj&&S.pj.list.find(p=>p.id===S.pj.cur),nm=((m&&m.name)||"graph").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-")||"graph",u=URL.createObjectURL(blob),a=h("a",{href:u,download:nm+(mode==="sel"?"-selection":mode.endsWith("-hl")?"-highlight":"")+".png"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);note("Exported "+(mode==="sel"?"selection":mode.endsWith("-hl")?"highlighted selection":"graph")+" as PNG")}
function copyPNG(mode){if(!(navigator.clipboard&&window.ClipboardItem&&navigator.clipboard.write)){note("This browser can't copy images · use Export PNG");return}
navigator.clipboard.write([new ClipboardItem({"image/png":pngPromise(mode)})]).then(()=>note("Copied to the clipboard")).catch(e=>note(e&&e.message==="none"?(mode!=="all"?"Select something first":"Nothing to copy"):"Could not copy · allow clipboard access, or use Export PNG"))}
function openPng(){if($("pm"))return;const sel=hasSel(),prev=document.activeElement,close=()=>{document.removeEventListener("keydown",kh,true);ov.remove();if(prev&&prev.focus)prev.focus()},kh=e=>{if(e.key==="Escape"&&!$("mdl")){e.preventDefault();e.stopPropagation();close()}},
opts=[["all","Whole graph","Everything on the canvas",true],["sel","Selected only","Only the selected nodes, wires or group",sel],["sel-hl","Highlight selection · in its group","The selection with its groups; the rest of each group is dimmed",sel],["all-hl","Highlight selection · whole graph","The whole graph with the selection highlighted, the rest dimmed",sel]];
let mode=(opts.find(o=>o[0]===S.xpM&&o[3])||opts[0])[0];S.xpL=S.xpL||"none";
const cards={},imgs={},paint=()=>{opts.forEach(o=>{const on=o[0]===mode,c=cards[o[0]];c.setAttribute("aria-checked",String(on));c.style.borderColor=on?"var(--ac)":"var(--bd)";c.style.boxShadow=on?"0 0 0 1px var(--ac)":"none"});
leg.forEach(([v,b])=>{b.classList.toggle("on",S.xpL===v);b.setAttribute("aria-pressed",String(S.xpL===v))});knob.style.left=S.xpT?"18px":"2px";sw.style.background=S.xpT?"var(--ac)":"var(--p2,transparent)";sw.setAttribute("aria-checked",String(!!S.xpT))},
grid=h("div",{style:"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"},opts.map(([m,t,d,ok])=>{const im=h("img",{alt:"",style:"display:none;max-width:100%;max-height:100%;object-fit:contain"}),ph=h("span",{cls:"mu",style:"font-size:11px"},ok?"Preparing preview…":"Select something first"),
th=h("div",{style:"height:104px;display:flex;align-items:center;justify-content:center;border-radius:6px;background:var(--bg);border:1px solid var(--bd);overflow:hidden"},im,ph);imgs[m]=[im,ph];
const c=h("button",{role:"radio",disabled:ok?null:"",style:"display:flex;flex-direction:column;gap:6px;text-align:left;padding:8px;border-radius:10px;border:2px solid var(--bd);height:auto;"+(ok?"":"opacity:.45;cursor:not-allowed"),on:{click:()=>{if(!ok)return;mode=m;paint()}}},th,h("b",{style:"font-size:12px"},t),h("span",{cls:"mu",style:"font-size:11px;line-height:1.35"},d));cards[m]=c;return c})),
leg=[["none","None"],["used","Types in export"],["all","All types"]].map(([v,t])=>[v,h("button",{title:v==="none"?"No legend":v==="used"?"Bottom-right legend of the node types that are exported":"Bottom-right legend of every node type in the graph",on:{click:()=>{S.xpL=v;paint()}}},t)]),
knob=h("span",{style:"position:absolute;top:2px;width:16px;height:16px;border-radius:50%;background:var(--tx);transition:left .12s"}),
sw=h("button",{role:"switch","aria-label":"Transparent background",style:"position:relative;width:38px;height:22px;border-radius:11px;padding:0;border:1px solid var(--bd);flex:none",on:{click:()=>{S.xpT=!S.xpT;paint()}}},knob),
go=h("button",{style:"background:var(--ac);color:var(--onAc);font-weight:600",on:{click:()=>{S.xpM=mode;close();exportPNG(mode)}}},"Export PNG"),
cp=h("button",{on:{click:()=>{S.xpM=mode;close();copyPNG(mode)}}},"Copy to clipboard"),
ov=h("div",{id:"pm",role:"dialog","aria-modal":"true","aria-label":"Export PNG"},h("div",{cls:"box",style:"width:min(660px,95vw);max-height:92vh;overflow:auto"},
h("div",{style:"display:flex;align-items:center;margin-bottom:4px"},h("b",{style:"font-size:15px;flex:1"},"Export PNG"),h("button",{on:{click:close}},"Close")),
h("div",{cls:"mu",style:"font-size:11px;margin:12px 0 6px;text-transform:uppercase;letter-spacing:.06em"},"What to export"),h("div",{role:"radiogroup","aria-label":"What to export"},grid),
h("div",{cls:"mu",style:"font-size:11px;margin:14px 0 6px;text-transform:uppercase;letter-spacing:.06em"},"Legend"),h("div",{style:"display:flex;gap:4px;flex-wrap:wrap"},leg.map(x=>x[1])),
h("div",{style:"display:flex;align-items:center;gap:10px;margin:16px 0"},sw,h("span",{style:"flex:1;font-size:13px"},"Transparent background")),
h("div",{style:"display:flex;gap:8px;justify-content:flex-end"},h("button",{on:{click:close}},"Cancel"),go,cp)));
paint();ov.addEventListener("pointerdown",e=>{if(e.target===ov)close()});document.body.append(ov);document.addEventListener("keydown",kh,true);go.focus();
// real previews of each option, built one after another so the dialog opens instantly
const prevPv=i=>{if(i>=opts.length||!ov.isConnected)return;const[m,,,ok]=opts[i];if(ok){const kl=S.xpL,kt=S.xpT;try{S.xpL="none";S.xpT=false;const r=buildExport(m);if(r){imgs[m][0].src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(r.svg);imgs[m][0].style.display="block";imgs[m][1].style.display="none"}else imgs[m][1].textContent="Nothing to preview"}catch(e){imgs[m][1].textContent="Preview unavailable"}finally{S.xpL=kl;S.xpT=kt}}setTimeout(()=>prevPv(i+1),20)};setTimeout(()=>prevPv(0),30)}
$("bNote").onclick=()=>{const r=cv.getBoundingClientRect(),n=node({kind:"note",name:"",type:"note",x:(r.width/2-S.vx)/S.k+(Math.random()-.5)*60,y:(r.height/2-S.vy)/S.k+(Math.random()-.5)*60});S.d.nodes.push(n);S.sel=n.id;render();editNote(n.id)};
$("bAdd").onclick=()=>{const r=cv.getBoundingClientRect(),n=node({x:(r.width/2-S.vx)/S.k+(Math.random()-.5)*60,y:(r.height/2-S.vy)/S.k+(Math.random()-.5)*60});S.d.nodes.push(n);S.sel=n.id;save();render()};
$("bLines").onclick=()=>{S.curve=!S.curve;Prefs.flag("curve",S.curve);render()};
$("bReach").onclick=()=>{S.reach=RM[(RM.indexOf(S.reach||"direct")+1)%RM.length];Prefs.set("reach",S.reach);render();note("Focus: "+RL[S.reach])};
$("bList").onclick=()=>{S.view=S.view==="links"?"node":"links";S.editL=null;render()};
$("bBrush").onclick=()=>{S.brush=!S.brush;if(S.brush){S.mode=false;S.from=null;S.wt=false;S.st="all"}render()};
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&(S.brush||S.wt||S.st!=="all")&&!$("mdl")&&!$("pm")&&!$("pop")&&!document.body.classList.contains("fs")){S.brush=false;S.wt=false;S.st="all";render()}});
window.addEventListener("keydown",e=>{const m={v:"all",n:"node",t:"note",i:"image",w:"wire",g:"group"}[e.key.toLowerCase()];if(!m||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.repeat||$("mdl")||$("pm")||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;e.preventDefault();setTool(m==="wire"&&S.st==="wire"?"all":m)});
$("bLink").onclick=()=>{S.mode=!S.mode;S.from=null;if(S.mode){S.brush=false;S.wt=false;S.st="all"}render()};$("bSel").onclick=()=>{$("sm")&&$("sm").dataset.owner==="bSel"?hideSM():showSM()};$("bPng").onclick=()=>{$("sm")&&$("sm").dataset.owner==="bPng"?hideSM():openPng()};document.addEventListener("pointerdown",e=>{if(!e.target.closest("#sm")&&!e.target.closest("#bSel")&&!e.target.closest("#bPng")&&!e.target.closest("#bNx"))hideSM()});window.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("sm")){hideSM();e.stopPropagation()}},true);
$("bLay").onclick=()=>{const sel=S.sel?[S.sel]:S.ms.size?[...S.ms]:[...new Set(gsel().flatMap(id=>gall(GR(id)).map(n=>n.id)))],ids=sel.filter(i=>!(N(i)||{}).kind);if(sel.length&&!ids.length){note("Notes and images are not moved by auto layout");return}const free=S.d.nodes.filter(n=>!n.kind),mov=ids.length?new Set(ids):(free.length<S.d.nodes.length?new Set(free.map(n=>n.id)):null);if(!free.length)return;layout(S.d.nodes,S.d.links,300,mov);if(!ids.length)fit();save();render();note(ids.length?"Layout applied to "+ids.length+" selected node"+(ids.length===1?"":"s"):"Layout applied to all nodes")};
$("bFit").onclick=()=>{fit();draw()};
$("bUndo").onclick=undo;$("bRedo").onclick=redo;
