function dieselPose30(u,v){
 const dx=u-615,dy=v-260,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),L=312;
 const r=Math.min(552,d),turn=.17*Math.min(1,Math.max(0,(r-L)/90));
 const t=a+turn;
 return [615+r*Math.cos(a)-L*Math.cos(t),260+r*Math.sin(a)-L*Math.sin(t),615+r*Math.cos(a),260+r*Math.sin(a)]
}
function dieselTread31(c,pic,x,y,end,h,w,scroll){
 c.save();c.beginPath();c.rect(x,y,end-x,h);c.clip();
 for(let u=x-scroll%w;u<end;u+=w){
  c.save();c.translate(u+w,y);c.scale(-1,1);c.drawImage(pic,953,616,106,60,0,0,w+.3,h);c.restore()
 }
 c.restore()
}
function dieselCloud31(c,x,y,r,f,load,cold){
 const grad=c.createRadialGradient(x,y,0,x,y,r),v=cold?221:Math.round(155-load*132);
 grad.addColorStop(0,'rgb('+v+','+v+','+(v+6)+')');grad.addColorStop(1,'rgba('+v+','+v+','+(v+6)+',0)');
 c.save();c.globalAlpha=(.46+load*.52)*(1-f);c.fillStyle=grad;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()
}
function dieselBlade30(c,pic){
 const tau=2*Math.PI,n=12,step=tau/n;
 c.save();c.translate(165,165);
 const steel=c.createLinearGradient(-70,-130,85,155);
 ['#6b5144','#fff4da','#b29b8e','#69544c','#e4d3bf','#84624c'].forEach((col,i)=>steel.addColorStop(i/5,col));
 function pt(r,i){return [r*Math.cos(i*step),r*Math.sin(i*step)]}
 c.beginPath();c.moveTo(...pt(123,0));
 for(let j=0;j<n;j++){
  c.bezierCurveTo(...pt(155,j+.21),...pt(161,j+.54),...pt(158,j+.93));
  c.lineTo(...pt(155,j+.95));
  c.quadraticCurveTo(...pt(120,j+.55),...pt(123,j+1))
 }
 c.closePath();c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#483128';c.stroke();c.fillStyle=steel;c.fill();
 c.lineWidth=2;c.strokeStyle='#fff5df';c.stroke();
 for(let j=0;j<n;j++){
  c.beginPath();c.moveTo(...pt(156,j+.93));c.quadraticCurveTo(...pt(120,j+.55),...pt(123,j+1));c.lineTo(...pt(121,j+.65));c.fillStyle='#37211688';c.fill()
 }
 c.save();c.beginPath();c.arc(0,0,119,0,tau);c.fillStyle=steel;c.fill();
 for(let rr=52;rr<117;rr+=2){c.beginPath();c.arc(0,0,rr,0,tau);c.strokeStyle=rr%4?'#ffeed331':'#441e1226';c.lineWidth=.85;c.stroke()}
 c.beginPath();c.arc(0,0,50,0,tau);c.clip();c.drawImage(pic,-1209,-283);c.restore();
 for(const [r,col] of [[120,'#5d4035'],[117,'#fff0d6'],[102,'#72503fab']]){c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=2;c.stroke()}
 for(let j=0;j<6;j++){c.rotate(tau/6);c.beginPath();c.arc(85,0,8,0,tau);c.fillStyle='#281e1b';c.fill();c.strokeStyle='#d5b896';c.stroke()}
 c.restore()
}
// Upper inlet, then foreground lip drawn over the falling pieces.
function dieselInlet30(x,front){
 x.save();x.lineJoin='round';
 if(!front){
  x.beginPath();x.moveTo(645,598);x.lineTo(871,598);x.lineTo(925,633);x.lineTo(922,790);x.lineTo(610,797);x.closePath();x.fillStyle='#281917';x.fill();
  x.lineWidth=9;x.strokeStyle='#d7953c';x.stroke()
 }else{
  const g=x.createLinearGradient(0,635,0,858);
  ['#ffd07a','#cd752c','#a4351c','#6e180f','#431a12'].forEach((v,i)=>g.addColorStop(i/4,v));
  x.beginPath();x.moveTo(515,655);x.lineTo(884,646);x.lineTo(936,624);x.lineTo(936,740);x.quadraticCurveTo(882,813,592,856);x.lineTo(533,856);x.closePath();x.fillStyle=g;x.fill();x.strokeStyle='#512619';x.lineWidth=5;x.stroke();
  x.beginPath();x.moveTo(515,654);x.lineTo(884,645);x.lineTo(935,625);x.lineWidth=8;x.strokeStyle='#ffc570';x.stroke();
  for(let u of [565,670,775,880]){x.beginPath();x.arc(u,666,6,0,Math.PI*2);x.fillStyle='#f8b461';x.fill()}
 }
 x.restore()
}
function dieselChip30(p,dt,speed){
 if(p.state===2){
  p.u=Math.max(753,p.u-dt*p.speed);p.dy+=dt*1140;p.v+=p.dy*dt;p.r+=dt*5
 }else if(p.state===1){
  p.u-=dt*speed;
  if(p.u<=890){p.state=2;p.speed=Math.max(160,speed);p.dy=20}
 }else{
  p.dy+=dt*1000;p.v+=p.dy*dt;p.u=Math.max(898,Math.min(1490,p.u+dt*p.dx));p.r+=dt*4;
  if(p.v>=605){p.v=605;p.dy=0;p.state=1}
 }
 return p.v<690
}

