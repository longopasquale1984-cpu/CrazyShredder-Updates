function shell34(end){
 const {box,bolt,orange,metal,edge,disk}=standardTools(c),left=-29,right=end+2,w=right-left;
 c.save();
 box(left,8,w,38,12,['#423f42','#1c191d','#393339','#121015'],1);
 box(left,4,w,39,12,orange,1);
 box(left+3,8,w-6,32,10,['#ffd275','#ff9b0a','#fa7c08','#c04c0b'],.5);
 box(left+2,-17,63,38,11,orange);
 box(left+7,-7,54,10,4,['#b83b08','#ffac28','#ffd165']);
 bolt(left+9,34,3);bolt(right-10,34,3);
 box(intake,1,end-intake,24,11,edge);
 box(intake+1,4,end-intake-2,20,10,orange);
 box(intake+5,7,end-intake-10,14,7,['#100f11','#423939','#201a19']);
 const mid=(end+intake)/2;
 for(let x=intake+26;x<end-20;x+=14){
  if(Math.abs(x-mid)<17)continue;
  disk(x,14,4,metal,1);disk(x,14,2,'#645955')
 }
 for(let x of [intake+11,end-11]){
  disk(x,13,10,orange,1);disk(x,13,8,metal,1);
  c.save();c.translate(x,13);c.rotate(-beltScroll/8);bolt(0,0,4);c.restore()
 }
 if(end-intake>=51)for(let i=-1;i<=1;i++){
  const x=mid+i*6;
  c.fillStyle='#ffcb1c';c.fill(new Path2D('M'+(x+3)+' 10h-3l-4 4 4 4h3l-4-4Z'))
 }
 c.beginPath();c.roundRect(intake+1,0,end-intake-2,5,2);c.clip();
 for(let x=intake-beltScroll%13;x<end;x+=13)box(x,0,11.8,5,1.3,['#958879','#524943','#251f22']);
 c.restore();
 c.save();c.translate(45,8);c.scale(35,6);disk(0,0,1,metal);disk(0,0,.89,['#181414','#392d29','#100f11']);c.restore()
}
function lip34(){
 const {box,metal}=standardTools(c);
 c.save();c.beginPath();c.moveTo(10,8);c.bezierCurveTo(13,16,76,16,80,8);
 c.lineWidth=3;c.strokeStyle=grad(8,7,'#fff7d9','#aa9b90','#463e37');c.stroke();
 box(32,21,26,9,2,clock-coinPulse<.18?'#fdf786':'#ffce17',1);
 c.beginPath();c.roundRect(32,21,26,9,2);c.clip();
 for(let x=28;x<60;x+=9)line(x,31,x+7,20,4,'#272128');
 c.restore()
}
function axle34(){
 const p=arm[arm.length-2],a=Math.atan2(g.y-p.y,g.x-p.x),{box,bolt,orange,disk}=standardTools(c);
 const len=Math.min(radius()+2,Math.max(0,hyp(g.x-54,g.y+55)));
 c.save();c.translate(g.x,g.y);c.rotate(a);
 if(len>5){box(-len,-5,len+3,10,4,orange,1);box(-len+2,-1.4,Math.max(1,len-8),2.8,1.4,'#6c2e13')}
 disk(0,0,7,orange,1);bolt(0,0,4.7);c.restore()
}
