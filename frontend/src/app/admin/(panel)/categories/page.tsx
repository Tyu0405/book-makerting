'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  AlertCircle,
  FolderTree,
  X,
  Save,
} from 'lucide-react';

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  booksCount?: number;
  totalBooks?: number;
}

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<CategoryItem | null>(null);
  const [name, setName] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [sortOrder, setSortOrder] = React.useState(0);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const { data: categories, isLoading, error } = useQuery<CategoryItem[]>({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const res = await fetch('/api/admin/categories');
      if (!res.ok) throw new Error('Không thể tải danh sách danh mục');
      return res.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      setFormError(null);
      const isEdit = !!editingCategory;
      const url = isEdit
        ? `/api/admin/categories/${editingCategory.id}`
        : '/api/admin/categories';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug: slug.trim() ? slug.trim() : undefined,
          description: description.trim() ? description.trim() : undefined,
          sortOrder: Number(sortOrder) || 0,
        }),
      });

      const json = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(json.message || 'Lưu danh mục thất bại');
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setModalOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      setDeleteError(null);
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      const json = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(json.message || 'Xóa danh mục thất bại');
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (err: Error) => {
      setDeleteError(err.message);
    },
  });

  const resetForm = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setSortOrder(0);
    setFormError(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setModalOpen(true);
  };

  const handleOpenEdit = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setSortOrder(cat.sortOrder);
    setFormError(null);
    setModalOpen(true);
  };

  const handleDelete = (id: number, catName: string) => {
    if (confirm(`Bạn có chắc chắn muốn xóa danh mục "${catName}"? Nếu còn sách gắn liền, thao tác sẽ bị từ chối.`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Danh Mục Sách
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Phân loại chủ đề cho kho sách (Kinh doanh, Kỹ năng, Công nghệ, Tâm lý học...)
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Danh Mục</span>
        </button>
      </div>

      {deleteError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{deleteError}</span>
        </div>
      )}

      {/* Table */}
      <div className="rounded-3xl bg-surface border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
            <p className="text-xs text-foreground/60">Đang tải danh sách danh mục...</p>
          </div>
        ) : error || !categories ? (
          <div className="p-8 text-center text-red-500 text-xs">
            Lỗi khi tải dữ liệu danh mục.
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-foreground/50 text-xs">
            Chưa có danh mục nào được khởi tạo.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface-muted text-foreground/60 border-b border-border/40 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Tên Danh Mục</th>
                  <th className="py-3.5 px-4">Đường Dẫn Tĩnh (Slug)</th>
                  <th className="py-3.5 px-4">Mô Tả</th>
                  <th className="py-3.5 px-4 text-center">Thứ Tự</th>
                  <th className="py-3.5 px-4 text-center">Số Sách</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <FolderTree className="w-4 h-4 text-[#C4103B] shrink-0" />
                        <span>{cat.name}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono text-foreground/60">
                      {cat.slug}
                    </td>

                    <td className="py-3 px-4 text-foreground/70 max-w-xs truncate">
                      {cat.description || '---'}
                    </td>

                    <td className="py-3 px-4 text-center font-mono">
                      {cat.sortOrder}
                    </td>

                    <td className="py-3 px-4 text-center font-mono font-bold text-foreground">
                      {cat.totalBooks ?? cat.booksCount ?? 0}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(cat)}
                          className="p-1.5 rounded-lg text-[#C4103B] hover:bg-[#C4103B]/10"
                          title="Chỉnh sửa danh mục"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat.id, cat.name)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                          title="Xóa danh mục"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-border/60 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="font-serif font-bold text-lg text-foreground">
                {editingCategory ? 'Chỉnh Sửa Danh Mục' : 'Thêm Danh Mục Mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-foreground/50 hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  Tên danh mục <span className="text-[#C4103B]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kinh Doanh & Khởi Nghiệp"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  Đường dẫn tĩnh (Slug - để trống sẽ tự tạo)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="kinh-doanh-khoi-nghiep"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  Mô tả ngắn
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tuyển tập các tác phẩm kinh tế, đầu tư và khởi nghiệp..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B] resize-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  Thứ tự hiển thị
                </label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-foreground text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={saveMutation.isPending || !name.trim()}
                onClick={() => saveMutation.mutate()}
                className="px-5 py-2 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md flex items-center gap-1.5 disabled:opacity-60"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Lưu Danh Mục</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
