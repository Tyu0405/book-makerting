export function slugifyVietnamese(text: string): string {
  if (!text) return '';
  return text
    .toString()
    .normalize('NFD') // Tách tổ hợp ký tự dấu
    .replace(/[\u0300-\u036f]/g, '') // Xóa các dấu thanh
    .replace(/[đĐ]/g, 'd') // Chuyển đ/Đ -> d
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 -]/g, '') // Bỏ ký tự lạ
    .replace(/\s+/g, '-') // Đổi khoảng trắng thành -
    .replace(/-+/g, '-') // Gom nhiều dấu - liên tiếp
    .replace(/^-+|-+$/g, ''); // Bỏ dấu - ở đầu/cuối
}
