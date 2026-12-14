"use strict";
// rich text: partial bold / italic / underline inside a node or note's text, stored as invisible marker characters (see "Text with partial formatting" below)
const RT=new Map,strip=t=>String(t==null?"":t).replace(/[\u2062-\u2064]/g,"");
function rich(name){name=String(name);let v=RT.get(name);if(v)return v;let L;
if(!/[\u2062-\u2064]/.test(name))L=name.split("\n").map(t=>t?[{t,b:0,i:0,u:0}]:[]);
else{L=[[]];let b=0,i=0,u=0,buf="";const flush=()=>{if(buf){buf.split("\n").forEach((seg,k)=>{if(k)L.push([]);if(seg)L[L.length-1].push({t:seg,b,i,u})});buf=""}};
for(const ch of name){if(ch==="\u2062"){flush();b^=1}else if(ch==="\u2063"){flush();i^=1}else if(ch==="\u2064"){flush();u^=1}else buf+=ch}flush()}
if(RT.size>3000)RT.clear();RT.set(name,L);return L}
const rw=l=>mc.measureText(l.map(r=>r.t).join("")).width+.08*l.filter(r=>r.b).reduce((a,r)=>a+mc.measureText(r.t).width,0),
spans=(ln,x,y)=>ln.length?ln.map((r,k)=>{const a=k?{}:{x,y};if(r.b)a["font-weight"]=700;if(r.i)a["font-style"]="italic";if(r.u)a["text-decoration"]="underline";return s("tspan",a,r.t)}):[s("tspan",{x,y},"")];
const LH=15,nlines=n=>rich(n.name).map(l=>l.map(r=>r.t).join(""));
const TWC=new Map;
function tw(n){const k=(n.nfb?"b":n.type==="group"?"g":"n")+n.name;let v=TWC.get(k);if(v===undefined){mc.font=(n.nfb?"700 ":n.type==="group"?"600 ":"400 ")+"12px Inter,'Segoe UI',system-ui,sans-serif";v=Math.max(...rich(n.name).map(rw))*1.05;if(TWC.size>5000)TWC.clear();TWC.set(k,v)}return v}
const npx=n=>n.card?16:NPX,npy=n=>n.card?12:NPY;
const FF={sans:"Inter,'Segoe UI',system-ui,sans-serif",serif:"Georgia,'Times New Roman',serif",mono:"ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"},NLH=1.35,NPX=10,NPY=6,nfs=n=>Math.max(8,Math.min(200,+n.fs||14)),nfont=n=>(n.fi?"italic ":"")+(n.fb?"700 ":"400 ")+nfs(n)+"px "+FF[n.ff||"sans"];
const ic=n=>({x:+n.cx||0,y:+n.cy||0,w:n.cw>0?+n.cw:1,h:n.ch>0?+n.ch:1}),imgH=n=>{const c=ic(n);return Math.max(8,(n.w||200)*(c.h*(n.nh||100))/(c.w*(n.nw||100)))};
const idim=n=>[Math.max(12,n.w||200)/2,imgH(n)/2];
function dim(n){if(n.kind==="image"){const[a,b]=idim(n);if(!n.rot||S.crop===n.id)return[a,b];const r=n.rot*Math.PI/180,cs=Math.abs(Math.cos(r)),sn=Math.abs(Math.sin(r));return[a*cs+b*sn,a*sn+b*cs]}if(n.kind==="note"){const L=nlines(n),k="N"+nfont(n)+"\0"+n.name;let w=TWC.get(k);if(w===undefined){mc.font=nfont(n);w=Math.max(...rich(n.name).map(rw))*1.02;if(TWC.size>5000)TWC.clear();TWC.set(k,w)}return[Math.max(24,Math.ceil(w)+2*npx(n))/2,(L.length*nfs(n)*NLH+2*npy(n))/2]}return[Math.ceil(Math.max(90,tw(n)+60))/2,17+(nlines(n).length-1)*LH/2]}
function lab(n,a){const b=dim(n)[1],L=nlines(n),al=n.nta==="l"?"start":n.nta==="r"?"end":"middle",x=al==="start"?n.x-a+28:al==="end"?n.x+a-14:n.x,at={"text-anchor":al,"font-size":12,"font-weight":n.nfb?700:n.type==="group"?600:400,fill:n.ntc||(n.nbg?ink(n.nbg):T.nt)};if(n.nfi)at["font-style"]="italic";if(n.nfu)at["text-decoration"]="underline";const e=s("text",at);rich(n.name).forEach((ln,i)=>spans(ln,x,n.y-b+21+i*LH).forEach(t=>e.append(t)));return e}
function edge(n,ox,oy,gap){const[a,b]=dim(n),dx=ox-n.x,dy=oy-n.y,d=Math.hypot(dx,dy)||1,t=Math.min(a/(Math.abs(dx)||1e-9),b/(Math.abs(dy)||1e-9));return[n.x+dx*t+dx/d*gap,n.y+dy*t+dy/d*gap]}
function markEl(m,x,y,c){const P=pts=>s("polygon",{points:pts.map(q=>(x+q[0])+","+(y+q[1])).join(" "),fill:c});
if(m==="square")return s("rect",{x:x-4.5,y:y-4.5,width:9,height:9,rx:1.5,fill:c});
if(m==="diamond")return P([[0,-6.5],[6.5,0],[0,6.5],[-6.5,0]]);
if(m==="triangle")return P([[0,-6],[6,5],[-6,5]]);
if(m==="hexagon")return P([[-6,0],[-3,-5.2],[3,-5.2],[6,0],[3,5.2],[-3,5.2]]);
if(m==="star"){const q=[];for(let i=0;i<10;i++){const r=i%2?2.8:6.5,t=-Math.PI/2+i*Math.PI/5;q.push([r*Math.cos(t),r*Math.sin(t)])}return P(q)}
return s("circle",{cx:x,cy:y,r:5,fill:c})}
const pp=(a,b)=>{let dx=b.x-a.x,dy=b.y-a.y;if(a.id>b.id){dx=-dx;dy=-dy}const d=Math.hypot(dx,dy)||1;return[-dy/d,dx/d]};
const SIDE={l:[-1,0],r:[1,0],t:[0,-1],b:[0,1]},sgs=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;return Math.abs(dx)>=Math.abs(dy)*.9?(dx>=0?["r","l"]:["l","r"]):(dy>=0?["b","t"]:["t","b"])},portPt=(n,sd)=>{const[w,h]=dim(n),v=SIDE[sd];return[n.x+v[0]*w,n.y+v[1]*h]};
const bz=(P,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;if(P.length===4)o.push([u*u*u*P[0][0]+3*u*u*t*P[1][0]+3*u*t*t*P[2][0]+t*t*t*P[3][0],u*u*u*P[0][1]+3*u*u*t*P[1][1]+3*u*t*t*P[2][1]+t*t*t*P[3][1]]);else if(P.length===3)o.push([u*u*P[0][0]+2*u*t*P[1][0]+t*t*P[2][0],u*u*P[0][1]+2*u*t*P[1][1]+t*t*P[2][1]]);else o.push([P[0][0]+(P[1][0]-P[0][0])*t,P[0][1]+(P[1][1]-P[0][1])*t])}return o};
