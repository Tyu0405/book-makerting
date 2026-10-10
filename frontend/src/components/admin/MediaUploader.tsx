'use client';

import * as React from 'react';
import { Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface MediaUploaderProps {
  folder: 'books' | 'articles' | 'banners' | 'models';
  value?: string;
  onChange: (url: string) => void;
  accept?: string;
  label?: string;
}

export function MediaUploader({
  folder,
  value,
  onChange,
  accept = 'image/*',
  label = 'Tải lên tệp',
}: MediaUploaderProps) {
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    try {
      const res = await fetch('/api/admin/uploads', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json() as { url?: string; message?: string };
      if (!res.ok) {
        throw new Error(data.message || 'Tải lên tệp thất bại');
      }

      if (data.url) {
        onChange(data.url);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi tải lên';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold text-foreground transition-colors shadow-sm">
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#C4103B]" />
          ) : (
            <Upload className="w-4 h-4 text-[#B8892E]" />
          )}
          <span>{uploading ? 'Đang xử lý...' : label}</span>
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        {value && (
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Đã tải lên</span>
          </span>
        )}
      </div>

      {error && (
        <p className="text-red-500 text-[11px] flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </p>
      )}

      {value && folder !== 'models' && (
        <div className="relative w-24 h-32 rounded-xl overflow-hidden border border-border/60 bg-surface-muted shadow-sm">
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
        </div>
      )}

      {value && folder === 'models' && (
        <p className="text-xs font-mono text-foreground/70 truncate bg-surface-muted p-2 rounded-lg border border-border/40">
          GLB: {value}
        </p>
      )}
    </div>
  );
}
