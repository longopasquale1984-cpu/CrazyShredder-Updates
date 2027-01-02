#!/usr/bin/env python3
"""1.8.32: Motor beacon. Retain the 1.8.30 native APK."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of,rebuild
from ota_1821 import CERT_SHA,enc

VERSION='1.8.32'
DIR=Path(__file__).parent/'map22'
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  store=z.read("assets/store.js").decode()
  d=z.read("assets/draw.js").decode()
  places=z.read("assets/places.js").decode()
  for i in range(30):assert z.getinfo(f'assets/thumbs/place{i}.webp').file_size>0
  manifest=bytearray(z.read('AndroidManifest.xml'))
 old='1.8.30'.encode('utf-16le')
 assert manifest.count(old)==1 and struct.unpack_from('<I',manifest,0x7d8)[0]==152
 manifest=manifest.replace(old,VERSION.encode('utf-16le'),1)
 struct.pack_into('<I',manifest,0x7d8,154)
 def change(text,a,b):
  assert text.count(a)==1,a
  return text.replace(a,b)
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  w=z.read("assets/workshop.js").decode()
  world=z.read("assets/world.js").decode()
  for line in world.splitlines():
   if 'stalled' in line or 'startLeft' in line or 'motorTemp>' in line:print(line[:260])
 d=change(d,""" if(g.stalled||!g.engine)return 'red'
 if(g.motorTemp>=80)return 'amber'
 return g.engine?'green':'red'""",""" if(g.stalled&&g.motorTemp>60)return 'red'
 return g.engine&&!g.stalled?'amber':'green'""")
 w=change(w,"amber:'#ff9400'","amber:'#ffda00'")
 w=change(w,"const phase=(time*(state==='red'?1.65:state==='amber'?1.25:.72)+id*.13)%1;","if(state!=='amber')time=0; const phase=state==='amber'?(time*1.35+id*.13)%1:0;")
 start=store.index('function dieselPose30(')
 assert 'function dieselTest28()' in store and 'const dieselImage29=' in store
 store=store[:start]+(DIR.parent/'rig32.js').read_text()
 store+='\n'+(DIR.parent/'drive32.js').read_text()
 d=change(d,'L=linkSize(),total=', 'L=linkSize()*(S.diesel30?.8:1),total=')
 return {'assets/workshop.js':enc(w.encode()),'assets/draw.js':enc(d.encode()),'assets/store.js':enc(store.encode()),'AndroidManifest.xml':enc(manifest)}

def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.30'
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
