'use strict';
const slots=['engineId','armId','blade'],inventories=['engines','arms','owned'],categories=['Motori','Bracci','Lame'];
const catalog=['Motore standard','Braccio standard','Lama standard'].map((name,k)=>[{
 name,k,i:0,f:0,v:0,rank:1,cost:0,color:'#ffad22',power:0,capacity:0,length:0,speed:0,teeth:16,ability:0,info:'Standard'
}]);
function currentPart(k){return catalog[k][0]}
function fitArm(){stage.link=linkSize()}
function linkSize(){return 64}
function armCap(){return caps[0]}
function armPortata(rank){return linkSize()*(2+min(rank,armCap()))}
let tab=0,filter=0,page=0,chosen=0;
const belongs=o=>o?.i===0;
function storeTestButton(){return ''}
function shopTab(){toast('Nessun modello disponibile nello store')}
function storeView(){shopTab()}
function acquire(){return false}
function canFit(o){return belongs(o)}
function stock(){return []}
