"use strict";
// Side panel width: drag the divider or use the arrow keys; the width is remembered
const aside=$("pn"),rz=$("rz"),mq=window.matchMedia?matchMedia("(max-width:800px)"):{matches:false};let pw=0;
function setW(w){pw=w;if(mq.matches){aside.style.width="";return w}w=Math.max(280,Math.min(Math.max(300,innerWidth*.6),w));aside.style.width=w+"px";pw=w;return w}
function keepW(w){Prefs.set("panelW",Math.round(w))}
{const v=+Prefs.get("panelW");if(v)setW(v)}
window.addEventListener("resize",()=>{if(pw)setW(pw)});
let rd=false;
rz.addEventListener("pointerdown",e=>{rz.setPointerCapture(e.pointerId);rd=true;rz.classList.add("on")});
rz.addEventListener("pointermove",e=>{if(rd)setW(innerWidth-e.clientX)});
rz.addEventListener("pointerup",()=>{if(!rd)return;rd=false;rz.classList.remove("on");keepW(aside.getBoundingClientRect().width)});
rz.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();keepW(setW(aside.getBoundingClientRect().width+(e.key==="ArrowLeft"?20:-20)))}});
