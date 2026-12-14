"use strict";
const KEY="federationGraph.v1",NS="http://www.w3.org/2000/svg";
const S={d:{nodes:[],links:[]},sel:null,ms:new Set(),selL:null,view:"node",editL:null,lq:"",mode:false,from:null,vx:0,vy:0,k:1,q:""};
const $=id=>document.getElementById(id),cv=$("cv"),vp=$("vp");
function h(t,a,...k){const e=document.createElement(t);for(const x in a||{}){if(x==="on")for(const v in a.on)e.addEventListener(v,a.on[v]);else if(x==="cls"){if(a[x])e.className=a[x]}else if(x==="value")e.value=a[x];else a[x]!==false&&a[x]!=null&&e.setAttribute(x,a[x])}for(const c of k.flat())if(c!=null)e.append(c.nodeType?c:document.createTextNode(String(c)));return e}
function s(t,a,txt){const e=document.createElementNS(NS,t);for(const x in a||{})e.setAttribute(x,a[x]);if(txt!=null)e.textContent=txt;return e}
let NM=null,GM=null,IX=null;
const uid=()=>"n"+Math.random().toString(36).slice(2,8),N=id=>{const a=S.d.nodes;if(!NM||NM.a!==a||NM.n!==a.length)NM={a,n:a.length,m:new Map(a.map(x=>[x.id,x]))};const x=NM.m.get(id);return x&&x.id===id?x:undefined};
const MARKS=["auto","circle","square","diamond","triangle","hexagon","star"],markOf=n=>MARKS.includes(n.marker)&&n.marker!=="auto"?n.marker:n.type==="group"?"square":n.type==="reference"?"diamond":"circle";
const LS=["solid","dotted","dashed"],DASH={dotted:"2 4",dashed:"9 5"},lsOpts=v=>LS.map(x=>h("option",{value:x,selected:x===(v||"solid")},x));
const PAL=["#2ec4b6","#e8b04a","#6aa7e8","#c58af9","#ef7b7b","#7ed67e","#f09e5b","#8fd3e8"];
const colOf=n=>n.color||typeCol(n.type);
const typeList=()=>{const u=[...new Set(S.d.nodes.filter(n=>!n.kind).map(n=>n.type))],o=S.d.torder||[],i=t=>{const k=o.indexOf(t);return k<0?1e9:k};return u.map((t,k)=>[t,k]).sort((a,b)=>i(a[0])-i(b[0])||a[1]-b[1]).map(x=>x[0])};
const autoCol=t=>{let x=0;for(const c of String(t))x=(x*31+c.charCodeAt(0))>>>0;return PAL[x%PAL.length]};
const tcOf=t=>{const m=S.d&&S.d.tcol;return m&&Object.prototype.hasOwnProperty.call(m,t)&&/^#[0-9a-f]{6}$/i.test(m[t])?m[t]:""};
const typeCol=t=>tcOf(t)||autoCol(t||"");
const defType=()=>{const t=S.d&&S.d.deftype;return t&&typeList().includes(t)?t:"model"};
function node(o){return Object.assign({id:uid(),name:"New node",type:(o&&o.type)||defType(),x:0,y:0,props:[],notes:""},o||{})}
function sample(){const mk=(id,name,type,props)=>node({id,name,type,props:props||[]});
const n=[mk("cp","Control Points & Shared Coordinates","reference",[["units","m"],["source","Survey"]]),mk("lg","Levels and Grids","reference",[["file","models/Levels_Grids.rvt"]]),
mk("ta","Tower A","group"),mk("taa","Tower A Architecture","model",[["discipline","Architecture"],["file","models/TA_ARCH.rvt"],["revision","P01"]]),mk("tas","Tower A Structure","model",[["discipline","Structure"]]),mk("tam","Tower A MEP","model",[["discipline","MEP"]]),
mk("tb","Tower B","group"),mk("tba","Tower B Architecture","model",[["discipline","Architecture"]]),mk("tbs","Tower B Structure","model",[["discipline","Structure"]]),
mk("st","Coordinate Strategy","strategy",[["owner","BIM Manager"]])];
const L=[["ta","taa","contains"],["ta","tas","contains"],["ta","tam","contains"],["tb","tba","contains"],["tb","tbs","contains"],["taa","cp","depends on"],["taa","lg","depends on"],["tas","taa","depends on"],["tam","taa","depends on"],["tba","cp","depends on"],["tba","lg","depends on"],["tbs","tba","depends on"],["st","cp","governs"]];
const d={nodes:n,links:L.map(l=>({id:uid(),from:l[0],to:l[1],label:l[2]}))};layout(d.nodes,d.links,400);return d}
