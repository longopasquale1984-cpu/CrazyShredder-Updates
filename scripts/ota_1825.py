#!/usr/bin/env python3
"""1.8.25: straight world road and aligned stage and level paths. Retain the 1.8.24 native APK."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of,rebuild
from ota_1821 import CERT_SHA,enc

VERSION='1.8.25'
DIR=Path(__file__).parent/'map22'
LINEAR=DIR.with_name('map25')

def picture(filename):
 data=(DIR/filename).read_bytes()
 assert data[:4]==b'RIFF' and data[8:12]==b'WEBP'
 return 'data:image/webp;base64,'+base64.b64encode(data).decode('ascii')

def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  w=z.read('assets/world.js').decode()
  d=z.read('assets/draw.js').decode()
  store=z.read('assets/store.js').decode()
  ui=z.read('assets/ui.js').decode('utf-8')
  campaign=z.read('assets/campaign.js').decode('utf-8')
  progression=z.read('assets/progression.js').decode('utf-8')
  other={k:z.read('assets/'+k).decode() for k in ['land.css','savana.js','debris.js','penguin.js','site.js','dolce.js','mare.js']}
  manifest=bytearray(z.read('AndroidManifest.xml'))
 assert 'map21Surface' in campaign and 'exitGameNow()' in ui and 'csAtlas' in ui
 marker='\n;(function(){\n/* Crazy Shredder: one continuous track'
 assert ui.count(marker)==1 and ui.endswith('\n})();\n')
 ui=ui.split(marker)[0]
 assert 'csAtlas' not in ui and 'exitGameNow()' in ui
 db=json.loads(progression.split('const CampaignMap=',1)[1].split(';\n',1)[0])
 names=json.loads((DIR/'names.json').read_text(encoding='utf-8'))
 assert len(names)==len(db['artIds'])==1000
 assert len(db['biomeNames'])==30 and len(db['stageBiome'])==len(db['stageNames'])==100
 data=dict(atlas=picture('atlas.webp'),truck=picture('truck.webp'),names=names,
           css=(LINEAR/'tour.css').read_text(encoding='utf-8'))
 bridge=(DIR.with_name('map23')/'android.js').read_text(encoding='utf-8')
 assert bridge.count('/*DATA*/null')==1
 ui+='\n;(function(){\n'+(LINEAR/'tour.js').read_text(encoding='utf-8')+'\n'
 ui+=bridge.replace('/*DATA*/null',json.dumps(data,ensure_ascii=False,separators=(',',':')))+'\n})();\n'
 old='1.8.24'.encode('utf-16le')
 assert manifest.count(old)==1 and struct.unpack_from('<I',manifest,0x7d8)[0]==146
 manifest=manifest.replace(old,VERSION.encode('utf-16le'),1)
 struct.pack_into('<I',manifest,0x7d8,147)
 def change(text,old,new):
  assert text.count(old)==1,old
  return text.replace(old,new)
 w=change(w,'const fit=lo*1.2;', 'const fit=Math.min(lo*1.56,209/stage.h);')
 w=change(w,'if(resume&&!g.enlarged1824)','if(resume&&!g.enlarged1825)')
 w=change(w,'const oldFit=g.centered1818?', 'const oldFit=g.enlarged1824?lo*1.2:g.centered1818?')
 w=change(w,'g.enlarged1824=g.centered1818=true;', 'g.enlarged1825=g.enlarged1824=g.centered1818=true;')
 store=change(store,'return .96*(stage.link||76)','return 1.32*(stage.link||76)')
 d=change(d,'c.scale(1.04,1.04)','c.scale(.76,.76)')
 d=change(d,'motorSpace();paintMotor();','line(54,-55,50,-30,12,"#132944");line(54,-55,50,-30,6,"#91aec4");motorSpace();paintMotor();')
 d=change(d,'c.translate(46,-90)','c.translate(32,-61)')
 d=change(d,'const k=1;c.scale(k,k)','const k=.68;c.scale(k,k)')
 other['land.css']+='''
#app #ui .controls+.dock{transform:scale(.84);transform-origin:right center}
 #app #ui .controls #inRunShop{transform:scale(.85)}
 @media(max-height:320px){#app #ui .controls+.dock{transform:scale(.92)}}'''
 def edit(k,*pairs):
  for a,b in pairs:other[k+'.js']=change(other[k+'.js'],a,b)
 edit('savana',('[78,78,91,57][row]','[55,55,64,40][row]'))
 edit('debris',('return 1+.015*(rankOf(17)||0)','return .76*(1+.015*(rankOf(17)||0))'))
 edit('penguin',('iceY=-48','iceY=-36'),('dir*18.2,y=iceY+12.6','dir*13.65,y=iceY+9.45'),('dir*1.4,1.4','dir*1.05,1.05'))
 edit('site',('k=84/(img','k=63/(img'),('y=-84+(i','y=-63+(i'),('i===15?38:low?57:84','i===15?29:low?43:63'),('i,x,0,103,','i,x,0,78,'))
 edit('dolce',('R=.36,X=p.x','R=.27,X=p.x'),('face?-.835:.835,.835','face?-.63:.63,.63'))
 edit('mare',('octopus,-57,-60,115,115','octopus,-43,-45,86,86'),('sx=x-39,sy=y+1','sx=x-29,sy=y+1'),('whale,-68,-72,135,135','whale,-51,-54,101,101'),('mx=x-43,my=y+3','mx=x-32,my=y+3'))
 patch={'assets/'+k:enc(v.encode()) for k,v in other.items()}
 return {**patch,'assets/world.js':enc(w.encode()),'assets/draw.js':enc(d.encode()),'assets/store.js':enc(store.encode()),'assets/ui.js':enc(ui.encode()),'AndroidManifest.xml':enc(manifest)}

def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.24'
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
