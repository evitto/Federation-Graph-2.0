"use strict";
// interaction
function pt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left-S.vx)/S.k,(e.clientY-r.top-S.vy)/S.k]}
let drag=null,lastTap={id:null,t:0};function paint(id){const l=S.d.links.find(x=>x.id===id),v=$("ds").value;if(l&&(l.style||"solid")!==v){l.style=v;draw()}}

cv.addEventListener("pointerdown",e=>{if(e.button!==0&&e.button!==1)return;if(e.button===1)e.preventDefault();{const pr=e.target.closest&&e.target.closest("[data-port]");if(pr&&e.button===0){e.stopPropagation();setPorts(...pr.dataset.port.split(":"),true);return}}
{const pn=e.target.closest&&e.target.closest("[data-pin]");if(pn&&e.button===0){e.stopPropagation();cv.setPointerCapture(e.pointerId);const[lid,ix]=pn.dataset.pin.split(":");drag={t:"pin",lid,i:+ix,sx:e.clientX,sy:e.clientY,moved:false};return}}
{const rs=e.target.closest&&e.target.closest("[data-rs]"),cr=e.target.closest&&e.target.closest("[data-cr]");
if(S.crop&&!cr){S.crop=null;save();render()}
const ro=e.target.closest&&e.target.closest("[data-rot]");if(e.button===0&&ro){const n=N(ro.dataset.rot);if(n){e.stopPropagation();cv.setPointerCapture(e.pointerId);drag={t:"rot",id:n.id,sx:e.clientX,sy:e.clientY,moved:false};return}}
if(e.button===0&&rs){const[hh,id]=rs.dataset.rs.split(":"),n=N(id);if(n){e.stopPropagation();cv.setPointerCapture(e.pointerId);const[a,b]=idim(n),th=(n.rot||0)*Math.PI/180,cs=Math.cos(th),sn=Math.sin(th),ux=hh.includes("e")?1:-1,uy=hh.includes("s")?1:-1;drag={t:"rs",id,ux,uy,th,ax:n.x-(ux*a*cs-uy*b*sn),ay:n.y-(ux*a*sn+uy*b*cs),asp:a/b,sx:e.clientX,sy:e.clientY,moved:false};return}}
if(e.button===0&&cr){const[mode,id]=cr.dataset.cr.split(":"),n=N(id);if(n){e.stopPropagation();cv.setPointerCapture(e.pointerId);const c=ic(n),nw=n.nw||100,nh=n.nh||100,[a,b]=dim(n),sc=(n.w||200)/(c.w*nw);drag={t:"cr",id,mode,w0:pt(e),c,nw,nh,sc,ox:n.x-a-c.x*nw*sc,oy:n.y-b-c.y*nh*sc,sx:e.clientX,sy:e.clientY,moved:false};return}}}
const g=e.target.closest("[data-id]"),hd=e.target.closest("[data-handle]"),gh=!g&&!hd&&e.target.closest("[data-group]"),lk=!g&&e.target.closest("[data-link]"),b={sx:e.clientX,sy:e.clientY,moved:false};cv.setPointerCapture(e.pointerId);
if(e.button===1||S.space){drag=Object.assign(b,{t:"p",vx:S.vx,vy:S.vy});cv.style.cursor="grabbing"}
else if(S.wt){drag=Object.assign(b,lk?{t:"l",id:lk.dataset.link,add:e.shiftKey||e.ctrlKey||e.metaKey}:e.pointerType==="touch"?{t:"p",vx:S.vx,vy:S.vy}:{t:"wb",w0:pt(e),shift:e.shiftKey})}
else if(S.st==="group"&&!gh)drag=Object.assign(b,e.pointerType==="touch"?{t:"p",vx:S.vx,vy:S.vy,clr:true}:{t:"gb",w0:pt(e),shift:e.shiftKey});
else if(hd||(g&&e.shiftKey&&!(e.ctrlKey||e.metaKey)))drag=Object.assign(b,{t:"c",hd:!!hd,id:hd?hd.dataset.handle:g.dataset.id,w0:pt(e)});
else if(g){let id=g.dataset.id,ids=S.ms.size>1&&S.ms.has(id)?[...S.ms]:[id],dup=null;if(e.altKey&&!S.mode){dup=dupNodes(ids);id=dup.map[id];ids=dup.ids}
drag=Object.assign(b,{t:"n",id,dup,w0:pt(e),init:new Map(ids.map(i=>[i,[N(i).x,N(i).y]]))})}
else if(gh){let gid=gh.dataset.group,dupg=null;const add=e.shiftKey||e.ctrlKey||e.metaKey,cur=gsel();let ids=cur.length>1&&cur.includes(gid)&&!add?cur:[gid];if(e.altKey&&!S.mode&&GR(gid)){dupg=dupGroups(ids);ids=dupg.newIds;gid=dupg.gid}const gm=new Map();ids.forEach(i=>{if(GR(i))gall(GR(i)).forEach(n=>gm.set(n.id,[n.x,n.y]))});drag=Object.assign(b,{t:"g",id:gid,ids,add,dupg,w0:pt(e),init:gm})}
else if(lk&&S.brush){paint(lk.dataset.link);drag=Object.assign(b,{t:"w"})}
else if(lk)drag=Object.assign(b,{t:"l",id:lk.dataset.link,add:e.shiftKey||e.ctrlKey||e.metaKey});
else drag=Object.assign(b,e.pointerType==="touch"?{t:"p",vx:S.vx,vy:S.vy}:{t:"b",w0:pt(e),shift:e.shiftKey})});
cv.addEventListener("pointermove",e=>{if(!drag)return;if(drag.t==="w"){const el=document.elementFromPoint(e.clientX,e.clientY),k=el&&el.closest&&el.closest("[data-link]");if(k)paint(k.dataset.link);return}const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>3&&!(drag.t==="n"&&S.mode))drag.moved=true;if(!drag.moved)return;
if(drag.t==="c"){S.cf=drag.id;S.tmp=pt(e);ovUpdate()}
else if(drag.t==="n"||drag.t==="g"){if(S.mode&&drag.t==="n")return;const p=pt(e);let ex=p[0]-drag.w0[0],ey=p[1]-drag.w0[1];if(e.shiftKey&&(e.ctrlKey||e.metaKey)){if(Math.abs(ex)>=Math.abs(ey))ey=0;else ex=0}drag.init.forEach((v,i)=>{const n=N(i);n.x=v[0]+ex;n.y=v[1]+ey});movePins(drag,ex,ey);S.dropG=drag.t==="n"?dropTarget(N(drag.id)):(drag.ids&&drag.ids.length===1&&GR(drag.id)?dropGroupTarget(GR(drag.id)):null);moveDraw(new Set(drag.init.keys()))}
else if(drag.t==="rot"){const n=N(drag.id),p=pt(e);if(n){let r=Math.atan2(p[1]-n.y,p[0]-n.x)*180/Math.PI+90;r=e.shiftKey?Math.round(r/45)*45:Math.round(r*10)/10;r=((r+180)%360+360)%360-180;if(r)n.rot=r;else delete n.rot;drawSoon()}}
else if(drag.t==="rs"){const n=N(drag.id),p=pt(e);if(n){const px=p[0]-drag.ax,py=p[1]-drag.ay,cs=Math.cos(drag.th),sn=Math.sin(drag.th),dx2=drag.ux*(px*cs+py*sn),dy2=drag.uy*(-px*sn+py*cs),w=Math.min(8000,Math.max(24,dx2,dy2*drag.asp));n.w=w;const hh=imgH(n),vx=drag.ux*w/2,vy=drag.uy*hh/2;n.x=drag.ax+vx*cs-vy*sn;n.y=drag.ay+vx*sn+vy*cs;moveDraw(new Set([drag.id]))}}
else if(drag.t==="cr"){const n=N(drag.id),p=pt(e);if(n){const{c,nw,nh,sc,mode}=drag,fx=(p[0]-drag.w0[0])/(nw*sc),fy=(p[1]-drag.w0[1])/(nh*sc),mn=.05,cl=(v,a,b)=>Math.max(a,Math.min(b,v));let cx=c.x,cy=c.y,cw=c.w,ch=c.h;
if(mode==="move"){cx=cl(c.x+fx,0,1-c.w);cy=cl(c.y+fy,0,1-c.h)}else{if(mode.includes("w")){cx=cl(c.x+fx,0,c.x+c.w-mn);cw=c.x+c.w-cx}if(mode.includes("e"))cw=cl(c.w+fx,mn,1-c.x);if(mode.includes("n")){cy=cl(c.y+fy,0,c.y+c.h-mn);ch=c.y+c.h-cy}if(mode.includes("s"))ch=cl(c.h+fy,mn,1-c.y)}
n.cx=cx;n.cy=cy;n.cw=cw;n.ch=ch;n.w=cw*nw*sc;const hh=ch*nh*sc;n.x=drag.ox+cx*nw*sc+n.w/2;n.y=drag.oy+cy*nh*sc+hh/2;drawSoon()}}
else if(drag.t==="pin"){const l=S.d.links.find(x=>x.id===drag.lid),a=l&&N(l.from),b=l&&N(l.to),pn=l&&l.pins&&l.pins[drag.i],p=pt(e);if(pn&&a&&b){if(e.shiftKey){p[0]=Math.round(p[0]/10)*10;p[1]=Math.round(p[1]/10)*10}if(pn.lk){pn.x=Math.round(p[0]*100)/100;pn.y=Math.round(p[1]*100)/100}else Object.assign(pn,pinRel(a,b,p[0],p[1]));drawSoon()}}
else if(drag.t==="p"){S.vx=drag.vx+dx;S.vy=drag.vy+dy;viewChanged()}
else if(drag.t==="b"||drag.t==="wb"||drag.t==="gb"){const p=pt(e);S.box={x0:drag.w0[0],y0:drag.w0[1],x1:p[0],y1:p[1]};ovUpdate()}});
cv.addEventListener("pointerup",e=>{if(!drag)return;const d=drag;drag=null;S.dropG=null;cv.style.cursor="";
if(d.t==="pin"||d.t==="rot"){if(d.moved)save();render()}
else if(d.t==="c"){S.tmp=null;S.cf=null;if(d.moved)connect(d.id,e);else if(!d.hd){const set=new Set(S.ms);if(S.sel)set.add(S.sel);set.has(d.id)?set.delete(d.id):set.add(d.id);setSel(set);render()}}
else if(d.t==="n"){if(d.dup&&!d.moved)undup(d);else if(!d.moved){pick(d.id);const now=Date.now();if(lastTap.id===d.id&&now-lastTap.t<450&&!S.mode){lastTap={id:null,t:0};editNode(d.id)}else lastTap={id:d.id,t:now}}else{joinGroups([...d.init.keys()]);save();draw()}}
else if(d.t==="g"){if(d.dupg&&!d.moved)undupGroup(d);else if(!d.moved){S.view="node";if(d.add){const st=new Set(gsel());st.has(d.id)?st.delete(d.id):st.add(d.id);setGroups(st)}else setGroups(new Set([d.id]));render();if(!d.add){const now=Date.now();if(lastTap.id==="g:"+d.id&&now-lastTap.t<450&&!S.mode){lastTap={id:null,t:0};renameGroup(d.id)}else lastTap={id:"g:"+d.id,t:now}}}else{if(d.ids.length===1)nestGroup(d.id);save();render()}}
else if(d.t==="gb"){const bx=S.box;S.box=null;if(d.moved&&bx)boxGroups(bx,d.shift);else if(!d.shift){setGroups(new Set());render()}else draw()}
else if(d.t==="rs"){if(d.moved)save();render()}
else if(d.t==="cr"){if(d.moved)save();else{const now=Date.now();if(lastTap.id==="cr:"+d.id&&now-lastTap.t<450){lastTap={id:null,t:0};S.crop=null;save()}else lastTap={id:"cr:"+d.id,t:now}}render()}
else if(d.t==="w"){save();render()}
else if(d.t==="l"){if(!d.moved){if(d.add){const cur=new Set(wsel());cur.has(d.id)?cur.delete(d.id):cur.add(d.id);setWires(cur)}else setWires(new Set([d.id]));render()}}
else if(d.t==="wb"){const bx=S.box;S.box=null;if(d.moved&&bx)boxWires(bx,d.shift);else if(!d.shift){setWires(new Set());render()}else draw()}
else if(d.t==="b"){const bx=S.box;S.box=null;if(d.moved&&bx)boxSel(bx,d.shift);else if(!d.shift){setSel(new Set());render()}else draw()}
else if(d.t==="p"&&!d.moved&&(e.pointerType==="touch"||d.clr)){setSel(new Set());render()}
else draw()});
cv.addEventListener("pointercancel",()=>{if(!drag)return;const d=drag;drag=null;S.dropG=null;S.tmp=null;S.cf=null;S.box=null;cv.style.cursor="";if(d.dup&&!d.moved)undup(d);else if(d.dupg&&!d.moved)undupGroup(d);else if(["n","g","rs","cr"].includes(d.t)&&d.moved)save();draw()});
cv.addEventListener("mousedown",e=>{if(e.button===1)e.preventDefault()});cv.addEventListener("auxclick",e=>e.preventDefault());
// Alt+drag: duplicate the node(s) (links between duplicated nodes are copied too) and drag the copies
function dupNodes(ids){const map={},prev={sel:S.sel,ms:new Set(S.ms)};
ids.forEach(i=>{const n=N(i);if(!n)return;const c=JSON.parse(JSON.stringify(n));c.id=uid();map[i]=c.id;S.d.nodes.push(c)});
const ls=S.d.links.filter(l=>map[l.from]&&map[l.to]).map(l=>({id:uid(),from:map[l.from],to:map[l.to],label:l.label,style:l.style,...(l.noArrow?{noArrow:true}:{}),...(l.fp?{fp:l.fp}:{}),...(l.tp?{tp:l.tp}:{}),...pinSp(l),...colSp(l)}));S.d.links.push(...ls);
const nids=ids.map(i=>map[i]).filter(Boolean);setSel(new Set(nids));render();return{map,ids:nids,prev}}
function undup(d){const set=new Set(d.dup.ids);S.d.nodes=S.d.nodes.filter(n=>!set.has(n.id));S.d.links=S.d.links.filter(l=>!set.has(l.from)&&!set.has(l.to));S.sel=d.dup.prev.sel;S.ms=d.dup.prev.ms;render()}
const gsel=()=>S.gl.size>1?[...S.gl]:(S.selG&&GR(S.selG)?[S.selG]:[]);
function setGroups(set){S.sel=null;S.ms=new Set();S.selL=null;S.wl=new Set();S.from=null;if(set.size===1){S.selG=[...set][0];S.gl=new Set()}else{S.selG=null;S.gl=set}}
function boxGroups(b,add){const x0=Math.min(b.x0,b.x1),x1=Math.max(b.x0,b.x1),y0=Math.min(b.y0,b.y1),y1=Math.max(b.y0,b.y1),win=b.x1>=b.x0,set=new Set(add?gsel():[]);
ixScope(()=>G().forEach(g=>{const bx=gbox(g);if(!bx)return;const l=bx.x,r=bx.x+bx.w,t=bx.y,bt=bx.y+bx.h;if(win?(l>=x0&&r<=x1&&t>=y0&&bt<=y1):(r>=x0&&l<=x1&&bt>=y0&&t<=y1))set.add(g.id)}));setGroups(set);render()}
const GPALX=PAL.concat(["#e86fa4","#b4d65a","#8d99a6","#e6eaee"]);
function groupsPanel(p){const L=gsel().map(GR).filter(Boolean),cm=f=>{const v=L.map(f);return v.every(x=>x===v[0])?v[0]:null},col=cm(g=>g.color||""),fl=cm(g=>g.fill==null?1:g.fill),ln=cm(g=>g.line||"dash"),ch=f=>{L.forEach(f);save();render()},lbl=t=>h("div",{cls:"mu",style:"font-size:11px;margin-bottom:6px"},t),
row=(...k)=>h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:12px"},...k),
seg=(t,opts,cur,set)=>[lbl(t+(cur==null?" (mixed)":"")),h("div",{style:"display:flex;gap:2px;flex-wrap:wrap;margin-bottom:12px"},opts.map(([k,l])=>h("button",{cls:cur===k?"on":"","aria-pressed":String(cur===k),on:{click:()=>ch(g=>set(g,k))}},l)))];
p.append(h("h3",null,L.length+" groups selected"),h("details",{open:S.ap?"":null,on:{toggle:e=>{S.ap=e.target.open}}},h("summary",null,"Appearance"),lbl("Color"+(col==null?" (mixed)":"")),
row(...GPALX.map(c=>h("button",{"aria-label":"Color "+c,title:c,style:"width:20px;height:20px;padding:0;border-radius:50%;background:"+c+";border:2px solid "+(col===c?"var(--tx)":"transparent"),on:{click:()=>ch(g=>{g.color=c})}})),
h("input",{type:"color",cls:"cs",value:col||"#5fd4c8",title:"Custom colour","aria-label":"Custom colour",style:"width:22px;height:22px;padding:0;background:none;cursor:pointer;border-radius:50%;border:2px solid "+(col&&!GPALX.includes(col)?"var(--tx)":"transparent"),on:{change:e=>ch(g=>{g.color=e.target.value})}}),h("button",{on:{click:()=>ch(g=>{g.color=""})}},"auto")),
...seg("Fill",[[0,"none"],[1,"light"],[2,"medium"],[3,"strong"]],fl,(g,k)=>{if(k===1)delete g.fill;else g.fill=k}),
...seg("Border",[["dash","dashed"],["solid","solid"],["none","none"]],ln,(g,k)=>{if(k==="dash")delete g.line;else g.line=k})),
h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;margin:4px 0"},h("button",{on:{click:()=>{setSel(new Set(L.flatMap(g=>gall(g).map(n=>n.id))));render()}}},"Select all inside"),h("button",{on:{click:()=>{L.map(g=>g.id).forEach(id=>ungroup(id))}}},"Ungroup")))}
function dupGroup(gid){const g=GR(gid),gs=[g,...gdesc(g)],nodes=gall(g),gmap={},nmap={};
gs.forEach(x=>{gmap[x.id]=uid()});
const ng=gs.map(x=>{const c=JSON.parse(JSON.stringify(x));c.id=gmap[x.id];if(x.id!==gid&&c.pid)c.pid=gmap[c.pid];return c});
const nn=nodes.map(n=>{const c=JSON.parse(JSON.stringify(n));c.id=uid();nmap[n.id]=c.id;if(c.gid)c.gid=gmap[c.gid];return c});
const ls=S.d.links.filter(l=>nmap[l.from]&&nmap[l.to]).map(l=>({id:uid(),from:nmap[l.from],to:nmap[l.to],label:l.label,style:l.style,...(l.noArrow?{noArrow:true}:{}),...(l.fp?{fp:l.fp}:{}),...(l.tp?{tp:l.tp}:{}),...pinSp(l),...colSp(l)}));
S.d.nodes.push(...nn);G().push(...ng);S.d.links.push(...ls);
return{gid:gmap[gid],nids:nn.map(n=>n.id),gids:ng.map(x=>x.id),lids:ls.map(l=>l.id)}}
function dupGroups(ids){const prev={sel:S.sel,ms:new Set(S.ms),selG:S.selG,gl:new Set(S.gl)},roots=ids.filter(id=>GR(id)&&!ids.some(o=>o!==id&&GR(o)&&gdesc(GR(o)).some(x=>x.id===id))),r={newIds:[],nids:[],gids:[],lids:[],prev};
roots.forEach(id=>{const d=dupGroup(id);r.newIds.push(d.gid);r.nids.push(...d.nids);r.gids.push(...d.gids);r.lids.push(...d.lids)});r.gid=r.newIds[0];setGroups(new Set(r.newIds));render();return r}
function undupGroup(d){const dg=d.dupg,ns=new Set(dg.nids),gs=new Set(dg.gids),ls=new Set(dg.lids);S.d.nodes=S.d.nodes.filter(n=>!ns.has(n.id));S.d.links=S.d.links.filter(l=>!ls.has(l.id)&&!ns.has(l.from)&&!ns.has(l.to));S.d.groups=G().filter(x=>!gs.has(x.id));S.sel=dg.prev.sel;S.ms=dg.prev.ms;S.selG=dg.prev.selG;S.gl=dg.prev.gl;render()}
function setSel(set){S.selL=null;S.selG=null;S.gl=new Set();S.from=null;if(set.size===1){S.sel=[...set][0];S.ms=new Set()}else{S.sel=null;S.ms=set}}
function boxSel(b,add){const x0=Math.min(b.x0,b.x1),x1=Math.max(b.x0,b.x1),y0=Math.min(b.y0,b.y1),y1=Math.max(b.y0,b.y1),win=b.x1>=b.x0;
const ids=S.d.nodes.filter(n=>allowKind(n)).filter(n=>{const[a,hh]=dim(n),l=n.x-a,r=n.x+a,t=n.y-hh,bt=n.y+hh;return win?(l>=x0&&r<=x1&&t>=y0&&bt<=y1):(r>=x0&&l<=x1&&bt>=y0&&t<=y1)}).map(n=>n.id);
setSel(new Set(add?[...S.ms,...(S.sel?[S.sel]:[]),...ids]:ids));render()}
async function delMulti(){const ids=new Set(S.ms),c=S.d.links.filter(l=>ids.has(l.from)||ids.has(l.to)).length;if(!await ask("Delete "+ids.size+" nodes and their "+c+" link(s)?",{ok:"Delete",danger:true}))return;
S.d.nodes=S.d.nodes.filter(n=>!ids.has(n.id));S.d.links=S.d.links.filter(l=>!ids.has(l.from)&&!ids.has(l.to));S.ms=new Set();S.sel=null;save();render()}
let PTAB="props";
function multiPanel(p){const gin=h("input",{placeholder:"Group name (optional)","aria-label":"Group name",on:{keydown:e=>{if(e.key==="Enter")groupSel(gin.value)}}}),gbtn=[...S.ms].some(id=>(N(id)||{}).gid)?h("button",{on:{click:ungroupSel}},"Remove from group"):null;const ms=h("select",{"aria-label":"Line style"},lsOpts("solid")),apply=all=>{let c=0;S.d.links.forEach(l=>{if(all?(S.ms.has(l.from)||S.ms.has(l.to)):(S.ms.has(l.from)&&S.ms.has(l.to))){l.style=ms.value;c++}});save();draw();note(c+" link(s) set to "+ms.value)};const asel=h("select",{"aria-label":"Arrowhead"},h("option",{value:"show"},"Arrowhead shown"),h("option",{value:"hide"},"Arrowhead hidden")),applyA=all=>{let c=0;S.d.links.forEach(l=>{if(all?(S.ms.has(l.from)||S.ms.has(l.to)):(S.ms.has(l.from)&&S.ms.has(l.to))){if(asel.value==="hide")l.noArrow=true;else delete l.noArrow;c++}});save();draw();note(c+" link(s): arrowhead "+(asel.value==="hide"?"hidden":"shown"))};
const extra=multiEdit();const ims0=[...S.ms].map(N).filter(Boolean),hasN=ims0.some(n=>!n.kind),onlyImg=ims0.length>0&&ims0.every(n=>n.kind==="image");const setTab=(k,f)=>{PTAB=k;panel();if(f){const b=$("pn").querySelector('[role=tab][aria-selected=true]');if(b)b.focus()}},
tabs=h("div",{cls:"ptabs",role:"tablist","aria-label":"Selection panel",on:{keydown:e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();setTab(PTAB==="props"?"sel":"props",true)}}}},[["props","Properties"],["sel","Selection ("+ims0.length+")"]].map(([k,l])=>h("button",{role:"tab","aria-selected":String(PTAB===k),tabindex:PTAB===k?"0":"-1",cls:PTAB===k?"on":"",on:{click:()=>setTab(k,true)}},l)));
if(PTAB==="sel"){const kc=(f,w)=>{const c=ims0.filter(f).length;return c?c+" "+w+(c===1?"":"s"):null},tag=n=>n.kind==="image"?"Image":n.kind==="note"?"Note":n.type||"",lab=n=>strip(n.name||"").split("\n")[0]||(n.kind==="image"?"Image":n.kind==="note"?"Note":"Untitled"),CAP=500;
p.append(tabs,h("div",{cls:"mu",style:"margin-bottom:8px"},[kc(n=>!n.kind,"node"),kc(n=>n.kind==="note","note"),kc(n=>n.kind==="image","image")].filter(Boolean).join(" · ")),
...ims0.slice(0,CAP).map(n=>h("div",{cls:"srow"},h("button",{cls:"nm",title:"Select only this",on:{click:()=>{setSel(new Set([n.id]));render()}}},lab(n)),h("span",{cls:"mu tg"},tag(n)),h("button",{"aria-label":"Remove from selection",title:"Remove from selection",style:"padding:2px 7px",on:{click:()=>{const s2=new Set(S.ms);s2.delete(n.id);setSel(s2);render()}}},"×"))),
...(ims0.length>CAP?[h("div",{cls:"mu"},"+ "+(ims0.length-CAP)+" more")]:[]),
h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;margin-top:12px"},h("button",{on:{click:openSelFilter}},"Filter selection…"),h("button",{on:{click:()=>{S.ms=new Set();render()}}},"Clear selection")));return}
p.append(tabs,
...extra,h("h3",null,"Group"),h("div",{cls:"kv"},gin,h("button",{cls:"on",on:{click:()=>groupSel(gin.value)}},"Group")),...(gbtn?[gbtn]:[]),...(hasN?[h("h3",null,"Set line style"),h("div",{cls:"kv"},ms),h("div",{style:"display:flex;gap:4px;flex-wrap:wrap;margin-bottom:12px"},h("button",{cls:"on",on:{click:()=>apply(false)}},"Links between selected"),h("button",{on:{click:()=>apply(true)}},"All links touching selected")),h("h3",null,"Set arrowhead"),h("div",{cls:"kv"},asel),h("div",{style:"display:flex;gap:4px;flex-wrap:wrap;margin-bottom:12px"},h("button",{cls:"on",on:{click:()=>applyA(false)}},"Links between selected"),h("button",{on:{click:()=>applyA(true)}},"All links touching selected")),h("h3",null,"Flip direction"),h("div",{style:"display:flex;gap:4px;flex-wrap:wrap;margin-bottom:12px"},h("button",{cls:"on",on:{click:()=>flipLinks(S.d.links.filter(l=>S.ms.has(l.from)&&S.ms.has(l.to)).map(l=>l.id))}},"Links between selected"),h("button",{on:{click:()=>flipLinks(S.d.links.filter(l=>S.ms.has(l.from)||S.ms.has(l.to)).map(l=>l.id))}},"All links touching selected"))]:[]),h("p",{cls:"mu"},"Drag any selected node to move them together. Press Delete to remove them. Shift+click toggles a node."),
h("button",{cls:"dg",on:{click:delMulti}},"Delete selected")," ",h("button",{on:{click:()=>{S.ms=new Set();render()}}},"Clear selection"))}
function setType(ns,v){const set=new Set(ns.map(n=>n.id)),all=S.d.nodes.filter(n=>!n.kind),exists=all.some(n=>!set.has(n.id)&&n.type===v),gone=[...new Set(ns.map(n=>n.type))].filter(t=>t!==v&&all.every(n=>n.type!==t||set.has(n.id)));
if(!exists&&gone.length){const t0=gone[0],ord=typeList(),m=S.d.tcol=S.d.tcol||{};if(tcOf(t0))m[v]=m[t0];S.d.torder=ord.map(x=>x===t0?v:x).filter((x,i,a)=>a.indexOf(x)===i)}
ns.forEach(n=>{n.type=v})}
function noteCtl(ns){const ch=f=>{ns.forEach(f);save();render()},same=f=>{const v=ns.map(f);return v.every(x=>x===v[0])?v[0]:null};
const fs=same(n=>nfs(n)),ta=same(n=>n.ta||"l"),col=same(n=>n.color||""),ff=same(n=>n.ff||"sans"),lbl=t=>h("div",{cls:"mu",style:"font-size:11px;margin-bottom:6px"},t),
row=(...k)=>h("div",{style:"display:flex;gap:2px;flex-wrap:wrap;align-items:center;margin-bottom:12px"},...k),
tog=(key,txt,st,tip)=>{const cur=same(n=>!!n[key]);return h("button",{cls:cur===true?"on":"",title:tip,"aria-label":tip,"aria-pressed":String(cur===true),style:st,on:{click:()=>ch(n=>{if(cur===true)delete n[key];else n[key]=true})}},txt)},
sz=h("input",{type:"number",min:"8",max:"200",step:"1",value:fs==null?"":String(fs),placeholder:fs==null?"mixed":"","aria-label":"Font size",style:"width:64px",on:{change:e=>{const v=Math.max(8,Math.min(200,Math.round(+e.target.value)||14));ch(n=>{n.fs=v})}}});
const AL=[["l","Align left","M3 4h10M3 8h6M3 12h8"],["c","Align center","M3 4h10M5 8h6M4 12h8"],["r","Align right","M3 4h10M7 8h6M5 12h8"]];
return[lbl("Size"),row(h("button",{title:"Smaller",on:{click:()=>ch(n=>{n.fs=Math.max(8,nfs(n)-2)})}},"−"),sz,h("button",{title:"Larger",on:{click:()=>ch(n=>{n.fs=Math.min(200,nfs(n)+2)})}},"+")),
lbl("Align"),row(...AL.map(([k,t,d])=>h("button",{cls:ta===k?"on":"",title:t,"aria-label":t,"aria-pressed":String(ta===k),on:{click:()=>ch(n=>{if(k==="l")delete n.ta;else n.ta=k})}},tIcon(d)))),
lbl("Style"),row(tog("fb","B","font-weight:700","Bold"),tog("fi","I","font-style:italic","Italic"),tog("fu","U","text-decoration:underline","Underline")),
lbl("Font"),row(...[["sans","Sans"],["serif","Serif"],["mono","Mono"]].map(([k,t])=>h("button",{cls:ff===k?"on":"","aria-pressed":String(ff===k),on:{click:()=>ch(n=>{if(k==="sans")delete n.ff;else n.ff=k})}},t))),
lbl("Color"+(col==null?" (mixed)":"")),row(...PAL.map(c=>h("button",{"aria-label":"Color "+c,title:c,style:"width:20px;height:20px;padding:0;border-radius:50%;margin-right:4px;background:"+c+";border:2px solid "+(col===c?"var(--tx)":"transparent"),on:{click:()=>ch(n=>{n.color=c})}})),
h("input",{type:"color",cls:"cs",value:col||"#d3d9df",title:"Custom colour","aria-label":"Custom colour",style:"width:22px;height:22px;padding:0;background:none;cursor:pointer;border-radius:50%;margin-right:4px;border:2px solid "+(col&&!PAL.includes(col)?"var(--tx)":"transparent"),on:{change:e=>ch(n=>{n.color=e.target.value})}}),
h("button",{cls:col===""?"on":"",title:"Default text colour",on:{click:()=>ch(n=>{n.color=""})}},"auto")),
...cardCtl(ns,ch,same,lbl,row)]}
const CARDS=["#f6d860","#f3a96b","#ef8f8f","#9bd7a1","#8fcaf0","#c4a8ea","#e9edf1","#2b323a"];
function cardCtl(ns,ch,same,lbl,row){const cd=same(n=>!!n.card),bg=same(n=>n.bg||""),bd=same(n=>n.bd==="none"?"none":"line"),rd=same(n=>n.rd==null?8:+n.rd),ba=same(n=>n.ba==null?1:+n.ba),
sw=c=>h("button",{"aria-label":"Card color "+c,title:c,style:"width:20px;height:20px;padding:0;border-radius:50%;margin-right:4px;background:"+c+";border:2px solid "+(bg===c&&cd?"var(--tx)":"transparent"),on:{click:()=>ch(n=>{n.card=true;n.bg=c})}}),
seg=(arr,cur,set)=>row(...arr.map(([k,t])=>h("button",{cls:cur===k?"on":"","aria-pressed":String(cur===k),on:{click:()=>ch(n=>set(n,k))}},t)));
return[lbl("Card / background"),row(h("button",{cls:cd===false?"on":"","aria-pressed":String(cd===false),on:{click:()=>ch(n=>{delete n.card})}},"None"),h("button",{cls:cd===true?"on":"","aria-pressed":String(cd===true),on:{click:()=>ch(n=>{n.card=true})}},"Card")),
...(cd!==false?[lbl("Card color"+(bg==null?" (mixed)":"")),row(...CARDS.map(sw),h("input",{type:"color",cls:"cs",value:bg||"#1e2328",title:"Custom card colour","aria-label":"Custom card colour",style:"width:22px;height:22px;padding:0;background:none;cursor:pointer;border-radius:50%;margin-right:4px;border:2px solid "+(bg&&!CARDS.includes(bg)&&cd?"var(--tx)":"transparent"),on:{change:e=>ch(n=>{n.card=true;n.bg=e.target.value})}}),h("button",{cls:cd&&bg===""?"on":"",title:"Same as nodes",on:{click:()=>ch(n=>{n.card=true;n.bg=""})}},"auto")),
lbl("Border"),seg([["line","On"],["none","Off"]],bd,(n,k)=>{if(k==="none")n.bd="none";else delete n.bd}),
lbl("Corners"),seg([[0,"Sharp"],[8,"Soft"],[20,"Round"]],rd,(n,k)=>{if(k===8)delete n.rd;else n.rd=k}),
lbl("Opacity"),row(h("input",{type:"range",min:"10",max:"100",step:"5",value:String(Math.round((ba==null?1:ba)*100)),"aria-label":"Card opacity",style:"width:140px",on:{change:e=>{const v=+e.target.value/100;ch(n=>{if(v>=1)delete n.ba;else n.ba=v})}}}))]:[])]}
function notePanel(p,n){const gs=G(),gsel=h("select",{"aria-label":"Group",on:{change:e=>{const v=e.target.value;if(v)n.gid=v;else delete n.gid;save();render()}}},h("option",{value:""},"(none)"),gs.map(g=>h("option",{value:g.id,selected:g.id===n.gid},g.name||"Untitled group")));
p.append(h("h3",null,"Text note"),h("p",{cls:"mu",style:"font-size:11px;margin:0 0 12px"},"Double-click the note to edit its text."),...noteCtl([n]),h("label",null,"Group",gsel),...(n.gid&&GR(n.gid)?[h("div",{style:"margin:-4px 0 12px"},h("button",{on:{click:ungroupSel}},"Remove from group"))]:[]))}
