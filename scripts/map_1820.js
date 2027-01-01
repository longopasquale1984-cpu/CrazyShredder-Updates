/* Crazy Shredder 1.8.20 — full landscape maps: no modal card or duplicated header. */
(function(){
  const safe=v=>String(v).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
  const first=b=>CampaignMap.stageBiome.indexOf(b)*10+1;
  const last=b=>(CampaignMap.stageBiome.lastIndexOf(b)+1)*10;
  const count=(a,z)=>{let n=0;for(let i=a;i<=z;i++)if(i<S.open||S.records[i]?.best)n++;return n};
  const art=b=>{const i=CampaignMap.biomeScenes[b-1]??b-1;return '--map-art:url('+['01-06.png','07-12.png','13-18.png','19-24.png','25-30.png'][Math.floor(i/6)]+');--map-x:'+(i%2?100:0)+'%;--map-y:'+(Math.floor((i%6)/2)*50)+'%'};
  const truck='<svg class="travelTruck" viewBox="0 0 170 96"><ellipse cx="85" cy="85" rx="83" ry="8" fill="#122d42" opacity=".3"/><rect x="4" y="58" width="157" height="13" rx="6" fill="#647b8a" stroke="#1b364d" stroke-width="3"/><rect x="18" y="30" width="72" height="32" rx="8" fill="#ad5732" stroke="#583b2d" stroke-width="4"/><circle cx="45" cy="46" r="13" fill="#2f4146" stroke="#f8bb48" stroke-width="4"/><path d="M56 42L88 20L116 36" stroke="#ef812e" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="116" cy="36" r="16" fill="#c6d6d9" stroke="#526478" stroke-width="5"/><path d="M110 22L118 17L122 27L132 27L129 38L135 45L122 47L116 54L109 45L101 42L107 33Z" fill="#e1e4e6"/><path d="M110 47V24Q110 17 120 17H143L163 47V71H107Z" fill="#f3a135" stroke="#ac571c" stroke-width="3"/><path d="M121 22H142L152 41H120Z" fill="#92d7ed" stroke="white" stroke-width="2"/><circle cx="32" cy="76" r="15" fill="#203044" stroke="#e1e5e3" stroke-width="5"/><circle cx="32" cy="76" r="5" fill="#f2bc50"/><circle cx="135" cy="76" r="15" fill="#203044" stroke="#e1e5e3" stroke-width="5"/><circle cx="135" cy="76" r="5" fill="#f2bc50"/></svg>';
  const trail=right=>'<svg class="landTrail" viewBox="0 0 600 340" preserveAspectRatio="none" aria-hidden="true"><path d="'+(right?'M300 -15 C465 65 520 126 435 190 S160 266 300 360':'M300 -15 C128 70 90 140 175 194 S440 255 300 360')+'"/></svg>';
  const bar=(label,back,action)=>'<div class="mapBar">'+btn('‹ '+back,action,'mapPrev')+'<strong>'+safe(label)+'</strong><span>🪙 '+fmt(S.cash)+'</span>'+btn('📍 '+S.open,'mapScreen(S.open)','mapCurrent')+'</div>';
  window.worldMap=function(n=S.open){
    n=clamp(Math.floor(n)||1,1,LIMIT);
    let html='';
    for(let b=1;b<=30;b++){
      const a=first(b),z=last(b),locked=a>S.open,current=CampaignMap.biomeAt(S.open)===b,side=b%2?'left':'right';
      html+='<section class="worldTerrain" style="'+art(b)+'" id="worldNode'+b+'">'+trail(side==='right')+'<div class="mapPlaceName">'+String(b).padStart(2,'0')+' · '+safe(CampaignMap.biomeNames[b-1])+'</div><div class="worldStop '+side+'">'+(current?'<div class="truckRoad">'+truck+'</div>':'')+btn('<span class="stopMedal">'+(locked?'🔒':b)+'</span><span class="woodSign">'+safe(CampaignMap.biomeNames[b-1])+'</span><small>'+count(a,z)+' / '+(z-a+1)+' demolizioni</small>','biomeMap('+b+')','mapStopButton',locked)+'</div></section>';
    }
    show('worldMap','<div class="mapFull">'+bar('Mappa del mondo','Home','home()')+'<div class="mapWorldScroll">'+html+'</div></div>');
    const node=$('worldNode'+CampaignMap.biomeAt(n)),scroll=document.querySelector('.mapWorldScroll');
    if(node&&scroll)requestAnimationFrame(()=>scroll.scrollTop=Math.max(0,node.offsetTop-scroll.offsetTop));
  };
  window.biomeMap=function(b){
    b=clamp(Math.floor(b)||1,1,30);if(first(b)>S.open)return toast('Bioma bloccato');
    const start=first(b),stop=last(b),name=CampaignMap.biomeNames[b-1],num=(stop-start+1)/10;
    let html='<svg class="biomeTrail" viewBox="0 0 600 380" preserveAspectRatio="none"><path d="M300 -20 C180 90 80 110 240 180 S530 270 300 402"/></svg>';
    for(let j=0;j<num;j++){
      const a=start+j*10,z=a+9,locked=a>S.open,cur=a<=S.open&&z>=S.open,side=j%2?'right':'left',y=[18,42,66,85][j];
      html+='<div class="biomeStop '+side+'" style="top:'+y+'%">'+(cur?truck:'')+btn('<span class="stopMedal">'+(locked?'🔒':count(a,z)===10?'✓':j+1)+'</span><span class="woodSign">'+safe(CampaignMap.stageNames[Math.floor((a-1)/10)])+'</span><small>Livelli '+a+'–'+z+' · '+count(a,z)+'/10</small>','mapScreen('+a+')','mapStopButton',locked)+'</div>';
    }
    show('biomeMap','<div class="mapFull">'+bar(name,'Mondo','worldMap('+start+')')+'<div class="biomeTerrain" style="'+art(b)+'">'+html+'</div></div>');
  };
  window.mapScreen=function(n){
    n=clamp(Math.floor(n)||1,1,LIMIT);
    const a=Math.floor((n-1)/10)*10+1,b=a+9,biome=CampaignMap.biomeAt(n);
    if(a>S.open)return toast('Tappa bloccata');
    sel=n;let html='<svg class="levelsTrail" viewBox="0 0 600 350" preserveAspectRatio="none"><path d="M60 106 H530 Q595 106 550 190 Q535 250 485 250 H60"/></svg>';
    for(let i=0;i<10;i++){
      const lvl=a+i,locked=lvl>S.open,done=lvl<S.open||S.records[lvl]?.best,x=i<5?12+i*19:88-(i-5)*19,y=i<5?30:72;
      html+='<div class="levelMapStop" style="left:'+x+'%;top:'+y+'%">'+btn('<span class="stopMedal">'+(locked?'🔒':done?'✓':lvl)+'</span><small>'+lvl+'</small>','chooseMapLevel('+lvl+')','mapLevelButton '+(lvl===S.open?'now':'')+(done?' done':''),locked)+'</div>';
    }
    const name=CampaignMap.stageNames[Math.floor((a-1)/10)];
    show('csStage','<div class="mapFull">'+bar(name,'Bioma','biomeMap('+biome+')')+'<div class="levelsTerrain" style="'+art(biome)+'">'+html+'</div></div>');
  };
})();