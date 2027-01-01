/* 1.8.21: overhead, perspective, continuous illustrated world with visible routes even in locked biomes */
(function(){
 const H=window;
 const esc=x=>String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;':'&quot;'}[k]));
 const first=b=>CampaignMap.stageBiome.indexOf(b)*10+1;
 const last=b=>(CampaignMap.stageBiome.lastIndexOf(b)+1)*10;
 const count=(a,z)=>{let n=0;for(let i=a;i<=z;i++)if(i<S.open||S.records[i]?.best)n++;return n};
 const style=b=>{
  const n=CampaignMap.biomeNames[b-1].toLowerCase();
  if(/savana|fattoria|prato|campagna/.test(n))return ['#bbdf85','#77ab57','#42713f','🌳','🦒'];
  if(/cantiere|cava|laboratorio|circuito|falegnameria/.test(n))return ['#dfc18d','#bf9166','#805a44','🏗️','🚜'];
  if(/caramell|gelat|pizzeria/.test(n))return ['#ffc9e6','#f38fc6','#a85aab','🍭','🍬'];
  if(/fondale|marin|spiaggia|cascata/.test(n))return ['#85d6e8','#33a7cf','#276c99','🪸','🐠'];
  if(/giung|bosco|isole sospese/.test(n))return ['#b2dc76','#54a564','#2f6d54','🌴','🌺'];
  if(/natale|nord|montagn|ghiacc/.test(n))return ['#dbf7fa','#92cbd3','#6685a9','❄️','🏔️'];
  if(/spazio|città|parigi/.test(n))return ['#b1b5df','#747fba','#4b5e8e','🏙️','🚀'];
  if(/halloween|borgo|medieval/.test(n))return ['#d7bd93','#a67875','#634760','🏰','🎃'];
  return ['#d9d2a2','#9caf78','#577f77','🌿','⭐'];
 };
 const truck='<svg viewBox="0 0 170 92" class="map21Truck" aria-label="Camioncino con sega sul pianale"><ellipse cx="85" cy="82" rx="77" ry="7" fill="#192d3e" opacity=".3"/><path d="M7 56H110L121 37H144L163 54V73H7Z" fill="#4a687b" stroke="#304254" stroke-width="3"/><rect x="14" y="52" width="95" height="14" rx="3" fill="#6c8795"/><path d="M104 38h38l16 16v14h-54Z" fill="#ffb534" stroke="#bd6822" stroke-width="3"/><path d="M116 41h24l10 14h-34Z" fill="#b9f1fb" stroke="#e9ffff" stroke-width="3"/><rect x="24" y="33" width="54" height="20" rx="6" fill="#bc5441" stroke="#712f37" stroke-width="3"/><circle cx="40" cy="45" r="9" fill="#2c5365" stroke="#ffe18b" stroke-width="3"/><path d="M65 42 86 19 104 31" fill="none" stroke="#d8792b" stroke-width="8" stroke-linecap="round"/><circle cx="104" cy="31" r="15" fill="#d2e0e6" stroke="#4a5662" stroke-width="4"/><path d="M104 9 109 19 122 17 116 29 123 38 110 40 104 54 99 40 85 39 92 29 87 18 100 19Z" fill="#d7e2e8" stroke="#6b7882" stroke-width="2"/><circle cx="32" cy="72" r="14" fill="#25394b" stroke="#b9c9d1" stroke-width="5"/><circle cx="137" cy="72" r="14" fill="#25394b" stroke="#b9c9d1" stroke-width="5"/><circle cx="32" cy="72" r="4" fill="#f3ce68"/><circle cx="137" cy="72" r="4" fill="#f3ce68"/></svg>';
 function art(b,compact){
  const [a,c,d,one,two]=style(b);
  let seeds='';
  for(let i=0;i<18;i++){
   const x=(i*89+39)%980,y=30+(i*137)%540,r=14+(i*11)%27;
   seeds+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(r*1.6)+'" ry="'+(r*.6)+'" fill="'+d+'" opacity=".22"/><circle cx="'+x+'" cy="'+(y-12)+'" r="'+r+'" fill="'+(i%2?c:a)+'" stroke="'+d+'" stroke-width="4" opacity=".86"/>';
  }
  let decorations='';
  for(let i=0;i<9;i++){
   let x=38+(i*181)%910,y=72+(i*137)%445;
   decorations+='<text x="'+x+'" y="'+y+'" font-size="'+(36+(i%3)*10)+'" opacity=".95">'+(i%2?two:one)+'</text>';
  }
  return '<svg class="map21Terrain" viewBox="0 0 1000 570" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="top'+b+'" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="'+a+'"/><stop offset=".6" stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient><filter id="shadow'+b+'" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter></defs><path d="M0 50Q170 -30 310 38Q500 105 700 20Q840 -8 1000 75V570H0Z" fill="'+d+'" opacity=".38" transform="translate(0 20)"/><path d="M0 50Q170 -30 310 38Q500 105 700 20Q840 -8 1000 75V570H0Z" fill="url(#top'+b+')" stroke="#f6e8b3" stroke-width="9"/>'+seeds+decorations+'</svg>';
 }
 function road(stops,world){
  const points=world?[[45,87],[24,70],[36,50],[66,32],[56,12]]:[[15,81],[29,68],[52,49],[70,32],[80,11]];
  const path='M'+points.map((p,i)=>(i?' L':'')+p[0]+' '+p[1]).join('');
  return '<svg class="map21Road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'" stroke="#694c38" stroke-width="8" opacity=".48"/><path d="'+path+'" stroke="#fff0bd" stroke-width="6"/><path d="'+path+'" stroke="#e6af6a" stroke-width="4"/></svg>';
 }
 function head(label,back,action){
  return '<div class="map21Head">'+btn('⌂ '+back,action,'map21Back')+'<strong>'+esc(label)+'</strong><span>🪙 '+S.cash+'</span>'+btn('📍 '+S.open,'mapScreen(S.open)','map21Current')+'</div>';
 }
 function nodes(b,world){
  const a=first(b),z=last(b),num=(z-a+1)/10,cur=CampaignMap.biomeAt(S.open);
  const pts=world?[[45,87],[24,70],[36,50],[66,32]]:[[15,81],[29,68],[52,49],[70,32]];
  let out='';
  for(let k=0;k<num;k++){
   const start=a+k*10,locked=start>S.open,finished=count(start,start+9)===10;
   const active=start<=S.open&&start+9>=S.open;
   const [x,y]=pts[k];
   out+='<div class="map21Stop '+(locked?'locked':'')+'" style="left:'+x+'%;top:'+y+'%">'+(active?truck:'')+btn('<b>'+(finished?'✓':locked?'🔒':k+1)+'</b><small>'+(world?'Tappa '+(k+1):esc(CampaignMap.stageNames[Math.floor((start-1)/10)]))+'</small>','mapScreen('+start+')','map21StopButton',locked)+'</div>';
  }
  return out;
 }
 function section(b){
  const locked=first(b)>S.open,active=CampaignMap.biomeAt(S.open)===b;
  return '<section class="map21Island" id="map21B'+b+'">'+art(b)+road(4,true)+nodes(b,true)+'<div class="map21BiomeTitle">'+btn('<b>'+b+' · '+esc(CampaignMap.biomeNames[b-1])+'</b><small>'+(locked?'🔒 Accesso bloccato · percorso visibile':count(first(b),last(b))+'/'+(last(b)-first(b)+1)+' completati')+'</small>','biomeMap('+b+')','map21BiomeButton')+'</div>'+(active?'<span class="map21You">Sei qui</span>':'')+'</section>';
 }
 window.worldMap=function(n=S.open){
  n=clamp(Math.floor(n)||1,1,LIMIT);
  let tiles='';
  for(let b=1;b<=30;b++)tiles+=section(b);
  show('worldMap','<div class="map21Surface">'+head('Mondo di Crazy Shredder','Home','home()')+'<div class="map21WorldScroll">'+tiles+'</div></div>');
  const sc=document.querySelector('.map21WorldScroll'),target=document.querySelector('#map21B'+CampaignMap.biomeAt(n));
  if(sc&&target)requestAnimationFrame(()=>sc.scrollTop=Math.max(0,target.offsetTop-sc.offsetTop-8));
 };
 window.biomeMap=function(b){
  b=clamp(Math.floor(b)||1,1,30);
  const locked=first(b)>S.open;
  const name=CampaignMap.biomeNames[b-1];
  const inner=art(b)+road((last(b)-first(b)+1)/10,false)+nodes(b,false);
  show('biomeMap','<div class="map21Surface">'+head(name,'Mondo','worldMap('+first(b)+')')+'<div class="map21Inside">'+inner+'<div class="map21ZoneTitle">'+esc(name)+' · '+(locked?'🔒 Bioma da sbloccare':'Tocca una tappa')</div></div></div>');
 };
 // The 10 level nodes still use the verified stage map logic from 1.8.20.
})();