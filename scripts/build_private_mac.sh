#!/usr/bin/env bash
# Build this private edition with Command Line Tools, without SwiftPM's manifest loader.
set -euo pipefail
cd "$(dirname "$0")/.."
PRIVATE_BUILD="$PWD/build/private-mac"
mkdir -p "$PRIVATE_BUILD"

# A CLT upgrade can leave two identical SwiftBridging declarations behind. Hide only the
# obsolete copy for this compiler invocation; never edit the system installation.
python3 - "$PRIVATE_BUILD" <<'PY'
import json, subprocess, sys
from pathlib import Path
out = Path(sys.argv[1])
include = Path(subprocess.check_output(['xcrun', '--find', 'swiftc'], text=True).strip()).parent.parent / 'include/swift'
old, new = include / 'module.modulemap', include / 'bridging.modulemap'
roots = []
if old.exists() and new.exists():
    a, b = old.read_text(), new.read_text()
    if 'module SwiftBridging' in a and 'module SwiftBridging' in b and a[a.index('module SwiftBridging'):].strip() == b[b.index('module SwiftBridging'):].strip():
        empty = out / 'legacy.modulemap'
        empty.write_text('// Duplicate legacy module hidden for this build only.\n')
        roots.append({'type': 'file', 'name': str(old), 'external-contents': str(empty)})
(out / 'overlay.json').write_text(json.dumps({'version': 0, 'roots': roots}))
PY

PRIVATE_TARGET="$(uname -m)-apple-macos14.0"
PRIVATE_FLAGS=(-swift-version 5 -target "$PRIVATE_TARGET" -whole-module-optimization
  -vfsoverlay "$PRIVATE_BUILD/overlay.json" -Xcc -ivfsoverlay -Xcc "$PRIVATE_BUILD/overlay.json"
  -module-cache-path "$PRIVATE_BUILD/cache")
swiftc "${PRIVATE_FLAGS[@]}" -parse-as-library -emit-library -static -emit-module -module-name LuluCore \
  Sources/LuluCore/*.swift -o "$PRIVATE_BUILD/libLuluCore.a"
swiftc "${PRIVATE_FLAGS[@]}" -parse-as-library -emit-library -static -emit-module -module-name LuluSync \
  -I "$PRIVATE_BUILD" -L "$PRIVATE_BUILD" -lLuluCore Sources/LuluSync/*.swift -o "$PRIVATE_BUILD/libLuluSync.a"
swiftc "${PRIVATE_FLAGS[@]}" -I "$PRIVATE_BUILD" -L "$PRIVATE_BUILD" -lLuluSync -lLuluCore \
  Sources/LuluPet/*.swift -o "$PRIVATE_BUILD/LuluPet"
LULUPET_BIN="$PRIVATE_BUILD/LuluPet" bash scripts/build_app.sh
