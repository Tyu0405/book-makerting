import Link from 'next/link';
import { BookOpen, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-[#C4103B]/10 text-[#C4103B] flex items-center justify-center mx-auto shadow-inner">
        <BookOpen className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="font-serif font-bold text-6xl md:text-8xl text-foreground tracking-tight">
          404
        </h1>
        <h2 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
          Trang Không Tồn Tại
        </h2>
        <p className="text-sm md:text-base text-foreground/70 max-w-md mx-auto leading-relaxed">
          Nội dung hoặc cuốn sách bạn đang tìm kiếm có thể đã được thay đổi đường dẫn hoặc tạm thời gỡ bỏ.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C4103B] hover:bg-[#a50d31] text-white font-semibold text-xs transition-colors shadow-lg"
        >
          <Home className="w-4 h-4" />
          <span>Về trang chủ</span>
        </Link>
        <Link
          href="/sach"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-foreground font-semibold text-xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Khám phá tủ sách</span>
        </Link>
      </div>
    </div>
  );
}
