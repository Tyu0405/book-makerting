'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Loader2, AlertCircle } from 'lucide-react';
import { BookForm } from '@/components/admin/BookForm';

export default function EditBookPage() {
  const params = useParams();
  const id = params?.id as string;

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-book-detail', id],
    queryFn: async () => {
      const res = await fetch(`/api/admin/books/${id}`);
      if (!res.ok) throw new Error('Không thể tải thông tin cuốn sách');
      return res.json();
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
        <p className="text-xs text-foreground/60">Đang tải dữ liệu cuốn sách #{id}...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>Không thể tìm thấy sách có ID: {id}</span>
      </div>
    );
  }

  return <BookForm initialData={data} isEdit={true} />;
}
