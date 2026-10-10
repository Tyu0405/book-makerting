'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  FileText,
  Users,
  MousePointerClick,
  TrendingUp,
  Store,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  totalBooks: number;
  totalArticles: number;
  newLeads: number;
  totalClicks30d: number;
  clicksByDay: { date: string; count: number }[];
  topBooks: {
    bookId: number;
    title: string;
    slug: string;
    coverImage: string;
    clicks: number;
  }[];
  topPlatforms: {
    platformName: string;
    clicks: number;
  }[];
}

export default function AdminDashboardPage() {
  const { data, isLoading, error } = useQuery<DashboardStats>({
    queryKey: ['admin-dashboard-stats'],
    queryFn: async () => {
      const res = await fetch('/api/admin/dashboard/stats');
      if (!res.ok) throw new Error('Không thể tải thống kê bảng điều khiển');
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
        <p className="text-xs text-foreground/60">Đang tổng hợp số liệu 30 ngày...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>Lỗi khi tải dữ liệu thống kê. Xin vui lòng thử lại sau.</span>
      </div>
    );
  }

  const maxClickDay = Math.max(...data.clicksByDay.map((d) => d.count), 1);

  return (
    <div className="space-y-10 text-left">
      <div>
        <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
          Bảng Điều Khiển Tổng Quan
        </h1>
        <p className="text-xs text-foreground/60 mt-1">
          Theo dõi hiệu suất tiếp thị, lượt nhấp affiliate và khách hàng tiềm năng trong 30 ngày qua.
        </p>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-surface border border-border/50 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-foreground/60 text-xs">
            <span>Tổng số sách</span>
            <BookOpen className="w-4 h-4 text-[#C4103B]" />
          </div>
          <p className="font-serif font-bold text-3xl text-foreground">
            {data.totalBooks}
          </p>
          <Link href="/admin/books" className="text-[11px] text-[#C4103B] hover:underline block pt-1">
            Quản lý sách &rarr;
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-surface border border-border/50 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-foreground/60 text-xs">
            <span>Bài viết &amp; Review</span>
            <FileText className="w-4 h-4 text-[#C4103B]" />
          </div>
          <p className="font-serif font-bold text-3xl text-foreground">
            {data.totalArticles}
          </p>
          <Link href="/admin/articles" className="text-[11px] text-[#C4103B] hover:underline block pt-1">
            Xem bài viết &rarr;
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-surface border border-border/50 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-foreground/60 text-xs">
            <span>Khách hàng tiềm năng mới</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="font-serif font-bold text-3xl text-emerald-600 dark:text-emerald-400">
            {data.newLeads}
          </p>
          <Link href="/admin/leads" className="text-[11px] text-[#C4103B] hover:underline block pt-1">
            Xử lý leads mới &rarr;
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-surface border border-border/50 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-foreground/60 text-xs">
            <span>Lượt click affiliate (30 ngày)</span>
            <MousePointerClick className="w-4 h-4 text-[#C4103B]" />
          </div>
          <p className="font-serif font-bold text-3xl text-[#C4103B]">
            {data.totalClicks30d}
          </p>
          <span className="text-[11px] text-foreground/50 block pt-1">
            Đã loại bỏ truy cập từ bot
          </span>
        </div>
      </div>

      {/* Clicks over 30 days bar visualizer */}
      <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-border/40 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#C4103B]" />
            <h2 className="font-serif font-bold text-lg text-foreground">
              Biểu Đồ Lượt Nhấp Mua Theo Ngày (30 Ngày Qua)
            </h2>
          </div>
          <span className="text-xs text-foreground/50">
            Tổng: {data.totalClicks30d} clicks
          </span>
        </div>

        {/* 30-day bars */}
        <div className="h-44 flex items-end gap-1.5 pt-6 overflow-x-auto pb-2">
          {data.clicksByDay.map((day) => {
            const heightPercent = Math.max((day.count / maxClickDay) * 100, 4);
            return (
              <div
                key={day.date}
                className="flex-1 min-w-[20px] flex flex-col items-center gap-1.5 group relative"
              >
                {/* Tooltip */}
                <div className="absolute -top-8 bg-[#231F20] text-white text-[10px] px-2 py-0.5 rounded pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 shadow">
                  {day.date}: {day.count} clicks
                </div>
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    day.count > 0 ? 'bg-[#C4103B] group-hover:bg-[#a50d31]' : 'bg-surface-muted'
                  }`}
                />
                <span className="text-[9px] text-foreground/40 rotate-45 origin-left truncate">
                  {day.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two columns: Top Books & Top Platforms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Top 10 Books */}
        <div className="lg:col-span-8 p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4">
          <h2 className="font-serif font-bold text-lg text-foreground border-b border-border/40 pb-3">
            Top 10 Sách Được Click Mua Nhiều Nhất
          </h2>

          {data.topBooks.length === 0 ? (
            <p className="text-xs text-foreground/60 py-6 text-center">
              Chưa có dữ liệu lượt click sách trong 30 ngày qua.
            </p>
          ) : (
            <div className="space-y-3">
              {data.topBooks.map((book, idx) => (
                <div
                  key={book.bookId}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-muted border border-border/40 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 font-bold text-foreground/50 text-center">
                      #{idx + 1}
                    </span>
                    <p className="font-semibold text-foreground truncate max-w-sm">
                      {book.title}
                    </p>
                  </div>
                  <div className="font-bold text-[#C4103B] shrink-0 pl-3">
                    {book.clicks} clicks
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Platforms */}
        <div className="lg:col-span-4 p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-border/40 pb-3">
            <Store className="w-5 h-5 text-[#C4103B]" />
            <h2 className="font-serif font-bold text-lg text-foreground">
              Phân Phối Theo Nền Tảng
            </h2>
          </div>

          {data.topPlatforms.length === 0 ? (
            <p className="text-xs text-foreground/60 py-6 text-center">
              Chưa có dữ liệu sàn liên kết.
            </p>
          ) : (
            <div className="space-y-3">
              {data.topPlatforms.map((plat) => (
                <div
                  key={plat.platformName}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-muted border border-border/40 text-xs"
                >
                  <span className="font-semibold text-foreground">
                    {plat.platformName}
                  </span>
                  <span className="font-bold text-foreground">
                    {plat.clicks} clicks
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
