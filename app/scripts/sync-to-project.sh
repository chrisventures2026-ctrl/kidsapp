#!/usr/bin/env bash
# Copies the app source (not node_modules/dist) into the shared project folder so work survives a session/account switch.
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
DEST="/mnt/project-files/kidsapp-main/app/"
mkdir -p "$DEST"
if command -v rsync >/dev/null; then
  rsync -a --delete --exclude node_modules --exclude dist --exclude dev-dist --exclude '.vite' "$SRC/" "$DEST"
else
  (cd "$SRC" && tar --exclude=node_modules --exclude=dist --exclude=dev-dist -cf - .) | (cd "$DEST" && tar -xf -)
fi
echo "synced $(date -u +%FT%TZ) -> $DEST"
