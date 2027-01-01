#!/usr/bin/env python3
"""1.8.21: overhead perspective map + per-biome map; original signature through two-pass OTA."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of,rebuild
CERT_SHA='011dbe930a972a673ef7a45cd49f7a5cfbb5930b1b5ae98759b6a007d6d48152'
VERSION='1.8.21'
def enc(data):return {'zlib_b64':base64.b64encode(zlib.compress(data,9)).decode()}
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  campaign=z.read('assets/campaign.js').decode('utf-8')
  css=z.read('assets/land.css').decode('utf-8')
  manifest=bytearray(z.read('AndroidManifest.xml'))
 extjs=Path('scripts/map_1821.js').read_text(encoding='utf-8')
 extcss=Path('scripts/map_1821.css').read_text(encoding='utf-8')
 if 'map21Surface' in campaign:raise ValueError('Map already patched')
 campaign+='\n'+extjs
 css+='\n'+extcss
 old='1.8.20'.encode('utf-16le');new=VERSION.encode('utf-16le')
 assert manifest.count(old)==1,'Android versionName did not match'
 manifest=manifest.replace(old,new,1)
 assert struct.unpack_from('<I',manifest,0x7d8)[0]==142,'Android versionCode did not match'
 struct.pack_into('<I',manifest,0x7d8,143)
 return {'assets/campaign.js':enc(campaign.encode()),'assets/land.css':enc(css.encode()),'AndroidManifest.xml':enc(manifest)}
def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.20'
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
