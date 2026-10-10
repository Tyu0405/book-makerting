import { constructMetadata } from '@/lib/seo';
import { ShieldCheck, Lock, Eye, FileText, CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-static';

export async function generateMetadata() {
  return constructMetadata({
    title: 'Chính Sách Bảo Mật Dữ Liệu Cá Nhân (Nghị Định 13/2023/NĐ-CP)',
    description: 'Cam kết bảo vệ dữ liệu cá nhân, mục đích thu thập và quyền của chủ thể dữ liệu theo Nghị định 13/2023/NĐ-CP.',
    canonicalPath: '/chinh-sach-bao-mat',
  });
}

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-12 text-left">
      {/* Header */}
      <div className="space-y-4 border-b border-border/40 pb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C4103B]/10 text-[#C4103B] text-xs font-semibold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Tuân Thủ Pháp Luật Việt Nam</span>
        </div>
        <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight">
          Chính Sách Bảo Mật &amp; Xử Lý Dữ Liệu Cá Nhân
        </h1>
        <p className="text-sm text-foreground/70">
          Có hiệu lực từ ngày 01/07/2023 — Cập nhật lần cuối: Tháng 10/2026. Tuân thủ nghiêm ngặt theo quy định tại <strong>Nghị định số 13/2023/NĐ-CP</strong> của Chính phủ về bảo vệ dữ liệu cá nhân.
        </p>
      </div>

      <div className="space-y-8 text-sm md:text-base text-foreground/80 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="font-serif font-bold text-xl md:text-2xl text-foreground flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#C4103B]" />
            <span>1. Các loại dữ liệu cá nhân được thu thập</span>
          </h2>
          <p>
            Khi bạn tự nguyện điền biểu mẫu tư vấn, đăng ký nhận tin hoặc liên hệ với chúng tôi qua website <strong>Book Marketing Hub</strong>, chúng tôi chỉ thu thập các dữ liệu cá nhân cơ bản sau:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-sm">
            <li>Họ và tên người liên hệ.</li>
            <li>Địa chỉ thư điện tử (Email).</li>
            <li>Số điện thoại liên lạc (nếu bạn cung cấp).</li>
            <li>Nhu cầu, câu hỏi hoặc ghi chú cá nhân gửi kèm.</li>
            <li>Địa chỉ IP (được băm bảo mật SHA-256 kèm salt định kỳ mỗi ngày, hoàn toàn không lưu trữ IP thô).</li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="font-serif font-bold text-xl md:text-2xl text-foreground flex items-center gap-2">
            <Eye className="w-5 h-5 text-[#C4103B]" />
            <span>2. Mục đích xử lý dữ liệu cá nhân</span>
          </h2>
          <p>
            Dữ liệu cá nhân của bạn được xử lý duy nhất cho các mục đích hợp pháp sau:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-sm">
            <li>Liên hệ phản hồi, tư vấn chọn sách phù hợp theo yêu cầu của bạn.</li>
            <li>Gửi tài liệu tóm tắt sách, bản tin tri thức và thông báo ưu đãi độc quyền (khi bạn đồng ý).</li>
            <li>Đo lường và cải thiện chất lượng trải nghiệm của người dùng trên website.</li>
            <li>Phát hiện, ngăn chặn hành vi spam hoặc truy cập trái phép bằng biện pháp kỹ thuật.</li>
          </ul>
          <p className="text-xs text-foreground/60 italic pt-1">
            * Chúng tôi <strong>tuyệt đối không bán, cho thuê, trao đổi</strong> hoặc chuyển giao dữ liệu của bạn cho bất kỳ bên thứ ba nào vì mục đích thương mại ngoài phạm vi được sự đồng ý của bạn.
          </p>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="font-serif font-bold text-xl md:text-2xl text-foreground flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#C4103B]" />
            <span>3. Thời gian và hình thức lưu trữ dữ liệu</span>
          </h2>
          <p>
            Dữ liệu cá nhân được lưu trữ an toàn trong cơ sở dữ liệu có kiểm soát truy cập phân quyền nghiêm ngặt:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-sm">
            <li><strong>Thời hạn lưu trữ:</strong> Dữ liệu được lưu trữ cho đến khi bạn yêu cầu xóa bỏ hoặc tối đa 24 tháng kể từ lần tương tác cuối cùng của bạn.</li>
            <li><strong>Biện pháp an toàn:</strong> Toàn bộ dữ liệu truyền tải đều được mã hóa bằng giao thức HTTPS/TLS hiện đại. Quyền truy cập quản trị được bảo vệ bằng cơ chế xác thực JWT qua HttpOnly cookie với chính sách phân quyền theo vai trò (RBAC).</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="font-serif font-bold text-xl md:text-2xl text-foreground flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#C4103B]" />
            <span>4. Quyền của chủ thể dữ liệu (theo Nghị định 13)</span>
          </h2>
          <p>
            Theo quy định pháp luật Việt Nam, bạn có đầy đủ các quyền sau đây đối với dữ liệu cá nhân của mình:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-surface border border-border/50 space-y-1">
              <p className="font-bold text-foreground text-sm">Quyền được biết &amp; đồng ý</p>
              <p className="text-xs text-foreground/70">Biết rõ mục đích thu thập và quyết định việc đồng ý hoặc từ chối cung cấp dữ liệu.</p>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-border/50 space-y-1">
              <p className="font-bold text-foreground text-sm">Quyền truy cập &amp; chỉnh sửa</p>
              <p className="text-xs text-foreground/70">Yêu cầu xem lại, điều chỉnh hoặc cập nhật dữ liệu cá nhân của bạn bất kỳ lúc nào.</p>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-border/50 space-y-1">
              <p className="font-bold text-foreground text-sm">Quyền rút lại sự đồng ý &amp; xóa dữ liệu</p>
              <p className="text-xs text-foreground/70">Rút lại sự đồng ý hoặc yêu cầu chúng tôi xóa vĩnh viễn toàn bộ thông tin cá nhân của bạn khỏi hệ thống.</p>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-border/50 space-y-1">
              <p className="font-bold text-foreground text-sm">Quyền khiếu nại</p>
              <p className="text-xs text-foreground/70">Gửi khiếu nại nếu phát hiện dữ liệu cá nhân bị sử dụng sai mục đích cam kết.</p>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section className="space-y-3 border-t border-border/40 pt-6">
          <h2 className="font-serif font-bold text-xl text-foreground">
            5. Liên hệ phụ trách bảo vệ dữ liệu
          </h2>
          <p className="text-sm">
            Mọi yêu cầu thực hiện quyền của chủ thể dữ liệu hoặc giải đáp thắc mắc về chính sách bảo mật, xin vui lòng gửi email về:
          </p>
          <div className="p-4 rounded-xl bg-[#231F20] text-white text-sm space-y-1">
            <p className="font-bold text-[#F05A78]">Bộ Phận Tiếp Nhận &amp; Bảo Vệ Dữ Liệu Cá Nhân</p>
            <p>Hòm thư: <a href="mailto:privacy@bookmarketing.vn" className="underline hover:text-[#F05A78]">privacy@bookmarketing.vn</a></p>
            <p>Thời gian xử lý yêu cầu: Không quá 72 giờ kể từ khi tiếp nhận.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
