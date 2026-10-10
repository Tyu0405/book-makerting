'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';

interface CategoryOption {
  name: string;
  slug: string;
}

interface BookSearchFilterProps {
  categories: CategoryOption[];
  currentCategory?: string;
  initialQuery?: string;
}

export function BookSearchFilter({
  categories,
  currentCategory,
  initialQuery = '',
}: BookSearchFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = React.useState(initialQuery);

  // Debounce search 400ms
  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm !== (searchParams.get('q') || '')) {
        const params = new URLSearchParams(searchParams.toString());
        if (searchTerm.trim()) {
          params.set('q', searchTerm.trim());
        } else {
          params.delete('q');
        }
        params.delete('page'); // Reset to page 1
        router.push(`/sach?${params.toString()}`);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [searchTerm, router, searchParams]);

  const selectCategory = (slug?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set('category', slug);
    } else {
      params.delete('category');
    }
    params.delete('page');
    router.push(`/sach?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div className="relative max-w-md mx-auto">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm tên sách, tác giả..."
          className="w-full pl-12 pr-10 py-3.5 rounded-full bg-surface border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#B8892E] shadow-sm transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground"
            aria-label="Xóa từ khóa"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={() => selectCategory(undefined)}
          className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
            !currentCategory
              ? 'bg-[#C4103B] text-white shadow-md'
              : 'bg-surface border border-border/60 text-foreground/80 hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          Tất cả danh mục
        </button>

        {categories.map((c) => {
          const isSelected = currentCategory === c.slug;
          return (
            <button
              key={c.slug}
              onClick={() => selectCategory(c.slug)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                isSelected
                  ? 'bg-[#C4103B] text-white shadow-md'
                  : 'bg-surface border border-border/60 text-foreground/80 hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
