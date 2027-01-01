#!/usr/bin/env python3
"""Build Crazy Shredder 1.8.20 signed with the original certificate.
GitHub Action compiles Game.java with a native exit bridge into build1820/dex/classes.dex.
"""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of,rebuild
VERSION='1.8.20'
CERT_SHA='011dbe930a972a673ef7a45cd49f7a5cfbb5930b1b5ae98759b6a007d6d48152'
def enc(data):
 return {'zlib_b64':base64.b64encode(zlib.compress(data,9)).decode()}
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  m=bytearray(z.read('AndroidManifest.xml'))
  old='1.8.19'.encode('utf-16le');new=VERSION.encode('utf-16le')
  assert m.count(old)==1,'Android versionName missing'
  m=m.replace(old,new,1)
  assert struct.unpack_from('<I',m,0x7d8)[0]==141,'Android versionCode missing'
  struct.pack_into('<I',m,0x7d8,142)
  c=z.read('assets/campaign.js')+b'\n'+Path('scripts/map_1820.js').read_bytes()+b'\n'
  u=z.read('assets/ui.js')+b'\n'+Path('scripts/exit_1820.js').read_bytes()+b'\n'
  css=z.read('assets/land.css')+b'\n'+Path('scripts/map_1820.css').read_bytes()+b'\n'
  dex=Path('build1820/dex/classes.dex').read_bytes()
  assert dex.startswith(b'dex\n') and b'exitGame' in dex,'Native exit bridge not compiled'
  return {'AndroidManifest.xml':enc(m),'classes.dex':enc(dex),'assets/campaign.js':enc(c),'assets/ui.js':enc(u),'assets/land.css':enc(css)}
def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.19'
 assert hashlib.sha256(base).hexdigest()==cfg['base_sha256']
 cert,pub=existing_cert_pub(base)
 assert hashlib.sha256(cert).hexdigest()==CERT_SHA
 dummy=block(bytes(32),cert,pub,bytes(512))
 patch={'files':assets(base),'sig_zlib_b64':base64.b64encode(zlib.compress(dummy,9)).decode()}
 candidate=rebuild(base,patch);digest=digest_of(candidate,len(dummy))
 print('V2_CONTENT_DIGEST_SHA256='+digest.hex(),flush=True)
 if cfg.get('phase')=='prepare':
  print('Prepared: sign digest externally with the same original key',flush=True)
  return
 assert cfg['phase']=='signed'
 signature=base64.b64decode(cfg['public_signature_b64'],validate=True)
 signed=block(digest,cert,pub,signature)
 assert len(dummy)==len(signed)
 patch['sig_zlib_b64']=base64.b64encode(zlib.compress(signed,9)).decode()
 out=rebuild(base,patch)
 assert digest_of(out,len(signed))==digest
 with zipfile.ZipFile(io.BytesIO(out)) as z:assert z.testzip() is None
 Path(out_path).write_bytes(out)
 print('APK_SHA256='+hashlib.sha256(out).hexdigest(),flush=True)
if __name__=='__main__':main(*sys.argv[1:])
