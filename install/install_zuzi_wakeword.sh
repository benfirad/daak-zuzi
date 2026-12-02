#!/usr/bin/env bash
set -euo pipefail

SRC="${1:-}"
if [ -z "$SRC" ] || [ ! -f "$SRC" ]; then
  echo "Kullanim: $0 /path/to/zuzi.tflite"
  exit 1
fi

DEST="/config/vaca/custom/openwakeword/zuzi.tflite"
cp "$SRC" "$DEST"
echo "Kopyalandi: $DEST"
docker restart daak-homeassistant >/dev/null
echo "Home Assistant yeniden baslatildi; VACA -> openwakeword_rt -> zuzi secilebilir."
