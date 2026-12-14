"use strict";
function openSettings(){if($("pm"))return;const prev=document.activeElement;
const close=()=>{document.removeEventListener("keydown",kh,true);ov.remove();if(prev&&prev.focus)prev.focus()};
const kh=e=>{if(e.key==="Escape"&&!$("mdl")){e.preventDefault();e.stopPropagation();close()}};
const tb=h("div",{style:"display:flex;gap:4px"}),setT=t=>{setTheme(t);Prefs.set("theme",t);render();row();cpaint()};
const row=()=>tb.replaceChildren(h("button",{cls:S.theme==="dark"?"on":"",on:{click:()=>setT("dark")}},"Dark"),h("button",{cls:S.theme==="light"?"on":"",on:{click:()=>setT("light")}},"Light"));row();
const pb=h("div",{style:"display:flex;gap:4px"}),setPF=v=>{S.pinFollow=v;Prefs.flag("pinFollow",v);pf()},
pf=()=>pb.replaceChildren(h("button",{cls:!S.pinFollow?"on":"","aria-pressed":String(!S.pinFollow),on:{click:()=>setPF(false)}},"Stay"),h("button",{cls:S.pinFollow?"on":"","aria-pressed":String(!!S.pinFollow),on:{click:()=>setPF(true)}},"Follow")),
prow=h("div",{style:"display:flex;align-items:center;gap:10px;margin-top:12px"},h("span",{style:"flex:1"},"Wire pins when moving one node"),pb);pf();
const tick=(txt,ttl,get,set)=>{const i=h("input",{type:"checkbox"});i.checked=!!get();i.addEventListener("change",()=>set(i.checked));return[i,h("label",{style:"flex-direction:row;align-items:center;gap:8px;margin:12px 0 0;color:var(--tx);font-size:13px;cursor:pointer"},i,txt)]},
[qi,qrow]=tick("In/out ports on nodes","Every node side gets one in and one out port; wires use them so you can see what comes in and what goes out",()=>S.ports,v=>{S.ports=v;Prefs.flag("ports",v);sp.disabled=!v;draw()}),
[sp,srow]=tick("Spread wires that share a port","Unticked: wires on the same in or out port overlap. Ticked: they fan out side by side",()=>S.spread,v=>{S.spread=v;Prefs.flag("spread",v);draw()});sp.disabled=!S.ports;
const[ai,arow]=tick("Auto-sync GitHub projects","Off (default): upload and load only when you press the buttons in Projects. On: changes upload a few seconds after you stop editing, and other people's changes load by themselves",()=>S.autoSync,v=>{S.autoSync=v;Prefs.flag("autoSync",v);if(v){GETAG="";ghTick();S.pj.list.forEach(m=>{if(m.gh&&m.dirty)ghQueue(m.id)})}});
const cset=()=>{Prefs.set("canvas",JSON.stringify(S.cvs));},
 cin=(lab,fn)=>h("input",{type:"color","aria-label":lab,style:"width:34px;height:26px;padding:0;border:0;background:none;cursor:pointer",on:{input:e=>fn(e.target.value)}}),
 bgIn=cin("Canvas background colour",v=>{S.cvs.bg[S.theme]=v;cset();bgApply();drawSoon()}),
 pcIn=cin("Pattern colour",v=>{S.cvs.pc=v;cset();bgApply();pcA.disabled=false}),
 bgR=h("button",{on:{click:()=>{S.cvs.bg[S.theme]="";cset();bgApply();drawSoon();cpaint()}}},"Reset"),
 pcA=h("button",{on:{click:()=>{S.cvs.pc="";cset();bgApply();cpaint()}}},"Auto"),
 szV=h("span",{cls:"mu",style:"width:40px;text-align:right"}),pt=h("div",{style:"display:flex;gap:4px"}),cvT=h("span",{cls:"mu",style:"font-size:11px"}),
 sz=h("input",{type:"range",min:8,max:80,step:2,"aria-label":"Pattern size",style:"width:130px;padding:0",on:{input:e=>{S.cvs.size=+e.target.value;szV.textContent=S.cvs.size+" px";cset();paintBg()}}}),
 cl=(l,...c)=>h("div",{style:"display:flex;align-items:center;gap:8px;margin-top:8px"},h("span",{style:"flex:1;min-width:0"},l),c),
 cpaint=()=>{const c=S.cvs,on=c.pat!=="none";bgIn.value=T.bg;pcIn.value=hexOk(c.pc)?c.pc:autoPc(0);sz.value=c.size;szV.textContent=c.size+" px";sz.disabled=pcIn.disabled=!on;pcA.disabled=!on||!hexOk(c.pc);cvT.textContent="· "+S.theme+" theme";
 pt.replaceChildren(...[["none","None"],["dots","Dots"],["grid","Grid"]].map(([v,l])=>h("button",{cls:c.pat===v?"on":"","aria-pressed":String(c.pat===v),on:{click:()=>{c.pat=v;cset();paintBg();cpaint()}}},l)))},
 cwrap=h("div",{style:"margin-top:16px;padding-top:12px;border-top:1px solid var(--bd)"},h("div",{style:"display:flex;align-items:center;gap:6px"},h("b",null,"Canvas"),cvT),cl("Background",bgIn,bgR),cl("Pattern",pt),cl("Pattern size",sz,szV),cl("Pattern colour",pcIn,pcA));cpaint();
const ov=h("div",{id:"pm",role:"dialog","aria-modal":"true","aria-label":"Settings"},h("div",{cls:"box",style:"width:min(420px,94vw)"},
h("div",{style:"display:flex;align-items:center;margin-bottom:14px"},h("b",{style:"font-size:15px;flex:1"},"Settings"),h("button",{on:{click:close}},"Close")),
h("div",{style:"display:flex;align-items:center;gap:10px"},h("span",{style:"flex:1"},"Theme"),tb),prow,qrow,srow,arow,cwrap));
ov.addEventListener("pointerdown",e=>{if(e.target===ov)close()});document.body.append(ov);document.addEventListener("keydown",kh,true)}
function openBulk(){if($("pm"))return;const prev=document.activeElement,close=()=>{document.removeEventListener("keydown",kh,true);ov.remove();if(prev&&prev.focus)prev.focus()},kh=e=>{if(e.key==="Escape"&&!$("mdl")){e.preventDefault();e.stopPropagation();close()}},
ta=h("textarea",{rows:9,placeholder:"One node per line: name | type | description\nTower C Architecture\nTower C Structure | model\nShared Survey | reference | Used by all towers\nTower D | | only a description\n\nOr paste two columns from Excel or a table: name, description",style:"width:100%;font-family:ui-monospace,Menlo,Consolas,monospace"}),
ty=h("input",{list:"btl",value:defType(),style:"width:100%"}),dl=h("datalist",{id:"btl"},typeList().map(t=>h("option",{value:t}))),cnt=h("span",{cls:"mu"}),co=h("input",{type:"number",min:1,max:200,step:1,value:1,"aria-label":"Columns",style:"width:100%"}),
colsN=()=>{const v=parseInt(co.value,10);return v>=1?Math.min(v,200):1},
hd=h("input",{type:"checkbox","aria-label":"First row is a header"}),det=h("div",{cls:"mu",style:"font-size:11px;margin-bottom:6px"}),hl=h("label",{style:"display:none;flex-direction:row;align-items:center;gap:6px"},hd,"First row is a header (skip it)"),dw=h("div",{style:"display:none;margin:0 0 10px"},det,hl),
tsv=t=>{const R=[],n=t.length;let r=[],f="",st=true,i=0;const pf=()=>{r.push(f);f="";st=true},pr=()=>{pf();R.push(r);r=[]};
while(i<n){const c=t[i];
if(st&&c==='"'){let j=i+1,q="",ok=false;while(j<n){if(t[j]==='"'){if(t[j+1]==='"'){q+='"';j+=2;continue}ok=true;break}q+=t[j++]}
if(ok&&(j+1>=n||"\t\n\r".includes(t[j+1]))){f=q;st=false;i=j+1;continue}}
st=false;if(c==="\t"){pf();i++}else if(c==="\r")i++;else if(c==="\n"){pr();i++}else{f+=c;i++}}
if(f!==""||r.length)pr();return R},
items=()=>{const t=ta.value,sp=x=>{const q=(x||"").split("|").map(y=>y.trim());return{name:q[0],type:q[1],notes:q.slice(2).join(" | ")}};
if(!t.includes("\t"))return t.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>sp(x));
let R=tsv(t).map(r=>r.map(c=>c.trim())).filter(r=>r.some(Boolean));if(hd.checked)R=R.slice(1);
return R.map(r=>{const o=sp(r[0]);return Object.assign(o,{notes:r[1]||o.notes,extra:r.slice(2).some(Boolean)})})},
go=()=>{const L=items();if(!L.length)return;const r=cv.getBoundingClientRect(),cols=Math.min(colsN(),L.length),rows=Math.ceil(L.length/cols),cx=(r.width/2-S.vx)/S.k,cy=(r.height/2-S.vy)/S.k,dt=ty.value.trim()||defType(),
ns=L.map((q,i)=>node({name:q.name||"New node",type:q.type||dt,notes:q.notes||"",x:Math.round(cx+(i%cols-(cols-1)/2)*220),y:Math.round(cy+(Math.floor(i/cols)-(rows-1)/2)*70)}));
S.d.nodes.push(...ns);S.selL=null;S.from=null;setSel(new Set(ns.map(n=>n.id)));save();render();close();note(ns.length+" node"+(ns.length===1?"":"s")+" created")},
ov=h("div",{id:"pm",role:"dialog","aria-modal":"true","aria-label":"Bulk create nodes"},h("div",{cls:"box",style:"width:min(460px,94vw)"},
h("div",{style:"display:flex;align-items:center;margin-bottom:12px"},h("b",{style:"font-size:15px;flex:1"},"Bulk create nodes"),h("button",{on:{click:close}},"Close")),
h("label",null,"One node per line: Name | type | description (type and description are optional; leave the type empty with | |). Or paste two columns from Excel: A = name, B = description",ta),h("div",{style:"display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:10px"},h("label",null,"Default type",ty,dl),h("label",null,"Columns",co)),dw,
h("div",{style:"display:flex;align-items:center;gap:8px"},cnt,h("span",{cls:"sp"}),h("button",{style:"background:var(--ac);color:var(--onAc);font-weight:600",title:"Create (Ctrl+Enter)",on:{click:go}},"Create"))));
const upd=()=>{const R=items(),n=R.length,tb=ta.value.includes("\t"),wd=R.filter(r=>r.notes).length;dw.style.display=tb||wd?"block":"none";hl.style.display=tb?"flex":"none";det.textContent=tb?"Columns detected: A → name, B → description ("+wd+" of "+n+" row"+(n===1?"":"s")+" have one)"+(R.some(r=>r.extra)?" · columns after B are ignored":""):wd?wd+" of "+n+" node"+(n===1?"":"s")+" with a description":"";const c=Math.min(colsN(),Math.max(n,1));cnt.textContent=n?n+" node"+(n===1?"":"s")+(n>1?" · "+c+" column"+(c===1?"":"s")+" × "+Math.ceil(n/c)+" row"+(Math.ceil(n/c)===1?"":"s"):""):""};ta.addEventListener("input",upd);co.addEventListener("input",upd);hd.addEventListener("change",upd);co.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go()}});ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();go()}});
ov.addEventListener("pointerdown",e=>{if(e.target===ov)close()});document.body.append(ov);document.addEventListener("keydown",kh,true);ta.focus()}
function openFind(){if($("pm"))return;const prev=document.activeElement,sel=()=>S.sel?[S.sel]:[...S.ms],ns0=sel().length,close=()=>{document.removeEventListener("keydown",kh,true);ov.remove();if(prev&&prev.focus)prev.focus()},kh=e=>{if(e.key==="Escape"&&!$("mdl")){e.preventDefault();e.stopPropagation();close()}},
ck=(t,on,dis)=>{const i=h("input",{type:"checkbox"});i.checked=on;i.disabled=!!dis;i.addEventListener("change",()=>upd());return[i,h("label",{style:"flex-direction:row;align-items:center;gap:6px;margin:0;color:var(--tx);font-size:12px"},i,t)]},
fi=h("input",{placeholder:"Find","aria-label":"Find"}),ri=h("input",{placeholder:"Replace with","aria-label":"Replace with"}),
[cS,lS]=ck("Selected nodes only"+(ns0?" ("+ns0+")":""),ns0>0,!ns0),[cC,lC]=ck("Match case",false),[cW,lW]=ck("Whole word",false),[cL,lL]=ck("Whole line",false),[cE,lE]=ck("Remove emptied lines",true),[cN,lN]=ck("Names",true),[cP,lP]=ck("Property values",false),[cT,lT]=ck("Notes",false),
st=h("span",{cls:"mu"}),bt=h("button",{style:"background:var(--ac);color:var(--onAc);font-weight:600"},"Replace all"),
nlx=t=>t.replace(/\\n/g,"\n"),
rx=()=>{const f=nlx(fi.value);if(!f)return null;const e=f.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),multi=f.includes("\n");let src=cW.checked?"(?<![\\p{L}\\p{N}_])"+e+"(?![\\p{L}\\p{N}_])":e;if(cL.checked&&!multi)src="^\\s*"+src+"\\s*$";const R=new RegExp(src,"gu"+(cC.checked?"":"i"));R.multi=multi;return R},
run=ap=>{const R=rx();if(!R)return[0,0];const ids=new Set(sel()),so=cS.checked&&ids.size;let m=0,nn=0;S.d.nodes.forEach(n=>{if(n.kind==="image"||(so&&!ids.has(n.id)))return;let hit=0;const fx=v=>{if(typeof v!=="string")return v;const rp=nlx(ri.value);let c=0,o;
if(R.multi)o=v.replace(R,()=>{c++;return rp});else{const out=[];v.split("\n").forEach(ln=>{let k=0;const r=ln.replace(R,()=>{k++;return rp});c+=k;if(k&&cE.checked&&ln.trim()!==""&&r.trim()==="")return;out.push(r)});o=out.join("\n")}hit+=c;return o};
if(cN.checked){const v=fx(n.name);if(ap&&v!==n.name&&(v.trim()||n.kind==="note"))n.name=v}
if(cP.checked&&Array.isArray(n.props))n.props.forEach(p=>{if(Array.isArray(p)){const v=fx(p[1]);if(ap)p[1]=v}});
if(cT.checked&&typeof n.notes==="string"){const v=fx(n.notes);if(ap)n.notes=v}
if(hit){m+=hit;nn++}});return[m,nn]},
upd=()=>{const[m,nn]=run(false);st.textContent=fi.value?m+" match"+(m===1?"":"es")+" in "+nn+" node"+(nn===1?"":"s"):"";bt.disabled=!m};
bt.onclick=()=>{const[m,nn]=run(true);if(m){save();render();note(m+" replaced in "+nn+" node"+(nn===1?"":"s"))}upd()};
fi.addEventListener("input",upd);ri.addEventListener("keydown",e=>{if(e.key==="Enter"&&!bt.disabled)bt.click()});
const ov=h("div",{id:"pm",role:"dialog","aria-modal":"true","aria-label":"Find and replace"},h("div",{cls:"box",style:"width:min(460px,94vw)"},
h("div",{style:"display:flex;align-items:center;margin-bottom:12px"},h("b",{style:"font-size:15px;flex:1"},"Find & replace"),h("button",{on:{click:close}},"Close")),
h("label",null,"Find",fi),h("label",null,"Replace with",ri),h("div",{cls:"mu",style:"font-size:11px;line-height:1.45;margin:-4px 0 10px"},"Type \\n for a line break. When a replacement leaves a line empty, the line is removed (untick “Remove emptied lines” to keep it as a blank line)."),
h("div",{style:"display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:12px"},lN,lP,lT),h("div",{style:"display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:14px"},lC,lW,lL,lE,lS),
h("div",{style:"display:flex;align-items:center;gap:8px"},st,h("span",{cls:"sp"}),bt)));bt.disabled=true;
ov.addEventListener("pointerdown",e=>{if(e.target===ov)close()});document.body.append(ov);document.addEventListener("keydown",kh,true);fi.focus()}
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&String(e.key).toLowerCase()==="h"&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||"")&&!(e.target&&e.target.isContentEditable)){e.preventDefault();openFind()}});
