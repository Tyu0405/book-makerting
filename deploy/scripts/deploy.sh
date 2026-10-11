#!/usr/bin/env bash
set -euo pipefail
cd /opt/book-marketing
PREV=$(git rev-parse HEAD)
bash deploy/scripts/backup-db.sh || echo "WARN: backup thất bại"
git pull --ff-only
export NODE_OPTIONS=--max-old-space-size=1536

( cd backend  && npm ci && npx prisma generate && npx prisma migrate deploy && npm run build )
( cd frontend && npm ci && npm run build )

pm2 reload deploy/ecosystem.config.js --update-env
sleep 5
curl -fsS http://127.0.0.1:5000/api/health
curl -fsSI http://127.0.0.1:3000/ >/dev/null

# Xoá cache ISR của frontend sau khi deploy. Không làm bước này thì các trang
# vẫn giữ dữ liệu trước deploy cho tới hết cửa sổ revalidate (mặc định 1 giờ),
# và mọi lệnh revalidate lúc deploy (frontend đang restart) đều bị mất.
REVALIDATE_SECRET="$( { grep -E '^REVALIDATE_SECRET=' backend/.env 2>/dev/null || true; } | head -1 | cut -d= -f2-)"
REVALIDATE_TAGS='["books","categories","articles","banners","settings"]'
if [ -n "${REVALIDATE_SECRET}" ]; then
  if curl -fsS -X POST http://127.0.0.1:3000/internal/revalidate \
      -H "x-revalidate-secret: ${REVALIDATE_SECRET}" \
      -H "Content-Type: application/json" \
      -d "{\"tags\":${REVALIDATE_TAGS}}" >/dev/null; then
    echo "Cache đã làm mới: ${REVALIDATE_TAGS}"
  else
    echo "WARN: gọi revalidate thất bại (cache sẽ tự hết hạn theo revalidate window)"
  fi
else
  echo "WARN: không tìm thấy REVALIDATE_SECRET trong backend/.env, bỏ qua làm mới cache"
fi

echo "DEPLOY OK: $PREV -> $(git rev-parse HEAD)"
