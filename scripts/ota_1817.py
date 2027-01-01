#!/usr/bin/env python3
"""Two-pass signing bridge for v1.8.17. Only public signature material is stored on GitHub."""
import base64, hashlib, io, json, struct, sys, zipfile, zlib
from pathlib import Path
from reconstruct_mini_apk import rebuild
ALG=0x0103; ID=0x7109871a; MAGIC=b'APK Sig Block 42'
u32=lambda x:struct.pack('<I',x)
u64=lambda x:struct.pack('<Q',x)
lp=lambda x:u32(len(x))+x
def mod(s,old,new,name):
 assert s.count(old)==1,(name,'patch mismatch',old[:80],s.count(old))
 return s.replace(old,new,1)
def assets(base):
 files={}
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  w=z.read('assets/world.js').decode('utf-8')
  d=z.read('assets/draw.js').decode('utf-8')
  u=z.read('assets/ui.js').decode('utf-8')
  a=bytearray(z.read('AndroidManifest.xml'))
 w=mod(w,"const mats=['Legno','Mattoni','Cemento','Ferro','Acciaio','Oro','Smeraldo','Diamante'],hard=[1,2,3,5,8,4,6,10],val=","const mats=['Legno','Mattoni','Cemento','Ferro','Acciaio','Oro','Smeraldo','Diamante'],hard=[1,1,1,1,1,1,1,1],oldMaterialHard=[1,2,3,5,8,4,6,10],val=",'world mats')
 w=mod(w,"let r=seed(n),diff=min(1,Math.log10(n)/6),bonus=","let r=seed(n),diff=biomeProgress(n),bonus=",'world difficulty')
 w=mod(w,"  const originalLeft=stage.left,fit=Math.min(190/stage.w,215/stage.h);\n  const targetLeft=135;","  // Two short segments at base rank. Bring the object to the blade, not vice versa.\n  const originalLeft=stage.left,progress=biomeProgress(S.lvl);\n  const fit=Math.min(1,(117+15*progress)/stage.w,(128+20*progress)/stage.h);\n  const targetLeft=103;",'world fit')
 w=mod(w,"  stage.link=148;","  stage.link=82; // Always two 82-unit segments at rank zero (no forced extension).",'world arm')
 w=mod(w," if(resume){\n  if(g.link&&g.fixed184)stage.link=Math.max(148,g.link);\n  else if(g.revision<5||!g.revision){g.legacyArm=true;stage.link=76}\n }"," if(resume){\n  // Older saves from 1.8.16 had stretched 148-unit links; never restore that length.\n  g.link=82;g.legacyArm=false;\n  const dist=hyp(g.x-54,g.y+55),maxDist=82*(2+rankOf(0))-2;\n  if(dist>maxDist){g.x=54+(g.x-54)*maxDist/dist;g.y=-55+(g.y+55)*maxDist/dist}\n }",'world resume')
 w=mod(w," stage.hp.set(restored);delete g.data}"," stage.hp.set(restored);\n // Migrate old partially damaged figures from pigment hardness to uniform durability.\n if(!g.uniformDurability){\n  for(let i=0;i<stage.hp.length;i++)if(stage.hp[i]){\n   const oldMax=20*(oldMaterialHard[stage.mat[i]]||1);\n   stage.hp[i]=Math.max(1,Math.min(20,Math.ceil(20*stage.hp[i]/oldMax)));\n  }\n  g.uniformDurability=true;\n }\n delete g.data}",'world migrate')
 w=mod(w,"function resistance(n){\n const biome=CampaignMap.biomeAt(n),start=CampaignMap.stageBiome.indexOf(biome)*10+1;\n const progress=Math.sqrt(Math.max(0,n-start));\n return (1+.35*progress)*(n%10===0?1.20:1)\n}","function biomeProgress(n){\n const biome=CampaignMap.biomeAt(n),start=CampaignMap.stageBiome.indexOf(biome)*10+1;\n const count=CampaignMap.biomeCounts[biome-1]||30;\n return Math.max(0,Math.min(1,(n-start)/Math.max(1,count-1)));\n}\nfunction resistance(n){\n // Pigment/material never alters hardness. Difficulty rises only inside this biome.\n const progress=biomeProgress(n);\n return (.55+.95*progress)*(n%10===0?1.12:1);\n}",'world biome')
 d=mod(d," // Screen-wide landscape layout: world remains big enough to cut, even on 2:1+ phones.\n // H is the game canvas's 400-unit virtual height, not CSS pixels. H*.00076\n // used to reduce objects to 25-35 virtual pixels on landscape screens.\n // Never derive zoom from the target's size or the level number.\n const zoom=clamp(H*.0025,.40,.52)\n // Keep engine and blade clear of the left HUD and sculpture clear of right HUD.\n const camera={level:a,screenH:H,width:box.width,height:box.height,floor:H-32*zoom-1,zoom,x:-120}"," // Stable panoramic scale, independent of which demolition is loaded.\n const zoom=clamp(H*.0025,.40,.52);\n // Move the entire engine/conveyor/sculpture cluster left of center.\n const camera={level:a,screenH:H,width:box.width,height:box.height,floor:H-32*zoom-1,zoom,x:-48}",'draw camera')
 u=mod(u,"function start(){if(S.run)return;activate();g=fresh();prepareTank();g.link=stage.link;","function start(){if(S.run)return;activate();g=fresh();\n if(S.lastFullStartLevel!==S.lvl){\n  S.nextFill=S.lvl;S.litres=tankSize();S.oil=1;S.lastFullStartLevel=S.lvl;\n }\n prepareTank();g.link=stage.link;",'ui fuel')
 for old,new in [
  ('Tutti i gradi restano tuoi, anche cambiando area.','I modelli acquistati restano nel garage. I livelli dei potenziamenti si azzerano entrando in un nuovo bioma e ritornano se lo rivisiti.'),
  ('La resistenza aumenta nei 1.000 livelli, con un ulteriore 32% a fine area.','La durezza cresce gradualmente nei livelli di ogni bioma e riparte facile nel bioma successivo. Il colore del soggetto non cambia la durezza.'),
  ('Il termometro sale durante il taglio, più rapidamente sui materiali duri e con poco olio.','Il termometro sale durante il taglio, soprattutto quando lavori a lungo e con poco olio.'),
  ('Dal cemento in su la lama si ferma finché il taglio è completo.','Ogni parte della figura ha la stessa durezza all’interno dello stesso livello.'),
  ("+mats.map((m,i)=>row('<span style=\"color:'+colors[i]+'\">■</span> '+m,'Durezza '+hard[i])).join('')+'<p>Crazy Shredder · 1.6.3</p>'","+'<p>Crazy Shredder · Progressione per bioma</p>'")
 ]:u=mod(u,old,new,'ui instructions')
 assert a.count('1.8.16'.encode('utf-16le'))==1
 a=a.replace('1.8.16'.encode('utf-16le'),'1.8.17'.encode('utf-16le'))
 assert struct.unpack_from('<I',a,0x7d8)[0]==138
 struct.pack_into('<I',a,0x7d8,139)
 def enc(s):return {'zlib_b64':base64.b64encode(zlib.compress(s,9)).decode()}
 files['assets/world.js']=enc(w.encode());files['assets/draw.js']=enc(d.encode())
 files['assets/ui.js']=enc(u.encode());files['AndroidManifest.xml']=enc(bytes(a))
 return files
