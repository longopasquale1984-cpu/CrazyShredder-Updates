function coconut35(p){
 const a=stage, r=Math.min(22,Math.max(a.d*1.6,Math.min(a.w,a.h)*.095));
 const budget=Math.min(24,Math.max(1,Math.floor(a.total*.04)),Math.max(1,80-g.drops.length));
 const hits=[];
 nearCells(p.x,p.y,r,id=>{
  if(!a.hp[id])return;
  const dx=a.left+(id%a.cols+.5)*a.d-p.x,dy=-(Math.floor(id/a.cols)+.5)*a.d-p.y;
  hits.push({id,d:dx*dx+dy*dy});
 });
 hits.sort((u,v)=>u.d-v.d);
 for(let j=0;j<Math.min(budget,hits.length);j++)disturb(hits[j].id,9999,0,0,'blast');
 shock(p.x,p.y,r)
}
