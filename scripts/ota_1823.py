#!/usr/bin/env python3
"""1.8.23: straight world road and aligned stage and level paths. Retain the 1.8.22 native APK."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of,rebuild
from ota_1821 import CERT_SHA,enc

VERSION='1.8.23'
DIR=Path(__file__).parent/'map22'
LINEAR=DIR.with_name('map23')

def picture(filename):
 data=(DIR/filename).read_bytes()
 assert data[:4]==b'RIFF' and data[8:12]==b'WEBP'
 return 'data:image/webp;base64,'+base64.b64encode(data).decode('ascii')

def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  ui=z.read('assets/ui.js').decode('utf-8')
  campaign=z.read('assets/campaign.js').decode('utf-8')
  progression=z.read('assets/progression.js').decode('utf-8')
  manifest=bytearray(z.read('AndroidManifest.xml'))
 assert 'map21Surface' in campaign and 'exitGameNow()' in ui and 'csAtlas' in ui
 marker='\n;(function(){\n/* Same view for the Android WebView'
 assert ui.count(marker)==1 and ui.endswith('\n})();\n')
 ui=ui.split(marker)[0]
 assert 'csAtlas' not in ui and 'exitGameNow()' in ui
 db=json.loads(progression.split('const CampaignMap=',1)[1].split(';\n',1)[0])
 names=json.loads((DIR/'names.json').read_text(encoding='utf-8'))
 assert len(names)==len(db['artIds'])==1000
 assert len(db['biomeNames'])==30 and len(db['stageBiome'])==len(db['stageNames'])==100
 data=dict(atlas=picture('atlas.webp'),truck=picture('truck.webp'),names=names,
           css=(LINEAR/'tour.css').read_text(encoding='utf-8'))
 bridge=(LINEAR/'android.js').read_text(encoding='utf-8')
 assert bridge.count('/*DATA*/null')==1
 ui+='\n;(function(){\n'+(LINEAR/'tour.js').read_text(encoding='utf-8')+'\n'
 ui+=bridge.replace('/*DATA*/null',json.dumps(data,ensure_ascii=False,separators=(',',':')))+'\n})();\n'
 old='1.8.22'.encode('utf-16le')
 assert manifest.count(old)==1 and struct.unpack_from('<I',manifest,0x7d8)[0]==144
 manifest=manifest.replace(old,VERSION.encode('utf-16le'),1)
 struct.pack_into('<I',manifest,0x7d8,145)
 return {'assets/ui.js':enc(ui.encode()),'AndroidManifest.xml':enc(manifest)}

def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.22'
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
