"use strict";
// Start-up: read display settings, load the current project, first draw. Runs last, after every module is defined.
S.curve=Prefs.get("curve")==="1";S.pinFollow=Prefs.get("pinFollow")==="1";S.ports=Prefs.get("ports")!=="0";S.spread=Prefs.get("spread")==="1";S.autoSync=Prefs.get("autoSync")==="1";S.wl=S.wl||new Set();S.gl=new Set();S.wt=false;S.st="all";S.crop=null;try{new ResizeObserver(()=>drawSoon()).observe(cv)}catch(e){}
{const r=Prefs.get("reach");if(RM.includes(r))S.reach=r}
let th=matchMedia&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";{const v=Prefs.get("theme");if(v)th=v==="light"?"light":"dark"}S.cvs=loadCanvas();setTheme(th);
S.d=load();requestAnimationFrame(()=>{fit();save();render()});
// redraw once web fonts have loaded (text measurements change); wired here so every module is loaded first
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{TWC.clear();draw()});
