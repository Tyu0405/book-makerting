import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateLeadDto,
  LeadAdminQueryDto,
  UpdateLeadStatusDto,
} from './dto/lead.dto';
import { hashIp } from '../common/utils/hash-ip';

@Injectable()
export class LeadsService {
  private readonly logger = new Logger(LeadsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async create(dto: CreateLeadDto, clientIp: string) {
    // 1. Honeypot check: website có giá trị -> giả vờ thành công nhưng không lưu
    if (dto.website && dto.website.trim().length > 0) {
      this.logger.warn(`Honeypot triggered by IP ${clientIp}. Lead dropped silently.`);
      return { ok: true };
    }

    // 2. Consent check: bắt buộc true
    if (!dto.consent) {
      throw new BadRequestException('Bạn cần đồng ý với điều khoản xử lý dữ liệu cá nhân để tiếp tục');
    }

    // 3. Turnstile check nếu có cấu hình bí mật
    const turnstileSecret = this.configService.get<string>('TURNSTILE_SECRET');
    if (turnstileSecret && turnstileSecret.trim().length > 0) {
      if (!dto.turnstileToken) {
        throw new BadRequestException('Vui lòng hoàn thành xác minh bảo vệ (Turnstile)');
      }
      try {
        const formData = new URLSearchParams();
        formData.append('secret', turnstileSecret);
        formData.append('response', dto.turnstileToken);
        formData.append('remoteip', clientIp);

        const verifyRes = await fetch(
          'https://challenges.cloudflare.com/turnstile/v0/siteverify',
          {
            method: 'POST',
            body: formData,
          },
        );
        const outcome = await verifyRes.json() as { success: boolean };
        if (!outcome.success) {
          throw new BadRequestException('Mã xác minh bảo vệ không hợp lệ hoặc đã hết hạn');
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        this.logger.error(`Turnstile verification error: ${message}`);
        throw new BadRequestException('Không thể xác minh bảo mật lúc này, vui lòng thử lại');
      }
    }

    const salt = this.configService.get<string>('IP_HASH_SALT') || 'default-ip-salt-key';
    const ipHashValue = hashIp(clientIp, salt);

    await this.prisma.lead.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phoneNumber: dto.phoneNumber,
        note: dto.note,
        consent: true,
        consentAt: new Date(),
        source: dto.source,
        bookSlug: dto.bookSlug,
        utmSource: dto.utmSource,
        utmMedium: dto.utmMedium,
        utmCampaign: dto.utmCampaign,
        status: 'NEW',
        ipHash: ipHashValue,
      },
    });

    return { ok: true };
  }

  async findAllAdmin(query: LeadAdminQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? query.limit ?? 12;
    const skip = (page - 1) * pageSize;

    const where: Prisma.LeadWhereInput = {};

    if (query.status && query.status !== 'ALL') {
      where.status = query.status;
    }

    if (query.q) {
      const q = query.q.trim();
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { phoneNumber: { contains: q } },
      ];
    }

    if (query.from || query.to) {
      where.createdAt = {};
      if (query.from) {
        where.createdAt.gte = new Date(query.from);
      }
      if (query.to) {
        const toDate = new Date(query.to);
        toDate.setHours(23, 59, 59, 999);
        where.createdAt.lte = toDate;
      }
    }

    const [items, total] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          email: true,
          phoneNumber: true,
          note: true,
          consent: true,
          consentAt: true,
          source: true,
          bookSlug: true,
          utmSource: true,
          utmMedium: true,
          utmCampaign: true,
          status: true,
          createdAt: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.lead.count({ where }),
    ]);

    return {
      items,
      data: items,
      total,
      page,
      pageSize,
      meta: {
        total,
        page,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    };
  }

  async updateStatus(id: string, dto: UpdateLeadStatusDto) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) {
      throw new NotFoundException('Không tìm thấy thông tin khách hàng tiềm năng');
    }

    return this.prisma.lead.update({
      where: { id },
      data: { status: dto.status },
      select: {
        id: true,
        fullName: true,
        status: true,
      },
    });
  }

  async remove(id: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) {
      throw new NotFoundException('Không tìm thấy thông tin');
    }

    await this.prisma.lead.delete({ where: { id } });
    return { ok: true, message: 'Đã xóa lead thành công' };
  }

  async exportCsv(): Promise<string> {
    const leads = await this.prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        note: true,
        status: true,
        source: true,
        bookSlug: true,
        utmSource: true,
        utmCampaign: true,
        consentAt: true,
        createdAt: true,
      },
    });

    const sanitizeCsvCell = (val: string | null | undefined): string => {
      if (val === null || val === undefined) return '';
      let text = String(val).trim();
      // Chống CSV Injection: nếu ô bắt đầu bằng =, +, -, @ thì thêm nháy đơn phía trước
      if (/^[=+\-@]/.test(text)) {
        text = `'${text}`;
      }
      // Thoát dấu ngoặc kép nếu có
      if (text.includes('"') || text.includes(',') || text.includes('\n')) {
        return `"${text.replace(/"/g, '""')}"`;
      }
      return text;
    };

    const headers = [
      'ID',
      'Họ và tên',
      'Email',
      'Số điện thoại',
      'Ghi chú',
      'Trạng thái',
      'Trang gửi',
      'Sách liên quan',
      'UTM Source',
      'UTM Campaign',
      'Thời gian đồng ý',
      'Ngày tạo',
    ];

    const rows = leads.map((l) => [
      sanitizeCsvCell(l.id),
      sanitizeCsvCell(l.fullName),
      sanitizeCsvCell(l.email),
      sanitizeCsvCell(l.phoneNumber),
      sanitizeCsvCell(l.note),
      sanitizeCsvCell(l.status),
      sanitizeCsvCell(l.source),
      sanitizeCsvCell(l.bookSlug),
      sanitizeCsvCell(l.utmSource),
      sanitizeCsvCell(l.utmCampaign),
      sanitizeCsvCell(l.consentAt?.toISOString()),
      sanitizeCsvCell(l.createdAt.toISOString()),
    ]);

    // BOM UTF-8 (\uFEFF) cho Excel hiển thị đúng tiếng Việt
    const bom = '\uFEFF';
    const csvContent =
      bom +
      [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');

    return csvContent;
  }
}
