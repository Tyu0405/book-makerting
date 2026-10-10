import { constructMetadata } from '@/lib/seo';
import Link from 'next/link';
import { BookOpen, Sparkles, Target, Compass, Award, ArrowRight } from 'lucide-react';

export const dynamic = 'force-static';

export async function generateMetadata() {
  return constructMetadata({
    title: 'Về Chúng Tôi | Sứ Mệnh & Tầm Nhìn',
    description: 'Tìm hiểu về sứ mệnh kết nối tri thức và nền tảng tiếp thị sách hiện đại Book Marketing Hub.',
    canonicalPath: '/gioi-thieu',
  });
}

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-16 text-left">
      {/* Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C4103B]/10 text-[#C4103B] text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Hành Trình Tri Thức</span>
        </div>
        <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight">
          Về Book Marketing <span className="text-[#C4103B]">Hub</span>
        </h1>
        <p className="text-base text-foreground/70 leading-relaxed">
          Nền tảng truyền thông và quảng bá sách hiện đại, mang những ấn phẩm có giá trị cao nhất đến gần hơn với độc giả Việt Nam.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#C4103B] text-white flex items-center justify-center shadow-md">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="font-serif font-bold text-2xl text-foreground">Sứ Mệnh</h2>
          <p className="text-sm text-foreground/75 leading-relaxed">
            Chúng tôi tin rằng cuốn sách phù hợp xuất hiện đúng thời điểm có thể thay đổi hoàn toàn cuộc đời một con người. Sứ mệnh của chúng tôi là chọn lọc, đánh giá khách quan và ứng dụng công nghệ trực quan (3D tương tác) giúp trải nghiệm đọc sách trở nên hấp dẫn hơn.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#231F20] dark:bg-white/10 text-[#D8B35A] flex items-center justify-center shadow-md">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="font-serif font-bold text-2xl text-foreground">Tầm Nhìn</h2>
          <p className="text-sm text-foreground/75 leading-relaxed">
            Trở thành cổng thông tin và cầu nối uy tín hàng đầu giữa các nhà xuất bản tinh hoa và cộng đồng độc giả yêu mến tri thức tại Việt Nam, thúc đẩy văn hóa đọc văn minh và liên tục cải tiến bản thân.
          </p>
        </div>
      </div>

      {/* Core Values */}
      <div className="p-8 md:p-10 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
        <h2 className="font-serif font-bold text-2xl text-foreground flex items-center gap-2">
          <Award className="w-6 h-6 text-[#B8892E]" />
          <span>Giá Trị Cốt Lõi</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <h3 className="font-bold text-foreground">1. Tuyển chọn khắt khe</h3>
            <p className="text-xs text-foreground/70 leading-relaxed">
              Mỗi tác phẩm giới thiệu đều trải qua quá trình thẩm định kỹ lưỡng về giá trị thực tiễn và tính chuẩn xác khoa học.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-foreground">2. Trải nghiệm trực quan</h3>
            <p className="text-xs text-foreground/70 leading-relaxed">
              Tích hợp công nghệ mô phỏng 3D hiện đại và đọc thử tương tác chân thực như tại hiệu sách vật lý.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-foreground">3. Minh bạch liên kết</h3>
            <p className="text-xs text-foreground/70 leading-relaxed">
              Cam kết liên kết tới các đối tác phát hành sách bản quyền chính hãng (Shopee, Tiki, Fahasa...) với chính sách giá tốt nhất.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Box */}
      <div className="p-8 rounded-3xl bg-[#231F20] text-white text-center space-y-4">
        <h3 className="font-serif font-bold text-2xl text-[#F2EDE3]">
          Khám Phá Tủ Sách Của Chúng Tôi
        </h3>
        <p className="text-sm text-[#F1F2F2]/70 max-w-lg mx-auto">
          Bắt đầu hành trình nâng tầm nhận thức và kiến tạo tương lai cùng những ấn phẩm xuất sắc nhất.
        </p>
        <div className="pt-2">
          <Link
            href="/sach"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C4103B] hover:bg-[#a50d31] text-white font-semibold text-xs transition-colors shadow-lg"
          >
            <BookOpen className="w-4 h-4" />
            <span>Xem danh mục sách</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
