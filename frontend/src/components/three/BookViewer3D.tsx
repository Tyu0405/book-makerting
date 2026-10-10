'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Eye, Rotate3d, Loader2 } from 'lucide-react';

const ThreeBookCanvas = dynamic(
  () => import('./ThreeBookCanvas').then((mod) => mod.ThreeBookCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 dark:bg-white/5 backdrop-blur-xs gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
        <span className="text-[11px] text-foreground/60 font-medium">
          Đang khởi tạo không gian 3D...
        </span>
      </div>
    ),
  }
);

interface BookViewer3DProps {
  coverImage: string;
  backCoverImage?: string | null;
  model3dUrl?: string | null;
  title: string;
}

export function BookViewer3D({
  coverImage,
  backCoverImage,
  model3dUrl,
  title,
}: BookViewer3DProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [isIntersecting, setIsIntersecting] = React.useState(false);
  const [mode3D, setMode3D] = React.useState(false);
  const [supported, setSupported] = React.useState(true);

  React.useEffect(() => {
    // Check hardware & reduced motion support
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isMobile = window.innerWidth < 768;

    // WebGL check
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

    if (prefersReducedMotion || !gl || isMobile) {
      setSupported(false);
    }

    // Lazy load with IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsIntersecting(true);
        }
      },
      { rootMargin: '200px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[3/4] w-full max-w-md mx-auto rounded-3xl overflow-hidden bg-surface-muted border border-border/60 shadow-2xl group select-none"
    >
      {/* 2D Cover Poster (Always LCP safe) */}
      {!mode3D ? (
        <div className="relative w-full h-full">
          <Image
            src={coverImage}
            alt={`Bìa sách ${title}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 450px"
            className="object-cover object-center group-hover:scale-102 transition-transform duration-500"
          />

          {supported && isIntersecting && (
            <button
              type="button"
              onClick={() => setMode3D(true)}
              className="absolute bottom-4 right-4 px-4 py-2 rounded-xl bg-[#231F20]/90 hover:bg-[#C4103B] text-white text-xs font-semibold backdrop-blur-md shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <Rotate3d className="w-4 h-4 text-[#D8B35A]" />
              <span>Xem Sách 3D</span>
            </button>
          )}
        </div>
      ) : (
        /* 3D Canvas Mode */
        <div className="relative w-full h-full bg-[#1A1815]">
          <ThreeBookCanvas
            coverImage={coverImage}
            backCoverImage={backCoverImage || undefined}
            model3dUrl={model3dUrl || undefined}
          />

          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full uppercase font-mono tracking-wider">
            Kéo chuột / vuốt để xoay sách 360°
          </div>

          <button
            type="button"
            onClick={() => setMode3D(false)}
            className="absolute bottom-4 right-4 px-4 py-2 rounded-xl bg-black/70 hover:bg-black/90 text-white text-xs font-semibold backdrop-blur-md shadow transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Trở về ảnh 2D</span>
          </button>
        </div>
      )}
    </div>
  );
}
