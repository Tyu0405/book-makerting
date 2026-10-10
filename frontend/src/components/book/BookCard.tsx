import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, BookOpen } from 'lucide-react';

export interface BookCardItem {
  id: number;
  slug: string;
  title: string;
  author: string;
  coverImage: string;
  shortDescription: string;
  isFeatured?: boolean;
  category: {
    name: string;
    slug: string;
  };
}

interface BookCardProps {
  book: BookCardItem;
  priority?: boolean;
}

export function BookCard({ book, priority = false }: BookCardProps) {
  return (
    <div className="group relative flex flex-col rounded-2xl overflow-hidden bg-surface border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5">
      {/* Cover Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-muted/50">
        <Image
          src={book.coverImage}
          alt={`Bìa sách ${book.title}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        {/* Featured Badge */}
        {book.isFeatured && (
          <div className="absolute top-3 left-3 bg-[#D8B35A] text-[#0E0D0B] text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
            Nổi bật
          </div>
        )}

        {/* Category Badge */}
        <Link
          href={`/danh-muc/${book.category.slug}`}
          className="absolute top-3 right-3 bg-[#C4103B] hover:bg-[#a50d31] text-white text-[11px] font-medium px-3 py-1 rounded-full transition-colors shadow"
        >
          {book.category.name}
        </Link>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <p className="text-xs font-medium text-foreground/60 uppercase tracking-wide">
            {book.author}
          </p>
          <h3 className="font-serif font-bold text-lg text-foreground group-hover:text-[#C4103B] transition-colors line-clamp-2 mt-1">
            <Link href={`/sach/${book.slug}`}>{book.title}</Link>
          </h3>
          <p className="text-xs text-foreground/70 line-clamp-2 mt-2 leading-relaxed">
            {book.shortDescription}
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-3 border-t border-border/40 flex items-center justify-between">
          <Link
            href={`/sach/${book.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8892E] dark:text-[#D8B35A] hover:underline"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Xem chi tiết &amp; Đọc thử</span>
          </Link>
          <Link
            href={`/sach/${book.slug}`}
            className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 group-hover:bg-[#C4103B] group-hover:text-white flex items-center justify-center transition-colors text-foreground"
            aria-label={`Xem chi tiết ${book.title}`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
