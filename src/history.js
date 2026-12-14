"use strict";
// ===== version history (per project, kept in this browser) =====
const VHK=id=>"federationGraph.vh."+id,VH_MAX=40,VH_CHARS=2500000,VH_EVERY=5*60*1000,VH_LAST={};
const vhLoad=id=>{try{const a=JSON.parse(localStorage.getItem(VHK(id)));return Array.isArray(a)?a:[]}catch(e){return[]}},
vhSlim=d=>JSON.stringify({nodes:d.nodes,links:d.links,groups:d.groups||[],tcol:d.tcol||{},torder:d.torder||[],deftype:d.deftype||""}),
vhName=v=>v.n||(v.a?"Automatic version":"Version"),
vhWhen=t=>new Date(t).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
function vhStore(id,a){const evict=()=>{let i=a.findIndex(v=>v.a);if(i<0)i=0;a.splice(i,1)};while(a.length>VH_MAX||(a.length>1&&a.reduce((t,v)=>t+v.s.length,0)>VH_CHARS))evict();
for(;;){try{localStorage.setItem(VHK(id),JSON.stringify(a));return true}catch(e){if(a.length<=1)return false;evict()}}}
function vhSnap(id,label,auto,force){const m=pjMeta(id);if(!m)return false;const d=id===S.pj.cur?S.d:pjData(id);if(!d||!d.nodes)return false;const sn=vhSlim(d),a=vhLoad(id),last=a[a.length-1];
if(last&&last.s===sn){if(force&&label&&!auto){last.n=label;last.a=false;vhStore(id,a);return true}return false}
a.push({i:uid(),t:Date.now(),n:label||"",a:!!auto,s:sn,nn:d.nodes.length,nl:d.links.length});vhStore(id,a);VH_LAST[id]=Date.now();return true}
function vhAuto(id){if(VH_LAST[id]===undefined){const a=vhLoad(id);VH_LAST[id]=a.length?a[a.length-1].t:0}if(Date.now()-VH_LAST[id]<VH_EVERY)return;try{vhSnap(id,"",true)}catch(e){}}
function vhRestore(id,v){const r=norm(Object.assign({schema:"federation-graph",rtv:2},JSON.parse(v.s)));if(!r.d)return false;vhSnap(id,"Before restoring “"+vhName(v)+"”",true,true);const m=pjMeta(id);loadImgs(r.d);
if(id===S.pj.cur){S.d=r.d;S.sel=null;S.ms=new Set();S.selL=null;S.wl=new Set();S.selG=null;S.gl=new Set();save();render()}else{pjStore(id,r.d);if(m){m.t=Date.now();if(m.gh){m.dirty=true;m.v=(m.v||0)+1;ghQueue(m.id)}}pjWrite()}return true}
function vhExport(id,v){const m=pjMeta(id),r=norm(Object.assign({schema:"federation-graph",rtv:2},JSON.parse(v.s)));if(!m||!r.d)return;const d=r.d;
dlJson(m.name+" "+new Date(v.t).toISOString().slice(0,16).replace(/[T:]/g,"-"),{schema:"federation-graph",version:1,nodes:d.nodes,links:d.links,groups:d.groups||[],tcol:d.tcol||{},torder:d.torder||[],deftype:d.deftype||"",rtv:2,imgs:imgsFor(d)})}
function vhView(id,host,back){const m=pjMeta(id);if(!m)return;
const paint=()=>{const a=vhLoad(id).slice().reverse(),nm=h("input",{placeholder:"Name this version (optional)","aria-label":"Version name",maxlength:"80",style:"flex:1;margin:0"}),
sv=h("button",{style:"background:var(--ac);color:var(--onAc);font-weight:600",on:{click:()=>{note(vhSnap(id,nm.value.trim(),false,true)?"Version saved":"Nothing has changed since the last version");paint()}}},"Save version"),
row=v=>h("div",{style:"display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--bd)"},
h("div",{style:"flex:1;min-width:0"},h("div",{style:"font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap",title:vhName(v)},vhName(v)),h("div",{cls:"mu",style:"font-size:11px"},vhWhen(v.t)+" · "+v.nn+" nodes · "+v.nl+" links"+(v.a?" · automatic":""))),
h("button",{on:{click:async()=>{if(!await ask("Restore “"+vhName(v)+"” from "+vhWhen(v.t)+"? Your current state is saved as a version first, so you can come back to it.",{ok:"Restore"}))return;if(vhRestore(id,v)){note("Restored · "+vhName(v));paint()}else note("This version could not be restored")}}},"Restore"),
h("button",{on:{click:()=>vhExport(id,v)}},"Export"),
h("button",{cls:"dg","aria-label":"Delete this version",title:"Delete",on:{click:async()=>{if(!await ask("Delete this version? This can't be undone.",{ok:"Delete",danger:true}))return;const l=vhLoad(id).filter(x=>x.i!==v.i);vhStore(id,l);paint()}}},"✕"));
host.replaceChildren(h("div",{style:"display:flex;align-items:center;margin-bottom:4px"},h("b",{style:"font-size:15px;flex:1"},"Version history · "+m.name),h("button",{on:{click:back}},"Back")),
h("p",{cls:"mu",style:"font-size:12px;line-height:1.5;margin:6px 0 10px"},"Versions are kept in this browser. One is saved automatically as you work (at most every 5 minutes), before a restore and when you save to GitHub. Restoring saves your current state first, so you can always go back."),
h("div",{style:"display:flex;gap:6px;margin-bottom:10px"},nm,sv),
h("div",{style:"max-height:46vh;overflow:auto;border:1px solid var(--bd);border-radius:8px;padding:0 10px"},...(a.length?a.map(row):[h("div",{cls:"mu",style:"padding:12px 0"},"No versions yet")])))};paint()}
function openProjects(){if($("pm"))return;const prev=document.activeElement;let renaming=null,after=null,dragId=null,sub=false,mn=null,mnBtn=null,mnLast=[null,0],pend=false;
const box=h("div",{cls:"box",style:"width:min(600px,94vw);max-height:86vh;overflow:auto"}),ov=h("div",{id:"pm",role:"dialog","aria-modal":"true","aria-label":"Project management"},box);
const close=()=>{document.removeEventListener("keydown",kh,true);ov.remove();closePM=null;PJL=null;if(prev&&prev.focus)prev.focus()};closePM=close;
const kh=e=>{if(e.key!=="Escape"||$("mdl"))return;e.preventDefault();e.stopPropagation();if(mn)closeMenu(true);else if(renaming){renaming=null;after=null;list()}else if(sub){sub=false;list()}else close()};
const commit=(id,v)=>{const m=S.pj.list.find(p=>p.id===id);if(m&&v.trim()){m.name=v.trim().slice(0,60);if(m.gh){m.dirty=true;m.v=(m.v||0)+1;ghQueue(m.id)}pjWrite()}renaming=null;const go=after===id;after=null;updProj();if(go){pjOpen(id);close()}else list()};
const make=(name,d)=>{const id=pjNew(name,d);renaming=id;after=id;list()};
const clr=()=>box.querySelectorAll(".dropb,.dropa").forEach(x=>x.classList.remove("dropb","dropa"));
const getD=m=>m.id===S.pj.cur?S.d:pjData(m.id);
const IC={more:'<circle cx="3" cy="8" r="1.3" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none"/><circle cx="13" cy="8" r="1.3" fill="currentColor" stroke="none"/>',x:'<path d="M4 4l8 8M12 4l-8 8"/>',up:'<path d="M8 11V3M4.5 6.5 8 3l3.5 3.5M3.5 13.5h9"/>',dn:'<path d="M8 3v8M4.5 7.5 8 11l3.5-3.5M3.5 13.5h9"/>'},
icon=k=>{const e=h("span",{"aria-hidden":"true",style:"display:flex"});e.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';return e};
function closeMenu(fo,nr){if(!mn)return;mn.remove();mn=null;const b=mnBtn;mnBtn=null;if(b){b.setAttribute("aria-expanded","false");if(fo&&b.isConnected)b.focus()}if(pend&&!nr){pend=false;list()}}
function openMenu(btn,items){closeMenu(false,true);mnBtn=btn;btn.setAttribute("aria-expanded","true");
const m=h("div",{cls:"pmenu",role:"menu"},items.filter(Boolean).map(it=>it==="-"?h("hr",{role:"separator"}):h("button",{role:"menuitem",cls:it.d?"dg":null,on:{click:()=>{closeMenu(false,true);it.f()}}},it.t)));
m.addEventListener("keydown",e=>{const b=[...m.querySelectorAll("button")],i=b.indexOf(document.activeElement),mv=n=>{e.preventDefault();b[(n+b.length)%b.length].focus()};if(e.key==="ArrowDown")mv(i+1);else if(e.key==="ArrowUp")mv(i<0?-1:i-1);else if(e.key==="Home")mv(0);else if(e.key==="End")mv(-1);else if(e.key==="Tab")closeMenu(false)});
ov.append(m);mn=m;const r=btn.getBoundingClientRect(),w=m.offsetWidth,hh=m.offsetHeight;m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+"px";m.style.top=(r.bottom+4+hh>innerHeight-8?Math.max(8,r.top-4-hh):r.bottom+4)+"px";const f=m.querySelector("button");if(f)f.focus()}
const mbtn=(lab,items)=>{const b=h("button",{cls:"ib mb","aria-label":lab,"aria-haspopup":"menu","aria-expanded":"false",title:lab,on:{click:()=>{if(mnLast[0]===b&&Date.now()-mnLast[1]<300)return;openMenu(b,typeof items==="function"?items():items)}}},icon("more"));return b};
function list(){closeMenu(false,true);box.replaceChildren();
box.append(h("div",{style:"display:flex;align-items:center;gap:4px;margin-bottom:8px"},h("b",{style:"font-size:15px;flex:1"},"Projects"),
h("button",{on:{click:()=>make("Untitled project",{nodes:[],links:[]})}},"+ New project"),
mbtn("More options",()=>[{t:"Import JSON…",f:()=>$("fi").click()},{t:ghOk()?"GitHub settings ✓":"Connect GitHub…",f:()=>{sub=true;ghSetup(box,()=>{sub=false;list()})}},ghOk()?{t:"Load from GitHub",f:()=>{sub=true;ghBrowse(box,()=>{sub=false;list()})}}:null]),
h("button",{cls:"ib","aria-label":"Close",title:"Close (Esc)",on:{click:close}},icon("x"))));
const rows=S.pj.list.map(m=>{const cur=m.id===S.pj.cur,d=getD(m);
const nameCell=renaming===m.id?h("input",{value:m.name,"aria-label":"Project name",on:{keydown:e=>{if(e.key==="Enter")commit(m.id,e.target.value)}}}):h("span",null,m.name);
const swOn=()=>{m.gh=true;if(!m.rv)m.dirty=true;m.v=(m.v||0)+1;pjWrite();updProj();list()},
swKnob=h("span",{style:"position:absolute;top:2px;left:"+(m.gh?"18px":"2px")+";width:16px;height:16px;border-radius:50%;background:var(--tx);transition:left .12s"}),
sw=h("button",{role:"switch","aria-checked":String(!!m.gh),"aria-label":"Sync “"+m.name+"” with GitHub",title:"GitHub sync",style:"position:relative;width:38px;height:22px;border-radius:11px;padding:0;border:1px solid var(--bd);flex:none;background:"+(m.gh?"var(--ac)":"var(--p2,transparent)"),
on:{click:()=>{if(m.gh){m.gh=false;pjWrite();updProj();list();return}if(ghOk())swOn();else{sub=true;ghSetup(box,()=>{sub=false;list()},()=>{sub=false;swOn()})}}}},swKnob),
g=GST[m.id]||{},dot=g.s==="saving"?"var(--mu)":g.s==="conflict"||g.s==="error"?"#f08a8a":g.s==="behind"?"#56a5f5":(m.dirty||!m.rv)?"#f2c94c":"#6fcf97",
gTd=h("td",{style:"white-space:nowrap;text-align:right"},h("div",{style:"display:flex;align-items:center;justify-content:flex-end;gap:2px"},
m.gh?(g.s==="conflict"?h("button",{style:"color:#f2c94c",on:{click:()=>{sub=true;ghConflict(m.id,box,()=>{sub=false;list()})}}},"Resolve…"):[
h("span",{role:"img","aria-label":ghLine(m),title:ghLine(m),style:"width:8px;height:8px;border-radius:50%;margin:0 6px;flex:none;background:"+dot}),
g.s==="error"?h("span",{style:"color:#f08a8a;font-size:11px;margin-right:4px"},"Sync error"):null,
h("button",{cls:"ib",title:"Save to GitHub","aria-label":"Save to GitHub",on:{click:()=>{GETAG="";ghPush(m.id)}}},icon("up")),
h("button",{cls:"ib"+(g.s==="behind"?" on":""),title:"Reload latest","aria-label":"Reload latest from GitHub",on:{click:async()=>{if(m.dirty&&!await ask("Discard your unsaved changes and load the latest from GitHub?",{ok:"Load latest",danger:true}))return;ghPull(m.id)}}},icon("dn"))]):null,
sw,
mbtn("Project actions",[
{t:"Rename",f:()=>{renaming=m.id;after=null;list()}},
{t:"Duplicate",f:()=>{if(d){pjNew(m.name+" (copy)",JSON.parse(JSON.stringify(d)));list()}}},
{t:"History",f:()=>{sub=true;vhView(m.id,box,()=>{sub=false;list()})}},
{t:"Export",f:()=>{if(d)dlJson(m.name,{schema:"federation-graph",version:1,nodes:d.nodes,links:d.links,groups:d.groups||[],tcol:d.tcol||{},torder:d.torder||[],deftype:d.deftype||"",rtv:2,imgs:imgsFor(d)})}},
"-",
{t:"Delete",d:1,f:async()=>{if(!await ask("Delete project '"+m.name+"'? This can't be undone. Export it first if you may need it."+(m.gh?" The copy on GitHub is kept; use Load from GitHub to get it back.":""),{ok:"Delete",danger:true}))return;
S.pj.list=S.pj.list.filter(p=>p.id!==m.id);try{localStorage.removeItem(PD(m.id));localStorage.removeItem(VHK(m.id))}catch(e){}
if(cur){const nx=S.pj.list.find(p=>pjData(p.id));if(nx)pjOpen(nx.id);else{const e0={nodes:[],links:[]};pjOpen(pjNew("My project",e0),e0)}}pjWrite();list()}}])));
const go=()=>{if(renaming)return;if(!cur)pjOpen(m.id);close()};
const tr=h("tr",{cls:cur?"cur":null,tabindex:"0","aria-current":cur?"true":null,draggable:renaming===m.id?null:"true",on:{click:e=>{if(!e.target.closest("button,input"))go()},keydown:e=>{if(e.key==="Enter"&&e.target===tr)go()},
dragstart:e=>{dragId=m.id;if(e.dataTransfer){e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",m.id)}catch(x){}}tr.classList.add("dragging")},
dragover:e=>{if(!dragId||dragId===m.id)return;e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect="move";const r=tr.getBoundingClientRect();clr();tr.classList.add(e.clientY<r.top+r.height/2?"dropb":"dropa")},
dragleave:()=>tr.classList.remove("dropb","dropa"),
drop:e=>{if(!dragId)return;e.preventDefault();const r=tr.getBoundingClientRect(),before=e.clientY<r.top+r.height/2,L=S.pj.list,si=L.findIndex(q=>q.id===dragId);
if(si<0||dragId===m.id){dragId=null;list();return}const[it]=L.splice(si,1);let ti=L.findIndex(q=>q.id===m.id);if(!before)ti++;L.splice(ti,0,it);dragId=null;pjWrite();list()},
dragend:()=>{dragId=null;clr();tr.classList.remove("dragging")}}},
h("td",{cls:"mu dh",style:"width:16px;padding-right:0","aria-hidden":"true",title:"Drag to reorder"},"⋮⋮"),
h("td",null,nameCell,h("div",{cls:"mu",style:"font-size:11px;margin-top:2px"},(d?d.nodes.length+" node"+(d.nodes.length===1?"":"s")+" · "+d.links.length+" link"+(d.links.length===1?"":"s"):"unreadable")+" · "+new Date(m.t).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}))),gTd);return tr});
box.append(h("table",{cls:"ct"},h("tbody",null,rows)));
const ri=box.querySelector("tbody input");if(ri){ri.focus();ri.select()}}
PJL=()=>{if(renaming||sub)return;if(mn)pend=true;else list()};ov.addEventListener("pointerdown",e=>{if(mn){if(!mn.contains(e.target)){mnLast=[mnBtn,Date.now()];closeMenu()}return}if(e.target===ov)close()});box.addEventListener("scroll",()=>closeMenu(),{passive:true});document.body.append(ov);document.addEventListener("keydown",kh,true);list()}
