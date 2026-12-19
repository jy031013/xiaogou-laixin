#!/usr/bin/env bash
# 小狗来信：构建当前 Mac 的私用版本。
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "${1:-}" == "--rebuild-assets" && $# == 1 ]]; then
  python3 tools/build_line_dog_sources.py
  python3 tools/build_sprites.py
elif [[ $# != 0 ]]; then
  echo "用法：scripts/setup.sh [--rebuild-assets]" >&2
  exit 2
fi
bash scripts/build_private_mac.sh
