"use strict";
// Keyboard shortcuts
// Alt+letter alignment shortcuts (same as Figma and other board apps). e.code is used so Mac Option+letter works.
window.addEventListener("keydown",e=>{if(!e.altKey||e.ctrlKey||e.metaKey||e.repeat||$("mdl")||$("pm")||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
const op=e.shiftKey?{KeyH:"dh",KeyV:"dv"}[e.code]:{KeyA:"left",KeyD:"right",KeyW:"top",KeyS:"bottom",KeyH:"hc",KeyV:"vc"}[e.code];if(!op)return;e.preventDefault();if(S.ms.size>=(op==="dh"||op==="dv"?3:2))alignSel(op)});
window.addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||$("mdl")||$("pm")||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();
if(k==="z"){e.preventDefault();e.shiftKey?redo():undo()}else if(k==="y"){e.preventDefault();redo()}else if(k==="g"){e.preventDefault();e.shiftKey?ungroupSel():groupSel()}});
// full screen mode: F toggles header, side panel and hint
window.addEventListener("keydown",e=>{if(e.key.toLowerCase()!=="f"||e.ctrlKey||e.metaKey||e.altKey||e.repeat||$("mdl")||$("pm")||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
e.preventDefault();document.body.classList.toggle("fs");drag=null;requestAnimationFrame(draw)});
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("fs")&&!$("mdl")&&!$("pm")&&!$("pop")){document.body.classList.remove("fs");drag=null;requestAnimationFrame(draw)}});
window.addEventListener("keydown",e=>{if((isDel(e)||e.key==="Backspace")&&!S.sel&&(S.selL||S.wl.size>1)&&!$("mdl")&&!$("pm")&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();const ids=new Set(wsel());S.d.links=S.d.links.filter(l=>!ids.has(l.id));S.selL=null;S.wl=new Set();save();render()}});
