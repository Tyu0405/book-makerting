# Chuyển sang EC2 mới bằng Docker — runbook

Mục tiêu: dựng lại toàn bộ stack trên một máy trắng, chỉ bằng `git clone` + `docker compose up`.

---

## 1. Cái gì đã nằm trong compose, cái gì không

**Trong compose:** `nginx`, `certbot`, `frontend`, `backend`, `migrate`, `db-init`, `db`

**Ngoài compose — PHẢI làm tay trên EC2 mới:**

| # | Việc | Ai làm |
|---|---|---|
| 1 | Tạo instance EC2, **gắn IAM instance role có quyền S3** | bạn (AWS Console) |
| 2 | Security Group: mở 80, 443 (và UDP 41641 nếu muốn Tailscale direct) | bạn |
| 3 | DNS: trỏ `A` record về IP mới — **phải xong TRƯỚC khi xin cert** | bạn |
| 4 | Copy 3 file secret: `backend/.env`, `frontend/.env.production`, `deploy/.env.db` + `.env` gốc | bạn |
| 5 | Cấp cert Let's Encrypt | compose |
| 6 | `tailscale up` + xoá node cũ khỏi tailnet | bạn |
| 7 | Cron backup DB | bạn |

Nói thẳng: compose chỉ làm gọn **tầng ứng dụng**. Tầng hạ tầng (IAM, SG, DNS) vẫn là checklist tay — không có cách nào tránh.

---

## 2. Chuẩn bị trên máy mới

```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2 git awscli
sudo usermod -aG docker ubuntu      # rồi logout/login lại
docker compose version              # phải >= 2.24 (cần tag !override)
```

Nếu `docker compose` báo `unknown command`: thiếu gói `docker-compose-v2`. (Máy production hiện tại từng bị đúng lỗi này.)

---

## 3. Lấy code và secrets

```bash
sudo mkdir -p /opt/book-marketing && sudo chown ubuntu:ubuntu /opt/book-marketing
git clone <repo-url> /opt/book-marketing
cd /opt/book-marketing

# 3 file secret KHÔNG nằm trong git — copy từ máy cũ sang:
#   backend/.env
#   frontend/.env.production
#   deploy/.env.db

# File .env gốc cho compose (chứa DB_PASSWORD + các NEXT_PUBLIC_* để build frontend)
cp deploy/.env.compose.example .env
#  => điền DB_PASSWORD và 4 biến NEXT_PUBLIC_ (chép từ frontend/.env.production)
```

> **Bẫy:** `NEXT_PUBLIC_*` được Next.js nhúng vào bundle **lúc build**. Sai ở đây thì
> canonical/sitemap/OG sẽ phát ra URL cũ dù container chạy đúng — lỗi rất khó thấy.
> Đổi domain hoặc đổi server ⇒ **phải build lại image frontend**, không phải restart.

---

## 4. Database

### Trường hợp A — máy trắng, dữ liệu mới

Không cần làm gì thủ công: service **`db-init`** tự tạo database với đúng collation
`Vietnamese_100_CI_AI` (khớp máy production), rồi **`migrate`** chạy `prisma migrate deploy`.

Thứ tự được compose ép bằng `depends_on`:
`db` (healthy) → `db-init` (chạy xong) → `migrate` (chạy xong) → `backend` → `frontend` → `nginx`

Chỉ cần chạy `docker compose up -d --build` là xong.

> Vì sao phải có `db-init`: `prisma migrate deploy` **không tạo database**. Nếu DB chưa
> tồn tại thì migrate fail, và vì backend `depends_on: service_completed_successfully`
> nên backend cũng không start — mà triệu chứng chỉ là "backend không lên", rất khó đoán.
> Collation cũng phải chỉ định tường minh: để SQL Server tự tạo DB thì nó dùng collation
> mặc định của server, khác máy cũ, có thể sai khi so sánh chuỗi tiếng Việt.

### Trường hợp B — khôi phục dữ liệu thật

Xem `deploy/scripts/backup-db.sh` để biết định dạng backup (`.bak` đã gzip).

```bash
gunzip -k /đường/dẫn/BookMarketingDB-*.bak.gz
sudo docker compose cp /đường/dẫn/BookMarketingDB-*.bak db:/tmp/restore.bak

# Xem tên file logic (nếu RESTORE báo lỗi MOVE)
sudo docker compose exec db /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P "<pw>" \
  -Q "RESTORE FILELISTONLY FROM DISK='/tmp/restore.bak'"

sudo docker compose exec db /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P "<pw>" \
  -Q "RESTORE DATABASE BookMarketingDB FROM DISK='/tmp/restore.bak' WITH REPLACE, RECOVERY"
```

> **KHÔNG copy raw volume `mssql_data`.** Copy `.mdf`/`.ldf` khi SQL Server đang chạy
> sẽ ra database hỏng. Luôn dùng BACKUP/RESTORE.

---

## 5. Lần đầu: lấy cert (bắt buộc theo thứ tự này)

