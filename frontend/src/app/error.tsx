'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('Unhandled frontend error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto shadow-inner">
        <AlertCircle className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="font-serif font-bold text-5xl md:text-6xl text-foreground tracking-tight">
          500
        </h1>
        <h2 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
          Đã Có Lỗi Xảy Ra
        </h2>
        <p className="text-sm md:text-base text-foreground/70 max-w-md mx-auto leading-relaxed">
          Hệ thống gặp sự cố không mong muốn trong khi tải trang. Xin vui lòng thử lại sau giây lát.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C4103B] hover:bg-[#a50d31] text-white font-semibold text-xs transition-colors shadow-lg"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Thử tải lại</span>
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-foreground font-semibold text-xs transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>Quay về trang chủ</span>
        </Link>
      </div>
    </div>
  );
}
