// Motor coordinates in the 140 x 100 workshop frame. Each lamp has a bracket on the housing.
function rigLamp26(x,o,state,time){
 const id=o.i,shape=id%10,trim=['#ab7146','#eab452','#89cfea','#ffe593'][Math.floor(id/10)];
 const light={green:'#25ff87',amber:'#ff9400',red:'#ff3037'}[state];
 const phase=(time*(state==='red'?1.65:state==='amber'?1.25:.72)+id*.13)%1;
 const pulse=.5+.5*Math.cos(TAU*phase),w=[11,16,10,15,12,14,10,12,14,10][shape];
 const left=[45,42,37,48,42,39,47,45,38,45,48,42,44,41,46,47,43,41,45,36,45,42,45,38,43,46,46,41,40,44,45,42,43,45,44,43,44,46,41,46][id];
 x.save();x.translate(left,id===0?32:31);
 x.lineJoin='round';
 function panel(a,b,d,h,r,col){x.beginPath();x.roundRect(a,b,d,h,r);x.fillStyle=col;x.fill();x.strokeStyle='#142034';x.lineWidth=1.6;x.stroke()}
 panel(-4,-10,8,14,2,trim);
 panel(-w-3,-11,2*w+6,6,2,trim);
 x.translate(0,-11);
 const height=[19,10,18,11,16,12,19,14,13,16][shape];
 x.beginPath();
 if([2,4,6,9].includes(shape)){
  x.moveTo(-w,0);x.lineTo(-w,-height*.55);x.lineTo(-w*.4,-height);x.lineTo(shape===6?0:w*.55,-height);x.lineTo(w,-height*.55);x.lineTo(w,0);x.closePath()
 }else x.roundRect(-w,-height,w*2,height,[Math.min(w,height*.55),Math.min(w,height*.55),2,2]);
 const lens=x.createLinearGradient(-w,0,w,0);
 ['#202333',light,'#ffffee',light,'#372836'].forEach((a,i)=>lens.addColorStop(i/4,a));
 x.fillStyle=lens;x.shadowColor=light;x.shadowBlur=3+14*pulse;x.fill();x.shadowBlur=0;x.strokeStyle='#172334';x.lineWidth=2;x.stroke();
 x.save();x.clip();x.globalAlpha=.46*(1-pulse);x.fillStyle='#06132b';x.fillRect(-w,-height,w*2,height);x.globalAlpha=.85;
 x.fillStyle='#fff';x.fillRect((phase*2-1)*w-1,-height+2,2,height-4);
 x.fillStyle='#18273b';for(let j=1;j<=shape%3;j++)x.fillRect(-w+j*2*w/(1+shape%3),-height,1.8,height);
 if(shape===0||shape===7){x.fillRect(-w,-height*.5,w*2,2);x.fillRect(-w*.56,-height,2,height);x.fillRect(w*.42,-height,2,height)}
 if(shape===3||shape===5||shape===8)x.fillRect(-w,-height*.4,w*2,1.7);
 x.restore();x.restore()
}
// Add real girder profiles behind the individual painted arm bodies.
function rigRail26(x,o){
 const f=o.i%6,t=Math.floor(o.i/6),metal=['#996245','#c9deed','#e4a734','#82ecff','#ffbc65','#add4e9'][f];
 x.save();x.translate(192,90);x.lineJoin='round';x.lineCap='round';
 function stroke(a,b,d,e,w,col){x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.lineWidth=w;x.strokeStyle=col;x.stroke()}
 for(const s of [-1,1]){
  const y=s*(41+t%4*3);
  if(f===0||f===1){
   stroke(-127,0,-94,y,18,'#192639');stroke(-94,y,103,y,17,'#192639');stroke(103,y,127,0,18,'#192639');
   stroke(-95,y,98,y,10,'#c7d7e1');stroke(-95,y,9+t*3,y,14,metal);stroke(-94,y-3,9+t*3,y-3,3,'#fff9')
  }else if(f===2||f===4){
   for(let j=-112;j<110;j+=44){stroke(j,0,j+22,y,11,'#172436');stroke(j+22,y,j+44,0,11,'#172436');stroke(j+22,y,j+44,0,6,metal)}
   stroke(-90,y,108,y,9,metal)
  }else{
   x.beginPath();x.moveTo(-143,0);x.quadraticCurveTo(-40,y*2.35,125,0);x.strokeStyle='#0d2038';x.lineWidth=18;x.stroke();x.strokeStyle=metal;x.lineWidth=10;x.stroke()
  }
 }
 x.restore()
}
function rigJoint26(x,o,r,t){
 x.save();x.rotate(t*(o.i%2?1:-1));x.fillStyle=o.i===0?'#ab7047':'#d6ecff';
 const n=3+o.i%6;
 for(let j=0;j<n;j++){x.rotate(TAU/n);x.fillRect(.54*r,-.085*r,.19*r,.17*r)}
 x.restore()
}
