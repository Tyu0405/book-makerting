# Backend NestJS + Prisma — multi-stage.
#
# Dùng node:22-slim (Debian) chứ KHÔNG dùng alpine: Prisma cần engine native,
# trên alpine (musl) phải khai báo binaryTargets linux-musl-openssl-3.0.x và rất
# dễ vỡ khi nâng cấp. Slim tốn thêm ~40MB nhưng đổi lấy sự ổn định.
#
# CẢNH BÁO ĐÃ TỪNG SAI: KHÔNG được đặt NODE_ENV=production ở stage cài deps.
# npm coi NODE_ENV=production là "omit devDependencies", nên `nest` (nằm trong
# devDependencies) sẽ không được cài và build chết với "sh: 1: nest: not found".
# NODE_ENV=production chỉ được đặt ở stage runtime cuối cùng.
#
# Có 3 target:
#   build   -> dùng để build
#   migrate -> có prisma CLI, cho service one-shot chạy migration
#   runtime -> image chạy thật (mặc định), chỉ production deps

FROM node:22-slim AS base
WORKDIR /app
# openssl là bắt buộc để Prisma engine chạy được
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# ---- deps: cài ĐỦ deps (dev + prod) để build được ----
# NODE_ENV=development để chắc chắn npm ci không bỏ devDependencies
FROM base AS deps
ENV NODE_ENV=development
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# ---- migrate: giữ dev deps để có prisma CLI ----
FROM deps AS migrate
COPY . .
RUN npx prisma generate
CMD ["npx", "prisma", "migrate", "deploy"]

# ---- build: biên dịch TypeScript ----
FROM deps AS build
COPY . .
RUN npx prisma generate && npm run build

# ---- runtime: chỉ production deps ----
FROM base AS runtime
ENV NODE_ENV=production

# Tạo user TRƯỚC, rồi dùng COPY --chown cho mọi thứ.
# TUYỆT ĐỐI tránh `RUN chown -R appuser /app` sau khi copy: chown đổi metadata
# nên Docker phải copy lại TOÀN BỘ /app vào một layer mới — đã đo được 384MB
# lãng phí chỉ cho một lệnh chown.
#
# NHƯNG phải chown chính thư mục /app: `COPY --chown` chỉ đổi chủ của các FILE
# được copy, còn /app do WORKDIR ở stage base tạo ra nên vẫn thuộc root. Thiếu
# bước này app sẽ chết với `EACCES: permission denied, mkdir '/app/uploads'`.
# chown trên 2 thư mục (không -R) chỉ tốn vài KB, không phải 384MB.
RUN useradd --system --uid 1001 --create-home appuser \
 && mkdir -p /app/uploads \
 && chown appuser:appuser /app /app/uploads

COPY --chown=appuser:appuser package.json package-lock.json ./
# CÀI SẠCH chỉ production deps trong chính stage này.
# - KHÔNG "copy node_modules từ build rồi npm prune": layer là additive, xoá file
#   ở layer sau không làm image nhỏ đi.
# - `npm cache clean --force` phải nằm CÙNG lệnh RUN, nếu tách ra thì cache vẫn
#   nằm lại trong layer trước (đo được 546MB cho lệnh npm ci).
RUN npm ci --omit=dev && npm cache clean --force

# Prisma Client đã sinh sẵn ở stage build, kèm engine native cho đúng base image.
# Chép đè lên bản stub cài từ registry.
COPY --chown=appuser:appuser --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --chown=appuser:appuser --from=build /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --chown=appuser:appuser --from=build /app/dist ./dist
COPY --chown=appuser:appuser --from=build /app/prisma ./prisma

USER appuser
EXPOSE 5000
# main.ts đọc HOST/PORT; trong container phải bind 0.0.0.0 chứ không phải 127.0.0.1
ENV HOST=0.0.0.0 PORT=5000
CMD ["node", "dist/main"]
