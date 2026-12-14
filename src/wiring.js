"use strict";
// Connects header buttons, the search box and file inputs to the features built in the modules above
$("q").oninput=e=>{S.q=e.target.value.trim();draw()};
$("fi").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const rd=new FileReader();rd.onload=()=>{let o;try{o=JSON.parse(rd.result)}catch(x){tell("Import failed: not valid JSON.");return}
const r=norm(o);if(r.err){tell("Import failed: "+r.err);return}if(r.d.nodes.length>1&&r.d.nodes.every(n=>!n.x&&!n.y))layout(r.d.nodes,r.d.links,300);
const nm=(f.name.replace(/\.json$/i,"")||"Imported project").slice(0,60),id=pjNew(nm,r.d);if(closePM)closePM();pjOpen(id,r.d);
tell("Imported '"+nm+"' as a new project ("+r.d.nodes.length+" nodes, "+r.d.links.length+" links)."+(r.dropped?"\n"+r.dropped+" invalid item(s) were skipped.":""))};rd.readAsText(f)};
$("bNx").onclick=()=>{if($("sm")&&$("sm").dataset.owner==="bNx"){hideSM();return}openMenu($("bNx"),[{label:"JSON · nodes with links, groups and images",run:()=>{hideSM();exportNodes()}},{label:"CSV · node, type, description",run:()=>{hideSM();exportCsv()}}])};$("bNi").onclick=()=>$("fNi").click();$("fNi").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const rd=new FileReader();rd.onload=()=>{let o;try{o=JSON.parse(rd.result)}catch(x){tell("Import failed: not valid JSON.");return}importNodes(o,f.name)};rd.readAsText(f)};
$("bProj").onclick=openProjects;$("bBulk").onclick=openBulk;$("bFind").onclick=openFind;$("bTypes").onclick=openTypes;$("bHelp").onclick=help;$("bSet").onclick=openSettings;
