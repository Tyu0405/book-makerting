'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9" />;
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-full border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-foreground"
      aria-label="Chuyển chế độ sáng/tối"
      title="Chuyển chế độ sáng/tối"
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 text-[#F05A78]" />
      ) : (
        <Moon className="w-5 h-5 text-[#C4103B]" />
      )}
    </button>
  );
}
