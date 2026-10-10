# Architecture & Design Decisions Log

| Ngày | Quyết định | Lý do & Bối cảnh |
|---|---|---|
| 2026-10-10 | Khởi tạo dự án & Nguồn sự thật | `TDD_Book_Marketing_Hub_v3.md` là nguồn sự thật duy nhất (Single Source of Truth). Mọi mâu thuẫn giữa tài liệu hướng dẫn khác và TDD thì TDD luôn thắng. |
| 2026-10-10 | Thiết kế thương hiệu & Bảng màu Front-end | TDD quy định phong cách thư viện hiện đại với Dark/Light mode (`#FBF8F1` ngà / `#0E0D0B` đen than, điểm nhấn `#B8892E` vàng đồng). `Front-end-skill.md` gợi ý đỏ thương hiệu `#C4103B`. TDD thắng, hệ thống sử dụng bảng màu TDD kết hợp khéo léo điểm nhấn đỏ thương hiệu Mindset `#C4103B` cho các nhãn nổi bật và CTA phụ nhằm hài hòa giữa 2 hướng dẫn mà vẫn tuân thủ TDD. |
| 2026-10-10 | Phông chữ Front-end | TDD quy định dùng Google Fonts `Playfair Display` (tiêu đề) và `Be Vietnam Pro` (nội dung) có `subsets: ['latin', 'vietnamese']`. `Front-end-skill.md` đề cập SVN-Neue Haas Grotesk (font tùy chỉnh nội bộ). TDD thắng vì đảm bảo hiển thị đúng dấu tiếng Việt không cần bundle font tệp lớn và tương thích chuẩn `next/font/google`. |
| 2026-10-10 | Kết nối Cơ sở dữ liệu ở máy Dev Windows | Máy local dev Windows có sẵn Microsoft SQL Server 2022 Express lắng nghe trên `localhost:1433`. Cấu hình dev kết nối trực tiếp đến instance này với user `sa`. Script triển khai Docker vẫn được chuẩn bị đầy đủ trong `deploy/scripts/` theo đúng Mục 7 của TDD dành cho môi trường EC2 Linux. |
| 2026-10-10 | Ghim phiên bản các thư viện chính | Node 22 (tương thích Node 24 runtime), Next.js 15.x, Prisma 6.x (không dùng Prisma 7), React 19, Three.js ^0.170.0, `@react-three/fiber` ^9.0.0, `@react-three/drei` ^10.0.0, `framer-motion` ^12.0.0, `@tanstack/react-query` ^5.0.0. |
