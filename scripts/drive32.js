function dieselSolve30(){
 const L=linkSize()*.8,n=Math.ceil(reach()/L),dx=g.x-54,dy=g.y+55,d=hyp(dx,dy);
 while(arm.length<n+1)arm.unshift({x:54,y:-55});
 if(arm.length>n+1)arm.splice(0,arm.length-n-1);
 const cap=min(.68,Math.acos(clamp(d/(n*L),0,1)));
 // Trace from saw to motor. When a link crosses the guide, solve the
 // intersection exactly and hide the unused end inside the casing.
 let x=0,y=0,rot=0;
 arm[n].x=0;arm[n].y=0;firstVisible=0;
 for(let k=1;k<=n;k++){
  const p=arm[n-k],s=p.sway??.46*(g.foldSide||1);
  const a=clamp((k%2?1:-1)*(.59*s)+.085*s+.17*(g.lean||0)*Math.sin(k*1.8+d/L*2.7),-cap,cap);
  const u=Math.cos(a),v=Math.sin(a);
  p.x=x+L*u;p.y=y+L*v;
  if(!firstVisible&&(hyp(p.x,p.y)>=d||k===n)){
   const proj=x*u+y*v,len=clamp(Math.sqrt(max(0,proj*proj+d*d-x*x-y*y))-proj,0,L);
   firstVisible=n-k+1;feedOffset=L-len;
   rot=Math.atan2(-dy,-dx)-Math.atan2(y+len*v,x+len*u)
  }
  x=p.x;y=p.y
 }
 const u=Math.cos(rot),v=Math.sin(rot);
 for(const p of arm){const x=p.x,y=p.y;p.x=g.x+u*x-v*y;p.y=g.y+v*x+u*y}
 for(let i=0;i<firstVisible-1;i++){arm[i].x=54;arm[i].y=-55}
 return true
}
const dieselDrive30=(()=>{
 const pic=new Image(),ring=document.createElement('canvas'),segments30=[],lamps=[];
 ring.width=ring.height=330;let ready=false;
 pic.onload=()=>{
  dieselBlade30(ring.getContext('2d'),pic);
  for(let j=0;j<2;j++){
   const k=document.createElement('canvas');k.width=530;k.height=188;
   const ctx=k.getContext('2d'),a=j?875:615,b=j?82:260,dx=j?334:260,dy=j?201:-178;
   ctx.translate(65,94);ctx.rotate(-Math.atan2(dy,dx));ctx.translate(-a,-b);
   ctx.clip(new Path2D(j?'M868 44 L1098 183 L1110 233 L1160 259 L1158 303 L1130 308 L1035 281 L864 166 L835 112 Z':'M553 233 Q572 148 651 101 L699 68 L831 46 L858 122 L689 179 L634 226 L663 275 L626 302 Z M654 228 L732 171 L749 181 L817 131 L849 159 L782 213 L778 237 L697 293 L664 276 Z'));
   ctx.drawImage(pic,0,0);segments30.push(k)
  }
  ready=true
 };
 pic.src=dieselImage29;
 function paint(){
  const end=endX(),r=radius(),hose=makeHose();
  const layer=(u,v,a,fn)=>{c.save();c.translate(u,v);c.rotate(a);fn();c.restore()};
  function disc(u,v,R,sx,sy,sr,angle=0){layer(u,v,angle,()=>{c.beginPath();c.arc(0,0,R,0,Math.PI*2);c.clip();c.drawImage(pic,sx-sr,sy-sr,2*sr,2*sr,-R,-R,2*R,2*R)})}
  const width=end-82;
  c.save();c.beginPath();c.roundRect(80,0,width+2,29,8);c.clip();
  c.drawImage(pic,900,616,535,222,80,0,width+2,29);
  dieselTread31(c,pic,80,0,end,7,16,beltScroll);
  for(let u=89;u<=end-6;u+=16)disc(u,17,6.6,976,751,51,-beltScroll/6.6);
  c.restore();
  c.save();c.translate(82-894*.1,-61.5);c.scale(.1,.1);
  c.save();c.clip(new Path2D('M195 602 L791 601 L765 657 L599 817 L566 892 L365 892 L342 818 Q220 700 195 635 Z'));c.drawImage(pic,0,0);c.restore();
  dieselInlet30(c,false);c.restore();
  if(hose)paintHose(hose,false);
  for(let i=firstVisible;i<arm.length;i++){
   const p=arm[i-1],q=arm[i],j=i===arm.length-1?1:0,L=linkSize()*.8,len=j?389.87:315.1;
   layer(p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x),()=>{
    if(i===firstVisible){c.beginPath();c.rect(feedOffset,-16,L-feedOffset+8,32);c.clip()}
    c.drawImage(segments30[j],-65*L/len,-14,L*530/len,28)
   });
   if(i>firstVisible)disc(p.x,p.y,10,875,82,57)
  }
  if(hose)paintHose(hose,true);
  c.save();c.translate(-7.4,-61.5);c.scale(.1,.1);
  c.save();c.clip(new Path2D('M194 597 L229 581 L235 491 L251 481 L231 450 L228 378 L240 377 L237 346 L201 329 Q183 316 200 278 L212 275 Q262 287 278 332 L269 276 L226 250 Q207 216 234 195 Q311 202 326 275 L335 220 L344 218 L345 148 Q349 106 409 92 L412 78 L420 95 Q480 100 484 171 L484 221 L495 225 L487 261 L555 266 L663 302 L697 353 L697 383 L732 398 L731 575 L790 594 L788 636 Q766 657 512 661 Q222 662 198 637 Z'));c.drawImage(pic,0,0);c.restore();
  disc(540,492,90,540,492,90,fanTurn);
  if(mode==='game'){
   const state=beaconState(),moving=state==='amber',turn=clock*Math.PI*2*1.35;
   const pulse=moving?Math.pow(.5+.5*Math.cos(turn),3):1;
   const col={red:'#ff2110',green:'#50ff57',amber:'#ffda00'}[state];
   c.save();c.shadowBlur=10*pulse;c.shadowColor=col;
   c.fillStyle=col;c.beginPath();c.roundRect(357,117,112,96,39);c.fill();
   if(moving){c.shadowBlur=0;c.fillStyle=`rgba(135,80,0,${.72*(1-pulse)})`;c.fill()}
   c.shadowBlur=0;c.globalAlpha=.22+.78*pulse;c.fillStyle='#fffd';c.beginPath();c.ellipse(411+(moving?24*Math.sin(turn):0),164,13,35,0,0,Math.PI*2);c.fill();
   c.globalAlpha=1;c.fillStyle='#74461f';for(const z of [381,442])c.fillRect(z,107,9,108);c.fillRect(351,174,126,8);c.restore()
  }
  c.restore();
  line(54,-55,54,-38,11,'#732716');disc(54,-55,10,615,260,53);
  if(mode==='game'&&g.penguin?.crossing)penguinDraw();
  layer(g.x,g.y,spin,()=>{if(g.turbo){c.shadowColor='#ffbd24';c.shadowBlur=10}bladeFinish(ring,r*1.04)});
  disc(g.x,g.y,r*.31,1209,283,50);bladeSteam();if(rubbing())scrapeFX();drawDebris();
  c.save();c.translate(-7.4,-61.5);c.scale(.1,.1);dieselInlet30(c,true);c.restore();
  if(hose)drawTurbine(hose.m);
  if(mode==='game'&&(g.engine||g.stalled)){
   const load=g.stalled?0:Math.min(1,exhaustLoad+(g.turbo?.25:0));
   for(const [u,v] of [[16.2,-39],[13.2,-31.3]])for(let i=0;i<18;i++){
    const f=(clock*1.05+i/18+u*.13)%1;
    dieselCloud31(c,u-(6+load*8)*(1-Math.exp(-5*f))+f*3*Math.sin(i+clock*5),v-10*f-(35+load*30)*f*f,(2.5+f*10)*(1+load),f,load,g.stalled)
   }
  }
 }
 return ()=>{if(!ready||!S.diesel30)return false;paint();return true}
})();
