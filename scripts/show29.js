const showroom27=(()=>{
 const names=['Completo','Motore','Braccio','Lama','Imbuto','Nastro'];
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
  @media(max-aspect-ratio:6/5){.bar{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.bar button:first-child{grid-row:span 2;height:100%}.bar button{min-height:38px}.bottom{flex-wrap:wrap}.dots{display:none}.stage button{min-height:40px}}
  </style><div class="room"><div class="bar"><button id="back" aria-label="Indietro">‹</button>${names.map(n=>'<button class="view">'+n+'</button>').join('')}</div>
  <div class="stage"><div class="track">${names.map(n=>'<div class="item"><canvas aria-label="'+n+'"></canvas></div>').join('')}</div><button id="prev" aria-label="Precedente">‹</button><button id="next" aria-label="Successivo">›</button></div>
  <div class="bottom"><div class="info"><b>Diesel 01</b><small>Diesel di recupero</small></div><div class="dots">${names.map(()=>'<i></i>').join('')}</div><button id="try">Prova Diesel</button></div></div>`;
  const q=k=>root.querySelector(k),all=k=>Array.from(root.querySelectorAll(k)),canvases=all('canvas'),tabs=all('.view'),dots=all('i'),rail=q('.track'),pic=new Image();
  function pick(i){
   selected=(i+6)%6;rail.style.transition='';rail.style.transform='translate3d('+(-100*selected)+'%,0,0)';
   tabs.forEach((v,j)=>{v.setAttribute('aria-pressed',String(j===selected));dots[j].className=j===selected?'active':''});
   q('.info b').textContent='Diesel 01 · '+names[selected]
  }
  tabs.forEach((el,i)=>el.onclick=()=>pick(i));q('#next').onclick=()=>pick(selected+1);q('#prev').onclick=()=>pick(selected-1);
  q('#back').onclick=()=>S.run?pause():home();q('#try').onclick=dieselTest28;
  let down=null;
  rail.onpointerdown=e=>{down=e.clientX;rail.setPointerCapture(e.pointerId);rail.style.transition='none'};
  rail.onpointermove=e=>{if(down!==null)rail.style.transform='translate3d('+(-100*selected+(e.clientX-down)*100/rail.clientWidth)+'%,0,0)'};
  rail.onpointerup=e=>{if(down===null)return;const d=e.clientX-down;down=null;pick(selected+(Math.abs(d)>32?d<0?1:-1:0))};
  rail.onpointercancel=()=>{down=null;pick(selected)};
  pick(selected);
  pic.onload=()=>{
   const views=[[150,0,1440,940],[158,53,619,575],[480,0,712,358],[1034,109,348,356],[167,555,650,370],[670,576,894,290]];
   const cuts=['','M192 302 Q193 242 279 321 L263 269 Q186 252 232 194 Q290 200 326 269 L336 218 L344 215 L345 145 Q350 104 408 91 L415 76 L424 92 Q484 104 484 171 L484 216 L496 225 L487 261 L554 266 Q605 189 659 262 L666 307 Q702 329 696 384 Q731 388 732 407 L731 601 Q494 617 229 598 L247 567 Q225 515 251 481 L231 450 L228 378 L240 377 L237 346 L201 329 Z',
   'M507 264 Q541 146 629 101 L692 65 L810 45 Q881 -6 936 73 L1103 185 L1095 228 Q1193 245 1154 307 L1038 281 L862 157 L851 166 L780 220 L781 239 L698 293 L672 282 Q632 355 552 287 L507 279 Z M641 219 L677 184 L786 143 L739 176 L725 174 L659 226 Z',
   '', 'M195 599 L224 584 L227 603 Q509 618 734 601 L736 578 L792 596 L786 637 Q715 757 580 834 L565 894 Q457 906 363 890 L348 824 Q222 717 195 635 Z',
   'M693 768 L720 767 L718 723 L791 642 L796 614 L1407 614 Q1550 627 1544 750 Q1541 836 1445 838 L701 838 L662 827 Z'];
   views.forEach(([u,v,w,h],j)=>{
    let a=canvases[j];a.width=w;a.height=h;const c=a.getContext('2d');c.translate(-u,-v);
    if(!j){c.drawImage(pic,0,0);return}
    if(j===3){
     c.translate(1209,283);
     for(let k=0;k<12;k++){c.save();c.rotate(k*Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(170,-50);c.lineTo(170,50);c.closePath();c.clip();c.rotate(-k*Math.PI/6);
      if(k===5||k===6||k===7)c.rotate(Math.PI);
      c.drawImage(pic,-1209,-283);c.restore()}
     c.resetTransform();const pixels=c.getImageData(0,0,w,h),d=pixels.data;
     for(let i=0;i<d.length;i+=4)if(d[i+2]>d[i]+28&&d[i+1]>d[i]+18)d[i+3]=0;
     c.putImageData(pixels,0,0);
     return
    }
    c.clip(new Path2D(cuts[j]),'evenodd');c.drawImage(pic,0,0)
   })
  };
  pic.onerror=()=>q('.info small').textContent='Immagine non caricata';
  pic.src=dieselImage29
 }
 return {open}
})();