const showroom27=(()=>{
 const names=['Completo','Base','Braccio','Lama'];
 let selected=0;
 function open(){
  storeMotors=[];
  show('store','<div id="show29" style="position:fixed;inset:0;display:block;width:100%;height:100%;z-index:500;pointer-events:auto;background:#081e32"></div>');
  const host=document.getElementById('show29'),root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
  *{box-sizing:border-box}
  .room{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 70%,#1b5770,#061e2e 80%);color:white;font:800 clamp(12px,min(1.95vw,4.1vh),22px) system-ui;user-select:none;overflow:hidden}
  .bar,.bottom{display:flex;align-items:center;padding:1.75vh 1.8vw;gap:.8vw;background:linear-gradient(#255488,#0c2644);border-bottom:2px solid #ffc765}
  button{font:inherit;color:#fff;border:1.5px solid #85bddd;background:linear-gradient(#32618f,#15375c);border-radius:11px;box-shadow:0 3px #051428,inset 0 2px #cceeff35;text-shadow:0 1px 2px #031931;min-height:clamp(34px,10vh,58px);cursor:pointer;padding:0 .6em;touch-action:manipulation}
  .bar button{flex:1;padding:0 .12em}.bar button:first-child{flex:0 0 6vw;font-size:1.45em}
  button[aria-pressed=true],#try{background:linear-gradient(#ffce51,#eb7310);border-color:#ffe6a3;box-shadow:0 3px #8c4319,inset 0 2px #fff5}
  button:active{transform:translateY(2px)}
  .stage{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:none}
  .track{display:flex;width:100%;height:100%;transition:transform .28s ease-out}
  .item{width:100%;height:100%;flex:none;display:flex;justify-content:center;align-items:center}
  canvas{width:84%;height:97%;object-fit:contain;filter:drop-shadow(0 6px 6px #03131b6e)}
  .stage button{position:absolute;top:43%;width:6vw;min-width:36px;font-size:1.6em;padding:0;z-index:3}
  #prev{left:2vw}#next{right:2vw}
  .bottom{border:0;border-top:1px solid #55accd;justify-content:space-between;background:#081e35}
  .bottom b{color:#ffd172}.dots{display:flex;gap:.65em;align-items:center}.dots i{display:block;width:.55em;height:.55em;border-radius:20px;background:#6292b1}.dots .active{width:1.5em;background:#ffc85f}
  #try{padding:0 1em}.info{min-width:24vw}.info small{display:block;color:#a6d9f3}
  @media(max-aspect-ratio:6/5){.bar{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.bar button:first-child{grid-row:span 1;height:100%}.bar button{min-height:38px}.bottom{flex-wrap:wrap}.dots{display:none}.stage button{min-height:40px}}
  </style><div class="room"><div class="bar"><button id="back" aria-label="Indietro">‹</button>${names.map(n=>'<button class="view">'+n+'</button>').join('')}</div>
  <div class="stage"><div class="track">${names.map(n=>'<div class="item"><canvas aria-label="'+n+'"></canvas></div>').join('')}</div><button id="prev" aria-label="Precedente">‹</button><button id="next" aria-label="Successivo">›</button></div>
  <div class="bottom"><div class="info"><b>Diesel 01</b><small>Diesel di recupero</small></div><div class="dots">${names.map(()=>'<i></i>').join('')}</div><button id="equip">Equipaggia</button><button id="try">Prova Diesel</button></div></div>`;
  const q=k=>root.querySelector(k),all=k=>Array.from(root.querySelectorAll(k)),canvases=all('canvas'),tabs=all('.view'),dots=all('i'),rail=q('.track'),pic=new Image();
  function pick(i){
   selected=(i+4)%4;rail.style.transition='';rail.style.transform='translate3d('+(-100*selected)+'%,0,0)';
   q('.info small').textContent=selected===1?'Motore · Imbuto · Nastro':'Diesel di recupero';tabs.forEach((v,j)=>{v.setAttribute('aria-pressed',String(j===selected));dots[j].className=j===selected?'active':''});
   q('.info b').textContent='Diesel 01 · '+names[selected]
  }
  tabs.forEach((el,i)=>el.onclick=()=>pick(i));q('#next').onclick=()=>pick(selected+1);q('#prev').onclick=()=>pick(selected-1);
  q('#back').onclick=()=>S.run?pause():home();q('#try').onclick=dieselTest28;
  const equip=q('#equip');
  const label=()=>equip.textContent=S.diesel30?'Rimuovi':'Equipaggia';
  label();equip.onclick=()=>{
   const before=!!S.diesel30;S.diesel30=!before;
   if(!save()){S.diesel30=before;toast('Salvataggio non riuscito');return}
   label();q('.info small').textContent=S.diesel30?'Equipaggiato per la partita':'Configurazione precedente'
  };
  let down=null;
  rail.onpointerdown=e=>{down=e.clientX;rail.setPointerCapture(e.pointerId);rail.style.transition='none'};
  rail.onpointermove=e=>{if(down!==null)rail.style.transform='translate3d('+(-100*selected+(e.clientX-down)*100/rail.clientWidth)+'%,0,0)'};
  rail.onpointerup=e=>{if(down===null)return;const d=e.clientX-down;down=null;pick(selected+(Math.abs(d)>32?d<0?1:-1:0))};
  rail.onpointercancel=()=>{down=null;pick(selected)};
  pick(selected);
  pic.onload=()=>{
   const views=[[150,0,1440,940],[150,30,1440,910],[480,0,712,358],[1034,109,348,356]];
   const cuts=['','M192 302 Q193 242 279 321 L263 269 Q186 252 232 194 Q290 200 326 269 L336 218 L344 215 L345 145 Q350 104 408 91 L415 76 L424 92 Q484 104 484 171 L484 216 L496 225 L487 261 L554 266 Q605 189 659 262 L666 307 Q702 329 696 384 Q731 388 732 407 L731 601 Q494 617 229 598 L247 567 Q225 515 251 481 L231 450 L228 378 L240 377 L237 346 L201 329 Z',
   'M507 264 Q541 146 629 101 L692 65 L810 45 Q881 -6 936 73 L1103 185 L1095 228 Q1193 245 1154 307 L1038 281 L862 157 L851 166 L780 220 L781 239 L698 293 L672 282 Q632 355 552 287 L507 279 Z M641 219 L677 184 L786 143 L739 176 L725 174 L659 226 Z',
   '', 'M195 599 L224 584 L227 603 Q509 618 734 601 L736 578 L792 596 L786 637 Q715 757 580 834 L565 894 Q457 906 363 890 L348 824 Q222 717 195 635 Z',
   'M693 768 L720 767 L718 723 L791 642 L796 614 L1407 614 Q1550 627 1544 750 Q1541 836 1445 838 L701 838 L662 827 Z'];
   views.forEach(([u,v,w,h],j)=>{
    let a=canvases[j];a.width=w;a.height=h;const c=a.getContext('2d');c.translate(-u,-v);
    if(j===0||j===1){
     c.save();c.clip(new Path2D(cuts[1]+' M195 596 L225 586 L226 597 L734 596 L734 578 L786 610 L1436 617 Q1576 664 1533 787 Q1512 842 1440 836 L690 836 L581 822 L561 895 L368 895 L345 819 Q235 740 195 633 Z'),'nonzero');c.drawImage(pic,0,0);c.restore();
     dieselTread31(c,pic,887,616,1440,58,106,0);dieselInlet30(c,false);dieselInlet30(c,true);
     if(!j){
      c.save();c.clip(new Path2D(cuts[2]),'evenodd');c.drawImage(pic,0,0);c.restore();
      c.save();c.translate(1044,118);dieselBlade30(c,pic);c.restore();
      c.save();c.clip(new Path2D('M1035 262 L1050 220 L1166 260 L1162 300 L1141 311 L1040 280 Z'));c.drawImage(pic,0,0);c.restore()
     }
     return
    }
    if(j===3){c.translate(1044,118);dieselBlade30(c,pic);return}
    c.clip(new Path2D(cuts[j]),'evenodd');c.drawImage(pic,0,0)
   })
  };
  pic.onerror=()=>q('.info small').textContent='Immagine non caricata';
  pic.src=dieselImage29
 }
 return {open}
})();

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
 <section><canvas width="1672" height="1081"></canvas></section>
 <footer><button id="power" disabled>Accendi</button><button id="gas" disabled>Tieni premuto · Gas</button><button id="again">Nuova cassa</button></footer></main>`;
 const q=n=>root.querySelector(n),cv=q('canvas'),x=cv.getContext('2d'),power=q('#power'),gas=q('#gas'),msg=q('#state'),pic=new Image(),tau=2*Math.PI;
 let on=false,boost=false,start=0,last=0,spin=0,belt=0,rpm=0,aim=[1165,283],bx=1165,by=283,smoke=[],bits=[],wood=[],load31=0,timer=0,moved=false;
 const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
 function reset(){wood=[];bits=[];for(let i=0;i<11;i++)for(let j=0;j<8;j++)wood.push([900+32*i,371+32*j,i,j]);q('#score').textContent='0%'}
 reset();q('#again').onclick=reset;q('#leave').onclick=()=>showroom27.open();
 power.onclick=()=>{on=!on;boost=false;gas.disabled=!on;gas.classList.remove('down');power.textContent=on?'Spegni':'Accendi';power.style.background=on?'#aa3725':'';start=on?.78:0};
 gas.onpointerdown=e=>{if(on){boost=true;gas.setPointerCapture(e.pointerId);gas.classList.add('down')}};
 gas.onpointercancel=gas.onlostpointercapture=gas.onpointerup=()=>{boost=false;gas.classList.remove('down')};
 function point(e){
  const r=cv.getBoundingClientRect(),s=Math.min(r.width/1672,r.height/1081);
  aim=[clamp((e.clientX-r.left-r.width/2)/s+836,789,1319),clamp((e.clientY-r.top-r.height/2)/s+400.5,70,530)];moved=true
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);point(e)};cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))point(e)};
 function layer(u,v,a,fn){x.save();x.translate(u,v);x.rotate(a);fn();x.restore()}
 function disk(u,v,r,col){x.beginPath();x.arc(u,v,r,0,tau);if(col){x.fillStyle=col;x.fill()}}
 function mask(path){x.save();x.clip(new Path2D(path));x.drawImage(pic,0,0);x.restore()}
 function rotor(u,v,r,theta){layer(u,v,theta,()=>{disk(0,0,r);x.clip();x.drawImage(pic,-u,-v)})}
 function link(u,v,U,V,j){
  let a=j?875:615,b=j?82:260,dx=j?334:260,dy=j?201:-178;
  layer(u,v,Math.atan2(V-v,U-u),()=>{
   x.beginPath();x.rect(0,-100,Math.hypot(U-u,V-v)+5,200);x.clip();x.translate(Math.hypot(U-u,V-v)-(j?312:252),0);x.scale(.8,.8);x.rotate(-Math.atan2(dy,dx));x.translate(-a,-b);
   mask(j?'M868 44 L1098 183 L1110 233 L1160 259 L1158 303 L1130 308 L1035 281 L864 166 L835 112 Z':'M553 233 Q572 148 651 101 L699 68 L831 46 L858 122 L689 179 L634 226 L663 275 L626 302 Z');
   if(!j)mask('M654 228 L732 171 L749 181 L817 131 L849 159 L782 213 L778 237 L697 293 L664 276 Z')
  })
 }
 function joint(u,v,a,b,r){layer(u,v,0,()=>{disk(0,0,r);x.clip();x.drawImage(pic,-a,-b)})}
 const ring=document.createElement('canvas');ring.width=ring.height=330;
 function build(){dieselBlade30(ring.getContext('2d'),pic)}
 const lamps=[];
 function lens(){
  for(let k=0;k<3;k++){
   let c=document.createElement('canvas');c.width=184;c.height=141;let a=c.getContext('2d');a.drawImage(pic,-320,-74);
   if(k<2){let p=a.getImageData(0,0,184,141),d=p.data;for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];if(g>r&&g>b){let m=Math.min(1,(g-r)/24,(g-b)/24);d[i]=r+(g-r)*m;d[i+1]=g+(Math.max(b,g*(k?.86:.13))-g)*m}}a.putImageData(p,0,0)}
   lamps.push(c)
  }
 }
 function frame(ms){
  if(!cv.isConnected)return;
  const t=ms/1000,dt=Math.min(.05,t-last);last=t;
  start=Math.max(0,start-dt);const run=on&&!start,phase=on?1:2;
  rpm+=((run?boost?2:1:start?.25:0)-rpm)*(1-Math.exp(-dt*6));
  spin+=dt*rpm*5;belt+=dt*rpm*160;
  if(run){
   const [, ,tx,ty]=dieselPose30(...aim);
   let d=Math.hypot(tx-bx,ty-by),f=Math.min(1,dt*550*rpm/(d||1));bx+=(tx-bx)*f;by+=(ty-by)*f
  }
  const [ex,ey]=dieselPose30(bx,by);
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1672,1081);x.translate(0,140);
  x.save();x.scale(1,.14);disk(880,5980,700,'#03142588');x.restore();
  mask('M200 596 L786 610 L1436 617 Q1576 664 1533 787 Q1512 842 1440 836 L690 836 L581 822 L561 895 L368 895 L345 819 Q235 740 200 633 Z');
  dieselTread31(x,pic,887,616,1440,58,106,belt);
  for(let u of [977,1146,1314,1465])rotor(u,750,44,-belt/44);
  dieselInlet30(x,false);
  const before=wood.length;if(run){wood=wood.filter(([u,v])=>{
   if(Math.hypot(u-bx,v-by)>167)return true;
   for(let j=0;j<2;j++)bits.push({u,v,dx:Math.random()*240-120,dy:-Math.random()*240,r:Math.random()*6});return false
  });q('#score').textContent=Math.round(100*(1-wood.length/88))+'%'}
  for(const [u,v,i,j] of wood){
   x.fillStyle='#6b331a';x.fillRect(u-16,v-16,32,32);x.fillStyle=i===0||i===10||j===0||j===7||Math.abs(i*7/10-j)<.65?'#efb655':['#b16424','#c97c35','#b86927'][i%3];x.fillRect(u-15,v-15,31,29);x.fillStyle='#ffe9a577';x.fillRect(u-15,v-15,31,3);
   if((j===0||j===7)&&i%5===0)disk(u,v,6,'#503622')
  }
  bits=bits.filter(p=>dieselChip30(p,dt,160*rpm));
  for(const p of bits)layer(p.u,p.v,p.r,()=>{x.fillStyle='#d99548';x.fillRect(-10,-8,20,16);x.fillStyle='#ffcf75';x.fillRect(-10,-8,20,3)});
  if(Math.hypot(bx-615,by-260)>312){
   link(615,260,ex,ey,0);link(ex,ey,bx,by,1);joint(ex,ey,875,82,46)
  }else link(615,260,bx,by,1);
  mask('M194 597 L229 581 L235 491 L251 481 L231 450 L228 378 L240 377 L237 346 L201 329 Q183 316 200 278 L212 275 Q262 287 278 332 L269 276 L226 250 Q207 216 234 195 Q311 202 326 275 L335 220 L344 218 L345 148 Q349 106 409 92 L412 78 L420 95 Q480 100 484 171 L484 221 L495 225 L487 261 L555 266 L663 302 L697 353 L697 383 L732 398 L731 575 L790 594 L788 636 Q766 657 512 661 Q222 662 198 637 Z');
  dieselInlet30(x,true);
  joint(615,260,615,260,53);rotor(540,492,90,spin);
  x.save();x.clip(new Path2D('M343 215 L344 150 Q346 102 405 92 L412 78 L425 94 Q484 101 485 166 L484 215 Z'));x.drawImage(lamps[phase],320,74);x.restore();
  let light=x.createRadialGradient(416,168,4,416,168,78);light.addColorStop(0,'#fff9c6');light.addColorStop(.35,['#ff2812','#ffda00','#77ff22'][phase]);light.addColorStop(1,'transparent');
  x.save();x.globalCompositeOperation='screen';x.globalAlpha=on?.12+.86*Math.pow(.5+.5*Math.cos(tau*t*1.35),3):.65;x.fillStyle=light;x.fillRect(330,80,170,170);x.restore();
  layer(bx,by,spin,()=>x.drawImage(ring,-165,-165));
  layer(bx,by,Math.atan2(by-ey,bx-ex)-Math.atan2(201,334),()=>{
   x.translate(-1209,-283);mask('M1041 242 Q1048 216 1073 227 L1147 254 Q1171 261 1166 287 Q1160 318 1132 307 L1054 284 Q1024 278 1041 242 Z')
  });joint(bx,by,1209,283,50);
  load31+=((start||boost||wood.length<before?1:run?.16:0)-load31)*(1-Math.exp(-dt*(wood.length<before?50:4)));if(on){timer+=dt;while(timer>.03){timer-=.03;for(const [u,v] of [[236,225],[206,302]])smoke.push({u,v,k:0,s:Math.random(),load:load31})}}
  for(const p of smoke){
   p.k+=dt;let h=p.k,d=(90+20*p.s)*(1-Math.exp(-h*3))+h*28,r=(25+h*(62+p.s*22))*(1+p.load),u=p.u-d+8*h*Math.sin(h*6+p.s),v=p.v-.28*d-(150+100*p.load)*h*h+(p.s-.5)*25*h;
   dieselCloud31(x,u,v,r,Math.min(1,h/1.28),p.load,false)
  }x.globalAlpha=1;smoke=smoke.filter(p=>p.k<1.28);
  msg.textContent=!on?'Motore spento':start?'Avviamento…':!wood.length?'Cassa demolita!':boost?'Accelerazione':moved?'In marcia':'Trascina la lama sulla cassa';
  requestAnimationFrame(frame)
 }
 pic.onload=()=>{build();lens();power.disabled=false;requestAnimationFrame(frame)};
 pic.onerror=()=>msg.textContent='Immagine non disponibile';
 pic.src=dieselImage29
}
