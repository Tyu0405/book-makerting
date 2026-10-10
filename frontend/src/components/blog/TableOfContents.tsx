'use client';

import * as React from 'react';
import { ListCollapse } from 'lucide-react';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  htmlContent: string;
}

export function TableOfContents({ htmlContent }: TableOfContentsProps) {
  const [headings, setHeadings] = React.useState<TocItem[]>([]);

  React.useEffect(() => {
    // Trích xuất headings từ DOM sau khi render
    const elements = Array.from(
      document.querySelectorAll('.blog-article-content h2, .blog-article-content h3'),
    );

    const items: TocItem[] = elements.map((el, index) => {
      const text = el.textContent || '';
      let id = el.id;
      if (!id) {
        id = `heading-${index}-${text
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '-')
          .slice(0, 20)}`;
        el.id = id;
      }
      return {
        id,
        text,
        level: el.tagName === 'H2' ? 2 : 3,
      };
    });

    setHeadings(items);
  }, [htmlContent]);

  if (headings.length === 0) return null;

  return (
    <div className="p-5 rounded-2xl bg-surface border border-border/60 shadow-sm space-y-3 mb-8">
      <div className="flex items-center gap-2 text-sm font-serif font-bold text-foreground border-b border-border/40 pb-2">
        <ListCollapse className="w-4 h-4 text-[#C4103B]" />
        <span>Mục Lục Bài Viết</span>
      </div>
      <nav className="space-y-1.5 text-xs">
        {headings.map((h) => (
          <a
            key={h.id}
            href={`#${h.id}`}
            className={`block hover:text-[#C4103B] transition-colors leading-relaxed ${
              h.level === 3 ? 'pl-4 text-foreground/70' : 'font-medium text-foreground/90'
            }`}
          >
            {h.text}
          </a>
        ))}
      </nav>
    </div>
  );
}
