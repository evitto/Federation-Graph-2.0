"use strict";
// pins = waypoints on a wire. A "follows" pin keeps its place relative to the two end nodes (u = fraction along from→to, v = px sideways); a "locked" pin is a fixed canvas point
const pinAbs=(a,b,p)=>{if(p.lk)return[p.x,p.y];const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;return[a.x+dx*p.u-dy/d*p.v,a.y+dy*p.u+dx/d*p.v]},
pinRel=(a,b,x,y)=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,rx=x-a.x,ry=y-a.y;return{u:Math.round((rx*dx+ry*dy)/(d*d)*1e4)/1e4,v:Math.round((ry*dx-rx*dy)/d*100)/100}},
cleanPins=a=>(Array.isArray(a)?a:[]).slice(0,40).filter(p=>p&&typeof p==="object").map(p=>p.lk?{x:+p.x||0,y:+p.y||0,lk:1}:{u:+p.u||0,v:+p.v||0}),
pinSp=l=>l.pins&&l.pins.length?{pins:cleanPins(l.pins)}:{};
function pgeo(a,b,na,l){const Q=l.pins.map(p=>pinAbs(a,b,p)),q0=Q[0],qn=Q[Q.length-1],gap=na?0:4;let P;
if(!S.curve){if(S.ports){const[sa,sb]=linkSides(l,a,b),vb=SIDE[sb],A=portAt(a,sa,"o",l),B=portAt(b,sb,"i",l);P=[A,...Q,[B[0]+vb[0]*gap,B[1]+vb[1]*gap]]}else P=[edge(a,q0[0],q0[1],0),...Q,edge(b,qn[0],qn[1],gap)];const m=P.length>>1,o=P.length%2;return{t:"path",a:{d:"M"+P.map(q=>q[0]+","+q[1]).join(" L")},mx:o?P[m][0]:(P[m-1][0]+P[m][0])/2,my:o?P[m][1]:(P[m-1][1]+P[m][1])/2,pts:P,pp:Q}}
const[sa,sb]=linkSides(l,a,b),va=SIDE[sa],vb=SIDE[sb],A=portAt(a,sa,"o",l),B=portAt(b,sb,"i",l);
P=[A,...Q,[B[0]+vb[0]*gap,B[1]+vb[1]*gap]];const n=P.length-1;let d="M"+P[0],pts=[];
for(let i=0;i<n;i++){const k=Math.max(30,Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])*.5);
const c1=i?[P[i][0]+(P[i+1][0]-P[i-1][0])/6,P[i][1]+(P[i+1][1]-P[i-1][1])/6]:[P[0][0]+va[0]*k,P[0][1]+va[1]*k],
c2=i<n-1?[P[i+1][0]-(P[i+2][0]-P[i][0])/6,P[i+1][1]-(P[i+2][1]-P[i][1])/6]:[P[n][0]+vb[0]*k,P[n][1]+vb[1]*k];
d+=" C"+c1+" "+c2+" "+P[i+1];const z=bz([P[i],c1,c2,P[i+1]],16);pts.push(...(i?z.slice(1):z))}
const m=pts[pts.length>>1];return{t:"path",a:{d},mx:m[0],my:m[1],pts,pp:Q}}
function addPin(l){const a=N(l.from),b=N(l.to);if(!a||!b)return;const ps=l.pins=l.pins||[];let x,y,at=0;
if(!ps.length){const g=lgeo(l);x=g.mx;y=g.my}else{const A=[[a.x,a.y],...ps.map(p=>pinAbs(a,b,p)),[b.x,b.y]];let best=-1;for(let i=1;i<A.length;i++){const d=Math.hypot(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]);if(d>best){best=d;at=i-1}}x=(A[at][0]+A[at+1][0])/2;y=(A[at][1]+A[at+1][1])/2}
ps.splice(at,0,pinRel(a,b,x,y));save();render()}
// locked pins ride along when both ends of their wire are dragged together
function movePins(dr,ex,ey){if(dr.t==="n"&&dr.init.size===1){if(S.pinFollow)return;
if(!dr.sp){const id=[...dr.init.keys()][0],iv=dr.init.get(id),I={x:iv[0],y:iv[1]};dr.sp=S.d.links.filter(l=>l.pins&&(l.from===id||l.to===id)&&l.pins.some(p=>!p.lk)).map(l=>{const A=l.from===id?I:N(l.from),B=l.to===id?I:N(l.to);return[l,l.pins.map(p=>p.lk?null:pinAbs(A,B,p))]})}
dr.sp.forEach(([l,o])=>{const a=N(l.from),b=N(l.to);l.pins.forEach((p,i)=>{if(o[i])Object.assign(p,pinRel(a,b,o[i][0],o[i][1]))})});return}
if(!dr.pl)dr.pl=S.d.links.filter(l=>l.pins&&l.pins.some(p=>p.lk)&&dr.init.has(l.from)&&dr.init.has(l.to)).map(l=>[l,l.pins.map(p=>p.lk?[p.x,p.y]:null)]);
dr.pl.forEach(([l,o])=>l.pins.forEach((p,i)=>{if(o[i]){p.x=o[i][0]+ex;p.y=o[i][1]+ey}}))}
function pinCtl(l){const a=N(l.from),b=N(l.to),ps=l.pins||[],rm=i=>{ps.splice(i,1);if(!ps.length)delete l.pins;save();render()},
lock=i=>{const p=ps[i],q=pinAbs(a,b,p);ps[i]=p.lk?pinRel(a,b,q[0],q[1]):{x:Math.round(q[0]*100)/100,y:Math.round(q[1]*100)/100,lk:1};save();render()};
return[h("div",{cls:"mu",style:"font-size:11px;margin:4px 0 6px"},"Pins"+(ps.length?" ("+ps.length+")":"")),
h("div",{style:"display:flex;gap:2px;margin-bottom:6px"},h("button",{on:{click:()=>addPin(l)}},"+ Add pin"),ps.length?h("button",{on:{click:()=>{delete l.pins;save();render()}}},"Clear"):null),
...ps.map((p,i)=>h("div",{cls:"kv",style:"align-items:center"},h("span",{cls:"mu",style:"flex:1"},"Pin "+(i+1)),h("button",{cls:p.lk?"on":"",on:{click:()=>lock(i)}},p.lk?"Locked":"Follows"),h("button",{cls:"dg",title:"Remove pin",on:{click:()=>rm(i)}},"✕"))),
h("div",{style:"height:10px"})]}
// in/out ports: every side of a node has one "in" and one "out" location; all wires entering/leaving that side share it (they overlap)
let PORTS=new Map,PCNT=new Map;
function linkSides(l,a,b){if(l.pins&&l.pins.length){const Q=l.pins.map(p=>pinAbs(a,b,p)),q0=Q[0],qn=Q[Q.length-1];return[SIDE[l.fp]?l.fp:sgs(a,{x:q0[0],y:q0[1]})[0],SIDE[l.tp]?l.tp:sgs({x:qn[0],y:qn[1]},b)[1]]}const au=sgs(a,b);return[SIDE[l.fp]?l.fp:au[0],SIDE[l.tp]?l.tp:au[1]]}
function buildPorts(){PORTS=new Map;PCNT=new Map;if(!S.ports)return;const G=new Map,add=(n,sd,kd,l,o)=>{const key=n.id+"|"+sd+"|"+kd;let r=G.get(key);if(!r)G.set(key,r=[]);r.push({l,o,kd})};
S.d.links.forEach(l=>{const a=N(l.from),b=N(l.to);if(!a||!b)return;const[sa,sb]=linkSides(l,a,b);add(a,sa,"o",l,SIDE[sa][0]?b.y:b.x);add(b,sb,"i",l,SIDE[sb][0]?a.y:a.x)});
G.forEach((r,key)=>{r.sort((p,q)=>p.o-q.o);PCNT.set(key,r.length);r.forEach((e,i)=>{let m=PORTS.get(e.l.id);if(!m)PORTS.set(e.l.id,m={});m[e.kd]={i,n:r.length}})})}
function portAt(n,sd,kd,l){const[w,h]=dim(n),v=SIDE[sd],p=[n.x+v[0]*w,n.y+v[1]*h];if(!S.ports||!kd||n.kind==="image")return p;const half=v[0]?h:w,PO=Math.min(half*.5,22),e=PORTS.get(l&&l.id),sl=S.spread&&e&&e[kd],c=sl?sl.n:1,i=sl?sl.i:0,st=c>1?Math.min(7,PO*1.6/(c-1)):0,off=(kd==="o"?PO:-PO)+(i-(c-1)/2)*st;return v[0]?[p[0],p[1]+off]:[p[0]+off,p[1]]}
function portMarks(g,n,sel){["l","r","t","b"].forEach(sd=>["i","o"].forEach(kd=>{const c=PCNT.get(n.id+"|"+sd+"|"+kd)||0;if(!c&&!sel)return;const p=portAt(n,sd,kd,null),v=SIDE[sd],t=[-v[1],v[0]],q=(f,m)=>(p[0]+v[0]*f+t[0]*m)+","+(p[1]+v[1]*f+t[1]*m),pts=kd==="o"?[q(-5,3.5),q(-5,-3.5),q(0,0)]:[q(0,3.5),q(0,-3.5),q(-5,0)],pl=s("polygon",{points:pts.join(" "),fill:c?T.ac:"none",stroke:c?"none":T.ln,"stroke-width":1,opacity:c?.95:.7,style:"pointer-events:none"});pl.append(s("title",{},(kd==="o"?"Out":"In")+" · "+({l:"left",r:"right",t:"top",b:"bottom"})[sd]+(c?" · "+c+" wire"+(c===1?"":"s"):"")));g.append(pl)}))}
function geo(a,b,off,na,l){if(l&&l.pins&&l.pins.length)return pgeo(a,b,na,l);off=off||0;const[px,py]=pp(a,b);if(!S.curve){let p1,p2;if(S.ports){const[sa,sb]=linkSides(l||{},a,b),vb=SIDE[sb],q=portAt(b,sb,"i",l),gp=na?0:4;p1=portAt(a,sa,"o",l);p2=[q[0]+vb[0]*gp,q[1]+vb[1]*gp]}else{p1=edge(a,b.x,b.y,0);p2=edge(b,a.x,a.y,na?0:4)}
if(off){const cx=(p1[0]+p2[0])/2+px*off*2,cy=(p1[1]+p2[1])/2+py*off*2;return{t:"path",a:{d:"M"+p1[0]+","+p1[1]+" Q"+cx+","+cy+" "+p2[0]+","+p2[1]},mx:(p1[0]+2*cx+p2[0])/4,my:(p1[1]+2*cy+p2[1])/4,pts:bz([p1,[cx,cy],p2],16)}}
return{t:"line",a:{x1:p1[0],y1:p1[1],x2:p2[0],y2:p2[1]},mx:(p1[0]+p2[0])/2,my:(p1[1]+p2[1])/2,pts:bz([p1,p2],12)}}
// curved ("noodle") wire: each end leaves/enters through a chosen side of its node (auto = facing the other node)
const[sa,sb]=linkSides(l||{},a,b),va=SIDE[sa],vb=SIDE[sb],gap=na?0:4,dx=b.x-a.x,dy=b.y-a.y,P1=portAt(a,sa,"o",l),Q=portAt(b,sb,"i",l),
x1=P1[0],y1=P1[1],x2=Q[0]+vb[0]*gap,y2=Q[1]+vb[1]*gap,ka=Math.max(40,Math.abs(va[0]?dx:dy)*.5),kb=Math.max(40,Math.abs(vb[0]?dx:dy)*.5);
let c1x=x1+va[0]*ka,c1y=y1+va[1]*ka,c2x=x2+vb[0]*kb,c2y=y2+vb[1]*kb;
if(off){c1x+=px*off*1.33;c1y+=py*off*1.33;c2x+=px*off*1.33;c2y+=py*off*1.33}
return{t:"path",a:{d:"M"+x1+","+y1+" C"+c1x+","+c1y+" "+c2x+","+c2y+" "+x2+","+y2},mx:(x1+3*c1x+3*c2x+x2)/8,my:(y1+3*c1y+3*c2y+y2)/8,pts:bz([[x1,y1],[c1x,c1y],[c2x,c2y],[x2,y2]],24)}}
// geometry of one link exactly as drawn (incl. parallel-wire offset)
const gk2=l=>l.from<l.to?l.from+"|"+l.to:l.to+"|"+l.from;
function linkGroups(){const grp=new Map();S.d.links.forEach(l=>{if(N(l.from)&&N(l.to)){const k=gk2(l);let a=grp.get(k);if(!a){a=[];grp.set(k,a)}a.push(l)}});return grp}
function lgeo(l,grp){const a=N(l.from),b=N(l.to);if(!a||!b)return null;const gr=(grp||linkGroups()).get(gk2(l))||[l];return geo(a,b,gr.length>1?(gr.indexOf(l)-(gr.length-1)/2)*24:0,l.noArrow,l)}
function imgDraw(g,n,a,b,sel){const url=IMG.get(n.img),c=ic(n),nw=n.nw||100,nh=n.nh||100,x=n.x-a,y=n.y-b,k=Math.max(S.k,.6),cropping=S.crop===n.id;if(n.rot&&!cropping){const ig=s("g",{transform:"rotate("+n.rot+" "+n.x+" "+n.y+")"});g.append(ig);g=ig}
g.append(s("rect",{x,y,width:2*a,height:2*b,fill:url?"transparent":T.nd,stroke:url?"none":T.ns,"stroke-width":1,rx:2}));
if(!url){const t=s("text",{x:n.x,y:n.y+4,"text-anchor":"middle","font-size":12,fill:T.nt,style:"pointer-events:none"},"Image not available");g.append(t);return}
if(!cropping){const v=s("svg",{x,y,width:2*a,height:2*b,viewBox:c.x*nw+" "+c.y*nh+" "+c.w*nw+" "+c.h*nh,preserveAspectRatio:"none",style:"pointer-events:none"});v.append(s("image",{href:url,width:nw,height:nh,preserveAspectRatio:"none"}));g.append(v)}
if(n.ib&&!cropping){const w=n.ibw||2,da=n.ibs==="dot"?w+" "+w*2:n.ibs==="dash"?w*4+" "+w*2.5:null;g.append(s("rect",Object.assign({x:x+w/2,y:y+w/2,width:Math.max(0,2*a-w),height:Math.max(0,2*b-w),fill:"none",stroke:hexOk(n.ibc)?n.ibc:T.lt,"stroke-width":w,"stroke-linecap":n.ibs==="dot"?"round":"butt",style:"pointer-events:none"},da?{"stroke-dasharray":da}:{})))}
if(sel){g.append(s("rect",{x,y,width:2*a,height:2*b,fill:"none",stroke:T.sel,"stroke-width":2,style:"pointer-events:none"}));
if(S.sel===n.id&&!S.mode&&!cropping){const hs=5/k;[["nw",-1,-1],["ne",1,-1],["se",1,1],["sw",-1,1]].forEach(([m,hx,hy])=>g.append(s("rect",{x:n.x+hx*a-hs,y:n.y+hy*b-hs,width:2*hs,height:2*hs,rx:hs*.3,fill:T.ac,stroke:T.bg,"stroke-width":1/k,"data-rs":m+":"+n.id,style:"cursor:"+(hx*hy>0?"nwse":"nesw")+"-resize"})));const hy=n.y-b-26/k;g.append(s("line",{x1:n.x,y1:n.y-b,x2:n.x,y2:hy,stroke:T.ac,"stroke-width":1/k,style:"pointer-events:none"}),(()=>{const c=s("circle",{cx:n.x,cy:hy,r:5.5/k,fill:T.bg,stroke:T.ac,"stroke-width":1.5/k,"data-rot":n.id,style:"cursor:grab"});c.append(s("title",{},"Drag to rotate · hold Shift to snap to 45°"));return c})())}}}
function cropOverlay(n){const url=IMG.get(n.img);if(!url)return;const c=ic(n),nw=n.nw||100,nh=n.nh||100,[a,b]=dim(n),sc=(n.w||200)/(c.w*nw),k=Math.max(S.k,.6),hs=5/k,g2=s("g",{});
g2.append(s("image",{href:url,x:n.x-a-c.x*nw*sc,y:n.y-b-c.y*nh*sc,width:nw*sc,height:nh*sc,preserveAspectRatio:"none",opacity:.35,style:"pointer-events:none"}));
const v=s("svg",{x:n.x-a,y:n.y-b,width:2*a,height:2*b,viewBox:c.x*nw+" "+c.y*nh+" "+c.w*nw+" "+c.h*nh,preserveAspectRatio:"none",style:"pointer-events:none"});v.append(s("image",{href:url,width:nw,height:nh,preserveAspectRatio:"none"}));g2.append(v);
g2.append(s("rect",{x:n.x-a,y:n.y-b,width:2*a,height:2*b,fill:"transparent",stroke:T.ac,"stroke-width":1.5/k,"data-cr":"move:"+n.id,style:"cursor:move"}));
[["nw",-1,-1,"nwse"],["n",0,-1,"ns"],["ne",1,-1,"nesw"],["e",1,0,"ew"],["se",1,1,"nwse"],["s",0,1,"ns"],["sw",-1,1,"nesw"],["w",-1,0,"ew"]].forEach(([m,hx,hy,cu])=>g2.append(s("rect",{x:n.x+hx*a-hs,y:n.y+hy*b-hs,width:2*hs,height:2*hs,rx:hs*.3,fill:T.ac,stroke:T.bg,"stroke-width":1/k,"data-cr":m+":"+n.id,style:"cursor:"+cu+"-resize"})));vp.append(g2)}
function noteDraw(g,n,a,b,sel){const fs=nfs(n),al=n.ta==="c"?"middle":n.ta==="r"?"end":"start",px=npx(n),py=npy(n),tx=al==="middle"?n.x:al==="end"?n.x+a-px:n.x-a+px,card=!!n.card,bgc=n.bg||T.nd,ba=n.ba==null?1:+n.ba;
g.append(card?s("rect",{x:n.x-a,y:n.y-b,width:2*a,height:2*b,rx:n.rd==null?8:+n.rd,fill:bgc,"fill-opacity":ba,stroke:sel?T.sel:(n.bd==="none"?"none":T.ns),"stroke-width":sel?2:1}):s("rect",{x:n.x-a,y:n.y-b,width:2*a,height:2*b,rx:6,fill:"transparent",stroke:sel?T.sel:"none","stroke-width":1.5}));
if(S.ed===n.id)return;const t=s("text",{"text-anchor":al,"font-size":fs,"font-family":FF[n.ff||"sans"],"font-weight":n.fb?700:400,"font-style":n.fi?"italic":"normal","text-decoration":n.fu?"underline":"none",fill:n.color||(card?ink(mixHex(bgc,T.bg,ba)):T.nt),style:"pointer-events:none"});
rich(n.name).forEach((ln,i)=>spans(ln,tx,n.y-b+py+fs*NLH*i+fs*.98).forEach(sp=>t.append(sp)));g.append(t)}
let DX=null,rq=0;const OV={tmp:null,box:null};
const lodKey=()=>(S.k<.2?2:S.k<.45?1:0)*2+(S.k>=.9?1:0);
function drawSoon(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;draw()})}
function applyView(){vp.setAttribute("transform","translate("+S.vx+" "+S.vy+") scale("+S.k+")");paintBg()}
