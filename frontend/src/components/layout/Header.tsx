'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { BrandLogo } from './BrandLogo';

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
    <header className="sticky top-0 z-40 w-full bg-[#211F20] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          aria-label="Mindset - Trang chủ"
          className="flex shrink-0 items-center focus:outline-none focus:ring-2 focus:ring-[#C4103B] rounded-lg"
        >
          <BrandLogo className="h-auto w-[150px] sm:w-[175px]" />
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
                className={`text-xs font-medium transition-colors hover:text-[#F05A78] ${
                  isActive
                    ? 'text-white font-semibold after:absolute after:left-0 after:-bottom-[18px] after:h-0.5 after:w-full after:bg-[#C4103B]'
                    : 'text-white/75'
                }`}
                style={{ position: 'relative' }}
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C4103B] hover:bg-[#A80E34] text-white font-semibold text-xs transition-colors"
          >
            <Sparkles className="w-4 h-4 text-white/80" />
            <span>Tư vấn sách</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-white hover:bg-white/10"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#211F20] border-b border-white/10 px-4 pt-2 pb-6 space-y-3 animate-in fade-in slide-in-from-top-4 duration-200">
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
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-white/75 hover:bg-white/5'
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
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#C4103B] text-white font-medium text-center shadow-md"
            >
              <Sparkles className="w-4 h-4 text-white/80" />
              <span>Tư vấn chọn sách</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
