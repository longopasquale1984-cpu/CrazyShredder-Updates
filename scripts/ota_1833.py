#!/usr/bin/env python3
"""1.8.33: Standard. Retain the 1.8.32 native APK."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of
from clean33 import rebuild
from ota_1821 import CERT_SHA,enc

VERSION='1.8.33'
DIR=Path(__file__).parent/'map22'
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  js={n[7:]:z.read(n).decode() for n in z.namelist() if n.startswith('assets/') and n.endswith('.js')}
  manifest=bytearray(z.read('AndroidManifest.xml'))
 old='1.8.32'.encode('utf-16le')
 assert manifest.count(old)==1 and struct.unpack_from('<I',manifest,0x7d8)[0]==154
 manifest=manifest.replace(old,VERSION.encode('utf-16le'),1)
 struct.pack_into('<I',manifest,0x7d8,155)
 def change(text,a,b):
  assert text.count(a)==1,a
  return text.replace(a,b)
 out={}
 def put(n,s):out['assets/'+n]=enc(s.encode());js[n]=s
 s=js['store.js']
 lab=s[s.index('let labBackup'):s.index('function linkSize')].replace('210 modelli e ','')
 maps=s[s.index('// Display catalog'):s.index('// Fixed-length two-link')]
 print('MAP',len(maps.splitlines()),maps[-85:])
 put('store.js',(DIR.parent/'base33.js').read_text()+'\n'+lab)
 put('workshop.js',(DIR.parent/'art33.js').read_text())
 r=js['rewards.js']
 put('rewards.js',r[:r.index('const specialNames')]+ 'const exclusive=[];\n'+r[r.index('function localDay'):])
 d=js['draw.js']
 d=change(d,'if(S.diesel30&&dieselSolve30())return;', 'if(arm.length!==segments()+1)arm=Array.from({length:segments()+1},()=>({x:54,y:-55}));')
 d=change(d,'if(dieselDrive30())return;', '')
 d=change(d,'linkSize()*(S.diesel30?.8:1)','linkSize()')
 d=change(d,'return finishes[currentPart(0).f]',"return ['#ff9b24','#ffe1a0','#903710']")
 put('draw.js',d)
 put('places.js',js['places.js'].replace('Store · Diesel 01','Store'))
 put('world.js',js['world.js'].replace('stage.link=82;', 'stage.link=linkSize();').replace('g.link=82;', 'g.link=linkSize();'))
 out['AndroidManifest.xml']=enc(manifest)
 import subprocess,tempfile
 for n in out:
  if n.endswith('.js'):subprocess.run(['node','--check'],input=js[n[7:]].encode(),check=True)
 with tempfile.TemporaryDirectory() as t,zipfile.ZipFile(io.BytesIO(base)) as z:
  z.extractall(t,[n for n in z.namelist() if n.startswith('assets/')])
  root=Path(t)/'assets'
  for n in out:
   if n.endswith('.js'):(root/n[7:]).write_text(js[n[7:]])
  h=root/'index.html'
  h.write_text('<script>window.addEventListener("error",e=>{if(e.message)document.documentElement.dataset.failure=e.message+" "+e.filename+":"+e.lineno})</script>'+h.read_text()+"""<script>
 setTimeout(()=>{try{
 const before=S.u[0];S.u[0]=0;S.rent={};
 if(catalog.some(a=>a.length!==1)||segments()!==2||linkSize()!==64)throw Error('catalog');
 primeGear();S.u[0]=1;if(segments()!==3)throw Error('segments');S.u[0]=before;
 if(!stage)throw Error('stage missing');
 home();mode='game';g.phase='run';g.engine=true;S.u[0]=0;
 for(const rank of [0,1,3]){
  S.u[0]=rank;resetArm();
  for(const dist of [32,80,500]){
   g.x=54+dist;g.y=-55;solve();machine();
   if(arm.length!==rank+3||Math.abs(g.x-54-Math.min(dist,64*(rank+2)))>.01)throw Error('reach');
  }
 }
 document.documentElement.dataset.result='passed-game';
 mode='intro';
 }catch(e){document.documentElement.dataset.failtest=e.stack.slice(0,200)}},2200)
 </script>""")
  res=subprocess.run(['google-chrome','--headless','--disable-gpu','--allow-file-access-from-files','--virtual-time-budget=3000','--dump-dom',h.as_uri()],capture_output=True,timeout=45)
  print('BROWSER',res.stdout.decode()[:570])
  assert 'data-result="passed-game"' in res.stdout.decode() and 'data-failure=' not in res.stdout.decode()[:500]
 return out

def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.32'
 assert hashlib.sha256(base).hexdigest()==cfg['base_sha256']
 cert,pub=existing_cert_pub(base)
 assert hashlib.sha256(cert).hexdigest()==CERT_SHA
 dummy=block(bytes(32),cert,pub,bytes(512))
 patch={'files':assets(base),'sig_zlib_b64':base64.b64encode(zlib.compress(dummy,9)).decode()}
 candidate=rebuild(base,patch);digest=digest_of(candidate,len(dummy))
 print('V2_CONTENT_DIGEST_SHA256='+digest.hex(),flush=True)
 if cfg.get('phase')=='prepare':
  print('Prepared: awaiting original signing key offline',flush=True)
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
