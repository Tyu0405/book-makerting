'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  AlertCircle,
  ExternalLink,
  X,
  Save,
} from 'lucide-react';
import { MediaUploader } from '@/components/admin/MediaUploader';

interface BannerItem {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  position: string;
  isActive: boolean;
  sortOrder: number;
  startDate?: string;
  endDate?: string;
}

export default function AdminBannersPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingBanner, setEditingBanner] = React.useState<BannerItem | null>(null);

  const [title, setTitle] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('');
  const [linkUrl, setLinkUrl] = React.useState('');
  const [position, setPosition] = React.useState('HOME_HERO');
  const [isActive, setIsActive] = React.useState(true);
  const [sortOrder, setSortOrder] = React.useState(0);
  const [formError, setFormError] = React.useState<string | null>(null);

  const { data: banners, isLoading, error } = useQuery<BannerItem[]>({
    queryKey: ['admin-banners'],
    queryFn: async () => {
      const res = await fetch('/api/admin/banners');
      if (!res.ok) throw new Error('Không thể tải danh sách banners');
      return res.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      setFormError(null);
      if (!title.trim()) throw new Error('Vui lòng nhập tiêu đề banner');
      if (!imageUrl.trim()) throw new Error('Vui lòng tải lên hình ảnh banner');

      const isEdit = !!editingBanner;
      const url = isEdit
        ? `/api/admin/banners/${editingBanner.id}`
        : '/api/admin/banners';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          imageUrl,
          linkUrl: linkUrl.trim() ? linkUrl.trim() : undefined,
          position,
          isActive,
          sortOrder: Number(sortOrder) || 0,
        }),
      });

      const json = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(json.message || 'Lưu banner thất bại');
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-banners'] });
      setModalOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json() as { message?: string };
        throw new Error(err.message || 'Xóa banner thất bại');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-banners'] });
    },
  });

  const resetForm = () => {
    setEditingBanner(null);
    setTitle('');
    setImageUrl('');
    setLinkUrl('');
    setPosition('HOME_HERO');
    setIsActive(true);
    setSortOrder(0);
    setFormError(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setModalOpen(true);
  };

  const handleOpenEdit = (b: BannerItem) => {
    setEditingBanner(b);
    setTitle(b.title);
    setImageUrl(b.imageUrl);
    setLinkUrl(b.linkUrl || '');
    setPosition(b.position || 'HOME_HERO');
    setIsActive(b.isActive);
    setSortOrder(b.sortOrder);
    setFormError(null);
    setModalOpen(true);
  };

  const handleDelete = (id: number, bannerTitle: string) => {
    if (confirm(`Bạn có chắc chắn muốn xóa banner "${bannerTitle}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Banner Quảng Cáo
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Quản lý banner carousel trang chủ và các vị trí quảng bá sản phẩm.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Banner</span>
        </button>
      </div>

      {deleteMutation.isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{deleteMutation.error.message}</span>
        </div>
      )}

      {/* Grid of Banners */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
          <p className="text-xs text-foreground/60">Đang tải danh sách banner...</p>
        </div>
      ) : error || !banners ? (
        <div className="p-8 text-center text-red-500 text-xs">
          Lỗi khi tải danh sách banners.
        </div>
      ) : banners.length === 0 ? (
        <div className="p-12 text-center text-foreground/50 text-xs rounded-3xl bg-surface border border-border/50">
          Chưa có banner nào được tạo.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((b) => (
            <div
              key={b.id}
              className="p-5 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden bg-surface-muted border border-border/40">
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                        b.isActive
                          ? 'bg-emerald-500/80 text-white'
                          : 'bg-zinc-600/80 text-white'
                      }`}
                    >
                      {b.isActive ? 'Đang bật' : 'Tắt'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-black/60 text-white backdrop-blur-md">
                      Thứ tự: {b.sortOrder}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-base text-foreground line-clamp-1">
                    {b.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-foreground/60">
                    <span className="font-mono">{b.position || 'Trang chủ'}</span>
                    {b.linkUrl && (
                      <>
                        <span>&bull;</span>
                        <a
                          href={b.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#B8892E] hover:underline flex items-center gap-1 line-clamp-1 max-w-[200px]"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span>{b.linkUrl}</span>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border/30 pt-3">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(b)}
                  className="px-3 py-1.5 rounded-lg border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-[#B8892E] text-xs font-semibold flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id, b.title)}
                  className="px-3 py-1.5 rounded-lg border border-red-500/30 hover:bg-red-500/10 text-red-500 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal CRUD */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-border/60 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="font-serif font-bold text-lg text-foreground">
                {editingBanner ? 'Chỉnh Sửa Banner' : 'Thêm Banner Mới'}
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
                  Tiêu đề banner <span className="text-[#C4103B]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tuần Lễ Sách Hay - Giảm Đến 40%"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#B8892E]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  Hình ảnh banner (tỷ lệ 16:9 hoặc 21:9) <span className="text-[#C4103B]">*</span>
                </label>
                <MediaUploader
                  folder="banners"
                  value={imageUrl}
                  onChange={(url) => setImageUrl(url)}
                  label="Tải lên ảnh banner"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  Đường dẫn liên kết (Link chuyển hướng khi click)
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://bookmarketing.vn/sach/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#B8892E] font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-foreground/80 mb-1">
                    Vị trí hiển thị
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#B8892E]"
                  >
                    <option value="HOME_HERO">HOME_HERO (Trang chủ Carousel)</option>
                    <option value="SIDEBAR">SIDEBAR (Cột bên)</option>
                    <option value="POPUP">POPUP</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-foreground/80 mb-1">
                    Thứ tự ưu tiên
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#B8892E]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground select-none">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded text-[#C4103B] accent-[#C4103B]"
                  />
                  <span>Đang kích hoạt (hiển thị trên trang người dùng)</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-foreground text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={saveMutation.isPending || !title.trim() || !imageUrl.trim()}
                onClick={() => saveMutation.mutate()}
                className="px-5 py-2 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md flex items-center gap-1.5 disabled:opacity-60"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Lưu Banner</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
