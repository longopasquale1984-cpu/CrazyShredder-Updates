#!/usr/bin/env python3
"""Build a v1.8.19 APK with the existing RSA certificate, by externally signing the v2 digest.

The only GitHub-stored signing material is a public RSA signature; no keystore or private password.
"""
import base64, hashlib, io, json, struct, sys, zipfile, zlib
from pathlib import Path
from ota_1817 import mod, existing_cert_pub, block, digest_of, rebuild

CERT_SHA='011dbe930a972a673ef7a45cd49f7a5cfbb5930b1b5ae98759b6a007d6d48152'
VERSION='1.8.19'
def enc(s):return {'zlib_b64':base64.b64encode(zlib.compress(s,9)).decode()}
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  w=z.read('assets/world.js').decode()
  d=z.read('assets/draw.js').decode()
  c=z.read('assets/campaign.js').decode()
  s=z.read('assets/store.js').decode()
  land=z.read('assets/land.css').decode()
  manifest=bytearray(z.read('AndroidManifest.xml'))
 # Reduce visible machine and actual arm reach/blade cutting radius together.
 s=mod(s,"function linkSize(){return (stage.link||76)*(1+currentPart(1).length/100)}","function linkSize(){return .8*(stage.link||76)*(1+currentPart(1).length/100)}","arm real reach")
 w=mod(w,"radius=()=>min(106,25+rankOf(3)*5)","radius=()=>.8*min(106,25+rankOf(3)*5)","blade real radius")
 w=mod(w,"const targetLeft=112,baseReach=2*82+25-8;","const targetLeft=95,baseReach=2*82*.8+25*.8-8;","sculpture reachable geometry")
 d=mod(d,"c.translate(45,0);c.scale(1.65,1.65);c.translate(-45,0)","c.translate(45,0);c.scale(1.32,1.32);c.translate(-45,0)","engine scale")
 d=mod(d," plushBelt(endX());\n hopper();c.lineCap='round';"," c.save();c.translate(54,-55);c.scale(.8,.8);c.translate(-54,55);\n plushBelt(endX());\n hopper();c.restore();c.lineCap='round';","belt + hopper scale")
 d=mod(d,"const art=sprite(currentPart(1)),L=linkSize(),thick=armGauge(),half=20*thick;","const art=sprite(currentPart(1)),L=linkSize(),thick=armGauge()*.8,half=20*thick;","arm thickness")
 # Existing mapScreen remains usable as fallback; override world map and add illustrated biome & stage maps.
 c+="""
(function(){
  const truck='<svg class="csTruck" viewBox="0 0 174 92" xmlns="http://www.w3.org/2000/svg" aria-label="Camioncino trasportatore"><defs><linearGradient id="csCab" x2="0.8" y2="1"><stop stop-color="#ffe48b"/><stop offset=".35" stop-color="#ffad2a"/><stop offset="1" stop-color="#d65e20"/></linearGradient><linearGradient id="csRig" x2="0" y2="1"><stop stop-color="#8ef5ff"/><stop offset="1" stop-color="#2780ad"/></linearGradient></defs><ellipse cx="93" cy="82" rx="76" ry="7" fill="#15243c" opacity=".3"/><path d="M66 51V24Q66 17 75 17H115L126 47V65H60V56Z" fill="#385a77"/><rect x="70" y="23" width="36" height="28" rx="6" fill="url(#csRig)" stroke="#d4ffff" stroke-width="2"/><path d="M86 45L108 35L121 42" fill="none" stroke="#17334c" stroke-width="5"/><circle cx="120" cy="42" r="13" fill="#ead1a0" stroke="#234569" stroke-width="4"/><circle cx="120" cy="42" r="7" fill="#ffb63f"/><path d="M6 57H111V72H5Z" fill="#60768b" stroke="#23344a" stroke-width="3"/><path d="M110 33H145L165 52V72H107Z" fill="url(#csCab)" stroke="#ac5724" stroke-width="3"/><path d="M118 36H143L153 51H118Z" fill="#b9f1fb" stroke="#ffffff" stroke-width="2"/><rect x="6" y="69" width="161" height="8" rx="4" fill="#394756"/><circle cx="31" cy="75" r="15" fill="#17283c" stroke="#7d94a4" stroke-width="5"/><circle cx="31" cy="75" r="5" fill="#d5dde0"/><circle cx="133" cy="75" r="15" fill="#17283c" stroke="#7d94a4" stroke-width="5"/><circle cx="133" cy="75" r="5" fill="#d5dde0"/><rect x="152" y="58" width="15" height="7" rx="3" fill="#ffe38b"/></svg>';
  const safe=x=>String(x).replace(/[&<>\"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[t]));
  const first=b=>CampaignMap.stageBiome.indexOf(b)*10+1;
  const last=b=>(CampaignMap.stageBiome.lastIndexOf(b)+1)*10;
  const reached=b=>first(b)<=S.open;
  const progress=(a,b)=>{let n=0;for(let i=a;i<=b;i++)if(i<S.open||S.records[i]?.best)n++;return n};
  const bg=b=>{const i=(CampaignMap.biomeScenes[b-1]??(b-1)),sheet=['01-06.png','07-12.png','13-18.png','19-24.png','25-30.png'][Math.floor(i/6)]||'01-06.png',pos=i%6;return '--mapArt:url('+sheet+');--mapX:'+(pos%2?100:0)+'%;--mapY:'+(Math.floor(pos/2)*50)+'%'};
  function nav(lastPage,fn){return '<div class=\"csMapHead\">'+btn('⌂ Home','home()')+'<span>🪙 '+money(S.cash)+'</span>'+btn('📍 Livello '+S.open,'mapScreen(S.open)','go')+'</div><div class=\"csBack\">'+btn('‹ '+lastPage,fn)+'</div>'}
  window.worldMap=function(n=S.open){
    n=clamp(Math.floor(n)||1,1,LIMIT);
    const current=CampaignMap.biomeAt(S.open);
    const cards=CampaignMap.biomeNames.map((name,i)=>{
      const b=i+1,done=progress(first(b),last(b)),total=last(b)-first(b)+1,locked=!reached(b),active=b===current;
      const x=i%2?'right':'left';
      const label=locked?'🔒':done===total?'✓':active?'IN CORSO':'';
      return '<section class=\"csWorldSegment '+x+(locked?' locked':'')+'\" id=\"csWorld'+b+'\" style=\"'+bg(b)+'\"><div class=\"csWorldRoad\"></div><div class=\"csWorldSpot\">'+(active?truck:'')+btn('<b>'+b+'. '+safe(name)+'</b><small>'+done+'/'+total+' demolizioni '+label+'</small>','biomeMap('+b+')','csWorldNode',locked)+'</div></section>';
    }).join('');
    modal('csWorld','Mappa del mondo',nav('Home','home()')+'<div class=\"csWorldScroll\">'+cards+'</div>');
    const target=$('csWorld'+CampaignMap.biomeAt(n));
    if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'center',behavior:'instant'}));
  };
  window.biomeMap=function(b){
    b=clamp(Math.floor(b)||1,1,30);
    if(!reached(b))return toast('Completa il bioma precedente');
    const a=first(b),z=last(b),biomeName=CampaignMap.biomeNames[b-1],items=[];
    for(let id=a,j=0;id<=z;id+=10,j++){
      const end=id+9,locked=id>S.open,done=progress(id,end),active=S.open>=id&&S.open<=end;
      items.push('<div class=\"csBiomeStage '+(j%2?'right':'left')+'\" style=\"--i:'+j+'\"><div class=\"csStageRoad\"></div><div class=\"csStageSpot\">'+(active?truck:'')+btn('<strong>'+(locked?'🔒 ':done===10?'✓ ':'')+(j+1)+'. '+safe(CampaignMap.stageNames[Math.floor((id-1)/10)])+'</strong><small>Livelli '+id+'–'+end+' · '+done+'/10</small>','mapScreen('+id+')','csStageNode',locked)+'</div></div>');
    }
    modal('csBiome',safe(biomeName),nav('Mondo','worldMap('+a+')')+'<div class=\"csBiomeMap\" style=\"'+bg(b)+'\"><div class=\"csStageIntro\">'+safe(biomeName)+' · '+(z-a+1)+' demolizioni</div>'+items.join('')+'</div>');
  };
  window.mapScreen=function(n){
    n=clamp(Math.floor(n)||1,1,LIMIT);
    const a=(Math.floor((n-1)/10))*10+1,b=a+9,biome=CampaignMap.biomeAt(n);
    if(a>S.open)return toast('Completa la tappa precedente');
    sel=n;const token=++mapToken,at=mode;
    if(needStageArt(n,()=>{if(mode===at&&token===mapToken)mapScreen(n)}))return;
    const steps=Array.from({length:10},(_,i)=>{
      const id=a+i,locked=id>S.open,done=id<S.open||S.records[id]?.best,active=id===S.open;
      return '<div class=\"csLevelItem\" style=\"--idx:'+i+'\"><span class=\"csLevelPath\"></span>'+btn('<span class=\"csLevelNumber\">'+(locked?'🔒':done?'✓':id)+'</span><span class=\"csLevelTitle\">'+safe(sculpture(id).title||'Demolizione '+id)+'</span><small>'+id+'</small>','chooseMapLevel('+id+')','csLevelNode '+(active?'active':'')+(done?' done':''),locked)+'</div>';
    }).join('');
    modal('csStage',safe(CampaignMap.stageNames[Math.floor((a-1)/10)]),nav(CampaignMap.biomeName(n),'biomeMap('+biome+')')+'<div class=\"csStageArea\">'+steps+'</div>');
  };
  window.chooseMapLevel=function(n){
    if(n>S.open)return;
    const at=mode;sel=n;
    if(needArt(n,()=>{if(mode===at&&sel===n)chooseMapLevel(n)}))return;
    if(S.run&&!labBackup){toast('Termina prima la partita attuale');return}
    switchArea(n);setup();save();home();
  };
})();
"""
 # Add real, built-in screenshot art instead of nonexistent thumbs/place*.webp.
 land+="""
.csMapHead{display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:0;z-index:5;padding:6px 9px;background:#102e47ef;border-radius:12px;color:white}
.csMapHead button,.csBack button{margin:0;padding:7px 12px;border-radius:11px}
.csMapHead span{font-weight:900;color:#ffe3a2}
.csBack{padding:7px 4px}
.csWorldScroll{display:block;position:relative;max-width:100%;overflow:auto;overscroll-behavior:contain}
.csWorldSegment{height:170px;position:relative;isolation:isolate;overflow:hidden;background-image:linear-gradient(180deg,#0b39635e,#22563533),var(--mapArt);background-size:cover,200% 300%;background-position:center,var(--mapX) var(--mapY);border-bottom:5px solid #fff4d06b}
.csWorldSegment::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#112f43a0,transparent,#112f43a0);z-index:-1}
.csWorldSegment.locked{filter:saturate(.6)}
.csWorldRoad{height:100%;width:48%;position:absolute;left:26%;top:0;background:linear-gradient(90deg,transparent 35%,#d1ba8c 36% 63%,transparent 64%);opacity:.85}
.csWorldRoad::after{content:'';position:absolute;left:50%;height:100%;border-left:4px dashed #fff8ccaf}
.csWorldSpot{position:absolute;top:19%;width:51%;display:flex;flex-direction:column;align-items:center;gap:1px}
.csWorldSegment.left .csWorldSpot{left:3%}
.csWorldSegment.right .csWorldSpot{right:3%}
#app #ui .csWorldNode{margin:0;padding:10px 12px;border:3px solid #fff1bd;border-radius:20px;background:linear-gradient(160deg,#2c789ce8,#12354de6);color:#fff;box-shadow:0 6px 0 #152c4a,0 8px 19px #06192b87;width:100%;min-height:65px;white-space:normal}
.csWorldNode b{display:block;font-size:1.04em;text-shadow:0 2px 3px #000a}
.csWorldNode small{display:block;font-size:.73em;color:#d6f5ff}
.csTruck{width:96px;height:53px;filter:drop-shadow(0 5px 3px #112c4585);animation:csDriveIn 1.1s cubic-bezier(.15,.55,.18,1) both}
@keyframes csDriveIn{from{transform:translateX(-48px) translateY(-8px) rotate(-5deg);opacity:.3}to{transform:translateX(0) translateY(0);opacity:1}}
.csBiomeMap{position:relative;min-height:440px;padding:24px 12px 35px;background-image:linear-gradient(#1a4b7480,#0e394f77),var(--mapArt);background-size:cover,200% 300%;background-position:center,var(--mapX) var(--mapY);border-radius:16px;box-shadow:inset 0 0 0 3px #d4e5e3}
.csStageIntro{text-align:center;background:#07304fd9;color:white;font-weight:900;border-radius:25px;padding:10px}
.csBiomeStage{position:relative;height:90px;display:flex;align-items:center}
.csBiomeStage.left{justify-content:flex-start}.csBiomeStage.right{justify-content:flex-end}
.csStageRoad{position:absolute;height:15px;left:10%;width:80%;background:#cbb587;border:3px dashed #f8e5a6;transform:rotate(-7deg);border-radius:30px}
.csBiomeStage.right .csStageRoad{transform:rotate(7deg)}
.csStageSpot{position:relative;display:flex;align-items:center;z-index:1;max-width:70%}
.csStageSpot .csTruck{width:76px;flex-shrink:0}
#app #ui .csStageNode{margin:0;padding:9px 13px;border:2px solid #ffe7a4;background:linear-gradient(#438db3,#17456b);color:white;border-radius:16px;min-height:55px;white-space:normal}
.csStageNode strong,.csStageNode small{display:block}
.csStageNode small{font-size:.77em;color:#e3f5ff}
.csStageArea{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px;padding:20px 10px 25px;background:radial-gradient(ellipse at center,#a6d9d3 0%,#4a9695 70%,#1d6174 100%);border-radius:18px}
.csLevelItem{position:relative;display:flex;justify-content:center;align-items:center;min-width:0}
.csLevelPath{position:absolute;left:-42%;right:-42%;top:50%;border-top:5px dashed #f0dfaa;opacity:.8}
#app #ui .csLevelNode{z-index:1;position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:center;white-space:normal;color:#fff;background:linear-gradient(#497ea2,#23506c);border:2px solid #ecf5de;border-radius:13px;width:100%;min-height:91px;margin:0;padding:5px 3px;box-shadow:0 4px 0 #21495b}
#app #ui .csLevelNode.active{background:linear-gradient(#f7c352,#da832c);border-color:#fff2bf}
#app #ui .csLevelNode.done{background:linear-gradient(#58b990,#14725e)}
.csLevelNumber{display:grid;place-items:center;width:34px;height:34px;background:#fff2d6;color:#283e4c;border-radius:50%;font-weight:900}
.csLevelTitle{font-size:.68em;font-weight:800;line-height:1.12;max-height:2.5em;overflow:hidden}
.csLevelNode small{font-size:.72em}
@media(max-width:600px){.csWorldSegment{height:145px}.csWorldSpot{width:56%}.csStageArea{gap:7px;padding:12px 6px}.csLevelTitle{font-size:.59em}.csLevelNumber{width:27px;height:27px}}
"""
 # Manifest version/name code, same certificate signs again.
 old='1.8.18'.encode('utf-16le');new=VERSION.encode('utf-16le')
 assert manifest.count(old)==1, 'Android versionName missing'
 manifest=manifest.replace(old,new,1)
 assert struct.unpack_from('<I',manifest,0x7d8)[0]==140, 'Android versionCode missing'
 struct.pack_into('<I',manifest,0x7d8,141)
 return {'assets/world.js':enc(w.encode()),'assets/draw.js':enc(d.encode()),'assets/campaign.js':enc(c.encode()),'assets/store.js':enc(s.encode()),'assets/land.css':enc(land.encode()),'AndroidManifest.xml':enc(manifest)}

