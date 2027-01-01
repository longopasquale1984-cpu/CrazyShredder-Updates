#!/usr/bin/env python3
"""Build a v1.8.18 APK with the existing RSA certificate, by externally signing the v2 digest.

The only GitHub-stored signing material is a public RSA signature; no keystore or private password.
"""
import base64, hashlib, io, json, struct, sys, zipfile, zlib
from pathlib import Path
from ota_1817 import mod, existing_cert_pub, block, digest_of, rebuild

CERT_SHA='011dbe930a972a673ef7a45cd49f7a5cfbb5930b1b5ae98759b6a007d6d48152'
VERSION='1.8.18'
def enc(s):return {'zlib_b64':base64.b64encode(zlib.compress(s,9)).decode()}
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  w=z.read('assets/world.js').decode()
  d=z.read('assets/draw.js').decode()
  u=z.read('assets/ui.js').decode()
  c=z.read('assets/campaign.js').decode()
  css=z.read('assets/land.css').decode()
  manifest=bytearray(z.read('AndroidManifest.xml'))
 w=mod(w,
  '  const fit=Math.min(1,(117+15*progress)/stage.w,(128+20*progress)/stage.h);\n  const targetLeft=103;',
  '''  // Position target within reach of two original 82-unit segments.
  const targetLeft=112,baseReach=2*82+25-8;
  let lo=0,hi=Math.min((168+12*progress)/stage.w,(172+12*progress)/stage.h);
  for(let i=0;i<24;i++){
   const f=(lo+hi)/2,dx=targetLeft+stage.w*f-54,dy=Math.max(55,stage.h*f-55);
   if(hyp(dx,dy)<=baseReach)lo=f;else hi=f;
  }
  const fit=lo;''','target scale')
 w=mod(w,
  '  if(resume&&!g.layout215){\n    const relocate=p=>{p.x=targetLeft+(p.x-originalLeft)*fit;p.y*=fit};',
  '''  if(resume&&!g.centered1818){
    const oldFit=g.layout215?Math.min(1,(117+15*progress)/stage.baseW,(128+20*progress)/stage.baseH):1;
    const oldLeft=g.layout215?103:originalLeft;
    const relocate=p=>{p.x=targetLeft+(p.x-oldLeft)*fit/oldFit;p.y*=fit/oldFit};''','save migration 1')
 w=mod(w,
  '    if(g.x>originalLeft)relocate(g);\n  }\n  g.layout184=g.layout215=true;',
  '''    if(g.x>oldLeft)relocate(g);
  }
  g.centered1818=true;
  g.layout184=g.layout215=true;''','save migration 2')
 d=mod(d,
  ''' const zoom=clamp(H*.0025,.40,.52);
 // Move the entire engine/conveyor/sculpture cluster left of center.
 const camera={level:a,screenH:H,width:box.width,height:box.height,floor:H-32*zoom-1,zoom,x:-48}''',
  ''' const zoom=clamp(H*.00325,.48,.64);
 // Keep machine clear of left-side controls; sculpture fills more of the usable playfield.
 const camera={level:a,screenH:H,width:box.width,height:box.height,floor:H-32*zoom-1,zoom,x:-(77+32*zoom)}''','camera')
 u=mod(u,"const dock=['Livelli','Store','Potenziamenti','Premi']","const dock=['Mappa','Store','Potenziamenti','Premi']",'dock')
 u=mod(u,"['mapScreen(S.lvl)','shopTab(0)'","['worldMap(S.lvl)','shopTab(0)'",'map nav')
 u=mod(u," if(mode==='map'){home();return false}"," if(mode==='map'){worldMap(sel);return false}\n if(mode==='worldMap'){home();return false}",'map back')
 c=mod(c,"chapters.get(k)[(sel-1)%10][0]","sculpture(sel).title",'sculpture title')
 c=mod(c,"modal('map',CampaignMap.biomeName(sel)+' · Tappe e livelli',html);","modal('map',CampaignMap.biomeName(sel)+' · '+CampaignMap.stageName(sel),html,'worldMap('+sel+')');",'gallery back')
 c+='''
// World map reusing the 30 existing biome thumbnails, without adding images to the APK.
function worldMap(n=S.lvl){
 ++mapToken;
 n=clamp(Math.floor(n)||1,1,LIMIT);
 const current=CampaignMap.biomeAt(S.open),focus=CampaignMap.biomeAt(n);
 const cards=CampaignMap.biomeNames.map((name,i)=>{
  const biome=i+1,first=CampaignMap.stageBiome.indexOf(biome),last=CampaignMap.stageBiome.lastIndexOf(biome);
  const begin=first*10+1,end=(last+1)*10;
  const stages=Array.from({length:last-first+1},(_,j)=>{
   const k=first+j,lvl=k*10+1,locked=lvl>S.open;
   const done=Array.from({length:10},(_,q)=>lvl+q).filter(id=>id<S.open||S.records[id]?.best).length;
   const active=S.open>=lvl&&S.open<lvl+10;
   const dest=n>=lvl&&n<lvl+10&&n<=S.open?n:clamp(S.open,lvl,lvl+9);
   return '<div class="worldStop">'+btn('<span class="stopBubble">'+(locked?'🔒':done===10?'✓':j+1)+'</span><span class="stopName">'+CampaignMap.stageNames[k]+'</span><small>'+lvl+'–'+(lvl+9)+' · '+done+'/10</small>','mapScreen('+dest+')','stopBtn '+(locked?'locked':'')+(active?' active':''),locked)+'</div>';
  }).join('');
  const done=Array.from({length:end-begin+1},(_,j)=>begin+j).filter(id=>id<S.open||S.records[id]?.best).length;
  return '<article id="biomeMap'+biome+'" class="worldBiome '+(biome>current?'lockedBiome':'')+'" style="--scene:url(thumbs/place'+CampaignMap.biomeScenes[i]+'.webp)"><div class="biomeHeading"><span class="biomeNumber">'+biome+'</span><div><h3>'+name+'</h3><small>Livelli '+begin+'–'+end+' · '+done+'/'+(end-begin+1)+'</small></div><b>'+(biome>current?'🔒':done===end-begin+1?'✓':biome===current?'IN CORSO':'')+'</b></div><div class="worldTrail">'+stages+'</div></article>';
 }).join('');
 modal('worldMap','Mappa dei biomi','<div class="worldTop"><span>30 biomi · 100 tappe · 1.000 demolizioni</span>'+btn('📍 Ultimo livello · '+S.open,'worldMap(S.open)','go')+'</div><div class="worldList">'+cards+'</div>');
 const card=$('biomeMap'+focus);if(card)requestAnimationFrame(()=>card.scrollIntoView({block:'start',behavior:'instant'}));
}
'''
 css+='''
#app #ui[data-page=worldMap] .panel{width:93vw;max-width:96vw;padding-bottom:1em;scroll-padding-top:13vh}
.worldTop{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:.35em .45em .7em;font-size:.85em}
.worldTop button{min-height:2em;padding:.35em .75em;margin:0}
.worldList{display:grid;gap:1em}
.worldBiome{position:relative;isolation:isolate;overflow:hidden;border:2px solid #229eac;border-radius:1em;padding:.6em .75em 1em;color:white;background:#225875 var(--scene) center 46%/cover no-repeat;min-height:43vh;box-shadow:0 .2em .45em #26445955;scroll-margin-top:12vh}
.worldBiome::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#071d3bbe 0%,#08264218 39%,#0a1f3655 100%)}
.biomeHeading{display:flex;align-items:center;gap:.65em;text-shadow:0 2px 3px #14263d}
.biomeNumber{display:grid;place-items:center;min-width:2em;height:2em;background:linear-gradient(#ffca54,#cc690e);border:2px solid #ffe4a0;border-radius:50%;font-weight:900}
.biomeHeading h3{margin:0;color:white;font-size:1.15em;text-align:left}
.biomeHeading small{color:#fff3cd;font-size:.8em}
.biomeHeading b{margin-left:auto;font-size:.85em}
.worldTrail{position:relative;display:flex;align-items:center;justify-content:space-around;gap:.3em;padding-top:1.1em}
.worldTrail::before{content:'';position:absolute;left:8%;right:8%;top:2.55em;height:.45em;background:#d7ac66;border:2px solid #ffe4a5;border-radius:1em;box-shadow:0 2px 3px #1e3528b0;z-index:-1}
.worldStop{width:24%;min-width:0;display:grid;place-items:center}
.worldStop:nth-child(even){transform:translateY(.45em)}
#app #ui .stopBtn{display:flex;flex-direction:column;align-items:center;width:100%;margin:0;min-height:0;padding:0 .15em .25em;background:#142b447d;border:1px solid #d5faff9c;border-radius:.65em;box-shadow:0 2px 4px #0e223c88;color:white;font-size:.85em;white-space:normal}
.stopBubble{display:grid;place-items:center;width:2.25em;height:2.25em;border-radius:50%;margin:.15em auto .35em;background:linear-gradient(#fff196,#e18b22);color:#472b0b;border:2px solid #fff3cc;font-weight:900}
.stopName{font-weight:800;min-height:2.4em;display:grid;place-items:center}
.stopBtn small{font-size:.77em;color:#fff4d9}
#app #ui .stopBtn.active{border:2px solid #ffe15f;background:#0a6b80de}
#app #ui .stopBtn.locked{opacity:.83;background:#253c4bbd}
.stopBtn.locked .stopBubble{background:#556779;color:white;border-color:#a6bbc9}
.lockedBiome::before{background:linear-gradient(#09192bbf,#12263b60)}
'''
 old='1.8.17'.encode('utf-16le');new=VERSION.encode('utf-16le')
 assert manifest.count(old)==1, 'Android versionName not found'
 manifest=manifest.replace(old,new,1)
 assert struct.unpack_from('<I',manifest,0x7d8)[0]==139
 struct.pack_into('<I',manifest,0x7d8,140)
 return {'assets/world.js':enc(w.encode()),'assets/draw.js':enc(d.encode()),'assets/ui.js':enc(u.encode()),'assets/campaign.js':enc(c.encode()),'assets/land.css':enc(css.encode()),'AndroidManifest.xml':enc(manifest)}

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
