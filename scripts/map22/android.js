/* Android-only adapter, installed after the 1.8.20 exit bridge. */
let live=null;
const beforeMapBack=back;
const dataset=/*DATA*/null;
dataset.place=i=>'thumbs/place'+i+'.webp';
function openMap(){
 if(live){live.destroy();live=null}
 show('worldMap','');
 const host=document.createElement('div');
 host.id='csAtlas';
 ui.appendChild(host);
 const current=clamp(Math.trunc(S.lvl)||1,1,S.open);
 const legal=n=>Number.isInteger(n)&&n>=1&&n<=S.open&&n<=LIMIT&&(!S.run||n===S.lvl||!!labBackup);
 function run(n){
  if(mode!=='csStage'||!host.isConnected||!legal(n))return;
  if(S.run&&n===S.lvl){
   leave();play();return
  }
  const screen=host.shadowRoot.querySelector('.detail');
  if(!screen)return;
  if(needArt(n,()=>{
   if(host.isConnected&&screen.isConnected&&mode==='csStage'&&legal(n))run(n)
  }))return;
  leave();
  if(labBackup){S.run=null;S.nextFill=n;S.oil=1;S.litres=tankSize()}
  sel=n;
  switchArea(n);setup();save();start();
 }
 function leave(){if(live)live.destroy();live=null}
 const api={
  demo:false,now:current,open:S.open,
  done:n=>!!S.records[n]?.best||(!labBackup&&n<S.open),
  isResume:n=>!!S.run&&n===S.lvl,mayPlay:legal,play:run,
  home(){leave();home()},
  page(screen,b,first){
   mode=screen==='world'?'worldMap':screen==='biome'?'biomeMap':'csStage';
   ui.dataset.page=mode;
   if(screen==='levels')sel=first;
  }
 };
 live=createTour(host,CampaignMap,api,dataset);
 return live;
}
window.worldMap=function(n=S.lvl){
 const t=openMap();
 if(n!==S.lvl)t.goWorld(CampaignMap.biomeAt(clamp(Math.trunc(n)||1,1,LIMIT)),true);
};
window.biomeMap=function(b){openMap().goBiome(clamp(Math.trunc(b)||1,1,30))};
window.mapScreen=function(n=S.lvl){openMap().goStage(clamp(Math.trunc(n)||1,1,LIMIT))};
back=function(){
 if(live&&$('csAtlas')&&['worldMap','biomeMap','csStage'].includes(mode)){live.back();return false}
 return beforeMapBack();
};