import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { apiGet } from '@/lib/api';
import { LenisProvider } from '@/components/providers/LenisProvider';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await apiGet<Record<string, string>>('/settings/public', {
    tags: ['settings'],
    revalidate: 3600,
  });

  return (
    <LenisProvider>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer settings={settings || undefined} />
      </div>
    </LenisProvider>
  );
}
