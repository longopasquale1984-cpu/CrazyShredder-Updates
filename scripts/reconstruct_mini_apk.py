#!/usr/bin/env python3
"""Rebuild a pre-signed Android APK from a prior release and small edits.
The embedded Android v2 signing block is public signature material; no private key is stored.
"""
import argparse,base64,hashlib,json,struct,zipfile,zlib,io
from pathlib import Path

def decomp64(s):return zlib.decompress(base64.b64decode(s))
def compressed_raw(data):
 c=zlib.compressobj(5,zlib.DEFLATED,-15)
 return c.compress(data)+c.flush()
def raw_data(apk,info):
 q=info.header_offset
 assert apk[q:q+4]==b'PK\x03\x04'
 n,x=struct.unpack_from('<HH',apk,q+26)
 return apk[q+30+n+x:q+30+n+x+info.compress_size]
def timestamp(info):
 y,m,d,h,mi,s=info.date_time
 return (((y-1980)<<9)|(m<<5)|d)&65535,((h<<11)|(mi<<5)|(s//2))&65535

def rebuild(base,patch):
 entries={}
 for name,edit in patch['files'].items():
  entries[name]=decomp64(edit['zlib_b64']) if 'zlib_b64' in edit else edit
 sig=decomp64(patch['sig_zlib_b64'])
 assert sig[-16:]==b'APK Sig Block 42'
 local=bytearray();central=bytearray();modified=[]
 with zipfile.ZipFile(io.BytesIO(base)) as z:
  for info in z.infolist():
   name=info.filename;edit=entries.get(name)
   if edit is None:
    payload=raw_data(base,info);cs=info.compress_size;us=info.file_size;crc=info.CRC
   else:
    if isinstance(edit,dict):
     new=z.read(name).decode('utf-8')
     for r in edit['replace']:
      assert new.count(r['from'])==1,(name,'patch did not match')
      new=new.replace(r['from'],r['to'],1)
     content=new.encode('utf-8')
    else:content=edit
    assert content!=z.read(name)
    payload=compressed_raw(content) if info.compress_type==zipfile.ZIP_DEFLATED else content
    cs=len(payload);us=len(content);crc=zlib.crc32(content);modified.append(name)
   filename=name.encode('utf-8');offset=len(local)
   extra=b''
   if info.compress_type==zipfile.ZIP_STORED:
    padding=(-(offset+30+len(filename)+4))%4
    extra=struct.pack('<HH',0xcafe,padding)+bytes(padding)
   date,time=timestamp(info)
   local.extend(struct.pack('<IHHHHHIIIHH',0x04034b50,20,0,info.compress_type,time,date,crc,cs,us,len(filename),len(extra)))
   local.extend(filename);local.extend(extra);local.extend(payload)
   central.extend(struct.pack('<IHHHHHHIIIHHHHHII',0x02014b50,(3<<8)|20,20,0,info.compress_type,time,date,crc,cs,us,len(filename),len(extra),0,0,info.internal_attr,info.external_attr or 0x01800000,offset))
   central.extend(filename);central.extend(extra)
  assert set(modified)==set(entries),(modified,list(entries))
  count=len(z.infolist());start=len(local)
  out=local+sig+central
  out.extend(struct.pack('<IHHHHIIH',0x06054b50,0,0,count,count,len(central),start+len(sig),0))
  return bytes(out)

if __name__=='__main__':
 p=argparse.ArgumentParser()
 for name in ('base','patch','out','base_sha','out_sha'):p.add_argument(name)
 args=p.parse_args()
 a=Path(args.base).read_bytes()
 assert hashlib.sha256(a).hexdigest()==args.base_sha,'wrong base APK'
 patch=json.loads(Path(args.patch).read_text());assert patch['format']=='CSMINI1'
 out=rebuild(a,patch)
 assert hashlib.sha256(out).hexdigest()==args.out_sha,'rebuild did not match signed target'
 with zipfile.ZipFile(io.BytesIO(out)) as z:assert z.testzip() is None
 Path(args.out).write_bytes(out)
 print('Pre-signed APK reconstructed and verified:',len(out),args.out_sha)
