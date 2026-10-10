'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Globe,
  Share2,
} from 'lucide-react';

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = React.useState<Record<string, string>>({});
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const { data, isLoading, isError } = useQuery<Record<string, string>>({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const res = await fetch('/api/admin/settings');
      if (!res.ok) throw new Error('Không thể tải cấu hình hệ thống');
      return res.json();
    },
  });

  React.useEffect(() => {
    if (data) {
      setSettings(data);
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      setError(null);
      setSuccess(false);

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      });

      if (!res.ok) {
        const json = await res.json() as { message?: string };
        throw new Error(json.message || 'Lưu cài đặt thất bại');
      }
      return res.json();
    },
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      setTimeout(() => setSuccess(false), 4000);
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const handleChange = (key: string, val: string) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-8 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Cài Đặt Hệ Thống
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Cấu hình thông tin thương hiệu, hotline, email liên hệ và mạng xã hội toàn trang.
          </p>
        </div>

        <button
          type="button"
          disabled={saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto disabled:opacity-60"
        >
          {saveMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>Lưu Cài Đặt</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Cấu hình hệ thống đã được cập nhật thành công!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
          <p className="text-xs text-foreground/60">Đang tải cấu hình...</p>
        </div>
      ) : isError ? (
        <div className="p-8 text-center text-red-500 text-xs">
          Lỗi khi tải thông số cài đặt.
        </div>
      ) : (
        <div className="space-y-8">
          {/* General info */}
          <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-border/40 pb-3">
              <Globe className="w-5 h-5 text-[#C4103B]" />
              <h3 className="font-serif font-bold text-base text-foreground">
                Thông Tin Thương Hiệu &amp; Liên Hệ
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <label className="block font-semibold text-foreground/80 mb-1.5">
                  Tên website (site_name)
                </label>
                <input
                  type="text"
                  value={settings['site_name'] || ''}
                  onChange={(e) => handleChange('site_name', e.target.value)}
                  placeholder="Book Marketing Hub"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1.5">
                  Email hỗ trợ (contact_email)
                </label>
                <input
                  type="email"
                  value={settings['contact_email'] || ''}
                  onChange={(e) => handleChange('contact_email', e.target.value)}
                  placeholder="contact@bookmarketing.vn"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1.5">
                  Hotline tư vấn (hotline)
                </label>
                <input
                  type="text"
                  value={settings['hotline'] || ''}
                  onChange={(e) => handleChange('hotline', e.target.value)}
                  placeholder="0988 123 456"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1.5">
                  Địa chỉ trụ sở (address)
                </label>
                <input
                  type="text"
                  value={settings['address'] || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Hà Nội, Việt Nam"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>
            </div>
          </div>

          {/* Social links */}
          <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-border/40 pb-3">
              <Share2 className="w-5 h-5 text-[#C4103B]" />
              <h3 className="font-serif font-bold text-base text-foreground">
                Liên Kết Mạng Xã Hội
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <label className="block font-semibold text-foreground/80 mb-1.5">
                  Fanpage Facebook (facebook_url)
                </label>
                <input
                  type="url"
                  value={settings['facebook_url'] || ''}
                  onChange={(e) => handleChange('facebook_url', e.target.value)}
                  placeholder="https://facebook.com/bookmarketinghub"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1.5">
                  Kênh TikTok (tiktok_url)
                </label>
                <input
                  type="url"
                  value={settings['tiktok_url'] || ''}
                  onChange={(e) => handleChange('tiktok_url', e.target.value)}
                  placeholder="https://tiktok.com/@bookmarketinghub"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1.5">
                  Kênh YouTube (youtube_url)
                </label>
                <input
                  type="url"
                  value={settings['youtube_url'] || ''}
                  onChange={(e) => handleChange('youtube_url', e.target.value)}
                  placeholder="https://youtube.com/@bookmarketinghub"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
