"use strict";
// groups: node.gid -> S.d.groups[{id,name,color}]
const hx6=c=>c.length===4?"#"+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c,lum=h=>{h=hx6(h);const v=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]},
mixHex=(a,b,t)=>{a=hx6(a);b=hx6(b);return"#"+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*t+parseInt(b.substr(i,2),16)*(1-t)).toString(16).padStart(2,"0")).join("")},
cr=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05),
ink=bg=>{const L=lum(bg);return cr(L,lum(T.nt))>=4.5?T.nt:cr(L,0)>cr(L,1)?"#000":"#fff"};
const GH=22,GP=16,G=()=>S.d.groups||(S.d.groups=[]),GR=id=>{const a=G();if(!GM||GM.a!==a||GM.n!==a.length)GM={a,n:a.length,m:new Map(a.map(x=>[x.id,x]))};const x=GM.m.get(id);return x&&x.id===id?x:undefined},gmem=g=>IX?(IX.m.get(g.id)||[]):S.d.nodes.filter(n=>n.gid===g.id),gcol=g=>g.color||typeCol(g.id);
const gkids=g=>IX?(IX.k.get(g.id)||[]):G().filter(k=>k.pid===g.id),gdesc=g=>{const o=[],seen=new Set([g.id]),st=[g];while(st.length){const c=st.pop();gkids(c).forEach(k=>{if(!seen.has(k.id)){seen.add(k.id);o.push(k);st.push(k)}})}return o},gall=g=>{if(IX)return[g,...gdesc(g)].flatMap(x=>IX.m.get(x.id)||[]);const ids=new Set([g.id,...gdesc(g).map(k=>k.id)]);return S.d.nodes.filter(n=>ids.has(n.gid))},
ixScope=f=>{if(IX)return f();const m=new Map,k=new Map;S.d.nodes.forEach(n=>{if(n.gid){const a=m.get(n.gid);a?a.push(n):m.set(n.gid,[n])}});G().forEach(g=>{if(g.pid){const a=k.get(g.pid);a?a.push(g):k.set(g.pid,[g])}});IX={m,k,bx:new Map};try{return f()}finally{IX=null}},gdepth=g=>{let k=0,c=g;while(c&&c.pid&&k<50){c=GR(c.pid);k++}return k};
// clean group tree: drop dangling/cyclic parents and groups with nothing inside (nodes or nested groups)
function gfix(gs,ns){const by=new Map(gs.map(g=>[g.id,g]));
gs.forEach(g=>{if(g.pid!=null&&(g.pid===g.id||!by.has(g.pid)))delete g.pid});
gs.forEach(g=>{let c=g,k=0;while(c&&c.pid&&k<=gs.length){c=by.get(c.pid);k++}if(c&&c.pid)delete g.pid});
const keep=new Set;ns.forEach(n=>{let c=by.get(n.gid),k=0;while(c&&!keep.has(c.id)&&k++<=gs.length){keep.add(c.id);c=c.pid?by.get(c.pid):null}});
return gs.filter(g=>keep.has(g.id))}
function ensureTC(d){const m=d.tcol=d.tcol||{},u=new Set(d.nodes.filter(n=>!n.kind).map(n=>n.type));d.nodes.forEach(n=>{if(n.kind)return;if(!(Object.prototype.hasOwnProperty.call(m,n.type)&&/^#[0-9a-f]{6}$/i.test(m[n.type])))m[n.type]=autoCol(n.type)});Object.keys(m).forEach(k=>{if(!u.has(k))delete m[k]})}
function prune(){ensureTC(S.d);if(!S.d.groups)return;S.d.groups=gfix(S.d.groups,S.d.nodes)}
function gbox(g,seen){if(IX&&IX.bx.has(g.id))return IX.bx.get(g.id);seen=seen||new Set;if(seen.has(g.id))return null;seen.add(g.id);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,any=false;
gmem(g).filter(n=>!S.exp||S.exp.nodes.has(n.id)).forEach(n=>{const[a,b]=dim(n);x0=Math.min(x0,n.x-a);x1=Math.max(x1,n.x+a);y0=Math.min(y0,n.y-b);y1=Math.max(y1,n.y+b);any=true});
gkids(g).filter(k=>!S.exp||S.exp.groups.has(k.id)).forEach(k=>{const c=gbox(k,seen);if(c){x0=Math.min(x0,c.x);x1=Math.max(x1,c.x+c.w);y0=Math.min(y0,c.y);y1=Math.max(y1,c.y+c.h);any=true}});
seen.delete(g.id);const res=any?{x:x0-GP,y:y0-GP-GH,w:x1-x0+2*GP,h:y1-y0+2*GP+GH}:null;if(IX)IX.bx.set(g.id,res);return res}
function groupSel(name){name=typeof name==="string"?name.trim():"";const ids=S.sel?[S.sel]:[...S.ms];if(!ids.length)return;
const ex=new Set(G().map(g=>g.name));let k=G().length+1;while(ex.has("Group "+k))k++;
const g={id:uid(),name:name||"Group "+k,color:""};G().push(g);{const og=new Set(ids.map(i=>(N(i)||{}).gid));if(og.size===1){const o=[...og][0];if(o&&GR(o))g.pid=o}}ids.forEach(i=>{const n=N(i);if(n)n.gid=g.id});
S.sel=null;S.ms=new Set();S.selL=null;S.from=null;S.view="node";S.selG=g.id;save();render();if(!name){const i=$("gname");if(i){i.focus();i.select()}}}
// dropping a dragged node inside another group's box adds it to that group (smallest box wins)
const gAnc=id=>{const o=new Set;let c=id&&GR(id),k=0;while(c&&!o.has(c.id)&&k++<60){o.add(c.id);c=c.pid?GR(c.pid):null}return o};
function dropTarget(n){return n?ixScope(()=>dropTarget0(n)):null}
function dropTarget0(n){const anc=gAnc(n.gid);let best=null,ba=1e18;G().forEach(g=>{if(anc.has(g.id))return;const b=gbox(g);if(b&&n.x>=b.x&&n.x<=b.x+b.w&&n.y>=b.y&&n.y<=b.y+b.h&&b.w*b.h<ba){ba=b.w*b.h;best=g.id}});return best}
function dropGroupTarget(g){return ixScope(()=>dropGroupTarget0(g))}
function dropGroupTarget0(g){const gb=gbox(g);if(!gb)return null;const cx=gb.x+gb.w/2,cy=gb.y+gb.h/2,bad=new Set([g.id,...gdesc(g).map(k=>k.id),...gAnc(g.pid)]);let best=null,ba=1e18;G().forEach(t=>{if(bad.has(t.id))return;const b=gbox(t);if(b&&b.w*b.h>gb.w*gb.h&&cx>=b.x&&cx<=b.x+b.w&&cy>=b.y&&cy<=b.y+b.h&&b.w*b.h<ba){ba=b.w*b.h;best=t.id}});return best===g.pid?null:best}
function nestGroup(id){const g=GR(id),t=g&&dropGroupTarget(g);if(t){g.pid=t;note("Group moved inside ‘"+(GR(t).name||"Untitled group")+"’")}}
function joinGroups(ids){const m=ids.map(i=>{const n=N(i);return[n,n&&dropTarget(n)]}).filter(x=>x[1]);m.forEach(x=>{x[0].gid=x[1]});if(m.length)note(m.length>1?m.length+" nodes added to groups":"Added to group '"+(GR(m[0][1]).name||"Untitled group")+"'")}
function ungroup(gid){const pg=(GR(gid)||{}).pid,ids=S.d.nodes.filter(n=>n.gid===gid).map(n=>n.id);S.d.nodes.forEach(n=>{if(n.gid===gid){if(pg)n.gid=pg;else delete n.gid}});G().forEach(k=>{if(k.pid===gid){if(pg)k.pid=pg;else delete k.pid}});S.d.groups=G().filter(g=>g.id!==gid);setSel(new Set(ids));save();render();note(pg?"Group removed · contents moved up one level":"Group removed · nodes kept")}
function ungroupSel(){if(S.gl.size>1){gsel().forEach(id=>ungroup(id));return}if(S.selG&&GR(S.selG)){ungroup(S.selG);return}const ids=S.sel?[S.sel]:[...S.ms];let c=0;ids.forEach(i=>{const n=N(i);if(n&&n.gid){delete n.gid;c++}});if(c){save();render();note("Removed from group")}}
