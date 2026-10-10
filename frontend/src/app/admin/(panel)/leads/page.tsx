'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Download,
  Filter,
  Loader2,
  Trash2,
  PhoneCall,
  Mail,
  User,
} from 'lucide-react';

interface LeadItem {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  phone?: string;
  note?: string;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'SPAM';
  consent: boolean;
  createdAt: string;
}

interface LeadsResponse {
  data?: LeadItem[];
  items?: LeadItem[];
  total?: number;
  page?: number;
  pageSize?: number;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function AdminLeadsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = React.useState<string>('');
  const [page, setPage] = React.useState(1);
  const [downloading, setDownloading] = React.useState(false);

  const { data, isLoading, error } = useQuery<LeadsResponse>({
    queryKey: ['admin-leads', status, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '15',
      });
      if (status) params.set('status', status);

      const res = await fetch(`/api/admin/leads?${params.toString()}`);
      if (!res.ok) throw new Error('Không thể tải danh sách leads');
      return res.json();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, newStatus }: { id: string; newStatus: string }) => {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Cập nhật trạng thái thất bại');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-leads'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/leads/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Xóa lead thất bại');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-leads'] });
    },
  });

  const handleExportCsv = async () => {
    try {
      setDownloading(true);
      const res = await fetch('/api/admin/leads/export');
      if (!res.ok) throw new Error('Không thể tải tệp CSV');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert('Tải file CSV thất bại. Xin vui lòng thử lại.');
    } finally {
      setDownloading(false);
    }
  };

  const leads = data?.data || data?.items || [];
  const totalPages = data?.meta?.totalPages || Math.ceil((data?.total || 0) / 15) || 1;
  const currentPage = data?.meta?.page || data?.page || page;
  const totalLeads = data?.meta?.total ?? data?.total ?? 0;

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Khách Hàng Tiềm Năng (Leads)
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Danh sách khách hàng để lại thông tin tư vấn và nhận quà tặng qua form liên hệ.
          </p>
        </div>

        <button
          type="button"
          disabled={downloading}
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto disabled:opacity-60"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>Xuất File CSV (UTF-8)</span>
        </button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Filter className="w-4 h-4 text-foreground/50 shrink-0" />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2 rounded-xl bg-surface border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="NEW">Mới nhận (NEW)</option>
          <option value="CONTACTED">Đã liên hệ (CONTACTED)</option>
          <option value="QUALIFIED">Đủ điều kiện (QUALIFIED)</option>
          <option value="CONVERTED">Đã chuyển đổi (CONVERTED)</option>
          <option value="SPAM">Spam (SPAM)</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-surface border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
            <p className="text-xs text-foreground/60">Đang tải danh sách leads...</p>
          </div>
        ) : error || !data ? (
          <div className="p-8 text-center text-red-500 text-xs">
            Lỗi khi tải danh sách leads.
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-foreground/50 text-xs">
            Không tìm thấy thông tin khách hàng nào.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface-muted text-foreground/60 border-b border-border/40 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Khách Hàng</th>
                  <th className="py-3.5 px-4">Liên Hệ</th>
                  <th className="py-3.5 px-4">Ghi Chú</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4">Thời Gian</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-[#C4103B] shrink-0" />
                        <span className="font-semibold text-foreground">{lead.fullName}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-foreground/80">
                        <Mail className="w-3.5 h-3.5 text-foreground/40 shrink-0" />
                        <span>{lead.email}</span>
                      </div>
                      {(lead.phoneNumber || lead.phone) && (
                        <div className="flex items-center gap-1.5 text-foreground/60">
                          <PhoneCall className="w-3.5 h-3.5 text-foreground/40 shrink-0" />
                          <span>{lead.phoneNumber || lead.phone}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-foreground/70 max-w-xs truncate">
                      {lead.note || '---'}
                    </td>

                    <td className="py-3 px-4">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          updateStatusMutation.mutate({
                            id: lead.id,
                            newStatus: e.target.value,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-surface border border-border/60 text-xs text-foreground focus:outline-none"
                      >
                        <option value="NEW">Mới (NEW)</option>
                        <option value="CONTACTED">Đã gọi (CONTACTED)</option>
                        <option value="QUALIFIED">Tiềm năng (QUALIFIED)</option>
                        <option value="CONVERTED">Đã mua (CONVERTED)</option>
                        <option value="SPAM">Spam</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 text-foreground/50 font-mono text-[11px]">
                      {new Date(lead.createdAt).toLocaleDateString('vi-VN')}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Bạn có chắc muốn xóa lead của "${lead.fullName}"?`)) {
                            deleteMutation.mutate(lead.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                        title="Xóa lead"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border/40 flex items-center justify-between text-xs text-foreground/60">
            <span>
              Trang {currentPage} / {totalPages} (Tổng cộng {totalLeads} khách hàng)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="px-3 py-1.5 rounded-lg border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40"
              >
                Trước
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
