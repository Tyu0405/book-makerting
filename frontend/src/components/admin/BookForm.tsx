'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Send,
  Loader2,
  Plus,
  Trash2,
  AlertCircle,
  Eye,
  Info,
  Image as ImageIcon,
  ShoppingCart,
  Search,
} from 'lucide-react';
import { MediaUploader } from './MediaUploader';
import { TipTapEditor } from './TipTapEditor';

interface CategoryOption {
  id: number;
  name: string;
}

interface BookFormData {
  title: string;
  slug: string;
  author: string;
  publisher: string;
  publishYear: number | '';
  pageCount: number | '';
  isbn: string;
  categoryId: number | '';
  shortDescription: string;
  description: string;
  coverImage: string;
  backCoverImage: string;
  model3dUrl: string;
  isFeatured: boolean;
  metaTitle: string;
  metaDescription: string;
  images: { url: string; caption: string; sortOrder: number }[];
  links: {
    id?: number;
    platformName: string;
    affiliateUrl: string;
    priceDisplay: number | '';
    sortOrder: number;
    isActive: boolean;
  }[];
}

/**
 * Giá tham khảo để gửi lên API. Để trống nghĩa là KHÔNG có giá (gửi undefined),
 * tuyệt đối không được để thành 0: API trả null cho link không có giá, mà
 * Number(null) === 0 nên link sẽ bị lưu giá 0đ.
 */
function toPrice(value: number | '' | null | undefined): number | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

interface BookFormProps {
  initialData?: Partial<BookFormData> & { id?: number; status?: string };
  isEdit?: boolean;
}

