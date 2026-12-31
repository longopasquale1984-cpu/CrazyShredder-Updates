#!/usr/bin/env python3
import argparse,base64,hashlib,struct,zlib
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument("base");p.add_argument("patch");p.add_argument("out");p.add_argument("base_sha256");p.add_argument("out_sha256")
o=p.parse_args()
a=Path(o.base).read_bytes()
assert hashlib.sha256(a).hexdigest()==o.base_sha256, "Base APK fingerprint does not match"
data=zlib.decompress(base64.b64decode(Path(o.patch).read_text().strip()))
assert data[:8]==b"CSDELTA1", "Invalid patch format"
n=struct.unpack_from(">I",data,8)[0];pos=12;out=bytearray()
for _ in range(n):
 kind=data[pos];pos+=1
 if kind==0:
  start,length=struct.unpack_from(">II",data,pos);pos+=8
  assert start+length<=len(a),"Bad copy range";out.extend(a[start:start+length])
 elif kind==1:
  length=struct.unpack_from(">I",data,pos)[0];pos+=4
  assert pos+length<=len(data),"Bad data range";out.extend(data[pos:pos+length]);pos+=length
 else:raise ValueError("Bad opcode")
assert pos==len(data),"Trailing patch bytes"
assert hashlib.sha256(out).hexdigest()==o.out_sha256,"APK hash mismatch"
Path(o.out).write_bytes(out)
print("Reconstruction verified",len(out),o.out_sha256)
