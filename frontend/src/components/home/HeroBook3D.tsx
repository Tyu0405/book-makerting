'use client';

import * as React from 'react';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';

interface HeroBook3DProps {
  /** Ảnh bìa; không truyền thì dùng bìa cách điệu "Mở sách. Mở tư duy." */
  coverImage?: string | null;
  title?: string;
}

// Góc nghiêng cơ bản + biên độ khi rê chuột
const BASE_TILT_X = -4;
const BASE_TILT_Y = 20;
const MAX_TILT_X = 8;
const MAX_TILT_Y = 14;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/**
 * Cuốn sách 3D dựng hoàn toàn bằng CSS transforms (không WebGL) nên nhẹ, hiển
 * thị cả trên mobile, không ảnh hưởng LCP như three.js.
 * Gồm 4 mặt: bìa trước, bìa sau, gáy (trái), mép giấy (phải).
 */
export function HeroBook3D({ coverImage, title }: HeroBook3DProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = React.useState({ x: BASE_TILT_X, y: BASE_TILT_Y });
  const [interactive, setInteractive] = React.useState(false);

  React.useEffect(() => {
    // Tôn trọng giảm chuyển động; máy cảm ứng giữ góc tĩnh (không có con trỏ).
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduce || coarse) return;

    setInteractive(true);
    const onMove = (e: MouseEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      setTilt({
        x: BASE_TILT_X - clamp(dy) * MAX_TILT_X,
        y: BASE_TILT_Y + clamp(dx) * MAX_TILT_Y,
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const faceBase = 'absolute left-1/2 top-1/2';

  return (
    <div
      ref={wrapRef}
      className="relative flex items-center justify-center [perspective:1600px]"
    >
      {/* Bóng đổ dưới sách */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-5 h-10 w-[68%] rounded-[50%] bg-[#3a0012]/35 blur-2xl md:-bottom-7"
      />

      <div
        className={[
          'relative h-[var(--bh)] w-[var(--bw)] [transform-style:preserve-3d]',
          '[--bw:200px] [--bh:290px] [--bt:26px]',
          'md:[--bw:250px] md:[--bh:360px] md:[--bt:32px]',
          interactive ? 'transition-transform duration-300 ease-out' : '',
        ].join(' ')}
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        {/* Gáy sách — mép trái */}
        <div
          className={`${faceBase} bg-gradient-to-b from-[#a20d30] via-[#C4103B] to-[#8a0b28]`}
          style={{
            width: 'var(--bt)',
            height: 'var(--bh)',
            marginLeft: 'calc(var(--bt) / -2)',
            marginTop: 'calc(var(--bh) / -2)',
            transform: 'translateX(calc(var(--bw) / -2)) rotateY(90deg)',
            boxShadow: 'inset 0 0 14px rgba(0,0,0,0.38)',
          }}
        />

        {/* Mép giấy — mép phải */}
        <div
          className={faceBase}
          style={{
            width: 'var(--bt)',
            height: 'calc(var(--bh) - 8px)',
            marginLeft: 'calc(var(--bt) / -2)',
            marginTop: 'calc((var(--bh) - 8px) / -2)',
            transform: 'translateX(calc(var(--bw) / 2)) rotateY(90deg)',
            backgroundImage:
              'repeating-linear-gradient(90deg,#fffdf7 0px,#fffdf7 1px,#e4dccb 1px,#e4dccb 2.5px)',
          }}
        />

        {/* Bìa sau */}
        <div
          className={`${faceBase} rounded-[3px] bg-[#ece6da]`}
          style={{
            width: 'var(--bw)',
            height: 'var(--bh)',
            marginLeft: 'calc(var(--bw) / -2)',
            marginTop: 'calc(var(--bh) / -2)',
            transform: 'translateZ(calc(var(--bt) / -2)) rotateY(180deg)',
          }}
        />

        {/* Bìa trước */}
        <div
          className={`${faceBase} overflow-hidden rounded-[3px] bg-white`}
          style={{
            width: 'var(--bw)',
            height: 'var(--bh)',
            marginLeft: 'calc(var(--bw) / -2)',
            marginTop: 'calc(var(--bh) / -2)',
            transform: 'translateZ(calc(var(--bt) / 2))',
            boxShadow: '0 0 1px rgba(0,0,0,0.45)',
          }}
        >
          {coverImage ? (
            <Image
              src={coverImage}
              alt={title || 'Bìa sách'}
              fill
              priority
              sizes="(max-width: 768px) 200px, 250px"
              className="object-cover"
            />
          ) : (
            <div className="relative flex h-full w-full items-center justify-center bg-[#F8F5EF] text-[#211F20]">
              <div className="absolute inset-[10px] border border-[#C4103B]/20" />
              <div className="relative px-5 text-center">
                <BookOpen className="mx-auto mb-4 h-8 w-8 text-[#C4103B]" />
                <p className="font-sans text-lg font-bold leading-snug md:text-2xl">
                  Mở sách.
                  <br />
                  Mở tư duy.
                </p>
              </div>
            </div>
          )}

          {/* Ánh sáng chéo + bóng gáy để bìa trông có khối */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/12 via-transparent to-white/25"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/25 to-transparent"
          />
        </div>
      </div>
    </div>
  );
}