def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.17'
 assert hashlib.sha256(base).hexdigest()==cfg['base_sha256']
 cert,pub=existing_cert_pub(base)
 assert hashlib.sha256(cert).hexdigest()==CERT_SHA
 dummy=block(bytes(32),cert,pub,bytes(512))
 patch={'files':assets(base),'sig_zlib_b64':base64.b64encode(zlib.compress(dummy,9)).decode()}
 candidate=rebuild(base,patch);digest=digest_of(candidate,len(dummy))
 print('V2_CONTENT_DIGEST_SHA256='+digest.hex(),flush=True)
 if cfg.get('phase')=='prepare':
  print('Prepared: sign digest externally with unchanged original key',flush=True)
  return
 assert cfg['phase']=='signed'
 signature=base64.b64decode(cfg['public_signature_b64'],validate=True)
 final=block(digest,cert,pub,signature)
 assert len(dummy)==len(final)
 patch['sig_zlib_b64']=base64.b64encode(zlib.compress(final,9)).decode()
 out=rebuild(base,patch)
 assert digest_of(out,len(final))==digest
 with zipfile.ZipFile(io.BytesIO(out)) as z:assert z.testzip() is None
 Path(out_path).write_bytes(out)
 print('APK_SHA256='+hashlib.sha256(out).hexdigest(),flush=True)
if __name__=='__main__':main(*sys.argv[1:])
