#!/usr/bin/env bash
set -euo pipefail
source /opt/book-marketing/deploy/.env.db
TS=$(date -u +%Y%m%d-%H%M%S)
FILE="BookMarketingDB-$TS.bak"
OUT=/opt/book-marketing-backups
mkdir -p "$OUT"

docker exec sqlserver /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P "$DB_PASSWORD" -b \
  -Q "BACKUP DATABASE BookMarketingDB TO DISK='/var/opt/mssql/backup/$FILE' WITH INIT, CHECKSUM"
docker cp "sqlserver:/var/opt/mssql/backup/$FILE" "$OUT/$FILE"
docker exec sqlserver rm -f "/var/opt/mssql/backup/$FILE"
gzip -f "$OUT/$FILE"

if [ -n "${BACKUP_S3_URI:-}" ]; then
  aws s3 cp "$OUT/$FILE.gz" "$BACKUP_S3_URI" || echo "WARN: upload S3 thất bại, giữ bản local"
fi
find "$OUT" -name '*.bak.gz' -mtime +7 -delete
echo "Backup OK: $OUT/$FILE.gz"
