/**
 * Giá tham khảo gửi lên API cho một link affiliate.
 *
 * Để trống nghĩa là KHÔNG có giá (gửi undefined), tuyệt đối không được thành 0:
 * API trả `null` cho link không có giá, mà Number(null) === 0 — nếu không chặn,
 * link không nhập giá sẽ bị lưu thành 0đ và trang bán hiển thị "0đ".
 */
export function toPrice(value: number | '' | null | undefined): number | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}
