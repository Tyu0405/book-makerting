#!/usr/bin/env bash
# Cập nhật stack ĐANG CHẠY BẰNG DOCKER COMPOSE.
#
# Tương đương deploy/scripts/deploy.sh nhưng cho luồng container.
# File deploy.sh cũ (PM2) vẫn giữ nguyên — dùng cho máy production hiện tại
# cho tới khi cutover xong.
#
# Dùng:
#   bash deploy/scripts/deploy-compose.sh
#
# Khác biệt so với bản PM2:
#   - migrate chạy trong container one-shot, không chạy trên host
#   - frontend được BUILD LẠI vì NEXT_PUBLIC_* nhúng lúc build
set -euo pipefail

cd "$(dirname "$0")/../.."
COMPOSE="docker compose"

echo "==> 1/4 Lấy code mới"
git pull --ff-only

echo "==> 2/4 Build image"
# Kiểm tra trước: nếu thiếu biến thì báo lỗi ngay thay vì build ra bundle sai
$COMPOSE config >/dev/null

$COMPOSE build

echo "==> 3/4 Khởi động (service migrate chạy trước backend)"
$COMPOSE up -d

echo "==> 4/4 Trạng thái"
$COMPOSE ps

echo
echo "Nếu chỉ muốn chạy migration mà không recreate service khác:"
echo "  $COMPOSE run --rm migrate"
echo
echo "Xem log:  $COMPOSE logs -f --tail=100 backend frontend nginx"
