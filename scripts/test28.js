function dieselTest28(){
 show('store','<div id="bench28" style="position:fixed;inset:0;pointer-events:auto;z-index:200;background:#071e32"></div>');
 const root=document.getElementById('bench28').attachShadow({mode:'open'});
 root.innerHTML=`<style>
 main{position:absolute;inset:0;display:grid;grid-template-rows:14% 1fr 16%;font:800 clamp(12px,3.8vh,22px) system-ui;color:#fff;user-select:none;background:radial-gradient(ellipse at 50% 65%,#266483,#081e32 80%)}
 header,footer{display:flex;align-items:center;justify-content:space-between;padding:0 2vw;gap:1vw;background:linear-gradient(#254e72,#0b223d);border-bottom:2px solid #ffc760}
 footer{border:0;border-top:2px solid #5084aa;justify-content:center}button{font:inherit;color:white;border:2px solid #93dafa;background:linear-gradient(#388bcb,#114178);padding:.38em .9em;border-radius:12px;box-shadow:0 3px #041327;touch-action:none;text-shadow:0 1px 2px #142441}
 button:active,button.down{filter:brightness(1.35);transform:translateY(2px)}button:disabled{opacity:.5}#power{background:linear-gradient(#42ca75,#117248);border-color:#adffbe}#gas{background:linear-gradient(#ffb324,#bd4615);border-color:#ffe896}
 section{position:relative;min-height:0}canvas{width:100%;height:100%;position:absolute;inset:0;object-fit:contain;touch-action:none}b{color:#ffd371}small{text-align:center}
 @media(orientation:portrait){main{font-size:3.3vw;grid-template-rows:10% 1fr 12%}button{padding:.75em .4em}}
 </style><main><header><button id="leave">‹ Store</button><b>DIESEL 01</b><small id="state">Caricamento…</small><span id="score">0%</span></header>
 <section><canvas width="1672" height="941"></canvas></section>
 <footer><button id="power" disabled>Accendi</button><button id="gas" disabled>Tieni premuto · Gas</button><button id="again">Nuova cassa</button></footer></main>`;
 const q=n=>root.querySelector(n),cv=q('canvas'),x=cv.getContext('2d'),power=q('#power'),gas=q('#gas'),msg=q('#state'),pic=new Image(),tau=2*Math.PI;
 let on=false,boost=false,start=0,last=0,spin=0,belt=0,rpm=0,aim=[1340,177],bx=1340,by=177,smoke=[],bits=[],wood=[],timer=0,moved=false;
 const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
 function reset(){wood=[];bits=[];for(let i=0;i<11;i++)for(let j=0;j<8;j++)wood.push([900+32*i,371+32*j,i,j]);q('#score').textContent='0%'}
 reset();q('#again').onclick=reset;q('#leave').onclick=()=>showroom27.open();
 power.onclick=()=>{on=!on;boost=false;gas.disabled=!on;gas.classList.remove('down');power.textContent=on?'Spegni':'Accendi';power.style.background=on?'#aa3725':'';start=on?.78:0};
 gas.onpointerdown=e=>{if(on){boost=true;gas.setPointerCapture(e.pointerId);gas.classList.add('down')}};
 gas.onpointercancel=gas.onlostpointercapture=gas.onpointerup=()=>{boost=false;gas.classList.remove('down')};
 function point(e){
  const r=cv.getBoundingClientRect(),s=Math.min(r.width/1672,r.height/941);
  aim=[clamp((e.clientX-r.left-r.width/2)/s+836,805,1480),clamp((e.clientY-r.top-r.height/2)/s+470.5,170,510)];moved=true
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);point(e)};cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))point(e)};
 function layer(u,v,a,fn){x.save();x.translate(u,v);x.rotate(a);fn();x.restore()}
 function disk(u,v,r,col){x.beginPath();x.arc(u,v,r,0,tau);if(col){x.fillStyle=col;x.fill()}}
 function mask(path){x.save();x.clip(new Path2D(path));x.drawImage(pic,0,0);x.restore()}
 function rotor(u,v,r,theta){layer(u,v,theta,()=>{disk(0,0,r);x.clip();x.drawImage(pic,-u,-v)})}
 function link(u,v,U,V,j){
  let a=j?875:615,b=j?82:260,dx=j?334:260,dy=j?201:-178;
  layer(u,v,Math.atan2(V-v,U-u),()=>{
   x.scale(Math.hypot(U-u,V-v)/Math.hypot(dx,dy),1);x.rotate(-Math.atan2(dy,dx));x.translate(-a,-b);
   mask(j?'M868 44 L1098 183 L1110 233 L1160 259 L1158 303 L1130 308 L1035 281 L864 166 L835 112 Z':'M553 233 Q572 148 651 101 L699 68 L831 46 L858 122 L689 179 L634 226 L663 275 L626 302 Z');
   if(!j)mask('M654 228 L732 171 L749 181 L817 131 L849 159 L782 213 L778 237 L697 293 L664 276 Z')
  })
 }
 function joint(u,v,a,b,r){layer(u,v,0,()=>{disk(0,0,r);x.clip();x.drawImage(pic,-a,-b)})}
 const ring=document.createElement('canvas');ring.width=ring.height=330;
 function build(){
  let c=ring.getContext('2d');c.translate(165,165);
  const g=c.createLinearGradient(-60,-140,90,140);['#624438','#ffe7ce','#8b766b','#dbcbc1','#5d4031'].forEach((col,i)=>g.addColorStop(i/4,col));
  for(let i=0;i<14;i++){c.rotate(tau/14);c.beginPath();c.moveTo(112,-8);c.quadraticCurveTo(163,14,148,60);c.quadraticCurveTo(131,33,105,54);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#49372b';c.lineWidth=3;c.stroke()}
  c.beginPath();c.arc(0,0,121,0,tau);c.fillStyle=g;c.fill();c.stroke();c.clip();c.drawImage(pic,-1209,-283);
  c.save();c.beginPath();c.moveTo(0,0);c.lineTo(-134,48);c.lineTo(-135,-112);c.closePath();c.clip();c.rotate(Math.PI);c.drawImage(pic,-1209,-283);c.restore();
  for(let i=0;i<6;i++){c.rotate(tau/6);c.beginPath();c.arc(88,0,9,0,tau);c.fillStyle='#37271e';c.fill();c.strokeStyle='#e2b580';c.lineWidth=2;c.stroke()}
 }
 const lamps=[];
 function lens(){
  for(let k=0;k<3;k++){
   let c=document.createElement('canvas');c.width=184;c.height=141;let a=c.getContext('2d');a.drawImage(pic,-320,-74);
   if(k<2){let p=a.getImageData(0,0,184,141),d=p.data;for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];if(g>r&&g>b){let m=Math.min(1,(g-r)/24,(g-b)/24);d[i]=r+(g-r)*m;d[i+1]=g+(Math.max(b,g*(k?.56:.13))-g)*m}}a.putImageData(p,0,0)}
   lamps.push(c)
  }
 }
 function frame(ms){
  if(!cv.isConnected)return;
  const t=ms/1000,dt=Math.min(.05,t-last);last=t;
  start=Math.max(0,start-dt);const run=on&&!start,phase=!on?0:start?1:2;
  rpm+=((run?boost?2:1:start?.25:0)-rpm)*(1-Math.exp(-dt*6));
  spin+=dt*rpm*5;belt+=dt*rpm*160;
  if(run){let d=Math.hypot(aim[0]-bx,aim[1]-by),f=Math.min(1,dt*550*rpm/(d||1));bx+=(aim[0]-bx)*f;by+=(aim[1]-by)*f}
  const dx=bx-615,dy=by-260,ang=Math.atan2(dy,dx),dist=Math.hypot(dx,dy),l=Math.min(dist*.49,385,Math.max(120,dist*.5+36)),alt=Math.min(182,Math.sqrt(Math.max(0,420*420-(dist-l)**2)),Math.max(0,260+dy*l/dist-72));
  const ex=615+dx*l/dist+Math.sin(ang)*alt,ey=260+dy*l/dist-Math.cos(ang)*alt;
  x.clearRect(0,0,1672,941);x.save();x.scale(1,.14);disk(880,5980,700,'#03142588');x.restore();
  mask('M200 596 L786 610 L1436 617 Q1576 664 1533 787 Q1512 842 1440 836 L690 836 L581 822 L561 895 L368 895 L345 819 Q235 740 200 633 Z');
  x.save();x.beginPath();x.rect(794,616,603,58);x.clip();for(let u=794-belt%603;u<1397;u+=603)x.drawImage(pic,794,616,603,58,u,616,603,58);x.restore();
  for(let u of [810,977,1146,1314,1465])rotor(u,750,44,-belt/44);
  if(run){wood=wood.filter(([u,v])=>{
   if(Math.hypot(u-bx,v-by)>167)return true;
   for(let j=0;j<2;j++)bits.push({u,v,dx:Math.random()*240-120,dy:-Math.random()*240,r:Math.random()*6});return false
  });q('#score').textContent=Math.round(100*(1-wood.length/88))+'%'}
  for(const [u,v,i,j] of wood){
   x.fillStyle='#6b331a';x.fillRect(u-16,v-16,32,32);x.fillStyle=i===0||i===10||j===0||j===7||Math.abs(i*7/10-j)<.65?'#efb655':['#b16424','#c97c35','#b86927'][i%3];x.fillRect(u-15,v-15,31,29);x.fillStyle='#ffe9a577';x.fillRect(u-15,v-15,31,3);
   if((j===0||j===7)&&i%5===0)disk(u,v,6,'#503622')
  }
  for(const p of bits){p.dy+=dt*1000;p.v+=p.dy*dt;p.u+=dt*p.dx;p.r+=dt*4;if(p.v>605){p.v=605;p.dy=0;p.dx=run?-210*rpm:0}layer(p.u,p.v,p.r,()=>{x.fillStyle='#d99548';x.fillRect(-10,-8,20,16)})}
  bits=bits.filter(p=>p.u>787);
  link(615,260,ex,ey,0);link(ex,ey,bx,by,1);joint(ex,ey,875,82,57);
  mask('M194 597 L229 581 L235 491 L251 481 L231 450 L228 378 L240 377 L237 346 L201 329 Q183 316 200 278 L212 275 Q262 287 278 332 L269 276 L226 250 Q207 216 234 195 Q311 202 326 275 L335 220 L344 218 L345 148 Q349 106 409 92 L412 78 L420 95 Q480 100 484 171 L484 221 L495 225 L487 261 L555 266 L663 302 L697 353 L697 383 L732 398 L731 575 L790 594 L788 636 Q766 657 512 661 Q222 662 198 637 Z');
  joint(615,260,615,260,53);rotor(540,492,90,spin);
  x.save();x.clip(new Path2D('M343 215 L344 150 Q346 102 405 92 L412 78 L425 94 Q484 101 485 166 L484 215 Z'));x.drawImage(lamps[phase],320,74);x.restore();
  let light=x.createRadialGradient(416,168,4,416,168,78);light.addColorStop(0,'#fff9c6');light.addColorStop(.35,['#ff2812','#ffc513','#77ff22'][phase]);light.addColorStop(1,'transparent');
  x.save();x.globalCompositeOperation='screen';x.globalAlpha=.22+.55*(.5+.5*Math.cos(tau*t*1.5));x.fillStyle=light;x.fillRect(330,80,170,170);x.restore();
  layer(bx,by,spin,()=>x.drawImage(ring,-165,-165));joint(bx,by,1209,283,50);
  if(on){timer+=dt;while(timer>.03){timer-=.03;for(const [u,v] of [[236,225],[206,302]])smoke.push({u,v,k:0,s:Math.random(),dark:boost||start>0})}}
  for(const p of smoke){
   p.k+=dt;let h=p.k,d=(90+20*p.s)*(1-Math.exp(-h*3))+h*28,r=12+h*(30+p.s*18),u=p.u-d+8*h*Math.sin(h*6+p.s),v=p.v-.28*d-120*h*h+(p.s-.5)*25*h;
   let cloud=x.createRadialGradient(u,v,0,u,v,r);cloud.addColorStop(0,p.dark?'#27232acc':'#cad4dd8a');cloud.addColorStop(1,'transparent');x.globalAlpha=Math.max(0,1-h*.78);disk(u,v,r,cloud)
  }x.globalAlpha=1;smoke=smoke.filter(p=>p.k<1.28);
  msg.textContent=!on?'Motore spento':start?'Avviamento…':!wood.length?'Cassa demolita!':boost?'Accelerazione':moved?'In marcia':'Trascina la lama sulla cassa';
  requestAnimationFrame(frame)
 }
 pic.onload=()=>{build();lens();power.disabled=false;requestAnimationFrame(frame)};
 pic.onerror=()=>msg.textContent='Immagine non disponibile';
 pic.src='diesel28.webp'
}
