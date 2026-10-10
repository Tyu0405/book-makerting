import type { Metadata } from 'next';
import { Playfair_Display, Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';

const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-playfair',
  display: 'swap',
});

const beVietnam = Be_Vietnam_Pro({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin', 'vietnamese'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Book Marketing Hub | Tinh Hoa Tri Thức & Sách Hay',
  description: 'Nền tảng giới thiệu và đánh giá sách chất lượng cao, trải nghiệm 3D độc đáo cùng thông tin mua sách chính hãng.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${playfair.variable} ${beVietnam.variable}`}>
      <body className="font-sans antialiased selection:bg-[#B8892E]/20 selection:text-[#B8892E]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
