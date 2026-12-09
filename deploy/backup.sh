#!/bin/sh
# Daily database backup, keeps the last 14. Add to the server's crontab:
#   0 2 * * *  /opt/ncsc/deploy/backup.sh >> /var/log/ncsc-backup.log 2>&1
# During the event days, run it hourly instead:  0 * * * *
set -eu
cd "$(dirname "$0")/.."
mkdir -p backups
FILE="backups/ncsc-$(date +%Y%m%d-%H%M).dump"
docker compose exec -T db pg_dump -U ncsc -d ncsc --format=custom > "$FILE"
ls -1t backups/ncsc-*.dump | tail -n +15 | xargs -r rm --
echo "$(date) backup ok: $FILE ($(du -h "$FILE" | cut -f1))"
# Restore (into an empty database):
#   docker compose exec -T db pg_restore -U ncsc -d ncsc --clean --if-exists < backups/<file>.dump
