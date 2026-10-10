import Link from 'next/link';
import { BookOpen, ShieldCheck, Mail, Phone, Facebook } from 'lucide-react';

interface FooterProps {
  settings?: Record<string, string>;
}

export function Footer({ settings }: FooterProps) {
  const siteName = settings?.site_name || 'Book Marketing Hub';
  const tagline =
    settings?.tagline || 'Khơi Nguồn Cảm Hứng & Tinh Hoa Tri Thức Chọn Lọc';
  const contactEmail = settings?.contact_email || 'contact@bookmarketing.vn';
  const contactPhone = settings?.contact_phone || '0901234567';
  const facebookUrl = settings?.facebook_url || 'https://facebook.com';
  const footerText =
    settings?.footer_text ||
    `© ${new Date().getFullYear()} Book Marketing Hub. Nền tảng tiếp thị và giới thiệu sách chuyên nghiệp.`;
  const affiliateDisclosure =
    settings?.affiliate_disclosure ||
    'Lưu ý: Chúng tôi có thể nhận hoa hồng từ các đối tác liên kết (Shopee, Tiki, Fahasa...) khi bạn nhấn mua qua liên kết giới thiệu trên trang web này mà không làm tăng giá mua của bạn.';

  return (
    <footer className="border-t border-border/40 bg-[#231F20] text-[#F1F2F2] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#C4103B] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif font-bold text-xl text-white">
                {siteName}
              </span>
            </Link>
            <p className="text-sm text-[#F1F2F2]/70 leading-relaxed">{tagline}</p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#C4103B] flex items-center justify-center transition-colors text-white"
                aria-label="Facebook Fanpage"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="font-serif font-semibold text-[#D8B35A] tracking-wider text-sm uppercase">
              Khám Phá
            </h3>
            <ul className="space-y-2 text-sm text-[#F1F2F2]/80">
              <li>
                <Link href="/sach" className="hover:text-[#C4103B] transition-colors">
                  Tất cả sách
                </Link>
              </li>
              <li>
                <Link
                  href="/danh-muc/phat-trien-ban-than"
                  className="hover:text-[#C4103B] transition-colors"
                >
                  Phát triển bản thân
                </Link>
              </li>
              <li>
                <Link
                  href="/danh-muc/tam-ly-hoc"
                  className="hover:text-[#C4103B] transition-colors"
                >
                  Tâm lý học hành vi
                </Link>
              </li>
              <li>
                <Link
                  href="/danh-muc/kinh-doanh-dau-tu"
                  className="hover:text-[#C4103B] transition-colors"
                >
                  Kinh doanh &amp; Đầu tư
                </Link>
              </li>
            </ul>
          </div>

          {/* Navigation & Policies */}
          <div className="space-y-3">
            <h3 className="font-serif font-semibold text-[#D8B35A] tracking-wider text-sm uppercase">
              Thông Tin &amp; Pháp Lý
            </h3>
            <ul className="space-y-2 text-sm text-[#F1F2F2]/80">
              <li>
                <Link href="/blog" className="hover:text-[#C4103B] transition-colors">
                  Góc bài viết &amp; Review
                </Link>
              </li>
              <li>
                <Link
                  href="/gioi-thieu"
                  className="hover:text-[#C4103B] transition-colors"
                >
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link
                  href="/chinh-sach-bao-mat"
                  className="hover:text-[#C4103B] transition-colors flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-[#D8B35A]" />
                  <span>Chính sách bảo mật (NĐ 13)</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/lien-he"
                  className="hover:text-[#C4103B] transition-colors"
                >
                  Liên hệ tư vấn
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="font-serif font-semibold text-[#D8B35A] tracking-wider text-sm uppercase">
              Liên Hệ
            </h3>
            <div className="space-y-2 text-sm text-[#F1F2F2]/80">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D8B35A]" />
                <a
                  href={`mailto:${contactEmail}`}
                  className="hover:underline hover:text-white"
                >
                  {contactEmail}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D8B35A]" />
                <a
                  href={`tel:${contactPhone}`}
                  className="hover:underline hover:text-white"
                >
                  {contactPhone}
                </a>
              </p>
              <p className="text-xs text-[#F1F2F2]/60 pt-2">
                Thời gian hỗ trợ: 8:00 - 21:00 hàng ngày
              </p>
            </div>
          </div>
        </div>

        {/* Affiliate Disclosure Section */}
        <div className="mt-12 pt-6 border-t border-white/10 text-xs text-[#F1F2F2]/60 leading-relaxed text-center max-w-4xl mx-auto">
          <p className="bg-white/5 p-4 rounded-xl border border-white/5">
            <span className="font-semibold text-[#D8B35A] block mb-1">
              Thông Báo Tiếp Thị Liên Kết (Affiliate Disclosure)
            </span>
            {affiliateDisclosure}
          </p>
        </div>

        {/* Copyright */}
        <div className="mt-8 text-center text-xs text-[#F1F2F2]/50">
          <p>{footerText}</p>
        </div>
      </div>
    </footer>
  );
}
