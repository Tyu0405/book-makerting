'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(data.message || 'Đăng nhập thất bại');
      }

      // Đăng nhập thành công, cookie HttpOnly đã được set
      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đã có lỗi xảy ra';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md p-8 md:p-10 rounded-3xl bg-surface border border-border/50 shadow-2xl space-y-8">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#231F20] dark:bg-white/10 text-[#D8B35A] flex items-center justify-center mx-auto shadow-md">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Đăng Nhập Quản Trị
          </h1>
          <p className="text-xs text-foreground/60">
            Hệ thống quản lý nội dung &amp; tiếp thị Book Marketing Hub
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-foreground/80 mb-1">
              Tên đăng nhập (hoặc Email)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#B8892E] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/80 mb-1">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#B8892E] transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white font-semibold text-sm transition-all shadow-lg hover:shadow-xl hover:scale-[1.01] flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang kiểm tra...</span>
              </>
            ) : (
              <span>Đăng Nhập</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
