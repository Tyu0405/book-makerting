import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Vite tự đọc alias `@/*` từ tsconfig.json — không cần plugin ngoài.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Không xử lý CSS của Tailwind trong test — component vẫn chạy bình thường.
    css: false,
  },
});
