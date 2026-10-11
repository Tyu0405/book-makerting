import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookForm } from './BookForm';

// useRouter phải được mock ở mức module vì BookForm gọi nó khi lưu.
const { push, refresh } = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh }) }));

const fetchMock = vi.fn(async (url: string, _init?: RequestInit) =>
  new Response(
    JSON.stringify(
      String(url).includes('/api/categories') ? [{ id: 1, name: 'Phát triển bản thân' }] : { id: 6 },
    ),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  ),
);

const book = {
  id: 6,
  title: 'Đắc Nhân Tâm',
  slug: 'dac-nhan-tam',
  author: 'Dale Carnegie',
  publisher: 'NXB Trẻ',
  publishYear: 2022,
  pageCount: 320,
  isbn: '978-604-1-20006-6',
  categoryId: 1,
  shortDescription: 'Mô tả ngắn',
  description: '<p>Nội dung</p>',
  coverImage: 'https://example.com/cover.webp',
  backCoverImage: '',
  model3dUrl: '',
  isFeatured: true,
  metaTitle: '',
  metaDescription: '',
  images: [],
  links: [],
};

/** Body của request PATCH mà form thực sự gửi lên khi bấm lưu. */
function savedLinks(): Record<string, unknown>[] {
  const call = fetchMock.mock.calls.find(
    ([url, init]) =>
      String(url).includes('/api/admin/books/6') && (init as RequestInit | undefined)?.method === 'PATCH',
  );
  if (!call) throw new Error('Form không gửi request PATCH nào');
  const body = JSON.parse(String((call[1] as RequestInit | undefined)?.body)) as {
    links: Record<string, unknown>[];
  };
  return body.links;
}

/** Mở form, sang tab Link Mua Affiliate, nhập URL và bấm Xuất Bản Ngay. */
async function saveOneLink(opts: { url: string; price?: string }) {
  const user = userEvent.setup();
  render(<BookForm initialData={book} isEdit />);
  await user.click(screen.getByRole('button', { name: /Link Mua Affiliate/ }));
  await user.type(screen.getByPlaceholderText('https://shopee.vn/...'), opts.url);
  if (opts.price) {
    const price = document.querySelector('input[type=number]') as HTMLInputElement;
    await user.type(price, opts.price);
  }
  await user.click(screen.getByRole('button', { name: /Xuất Bản Ngay/ }));
}

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});

describe('BookForm — tab Link Mua Affiliate', () => {
  it('sách chưa có link nào vẫn hiện sẵn một dòng trống để nhập', async () => {
    const user = userEvent.setup();
    render(<BookForm initialData={book} isEdit />);
    await user.click(screen.getByRole('button', { name: /Link Mua Affiliate/ }));

    expect(screen.getByPlaceholderText('https://shopee.vn/...')).toHaveValue('');
  });

  it('để trống ô giá thì KHÔNG gửi giá — không được lưu thành 0đ', async () => {
    await saveOneLink({ url: 'https://shopee.vn/dac-nhan-tam' });

    const [link] = savedLinks();
    expect(link.affiliateUrl).toBe('https://shopee.vn/dac-nhan-tam');
    expect(link).not.toHaveProperty('priceDisplay');
  });

  it('có nhập giá thì gửi đúng số đó', async () => {
    await saveOneLink({ url: 'https://shopee.vn/dac-nhan-tam', price: '145000' });

    expect(savedLinks()[0].priceDisplay).toBe(145000);
  });
});
