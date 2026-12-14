"use strict";
// node appearance controls (single + multi): badge position, background, text colour, justification, B/I/U
const NSK=["nbp","nbg","ntc","nta","nfb","nfi","nfu"],hexOk=v=>/^#[0-9a-f]{6}$/i.test(v||"");
function nsSp(n){const o={};if(n.nbp==="m"||n.nbp==="b")o.nbp=n.nbp;if(n.nta==="l"||n.nta==="r")o.nta=n.nta;if(hexOk(n.nbg))o.nbg=n.nbg;if(hexOk(n.ntc))o.ntc=n.ntc;["nfb","nfi","nfu"].forEach(k=>{if(n[k]===true)o[k]=true});return o}
function nodeStyleCtl(ns,ch){const same=f=>ns.every(n=>f(n)===f(ns[0]))?f(ns[0]):null,lbl=(t,v)=>h("div",{cls:"mu",style:"font-size:11px;margin:12px 0 6px"},t+(v==null?" (mixed)":"")),
seg=(opts,cur,fn)=>h("div",{style:"display:flex;gap:2px;flex-wrap:wrap"},opts.map(([v,t,ti])=>h("button",{cls:cur===v?"on":"",title:ti||t,"aria-pressed":String(cur===v),on:{click:()=>ch(n=>fn(n,v))}},t))),
clr=(cur,key,auto)=>{const ci=h("input",{type:"color",cls:"cs",value:cur||auto,title:"Custom colour",style:"width:22px;height:22px;padding:0;border:0;background:none",on:{input:e=>{ns.forEach(n=>{n[key]=e.target.value});draw()},change:()=>{save();render()}}});
return h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;align-items:center"},h("button",{cls:cur===""?"on":"",title:"Default",on:{click:()=>ch(n=>{delete n[key]})}},"auto"),PAL.map(c=>h("button",{"aria-label":"Colour "+c,title:c,style:"width:18px;height:18px;padding:0;border-radius:50%;background:"+c+";border:2px solid "+(cur===c?"var(--tx)":"transparent"),on:{click:()=>ch(n=>{n[key]=c})}})),ci)},
tg=(key,t,ti,sty)=>{const on=same(n=>!!n[key]);return h("button",{cls:on?"on":"","aria-pressed":String(!!on),title:ti+(on==null?" (mixed)":""),"aria-label":ti,style:sty,on:{click:()=>ch(n=>{if(on)delete n[key];else n[key]=true})}},t)},
bp=same(n=>n.nbp||"t"),bg=same(n=>hexOk(n.nbg)?n.nbg:""),tc=same(n=>hexOk(n.ntc)?n.ntc:""),ta=same(n=>n.nta||"c");
return[h("div",{style:"height:6px"}),lbl("Badge position",bp),seg([["t","Top"],["m","Middle"],["b","Bottom"]],bp,(n,v)=>{if(v==="t")delete n.nbp;else n.nbp=v}),
lbl("Background",bg),clr(bg,"nbg",T.nd),lbl("Text colour",tc),clr(tc,"ntc",T.nt),
lbl("Text justification",ta),seg([["l","Left"],["c","Centre"],["r","Right"]],ta,(n,v)=>{if(v==="c")delete n.nta;else n.nta=v}),
lbl("Text style",1),h("div",{style:"display:flex;gap:2px;margin-bottom:8px"},tg("nfb","B","Bold","font-weight:700;min-width:30px"),tg("nfi","I","Italic","font-style:italic;min-width:30px"),tg("nfu","U","Underline","text-decoration:underline;min-width:30px")),
h("button",{on:{click:()=>ch(n=>{NSK.forEach(k=>delete n[k])})}},"Reset appearance")]}
function multiEdit(){return multiEdit0()}
function multiEdit0(){const all=[...S.ms].map(N).filter(Boolean),ns=all.filter(n=>!n.kind),nt=all.filter(n=>n.kind==="note"),ch=f=>{ns.forEach(f);save();render()},same=f=>ns.every(n=>f(n)===f(ns[0]))?f(ns[0]):null;
const txt=nt.length?[h("h3",null,"Text ("+nt.length+(nt.length===1?" note":" notes")+")"),...noteCtl(nt)]:[],im=all.filter(n=>n.kind==="image"),imc=im.length?[h("h3",null,"Images ("+im.length+")"),...imgMultiCtl(im)]:[];if(!ns.length)return[...imc,...txt];
const mk=same(n=>n.marker||"auto"),col=same(n=>n.color||""),ty=same(n=>n.type),types=typeList();
const dl=h("datalist",{id:"tl"},["model","group","reference","strategy"].concat(types).filter((v,i,a)=>a.indexOf(v)===i).map(t=>h("option",{value:t})));
const tin=h("input",{list:"tl",value:ty==null?"":ty,placeholder:ty==null?"Mixed · type to set all":"","aria-label":"Type for all selected nodes"}),setT=()=>{const v=tin.value.trim();if(v){setType(ns,v);save();render()}};
tin.addEventListener("keydown",e=>{if(e.key==="Enter")setT()});
const lbl=t=>h("div",{cls:"mu",style:"font-size:11px;margin-bottom:6px"},t);
const ap=h("details",{open:S.ap?"":null,on:{toggle:e=>{S.ap=e.target.open}}},h("summary",null,"Appearance"),
lbl("Shape"+(mk==null?" (mixed)":"")),
h("div",{style:"display:flex;gap:2px;flex-wrap:wrap;margin-bottom:12px"},MARKS.map(x=>h("button",{cls:mk===x?"on":"",title:x,"aria-label":"Shape "+x,"aria-pressed":String(mk===x),on:{click:()=>ch(n=>{n.marker=x})}},x==="auto"?"auto":(()=>{const v=s("svg",{viewBox:"-8 -8 16 16",width:16,height:16});v.append(markEl(x,0,0,"currentColor"));return v})()))),
lbl("Color"+(col==null?" (mixed)":"")),
h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;align-items:center"},PAL.map(c=>h("button",{"aria-label":"Color "+c,title:c,style:"width:20px;height:20px;padding:0;border-radius:50%;background:"+c+";border:2px solid "+(col===c?"var(--tx)":"transparent"),on:{click:()=>ch(n=>{n.color=c})}})),h("button",{cls:col===""?"on":"",on:{click:()=>ch(n=>{n.color=""})}},"auto")),...nodeStyleCtl(ns,ch));
const pk=h("input",{placeholder:"Name","aria-label":"Property name"}),pv=h("input",{placeholder:"Value","aria-label":"Property value"}),
setP=()=>{const k=pk.value.trim();if(!k)return;const v=pv.value;ch(n=>{const e=n.props.find(q=>q[0]===k);if(e)e[1]=v;else n.props.push([k,v])})};
pv.addEventListener("keydown",e=>{if(e.key==="Enter")setP()});
const gs=G(),gsel=gs.length?[h("h3",null,"Add to existing group"),h("div",{cls:"kv"},h("select",{"aria-label":"Existing group",on:{change:e=>{const v=e.target.value;if(v){all.forEach(n=>{n.gid=v});save();render()}}}},h("option",{value:""},"Choose group…"),gs.map(g=>h("option",{value:g.id},g.name||"Untitled group"))))]:[];
return[dl,h("h3",null,"Type"),h("div",{cls:"kv"},tin,h("button",{cls:"on",on:{click:setT}},"Apply")),h("div",{style:"height:6px"}),ap,
h("h3",null,"Set property on all selected"),h("div",{cls:"kv"},pk,pv),h("button",{on:{click:setP}},"Set property"),...gsel,...txt,...imc]}

function openTypes(){if($("pm"))return;const prev=document.activeElement;
const box=h("div",{cls:"box",style:"width:min(620px,94vw);max-height:86vh;overflow:auto"}),ov=h("div",{id:"pm",role:"dialog","aria-modal":"true","aria-label":"Manage types"},box);
const close=()=>{document.removeEventListener("keydown",kh,true);ov.remove();if(prev&&prev.focus)prev.focus()};
const kh=e=>{if(e.key==="Escape"&&!$("mdl")){e.preventDefault();e.stopPropagation();close()}};
const tl=()=>{const m=new Map;S.d.nodes.filter(n=>!n.kind).forEach(n=>m.set(n.type,(m.get(n.type)||0)+1));return typeList().map(t=>[t,m.get(t)])};
let dragT=null;const clr=()=>box.querySelectorAll(".dropb,.dropa").forEach(x=>x.classList.remove("dropb","dropa"));
const done=()=>{save();render();list()};
const retype=(t,v)=>{const ord=typeList(),had=ord.includes(v);S.d.nodes.forEach(n=>{if(n.type===t)n.type=v});if(!had)S.d.torder=ord.map(x=>x===t?v:x);else S.d.torder=ord.filter(x=>x!==t);const tc=S.d.tcol;if(tc&&tcOf(t)){if(!had)tc[v]=tc[t];delete tc[t]}done()};
const rename=async(t,v)=>{v=v.trim();if(!v||v===t){list();return}
if(S.d.nodes.some(n=>n.type===v)&&!await ask("A type named \u201c"+v+"\u201d already exists.\nMerge \u201c"+t+"\u201d into it?",{ok:"Merge"})){list();return}retype(t,v)};
const setCol=(t,c)=>{(S.d.tcol=S.d.tcol||{})[t]=c;done()};
function list(){box.replaceChildren();const L=tl();
box.append(h("div",{style:"display:flex;align-items:center;gap:6px;margin-bottom:6px"},h("b",{style:"font-size:15px;flex:1"},"Types"),h("button",{on:{click:close}},"Close")),
h("p",{cls:"mu",style:"margin:0 0 12px;font-size:11px"},"Drag the ⋮⋮ handle to reorder types (this sets the legend order). Rename a type to change it on every node of that type; renaming to an existing name merges them. A node with its own colour keeps it. Choose which type new nodes get in the “New nodes” column."));
if(!L.length){box.append(h("p",{cls:"mu"},"No nodes yet."));return}
const rows=L.map(([t,c])=>{const custom=tcOf(t)!==autoCol(t);
const cp=h("input",{type:"color",value:typeCol(t),"aria-label":"Colour for "+t,title:"Type colour",style:"width:34px;height:26px;padding:0;border:0;background:none;cursor:pointer",on:{change:e=>setCol(t,e.target.value)}}),
ni=h("input",{value:t,"aria-label":"Type name",on:{keydown:e=>{if(e.key==="Enter")e.target.blur()},change:e=>rename(t,e.target.value)}}),
mg=h("select",{"aria-label":"Merge "+t+" into",on:{change:async e=>{const v=e.target.value;if(!v)return;if(await ask("Move all "+c+" node(s) of type \u201c"+t+"\u201d into \u201c"+v+"\u201d?",{ok:"Merge"}))retype(t,v);else list()}}},h("option",{value:""},"Merge into…"),L.filter(x=>x[0]!==t).map(x=>h("option",{value:x[0]},x[0])));
const tr=h("tr",{on:{dragover:e=>{if(dragT==null||dragT===t)return;e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect="move";const r=tr.getBoundingClientRect();clr();tr.classList.add(e.clientY<r.top+r.height/2?"dropb":"dropa")},dragleave:()=>tr.classList.remove("dropb","dropa"),
drop:e=>{if(dragT==null)return;e.preventDefault();const r=tr.getBoundingClientRect(),before=e.clientY<r.top+r.height/2,ord=typeList(),from=dragT;dragT=null;if(from===t){list();return}const o=ord.filter(x=>x!==from);let ti=o.indexOf(t);if(!before)ti++;o.splice(ti,0,from);S.d.torder=o;done()}}},
h("td",{cls:"mu",style:"width:16px;padding-right:0;cursor:grab",draggable:"true",title:"Drag to reorder","aria-label":"Drag to reorder "+t,on:{dragstart:e=>{dragT=t;if(e.dataTransfer){e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",t);e.dataTransfer.setDragImage(tr,10,10)}catch(x){}}tr.classList.add("dragging")},dragend:()=>{dragT=null;clr();tr.classList.remove("dragging")}}},"⋮⋮"),
h("td",{style:"width:42px"},cp),h("td",null,ni),h("td",{cls:"mu",style:"white-space:nowrap"},c+(c===1?" node":" nodes")),h("td",{style:"text-align:center"},(()=>{const r=h("input",{type:"radio",name:"deftype","aria-label":"Use "+t+" for new nodes",title:"Default for new nodes",on:{change:()=>{S.d.deftype=t;save();render();list()}}});r.checked=defType()===t;return r})()),
h("td",{style:"white-space:nowrap"},h("button",{on:{click:()=>{const ids=S.d.nodes.filter(n=>n.type===t).map(n=>n.id);close();setSel(new Set(ids));render()}}},"Select"),custom?h("button",{on:{click:()=>{S.d.tcol[t]=autoCol(t);done()}}},"Reset"):null),h("td",null,mg));return tr});
box.append(h("table",{cls:"ct"},h("thead",null,h("tr",null,h("th",null,""),h("th",null,""),h("th",null,"Type"),h("th",null,"Used by"),h("th",{style:"white-space:nowrap"},"New nodes"),h("th",null,""),h("th",null,""))),h("tbody",null,rows)))}
ov.addEventListener("pointerdown",e=>{if(e.target===ov)close()});document.body.append(ov);document.addEventListener("keydown",kh,true);list()}
window.addEventListener("keydown",e=>{if(e.key===" "&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)&&!(e.target.closest&&e.target.closest("[data-id]"))&&!$("mdl")&&!$("pm")){e.preventDefault();S.space=true;cv.style.cursor="grab"}});
window.addEventListener("blur",()=>{S.space=false;cv.style.cursor=""});
window.addEventListener("keyup",e=>{if(e.key===" "){S.space=false;if(!drag)cv.style.cursor=""}});
let ED=null;
function inlineEdit(o){if(ED)ED.end(true);
const inp=h("input",{value:o.val,"aria-label":o.label,spellcheck:"false",maxlength:"200",style:"position:fixed;z-index:30;left:"+o.x+"px;top:"+o.y+"px;width:"+o.w+"px;height:"+o.ht+"px;font-size:"+o.fs+"px;padding:0 10px;border:1.5px solid var(--ac);border-radius:"+o.r+"px;background:var(--box);color:var(--tx);box-shadow:0 4px 16px rgba(0,0,0,.4)"});
let fin=false;
const end=ok=>{if(fin)return;fin=true;ED=null;const v=inp.value.trim();inp.remove();if(ok&&v&&v!==o.val){o.set(v);save();render()}else draw()};
inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"){e.preventDefault();end(true)}else if(e.key==="Escape"){e.preventDefault();end(false)}});
inp.addEventListener("blur",()=>end(true));
document.body.append(inp);ED={end,key:o.key};inp.focus();inp.select();setTimeout(()=>{if(!fin&&document.activeElement!==inp){inp.focus();inp.select()}},0)}
function renameNode(id){const n=N(id);if(!n)return;if(ED&&ED.key===id)return;if(ED)ED.end(true);
const old=n.name,inp=richBox(n.name,"Rename node (Shift+Enter for a new line, Ctrl+B / I / U to format)");
const place=()=>{const r=cv.getBoundingClientRect(),[a,b]=dim(n),k=S.k;Object.assign(inp.style,{position:"fixed",zIndex:30,left:(r.left+S.vx+(n.x-a)*k)+"px",top:(r.top+S.vy+(n.y-b)*k)+"px",width:2*a*k+"px",height:2*b*k+"px",fontSize:12*k+"px",fontWeight:n.type==="group"?600:400,padding:9.5*k+"px "+30*k+"px 0",margin:0,textAlign:"center",resize:"none",overflow:"hidden",whiteSpace:"pre",fontFamily:"inherit",lineHeight:LH*k+"px",border:"0",outline:"none",background:"transparent",color:"var(--tx)",borderRadius:9*k+"px",boxSizing:"border-box"})};
let fin=false;
const end=ok=>{if(fin)return;fin=true;ED=null;S.ed=null;const v=trimRT(inp.value);inp.remove();if(ok&&strip(v).trim()){n.name=v;if(v!==old)save()}else n.name=old;render()};
inp.addEventListener("input",()=>{n.name=inp.value;place();draw()});
inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();end(true)}else if(e.key==="Escape"){e.preventDefault();end(false)}});
inp.addEventListener("blur",()=>end(true));
S.ed=id;ED={end,key:id};place();document.body.append(inp);draw();inp.focus();inp.select();setTimeout(()=>{if(!fin&&document.activeElement!==inp){inp.focus();inp.select()}},0)}
function cropOn(id){const n=N(id);if(!n||n.kind!=="image"||!IMG.has(n.img))return;S.crop=id;S.sel=id;S.ms=new Set();S.selL=null;S.selG=null;render()}
// image border: on/off, thickness, colour, line type
const ibSp=n=>{const o={};if(n.ib===true){o.ib=true;o.ibw=Math.max(1,Math.min(24,Math.round(+n.ibw)||2));if(hexOk(n.ibc))o.ibc=n.ibc;if(n.ibs==="dash"||n.ibs==="dot")o.ibs=n.ibs}return o};
function resetCrop(n){const c=ic(n),nw=n.nw||100,nh=n.nh||100,sc=n.w/(c.w*nw),[a0,b0]=idim(n),L=n.x-a0-c.x*nw*sc,T=n.y-b0-c.y*nh*sc;delete n.cx;delete n.cy;delete n.cw;delete n.ch;n.w=nw*sc;n.x=L+n.w/2;n.y=T+imgH(n)/2}
function keepTLn(n,f){const[a,b]=idim(n),l=n.x-a,t=n.y-b;f();const[a2,b2]=idim(n);n.x=l+a2;n.y=t+b2}
// border controls for one image ([n]) or several selected images
function imgBorderCtl(ns){const set=f=>{ns.forEach(f);save();render()},same=f=>ns.every(n=>f(n)===f(ns[0]))?f(ns[0]):null,cnt=ns.filter(n=>n.ib).length,on=cnt>0,cb=h("input",{type:"checkbox"});cb.checked=cnt===ns.length;cb.indeterminate=cnt>0&&cnt<ns.length;cb.addEventListener("change",()=>set(n=>{if(cb.checked)n.ib=true;else delete n.ib}));
const out=[h("label",{style:"flex-direction:row;align-items:center;gap:8px;margin:4px 0 10px;color:var(--tx);font-size:13px;cursor:pointer"},cb,"Border"+(cb.indeterminate?" (mixed)":""))];if(!on)return out;
const w=same(n=>n.ibw||2),rg=h("input",{type:"range",min:1,max:20,step:1,value:w==null?(ns[0].ibw||2):w,"aria-label":"Border thickness",style:"flex:1"}),val=h("span",{cls:"mu",style:"width:44px;text-align:right;font-size:12px"},w==null?"mixed":w+" px");
rg.addEventListener("input",()=>{ns.forEach(n=>{n.ibw=+rg.value});val.textContent=rg.value+" px";draw()});rg.addEventListener("change",()=>{save();render()});
const cur=same(n=>hexOk(n.ibc)?n.ibc:""),ci=h("input",{type:"color",cls:"cs",value:hexOk(cur)?cur:"#ffffff",title:"Custom colour",style:"width:22px;height:22px;padding:0;border:0;background:none",on:{input:e=>{ns.forEach(n=>{n.ibc=e.target.value});draw()},change:()=>{save();render()}}}),lb=t=>h("div",{cls:"mu",style:"font-size:11px;margin:0 0 6px"},t);
out.push(lb("Thickness"),h("div",{style:"display:flex;align-items:center;gap:8px;margin-bottom:10px"},rg,val),lb("Colour"),
h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px"},h("button",{cls:cur===""?"on":"",title:"Default colour",on:{click:()=>set(n=>{delete n.ibc})}},"auto"),PAL.map(c=>h("button",{title:c,"aria-label":"Colour "+c,style:"width:18px;height:18px;padding:0;border-radius:50%;background:"+c+";border:2px solid "+(cur===c?"var(--tx)":"transparent"),on:{click:()=>set(n=>{n.ibc=c})}})),ci),
lb("Line type"),h("div",{style:"display:flex;gap:2px;margin-bottom:12px"},[["solid","Solid"],["dash","Dash"],["dot","Dot"]].map(([v,t])=>{const act=same(n=>n.ibs||"solid")===v;return h("button",{cls:act?"on":"","aria-pressed":String(act),on:{click:()=>set(n=>{if(v==="solid")delete n.ibs;else n.ibs=v})}},t)})));return out}
// properties that can be set on several images at once
function imgMultiCtl(ims){const ch=f=>{ims.forEach(f);save();render()},same=f=>ims.every(n=>f(n)===f(ims[0]))?f(ims[0]):null,rv=same(n=>Math.round((n.rot||0)*10)/10),wv=same(n=>Math.round(n.w)),
rot=h("input",{type:"number",step:1,min:-180,max:180,value:rv==null?"":rv,placeholder:rv==null?"Mixed":"","aria-label":"Rotation for all selected images",on:{change:e=>{if(e.target.value==="")return;let r=+e.target.value||0;r=((r+180)%360+360)%360-180;ch(n=>{if(r)n.rot=r;else delete n.rot})}}}),
wd=h("input",{type:"number",step:1,min:24,max:4000,value:wv==null?"":wv,placeholder:wv==null?"Mixed":"","aria-label":"Width for all selected images",on:{change:e=>{const v=Math.round(+e.target.value);if(!(v>=24))return;ch(n=>keepTLn(n,()=>{n.w=Math.min(4000,v)}))}}}),
cropped=ims.some(n=>{const c=ic(n);return c.x>0||c.y>0||c.w<1||c.h<1});
return[h("label",null,"Width (px)",wd),h("label",null,"Rotation (°)",rot),
h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px"},h("button",{on:{click:()=>ch(n=>keepTLn(n,()=>{n.w=Math.max(24,Math.round(ic(n).w*(n.nw||100)))}))}},"Original size"),ims.some(n=>n.rot)?h("button",{on:{click:()=>ch(n=>{delete n.rot})}},"Reset rotation"):null,cropped?h("button",{on:{click:()=>{S.crop=null;ims.forEach(resetCrop);save();render()}}},"Reset crop"):null),...imgBorderCtl(ims)]}
function imagePanel(p,n){const gs=G(),c=ic(n),cropped=c.x>0||c.y>0||c.w<1||c.h<1,gsel=h("select",{"aria-label":"Group",on:{change:e=>{const v=e.target.value;if(v)n.gid=v;else delete n.gid;save();render()}}},h("option",{value:""},"(none)"),gs.map(g=>h("option",{value:g.id,selected:g.id===n.gid},g.name||"Untitled group")));
const keepTL=f=>{const[a,b]=idim(n),l=n.x-a,t=n.y-b;f();const[a2,b2]=idim(n);n.x=l+a2;n.y=t+b2;save();render()};
p.append(h("h3",null,"Image"),h("label",null,"Name",h("input",{value:n.name||"",placeholder:"Image name","aria-label":"Image name",on:{change:e=>{n.name=e.target.value.trim();save();render()}}})),h("p",{cls:"mu",style:"font-size:11px;margin:0 0 12px"},S.crop===n.id?"Drag the handles or the window to crop · Enter or double-click to finish.":"Double-click to crop · drag a corner to resize · drag the round handle on top to rotate (Shift snaps to 45°). Cropping shows the image upright."),
h("div",{style:"display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px"},S.crop===n.id?h("button",{cls:"on",on:{click:()=>{S.crop=null;save();render()}}},"Done"):h("button",{on:{click:()=>cropOn(n.id)}},"Crop"),
cropped?h("button",{on:{click:()=>{S.crop=null;resetCrop(n);save();render()}}},"Reset crop"):null,
h("button",{on:{click:()=>keepTL(()=>{n.w=Math.max(24,Math.round(c.w*(n.nw||100)))})}},"Original size"),n.rot?h("button",{on:{click:()=>{delete n.rot;save();render()}}},"Reset rotation"):null),
h("label",null,"Rotation (°)",h("input",{type:"number",step:1,min:-180,max:180,value:Math.round((n.rot||0)*10)/10,on:{change:e=>{let r=+e.target.value||0;r=((r+180)%360+360)%360-180;if(r)n.rot=r;else delete n.rot;save();render()}}})),
...imgBorderCtl([n]),h("label",null,"Group",gsel),...(n.gid&&GR(n.gid)?[h("div",{style:"margin:-4px 0 12px"},h("button",{on:{click:ungroupSel}},"Remove from group"))]:[]))}
function editNode(id){const n=N(id);if(!n)return;if(n.kind==="note")editNote(id);else if(n.kind==="image")cropOn(id);else renameNode(id)}
function editNote(id){const n=N(id);if(!n||n.kind!=="note")return;if(ED&&ED.key===id)return;if(ED)ED.end(true);
const old=n.name,inp=richBox(n.name,"Edit note text (Ctrl+B / I / U to format)");
const place=()=>{const r=cv.getBoundingClientRect(),[a,b]=dim(n),k=S.k;Object.assign(inp.style,{position:"fixed",zIndex:30,left:(r.left+S.vx+(n.x-a)*k)+"px",top:(r.top+S.vy+(n.y-b)*k)+"px",width:Math.max(2*a*k,40)+"px",height:2*b*k+"px",fontSize:nfs(n)*k+"px",fontFamily:FF[n.ff||"sans"],fontWeight:n.fb?700:400,fontStyle:n.fi?"italic":"normal",textDecoration:n.fu?"underline":"none",textAlign:n.ta==="c"?"center":n.ta==="r"?"right":"left",lineHeight:nfs(n)*NLH*k+"px",padding:npy(n)*k+"px "+npx(n)*k+"px",margin:0,resize:"none",overflow:"hidden",whiteSpace:"pre",border:"0",outline:"1.5px solid var(--ac)",background:"transparent",color:n.color||(n.card?ink(mixHex(n.bg||T.nd,T.bg,n.ba==null?1:+n.ba)):"var(--tx)"),borderRadius:(n.card?(n.rd==null?8:+n.rd):6)*k+"px",boxSizing:"border-box"})};
let fin=false;
const end=ok=>{if(fin)return;fin=true;ED=null;S.ed=null;inp.remove();if(!strip(n.name).trim()){S.d.nodes=S.d.nodes.filter(x=>x!==n);if(S.sel===id)S.sel=null;save();render();return}if(n.name!==old)save();render()};
inp.addEventListener("input",()=>{n.name=inp.value;place();draw()});
inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape"||(e.key==="Enter"&&(e.ctrlKey||e.metaKey))){e.preventDefault();end(true)}});
inp.addEventListener("blur",()=>end(true));
S.ed=id;ED={end,key:id};place();document.body.append(inp);draw();inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);setTimeout(()=>{if(!fin&&document.activeElement!==inp){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length)}},0)}
function renameGroup(id){const g=GR(id),bx=g&&gbox(g);if(!bx)return;if(ED&&ED.key==="g:"+id)return;const r=cv.getBoundingClientRect(),w=Math.max(160,Math.min(bx.w*S.k,360)),ht=Math.max(24,GH*S.k);
inlineEdit({key:"g:"+id,val:g.name,label:"Rename group",x:r.left+S.vx+bx.x*S.k,y:r.top+S.vy+bx.y*S.k,w,ht,fs:Math.max(12,11*S.k),r:Math.max(6,9*S.k),set:v=>{g.name=v}})}
cv.addEventListener("dblclick",e=>{if(S.wt)return;const el=document.elementFromPoint&&document.elementFromPoint(e.clientX,e.clientY),g=(el&&el.closest&&el.closest("[data-id]"))||e.target.closest("[data-id]");if(g){if(!S.mode)editNode(g.dataset.id);return}const gh=el&&el.closest&&el.closest("[data-group]");if(gh){renameGroup(gh.dataset.group);return}if(S.st==="group")return;const p=pt(e),n=node({x:p[0],y:p[1]});S.d.nodes.push(n);S.sel=n.id;save();render();renameNode(n.id)});
cv.addEventListener("keydown",e=>{const g=e.target.closest("[data-id]");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();pick(g.dataset.id)}});
const tp=new Map();let pz=null;
const pd=()=>{const[a,b]=[...tp.values()];return[Math.hypot(a[0]-b[0],a[1]-b[1])||1,(a[0]+b[0])/2,(a[1]+b[1])/2]};
cv.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch")return;tp.set(e.pointerId,[e.clientX,e.clientY]);if(tp.size===2){drag=null;S.box=null;pz={d:pd()[0],k:S.k};e.stopImmediatePropagation()}},true);
cv.addEventListener("pointermove",e=>{if(!tp.has(e.pointerId))return;tp.set(e.pointerId,[e.clientX,e.clientY]);if(pz&&tp.size===2){const[d,x,y]=pd(),r=cv.getBoundingClientRect(),mx=x-r.left,my=y-r.top,k=Math.max(.2,Math.min(3,pz.k*d/pz.d));S.vx=mx-(mx-S.vx)*k/S.k;S.vy=my-(my-S.vy)*k/S.k;S.k=k;draw();e.stopImmediatePropagation()}},true);
const pu=e=>{tp.delete(e.pointerId);if(tp.size<2)pz=null};cv.addEventListener("pointerup",pu,true);cv.addEventListener("pointercancel",pu,true);
cv.addEventListener("wheel",e=>{if(ED)ED.end(true);e.preventDefault();const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,dy=Math.max(-100,Math.min(100,e.deltaMode===1?e.deltaY*33:e.deltaY)),k=Math.max(Math.min(.2,S.k),Math.min(3,S.k*Math.exp(-dy*.0015)));S.vx=mx-(mx-S.vx)*k/S.k;S.vy=my-(my-S.vy)*k/S.k;S.k=k;viewChanged()},{passive:false});
function modal(msg,o){return new Promise(res=>{const prev=document.activeElement;
const done=v=>{ov.remove();document.removeEventListener("keydown",kh,true);if(prev&&prev.focus)prev.focus();res(v)};
const kh=e=>{if(e.key==="Enter"){if(e.target.tagName==="BUTTON"&&e.target!==ok)return;e.preventDefault();e.stopPropagation();done(true)}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();done(false)}};
const ok=h("button",{cls:"pri"+(o.danger?" danger":""),on:{click:()=>done(true)}},o.ok||"OK");
const ov=h("div",{id:"mdl",role:"dialog","aria-modal":"true","aria-label":"Confirmation"},h("div",{cls:"box"},h("p",null,msg),h("div",{cls:"act"},h("span",{cls:"mu",style:"flex:1;font-size:11px;align-self:center"},o.cancel===false?"Enter = close":"Enter = confirm · Esc = cancel"),o.cancel===false?null:h("button",{on:{click:()=>done(false)}},"Cancel"),ok)));
ov.addEventListener("pointerdown",e=>{if(e.target===ov)done(false)});document.body.append(ov);document.addEventListener("keydown",kh,true);ok.focus()})}
const ask=(m,o)=>modal(m,Object.assign({},o)),tell=m=>modal(m,{cancel:false});
async function delNode(n){const c=S.d.links.filter(l=>l.from===n.id||l.to===n.id).length;if(!await ask("Delete '"+n.name+"' and its "+c+" link(s)?",{ok:"Delete",danger:true}))return;
S.d.nodes=S.d.nodes.filter(x=>x!==n);S.d.links=S.d.links.filter(l=>l.from!==n.id&&l.to!==n.id);if(S.sel===n.id)S.sel=null;save();render()}
function isDel(e){return e.key==="Delete"||((e.key==="x"||e.key==="X")&&!e.ctrlKey&&!e.metaKey&&!e.altKey)}
window.addEventListener("keydown",e=>{if(!isDel(e)||$("mdl")||$("pm")||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const n=N(S.sel);if(n){e.preventDefault();delNode(n)}else if(S.ms.size>1){e.preventDefault();delMulti()}else if(S.selG&&GR(S.selG)){e.preventDefault();ungroup(S.selG)}else if(S.gl.size>1){e.preventDefault();gsel().forEach(id=>ungroup(id))}});
function connect(fromId,e){const el=document.elementFromPoint(e.clientX,e.clientY),g=el&&el.closest&&el.closest("[data-id]"),lab=$("dl").value.trim();let to=g?g.dataset.id:null;if(to&&(N(to)||{}).kind)to=null;
if(!to){const p=pt(e),n=node({x:p[0],y:p[1]});S.d.nodes.push(n);to=n.id}
if(to===fromId){render();return}
if(S.d.links.some(l=>l.from===fromId&&l.to===to&&l.label===lab)){render();note("That connection already exists");return}
const L={id:uid(),from:fromId,to,label:lab,style:$("ds").value};S.d.links.push(L);S.sel=to;save();render();note("Linked "+N(fromId).name+" → "+N(to).name);showPop(L,e.clientX+8,e.clientY+8)}
function addLink(from,to,label,style){label=(label||"").trim();if(from===to)return null;{const fa=N(from),ta=N(to);if(!fa||!ta||fa.kind||ta.kind)return null}if(S.d.links.some(l=>l.from===from&&l.to===to&&l.label===label)){note("That connection already exists");return null}const L={id:uid(),from,to,label,style:LS.includes(style)?style:"solid"};S.d.links.push(L);return L}
function pick(id){if(S.mode&&(N(id)||{}).kind)return;S.selL=null;S.ms=new Set();if(!S.mode)S.view="node";if(S.mode){if(!S.from){S.from=id;S.sel=id}else if(S.from!==id){if(addLink(S.from,id,$("dl").value,$("ds").value))save();S.from=null;S.sel=id}else S.from=null}else S.sel=id;render()}
function fit(){if(!S.d.nodes.length)return;const xs=S.d.nodes.map(n=>n.x),ys=S.d.nodes.map(n=>n.y),x0=Math.min(...xs)-130,x1=Math.max(...xs)+130,y0=Math.min(...ys)-60,y1=Math.max(...ys)+60,r=cv.getBoundingClientRect();
S.k=Math.min(2,r.width/(x1-x0),r.height/(y1-y0))||1;S.vx=(r.width-(x1+x0)*S.k)/2;S.vy=(r.height-(y1+y0)*S.k)/2}
