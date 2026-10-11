'use client';

import * as React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

export interface BannerItem {
  id: number;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
}

interface BannerCarouselProps {
  banners: BannerItem[];
  priority?: boolean;
  /**
   * Màu chữ của tiêu đề phía trên banner.
   * 'onDark' dùng khi banner nằm trên nền tối (ví dụ trong hero) để đủ tương phản.
   */
  headingTone?: 'default' | 'onDark';
}

export function BannerCarousel({
  banners,
  priority = false,
  headingTone = 'default',
}: BannerCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = React.useState(0);

  // Tiêu đề hiển thị phía trên phải đi theo slide đang xem.
  React.useEffect(() => {
    if (!emblaApi) return;
    const sync = () => setSelected(emblaApi.selectedScrollSnap());
    sync();
    emblaApi.on('select', sync);
    emblaApi.on('reInit', sync);
    return () => {
      emblaApi.off('select', sync);
      emblaApi.off('reInit', sync);
    };
  }, [emblaApi]);

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (!banners || banners.length === 0) return null;

  const active = banners[Math.min(selected, banners.length - 1)] ?? banners[0];
  const onDark = headingTone === 'onDark';

  return (
    <div className="w-full">
      {/*
        Tiêu đề nằm NGOÀI và PHÍA TRÊN banner, cỡ nhỏ gọn — trước đây nó được đè
        trực tiếp lên ảnh nên chồng lên phần chữ đã có sẵn trong ảnh thiết kế.
      */}
      <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-1 md:mb-3">
        <h2
          className={
            onDark
              ? 'text-sm font-semibold leading-snug text-white md:text-base'
              : 'text-sm font-semibold leading-snug text-foreground md:text-base'
          }
        >
          {active.title}
        </h2>
        {active.subtitle && (
          <p
            className={
              onDark
                ? 'text-xs text-white/70 md:text-sm'
                : 'text-xs text-foreground/60 md:text-sm'
            }
          >
            {active.subtitle}
          </p>
        )}
      </div>

      <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {banners.map((b, index) => (
              <div
                key={b.id}
                className="flex-[0_0_100%] min-w-0 relative aspect-[21/9] md:aspect-[24/9]"
              >
                <Image
                  src={b.imageUrl}
                  alt={b.title}
                  fill
                  priority={priority && index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
                {b.linkUrl && (
                  <div className="absolute inset-x-0 bottom-0 flex justify-end p-4 md:p-8">
                    <Link
                      href={b.linkUrl}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs md:text-sm font-semibold transition-all hover:scale-105 shadow-lg"
                    >
                      <span>Khám phá ngay</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {banners.length > 1 && (
          <>
            <button
              onClick={scrollPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur text-white flex items-center justify-center transition-opacity opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur text-white flex items-center justify-center transition-opacity opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
