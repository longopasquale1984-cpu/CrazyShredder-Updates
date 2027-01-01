/* 1.8.20: exit confirmation and native Android task closure. */
function confirmExit(){
 if(S.run&&g&&g.pending){S.cash+=g.pending;g.pending=0}
 save();
 show('exitConfirm','<div class="exitShade"><div class="exitDialog"><h2>Vuoi uscire da Crazy Shredder?</h2><p>I progressi vengono salvati prima di chiudere.</p><div>'+btn('Annulla','exitCancel()')+btn('Esci','exitGameNow()','go')+'</div></div></div>');
}
function exitCancel(){home()}
function exitGameNow(){
 save();stopAudio();
 try{
   if(window.Device&&typeof Device.exitGame==='function'){Device.exitGame();return}
 }catch(e){toast('Errore di chiusura: '+String(e.message||e));return}
 toast('Usa il tasto Indietro per chiudere il gioco');
}
const oldBack1820=back;
back=function(){
 if(mode==='exitConfirm'){exitCancel();return false}
 if(mode==='worldMap'){home();return false}
 if(mode==='biomeMap'){worldMap(S.lvl);return false}
 if(mode==='csStage'){biomeMap(CampaignMap.biomeAt(sel));return false}
 if(mode==='home'||mode==='pause'){confirmExit();return false}
 return oldBack1820();
};
const oldHome1820=home;
home=function(){
 oldHome1820();
 if(mode==='home'){
  const footer=document.querySelector('.sunrise footer');
  if(footer&&!footer.querySelector('.csExitButton'))
    footer.insertAdjacentHTML('beforeend',btn('⏻ Esci dal gioco','confirmExit()','csExitButton'));
 }
};