#!/usr/bin/env python3
"""Build an unsigned APK from a signed release and an asset patch.

The private signing key is never part of this script, the patch or the repo.
The GitHub workflow signs the result using encrypted Actions Secrets.
"""
import base64, hashlib, json, struct, sys, zipfile, zlib
from pathlib import Path

def sha(path):
    h=hashlib.sha256()
    with open(path,'rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):
            h.update(chunk)
    return h.hexdigest()

def main(base, patch_path, out, config_path):
    cfg=json.loads(Path(config_path).read_text())
    if sha(base)!=cfg['base_sha256']:
        raise ValueError('Base APK fingerprint does not match')
    patch=json.loads(Path(patch_path).read_text())
    if patch.get('format')!='CSUNSIGNED1':
        raise ValueError('Bad patch format')
    changes={}
    for name,obj in patch['files'].items():
        if not name.startswith('assets/') or '..' in Path(name).parts or '\\' in name:
            raise ValueError('Unsafe asset name '+name)
        value=zlib.decompress(base64.b64decode(obj['zlib_b64'],validate=True))
        if not value or len(value)>8*1024*1024:
            raise ValueError('Invalid asset size '+name)
        changes[name]=value

    with zipfile.ZipFile(base) as src,zipfile.ZipFile(out,'w',allowZip64=False) as dst:
        manifest=src.read('AndroidManifest.xml')
        old=cfg['base_version'].encode('utf-16le')
        new=cfg['version'].encode('utf-16le')
        if len(old)!=len(new) or manifest.count(old)!=1:
            raise ValueError('Cannot safely patch Android versionName')
        data=bytearray(manifest.replace(old,new,1))
        offset=0x7d8
        if len(data)<offset+4 or struct.unpack_from('<I',data,offset)[0]!=int(cfg['base_code']):
            raise ValueError('Cannot safely patch Android versionCode')
        struct.pack_into('<I',data,offset,int(cfg['version_code']))
        changes['AndroidManifest.xml']=bytes(data)
        existing={i.filename for i in src.infolist()}
        if set(changes)-existing:
            raise ValueError('Patch references nonexistent APK entries')
        for info in src.infolist():
            oldvalue=src.read(info.filename)
            data=changes.get(info.filename,oldvalue)
            if info.filename in changes and data==oldvalue:
                raise ValueError('Unchanged patch entry '+info.filename)
            dst.writestr(info,data,compress_type=info.compress_type,compresslevel=5)

    with zipfile.ZipFile(out) as z:
        if z.testzip() is not None:
            raise ValueError('APK ZIP invalid')
    print('Unsigned update ready:', cfg['version'],len(changes),'changed files')

if __name__=='__main__':
    if len(sys.argv)!=5: raise SystemExit('Usage: build_unsigned_update.py base.apk patch.json unsigned.apk release.json')
    main(*sys.argv[1:])
