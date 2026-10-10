'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  AlertCircle,
  UserCheck,
  Shield,
  X,
  Save,
  KeyRound,
} from 'lucide-react';

interface UserItem {
  id: string;
  email: string;
  fullName: string;
  role: { id: number; name: 'ADMIN' | 'MARKETING'; description?: string } | 'ADMIN' | 'MARKETING';
  isActive: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<UserItem | null>(null);

  const [email, setEmail] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState<'ADMIN' | 'MARKETING'>('MARKETING');
  const [isActive, setIsActive] = React.useState(true);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const { data: users, isLoading, error } = useQuery<UserItem[]>({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const res = await fetch('/api/admin/users');
      if (!res.ok) throw new Error('Không thể tải danh sách tài khoản');
      return res.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      setFormError(null);
      const isEdit = !!editingUser;
      const url = isEdit ? `/api/admin/users/${editingUser.id}` : '/api/admin/users';
      const method = isEdit ? 'PATCH' : 'POST';

      const payload: Record<string, unknown> = {
        fullName,
        role,
        isActive,
      };

      if (!isEdit) {
        if (!email.trim() || !password) {
          throw new Error('Vui lòng nhập đầy đủ Email và Mật khẩu khi tạo mới');
        }
        payload.email = email.trim();
        payload.password = password;
      } else {
        if (password.trim()) {
          payload.password = password;
        }
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(json.message || 'Lưu tài khoản thất bại');
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setModalOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      setActionError(null);
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      const json = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(json.message || 'Xóa tài khoản thất bại');
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: Error) => {
      setActionError(err.message);
    },
  });

  const resetForm = () => {
    setEditingUser(null);
    setEmail('');
    setFullName('');
    setPassword('');
    setRole('MARKETING');
    setIsActive(true);
    setFormError(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setModalOpen(true);
  };

  const handleOpenEdit = (u: UserItem) => {
    setEditingUser(u);
    setEmail(u.email);
    setFullName(u.fullName);
    setPassword('');
    const roleVal = typeof u.role === 'object' && u.role ? (u.role as { name: string }).name : u.role;
    setRole(roleVal === 'ADMIN' ? 'ADMIN' : 'MARKETING');
    setIsActive(u.isActive);
    setFormError(null);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Quản Lý Người Dùng &amp; Phân Quyền
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Chỉ Quản trị viên tối cao (ADMIN) có quyền thêm người dùng và phân quyền hệ thống.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Người Dùng</span>
        </button>
      </div>

      {actionError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Table */}
      <div className="rounded-3xl bg-surface border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
            <p className="text-xs text-foreground/60">Đang tải danh sách người dùng...</p>
          </div>
        ) : error || !users ? (
          <div className="p-8 text-center text-red-500 text-xs">
            Lỗi khi tải danh sách người dùng.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface-muted text-foreground/60 border-b border-border/40 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Họ và Tên</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Vai Trò (Role)</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4">Ngày Tạo</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {users.map((u) => {
                  const roleName: string =
                    typeof u.role === 'object' && u.role
                      ? (u.role as { name: string }).name
                      : typeof u.role === 'string'
                      ? u.role
                      : '';
                  const isAdminRole = roleName === 'ADMIN';

                  return (
                    <tr key={u.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-semibold text-foreground">
                        <div className="flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-[#C4103B] shrink-0" />
                          <span>{u.fullName}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-foreground/80">
                        {u.email}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isAdminRole
                              ? 'bg-[#C4103B]/15 text-[#C4103B] border border-[#C4103B]/30'
                              : 'bg-[#C4103B]/15 text-[#C4103B] border border-[#C4103B]/30'
                          }`}
                        >
                          <Shield className="w-3 h-3" />
                          <span>{roleName}</span>
                        </span>
                      </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          u.isActive
                            ? 'text-emerald-600 bg-emerald-500/10'
                            : 'text-zinc-500 bg-zinc-500/10'
                        }`}
                      >
                        {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-foreground/50 font-mono text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(u)}
                          className="p-1.5 rounded-lg text-[#C4103B] hover:bg-[#C4103B]/10"
                          title="Chỉnh sửa tài khoản"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Bạn có chắc muốn xóa tài khoản "${u.email}"?`)) {
                              deleteMutation.mutate(u.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                          title="Xóa tài khoản"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-border/60 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="font-serif font-bold text-lg text-foreground">
                {editingUser ? 'Chỉnh Sửa Tài Khoản' : 'Thêm Người Dùng Mới'}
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
                  Họ và tên <span className="text-[#C4103B]">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  Địa chỉ Email <span className="text-[#C4103B]">*</span>
                </label>
                <input
                  type="email"
                  disabled={!!editingUser}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@bookmarketing.vn"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B] disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground/80 mb-1">
                  {editingUser
                    ? 'Đổi mật khẩu mới (để trống nếu giữ nguyên)'
                    : 'Mật khẩu khởi tạo'} <span className="text-[#C4103B]">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-foreground/80 mb-1">
                    Vai trò (Role)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'ADMIN' | 'MARKETING')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
                  >
                    <option value="MARKETING">MARKETING</option>
                    <option value="ADMIN">ADMIN (Quản trị cao nhất)</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground select-none">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded text-[#C4103B] accent-[#C4103B]"
                    />
                    <span>Hoạt động</span>
                  </label>
                </div>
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
                disabled={saveMutation.isPending || !fullName.trim()}
                onClick={() => saveMutation.mutate()}
                className="px-5 py-2 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md flex items-center gap-1.5 disabled:opacity-60"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Lưu Tài Khoản</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
