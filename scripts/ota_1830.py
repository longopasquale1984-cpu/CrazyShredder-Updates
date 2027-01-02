#!/usr/bin/env python3
"""1.8.30: straight world road and aligned stage and level paths. Retain the 1.8.29 native APK."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of,rebuild
from ota_1821 import CERT_SHA,enc

VERSION='1.8.30'
DIR=Path(__file__).parent/'map22'
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  store=z.read("assets/store.js").decode()
  d=z.read("assets/draw.js").decode()
  places=z.read("assets/places.js").decode()
  for i in range(30):assert z.getinfo(f'assets/thumbs/place{i}.webp').file_size>0
  manifest=bytearray(z.read('AndroidManifest.xml'))
 old='1.8.29'.encode('utf-16le')
 assert manifest.count(old)==1 and struct.unpack_from('<I',manifest,0x7d8)[0]==151
 manifest=manifest.replace(old,VERSION.encode('utf-16le'),1)
 struct.pack_into('<I',manifest,0x7d8,152)
 def change(text,a,b):
  assert text.count(a)==1,a
  return text.replace(a,b)
 start=store.index('const showroom27=(()=>{')
 assert 'function dieselTest28()' in store and 'const dieselImage29=' in store
 store=store[:start]+(DIR.parent/'rig30.js').read_text()
 store+='\n'+(DIR.parent/'drive30.js').read_text()
 d=change(d,'function machine(){','function machine(){if(dieselDrive30())return;')
 d=change(d,' const n=arm.length-1,L=linkSize(),dx=g.x-54',' if(S.diesel30&&dieselSolve30())return;\n const n=arm.length-1,L=linkSize(),dx=g.x-54')
 return {'assets/draw.js':enc(d.encode()),'assets/store.js':enc(store.encode()),'assets/places.js':enc(places.encode()),'AndroidManifest.xml':enc(manifest)}

def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.29'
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
