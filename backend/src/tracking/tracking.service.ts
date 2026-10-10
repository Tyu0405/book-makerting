import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { hashIp } from '../common/utils/hash-ip';

const BOT_REGEX = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|monitor/i;

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async trackAndGetRedirectUrl(
    linkId: number,
    ip: string,
    userAgent: string | undefined,
    referrer: string | undefined,
  ): Promise<string> {
    const link = await this.prisma.affiliateLink.findFirst({
      where: {
        id: linkId,
        isActive: true,
        book: {
          status: 'PUBLISHED',
        },
      },
      select: {
        id: true,
        bookId: true,
        platformName: true,
        affiliateUrl: true,
      },
    });

    if (!link) {
      return '/';
    }

    // Fire-and-forget: ghi ClickEvent không chặn redirect
    const salt = this.configService.get<string>('IP_HASH_SALT') || 'default-salt';
    const ipHashValue = hashIp(ip, salt);
    const isBot = userAgent ? BOT_REGEX.test(userAgent) : false;

    this.prisma.clickEvent
      .create({
        data: {
          bookId: link.bookId,
          linkId: link.id,
          platformName: link.platformName,
          ipHash: ipHashValue,
          userAgent: userAgent ? userAgent.slice(0, 300) : null,
          referrer: referrer ? referrer.slice(0, 500) : null,
          isBot,
        },
      })
      .catch((err) => {
        this.logger.error(`Failed to record ClickEvent for linkId ${linkId}: ${err.message}`);
      });

    return link.affiliateUrl;
  }
}
