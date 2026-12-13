"use strict";
// align tools
const ALN=[["left","Align left edges (Alt+A)","M3 2v12M6 5h7M6 10h4"],["hc","Align horizontal centers (Alt+H)","M8 2v12M4 5h8M5.5 10h5"],["right","Align right edges (Alt+D)","M13 2v12M3 5h7M6 10h4"],null,
["top","Align top edges (Alt+W)","M2 3h12M5 6v7M10 6v4"],["vc","Align vertical centers (Alt+V)","M2 8h12M5 4v8M10 5.5v5"],["bottom","Align bottom edges (Alt+S)","M2 13h12M5 3v7M10 6v4"],null,
["dh","Distribute horizontally (Alt+Shift+H)","M2 2v12M14 2v12M8 5v6"],["dv","Distribute vertically (Alt+Shift+V)","M2 2h12M2 14h12M5 8h6"],null,
["group","Group selected (Ctrl+G)","M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3M6 6.5h4v3H6z"],["ungroup","Remove from group (Ctrl+Shift+G)","M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3M6 10l4-4"]];
function alignSel(op){if(op==="group"){groupSel();return}if(op==="ungroup"){ungroupSel();return}const ns=[...S.ms].map(N).filter(Boolean);if(ns.length<2)return;
const bx=ns.map(n=>{const[a,b]=dim(n);return{n,a,b}}),mn=(f)=>Math.min(...bx.map(f)),mx=(f)=>Math.max(...bx.map(f));
const L=mn(o=>o.n.x-o.a),Rr=mx(o=>o.n.x+o.a),Tp=mn(o=>o.n.y-o.b),Bt=mx(o=>o.n.y+o.b);
if(op==="left")bx.forEach(o=>o.n.x=L+o.a);
else if(op==="right")bx.forEach(o=>o.n.x=Rr-o.a);
else if(op==="hc")bx.forEach(o=>o.n.x=(L+Rr)/2);
else if(op==="top")bx.forEach(o=>o.n.y=Tp+o.b);
else if(op==="bottom")bx.forEach(o=>o.n.y=Bt-o.b);
else if(op==="vc")bx.forEach(o=>o.n.y=(Tp+Bt)/2);
else if(op==="dh"||op==="dv"){if(bx.length<3)return;const H=op==="dh",c=o=>H?o.n.x:o.n.y,z=o=>H?o.a:o.b;bx.sort((p,q)=>c(p)-c(q));
let lo=c(bx[0])-z(bx[0]);const hi=c(bx[bx.length-1])+z(bx[bx.length-1]),sum=bx.reduce((t,o)=>t+2*z(o),0),n1=bx.length-1;let gap=(hi-lo-sum)/n1;
if(gap<16){gap=16;lo=(lo+hi)/2-(sum+16*n1)/2}let pos=lo;
bx.forEach(o=>{pos+=z(o);if(H)o.n.x=pos;else o.n.y=pos;pos+=z(o)+gap})}
save();draw()}