export function BookForm({ initialData, isEdit = false }: BookFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<
    'info' | 'content' | 'media' | 'links' | 'seo'
  >('info');
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [activeGalleryUrl, setActiveGalleryUrl] = React.useState(
    initialData?.coverImage || '',
  );

  const [form, setForm] = React.useState<BookFormData>({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    author: initialData?.author || '',
    publisher: initialData?.publisher || '',
    publishYear: initialData?.publishYear ?? '',
    pageCount: initialData?.pageCount ?? '',
    isbn: initialData?.isbn || '',
    categoryId: initialData?.categoryId ?? '',
    shortDescription: initialData?.shortDescription || '',
    description: initialData?.description || '<p></p>',
    coverImage: initialData?.coverImage || '',
    backCoverImage: initialData?.backCoverImage || '',
    model3dUrl: initialData?.model3dUrl || '',
    isFeatured: initialData?.isFeatured ?? false,
    metaTitle: initialData?.metaTitle || '',
    metaDescription: initialData?.metaDescription || '',
    images: initialData?.images || [],
    // Sách đã có link thì hiện đúng các link đó; chưa có thì vẫn để sẵn 1 dòng
    // trống (giống sách mới) — nếu để mảng rỗng thì tab trông như bị lỗi.
    links: (initialData?.links?.length
      ? initialData.links
      : [
          {
            platformName: 'Shopee',
            affiliateUrl: '',
            priceDisplay: '' as const,
            sortOrder: 1,
            isActive: true,
          },
        ]
      // API trả null cho link không có giá; đổi về '' để input là controlled và
      // lúc lưu không bị Number(null) = 0.
    ).map((l) => ({ ...l, priceDisplay: l.priceDisplay ?? '' })),
  });

  React.useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data: CategoryOption[]) => {
        setCategories(data);
        if (!form.categoryId && data.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: data[0].id }));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingCategories(false));
  }, [form.categoryId]);

  const handleSave = async (status: 'DRAFT' | 'PUBLISHED') => {
    setError(null);
    if (!form.title.trim()) {
      setActiveTab('info');
      setError('Vui lòng nhập tiêu đề sách');
      return;
    }
    if (!form.author.trim()) {
      setActiveTab('info');
      setError('Vui lòng nhập tên tác giả');
      return;
    }
    if (!form.coverImage) {
      setActiveTab('media');
      setError('Vui lòng tải lên ảnh bìa sách');
      return;
    }
    if (!form.categoryId) {
      setActiveTab('info');
      setError('Vui lòng chọn danh mục cho sách');
      return;
    }

    setSaving(true);

    const payload = {
      ...form,
      status,
      publishYear: form.publishYear === '' ? undefined : Number(form.publishYear),
      pageCount: form.pageCount === '' ? undefined : Number(form.pageCount),
      categoryId: Number(form.categoryId),
      links: form.links
        .filter((l) => l.platformName && l.affiliateUrl)
        .map((l, idx) => ({
          platformName: l.platformName,
          affiliateUrl: l.affiliateUrl,
          isActive: l.isActive,
          sortOrder: idx + 1,
          priceDisplay: toPrice(l.priceDisplay),
        })),
      images: form.images.map((img, idx) => ({
        url: img.url,
        caption: img.caption,
        sortOrder: idx + 1,
      })),
    };

    try {
      const url = isEdit ? `/api/admin/books/${initialData?.id}` : '/api/admin/books';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(data.message || 'Lưu cuốn sách thất bại');
      }

      router.push('/admin/books');
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đã có lỗi xảy ra';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const addLink = () => {
    setForm((prev) => ({
      ...prev,
      links: [
        ...prev.links,
        {
          platformName: 'Tiki',
          affiliateUrl: '',
          priceDisplay: '',
          sortOrder: prev.links.length + 1,
          isActive: true,
        },
      ],
    }));
  };

  const removeLink = (index: number) => {
    setForm((prev) => ({
      ...prev,
      links: prev.links.filter((_, idx) => idx !== index),
    }));
  };

  const addPreviewImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        { url, caption: '', sortOrder: prev.images.length + 1 },
      ],
    }));
    setActiveGalleryUrl(url);
  };

  const removePreviewImage = (index: number) => {
    const images = form.images
      .filter((_, idx) => idx !== index)
      .map((image, idx) => ({ ...image, sortOrder: idx + 1 }));
    if (form.images[index]?.url === activeGalleryUrl) {
      setActiveGalleryUrl(images[0]?.url || form.coverImage);
    }
    setForm((prev) => ({ ...prev, images }));
  };

  return (
    <div className="space-y-8 text-left">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            {isEdit ? `Chỉnh Sửa: ${form.title || 'Sách'}` : 'Thêm Sách Mới'}
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Điền đầy đủ thông tin ấn phẩm, link affiliate và tối ưu nội dung chuẩn SEO.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('DRAFT')}
            className="px-5 py-2.5 rounded-xl border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-foreground text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-[#C4103B]" />
            <span>Lưu Nháp</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('PUBLISHED')}
            className="px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Xuất Bản Ngay</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-border/40 gap-2 overflow-x-auto">
        {[
          { key: 'info', label: '1. Thông tin cơ bản', icon: Info },
          { key: 'content', label: '2. Nội dung chi tiết', icon: Eye },
          { key: 'media', label: '3. Hình ảnh & 3D', icon: ImageIcon },
          { key: 'links', label: '4. Link Mua Affiliate', icon: ShoppingCart },
          { key: 'seo', label: '5. Cấu hình SEO', icon: Search },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                isActive
                  ? 'border-[#C4103B] text-[#C4103B]'
                  : 'border-transparent text-foreground/60 hover:text-foreground'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BASIC INFO */}
      {activeTab === 'info' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Tiêu đề sách <span className="text-[#C4103B]">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Tâm Lý Học Thành Công (Mindset)"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Tác giả <span className="text-[#C4103B]">*</span>
              </label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                placeholder="Carol S. Dweck"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Đường dẫn tĩnh (Slug - để trống sẽ tự sinh)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="tam-ly-hoc-thanh-cong"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Danh mục sách <span className="text-[#C4103B]">*</span>
              </label>
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: Number(e.target.value) })
                }
                disabled={loadingCategories}
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Nhà xuất bản
              </label>
              <input
                type="text"
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                placeholder="NXB Trẻ"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                  Năm xuất bản
                </label>
                <input
                  type="number"
                  value={form.publishYear}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      publishYear: e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  placeholder="2023"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                  Số trang
                </label>
                <input
                  type="number"
                  value={form.pageCount}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pageCount: e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  placeholder="420"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Mã ISBN
              </label>
              <input
                type="text"
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                placeholder="978-604-1-20001-1"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div className="flex items-center gap-3 pt-6">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                  className="rounded border-border/60 text-[#C4103B] focus:ring-[#C4103B] accent-[#C4103B]"
                />
                <span>Đánh dấu là Sách Nổi Bật (hiển thị trang chủ)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
              Tóm tắt ngắn (tối đa 500 ký tự) <span className="text-[#C4103B]">*</span>
            </label>
            <textarea
              rows={3}
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
              placeholder="Cuốn sách mang đến góc nhìn đột phá về tư duy cố định và tư duy phát triển..."
              className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B] resize-none"
            />
          </div>
        </div>
      )}

      {/* TAB 2: DETAILED CONTENT (TIPTAP) */}
      {activeTab === 'content' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif font-bold text-lg text-foreground">
              Bài Viết Giới Thiệu &amp; Đánh Giá Cuốn Sách
            </h3>
            <p className="text-xs text-foreground/60 mt-1">
              Soạn thảo nội dung định dạng bằng công cụ TipTap (sẽ được tự động làm sạch mã độc khi lưu).
            </p>
          </div>

          <TipTapEditor
            value={form.description}
            onChange={(html) => setForm({ ...form, description: html })}
          />
        </div>
      )}

      {/* TAB 3: IMAGES & 3D */}
      {activeTab === 'media' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-foreground/80">
                Ảnh bìa trước (Cover Image) <span className="text-[#C4103B]">*</span>
              </label>
              <MediaUploader
                folder="books"
                value={form.coverImage}
                onChange={(url) => {
                  setForm((prev) => ({ ...prev, coverImage: url }));
                  setActiveGalleryUrl(url);
                }}
                label="Tải lên ảnh bìa trước"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-foreground/80">
                Ảnh bìa sau (Back Cover Image - tùy chọn)
              </label>
              <MediaUploader
                folder="books"
                value={form.backCoverImage}
                onChange={(url) => setForm({ ...form, backCoverImage: url })}
                label="Tải lên ảnh bìa sau"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-border/40 pt-6">
            <label className="block text-xs font-semibold text-foreground/80">
              Mô hình 3D (.glb, tối đa 25MB - tùy chọn)
            </label>
            <MediaUploader
              folder="models"
              accept=".glb"
              value={form.model3dUrl}
              onChange={(url) => setForm({ ...form, model3dUrl: url })}
              label="Tải lên tệp 3D GLB"
            />
          </div>

          {/* Book image gallery */}
          <div className="space-y-4 border-t border-border/40 pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-serif font-bold text-base text-foreground">
                  Thư viện ảnh sách
                </h4>
                <p className="text-xs text-foreground/60">
                  Tải lên nhiều ảnh cùng lúc. Ảnh bìa trước và tối đa 20 ảnh xem thử.
                </p>
              </div>

              <MediaUploader
                folder="books"
                onChange={addPreviewImage}
                multiple
                maxFiles={20 - form.images.length}
                label="Thêm nhiều ảnh"
              />
            </div>

            {form.images.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6 pt-2">
                <div className="relative aspect-[3/4] max-h-[28rem] rounded-xl overflow-hidden bg-surface-muted border border-border/50">
                  {form.coverImage && (
                    <img
                      src={form.coverImage}
                      alt="Ảnh bìa trước"
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
                <p className="text-xs text-foreground/50 italic py-2">
                  Chưa có ảnh xem thử nào. Tải lên nhiều ảnh để tạo thư viện ảnh sách.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6 pt-2">
                <div className="rounded-2xl bg-surface-muted border border-border/50 p-3">
                  <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-white">
                    {(activeGalleryUrl || form.coverImage) && (
                      <img
                        src={activeGalleryUrl || form.coverImage}
                        alt="Ảnh sách đang xem"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  <p className="text-xs text-center text-foreground/60 mt-2">
                    {activeGalleryUrl === form.coverImage ? 'Ảnh bìa trước' : 'Ảnh xem thử'}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {[{ url: form.coverImage, caption: 'Ảnh bìa trước' }, ...form.images]
                      .filter((image) => image.url)
                      .map((image, idx) => (
                        <button
                          key={`${image.url}-${idx}`}
                          type="button"
                          onClick={() => setActiveGalleryUrl(image.url)}
                          aria-label={`Xem ${image.caption || `ảnh ${idx}`}`}
                          className={`relative w-16 h-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                            activeGalleryUrl === image.url
                              ? 'border-[#C4103B]'
                              : 'border-border/50 hover:border-[#C4103B]/50'
                          }`}
                        >
                          <img src={image.url} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {form.images.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className="p-2 rounded-xl bg-surface-muted border border-border/50 space-y-2 relative group"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveGalleryUrl(img.url)}
                          className="relative aspect-[3/4] w-full rounded-lg overflow-hidden bg-white"
                          aria-label={`Xem ảnh ${idx + 1}`}
                        >
                          <img src={img.url} alt="" className="w-full h-full object-cover" />
                        </button>
                        <input
                          type="text"
                          placeholder="Chú thích ảnh..."
                          value={img.caption}
                          onChange={(e) => {
                            const images = form.images.map((image, imageIdx) =>
                              imageIdx === idx
                                ? { ...image, caption: e.target.value }
                                : image,
                            );
                            setForm({ ...form, images });
                          }}
                          className="w-full px-2 py-1 text-xs rounded bg-surface border border-border/40 text-foreground"
                        />
                        <button
                          type="button"
                          onClick={() => removePreviewImage(idx)}
                          className="absolute top-3 right-3 p-1.5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shadow"
                          title="Xóa ảnh"
                          aria-label={`Xóa ảnh ${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AFFILIATE BUY LINKS */}
      {activeTab === 'links' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-border/40 pb-4">
            <div>
              <h3 className="font-serif font-bold text-lg text-foreground">
                Danh Sách Liên Kết Mua Sách (Affiliate Links)
              </h3>
              <p className="text-xs text-foreground/60 mt-1">
                Các nút mua ngoài trang chủ sẽ dẫn tới endpoint chuyển hướng <code>/go/:id</code> để ghi nhận click.
              </p>
            </div>
            <button
              type="button"
              onClick={addLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#231F20] dark:bg-white/10 hover:bg-[#C4103B] text-white text-xs font-semibold transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm link mua</span>
            </button>
          </div>

          <div className="space-y-4">
            {form.links.map((link, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-surface-muted border border-border/50 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
              >
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-foreground/60 mb-1">
                    Tên sàn TMĐT
                  </label>
                  <input
                    type="text"
                    value={link.platformName}
                    onChange={(e) => {
                      const newLinks = [...form.links];
                      newLinks[idx].platformName = e.target.value;
                      setForm({ ...form, links: newLinks });
                    }}
                    placeholder="Shopee, Tiki, Fahasa..."
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border/60 text-xs text-foreground"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-foreground/60 mb-1">
                    Đường dẫn Affiliate URL (http/https)
                  </label>
                  <input
                    type="url"
                    value={link.affiliateUrl}
                    onChange={(e) => {
                      const newLinks = [...form.links];
                      newLinks[idx].affiliateUrl = e.target.value;
                      setForm({ ...form, links: newLinks });
                    }}
                    placeholder="https://shopee.vn/..."
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border/60 text-xs text-foreground font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-foreground/60 mb-1">
                    Giá tham khảo (VNĐ)
                  </label>
                  <input
                    type="number"
                    value={link.priceDisplay}
                    onChange={(e) => {
                      const newLinks = [...form.links];
                      newLinks[idx].priceDisplay =
                        e.target.value === '' ? '' : Number(e.target.value);
                      setForm({ ...form, links: newLinks });
                    }}
                    placeholder="145000"
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border/60 text-xs text-foreground"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-end gap-3 pt-4 sm:pt-0">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs text-foreground">
                    <input
                      type="checkbox"
                      checked={link.isActive}
                      onChange={(e) => {
                        const newLinks = [...form.links];
                        newLinks[idx].isActive = e.target.checked;
                        setForm({ ...form, links: newLinks });
                      }}
                      className="accent-[#C4103B]"
                    />
                    <span>Bật</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => removeLink(idx)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                    title="Xóa link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SEO SETTINGS & PREVIEW */}
      {activeTab === 'seo' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Tiêu đề SEO (Meta Title - để trống sẽ dùng tiêu đề sách)
              </label>
              <input
                type="text"
                value={form.metaTitle}
                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                placeholder="Tâm Lý Học Thành Công - Carol S. Dweck | Review & Mua Sách"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Mô tả SEO (Meta Description - tối đa 320 ký tự)
              </label>
              <textarea
                rows={3}
                value={form.metaDescription}
                onChange={(e) =>
                  setForm({ ...form, metaDescription: e.target.value })
                }
                placeholder="Đọc review sách Tâm Lý Học Thành Công và đặt mua sách chính hãng giá ưu đãi..."
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B] resize-none"
              />
            </div>
          </div>

          {/* Google Search Snippet Preview */}
          <div className="border-t border-border/40 pt-6 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/60">
              Xem trước kết quả trên Google (Google Search Preview)
            </h4>
            <div className="p-4 rounded-2xl bg-white text-black border border-gray-200 max-w-xl space-y-1 font-sans">
              <p className="text-[11px] text-gray-600 truncate">
                https://bookmarketing.vn/sach/{form.slug || 'ten-cuon-sach'}
              </p>
              <h5 className="text-base text-blue-800 font-medium hover:underline truncate">
                {form.metaTitle || form.title || 'Tiêu đề cuốn sách'} | Book Marketing Hub
              </h5>
              <p className="text-xs text-gray-700 line-clamp-2 leading-relaxed">
                {form.metaDescription ||
                  form.shortDescription ||
                  'Mô tả chi tiết cuốn sách sẽ hiển thị ở đây trên trang tìm kiếm.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
