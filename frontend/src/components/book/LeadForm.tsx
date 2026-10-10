'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Send, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';

const leadSchema = z.object({
  fullName: z.string().min(2, 'Vui lòng nhập họ và tên tối thiểu 2 ký tự'),
  email: z.string().email('Email không đúng định dạng'),
  phoneNumber: z
    .string()
    .regex(/^(\+?84|0)\d{9,10}$/, 'Số điện thoại không đúng định dạng VN')
    .optional()
    .or(z.literal('')),
  note: z.string().max(2000, 'Ghi chú tối đa 2000 ký tự').optional(),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'Bạn cần đồng ý với chính sách xử lý dữ liệu cá nhân' }),
  }),
  website: z.string().optional(), // Honeypot
});

type LeadFormData = z.infer<typeof leadSchema>;

interface LeadFormProps {
  source?: string;
  bookSlug?: string;
  title?: string;
  subtitle?: string;
}

export function LeadForm({
  source = '/',
  bookSlug,
  title = 'Nhận Tư Vấn Chọn Sách & Nhận Ưu Đãi Độc Quyền',
  subtitle = 'Để lại thông tin để chuyên viên gợi ý những cuốn sách phù hợp nhất với lộ trình phát triển tư duy của bạn.',
}: LeadFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      note: '',
      consent: true,
      website: '',
    },
  });

  const onSubmit = async (data: LeadFormData) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // Extract UTM params from current URL
      const searchParams = new URLSearchParams(window.location.search);
      const payload = {
        ...data,
        source: source || window.location.pathname,
        bookSlug: bookSlug || undefined,
        utmSource: searchParams.get('utm_source') || undefined,
        utmMedium: searchParams.get('utm_medium') || undefined,
        utmCampaign: searchParams.get('utm_campaign') || undefined,
      };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json() as { message?: string; errors?: unknown };
      if (!res.ok) {
        throw new Error(json.message || 'Gửi thông tin thất bại, vui lòng thử lại.');
      }

      setSuccess(true);
      reset();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đã có lỗi xảy ra';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl bg-[#231F20] text-white p-8 md:p-12 border-2 border-[#C4103B]/30 shadow-2xl relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#C4103B]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#C4103B]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-xl mx-auto text-center space-y-3 mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C4103B]/20 text-[#F05A78] text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Tư Vấn Miễn Phí</span>
        </div>
        <h3 className="font-serif font-bold text-2xl md:text-3xl text-[#F2EDE3]">
          {title}
        </h3>
        <p className="text-sm text-[#F1F2F2]/75 leading-relaxed">{subtitle}</p>
      </div>

      {success ? (
        <div className="relative z-10 max-w-md mx-auto text-center p-8 rounded-2xl bg-white/5 border border-white/10 space-y-4 animate-in fade-in zoom-in-95 duration-300">
          <CheckCircle2 className="w-16 h-16 text-[#F05A78] mx-auto" />
          <h4 className="font-serif font-bold text-xl text-white">Gửi Thông Tin Thành Công!</h4>
          <p className="text-sm text-[#F1F2F2]/80 leading-relaxed">
            Cảm ơn bạn đã quan tâm. Đội ngũ Book Marketing Hub sẽ liên hệ tư vấn sớm nhất cho bạn.
          </p>
          <button
            onClick={() => setSuccess(false)}
            className="px-6 py-2.5 rounded-full bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold transition-colors shadow"
          >
            Gửi yêu cầu khác
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="relative z-10 max-w-md mx-auto space-y-4">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Honeypot field (hidden from real users) */}
          <div className="hidden" aria-hidden="true">
            <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#F1F2F2]/80 mb-1 text-left">
              Họ và tên <span className="text-[#C4103B]">*</span>
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Nguyễn Văn An"
              {...register('fullName')}
              className="w-full px-4 py-3 rounded-xl bg-[#F1F2F2] text-[#231F20] text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B] transition-all"
            />
            {errors.fullName && (
              <p className="text-red-400 text-[11px] mt-1 text-left">{errors.fullName.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#F1F2F2]/80 mb-1 text-left">
                Email <span className="text-[#C4103B]">*</span>
              </label>
              <input
                type="email"
                placeholder="email@example.com"
                {...register('email')}
                className="w-full px-4 py-3 rounded-xl bg-[#F1F2F2] text-[#231F20] text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B] transition-all"
              />
              {errors.email && (
                <p className="text-red-400 text-[11px] mt-1 text-left">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#F1F2F2]/80 mb-1 text-left">
                Số điện thoại
              </label>
              <input
                type="tel"
                placeholder="0901234567"
                {...register('phoneNumber')}
                className="w-full px-4 py-3 rounded-xl bg-[#F1F2F2] text-[#231F20] text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B] transition-all"
              />
              {errors.phoneNumber && (
                <p className="text-red-400 text-[11px] mt-1 text-left">{errors.phoneNumber.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#F1F2F2]/80 mb-1 text-left">
              Nhu cầu hoặc câu hỏi của bạn
            </label>
            <textarea
              rows={3}
              placeholder="Tôi muốn tìm sách về phát triển tư duy cho quản lý..."
              {...register('note')}
              className="w-full px-4 py-3 rounded-xl bg-[#F1F2F2] text-[#231F20] text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B] transition-all resize-none"
            />
            {errors.note && (
              <p className="text-red-400 text-[11px] mt-1 text-left">{errors.note.message}</p>
            )}
          </div>

          {/* Consent Checkbox */}
          <div className="text-left pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#F1F2F2]/80 select-none">
              <input
                type="checkbox"
                {...register('consent')}
                className="mt-0.5 rounded border-gray-400 text-[#C4103B] focus:ring-[#C4103B] accent-[#C4103B]"
              />
              <span>
                Tôi đồng ý cho phép xử lý dữ liệu cá nhân theo{' '}
                <Link
                  href="/chinh-sach-bao-mat"
                  target="_blank"
                  className="text-[#F05A78] underline hover:text-white"
                >
                  Chính sách bảo mật (Nghị định 13/2023/NĐ-CP)
                </Link>
                .
              </span>
            </label>
            {errors.consent && (
              <p className="text-red-400 text-[11px] mt-1">{errors.consent.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white font-semibold text-sm transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang gửi thông tin...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Gửi Yêu Cầu Tư Vấn</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
