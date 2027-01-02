#!/usr/bin/env python3
"""1.8.26: straight world road and aligned stage and level paths. Retain the 1.8.25 native APK."""
import base64,hashlib,io,json,struct,sys,zipfile,zlib
from pathlib import Path
from ota_1817 import existing_cert_pub,block,digest_of,rebuild
from ota_1821 import CERT_SHA,enc

VERSION='1.8.26'
DIR=Path(__file__).parent/'map22'
def assets(base):
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  d=z.read('assets/draw.js').decode()
  w=z.read('assets/workshop.js').decode()
  manifest=bytearray(z.read('AndroidManifest.xml'))
 old='1.8.25'.encode('utf-16le')
 assert manifest.count(old)==1 and struct.unpack_from('<I',manifest,0x7d8)[0]==147
 manifest=manifest.replace(old,VERSION.encode('utf-16le'),1)
 struct.pack_into('<I',manifest,0x7d8,148)
 def change(text,a,b):
  assert text.count(a)==1,a
  return text.replace(a,b)
 d=d[:d.index('function beaconState()')]+"""
function beaconState(){
 if(g.phase!=='run'||surveyLocked()||g.mareMotorCold||!fuelReady())return 'red'
 if(g.startLeft>0)return 'amber'
 if(g.stalled||!g.engine)return 'red'
 if(g.motorTemp>=80)return 'amber'
 return g.engine?'green':'red'
}
function motorBeacon(){
 motorSpace();c.translate(1,-64);c.scale(89/140,65/100);
 rigLamp26(c,currentPart(0),beaconState(),clock);c.restore()
}
"""+d[d.index('// Sample the approved six-panel'):]
 d=change(d,'circle(p.x,p.y,r*.38,', 'c.save();c.translate(p.x,p.y);rigJoint26(c,currentPart(1),r,Math.atan2(arm[i+1].y-p.y,arm[i+1].x-p.x));c.restore();circle(p.x,p.y,r*.38,')
 d=change(d,'c.rotate(spin+(rubbing()?.046*Math.sin(clock*83):0))','c.rotate(spin)')
 d=change(d,'spin+=dt*surveyEase','if(!g.stalled&&!g.startLeft)spin+=dt*surveyEase')
 d=change(d,'motorUnit(ctx,o,source,t*.0025,.3,true);','motorUnit(ctx,o,source,t*.0025,.3,true);rigLamp26(ctx,o,"green",t*.001);')
 d=change(d,'fanTurn=(fanTurn+dt*fanRPM)%TAU','fanTurn+=dt*fanRPM')
 w=change(w,'else x.drawImage(slot.img,0,29,384,122)','else {rigRail26(x,o);x.drawImage(slot.img,0,29,384,122)}')
 w=change(w,'else if(o.k===0)motorUnit(x,o,p,0,.2,true);','else if(o.k===0){motorUnit(x,o,p,0,.2,true);rigLamp26(x,o,"green",0)}')
 w=change(w,'x.bezierCurveTo(...point(root+9,j+.18),...point(228,j+.29),...point(231,j+tip));',"""
  // Canvas positive angles advance clockwise. Each tooth ends at the forward cutting edge.
  switch(o.i%5){
   case 0:x.lineTo(...point(212,j+.39));break;
   case 1:x.lineTo(...point(226,j+.16));x.lineTo(...point(231,j+.53));break;
   case 2:x.quadraticCurveTo(...point(235,j+.06),...point(225,j+.56));break;
   case 3:x.lineTo(...point(root+9,j+.32));x.lineTo(...point(227,j+.42));break;
   case 4:x.lineTo(...point(213,j+.14));x.lineTo(...point(206,j+.41));break;
  }
  x.lineTo(...point(231,j+tip));""")
 w=change(w,'x.beginPath();x.moveTo(...point(230,j+tip));','''x.beginPath();x.moveTo(...point(230,j+tip));
  x.lineTo(...point(root+12,j+tip-.21));x.strokeStyle=j===0?'#ff8b21':'#f3fdff';x.lineWidth=j===0?8:3;x.stroke();
  x.beginPath();x.moveTo(...point(230,j+tip));''')
 w+='\n'+(DIR.parent/'rig26.js').read_text()
 return {'assets/workshop.js':enc(w.encode()),'assets/draw.js':enc(d.encode()),'AndroidManifest.xml':enc(manifest)}

def main(base_path,cfg_path,out_path):
 base=Path(base_path).read_bytes();cfg=json.loads(Path(cfg_path).read_text())
 assert cfg['version']==VERSION and cfg['base_version']=='1.8.25'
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
