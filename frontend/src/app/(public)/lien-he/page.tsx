import { constructMetadata } from '@/lib/seo';
import { LeadForm } from '@/components/book/LeadForm';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { apiGet } from '@/lib/api';

export const dynamic = 'force-static';

export async function generateMetadata() {
  return constructMetadata({
    title: 'Liên Hệ & Tư Vấn Chọn Sách',
    description: 'Liên hệ với đội ngũ chuyên gia Book Marketing Hub để nhận tư vấn sách và hợp tác xuất bản.',
    canonicalPath: '/lien-he',
  });
}

export default async function ContactPage() {
  const settings = await apiGet<Record<string, string>>('/settings/public', {
    tags: ['settings'],
  });

  const contactEmail = settings?.contact_email || 'contact@bookmarketing.vn';
  const contactPhone = settings?.contact_phone || '0901234567';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-16">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="font-serif font-bold text-3xl md:text-5xl text-foreground">
          Liên Hệ &amp; Tư Vấn
        </h1>
        <p className="text-sm md:text-base text-foreground/70">
          Chúng tôi luôn sẵn sàng lắng nghe, giải đáp thắc mắc và hỗ trợ bạn tìm kiếm ấn phẩm phù hợp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Contact Information */}
        <div className="lg:col-span-5 space-y-6 text-left">
          <div className="p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
            <h2 className="font-serif font-bold text-xl text-foreground border-b border-border/40 pb-3">
              Thông Tin Liên Hệ Trực Tiếp
            </h2>

            <div className="space-y-4 text-sm text-foreground/80">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#C4103B]/10 text-[#C4103B] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-foreground/50 font-medium">Hòm thư điện tử</p>
                  <a href={`mailto:${contactEmail}`} className="font-semibold text-foreground hover:underline">
                    {contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#C4103B]/10 text-[#C4103B] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-foreground/50 font-medium">Đường dây nóng</p>
                  <a href={`tel:${contactPhone}`} className="font-semibold text-foreground hover:underline">
                    {contactPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/5 text-foreground flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-foreground/50 font-medium">Địa chỉ trụ sở</p>
                  <p className="font-semibold text-foreground">
                    Hà Nội &amp; TP. Hồ Chí Minh, Việt Nam
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/5 text-foreground flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-foreground/50 font-medium">Giờ làm việc</p>
                  <p className="font-semibold text-foreground">
                    8:00 - 21:00 (Từ thứ Hai đến Chủ Nhật)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lead Form */}
        <div className="lg:col-span-7">
          <LeadForm
            source="/lien-he"
            title="Gửi Yêu Cầu Tư Vấn Ngay"
            subtitle="Điền thông tin vào mẫu dưới đây, đội ngũ chúng tôi sẽ phản hồi trong vòng 24 giờ."
          />
        </div>
      </div>
    </div>
  );
}
