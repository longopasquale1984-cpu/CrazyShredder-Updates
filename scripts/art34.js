'use strict';
const standardCache=new Map();
function standardTools(x){
 const edge='#292331',metal=['#768193','#faf8ea','#a7b2bf','#485262','#222838'],orange=['#ffdb78','#ffab26','#f77a11','#bd4114','#772415'];
 function fill(p,y,h,palette,b=0){
  let g=palette;
  if(Array.isArray(g)){g=x.createLinearGradient(0,y,0,y+h);palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v))}
  if(b){x.strokeStyle=edge;x.lineWidth=b*2;x.stroke(p)}
  x.fillStyle=g;x.fill(p)
 }
 function box(u,v,w,h,r,p,b=0){let a=new Path2D();a.roundRect(u,v,w,h,r);fill(a,v,h,p,b)}
 function disk(u,v,r,p,b=0){let a=new Path2D();a.arc(u,v,r,0,Math.PI*2);fill(a,v-r,2*r,p,b)}
 function bolt(u,v,r){disk(u,v,r,metal,1);disk(u,v,r*.53,edge);box(u-r*.35,v-.55,.7*r,1.1,.5,'#bac2c8')}
 return {box,disk,bolt,orange,metal,edge,fill}
}
function sprite(o){
 const key=o.k+(o.turbo?3:0);
 if(standardCache.has(key))return standardCache.get(key);
 const p=document.createElement('canvas'),x=p.getContext('2d'),k=o.k;
 p.width=[420,384,480][k];p.height=[300,180,480][k];x.scale(3,3);
 const {box,disk,bolt,orange,metal,edge,fill}=standardTools(x);
 if(k===0){
  box(6,23,127,76,15,orange,2);
  box(16,26,92,3,1.5,'#fff2a1');
  for(let i=0;i<4;i++){box(17,38+i*13,36,8,4,'#ffb74a');box(17,37+i*13,36,7,3.5,['#140f12','#453732'])}
  disk(93,56,35,metal,2);disk(93,56,30,edge,1);
 }else if(k===1){
  box(10,27,108,16,6,metal,2);
  box(14,28,58,14,5,['#909bae','#485567','#1f2533'],1.5);
  box(67,26,7,18,2,metal,1);
  box(9,15,110,18,8,orange,2);
  box(20,18,86,2,1,'#fff0a7');
  box(28,23,71,5,2.5,'#873513');
  for(let u of [13,115]){disk(u,30,13,orange,2);bolt(u,30,8)}
 }else{
  x.translate(80,80);x.lineJoin='round';
  let rim=new Path2D();
  for(let i=0;i<16;i++)for(let [f,r] of [[0,61],[.34,68],[.83,76],[.71,64],[.83,60]]){
   const t=(i+f)*Math.PI/8;rim.lineTo(r*Math.cos(t),r*Math.sin(t))
  }
  rim.closePath();fill(rim,-76,152,o.turbo?orange:metal,2);
  disk(0,0,56,['#fffef3','#c8d4e0','#637184','#dae1e2'],1);
  disk(0,0,49,['#798595','#e9eff3','#8993a2']);
  disk(0,0,25,orange,2);bolt(0,0,15)
 }
 standardCache.set(key,p);return p
}
function primeGear(){for(let k=0;k<3;k++)sprite(currentPart(k))}
function armGauge(){return .88}
function vents(){return [{x:16,y:4}]}
function stacks(x){
 const {box,metal}=standardTools(x);
 x.save();x.lineCap='round';for(const [w,col] of [[15,'#2c2223'],[11,'#8e7961'],[4,'#eaddc1']]){x.strokeStyle=col;x.lineWidth=w;x.stroke(new Path2D('M16 33V16Q16 6 3 4'))}x.restore();standardTools(x).disk(3,4,5,'#2a2120',1);
 box(8,17,16,19,3,['#ab7350','#625251','#34333c'],1);
 for(let i=0;i<3;i++)box(11,20+i*5,10,2,1,'#201e27')
}
function housing(x,o,source){return source}
function fanLayers(x,o,src,t){
 const {box,bolt,metal}=standardTools(x);
 x.save();x.translate(93,56);x.rotate(t);
 for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.save();x.rotate(.12);standardTools(x).fill(new Path2D('M4 0 Q13 -9 24 -7 Q29 0 25 7 Q15 2 4 5Z'),-8,16,metal,.6);x.restore()}
 bolt(0,0,9);x.restore()
}
function rigJoint26(x,o,r){standardTools(x).bolt(0,0,r)}
function rigLamp26(x,o,state,time){
 const {box,metal}=standardTools(x),on=state==='amber',v=on?Math.pow(.5+.5*Math.cos(time*Math.PI*2*1.35),3):1;
 const color={red:'#ff2722',green:'#26f778',amber:'#ffda08'}[state];
 box(40,18,10,10,2,metal,1);box(31,1,28,22,10,'#4e341d',2);
 x.save();x.shadowBlur=10*v;x.shadowColor=color;x.globalAlpha=.28+.72*v;
 box(32,2,26,20,9,color);box(37,5,5,11,2,'#fffff0cc');x.restore();
 box(28,20,34,6,2,metal,1)
}
function motorUnit(x,o,src,t){stacks(x);x.drawImage(src,0,0,140,100);fanLayers(x,o,src,t)}
