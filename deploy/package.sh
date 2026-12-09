#!/usr/bin/env bash
# Makes release/ncsc-<date>.tar.gz to copy to the server (no node_modules, secrets or local data).
#   ./deploy/package.sh
#   scp release/ncsc-*.tar.gz user@server:/tmp/
#   on the server:  sudo mkdir -p /opt/ncsc && sudo tar -xzf /tmp/ncsc-*.tar.gz -C /opt/ncsc
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p release
OUT="release/ncsc-$(date +%Y%m%d-%H%M).tar.gz"
# macOS tar: keep extended attributes out of the archive
export COPYFILE_DISABLE=1
tar -czf "$OUT" \
  --exclude='./node_modules' --exclude='./client/node_modules' \
  --exclude='./client/dist' --exclude='./dist-server' \
  --exclude='./.local-pg' --exclude='./backups' --exclude='./uploads' --exclude='./release' \
  --exclude='./.env' --exclude='*.db' --exclude='*.db-journal' --exclude='.DS_Store' \
  --exclude='./.vscode' --exclude='./.git' \
  .
echo "Created $OUT ($(du -h "$OUT" | cut -f1))"
