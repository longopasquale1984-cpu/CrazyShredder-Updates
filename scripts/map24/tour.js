/* Crazy Shredder: one continuous track from the savannah to space. */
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
  fit:svg('<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1.25"/>'),
  home:svg('<path d="M2 11 12 2l10 9M5 9v12h5v-6h4v6h5V9"/>'),
  close:svg('<path d="m5 5 14 14m0-14L5 19"/>')
 };
 const start=b=>C.stageBiome.indexOf(b)*10+1, end=b=>(C.stageBiome.lastIndexOf(b)+1)*10;
 const stageIndex=n=>Math.floor((n-1)/10), area=n=>C.stageBiome[stageIndex(n)], block=n=>stageIndex(n)*10+1;
 const states=(first,last)=>api.now>=first&&api.now<=last?'current':api.open<first?'locked':api.done(last)?'done':'available';
 const truck=()=>'<div class="truck" aria-hidden="true"><img draggable="false" alt="" src="'+assets.truck+'"></div>';
 const pos=([x,y])=>`left:${x}px;top:${y}px`;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const icon=(action,label,name=action,cls='')=>`<button type="button" class="key ${cls}" data-op="${action}" title="${label}" aria-label="${label}">${icons[name]}</button>`;
 let screen='world',b=area(api.now),first=block(api.now),level=api.now,activeDialog='',generation=0;
 let resized=0,travelFrame=0,slideTimer=0,press=null,points=new Map(),disabledClick=false;
 let destroyed=false;
 // Five rows of scenery in the existing game atlas. Skip the old turns at
 // their edges and reflect rows two and four to keep campaign order.
 const views=[[701,887,0],[521,669,1],[357,490,0],[189,324,1],[0,149,0]];
 const count=C.biomeNames.length,here=area(api.now);
 const warmRoad=(p,thick)=>`<path d="${p}" stroke="#672e1899" stroke-width="${thick+4}" transform="translate(0 3)"/><path d="${p}" stroke="#fff9cd" stroke-width="${thick+3}"/><path d="${p}" stroke="#f7ad40" stroke-width="${thick-3}"/><path d="${p}" stroke="#ffd673" stroke-width="${thick-7}"/><path d="${p}" stroke="#fffbea" stroke-width="2.3" stroke-dasharray="6 9"/>`;
 doc.innerHTML=`<style>${assets.css}</style><main><div class="bar"></div><div class="field"><section class="atlas" aria-label="Mappa scorrevole dei biomi"><div class="plane"></div></section><section class="inside" hidden></section></div><div class="foot"></div><div class="shade" hidden></div></main>`;
 const main=$('main'),map=$('.atlas'),plane=$('.plane'),inside=$('.inside'),shade=$('.shade'),bar=$('.bar'),foot=$('.foot');
 function status(state){return state==='locked'?icons.lock:state==='done'?icons.tick:''}
 function worldLabels(){
  let horizon='',terrain='',labels='';
  views.forEach(([top,bottom,reverse],r)=>{
   const height=bottom-top;
   terrain+=`<div class="strip" style="left:${r*20}%;transform:scaleX(${reverse?-1:1})"><img draggable="false" alt="" class="texture" style="height:${94100/height}%;top:${-100*top/height}%" src="${assets.atlas}"></div>`;
  });
  C.biomeNames.forEach((name,i)=>{
   const id=i+1,state=states(start(id),end(id)),left=100*i/count;
   horizon+=`<div class="sky" style="left:${left}%;background-image:url('${assets.place(C.biomeScenes[i])}')"></div>`;
   labels+=`<button type="button" class="zone ${state}" style="left:${left}%" data-biome="${id}" aria-label="${id}. ${safe(name)}, livelli ${start(id)}–${end(id)}${state==='locked'?', bloccato':''}">
    <span class="stop" aria-hidden="true">${status(state)}</span>
    <span class="sign"><span class="coin">${id}</span><span class="label">${safe(name)}<small>Liv. ${start(id)}–${end(id)}</small></span></span></button>`;
  });
  plane.innerHTML=horizon+'<div class="panorama">'+terrain+'</div><div class="highway"></div>'+labels+truck();
 }
 worldLabels();
 const car=plane.querySelector('.truck');
 function setTruck(el,x,y,reverse=false){
  if(!el)return;
  el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('reverse',reverse);
 }
 let worldWidth=0,worldHeight=0,viewReady=false,unit=0,x=0,zoomScale=1,roadY=0,lastTrack=-1;
 const travel=()=>Math.max(0,count*unit-worldWidth);
 const aim=id=>clamp((id-.5)*unit-worldWidth/2,0,travel());
 function snap(value){
  if(zoomScale!==1)return clamp(value,0,travel());
  return clamp(Math.round(value/unit)*unit,0,travel());
 }
 function restTruck(){setTruck(car,(here-.5)*unit,roadY+7)}
 function layout(w,h){
  worldWidth=w;worldHeight=h;
  const portrait=h>w;
  const visible=portrait?1:(w<650||w/h<1.38?2:clamp(Math.round(w/h),3,6));
  const base=w/visible;
  unit=clamp(base*zoomScale,Math.min(w*.4,141),base*1.68);
  roadY=Math.round(h-clamp(h*.265,81,120));
  const lane=clamp(h*.11,26,52),ceiling=roadY-lane*.5+1;
  const ideal=Math.round(unit*.69);
  const art=ideal>=ceiling-10?ceiling:ideal;
  plane.style.width=unit*count+'px';
  plane.style.setProperty('--unit',unit+'px');
  plane.style.setProperty('--road',roadY+'px');
  plane.style.setProperty('--art',art+'px');
  plane.style.setProperty('--car',clamp(Math.min(unit*.37,art*.52),60,172)+'px');
  plane.style.setProperty('--lane',lane+'px');
  plane.classList.toggle('skyline',art<ceiling-8);
  plane.classList.toggle('mini',unit<196||h<247);
  plane.classList.toggle('tiny',unit<130);
  restTruck();
 }
 function paintWorld(){
  x=clamp(x,0,travel());
  plane.style.transform='translate3d('+(-x)+'px,0,0)';
  const r=travel()?x/travel():0;
  const val=x===0?0:x===travel()?1000:clamp(Math.round(1000*r),1,999);
  if(lastTrack!==val){
   lastTrack=val;
   const slider=foot.querySelector('input');
   if(slider){
    slider.value=val;
    slider.style.setProperty('--progress',val/10+'%');
    slider.setAttribute('aria-valuetext','Bioma '+(Math.round((count-1)*r)+1)+' di '+count);
    foot.querySelector('[data-op=prev]').disabled=!val;
    foot.querySelector('[data-op=next]').disabled=val===1000;
   }
  }
 }
 function focusWorld(id){
  const w=map.clientWidth,h=map.clientHeight;
  if(!w||!h)return;
  zoomScale=1;layout(w,h);
  viewReady=true;x=snap(aim(id));paintWorld();
 }
 function zoom(factor,center=worldWidth/2,dx=0){
  const u=(x+center)/unit;
  zoomScale=clamp(zoomScale*factor,.48,1.68);
  layout(worldWidth,worldHeight);
  x=u*unit-center-dx;paintWorld();
 }
 function worldResize(){
  const w=map.clientWidth,h=map.clientHeight;
  if(!w||!h)return;
  if(!viewReady)return focusWorld(b);
  if(w!==worldWidth||h!==worldHeight){
   const ratio=x/Math.max(1,travel());
   layout(w,h);x=snap(travel()*ratio);
  }
  restTruck();paintWorld();
 }
 function glide(target,ms=280){
  const from=x,then=performance.now(),id=generation;
  target=clamp(target,0,travel());
  if(reduced||Math.abs(from-target)<1){x=target;paintWorld();return}
  function frame(t){
   if(id!==generation||!host.isConnected)return;
   const k=clamp((t-then)/ms,0,1);
   x=from+(target-from)*(1-(1-k)**3);paintWorld();
   if(k<1)travelFrame=requestAnimationFrame(frame);
  }
  travelFrame=requestAnimationFrame(frame);
 }
 function slide(dir){
  halt();restTruck();glide(snap(x+dir*unit));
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
  const label=world?(api.demo?'ANTEPRIMA · 30 BIOMI':'30 BIOMI · 100 TAPPE'):(zone?'BIOMA '+b+'  ·  LIVELLI '+start(b)+'–'+end(b):'TAPPA '+(stageIndex(first)+1)+'  ·  LIVELLI '+first+'–'+(first+9));
  const buttons=icon('minus','Riduci')+icon('fit','Centra il camion')+icon('plus','Ingrandisci');
  bar.innerHTML=(world?(api.demo?'':icon('back','Home','home')):icon('back',zone?'Torna al mondo':'Torna al bioma'))+
    `<div class="title"><small>${label}</small><strong>${safe(fg)}</strong></div>`+
    (world?`<div class="tools">${buttons}</div>`:icon('world','Mappa del mondo','map'))+
    (world?icon('list','Elenco dei biomi'):'')+`<button class="here" data-op="current" aria-label="Vai al livello attuale, ${api.now}">${icons.flag}<span>Liv. ${api.now}</span></button>`;
  foot.hidden=!world;
  lastTrack=-1;
  foot.innerHTML=world?`<div class="scrub">${icon('prev','Scorri a sinistra','back')}<input type="range" min="0" max="1000" step="1" value="0" aria-label="Scorri tra i 30 biomi">${icon('next','Scorri a destra','back')}</div><div class="tools">${buttons}</div>`:'';
 }
 function render(){
  halt();hideBox();
  main.dataset.mode=screen;
  api.page(screen,b,first);
  const world=screen==='world';
  inside.hidden=world;map.hidden=!world;
  controls();
  if(world){if(artObserver)artObserver.disconnect();inside.replaceChildren();worldResize()}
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
  if(screen==='levels'){screen='biome';render();inside.querySelector('.journey')?.centerCard(first);return}
  if(screen==='biome')return goWorld(b,!viewReady);
  if(!api.demo){destroy();api.home()}
  else focusWorld(area(api.now));
 }
 function arrive(){
  if(!unit||reduced)return;
  const to=(here-.5)*unit,begin=to-Math.min(unit*.83,worldWidth*.47);
  const started=performance.now(),id=generation;
  car.classList.add('driving');
  function frame(t){
   if(id!==generation||!host.isConnected)return;
   const f=clamp((t-started)/740,0,1);
   setTruck(car,to-(to-begin)*(1-f)**2,roadY+7);
   if(f<1)travelFrame=requestAnimationFrame(frame);
   else car.classList.remove('driving');
  }
  travelFrame=requestAnimationFrame(frame);
 }
 function artImage(n,cls=''){
  return '<span class="artFrame '+cls+'"><img class="figure" data-art="'+n+'" loading="lazy" decoding="async" alt="" draggable="false"></span>';
 }
 let artObserver=null;
 function revealImages(root){
  if(artObserver)artObserver.disconnect();
  const fill=el=>{
   if(el.dataset.loaded)return;
   el.dataset.loaded='1';
   assets.figure(+el.dataset.art,src=>{if(el.isConnected&&src)el.src=src});
  };
  if(typeof IntersectionObserver==='function'){
   artObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){artObserver.unobserve(entry.target);fill(entry.target)}
   },{root:null,rootMargin:'180px'});
   root.querySelectorAll('img[data-art]').forEach(el=>artObserver.observe(el));
  }else root.querySelectorAll('img[data-art]').forEach(fill);
 }
 function showPath(center){
  const levels=screen==='levels',w=inside.clientWidth,h=inside.clientHeight;
  if(!w||!h)return;
  const vertical=h>w,a=levels?first:start(b),last=levels?first+9:end(b),n=last-a+1;
  let focus=clamp(center??(api.now>=a&&api.now<=last?api.now:a),a,last);
  const completed=Array.from({length:n},(_,i)=>a+i).filter(i=>api.done(i)).length;
  inside.classList.toggle('levels',levels);
  inside.classList.toggle('vertical',vertical);
  inside.style.backgroundImage='url("'+assets.place(C.biomeScenes[b-1])+'")';
  const stages=[];
  for(let k=start(b);k<=end(b);k+=10){
   const count=Array.from({length:10},(_,i)=>k+i).filter(i=>api.done(i)).length;
   stages.push('<button data-stage="'+k+'" class="stageJump '+(levels&&first===k?'chosen ':'')+states(k,k+9)+'" title="'+safe(C.stageNames[stageIndex(k)])+'" aria-label="Tappa '+(1+(k-start(b))/10)+' · '+safe(C.stageNames[stageIndex(k)])+'"><b>'+ (1+(k-start(b))/10)+'</b><span>'+k+'–'+(k+9)+'</span><small>'+count+'/10</small></button>');
  }
  let html='<div class="journeyHead">'+stages.join('')+'<span class="journeyCount">'+completed+'/'+n+' <span>completati</span></span></div><div class="journey" tabindex="0" aria-label="Percorso lineare: '+n+' demolizioni"><div class="journeyTrack">';
  // Give each demolition a proper preview and its own position on the road.
  for(let num=a;num<=last;num++){
   const name=assets.names[num-1],state=states(num,num),done=api.done(num);
   
   const milestone= (num-start(b))%10===0?'<span class="milestone">TAPPA '+(1+(num-start(b))/10)+'</span>':'';
   html+='<button type="button" class="levelcard '+state+(done?' completed':' unfinished')+'" data-level="'+num+'" aria-label="Livello '+num+' · '+safe(name)+(state==='locked'?', bloccato':done?', completato':'')+'">'+
   milestone+artImage(num,'')+'<span class="number"><span>'+num+'</span>'+status(state)+'</span>'+
   '<span class="figureName">'+safe(name)+'</span>'+(num===api.now?'<span class="currentTruck">'+truck()+'</span>':'')+'</button>';
  }
  html+='</div></div><div class="journeyFoot">'+icon('journeyPrev','Torna indietro','back')+'<input type="range" min="0" max="1000" value="0" step="1" aria-label="Scorri i livelli">'+icon('journeyNext','Avanza','back')+'</div>';
  if(artObserver)artObserver.disconnect();
  inside.innerHTML=html;
  const sc=inside.querySelector('.journey'),track=sc.firstElementChild,slider=inside.querySelector('input');
  const prev=inside.querySelector('[data-op=journeyPrev]'),next=inside.querySelector('[data-op=journeyNext]');
  const max=()=>vertical?sc.scrollHeight-sc.clientHeight:sc.scrollWidth-sc.clientWidth;
  const offset=()=>vertical?sc.scrollTop:sc.scrollLeft;
  const place=(val,smooth=false)=>sc.scrollTo({left:vertical?0:val,top:vertical?val:0,behavior:smooth&&!reduced?'smooth':'instant'});
  const sync=()=>{
   const range=max(),x=offset(),v=range>0?Math.round(1000*x/range):0;
   slider.value=clamp(v,0,1000);slider.style.setProperty('--progress',v/10+'%');
   prev.disabled=x<1;next.disabled=x>=range-1;
  };
  const at=num=>inside.querySelector('[data-level="'+num+'"]');
  const centerCard=(num,smooth=false)=>{
   const el=at(num);
   if(!el)return;
   // Show one neighbor where possible.
   const point=vertical?el.offsetTop:el.offsetLeft,span=vertical?el.offsetHeight:el.offsetWidth;
   place(clamp(point-(vertical?sc.clientHeight:sc.clientWidth)/2+span/2,0,max()),smooth);
  };
  sc.slide=(dir)=>place(clamp(offset()+dir*(vertical?sc.clientHeight:sc.clientWidth)*.88,0,max()),true);
  sc.centerCard=centerCard;
  sc.addEventListener('scroll',sync,{passive:true});
  slider.addEventListener('input',()=>place(max()*slider.valueAsNumber/1000));
  if(!vertical)sc.addEventListener('wheel',e=>{
   if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();sc.scrollLeft+=e.deltaY*(e.deltaMode===1?22:1)}
  },{passive:false});
  // Mouse drag also works with the native swipeable track.
  let drag=null;
  sc.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)drag={id:e.pointerId,x:vertical?e.clientY:e.clientX,offset:offset(),moved:false}});
  sc.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||e.buttons!==1)return;
   let dx=drag.x-(vertical?e.clientY:e.clientX);
   if(Math.abs(dx)>7)drag.moved=true;
   if(drag.moved){sc.setPointerCapture(e.pointerId);place(drag.offset+dx);e.preventDefault()}
  });
  const dragEnd=e=>{if(drag?.moved){disabledClick=true;setTimeout(()=>disabledClick=false,0)}drag=null};
  sc.addEventListener('pointerup',dragEnd);sc.addEventListener('pointercancel',dragEnd);
  centerCard(focus);sync();revealImages(inside);
 }
 function detailArtwork(root,n){
  const im=root.querySelector('img[data-art]');
  if(im)assets.figure(n,src=>{if(im.isConnected&&src)im.src=src});
 }

 function levelDetail(n){
  if(screen==='world'||n<(screen==='levels'?first:start(b))||n>(screen==='levels'?first+9:end(b)))return;
  level=n;
  const state=states(n,n),locked=state==='locked',canPlay=!locked&&api.mayPlay(n);
  const reason=locked?'Completa il livello '+(n-1)+' per sbloccarlo.':api.demo?'Anteprima della mappa. I progressi del gioco restano invariati.':canPlay?(api.isResume(n)?'Ritrovi la partita in corso.':C.biomeNames[b-1]):'Termina la partita in corso per cambiare livello.';
  const action=api.demo?'<button class="play" data-op="drive">Mostra sul percorso</button>':canPlay?`<button class="play" data-op="play">${api.isResume(n)?'Riprendi':api.done(n)?'Rigioca':'Gioca'}</button>`:'<button class="play" data-op="close">Torna al percorso</button>';
  box(`<div class="medal">${status(state)||icons.flag}</div>${artImage(n,api.done(n)?'':'darkArt')}<small>LIVELLO ${n} · ${locked?'BLOCCATO':api.done(n)?'COMPLETATO':'DISPONIBILE'}</small><h2>${safe(assets.names[n-1])}</h2><p>${safe(reason)}</p>${action}`,'detail');detailArtwork(shade,n);
 }
 function drivePreview(){
  if(!api.demo||screen==='world')return;
  hideBox();inside.querySelector('.journey')?.centerCard(level,true);
 }
 // Horizontal motion only. A second pointer zooms around the midpoint.
 const xy=e=>[e.clientX,e.clientY];
 const pinch=()=>{const [[x,y],[a,b]]=[...points.values()];return [(x+a)*.5,Math.hypot(a-x,b-y)]};
 function down(e){
  if(e.button!==0||points.size>1)return;
  if(!points.size){
   halt();restTruck();
   press={at:xy(e),id:+e.target.closest('[data-biome]')?.dataset.biome,drag:false,v:0,stamp:e.timeStamp};
  }else if(press){press.drag=true;press.v=0;press.multi=true}
  points.set(e.pointerId,xy(e));
  map.setPointerCapture(e.pointerId);e.preventDefault();
 }
 function move(e){
  if(!points.has(e.pointerId)||!press)return;
  const old=points.get(e.pointerId),two=points.size===2,before=two?pinch():null;
  points.set(e.pointerId,xy(e));
  if(two){
   const [cx,d]=pinch(),r=map.getBoundingClientRect();
   if(before[1]>0&&d>0)zoom(d/before[1],before[0]-r.left,cx-before[0]);
  }else{
   if(Math.hypot(e.clientX-press.at[0],e.clientY-press.at[1])>6)press.drag=true;
   if(press.drag){
    const dx=old[0]-e.clientX;
    press.v=.55*press.v+.45*dx/Math.max(8,e.timeStamp-press.stamp);
    press.stamp=e.timeStamp;x+=dx;paintWorld();
   }
  }
 }
 function up(e){
  if(!points.has(e.pointerId))return;
  points.delete(e.pointerId);
  if(points.size)return;
  const tap=press;press=null;
  if(e.type!=='pointerup'||!tap)return;
  if(tap.drag){
   if(tap.multi)return;
   const offset=e.timeStamp-tap.stamp<90?clamp(tap.v*170,-unit*3,unit*3):0;
   glide(snap(x+offset),Math.abs(offset)>unit*.3?395:210);
   return;
  }
  if(tap.id&&Math.hypot(e.clientX-tap.at[0],e.clientY-tap.at[1])<=7){
   disabledClick=true;setTimeout(()=>disabledClick=false,0);goBiome(tap.id);
  }
 }
 map.addEventListener('pointerdown',down);
 map.addEventListener('pointermove',move);
 for(const e of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(e,up);
 map.addEventListener('wheel',e=>{
  e.preventDefault();halt();restTruck();
  if(e.ctrlKey||e.metaKey)return zoom(e.deltaY<0?1.15:1/1.15,e.clientX-map.getBoundingClientRect().left);
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  x+=delta*(e.deltaMode===0?1:e.deltaMode===1?24:unit);paintWorld();
 },{passive:false});
 foot.addEventListener('input',e=>{
  if(e.target.type!=='range')return;
  halt();restTruck();x=travel()*e.target.valueAsNumber/1000;paintWorld();
 });
 foot.addEventListener('change',e=>{
  if(e.target.type==='range')glide(snap(x),175);
 });
 map.addEventListener('focusin',e=>{
  const id=+e.target.dataset.biome;
  if(id&&e.target.matches(':focus-visible')){
   halt();restTruck();map.scrollLeft=0;x=aim(id);paintWorld();
  }
 });
 doc.addEventListener('click',e=>{
  if(disabledClick||destroyed)return;
  if(e.target===shade)return hideBox();
  const k=e.target.closest('button');
  if(!k)return;
  const v=k.dataset;
  if(v.biome&&e.detail===0)return goBiome(+v.biome);
  if(v.go){goWorld(+v.go,true);return goBiome(+v.go)}
  if(v.stage){if(screen==='levels'&&first===+v.stage)return back();return goStage(+v.stage)}
  if(v.level)return levelDetail(+v.level);
  if(!v.op)return;
  if(['minus','plus','fit'].includes(v.op))halt();
  switch(v.op){
   case 'back':return back();
   case 'world':return goWorld(b,!viewReady);
   case 'close':return hideBox();
   case 'minus':return zoom(.8);
   case 'plus':return zoom(1.25);
   case 'fit':return focusWorld(here);
   case 'prev':return slide(-1);
   case 'next':return slide(1);
   case 'list':return index();
   case 'current':goWorld(area(api.now),true);return goBiome(area(api.now));
   case 'journeyPrev':return inside.querySelector('.journey')?.slide(-1);
   case 'journeyNext':return inside.querySelector('.journey')?.slide(1);
   case 'drive':return drivePreview();
   case 'play':
    if(activeDialog==='detail'&&level<=api.open&&api.mayPlay(level)&&!api.demo)api.play(level);
  }
 });
 function keydown(e){
  if(!host.isConnected)return;
  if(e.key==='Escape'){e.preventDefault();back()}
  else if(!activeDialog&&screen==='world'){
   if(e.target.type==='range')return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();slide(e.key==='ArrowLeft'?-1:1);
   }else if(e.key==='Home'||e.key==='End'){
    e.preventDefault();halt();restTruck();glide(e.key==='Home'?0:travel(),480);
   }else if(e.key==='+'||e.key==='-'){halt();zoom(e.key==='+'?1.2:1/1.2)}
  }
 }
 function resize(){
  cancelAnimationFrame(resized);
  resized=requestAnimationFrame(()=>{
   if(!host.isConnected||destroyed)return;
   halt();if(screen==='world')worldResize();else{
    const viewport=inside.querySelector('.journey'),cards=Array.from(inside.querySelectorAll('.levelcard'));
    const rect=viewport?.getBoundingClientRect();
    const before=rect&&cards.find(c=>{const r=c.getBoundingClientRect();return r.right>=rect.left&&r.bottom>=rect.top&&r.left<=rect.right&&r.top<=rect.bottom});
    showPath(before?+before.dataset.level:undefined);
   }
  });
 }
 function destroy(){
  if(destroyed)return;destroyed=true;if(artObserver)artObserver.disconnect();
  halt();cancelAnimationFrame(resized);window.removeEventListener('resize',resize);
  window.removeEventListener('keydown',keydown);
 }
 window.addEventListener('keydown',keydown);window.addEventListener('resize',resize);
 render();arrive();
 return {destroy,back,goWorld,goBiome,goStage};
}