nginx sẽ **từ chối khởi động** nếu trỏ vào file cert chưa tồn tại. Nên lần đầu phải
chạy HTTP trước:

```bash
# (a) tạm đổi volume nginx sang bản HTTP-only
sed -i 's#deploy/nginx/container.conf#deploy/nginx/http-only.conf#' docker-compose.yml

# (b) lên stack
sudo docker compose up -d --build
sudo docker compose ps          # db healthy, backend/frontend running

# (c) xin cert — PHẢI có --entrypoint: service certbot có entrypoint là vòng lặp renew,
#     không truyền --entrypoint thì lệnh certonly bị bỏ qua và không có gì xảy ra
sudo docker compose run --rm --entrypoint certbot certbot certonly --webroot \
  -w /var/www/certbot \
  -d giaiphapmktvn.id.vn -d www.giaiphapmktvn.id.vn \
  --email slhoang2003@gmail.com --agree-tos --no-eff-email

# (d) bật lại TLS
sed -i 's#deploy/nginx/http-only.conf#deploy/nginx/container.conf#' docker-compose.yml
sudo docker compose up -d nginx certbot
```

> Cert phải có cả apex **và** `www` — thiếu `www` thì `https://www.<domain>` sẽ lỗi cert.

---

## 6. Tailscale và cron

```bash
sudo tailscale up --hostname=hermes-ec2-aws --accept-dns=false --accept-routes=false
# mở link xác thực, rồi XOÁ node cũ khỏi admin console để tránh trùng hostname
```

Cron backup (như máy cũ, chạy 19:00 mỗi ngày):
```
0 19 * * * /opt/book-marketing/deploy/scripts/backup-db.sh >> /opt/book-marketing-backups/backup.log 2>&1
```

> **Còn thiếu:** `BACKUP_S3_URI` trong `deploy/.env.db` đang TRỐNG ⇒ backup chỉ nằm
> trên chính máy đó. Xem mục 8.

---

## 7. Checklist nghiệm thu

| Kiểm tra | Lệnh / cách |
|---|---|
| Site trả 200 | `curl -s -o /dev/null -w '%{http_code}' https://<domain>/` |
| API | `curl -s https://<domain>/api/books \| head -c 200` |
| Redirect affiliate | `curl -s -o /dev/null -w '%{http_code} %{redirect_url}' https://<domain>/go/1` (phải là 302 → shopee) |
| Đăng nhập admin | mở `/admin/login`, user `admin` |
| Upload ảnh lên S3 | admin → sửa 1 sách → upload bìa ⇒ **kiểm tra kỹ**, đây là chỗ instance role hay thiếu |
| Cert đúng cả www | `curl -sI https://www.<domain>/ \| head -1` |
| Container tự lên lại | `sudo reboot` rồi chờ, `docker compose ps` |
| Backup chạy | chạy tay `backup-db.sh` rồi xem `/opt/book-marketing-backups/` |

**Chỉ tắt máy cũ sau khi bảng trên xanh hết**, và nên chạy song song vài ngày.

---

## 8. Cập nhật code về sau (trên máy đã container hoá)

```bash
bash deploy/scripts/deploy-compose.sh     # git pull + build + up -d
```

Hoặc thủ công:

```bash
git pull --ff-only
sudo docker compose build
sudo docker compose up -d
```

Lưu ý: **frontend luôn phải build lại** vì `NEXT_PUBLIC_*` được nhúng lúc build —
`docker compose restart frontend` là không đủ để đổi domain/URL.

Chạy migration mà không recreate service khác:

```bash
sudo docker compose run --rm migrate
```

## 9. Việc còn nợ — nên xử lý trước khi migrate

**Backup DB đang chỉ nằm trên chính máy đó.** Instance role hiện tại (`BookMarketingS3Access`)
**chỉ có quyền ghi vào `media/*`**, mà `media/` là **public** — nên KHÔNG thể đặt backup
vào đó (cả database sẽ phơi ra Internet).

Cần một trong hai:

- **Thêm prefix riêng trong cùng bucket** — thêm statement vào IAM policy:
  ```json
  { "Effect": "Allow", "Action": "s3:PutObject",
    "Resource": "arn:aws:s3:::bookmarketing-201/db-backups/*" }
  ```
  ⚠️ **Phải kiểm tra bucket policy hiện tại** đang public-read ở phạm vi nào. Nếu nó là
  `arn:aws:s3:::bookmarketing-201/*` thì `db-backups/` cũng bị public ⇒ **không dùng cách này**.

- **Tạo bucket riêng, private** (khuyến nghị) — ví dụ `bookmarketing-dbbackups`, bật
  Block Public Access, cấp `s3:PutObject` cho role. Rồi đặt
  `BACKUP_S3_URI=s3://bookmarketing-dbbackups/daily/` trong `deploy/.env.db`.

Không có backup ngoài máy thì migrate xong mà xoá máy cũ là **mất sạch dữ liệu**.
