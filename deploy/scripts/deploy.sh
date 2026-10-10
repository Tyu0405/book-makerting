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
echo "DEPLOY OK: $PREV -> $(git rev-parse HEAD)"
