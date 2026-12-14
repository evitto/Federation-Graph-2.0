"use strict";
// toolbar

// images: downscaled to <=1600px and kept as data URLs outside the project JSON
function loadImage(file){return new Promise((res,rej)=>{if(!/^image\//.test(file.type))return rej(new Error("not an image"));const u=URL.createObjectURL(file),im=new Image();
im.onload=()=>{try{const nw=im.naturalWidth||im.width,nh=im.naturalHeight||im.height;if(!nw||!nh)throw new Error("empty");const sc=Math.min(1,1600/Math.max(nw,nh)),w=Math.max(1,Math.round(nw*sc)),hh=Math.max(1,Math.round(nh*sc)),c=document.createElement("canvas");c.width=w;c.height=hh;const x=c.getContext("2d"),jpg=file.type==="image/jpeg"||file.size>600*1024;if(jpg){x.fillStyle="#fff";x.fillRect(0,0,w,hh)}x.drawImage(im,0,0,w,hh);URL.revokeObjectURL(u);res({url:c.toDataURL(jpg?"image/jpeg":"image/png",.85),nw:w,nh:hh})}catch(e){URL.revokeObjectURL(u);rej(e)}};
im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("unreadable"))};im.src=u})}
async function addImages(files,at){const ids=[];let k=0;for(const f of files){try{const info=await loadImage(f),key=uid();IMG.set(key,info.url);const n=node({kind:"image",type:"image",name:(f.name||"Image").replace(/\.[a-z0-9]+$/i,"")||"Image",img:key,nw:info.nw,nh:info.nh,w:info.nw<64?info.nw:Math.min(info.nw,360),x:at[0]+k*28,y:at[1]+k*28});S.d.nodes.push(n);ids.push(n.id);k++;storeImg(key)}catch(e){note("Could not add \u201c"+(f.name||"file")+"\u201d \u00b7 not a readable image")}}
if(ids.length){setSel(new Set(ids));save();render();note(ids.length===1?"Image added":ids.length+" images added")}}
const viewCenter=()=>{const r=cv.getBoundingClientRect();return[(r.width/2-S.vx)/S.k,(r.height/2-S.vy)/S.k]};
$("bImg").onclick=()=>$("fImg").click();
$("fImg").onchange=e=>{const f=[...e.target.files];e.target.value="";if(f.length)addImages(f,viewCenter())};
const hasFiles=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files");
window.addEventListener("dragover",e=>{if(hasFiles(e)){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect=e.target.closest&&e.target.closest("#cv")?"copy":"none"}});
window.addEventListener("drop",e=>{if(!hasFiles(e))return;e.preventDefault();if(!(e.target.closest&&e.target.closest("#cv")))return;const f=[...e.dataTransfer.files].filter(x=>/^image\//.test(x.type));if(!f.length){note("Only images can be dropped on the canvas");return}addImages(f,pt(e))});
window.addEventListener("paste",e=>{if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName)||$("mdl")||$("pm"))return;const f=[...(e.clipboardData?e.clipboardData.files:[])].filter(x=>/^image\//.test(x.type));if(!f.length)return;e.preventDefault();addImages(f,viewCenter())});
window.addEventListener("keydown",e=>{if(S.crop&&(e.key==="Enter"||e.key==="Escape")&&!/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName)){e.preventDefault();e.stopPropagation();S.crop=null;save();render()}},true);
setTimeout(()=>{try{const ik=[];let all="";for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k)continue;if(k.startsWith(IMGK))ik.push(k);else if(k.startsWith("federationGraph"))all+=localStorage.getItem(k)}ik.forEach(k=>{if(!all.includes('"'+k.slice(IMGK.length)+'"'))localStorage.removeItem(k)})}catch(e){}},4000);

// ---- Export / import selected nodes (JSON)
function selNodeIds(){const s=new Set(S.sel?[S.sel]:[...S.ms]);gsel().forEach(id=>{const g=GR(id);if(g)gall(g).forEach(n=>s.add(n.id))});return[...s].filter(i=>N(i))}
// CSV export: Node, Type, Description (the node's Notes). Selected nodes, or every node when nothing is selected. Notes and images are skipped.
// Cells that start with = + @ (or - before non-numbers) get a leading ' so Excel never runs them as formulas (projects can come from other people via GitHub).
function csvCell(v){let s=String(v==null?"":v).replace(/\r\n?/g,"\n");if(/^[=+@]/.test(s)||(/^-/.test(s)&&!/^-?[\d.,]+$/.test(s)))s="'"+s;return/[",\n]|^\s|\s$/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
function exportCsv(){const ids=selNodeIds(),all=!ids.length,set=new Set(ids),ns=S.d.nodes.filter(n=>!n.kind&&(all||set.has(n.id)));
if(!ns.length){note(all?"There are no nodes to export":"Select at least one node (notes and images are skipped)");return}
const m=S.pj&&S.pj.list.find(p=>p.id===S.pj.cur),nm=((m&&m.name)||"graph").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-")||"graph",
rows=[["Node","Type","Description"],...ns.map(n=>[strip(n.name),n.type||"",n.notes||""])];
dlText(nm+"-nodes","\uFEFF"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n")+"\r\n","csv","text/csv;charset=utf-8");
note("Exported "+ns.length+" node"+(ns.length===1?"":"s")+" to CSV"+(all?" (nothing was selected, so all nodes)":""))}
function exportNodes(){const ids=selNodeIds();if(!ids.length){note("Select some nodes first");return}
const set=new Set(ids),nodes=JSON.parse(JSON.stringify(S.d.nodes.filter(n=>set.has(n.id)))),links=JSON.parse(JSON.stringify(S.d.links.filter(l=>set.has(l.from)&&set.has(l.to)))),gids=new Set;
nodes.forEach(n=>{let g=n.gid&&GR(n.gid);while(g&&!gids.has(g.id)){gids.add(g.id);g=g.pid&&GR(g.pid)}});
const groups=JSON.parse(JSON.stringify(G().filter(g=>gids.has(g.id)))),types=new Set(nodes.filter(n=>!n.kind).map(n=>n.type)),tcol={};
types.forEach(t=>{if(S.d.tcol&&S.d.tcol[t])tcol[t]=S.d.tcol[t]});
const m=S.pj&&S.pj.list.find(p=>p.id===S.pj.cur),nm=((m&&m.name)||"graph").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-")||"graph";
dlJson(nm+"-nodes",{schema:"federation-graph",version:1,part:true,nodes,links,groups,tcol,torder:(S.d.torder||[]).filter(t=>types.has(t)),deftype:"",rtv:2,imgs:imgsFor({nodes})});
note("Exported "+nodes.length+" node"+(nodes.length===1?"":"s")+" and "+links.length+" link"+(links.length===1?"":"s"))}
function importNodes(o,fname){const r=norm(o);if(r.err){tell("Import failed: "+r.err);return}const d=r.d;if(!d.nodes.length){tell("Import failed: that file has no nodes.");return}
if(d.nodes.length>1&&d.nodes.every(n=>!n.x&&!n.y))layout(d.nodes,d.links,300);
const map={},gmap={};d.groups.forEach(g=>{gmap[g.id]=uid()});
const gs=d.groups.map(g=>{const c=JSON.parse(JSON.stringify(g));c.id=gmap[g.id];if(c.pid&&gmap[c.pid])c.pid=gmap[c.pid];else delete c.pid;return c});
const ns=d.nodes.map(n=>{const c=JSON.parse(JSON.stringify(n));c.id=uid();map[n.id]=c.id;if(c.gid)c.gid=gmap[c.gid]||undefined;if(!c.gid)delete c.gid;return c});
const ls=d.links.map(l=>Object.assign({},l,{id:uid(),from:map[l.from],to:map[l.to]}));
const rc=cv.getBoundingClientRect(),vx=(rc.width/2-S.vx)/S.k,vy=(rc.height/2-S.vy)/S.k,mx=ns.reduce((a,n)=>a+n.x,0)/ns.length,my=ns.reduce((a,n)=>a+n.y,0)/ns.length;
ns.forEach(n=>{n.x=Math.round(n.x-mx+vx);n.y=Math.round(n.y-my+vy)});
S.d.tcol=S.d.tcol||{};S.d.torder=S.d.torder||[];Object.keys(d.tcol||{}).forEach(t=>{if(!Object.prototype.hasOwnProperty.call(S.d.tcol,t))S.d.tcol[t]=d.tcol[t]});(d.torder||[]).forEach(t=>{if(!S.d.torder.includes(t))S.d.torder.push(t)});
S.d.nodes.push(...ns);G().push(...gs);S.d.links.push(...ls);ensureTC(S.d);
ns.forEach(n=>{if(n.kind==="image"&&n.img)storeImg(n.img)});
setSel(new Set(ns.map(n=>n.id)));save();render();
note("Imported "+ns.length+" node"+(ns.length===1?"":"s")+" and "+ls.length+" link"+(ls.length===1?"":"s")+(r.dropped?" · "+r.dropped+" invalid item(s) skipped":""))}
