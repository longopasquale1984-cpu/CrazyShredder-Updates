#!/usr/bin/env python3
"""Reconstruct a pre-signed APK from a known release and a verified binary delta."""
import argparse
import base64
import hashlib
import struct
import zlib
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument("base")
p.add_argument("patch")
p.add_argument("out")
p.add_argument("base_sha256")
p.add_argument("out_sha256")
args = p.parse_args()
base = Path(args.base).read_bytes()
if hashlib.sha256(base).hexdigest() != args.base_sha256:
    raise ValueError("Base APK SHA-256 mismatch")
payload = zlib.decompress(base64.b64decode(Path(args.patch).read_text().strip()))
if payload[:8] != b"CSDELTA1":
    raise ValueError("Unexpected patch format")
count = struct.unpack_from(">I", payload, 8)[0]
cursor = 12
output = bytearray()
for _ in range(count):
    kind = payload[cursor]
    cursor += 1
    if kind == 0:
        start, length = struct.unpack_from(">II", payload, cursor)
        cursor += 8
        if start + length > len(base):
            raise ValueError("Invalid copy range")
        output.extend(base[start:start + length])
    elif kind == 1:
        length = struct.unpack_from(">I", payload, cursor)[0]
        cursor += 4
        if cursor + length > len(payload):
            raise ValueError("Invalid literal range")
        output.extend(payload[cursor:cursor + length])
        cursor += length
    else:
        raise ValueError("Invalid delta opcode")
if cursor != len(payload):
    raise ValueError("Trailing bytes in patch")
if hashlib.sha256(output).hexdigest() != args.out_sha256:
    raise ValueError("Result APK SHA-256 mismatch")
Path(args.out).write_bytes(output)
print("Reconstructed signed APK:", len(output), "bytes")
