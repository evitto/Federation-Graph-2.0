"use strict";
// persistence
function note(m){const e=$("st");e.textContent=m;clearTimeout(note.t);note.t=setTimeout(()=>{e.textContent=""},3500)}
const IMGK="federationGraph.img.",IMG=new Map(),STORED=new Set(),IMGRE=/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/;
function imgsFor(d){const o={};d.nodes.forEach(n=>{if(n.kind==="image"&&IMG.has(n.img))o[n.img]=IMG.get(n.img)});return o}
function storeImg(k){if(STORED.has(k)||!IMG.has(k))return;try{localStorage.setItem(IMGK+k,IMG.get(k));STORED.add(k)}catch(e){note("Storage full · an image is kept for this session only · export your project to keep it")}}
function loadImgs(d){d.nodes.forEach(n=>{if(n.kind==="image"&&n.img&&!IMG.has(n.img)){try{const v=localStorage.getItem(IMGK+n.img);if(v&&IMGRE.test(v)){IMG.set(n.img,v);STORED.add(n.img)}}catch(e){}}})}
const PIX="federationGraph.projects",PD=id=>"federationGraph.p."+id;let closePM=null;
S.pj={cur:"",list:[]};
function pjWrite(){try{localStorage.setItem(PIX,JSON.stringify(S.pj))}catch(e){note("Storage full or unavailable · export your project to keep it")}}
function pjStore(id,d){d.nodes.forEach(n=>{if(n.kind==="image"&&n.img)storeImg(n.img)});try{localStorage.setItem(PD(id),JSON.stringify({nodes:d.nodes,links:d.links,groups:d.groups||[],tcol:d.tcol||{},torder:d.torder||[],deftype:d.deftype||"",rtv:2}));return true}catch(e){note("Storage full or unavailable · export your project to keep it");return false}}
function pjData(id){try{const r=norm(Object.assign({schema:"federation-graph"},JSON.parse(localStorage.getItem(PD(id)))));if(r.d)loadImgs(r.d);return r.d||null}catch(e){return null}}
function pjNew(name,d){const id=uid();S.pj.list.push({id,name,t:Date.now()});pjStore(id,d);pjWrite();return id}
const curName=()=>(S.pj.list.find(p=>p.id===S.pj.cur)||{}).name||"federation-graph";
function updProj(){const b=$("bProj");if(b){const n=curName();const m=S.pj.list.find(p=>p.id===S.pj.cur),g=m&&m.gh?((GST[m.id]||{}).s==="conflict"?" ⚠":(GST[m.id]||{}).s==="error"?" !":(GST[m.id]||{}).s==="behind"?" ⬇":m.dirty?" ☁•":" ☁"):"";b.textContent=(n.length>28?n.slice(0,27)+"…":n)+g+" ▾"}}
// undo / redo: snapshots of the graph, recorded whenever save() sees a change
const H={u:[],r:[],last:null,t:0,ty:false},snap=()=>JSON.stringify({nodes:S.d.nodes,links:S.d.links,groups:S.d.groups||[],tcol:S.d.tcol||{},torder:S.d.torder||[],deftype:S.d.deftype||""});
function hist(){const cur=snap();if(H.last===null){H.last=cur;return false}if(cur===H.last)return false;
const now=Date.now(),typing=/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||""),coal=typing&&H.ty&&now-H.t<1000&&H.u.length;
if(!coal){H.u.push(H.last);if(H.u.length>100)H.u.shift();let tot=0;H.u.forEach(x=>{tot+=x.length});while(H.u.length>20&&tot>48e6)tot-=H.u.shift().length}H.t=now;H.ty=typing;H.last=cur;H.r=[];return true}
function updUndo(){const u=$("bUndo"),r=$("bRedo");if(u)u.disabled=!H.u.length;if(r)r.disabled=!H.r.length}
function persist(touch){pjStore(S.pj.cur,S.d);const m=S.pj.list.find(p=>p.id===S.pj.cur);if(m&&touch){m.t=Date.now();if(m.gh){m.dirty=true;m.v=(m.v||0)+1;ghQueue(m.id);updProj()}vhAuto(m.id)}pjWrite()}
function save(){prune();persist(hist());updUndo()}
function histApply(str,msg){S.d=JSON.parse(str);S.editL=null;S.from=null;H.ty=false;if(S.sel&&!N(S.sel))S.sel=null;if(S.selL&&!S.d.links.some(l=>l.id===S.selL))S.selL=null;
S.ms=new Set([...S.ms].filter(id=>N(id)));persist(true);render();note(msg)}
function undo(){if(!H.u.length)return;H.r.push(H.last);H.last=H.u.pop();histApply(H.last,"Undone")}
function redo(){if(!H.r.length)return;H.u.push(H.last);H.last=H.r.pop();histApply(H.last,"Redone")}
function norm(o){if(!o||o.schema!=="federation-graph"||!Array.isArray(o.nodes)||!Array.isArray(o.links))return{err:"Not a federation-graph file (needs schema, nodes[], links[])."};
const str=v=>v==null?"":String(v),num=v=>isFinite(Number(v))?Number(v):0,ids=new Set;
const gids=new Set,groups=(Array.isArray(o.groups)?o.groups:[]).filter(g=>g&&g.id!=null&&!gids.has(str(g.id))&&gids.add(str(g.id))).map(g=>({id:str(g.id),name:str(g.name)||"Group",color:/^#[0-9a-f]{6}$/i.test(str(g.color))?str(g.color):"",...(g.pid!=null&&str(g.pid)!==""?{pid:str(g.pid)}:{}),...(g.fill!=null&&g.fill!==""&&[0,1,2,3].includes(+g.fill)?{fill:+g.fill}:{}),...(g.line==="solid"||g.line==="none"?{line:g.line}:{})}));
const nodes=o.nodes.filter(n=>n&&n.id!=null&&!ids.has(str(n.id))&&ids.add(str(n.id))).map(n=>({id:str(n.id),name:(o.rtv===2?str(n.name):legacyMarks(str(n.name)))||"Untitled",type:str(n.type)||"model",marker:MARKS.includes(str(n.marker))?str(n.marker):"auto",color:/^#[0-9a-f]{6}$/i.test(str(n.color))?str(n.color):"",x:num(n.x),y:num(n.y),notes:str(n.notes),...(n.kind?{}:nsSp(n)),...(gids.has(str(n.gid))?{gid:str(n.gid)}:{}),props:Array.isArray(n.props)?n.props.filter(Array.isArray).map(p=>[str(p[0]),str(p[1])]):[],...(n.kind==="image"?(()=>{const cl=(v,a,b,d)=>v!=null&&v!==""&&isFinite(+v)?Math.max(a,Math.min(b,+v)):d,cx=cl(n.cx,0,.95,0),cy=cl(n.cy,0,.95,0);return{kind:"image",img:/^[A-Za-z0-9_-]{4,40}$/.test(str(n.img))?str(n.img):"",nw:Math.round(cl(n.nw,1,20000,100)),nh:Math.round(cl(n.nh,1,20000,100)),w:cl(n.w,24,8000,200),cx,cy,cw:Math.min(cl(n.cw,.05,1,1),1-cx),ch:Math.min(cl(n.ch,.05,1,1),1-cy),...(isFinite(+n.rot)&&+n.rot!==0?{rot:Math.max(-180,Math.min(180,Math.round(+n.rot*10)/10))}:{}),...ibSp(n)}})():{}),...(n.kind==="note"?{kind:"note",...(isFinite(+n.fs)&&+n.fs>=8&&+n.fs<=200?{fs:Math.round(+n.fs)}:{}),...(n.ta==="c"||n.ta==="r"?{ta:n.ta}:{}),...(n.fb===true?{fb:true}:{}),...(n.fi===true?{fi:true}:{}),...(n.fu===true?{fu:true}:{}),...(n.ff==="serif"||n.ff==="mono"?{ff:n.ff}:{}),...(n.card===true?{card:true,...(/^#[0-9a-f]{6}$/i.test(str(n.bg))?{bg:str(n.bg)}:{}),...(n.bd==="none"?{bd:"none"}:{}),...(isFinite(+n.rd)&&n.rd!==""&&n.rd!=null&&+n.rd>=0&&+n.rd<=60&&+n.rd!==8?{rd:+n.rd}:{}),...(isFinite(+n.ba)&&n.ba!==""&&n.ba!=null&&+n.ba>=.1&&+n.ba<1?{ba:+n.ba}:{})}:{})}:{})}));
const all=o.links.length,links=o.links.filter(l=>l&&ids.has(str(l.from))&&ids.has(str(l.to))&&l.from!==l.to).map(l=>({id:uid(),from:str(l.from),to:str(l.to),label:str(l.label),style:LS.includes(str(l.style))?str(l.style):"solid",...(l.noArrow===true?{noArrow:true}:{}),...(/^[lrtb]$/.test(str(l.fp))?{fp:str(l.fp)}:{}),...(/^[lrtb]$/.test(str(l.tp))?{tp:str(l.tp)}:{}),...pinSp(l),...colSp(l)}));
if(o.imgs&&typeof o.imgs==="object")for(const k in o.imgs)if(/^[A-Za-z0-9_-]{4,40}$/.test(k)&&IMGRE.test(String(o.imgs[k])))IMG.set(k,String(o.imgs[k]));
const torder=Array.isArray(o.torder)?o.torder.map(str).filter((t,i,a)=>a.indexOf(t)===i):[];const tcol={};if(o.tcol&&typeof o.tcol==="object")for(const k in o.tcol)if(/^#[0-9a-f]{6}$/i.test(str(o.tcol[k])))tcol[k]=str(o.tcol[k]);
ensureTC({nodes,tcol});
return{d:Object.assign({nodes,links,tcol,torder,groups:gfix(groups,nodes)},typeof o.deftype==="string"&&o.deftype?{deftype:o.deftype.slice(0,60)}:{}),dropped:all-links.length+(o.nodes.length-nodes.length)}}
function load(){let ix=null;try{const o=JSON.parse(localStorage.getItem(PIX));if(o&&Array.isArray(o.list))ix=o}catch(e){}
if(ix){S.pj=ix;const m=S.pj.list.find(p=>p.id===S.pj.cur)||S.pj.list[0];const d=m&&pjData(m.id);if(d){S.pj.cur=m.id;return d}}
let d=null;try{const r=norm(Object.assign({schema:"federation-graph"},JSON.parse(localStorage.getItem(KEY))));if(r.d)d=r.d}catch(e){}
d=d||sample();S.pj={cur:"",list:ix?ix.list:[]};const id=pjNew(ix?"Recovered project":"My project",d);S.pj.cur=id;pjWrite();return d}
function pjOpen(id,d){d=d||pjData(id);if(!d){tell("Couldn't read that project from browser storage.");return}S.pj.cur=id;pjWrite();S.d=d;H.u=[];H.r=[];H.last=snap();H.ty=false;S.sel=null;S.ms=new Set();S.selL=null;S.editL=null;S.view="node";fit();render();try{if(!vhLoad(id).length)vhSnap(id,"Opened",true)}catch(e){}if(typeof ghOk==="function"&&ghOk())setTimeout(()=>{GETAG="";ghTick()},300)}
function dlText(name,text,ext,mime){const u=URL.createObjectURL(new Blob([text],{type:mime})),a=h("a",{href:u,download:(name||"federation-graph").replace(/[^\w\- ]+/g,"_")+"."+ext});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function dlJson(name,d){const u=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"})),a=h("a",{href:u,download:(name||"federation-graph").replace(/[^\w\- ]+/g,"_")+".json"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
