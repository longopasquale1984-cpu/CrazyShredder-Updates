#!/usr/bin/env python3
"""1.8.34: Standard. Retain the 1.8.33 native APK."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of
from reconstruct_mini_apk import rebuild
from ota_1821 import CERT_SHA,enc

VERSION='1.8.34'
DIR=Path(__file__).parent/'map22'
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  js={n[7:]:z.read(n).decode() for n in z.namelist() if n.startswith('assets/') and n.endswith('.js')}
  manifest=bytearray(z.read('AndroidManifest.xml'))
 old='1.8.33'.encode('utf-16le')
 assert manifest.count(old)==1 and struct.unpack_from('<I',manifest,0x7d8)[0]==155
 manifest=manifest.replace(old,VERSION.encode('utf-16le'),1)
 struct.pack_into('<I',manifest,0x7d8,156)
 def change(text,a,b):
  assert text.count(a)==1,a
  return text.replace(a,b)
 out={}
 def put(n,s):out['assets/'+n]=enc(s.encode());js[n]=s
 d=js['draw.js']
 d=change(d,"floor:H-55*zoom-3","floor:H-109*zoom-3")
 d=change(d,"pavement(floor-camY,Z);","pavement(floor-camY+54*Z,Z);")
 d=change(d,"y+28*z","y-8*z")
 d=change(d,"function motorSpace(){","function motorSpace(){")
 d=change(d,"c.save();c.translate(45,0);c.scale(.76,.76);","c.save();c.translate(12,0);c.scale(.76,.76);")
 d=d[:d.index(" c.save();c.scale(1,.8);",d.index("function machine()"))]+""" shell34(endX());c.lineCap='round';
 line(22,-29,54,-55,16,'#572e1f');line(22,-29,54,-55,13,'#ed770e');line(23,-34,53,-58,2,'#ffd77c');
 """+d[d.index("const hose=makeHose()",d.index("function machine()")):]
 d=d[:d.index(' line(54,-55,50,-30')]+""" motorSpace();paintMotor();c.restore();
 """+d[d.index("if(mode==='game'&&g.penguin?.crossing)",d.index("function machine()")):]
 d=change(d,'r*1.04);c.restore();bladeSteam();','r*1.04);c.restore();axle34();bladeSteam();')
 d=change(d,'drawDebris();if(hose)drawTurbine(hose.m);motorSpace();','drawDebris();lip34();if(hose)drawTurbine(hose.m);motorSpace();')
 put('draw.js',d+'\\n'+(DIR.parent/'shell34.js').read_text())
 put('workshop.js',(DIR.parent/'art34.js').read_text())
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
 for(const rank of [0,1,3]){ S.u[4]=rank===3?10:rank;
  S.u[0]=rank;resetArm();
  for(const dist of [32,80,500]){
   g.x=54+dist;g.y=-55;solve();machine();if(arm.at(-1).x!==g.x||arm.at(-1).y!==g.y)throw Error('hub');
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
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.33'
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
