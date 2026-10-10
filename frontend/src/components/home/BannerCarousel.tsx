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
}

export function BannerCarousel({ banners, priority = false }: BannerCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (!banners || banners.length === 0) return null;

  return (
    <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {banners.map((b, index) => (
            <div key={b.id} className="flex-[0_0_100%] min-w-0 relative aspect-[21/9] md:aspect-[24/9]">
              <Image
                src={b.imageUrl}
                alt={b.title}
                fill
                priority={priority && index === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex items-center p-8 md:p-16">
                <div className="max-w-xl space-y-3 md:space-y-4">
                  <h2 className="font-serif font-bold text-2xl md:text-4xl lg:text-5xl text-white leading-tight">
                    {b.title}
                  </h2>
                  {b.subtitle && (
                    <p className="text-sm md:text-lg text-[#F2EDE3]/90 font-light">
                      {b.subtitle}
                    </p>
                  )}
                  {b.linkUrl && (
                    <div className="pt-2">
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
              </div>
            </div>
          ))}
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur text-white flex items-center justify-center transition-opacity opacity-0 group-hover:opacity-100"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur text-white flex items-center justify-center transition-opacity opacity-0 group-hover:opacity-100"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}
    </div>
  );
}
