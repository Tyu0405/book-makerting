'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  FileText,
  Image as ImageIcon,
  Users,
  UserCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  Loader2,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface CurrentUserData {
  id: string;
  email: string;
  fullName: string;
  role: { id: number; name: 'ADMIN' | 'MARKETING'; description?: string } | 'ADMIN' | 'MARKETING';
}

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = React.useState<CurrentUserData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  React.useEffect(() => {
    fetch('/api/auth/me')
      .then(async (res) => {
        if (!res.ok) {
          router.push('/admin/login');
          return;
        }
        const data = (await res.json()) as CurrentUserData;
        setUser(data);
      })
      .catch(() => {
        router.push('/admin/login');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
          <p className="text-xs text-foreground/60">Đang tải bảng điều khiển...</p>
        </div>
      </div>
    );
  }

  const userRole: string =
    typeof user?.role === 'object' && user?.role
      ? (user.role as { name: string }).name
      : typeof user?.role === 'string'
      ? user.role
      : '';
  const isAdmin = userRole === 'ADMIN';

  const menuItems = [
    { label: 'Thống kê tổng quan', href: '/admin', icon: LayoutDashboard },
    { label: 'Quản lý Sách', href: '/admin/books', icon: BookOpen },
    { label: 'Danh mục sách', href: '/admin/categories', icon: FolderTree },
    { label: 'Bài viết & Review', href: '/admin/articles', icon: FileText },
    { label: 'Banner quảng cáo', href: '/admin/banners', icon: ImageIcon },
    { label: 'Khách hàng (Leads)', href: '/admin/leads', icon: Users },
    ...(isAdmin
      ? [
          { label: 'Người dùng', href: '/admin/users', icon: UserCheck },
          { label: 'Cài đặt hệ thống', href: '/admin/settings', icon: Settings },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border/50 flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-0 -translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6 space-y-6">
          {/* Logo & Close Button */}
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#C4103B] text-white flex items-center justify-center font-bold">
                BM
              </div>
              <span className="font-serif font-bold text-lg text-foreground">
                Quản Trị Hub
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded-lg text-foreground/60 hover:text-foreground md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Badge */}
          {user && (
            <div className="p-3 rounded-xl bg-surface-muted border border-border/40 space-y-1">
              <p className="font-semibold text-xs text-foreground truncate">
                {user.fullName}
              </p>
              <div className="flex items-center gap-1.5 text-[10px] text-foreground/60 uppercase font-mono tracking-wider">
                <Shield className="w-3 h-3 text-[#B8892E]" />
                <span>{userRole}</span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#C4103B] text-white font-semibold shadow-sm'
                      : 'text-foreground/80 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-border/40 space-y-2">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs text-foreground/60">Giao diện</span>
            <ThemeToggle />
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar on Mobile */}
        <header className="h-16 border-b border-border/40 flex items-center justify-between px-4 md:hidden bg-surface">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-foreground hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Open Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-serif font-bold text-sm text-foreground">
            Bảng Quản Trị
          </span>
          <ThemeToggle />
        </header>

        {/* Content */}
        <main className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
