"use strict";
// render graph
const RM=["direct","up","down","both"],RL={direct:"direct",up:"dependencies",down:"dependents",both:"full chain"};
function nb(id){const o=new Set([id]),m=S.reach||"direct";
if(m==="direct"){S.d.links.forEach(l=>{if(l.from===id)o.add(l.to);if(l.to===id)o.add(l.from)});return o}
const walk=fw=>{const st=[id];while(st.length){const c=st.pop();S.d.links.forEach(l=>{const a=fw?l.from:l.to,b=fw?l.to:l.from;if(a===c&&!o.has(b)){o.add(b);st.push(b)}})}};
if(m!=="down")walk(true);if(m!=="up")walk(false);return o}
const TH={dark:{nd:"#1e2328",ns:"#323a43",nt:"#dfe4e9",ln:"#3b444d",lt:"#7a848e",bg:"#15181c",sel:"#fff",ac:"#5fd4c8"},light:{nd:"#fff",ns:"#c5ced6",nt:"#1d252d",ln:"#a9b3bd",lt:"#5d6873",bg:"#f3f5f7",sel:"#111",ac:"#0b8a80"}};
let T=TH.dark;
// canvas background: colour per theme, optional dot / grid pattern (UI setting, kept in this browser)
const TH0={dark:TH.dark.bg,light:TH.light.bg},rgba=(c,a)=>{const n=parseInt(c.slice(1),16);return"rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"};
function loadCanvas(){const c={bg:{dark:"",light:""},pat:"none",size:24,pc:""};try{const o=JSON.parse(Prefs.get("canvas")||"{}");if(o.bg)for(const k of["dark","light"])if(hexOk(o.bg[k]))c.bg[k]=o.bg[k];if(["dots","grid"].includes(o.pat))c.pat=o.pat;const z=+o.size;if(z>=8&&z<=80)c.size=Math.round(z);if(hexOk(o.pc))c.pc=o.pc}catch(e){}return c}
const lumOf=c=>{const n=parseInt(c.slice(1),16);return(.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255},autoPc=a=>lumOf(T.bg)<.5?(a?"rgba(255,255,255,.16)":"#ffffff"):(a?"rgba(0,0,0,.13)":"#000000");
function paintBg(){const c=S.cvs;if(!c||!cv)return;cv.style.backgroundColor=T.bg;cv.dataset.pat=c.pat;const sz=c.size*(S.k||1);
if(c.pat==="none"||!(sz>=6)){cv.style.backgroundImage="none";return}
const col=hexOk(c.pc)?c.pc:autoPc(1),x=S.vx||0,y=S.vy||0;
if(c.pat==="dots"){const r=Math.max(.8,Math.min(2.4,1.2*(S.k||1)));cv.style.backgroundImage="radial-gradient(circle,"+col+" "+r+"px,transparent "+(r+.6)+"px)";cv.style.backgroundSize=sz+"px "+sz+"px";cv.style.backgroundPosition=(x-sz/2)+"px "+(y-sz/2)+"px"}
else{cv.style.backgroundImage="linear-gradient("+col+" 1px,transparent 1px),linear-gradient(90deg,"+col+" 1px,transparent 1px)";cv.style.backgroundSize=sz+"px "+sz+"px";cv.style.backgroundPosition=x+"px "+y+"px"}}
function bgApply(){const c=S.cvs;if(!c)return;for(const k in TH0)TH[k].bg=hexOk(c.bg[k])?c.bg[k]:TH0[k];paintBg()}
function setTheme(t){S.theme=t;T=TH[t];document.documentElement.dataset.theme=t;bgApply()}
const mc=document.createElement("canvas").getContext("2d");
