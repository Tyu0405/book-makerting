'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Menu, X, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

const navItems = [
  { label: 'Trang chủ', href: '/' },
  { label: 'Tủ sách', href: '/sach' },
  { label: 'Bài viết', href: '/blog' },
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Liên hệ', href: '/lien-he' },
];

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-border/40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-[#B8892E] rounded-lg p-1"
        >
          <div className="w-10 h-10 rounded-xl bg-[#231F20] dark:bg-[#17150F] flex items-center justify-center border border-[#B8892E]/40 group-hover:rotate-6 transition-transform shadow-md">
            <BookOpen className="w-5 h-5 text-[#D8B35A]" />
          </div>
          <div>
            <span className="font-serif font-bold text-xl tracking-tight text-foreground flex items-center gap-1.5">
              Book Marketing <span className="text-[#C4103B]">Hub</span>
            </span>
            <span className="text-[11px] block text-foreground/60 tracking-wider uppercase font-medium">
              Mindset &amp; Tri Thức
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-[#C4103B] ${
                  isActive
                    ? 'text-[#C4103B] font-semibold'
                    : 'text-foreground/80'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          <Link
            href="/lien-he"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C4103B] hover:bg-[#a50d31] text-white font-medium text-sm transition-all shadow-md hover:shadow-lg hover:scale-105"
          >
            <Sparkles className="w-4 h-4 text-[#D8B35A]" />
            <span>Tư vấn sách</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-foreground hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-border/40 px-4 pt-2 pb-6 space-y-3 animate-in fade-in slide-in-from-top-4 duration-200">
          {navItems.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-[#C4103B]/10 text-[#C4103B] font-semibold'
                    : 'text-foreground/80 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2">
            <Link
              href="/lien-he"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C4103B] text-white font-medium text-center shadow-md"
            >
              <Sparkles className="w-4 h-4 text-[#D8B35A]" />
              <span>Tư vấn chọn sách</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
