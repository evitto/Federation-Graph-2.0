"use strict";
// pan / zoom: just move the existing drawing; rebuild only when new content scrolls into view or the detail level changes
function viewChanged(){applyView();const X=DX;if(!X||X.key!==lodKey()||X.nocull!==!!S.nocull){drawSoon();return}if(X.cull){const R=cv.getBoundingClientRect(),k=S.k;if(-S.vx/k<X.vw.x0||-S.vy/k<X.vw.y0||(R.width-S.vx)/k>X.vw.x1||(R.height-S.vy)/k>X.vw.y1)drawSoon()}}
function mkCtx(){const q=S.q.toLowerCase(),SS=new Set(S.sel?[S.sel]:S.ms),X={q,SS,foc:SS.size?new Set([...SS].flatMap(i=>[...nb(i)])):null,W:SS.size?new Set:(S.wl.size>1?S.wl:new Set(S.selL?[S.selL]:[])),ge:new Map,le:new Map,ne:new Map,grp:linkGroups(),nocull:!!S.nocull,key:lodKey()};
X.hit=n=>!q||(n.name+" "+n.type+" "+n.props.map(p=>p.join(" ")).join(" ")).toLowerCase().includes(q);
const R=cv.getBoundingClientRect();X.cull=!S.nocull&&!S.exp&&R.width>0&&R.height>0;X.lod=S.nocull||S.exp?0:S.k<.2?2:S.k<.45?1:0;X.hitL=X.lod<1&&(S.st==="all"||S.st==="wire");
if(X.cull){const k=S.k,mx=R.width*.5/k,my=R.height*.5/k;X.vw={x0:-S.vx/k-mx,y0:-S.vy/k-my,x1:(R.width-S.vx)/k+mx,y1:(R.height-S.vy)/k+my}}
X.vis=(x0,y0,x1,y1)=>!X.cull||(x1>=X.vw.x0&&x0<=X.vw.x1&&y1>=X.vw.y0&&y0<=X.vw.y1);return X}
function bGroup(g,X){if(S.exp&&!S.exp.groups.has(g.id))return null;const bx=gbox(g);if(!bx||!X.vis(bx.x,bx.y,bx.x+bx.w,bx.y+bx.h))return null;
const c=gcol(g),sg=S.selG===g.id||S.gl.has(g.id)||S.dropG===g.id,lv=g.fill==null?1:g.fill,bo=[0,.06,.13,.22][lv]||0,ho=[.08,.17,.3,.45][lv]||.17,ln=g.line||"dash",on=(!X.foc||gall(g).some(n=>X.foc.has(n.id)))&&(!S.expHl||S.expHl.groups.has(g.id)||gall(g).some(n=>S.expHl.nodes.has(n.id))),gg=s("g",{"data-group":g.id,opacity:on?1:(S.expHl?.3:.25)}),full=g.name||"Untitled group",mx=Math.max(4,Math.floor((bx.w-24)/6.6)),nm=full.length>mx?full.slice(0,mx-1)+"…":full;
gg.append(s("rect",Object.assign({x:bx.x,y:bx.y,width:bx.w,height:bx.h,rx:12,fill:c,"fill-opacity":sg?bo+.04:bo,stroke:c,"stroke-opacity":sg?.9:ln==="none"?0:.45,"stroke-width":sg?2:1,style:"pointer-events:none"},ln==="solid"?null:{"stroke-dasharray":"6 4"})),
s("rect",{x:bx.x,y:bx.y,width:bx.w,height:GH,rx:9,fill:c,"fill-opacity":sg?ho+.13:ho,style:"cursor:grab"}));
if(X.lod<2)gg.append(s("text",{x:bx.x+12,y:bx.y+GH/2+4,"font-size":11,"font-weight":600,fill:ink(mixHex(c,T.bg,sg?ho+.13:ho)),style:"pointer-events:none"},nm));return gg}
function bLink(l,X){const a=N(l.from),b=N(l.to);if(!a||!b)return null;if(S.exp&&!S.exp.links.has(l.id))return null;
if(X.cull){const[aw,ah]=dim(a),[bw,bh]=dim(b),m=140;if(!X.vis(Math.min(a.x-aw,b.x-bw)-m,Math.min(a.y-ah,b.y-bh)-m,Math.max(a.x+aw,b.x+bw)+m,Math.max(a.y+ah,b.y+bh)+m))return null}
const{foc,SS,W}=X,gr=X.grp.get(gk2(l))||[l],on=(!foc||(S.reach&&S.reach!=="direct"?foc.has(l.from)&&foc.has(l.to):SS.has(l.from)||SS.has(l.to)))&&(!S.expHl||S.expHl.links.has(l.id)),gm=geo(a,b,gr.length>1?(gr.indexOf(l)-(gr.length-1)/2)*24:0,l.noArrow,l),col=W.has(l.id)?"#e8b04a":on&&foc?T.ac:(lcol(l)||T.ln),g=s("g",{opacity:on?1:(S.expHl?.22:.1)});
g.append(s(gm.t,Object.assign({},gm.a,{fill:"none",stroke:col,"stroke-width":W.has(l.id)?2.5:1.2},l.noArrow||X.lod>=2?null:{"marker-end":"url(#"+arId(lcol(l))+")"},DASH[l.style]?{"stroke-dasharray":DASH[l.style]}:null)));
if(X.hitL)g.append(s(gm.t,Object.assign({},gm.a,{fill:"none","data-link":l.id,stroke:"transparent","stroke-width":14,style:"cursor:"+(S.brush?"crosshair":"pointer")})));
if(l.label&&(S.k>=.9||W.has(l.id)||(foc&&on)))g.append(s("text",{x:gm.mx,y:gm.my-5,"text-anchor":"middle","font-size":11,fill:lcol(l)||T.lt,style:"paint-order:stroke;stroke:"+T.bg+";stroke-width:4px;stroke-linejoin:round"},l.label));return g}
function bNode(n,X){if(S.exp&&!S.exp.nodes.has(n.id))return null;const[a,b]=dim(n);if(!X.vis(n.x-a,n.y-b,n.x+a,n.y+b))return null;
const{foc,hit}=X,on=(!foc||foc.has(n.id))&&hit(n)&&(!S.expHl||S.expHl.nodes.has(n.id)),sel=S.sel===n.id||S.ms.has(n.id)||!!(S.expHl&&S.expHl.mark.has(n.id)),src=S.from===n.id,simple=X.lod>0&&!n.kind&&!sel&&!src,g=s("g",simple?{"data-id":n.id,opacity:on?1:(S.expHl?.28:.15),style:"cursor:pointer","data-kind":"node"}:{"data-id":n.id,opacity:on?1:(S.expHl?.28:.15),style:"cursor:pointer",tabindex:0,role:"button","data-kind":n.kind||"node","aria-label":n.name+", "+(n.kind||n.type)});
if(n.kind==="note"){noteDraw(g,n,a,b,sel);if(S.ports&&X.lod<2)portMarks(g,n,sel&&!S.expHl);return g}
if(n.kind==="image"){const[ia,ib]=idim(n);imgDraw(g,n,ia,ib,sel);return g}
if(simple){g.append(s("rect",{x:n.x-a,y:n.y-b,width:2*a,height:2*b,rx:9,fill:n.nbg||T.nd,stroke:colOf(n),"stroke-width":2}));return g}
g.append(s("rect",{x:n.x-a,y:n.y-b,width:2*a,height:2*b,rx:9,fill:n.nbg||T.nd,stroke:sel?T.sel:src?"#e8b04a":T.ns,"stroke-width":sel||src?2:1}),markEl(markOf(n),n.x-a+14,n.nbp==="m"?n.y:n.nbp==="b"?n.y+b-17:n.y-b+17,colOf(n)),
S.ed===n.id?document.createComment(""):lab(n,a));if(S.ports&&X.lod<2)portMarks(g,n,sel&&!S.expHl);if(S.sel===n.id&&!S.mode)g.append(s("circle",{cx:n.x+a,cy:n.y,r:6,fill:T.ac,stroke:T.bg,"stroke-width":2,"data-handle":n.id,style:"cursor:crosshair"}));return g}
const tmpEl=()=>{const f=N(S.cf);if(!f||!S.tmp)return null;const q=edge(f,S.tmp[0],S.tmp[1],0);return s("line",{x1:q[0],y1:q[1],x2:S.tmp[0],y2:S.tmp[1],stroke:T.ac,"stroke-width":1.5,"stroke-dasharray":"5 4",style:"pointer-events:none"})};
const boxEl=()=>{const b=S.box,win=b.x1>=b.x0,c=win?T.ac:"#7ed67e";return s("rect",{x:Math.min(b.x0,b.x1),y:Math.min(b.y0,b.y1),width:Math.abs(b.x1-b.x0),height:Math.abs(b.y1-b.y0),fill:c,"fill-opacity":.1,stroke:c,"stroke-width":1/S.k,"stroke-dasharray":win?"none":(5/S.k)+" "+(4/S.k),style:"pointer-events:none"})};
// marquee / connect preview: update just that one element while dragging
function ovUpdate(){const sync=(key,make,on)=>{const old=OV[key];if(!on){if(old){old.remove();OV[key]=null}return}const el=make();if(!el)return;if(old&&old.isConnected)old.replaceWith(el);else vp.append(el);OV[key]=el};sync("tmp",tmpEl,!!(S.tmp&&S.cf));sync("box",boxEl,!!S.box)}
// dragging nodes/groups: rebuild only the moved nodes, their wires and the group frames around them
function patchMoved(ids){const X=DX;if(!X||ids.size>150||S.exp)return false;buildPorts();return ixScope(()=>{
if(!X.adj){X.adj=new Map;S.d.links.forEach(l=>{[l.from,l.to].forEach(i=>{let a=X.adj.get(i);if(!a){a=[];X.adj.set(i,a)}a.push(l)})})}
const ls=new Set,gs=new Set,nodes=[];ids.forEach(id=>{const n=N(id);if(!n)return;nodes.push(n);(X.adj.get(id)||[]).forEach(l=>ls.add(l));let g=GR(n.gid),k=0;while(g&&k++<60){gs.add(g.id);g=g.pid?GR(g.pid):null}});
if(S.dropG)gs.add(S.dropG);if(X.prevDrop&&X.prevDrop!==S.dropG)gs.add(X.prevDrop);X.prevDrop=S.dropG;
const swap=(map,id,el,keep,lay)=>{const old=map.get(id),ae=document.activeElement;if(old&&old.isConnected){if(el){const had=ae&&old.contains(ae);old.replaceWith(el);if(had)try{el.focus({preventScroll:true})}catch(e){}}else old.remove()}else if(el&&keep)(lay||vp).append(el);if(el)map.set(id,el);else map.delete(id)};
gs.forEach(id=>{const g=GR(id);if(g)swap(X.ge,id,bGroup(g,X),false,LY.o)});ls.forEach(l=>swap(X.le,l.id,bLink(l,X),true,LY.w));nodes.forEach(n=>swap(X.ne,n.id,bNode(n,X),true,nlay(n)));return true})}
function moveDraw(ids){if(!patchMoved(ids))drawSoon()}
function draw(){if(rq){cancelAnimationFrame(rq);rq=0}ixScope(draw0);if(S.mm)mmDraw()}
let LY=null;const nlay=n=>n.kind==="note"?LY.t:n.kind?LY.o:LY.n;
function draw0(){buildPorts();const ae=document.activeElement,fe=ae&&ae.closest&&vp.contains(ae)?ae.closest("[data-id]"):null,fid=fe?fe.dataset.id:null;vp.replaceChildren();applyView();
const X=mkCtx(),SS=X.SS;DX=X;OV.tmp=null;OV.box=null;
const dp=new Map(G().map(g=>[g.id,gdepth(g)]));// draw order, top to bottom: nodes, notes, wires, everything else (group frames, images)
LY={n:s("g",{}),t:s("g",{}),w:s("g",{}),o:s("g",{})};vp.append(LY.o,LY.w,LY.t,LY.n);
const putN=(n,L)=>{const el=bNode(n,X);if(el){L.append(el);X.ne.set(n.id,el)}};
S.d.nodes.forEach(n=>{if(!n.kind)putN(n,LY.n)});S.d.nodes.forEach(n=>{if(n.kind==="note")putN(n,LY.t)});
S.d.links.forEach(l=>{const el=bLink(l,X);if(el){LY.w.append(el);X.le.set(l.id,el)}});
G().slice().sort((a,b)=>dp.get(a.id)-dp.get(b.id)).forEach(g=>{const el=bGroup(g,X);if(el){LY.o.append(el);X.ge.set(g.id,el)}});
S.d.nodes.forEach(n=>{if(n.kind&&n.kind!=="note")putN(n,LY.o)});
if(S.curve&&!SS.size&&S.wl.size<2&&S.selL){const l=S.d.links.find(x=>x.id===S.selL),a=l&&N(l.from),b=l&&N(l.to);if(a&&b){const au=sgs(a,b),k=Math.max(S.k,.7),r=5/k,ng=s("g",{});[[a,"fp",l.fp||au[0],"leaves from"],[b,"tp",l.tp||au[1],"enters at"]].forEach(([n,key,eff,verb])=>["l","r","t","b"].forEach(sd=>{const q=portAt(n,sd,key==="fp"?"o":"i",null),on=sd===eff,at={fill:on?"#e8b04a":T.bg,stroke:"#e8b04a","stroke-width":1.5/k,"data-port":key+":"+sd,role:"button","aria-label":"Wire "+verb+" "+({l:"left",r:"right",t:"top",b:"bottom"})[sd]},e=key==="fp"?s("circle",Object.assign({cx:q[0],cy:q[1],r:on?r*1.2:r},at)):s("rect",Object.assign({x:q[0]-r,y:q[1]-r,width:2*r,height:2*r,rx:r*.35},at));e.append(s("title",{},"Wire "+verb+" "+({l:"left",r:"right",t:"top",b:"bottom"})[sd]));ng.append(e)}));vp.append(ng)}}
if(!SS.size&&S.wl.size<2&&S.selL){const l=S.d.links.find(x=>x.id===S.selL);if(l&&l.pins&&l.pins.length){const g=lgeo(l);if(g&&g.pp){const k=Math.max(S.k,.7),r=6/k,ng=s("g",{});g.pp.forEach((q,i)=>{const lk=l.pins[i].lk,e=s("circle",{cx:q[0],cy:q[1],r,fill:lk?"#e8b04a":T.bg,stroke:"#e8b04a","stroke-width":2/k,"data-pin":l.id+":"+i,style:"cursor:grab"});e.append(s("title",{},"Pin "+(i+1)+(lk?" (locked)":" (follows nodes)")+" · drag to move"));ng.append(e)});vp.append(ng)}}}
if(S.crop){const cn=N(S.crop);if(cn&&cn.kind==="image")cropOverlay(cn)}
if(S.tmp&&S.cf){const e=tmpEl();if(e){vp.append(e);OV.tmp=e}}
if(S.box){const e=boxEl();vp.append(e);OV.box=e}if(fid){try{const e=vp.querySelector('[data-id="'+fid.replace(/["\\]/g,"\\$&")+'"]');if(e&&e!==document.activeElement)e.focus({preventScroll:true})}catch(x){}}}
// hover tooltip: shows a node's notes
(()=>{const tip=h("div",{id:"nt",role:"tooltip"});document.body.append(tip);let tm=0,cur=null,px=0,py=0;
const hide=()=>{clearTimeout(tm);tm=0;cur=null;tip.style.display="none"},
place=()=>{const r=tip.getBoundingClientRect();let x=px+14,y=py+16;if(x+r.width>innerWidth-8)x=Math.max(8,px-r.width-14);if(y+r.height>innerHeight-8)y=Math.max(8,py-r.height-12);tip.style.left=x+"px";tip.style.top=y+"px"},
show=id=>{const n=N(id);if(!n||drag||S.ed||$("mdl")||$("pm"))return;const pr=(n.props||[]).filter(q=>q&&(String(q[0]||"").trim()||String(q[1]||"").trim())),nt=(n.notes||"").trim();if(!pr.length&&!nt)return;tip.replaceChildren();if(pr.length)tip.append(h("div",{cls:"pr"},pr.flatMap(q=>[h("span",{cls:"k"},String(q[0]||"")),h("span",null,String(q[1]||""))])));if(nt)tip.append(h("div",{cls:"nn"+(pr.length?" sep":"")},nt));tip.style.display="block";place()};
cv.addEventListener("pointermove",e=>{if(e.pointerType&&e.pointerType!=="mouse")return;px=e.clientX;py=e.clientY;if(drag||(e.buttons&1)){hide();return}
const g=e.target.closest&&e.target.closest("[data-id]"),id=g?g.dataset.id:null;
if(id!==cur){hide();cur=id;if(id)tm=setTimeout(()=>show(id),350)}else if(tip.style.display==="block")place()});
cv.addEventListener("pointerleave",hide);cv.addEventListener("pointerdown",hide);cv.addEventListener("wheel",hide,{passive:true});window.addEventListener("keydown",hide,true);window.addEventListener("blur",hide)})();
