#!/usr/bin/env bash
set -euo pipefail
source /opt/book-marketing/deploy/.env.db   # chứa DB_PASSWORD, BACKUP_S3_URI (tùy chọn)

docker volume create mssql_data >/dev/null

if ! docker ps -a --format '{{.Names}}' | grep -qx sqlserver; then
  docker run -d --name sqlserver --restart unless-stopped \
    -e ACCEPT_EULA=Y -e MSSQL_PID=Express \
    -e MSSQL_SA_PASSWORD="$DB_PASSWORD" \
    -e MSSQL_MEMORY_LIMIT_MB=1536 \
    --memory=2g \
    -p 127.0.0.1:1433:1433 \
    -v mssql_data:/var/opt/mssql \
    mcr.microsoft.com/mssql/server:2022-latest
fi
docker start sqlserver >/dev/null 2>&1 || true

SQLCMD="docker exec sqlserver /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P $DB_PASSWORD"

for i in $(seq 1 60); do
  $SQLCMD -Q "SELECT 1" >/dev/null 2>&1 && break
  sleep 2
done
$SQLCMD -Q "SELECT 1" >/dev/null

# Tạo DB (ưu tiên collation tiếng Việt không phân biệt hoa/thường và dấu; lỗi thì dùng mặc định)
$SQLCMD -b -Q "IF DB_ID('BookMarketingDB') IS NULL CREATE DATABASE BookMarketingDB COLLATE Vietnamese_100_CI_AI;" \
  || $SQLCMD -b -Q "IF DB_ID('BookMarketingDB') IS NULL CREATE DATABASE BookMarketingDB;"

# Thư mục backup trong container
docker exec -u 0 sqlserver bash -c 'mkdir -p /var/opt/mssql/backup && chown mssql:root /var/opt/mssql/backup'
echo "DB ready"
