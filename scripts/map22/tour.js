/* Same view for the Android WebView and the separate, offline map preview.
   All coordinates in the world are in atlas pixels. Keep these in sync with atlas.webp. */
function createTour(host,C,api,assets) {
 'use strict';
 const doc=host.attachShadow({mode:'open'});
 const $=s=>doc.querySelector(s), $$=s=>Array.from(doc.querySelectorAll(s));
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const safe=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
 const svg=(content,box='0 0 24 24')=>`<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
 const icons={
  back:svg('<path d="M15 5l-7 7 7 7" stroke-width="4"/>'),
  list:svg('<g stroke-width="3"><path d="M9 5h11M9 12h11M9 19h11M3 5h.3M3 12h.3M3 19h.3"/></g>'),
  flag:svg('<path d="M5 22V3"/><path d="M6 4Q10 1 14 4T21 4V14Q17 16 13 14T6 14Z" fill="#fd4644" stroke="#791e15" stroke-width="1.4"/><path d="M10 6v5M7.5 8.5h5" stroke="white" stroke-width="2"/>'),
  map:svg('<path d="M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6 2V5" stroke-width="2.2"/>'),
  lock:svg('<path d="M6.5 11V8a5.5 5.5 0 1 1 11 0v3" stroke="#20243b" stroke-width="5"/><path d="M6.5 11V8a5.5 5.5 0 1 1 11 0v3" stroke="#fdf5db" stroke-width="2.6"/><rect x="3" y="10" width="18" height="13" rx="4" fill="#ffc442" stroke="#643309" stroke-width="1.6"/><path d="M5.5 12h13" stroke="#fffcbe" stroke-width="1.6"/><path d="M12 15v4" stroke="#5b320f" stroke-width="3.3"/>'),
  tick:svg('<path d="m3 13 6 6L21 5" stroke-width="4.3"/>'),
  minus:svg('<path stroke-width="3.3" d="M4 12h16"/>'), plus:svg('<path stroke-width="3.3" d="M4 12h16M12 4v16"/>'),
  fit:svg('<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>'),
  home:svg('<path d="M2 11 12 2l10 9M5 9v12h5v-6h4v6h5V9"/>'),
  close:svg('<path d="m5 5 14 14m0-14L5 19"/>')
 };
 const W=1672,H=941;
 // Follow the bends in the painted road. The four short bridges join the five terraces.
 const tracks=[
  [[92,908],[145,921],[202,920],[312,893],[431,915],[552,888],[688,917],[829,888],[961,915],[1095,890],[1233,918],[1370,893],[1520,919],[1615,907]],
  [[1610,672],[1517,689],[1372,664],[1235,689],[1100,670],[970,694],[840,669],[702,690],[560,666],[424,690],[298,668],[162,691],[119,687]],
  [[116,506],[151,506],[290,493],[427,511],[565,492],[701,510],[843,490],[970,512],[1099,489],[1230,510],[1370,486],[1515,505],[1608,498]],
  [[1588,349],[1523,352],[1362,318],[1220,345],[1084,322],[958,347],[823,321],[688,346],[548,324],[419,345],[296,325],[143,349],[86,347]],
  [[96,169],[179,154],[259,149],[423,179],[569,144],[714,182],[849,151],[984,175],[1110,150],[1232,177],[1370,150],[1527,177],[1600,172]]
 ];
 const turns=[
  [[1615,907],[1647,895],[1658,868],[1629,829],[1626,788],[1654,742],[1649,692],[1610,672]],
  [[119,687],[61,671],[19,626],[37,577],[23,535],[61,510],[116,506]],
  [[1608,498],[1643,485],[1650,455],[1621,400],[1641,365],[1625,348],[1588,349]],
  [[86,347],[44,335],[32,307],[64,245],[39,204],[56,182],[96,169]]
 ];
 const stops=[[1,4,6,8,10,12],[1,3,5,7,9,11],[1,3,5,7,9,11],[1,3,5,7,9,11],[1,3,5,7,9,11]];
 const nodes=stops.flatMap((indices,row)=>indices.map(idx=>tracks[row][idx]));
 const start=b=>C.stageBiome.indexOf(b)*10+1, end=b=>(C.stageBiome.lastIndexOf(b)+1)*10;
 const stageIndex=n=>Math.floor((n-1)/10), area=n=>C.stageBiome[stageIndex(n)], block=n=>stageIndex(n)*10+1;
 const states=(first,last)=>api.now>=first&&api.now<=last?'current':api.open<first?'locked':api.done(last)?'done':'available';
 const truck=()=>'<div class="truck" aria-hidden="true"><img draggable="false" alt="" src="'+assets.truck+'"></div>';
 const pos=([x,y])=>`left:${x}px;top:${y}px`;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const icon=(action,label,name=action,cls='')=>`<button type="button" class="key ${cls}" data-op="${action}" title="${label}" aria-label="${label}">${icons[name]}</button>`;
 let screen='world',b=area(api.now),first=block(api.now),level=api.now,activeDialog='',generation=0;
 let pan={x:0,y:0,s:1},worldWidth=0,worldHeight=0,viewReady=false,overview=false;
 let resized=0,travelFrame=0,slideTimer=0,press=null,points=new Map(),disabledClick=false;
 let destroyed=false;
 function curve(a) {
  let d='M'+a[0].join(' ');
  for(let i=0;i<a.length-1;i++){
   const p=a[i],q=a[i+1],before=a[i-1]||p,after=a[i+2]||q;
   const ctrl=(start,finish,prev)=>start.map((v,k)=>(v+(finish[k]-prev[k])/6).toFixed(2)).join(' ');
   d+=' C'+ctrl(p,q,before)+' '+ctrl(q,p,after)+' '+q.join(' ');
  }
  return d;
 }
 const warmRoad=(p,thick)=>`<path d="${p}" stroke="#672e1899" stroke-width="${thick+4}" transform="translate(0 3)"/><path d="${p}" stroke="#fff9cd" stroke-width="${thick+3}"/><path d="${p}" stroke="#f7ad40" stroke-width="${thick-3}"/><path d="${p}" stroke="#ffd673" stroke-width="${thick-7}"/><path d="${p}" stroke="#fffbea" stroke-width="2.3" stroke-dasharray="6 9"/>`;
 doc.innerHTML=`<style>${assets.css}</style><main><div class="bar"></div><div class="field"><section class="atlas"><div class="plane"><img class="texture" draggable="false" alt="" src="${assets.atlas}"></div></section><section class="inside" hidden></section></div><div class="foot"></div><div class="shade" hidden></div></main>`;
 const main=$('main'),map=$('.atlas'),plane=$('.plane'),inside=$('.inside'),shade=$('.shade'),bar=$('.bar'),foot=$('.foot');
 const mapLines=tracks.map((r,i)=>turns[i]?r.concat(turns[i].slice(1,-1)):r).flat();
 const route=curve(mapLines);
 plane.insertAdjacentHTML('beforeend',`<svg class="roads" viewBox="0 0 ${W} ${H}" aria-hidden="true">${turns.map(t=>warmRoad(curve(t),15)).join('')}<path id="grand" d="${route}" stroke="#fff9d9" stroke-width="2.5" stroke-dasharray="6 9"/></svg>`);
 const road=$('#grand');
 function status(state){return state==='locked'?icons.lock:state==='done'?icons.tick:''}
 function worldLabels(){
  let labels='';
  C.biomeNames.forEach((name,i)=>{
   const id=i+1,state=states(start(id),end(id)),[x,y]=nodes[i];
   const tx=i===0?145:x;
   labels+=`<button type="button" class="zone ${state}" style="${pos([tx,y])}" data-biome="${id}" aria-label="${id}. ${safe(name)}${state==='locked'?', bloccato':''}">
    <span class="sign"><span class="coin">${id}</span><span class="label">${safe(name)}</span>${status(state)}</span></button>`;
  });
  plane.insertAdjacentHTML('beforeend',labels+truck());
 }
 worldLabels();
 const car=plane.querySelector('.truck');
 function setTruck(el,x,y,reverse=false){
  if(!el)return;
  el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('reverse',reverse);
 }
 const lift=s=>Math.max(0,(s<.51?19:31)/s-20);
 function restTruck(){
  const i=area(api.now)-1,[x,y]=nodes[i];
  setTruck(car,x,y-18/pan.s-(i<6?lift(pan.s):0),Math.floor(i/6)%2===1);
 }
 function getLimit(){
  const w=map.clientWidth,h=map.clientHeight;
  const min=Math.min(w/W,h/H),full=Math.max(w/W,h/H);
  const initial=w>=1100&&h>=580?min:Math.max(full,Math.min(w/(w<h?560:835),h/333));
  return {w,h,min,full,initial,max:Math.max(initial*2.7,2.4)};
 }
 const bound=(v,size,span)=>span<=size?(size-span)/2:clamp(v,size-span,0);
 function paintWorld(){
  const {w,h}=getLimit(),s=pan.s;
  pan.x=bound(pan.x,w,W*s);pan.y=bound(pan.y,h,H*s);
  plane.style.transform=`translate3d(${pan.x}px,${pan.y}px,0) scale(${s})`;
  plane.style.setProperty('--inv',String(clamp(1/s,.62,3.8)));
  plane.style.setProperty('--tag',String(clamp(238*s,112,212))+'px');
  plane.style.setProperty('--rise',lift(s)+'px');
  plane.classList.toggle('mini',s<.51);
  plane.classList.toggle('tiny',s<.33);
  restTruck();
 }
 function focusWorld(id,fit=false){
  const g=getLimit(),[x,y]=nodes[id-1];
  if(!g.w||!g.h)return;
  const s=fit?g.min:((overview||viewReady)&&g.initial===g.min?Math.max(g.full,g.w/835):g.initial);
  pan={s,x:g.w/2-x*s,y:g.h*.64-y*s};overview=fit;
  worldWidth=g.w;worldHeight=g.h;viewReady=true;paintWorld();
 }
 function zoom(factor,x=map.clientWidth/2,y=map.clientHeight/2,dx=0,dy=0){
  const g=getLimit(),s=clamp(pan.s*factor,g.min,g.max),k=s/pan.s;
  pan={s,x:x-(x-pan.x)*k+dx,y:y-(y-pan.y)*k+dy};
  overview=s<=g.min+.001;paintWorld();
 }
 function worldResize(){
  const {w,h,min,max,initial}=getLimit();
  if(!w||!h)return;
  if(!viewReady||overview)return focusWorld(b,overview);
  if(worldWidth===w&&worldHeight===h)return paintWorld();
  const cx=(worldWidth*.5-pan.x)/pan.s,cy=(worldHeight*.5-pan.y)/pan.s;
  const s=clamp(Math.max(pan.s,initial),min,max);
  pan={s,x:w*.5-cx*s,y:h*.5-cy*s};worldWidth=w;worldHeight=h;paintWorld();
 }
 function halt(){
  generation++;clearTimeout(slideTimer);cancelAnimationFrame(travelFrame);
  doc.querySelectorAll('.driving').forEach(el=>el.classList.remove('driving'));
  points.clear();press=null;
 }
 function hideBox(){
  shade.hidden=true;shade.replaceChildren();activeDialog='';bar.inert=foot.inert=$('.field').inert=false;
 }
 function box(html,kind){
  hideBox();activeDialog=kind;
  bar.inert=foot.inert=$('.field').inert=true;
  shade.innerHTML=`<div role="dialog" class="paper ${kind}" aria-modal="true">${icon('close','Chiudi')}${html}</div>`;
  shade.hidden=false;shade.querySelector('button').focus({preventScroll:true});
 }
 function index(){
  let html='<header><small>30 biomi · 100 tappe</small><h2>Scegli il bioma</h2></header><div class="directory">';
  C.biomeNames.forEach((name,i)=>{
   const id=i+1,state=states(start(id),end(id));
   html+=`<button class="item ${state}" data-go="${id}"><span class="coin">${id}</span><span>${safe(name)}<small>Livelli ${start(id)}–${end(id)}</small></span>${status(state)}</button>`;
  });
  box(html+'</div>','catalog');
  const tgt=$('[data-go="'+b+'"]');
  $('.directory').scrollTop=Math.max(0,tgt.offsetTop-70);
 }
 function controls(){
  const world=screen==='world',zone=screen==='biome';
  const fg=world?'Mappa del mondo':zone?C.biomeNames[b-1]:C.stageNames[stageIndex(first)];
  const label=world?(api.demo?'ANTEPRIMA':'CRAZY SHREDDER'):(zone?'BIOMA '+b+'  ·  LIVELLI '+start(b)+'–'+end(b):'TAPPA '+(stageIndex(first)+1)+'  ·  LIVELLI '+first+'–'+(first+9));
  const buttons=icon('minus','Riduci')+icon('fit','Vedi tutto')+icon('plus','Ingrandisci');
  bar.innerHTML=(world?(api.demo?'':icon('back','Home','home')):icon('back',zone?'Torna al mondo':'Torna al bioma'))+
    `<div class="title"><small>${label}</small><strong>${safe(fg)}</strong></div>`+
    (world?`<div class="tools">${buttons}</div>`:icon('world','Mappa del mondo','map'))+
    (world?icon('list','Elenco dei biomi'):'')+`<button class="here" data-op="current" aria-label="Vai al livello attuale, ${api.now}">${icons.flag}<span>Liv. ${api.now}</span></button>`;
  foot.hidden=!world;
  foot.innerHTML=world?`<span>30 biomi <i>·</i> 100 tappe</span><div class="tools">${buttons}</div>`:'';
 }
 function render(){
  halt();hideBox();
  main.dataset.mode=screen;
  api.page(screen,b,first);
  const world=screen==='world';
  inside.hidden=world;map.hidden=!world;
  controls();
  if(world){inside.replaceChildren();worldResize()}
  else showPath();
 }
 function goWorld(id,center=false){
  b=id;screen='world';render();if(center)focusWorld(id);
 }
 function goBiome(id){
  if(id<1||id>30)return;
  b=id;first=start(b);screen='biome';render();
 }
 function goStage(n){
  if(n<1||n>1000)return;
  first=block(n);b=area(n);screen='levels';render();
 }
 function back(){
  if(activeDialog){hideBox();return}
  if(screen==='levels')return goBiome(b);
  if(screen==='biome')return goWorld(b);
  if(!api.demo){destroy();api.home()}
  else focusWorld(area(api.now));
 }
 function follow(path,el,from,to,ms,offset,reverse,onEnd){
  const id=generation;
  if(!el||reduced){onEnd();return}
  el.classList.add('driving');
  const then=performance.now(),len=path.getTotalLength();
  function frame(t){
   if(id!==generation||!host.isConnected)return;
   const f=clamp((t-then)/ms,0,1),k=f*f*(3-2*f);
   const p=path.getPointAtLength(len*(from+k*(to-from)));
   const q=path.getPointAtLength(len*(from+Math.min(1,k+.012)*(to-from)));
   setTruck(el,p.x,p.y-offset,Math.abs(q.x-p.x)>.04?q.x<p.x:reverse);
   if(f<1)travelFrame=requestAnimationFrame(frame);
   else{el.classList.remove('driving');onEnd()}
  }
  travelFrame=requestAnimationFrame(frame);
 }
 function closest(path,x,y,steps=400){
  const len=path.getTotalLength();
  let best=0,dist=Infinity;
  for(let i=0;i<=steps;i++){
   const p=path.getPointAtLength(i/steps*len);
   const d=(p.x-x)**2+(p.y-y)**2;
   if(d<dist){dist=d;best=i/steps}
  }
  return best;
 }
 function arrive(){
  const id=area(api.now)-1,[x,y]=nodes[id],dest=closest(road,x,y,1200);
  follow(road,car,Math.max(0,dest-.012),dest,730,18/pan.s+(id<6?lift(pan.s):0),Math.floor(id/6)%2===1,restTruck);
 }
 function showPath(){
  const levels=screen==='levels',w=inside.clientWidth,h=inside.clientHeight;
  if(!w||!h)return;
  const narrow=h>w, a=levels?first:start(b), n=levels?10:(end(b)-a+1)/10;
  const step=levels?1:10, stageNames=C.stageNames;
  const current=api.now>=a&&api.now<a+n*step?Math.floor((api.now-a)/step):-1;
  let pct;
  if(levels)pct=narrow?[[25,12],[74,12],[74,31],[25,31],[25,50],[74,50],[74,69],[25,69],[25,88],[74,88]]:
    [[10,28],[30,35],[50,26],[70,35],[90,28],[90,73],[70,80],[50,71],[30,80],[10,73]];
  else if(n===4)pct=narrow?[[27,78],[71,56],[29,34],[70,12]]:[[14,61],[38,27],[62,58],[86,26]];
  else pct=narrow?[[30,77],[69,47],[31,16]]:[[18,59],[50,30],[82,59]];
  const pts=pct.map(([x,y])=>[w*x/100,h*y/100]);
  const path=[];
  pts.forEach(([x,y],i)=>{
   if(i){
    const [u,v]=pts[i-1];
    if(levels&&x===u)path.push([x+(x>w*.5?1:-1)*Math.min(.075*w,42),(y+v)/2]);
    else if(!levels)path.push(narrow?[(x+u)/2+(i%2?1:-1)*w*.15,(y+v)/2+h*.04]:[(x+u)/2,(y+v)/2+(i%2?1:-1)*h*.14]);
   }
   path.push([x,y]);
  });
  const d=curve(path);
  inside.classList.toggle('levels',levels);
  inside.style.backgroundImage='url("'+assets.place(C.biomeScenes[b-1])+'")';
  inside.style.setProperty('--size',clamp(Math.min(w/(narrow?5.8:10.1),h/(narrow?9:5.5)),38,74)+'px');
  inside.style.setProperty('--textwidth',clamp(w*(narrow?.49:n===4?.232:.29),88,218)+'px');
  let html=`<svg class="roads" viewBox="0 0 ${w} ${h}" aria-hidden="true">${warmRoad(d,clamp(Math.min(w,h)*.048,14,26))}<path id="trail" d="${d}" stroke="transparent"/></svg>`;
  for(let i=0;i<n;i++){
   const num=a+i*step,state=states(num,num+step-1);
   const name=levels?assets.names[num-1]:stageNames[stageIndex(num)];
   const txt=levels?'Livello '+num:'Tappa '+(i+1);
   const tag=levels?'':`<span class="caption">${safe(name)}<small>${num}–${num+9}</small></span>`;
   html+=`<button type="button" data-${levels?'level':'stage'}="${num}" class="pin ${state}" style="${pos(pts[i])}" aria-label="${txt} · ${safe(name)}${state==='locked'?', bloccato':''}"><span class="stone">${levels?num:i+1}${status(state)}</span>${tag}</button>`;
  }
  inside.innerHTML=html+(current>=0||api.demo?truck():'');
  const rig=inside.querySelector('.truck'),trail=$('#trail');
  if(rig){
   if(current<0){rig.hidden=true;return}
   const [x,y]=pts[current],prev=pts[Math.max(0,current-1)];
   const dx=current>0&&prev[0]>x?-1:1;
   const topSpace=Math.min(y-6,parseFloat(inside.style.getPropertyValue('--size'))*.52);
   const side=y<parseFloat(inside.style.getPropertyValue('--size'))*.52+Math.min(89,Math.max(55,w*.145));
   const shift=side?Math.min(85,w*(narrow?.184:.094))*(x>w/2?-1:1):0;
   const park=()=>setTruck(rig,x+shift,y-(side?-8:topSpace),dx<0);
   park();
   if(current>0&&!side)follow(trail,rig,closest(trail,...prev),closest(trail,x,y),750,topSpace,dx<0,park);
  }
 }
 function levelDetail(n){
  if(screen!=='levels'||n<first||n>=first+10)return;
  level=n;
  const state=states(n,n),locked=state==='locked',canPlay=!locked&&api.mayPlay(n);
  const reason=locked?'Completa il livello '+(n-1)+' per sbloccarlo.':api.demo?'Anteprima della mappa. I progressi del gioco restano invariati.':canPlay?(api.isResume(n)?'Ritrovi la partita in corso.':C.biomeNames[b-1]):'Termina la partita in corso per cambiare livello.';
  const action=api.demo?'<button class="play" data-op="drive">Prova il percorso</button>':canPlay?`<button class="play" data-op="play">${api.isResume(n)?'Riprendi':api.done(n)?'Rigioca':'Gioca'}</button>`:'<button class="play" data-op="close">Torna al percorso</button>';
  box(`<div class="medal">${status(state)||icons.flag}</div><small>LIVELLO ${n} · ${locked?'BLOCCATO':api.done(n)?'COMPLETATO':'DISPONIBILE'}</small><h2>${safe(assets.names[n-1])}</h2><p>${safe(reason)}</p>${action}`,'detail');
 }
 function drivePreview(){
  if(!api.demo||screen!=='levels')return;
  hideBox();halt();
  const trail=$('#trail'),rig=inside.querySelector('.truck');
  const pins=Array.from(inside.querySelectorAll('.pin'));
  const dest=pins[level-first],frac=closest(trail,dest.offsetLeft,dest.offsetTop);
  rig.hidden=false;
  follow(trail,rig,frac<.02?1:0,frac,clamp(Math.abs(frac<.02?1:frac)*3600,1100,3600),8,false,()=>{
   slideTimer=setTimeout(()=>{if(host.isConnected&&screen==='levels')showPath()},650);
  });
 }
 // Only pan the atlas. Taps resolve on pointerup at the initial landmark, independent of pointer capture.
 const xy=e=>[e.clientX,e.clientY];
 const pinch=()=>{const [[x,y],[a,b]]=[...points.values()];return [(x+a)*.5,(y+b)*.5,Math.hypot(a-x,b-y)]};
 function down(e){
  if(e.button!==0||points.size>1)return;
  if(!points.size){halt();restTruck();press={at:xy(e),id:+e.target.closest('[data-biome]')?.dataset.biome,drag:false}}
  else if(press)press.drag=true;
  points.set(e.pointerId,xy(e));
  map.setPointerCapture(e.pointerId);e.preventDefault();
 }
 function move(e){
  if(!points.has(e.pointerId)||!press)return;
  const old=points.get(e.pointerId),two=points.size===2,before=two?pinch():null;
  points.set(e.pointerId,xy(e));
  if(two){
   const [cx,cy,d]=pinch(),r=map.getBoundingClientRect();
   if(before[2]>0&&d>0)zoom(d/before[2],before[0]-r.left,before[1]-r.top,cx-before[0],cy-before[1]);
  }else{
   if(Math.hypot(e.clientX-press.at[0],e.clientY-press.at[1])>6)press.drag=true;
   if(press.drag){pan.x+=e.clientX-old[0];pan.y+=e.clientY-old[1];paintWorld()}
  }
 }
 function up(e){
  if(!points.has(e.pointerId))return;
  points.delete(e.pointerId);
  if(points.size)return;
  const tap=press;press=null;
  if(e.type==='pointerup'&&tap&&!tap.drag&&tap.id&&Math.hypot(e.clientX-tap.at[0],e.clientY-tap.at[1])<=7){
   disabledClick=true;setTimeout(()=>disabledClick=false,0);goBiome(tap.id);
  }
 }
 map.addEventListener('pointerdown',down);
 map.addEventListener('pointermove',move);
 for(const e of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(e,up);
 map.addEventListener('wheel',e=>{
  e.preventDefault();halt();
  const rect=map.getBoundingClientRect();zoom(e.deltaY<0?1.15:1/1.15,e.clientX-rect.left,e.clientY-rect.top);
 },{passive:false});
 doc.addEventListener('click',e=>{
  if(disabledClick||destroyed)return;
  if(e.target===shade)return hideBox();
  const k=e.target.closest('button');
  if(!k)return;
  const v=k.dataset;
  if(v.biome&&e.detail===0)return goBiome(+v.biome);
  if(v.go){goWorld(+v.go,true);return goBiome(+v.go)}
  if(v.stage)return goStage(+v.stage);
  if(v.level)return levelDetail(+v.level);
  if(!v.op)return;
  if(['minus','plus','fit'].includes(v.op))halt();
  switch(v.op){
   case 'back':return back();
   case 'world':return goWorld(b,!viewReady);
   case 'close':return hideBox();
   case 'minus':return zoom(.8);
   case 'plus':return zoom(1.25);
   case 'fit':return focusWorld(b,!(overview||pan.s<=getLimit().min+.01));
   case 'list':return index();
   case 'current':goWorld(area(api.now),true);return goStage(api.now);
   case 'drive':return drivePreview();
   case 'play':
    if(activeDialog==='detail'&&level<=api.open&&api.mayPlay(level)&&!api.demo)api.play(level);
  }
 });
 function keydown(e){
  if(!host.isConnected)return;
  if(e.key==='Escape'){e.preventDefault();back()}
  else if(!activeDialog&&screen==='world'){
   const shifts={ArrowUp:[0,80],ArrowDown:[0,-80],ArrowLeft:[80,0],ArrowRight:[-80,0]};
   if(shifts[e.key]){
    e.preventDefault();const [x,y]=shifts[e.key];pan.x+=x;pan.y+=y;paintWorld();
   }else if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.2:1/1.2);
  }
 }
 function resize(){
  cancelAnimationFrame(resized);
  resized=requestAnimationFrame(()=>{
   if(!host.isConnected||destroyed)return;
   halt();if(screen==='world')worldResize();else showPath();
  });
 }
 function destroy(){
  if(destroyed)return;destroyed=true;
  halt();cancelAnimationFrame(resized);window.removeEventListener('resize',resize);
  window.removeEventListener('keydown',keydown);
 }
 window.addEventListener('keydown',keydown);window.addEventListener('resize',resize);
 render();arrive();
 return {destroy,back,goWorld,goBiome,goStage};
}