def existing_cert_pub(base):
 eof=base.rfind(b'PK\x05\x06')
 assert eof>=0
 cd=struct.unpack_from('<I',base,eof+16)[0]
 assert base[cd-16:cd]==MAGIC
 size=struct.unpack_from('<Q',base,cd-24)[0];start=cd-size-8
 assert struct.unpack_from('<Q',base,start)[0]==size
 p=start+8
 def rlp(data,p):
  length=struct.unpack_from('<I',data,p)[0];p+=4
  return data[p:p+length],p+length
 while p<cd-24:
  n=struct.unpack_from('<Q',base,p)[0];i=struct.unpack_from('<I',base,p+8)[0]
  if i==ID:
   value=base[p+12:p+8+n]
   signers,_=rlp(value,0);signer,_=rlp(signers,0)
   signed_data,s=rlp(signer,0);_,s=rlp(signer,s);pub,s=rlp(signer,s)
   _,s=rlp(signed_data,0);certs,s=rlp(signed_data,s);cert,_=rlp(certs,0)
   return cert,pub
  p+=8+n
 raise ValueError('Missing APK v2 signing data')
def signed_data(digest,cert):return lp(lp(u32(ALG)+lp(digest)))+lp(lp(cert))+lp(b'')
def block(digest,cert,pub,signature):
 assert len(digest)==32 and len(signature)==512
 signer=lp(signed_data(digest,cert))+lp(lp(u32(ALG)+lp(signature)))+lp(pub)
 signers=lp(lp(signer))
 pair=u64(4+len(signers))+u32(ID)+signers
 size=len(pair)+24
 return u64(size)+pair+u64(size)+MAGIC
def digest_of(apk,block_length):
 eof=apk.rfind(b'PK\x05\x06');assert eof>=0 and eof+22==len(apk)
 cd=struct.unpack_from('<I',apk,eof+16)[0];start=cd-block_length
 assert apk[cd-16:cd]==MAGIC
 footer=bytearray(apk[eof:]);struct.pack_into('<I',footer,16,start)
 hashes=[]
 for sec in (memoryview(apk)[:start],memoryview(apk)[cd:eof],footer):
  for i in range(0,len(sec),1024*1024):
   chunk=sec[i:i+1024*1024];hashes.append(hashlib.sha256(b'\xa5'+u32(len(chunk))+chunk).digest())
 return hashlib.sha256(b'\x5a'+u32(len(hashes))+b''.join(hashes)).digest()
def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']=='1.8.17' and cfg['base_version']=='1.8.16'
 cert,pub=existing_cert_pub(base)
 assert hashlib.sha256(cert).hexdigest()=='011dbe930a972a673ef7a45cd49f7a5cfbb5930b1b5ae98759b6a007d6d48152'
 dummy=block(bytes(32),cert,pub,bytes(512))
 files=assets(base)
 patch={'files':files,'sig_zlib_b64':base64.b64encode(zlib.compress(dummy,9)).decode()}
 candidate=rebuild(base,patch);digest=digest_of(candidate,len(dummy))
 print('V2_CONTENT_DIGEST_SHA256='+digest.hex())
 if cfg['phase']=='prepare':
  print('Awaiting external private signing, no release generated')
  return
 assert cfg['phase']=='signed'
 signature=base64.b64decode(cfg['public_signature_b64'])
 final_block=block(digest,cert,pub,signature)
 assert len(dummy)==len(final_block)
 patch['sig_zlib_b64']=base64.b64encode(zlib.compress(final_block,9)).decode()
 out=rebuild(base,patch)
 assert digest_of(out,len(final_block))==digest
 with zipfile.ZipFile(io.BytesIO(out)) as z:assert z.testzip() is None
 Path(out_path).write_bytes(out)
 print('APK_SHA256='+hashlib.sha256(out).hexdigest())
if __name__=='__main__':main(*sys.argv[1:])
