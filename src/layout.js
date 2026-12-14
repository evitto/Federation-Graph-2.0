"use strict";
// layout
function layout(nodes,links,it,mov){const D=nodes.map(dim);nodes.forEach((n,i)=>{if((!mov||mov.has(n.id))&&!n.x&&!n.y){const a=i*2.4;n.x=Math.cos(a)*(60+i*14);n.y=Math.sin(a)*(60+i*14)}});
// mov = set of node ids allowed to move (others stay put but still push/pull); undefined = everything moves
const M=nodes.map(n=>!mov||mov.has(n.id)),idx=new Map(nodes.map((n,i)=>[n.id,i])),ED=[];links.forEach(l=>{const i=idx.get(l.from),j=idx.get(l.to);if(i!=null&&j!=null)ED.push([i,j])});
let cx=0,cy=0;if(mov){let k=0;nodes.forEach((n,i)=>{if(M[i]){cx+=n.x;cy+=n.y;k++}});if(k){cx/=k;cy/=k}}
const big=nodes.length>120,R=Math.max(600,2*D.reduce((m,d)=>Math.max(m,d[0],d[1]),0)+40),t0=performance.now(),KY=(a,b)=>(a+20000)*40001+(b+20000);
for(let t=0;t<it;t++){const f=nodes.map(()=>[0,0]);
const pair=(i,j)=>{let dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y,d2=dx*dx+dy*dy||1,d=Math.sqrt(d2),F=20000/d2,fx=dx/d*F,fy=dy/d*F;
const ox=D[i][0]+D[j][0]+16-Math.abs(dx),oy=D[i][1]+D[j][1]+16-Math.abs(dy);
if(ox>0&&oy>0){if(ox<oy)fx+=(dx||(i%2?1:-1))>0?ox*.5:-ox*.5;else fy+=(dy||(j%2?1:-1))>0?oy*.5:-oy*.5}
f[i][0]+=fx;f[i][1]+=fy;f[j][0]-=fx;f[j][1]-=fy};
if(!big){for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){if(!M[i]&&!M[j])continue;pair(i,j)}}
else{const g=new Map();nodes.forEach((n,i)=>{const k=KY(Math.floor(n.x/R),Math.floor(n.y/R)),a=g.get(k);a?a.push(i):g.set(k,[i])});
g.forEach((L,k)=>{const gx=Math.floor(k/40001)-20000,gy=k%40001-20000;for(let ax=-1;ax<=1;ax++)for(let ay=-1;ay<=1;ay++){const L2=g.get(KY(gx+ax,gy+ay));if(!L2)continue;for(const i of L)for(const j of L2)if(j>i&&(M[i]||M[j]))pair(i,j)}})}
ED.forEach(([i,j])=>{const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1,F=(d-Math.max(200,D[i][0]+D[j][0]+60))*.03;f[i][0]+=dx/d*F;f[i][1]+=dy/d*F;f[j][0]-=dx/d*F;f[j][1]-=dy/d*F});
nodes.forEach((n,i)=>{if(!M[i])return;n.x+=Math.max(-10,Math.min(10,(f[i][0]-(n.x-cx)*.01)));n.y+=Math.max(-10,Math.min(10,(f[i][1]-(n.y-cy)*.01)))});
if(t>=8&&performance.now()-t0>3500)break}}
