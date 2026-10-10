import Image from 'next/image';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <Image
      src="/brand/mindset-logo.png"
      alt="Mindset"
      width={175}
      height={52}
      priority
      className={className}
    />
  );
}
