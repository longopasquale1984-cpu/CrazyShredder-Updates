// Display catalog only. Stable biome IDs start at 1. No ownership or balance writes.
const showroom27=(()=>{
const kits=[
['Diesel di recupero','923a23','df9846',0,'Rattoppi e ruggine'],
['Ruggito','b56920','ffda65',14,'Criniera di leone'],
['Toro','f3a710','ffdf60',18,'Acciaio da cantiere'],
['Caramella','ef539b','89feff',74,'Zucchero filato'],
['Abisso','057cb7','62f8ed',73,'Tentacoli e corallo'],
['Fienile','b62d21','ffd763',93,'Legno e ruote di trattore'],
['Rapida','168f8d','7fe9ff',81,'Acqua e muschio'],
['Caldera','b52d12','ffae1c',15,'Basalto e lava'],
['Aquila','526ca7','f9eac5',56,'Ali di montagna'],
['Banchisa','45a5e8','dbfbff',7,'Cristalli di ghiaccio'],
['Slitta','b01a35','95ec95',70,'Abete e oro'],
['Nettare','dc5687','ffdc55',19,'Petali e polline'],
['Quercia','426d41','baff75',45,'Radici incantate'],
['Spettro','642e95','fda42a',84,'Ragnatele e ombre'],
['Bastione','995741','f9d496',93,'Pietra e mattoni'],
['Atlante','247998','ffd162',90,'Bronzo e marmo'],
['Metropoli','274585','65f5fa',12,'Vetro e neon'],
['Scatto','de2330','fcf7e4',36,'Bandiera a scacchi'],
['Risacca','06b3ce','ffcd64',85,'Sabbia e stelle marine'],
['Corsaro','774139','ffcf50',51,'Forziere e ottone'],
['Girasole','9a4926','ffda49',38,'Colline e sole'],
['Forno','b0351a','ffe6a5',10,'Terracotta e brace'],
['Salotto','366b6d','dfb18a',77,'Velluto e ottone'],
['Mattoncino','3068da','ffdf39',76,'Blocchi a incastro'],
['Sartoria','9e4394','ffc4e3',44,'Cuciture e bottoni'],
['Matita','248266','ffce42',99,'Lavagna e gesso'],
['Truciolo','975626','ffca75',9,'Rovere e ingranaggi'],
['Campione','19764c','ffdf61',75,'Prato e tribune'],
['Sipario','930e39','ffcb66',5,'Velluto e oro'],
['Reattore','6340c4','8aff70',92,'Vetro e reagenti'],
['Orbita','253473','73faff',79,'Propulsione stellare']
];
const parts=['Completo','Motore','Braccio','Lama','Imbuto','Nastro'];
let sel=0,detail=0,images=[],raf=0;
function paint(x,id,which,t){
 const [name,col,trim]=kits[id],a='#'+col,b='#'+trim,d='#162033',iron='#93a4b4',old=id===0,pi=Math.PI,tau=2*pi;
 function fill(v,s=d,l=2){if(v){x.fillStyle=v;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=l;x.stroke()}}
 function grad(h,...cs){const g=x.createLinearGradient(0,-h/2,0,h/2);cs.forEach((v,j)=>g.addColorStop(j/(cs.length-1),v));return g}
 function group(u,v,r,fn){x.save();x.translate(u,v);x.rotate(r);fn();x.restore()}
 function box(u,v,w,h,c,r=3,s=d,l=2){group(u,v,0,()=>{x.beginPath();x.roundRect(-w/2,-h/2,w,h,r);fill(Array.isArray(c)?grad(h,...c):c,s,l)})}
 function disc(u,v,r,c,s=d,l=2){group(u,v,0,()=>{x.beginPath();x.arc(0,0,r,0,tau);fill(Array.isArray(c)?grad(2*r,...c):c,s,l)})}
 function poly(p,c,s=d,l=2){x.beginPath();p.forEach(([u,v],j)=>j?x.lineTo(u,v):x.moveTo(u,v));x.closePath();fill(c,s,l)}
 const chrome=old?['#ffe2ac','#995b34','#603323']:['#fff',iron,'#39495d'],coat=['#fff5ce',b,a,a,'#331e29'];
 function bolt(u,v,r=4){disc(u,v,r,chrome,d,1);box(u,v,r,1,d,0,null)}
 function badge(u,v,r){disc(u,v,r+2,chrome);const im=images[id];if(im?.naturalWidth){group(u,v,0,()=>{x.beginPath();x.arc(0,0,r,0,tau);x.clip();x.drawImage(im,-r,-r,r*2,r*2)})}else disc(u,v,r,a)}
 function rust(w,h,n){if(!old)return;for(let j=1;j<=n;j++){let u=Math.sin(j*72)*w*.45,v=Math.sin(j*13)*h*.41;group(u,v,j,()=>{box(0,0,2+j%7,1+j%3,j%3?'#462315bc':'#df9d5980',1,null)})}}
 function arm(len,j){
  let h=old?13:18+id%4;
  if(old){box(len/2,0,len,h,coat);group(len*.52,0,.06,()=>{box(0,0,29,17,chrome,1);bolt(-10,1,2.6);bolt(10,-1,2.6)});group(len/2,0,0,()=>rust(len,h,28))}
  else{
   let f=id%5;
   if(f===2||f===0){box(len*.5,6,len*.84,9,chrome);box(len*.31,6,len*.42,14,[iron,d]);poly([[0,-8],[len*.24,-18],[len*.84,-13],[len,0],[len-7,6],[len*.79,-3],[len*.26,-6],[5,7]],grad(28,b,a,d))}
   else if(f===1){for(let k=0;k<4;k++)poly([[k*len/4-5,6],[k*len/4+7,-14],[k*len/4+len/4+8,-7],[k*len/4+len/4,8],[k*len/4+13,13]],grad(26,b,a,d))}
   else if(f===3){for(let s of [-1,1])box(len*.5,s*7,len,9,coat);for(let n=0;n<5;n++)group((n+.5)*len/5,0,(n%2?1:-1)*.65,()=>box(0,0,23,5,b))}
   else{box(len*.5,0,len,h,coat,9);for(let k=0;k<5;k++)disc((k+1)*len/6,0,4,b)}
   if(j===0)badge(len*.5,-3,8)
  }
  for(const z of [0,len]){disc(z,0,12,coat);bolt(z,0,7)}
 }
 function blade(){
  group(0,0,t*2.35,()=>{
   let n=old?16:10+2*(id%8),r=36+id%4;
   for(let j=0;j<n;j++)group(0,0,j*tau/n,()=>{
    const pt=(q,f)=>[q*Math.cos(tau*f/n),q*Math.sin(tau*f/n)];
    poly([pt(r-4,0),pt(44,.24),pt(48,.82),pt(48,.94),pt(r+2,.73),pt(r-4,1)],grad(34,...chrome),'#412c29',1.2)
   });
   disc(0,0,r,chrome);disc(0,0,r-4,old?'#93684e':a,'#ffe7b5',1);
   for(let j=0;j<6+id%3;j++)group(0,0,j*tau/(6+id%3),()=>{if(old)bolt(25,0,3);else box(r-11,0,7,12,d,3,null)});
   rust(48,48,42);if(!old)badge(0,0,15);else bolt(0,0,12)
  })
 }
 function motor(){
  for(let m=0;m<2;m++)group(-52+m*10,-16,old?-.1-m*.04:0,()=>{
   box(0,0,10,57,chrome);box(-3,-27,16,10,chrome);box(-10,-27,4,9,d);box(0,6,12,21,coat)
  });
  box(6,4,97,72,coat,old?7:13);box(6,9,86,53,[iron,d,d],8);
  if(!old&&[3,4,6,9,12,16,19,23,26,29,30].includes(id)){
   for(let j=-1;j<2;j++){let v=-30+Math.abs(j)*6;box(6+j*24,v,20,25,coat,7);box(6+j*24,v-4,14,9,d,4);box(6+j*24,v-5,10,3,b,1,null)}
  }else if(!old&&id%2===1){
   for(let s of [-1,1])group(6+s*33,-21,s*.6,()=>{poly([[-11,14],[-9,-22],[0,-32],[11,-8],[13,13]],grad(45,b,a,d));box(0,-5,9,19,chrome,4)})
  }else for(let s of [-1,1])group(5+s*23,-17,s*.43,()=>{
   box(0,-4,24,34,chrome);for(let v=0;v<4;v++)box(0,-13+6*v,27,3,d,1,null);
   box(0,-22+2*Math.sin(t*7+s*1.57),27,10,coat)
  });
  for(let s of [-1,1]){box(6+39*s,15,19,45,coat,5);bolt(6+39*s,30);for(let y of [5,11,17])box(6+39*s,y,11,3,d,1,null)}
  if(!old)for(let k=0;k<8+id%4;k++)group(6,9,k*tau/(8+id%4),()=>{poly([[21,-9],[29+id%5,-3],[32,5],[21,10]],grad(18,b,a,d),d,1)});
  disc(6,9,27,chrome);disc(6,9,23,d);let blades=5+id%5;
  for(let k=0;k<blades;k++)group(6,9,t*4+k*tau/blades,()=>poly([[2,-2],[17,-10],[21,-2],[5,3]],grad(16,'#fff',b,a),d,1));
  if(old)bolt(6,9,7);else badge(6,9,10);
  if(old){group(-32,14,-.2,()=>{box(0,0,17,24,'#976545',2);bolt(-4,-8,2);bolt(4,8,2)});rust(89,60,55)}
  box(5,41,108,9,chrome);
  const w=old?20:19+id%4*3;
  box(3,-34,w+5,7,chrome);x.save();x.shadowColor='#69ff80';x.shadowBlur=6+5*Math.sin(6*t);box(3,-44,w,16,['#ceffcf','#42f096','#126646'],id%3===2?3:8);x.restore();
  for(let k=0;k<(old?3:id%3+1);k++)box(3+(k-(old?1:id%3/2))*6,-44,1.8,14,old?'#925421':d,1,null)
 }
 function funnel(){
  poly([[-60,-24],[60,-24],[27,20],[-27,20]],grad(47,b,a,a,'#442738'));
  box(0,-23,126,11,chrome);box(0,21,56,10,chrome);box(0,28,42,7,d);
  for(let s of [-1,1]){bolt(s*52,-23);for(let k=0;k<2;k++)group(s*(24+12*k),-6,s*.5,()=>box(0,0,6,18,id===2?d:b,1,null))}
  if(!old)badge(0,-2,13);else{rust(72,30,42);group(-4,1,.17,()=>{box(0,0,26,18,chrome,1);bolt(-9,0,3);bolt(9,0,3)})}
 }
 function belt(){
  box(0,0,220,36,coat,12);box(0,0,213,29,d,11);if(!old)for(let k=-2;k<2;k++)group(21+42*k,0,id%2?.35:-.35,()=>box(0,0,7,23,coat,2));
  for(let j=-2;j<=2;j++)group(j*42,1,-t*3,()=>{disc(0,0,12,chrome);disc(0,0,8,a);bolt(0,0,5)});
  x.save();x.beginPath();x.rect(-109,-24,218,12);x.clip();
  for(let j=0;j<13;j++){const u=-118+j*20-t*36%20;box(u,-18,20,9,old&&j%5===1?['#e5ad60','#6e371f']:['#a8b7c5',d],2);if(old&&j%5===1)bolt(u,-18,2)}
  x.restore();group(0,13,0,()=>rust(202,7,26))
 }
 x.save();x.lineJoin='round';x.clearRect(0,0,800,440);x.scale(2,2);
 const part=(u,v,k,fn)=>group(u,v,0,()=>{x.scale(k,k);fn()});
 if(!which){
  part(262,180,1,belt);part(101,179,1,funnel);
  group(132,91,-.61,()=>arm(109,0));group(221,29,.48,()=>arm(107,1));
  part(316,78,1,blade);part(99,104,1,motor)
 }else if(which===1)part(200,114,1.94,motor);
 else if(which===2){group(47,145,-.6,()=>{x.scale(1.7,1.7);arm(109,0)});group(200,40,.6,()=>{x.scale(1.7,1.7);arm(109,1)})}
 else if(which===3)part(200,110,2.12,blade);
 else if(which===4)part(200,107,2.7,funnel);else part(200,110,1.65,belt);
 x.restore()
}
function open(){
 cancelAnimationFrame(raf);storeMotors=[];
 show('store','<div id="kitHost27" style="position:fixed;inset:0;pointer-events:auto;z-index:150;background:#092344"></div>');
 const root=document.getElementById('kitHost27').attachShadow({mode:'open'});
 const label=i=>i?CampaignMap.biomeNames[i-1]:'Modello iniziale',place=i=>'thumbs/place'+CampaignMap.biomeScenes[Math.max(0,i-1)]+'.webp';
 root.innerHTML=`<style>
 *{box-sizing:border-box}main{display:grid;grid-template-rows:14% 56% 30%;height:100%;font:bold clamp(11px,3.55vh,20px) system-ui;color:white;text-shadow:0 2px 2px #04142f;background:#0c2442;overflow:hidden}
 button{background:linear-gradient(#4399db,#194477);border:1.6px solid #9de8ff;border-radius:12px;box-shadow:0 3px #051c37,inset 0 2px #fff4;color:white;font:inherit;cursor:pointer;text-shadow:inherit;padding:.45em .85em;touch-action:manipulation}
 button:active{transform:translateY(2px)}button.on{background:linear-gradient(#ffca54,#db6114);border-color:#ffeab3;box-shadow:0 3px #7f391b,inset 0 2px #fff6}
 header,footer,section,nav{display:flex;align-items:center;gap:1vw}header{background:linear-gradient(#285588,#0b284a);padding:0 2vw;border-bottom:3px solid #ffc957}
 header b{flex:1;font-size:1.3em}em,small{font-style:normal;color:#ffdc81;letter-spacing:.07em}
 section{position:relative;background-size:cover;background-position:center;justify-content:space-evenly;padding:0 3vw;isolation:isolate}
 section:before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#06162c66,#06214426 45%,#061a37d9);z-index:-1}
 canvas{width:53%;height:96%;object-fit:contain;filter:drop-shadow(0 5px 3px #00153199);touch-action:pan-y}
 article{width:42%;padding:1.3vh 1.5vw;border:2px solid #90c5db9c;background:#092344e3;border-radius:16px;text-align:left}
 h2{color:white;font-size:1.55em;margin:0}p{margin:.1em 0 .65em;color:#d4edf9;font-size:.95em}
 nav{display:grid;grid-template-columns:repeat(3,1fr);gap:1.3vh .6vw}nav button{padding:.44em .15em;font-size:.92em}
 footer{background:linear-gradient(#1b4770,#051b35);padding:0 1vw;border-top:2px solid #f6be57}
 footer>button,header button:first-child{font-size:1.6em;line-height:1;padding:.28em .53em}
 aside{display:flex;align-items:center;overflow-x:auto;gap:1.25vw;height:100%;flex:1;touch-action:pan-x;scrollbar-width:thin;scrollbar-color:#ffc754 #0c2644;background:linear-gradient(transparent 46%,#eca237 46% 52%,transparent 52%)}
 aside button{flex:none;position:relative;height:78%;width:clamp(110px,17vw,248px);background-size:cover;background-position:center;padding:0;overflow:hidden;touch-action:pan-x;border:2px solid #96b5d4}
 aside span{display:grid;place-items:center;position:absolute;bottom:0;left:0;right:0;font-size:.86em;line-height:1.1;min-height:36%;background:#092544e8;padding:2px}
 aside strong{position:absolute;top:3px;left:4px;padding:.1em .45em;border-radius:12px;background:#082449e0;color:white}
 aside .selected{border:3px solid #ffdc72;box-shadow:0 0 8px #ffc453}aside .selected strong{background:#e87816}
 @media(max-aspect-ratio:6/5){main{grid-template-rows:10% 70% 20%;font-size:clamp(11px,3.2vw,17px)}section{flex-direction:column}canvas{width:95%;height:50%}article{width:94%}header{gap:2vw}header b{font-size:1em}aside button{width:34vw}}
 </style><main><header><button aria-label="Indietro">‹</button><b>Store · 31 kit</b><em></em><button>Garage</button></header>
 <section><canvas width="800" height="440"></canvas><article><small></small><h2></h2><p></p><nav>${parts.map(n=>'<button>'+n+'</button>').join('')}</nav></article></section>
 <footer><button aria-label="Precedente">‹</button><aside>${kits.map((k,i)=>'<button style="background-image:url('+place(i)+')"><strong>'+(i||'Base')+'</strong><span>'+label(i)+'</span></button>').join('')}</aside><button aria-label="Successivo">›</button></footer></main>`;
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],tiles=all('aside button'),tabs=all('nav button'),canvas=q('canvas'),ctx=canvas.getContext('2d');
 function choose(i){
  sel=Math.max(0,Math.min(30,i));const k=kits[sel];
  if(!images[sel]){const img=images[sel]=new Image();img.src='thumbs/2-'+k[3]+'.webp'}
  q('section').style.backgroundImage='url('+place(sel)+')';
  q('em').textContent=(sel+1)+' / 31';q('small').textContent=(sel?'BIOMA '+sel+' · ':'')+label(sel);
  q('h2').textContent=k[0];q('p').textContent=k[4];
  tiles.forEach((v,j)=>v.classList.toggle('selected',j===sel));
  const rail=q('aside'),el=tiles[sel];rail.scrollLeft+=el.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-el.offsetWidth)/2;
  tabs.forEach((v,j)=>v.classList.toggle('on',j===detail))
 }
 tiles.forEach((v,i)=>v.onclick=()=>choose(i));tabs.forEach((v,i)=>v.onclick=()=>{detail=i;choose(sel)});
 all('footer>button').forEach((v,i)=>v.onclick=()=>choose(sel+(i?1:-1)));
 q('header button').onclick=()=>S.run?pause():home();q('header button:last-child').onclick=()=>shopTab(0,0);
 let start;canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointerup=e=>{if(Math.abs(e.clientX-start)>36)choose(sel+(e.clientX<start?1:-1))};
 choose(sel);let prev=-100;
 function frame(t){if(!canvas.isConnected)return;if(t-prev>32){paint(ctx,sel,detail,t/1000);prev=t}raf=requestAnimationFrame(frame)}
 frame(performance.now())
}
return {open}
})();
