import { describe, expect, it } from 'vitest';
import { toPrice } from './price';

describe('toPrice', () => {
  it('bỏ hẳn giá khi ô giá để trống', () => {
    expect(toPrice('')).toBeUndefined();
  });

  it('bỏ hẳn giá khi API trả null cho link chưa có giá', () => {
    // Đây là lỗi thật: Number(null) === 0 nên link không nhập giá bị lưu thành 0đ.
    expect(toPrice(null)).toBeUndefined();
  });

  it('bỏ hẳn giá khi giá không xác định', () => {
    expect(toPrice(undefined)).toBeUndefined();
  });

  it('bỏ giá khi giá trị không phải số hợp lệ', () => {
    expect(toPrice(Number.NaN)).toBeUndefined();
    expect(toPrice(Number.POSITIVE_INFINITY)).toBeUndefined();
  });

  it('giữ nguyên khi giá thật sự là 0', () => {
    expect(toPrice(0)).toBe(0);
  });

  it('giữ nguyên giá hợp lệ', () => {
    expect(toPrice(145000)).toBe(145000);
  });
});
