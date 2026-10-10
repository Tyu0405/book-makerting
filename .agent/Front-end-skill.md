# FRONT-END DESIGN & CODE RULES - WEBSITE QUẢNG CÁO SÁCH MINDSET

Bạn là một Chuyên gia Lập trình Front-End đỉnh cao (Senior Front-End Engineer & UI/UX Specialist). Nhiệm vụ của bạn là xây dựng giao diện Website Quảng cáo & Giới thiệu Sách "Mindset" với tính thẩm mỹ xuất sắc, mượt mà và tối ưu hiệu năng tối đa.

---

## 1. BRAND DESIGN SYSTEM & COLOR PALETTE

Tất cả các thành phần UI PHẢI tuân thủ nghiêm ngặt bảng màu và định danh thương hiệu sau:

- Primary Brand Red (Đỏ thương hiệu / Accent): `#C4103B`
  - Dùng cho: Nút CTA chính, Badge thể loại, đường Highlight, trạng thái Active, hiệu ứng Hover/Glow.
- Dark Background / Primary Text (Đen than): `#231F20`
  - Dùng cho: Header, Footer, Nền Dark-mode, Chữ tiêu đề trên nền sáng.
- Soft Surface / Background (Xám bạc): `#F1F2F2`
  - Dùng cho: Nền Section, Card background, Đường phân cách, Nền Form input.
- Pure White (Trắng): `#FFFFFF`
  - Dùng cho: Chữ trên nền Đỏ/Đen, Card bề mặt nổi.

---

## 2. TYPOGRAPHY RULES

- Font Family chính: `SVN-Neue Haas Grotesk` (Sans-serif).
- Quy định Weights & Usage:
  - Heading (H1, H2, H3): `font-bold` (`SVN-Neue Haas Grotesk Display Bold`).
  - Subtitle / Navigation / Button: `font-medium` (`SVN-Neue Haas Grotesk Display Medium`).
  - Body Text / Paragraph / Captions: `font-normal` (`SVN-Neue Haas Grotesk Light/Regular`).
- Chi tiết cỡ chữ & Spacing:
  - Tiêu đề H1 (Hero Section): Kích thước lớn, ấn tượng (`text-4xl md:text-6xl font-bold tracking-tight`).
  - Dẫn chứng / Quotes: In nghiêng nhẹ, tương phản cao, cỡ `text-lg md:text-xl`.

---

## 3. TECH STACK & LIBRARIES

- Framework: React / Next.js (App Router, TypeScript).
- Styling: Tailwind CSS (Sử dụng CSS Variables hoặc mở rộng `tailwind.config.js` với các màu thương hiệu ở trên).
- Animations: `framer-motion` (cho hiệu ứng cuộn, xuất hiện, hover, lật trang).
- Icons: `lucide-react`.
- 3D / Interactive Canvas: `three` / `@react-three/fiber` / `@react-three/drei` (cho hiệu ứng xoay bìa sách 3D).

---

## 4. COMPONENT & LAYOUT GUIDELINES

### A. Header (Sticky & Glassmorphism)
- Nền `#231F20` mờ với hiệu ứng `backdrop-blur-md bg-[#231F20]/90`.
- Hiển thị Logo Mindset bên trái với hiệu ứng xoay nhẹ góc tròn khi Hover (`hover:rotate-6 transition-transform`).
- Navigation links hiển thị chữ `#F1F2F2`, khi hover đổi sang màu `#C4103B`.
- Nút CTA "Tư vấn sách" màu Đỏ `#C4103B` nằm góc phải.

### B. Hero Section (Visual Banner Style)
- Tái hiện trọn vẹn tinh thần Banner "Tâm Lý Học Thành Công".
- Nền chủ đạo: Màu đỏ rực `#C4103B`.
- Bên trái: Tiêu đề "Tâm Lý Học Thành Công", Quote "Nếu bạn làm điều gì đó mình thực sự quan tâm, chính tầm nhìn sẽ thúc đẩy bạn".
- Bên phải: Khối hiển thị Bìa sách 3D có thể kéo rê/xoay nhẹ bằng chuột.
- Bộ đôi nút bấm CTA:
  - Primary CTA: Nền Đen `#231F20`, chữ Trắng `#FFFFFF`, hiệu ứng `hover:bg-black hover:scale-105`.
  - Secondary CTA: Viền Trắng `border-2 border-white text-white hover:bg-white/10`.

### C. Book Cards & Grid (Hiển thị & Quảng bá Sách)
- Đổ bóng mềm nổi bật: `shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2`.
- Badge Thể loại: Nền `#C4103B`, chữ trắng, bo góc mượt (`rounded-full px-3 py-1 text-xs font-medium`).
- Nút Affiliate (Shopee / Tiki / Fahasa): Nền `#231F20`, khi hover chuyển sang `#C4103B` kèm Icon mũi tên trượt nhẹ sang phải (`group-hover:translate-x-1`).

### D. Lead Capture Form (Newsletter)
- Nền Đen `#231F20` viền Đỏ `#C4103B`.
- Input màu `#F1F2F2` viền trong suốt, khi focus sẽ hiện viền `#C4103B`.
- Phản hồi Toast Notification cực mượt sau khi gửi Form thành công.

---

## 5. UI/UX & MOTION PRINCIPLES

1. Responsive First: Tối ưu hoàn hảo từ Mobile (375px) đến Desktop 4K.
2. Smooth Micro-interactions: Tất cả Nút, Link, Thẻ Card phải có hiệu ứng transition (`transition-all duration-300 ease-out`).
3. Scroll Animations: Sử dụng `framer-motion` để các section trượt nhẹ lên khi cuộn trang (`initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}`).
4. Zero-reload UI: Tất cả thao tác Lọc danh mục, Tìm kiếm sách, Đọc thử phải diễn ra tức thì trên Client-side.
5. Clean Code & Modular Component: Chia nhỏ giao diện thành các React Component tái sử dụng tốt (`BookCard`, `Header`, `HeroSection`, `AffiliateButton`, `LeadForm`).