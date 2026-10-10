import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RevalidateService {
  private readonly logger = new Logger(RevalidateService.name);

  constructor(private readonly configService: ConfigService) {}

  async revalidateTags(tags: string[]): Promise<void> {
    if (!tags || tags.length === 0) return;

    const frontendUrl =
      this.configService.get<string>('FRONTEND_INTERNAL_URL') ||
      'http://127.0.0.1:3000';
    const secret = this.configService.get<string>('REVALIDATE_SECRET');

    if (!secret) {
      this.logger.warn('REVALIDATE_SECRET is not configured, skipping cache revalidation');
      return;
    }

    // Fire-and-forget: do not block response, 3s timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    fetch(`${frontendUrl}/internal/revalidate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': secret,
      },
      body: JSON.stringify({ tags }),
      signal: controller.signal,
    })
      .then(async (res) => {
        clearTimeout(timeout);
        if (!res.ok) {
          const body = await res.text();
          this.logger.warn(`Frontend revalidate returned HTTP ${res.status}: ${body}`);
        } else {
          this.logger.log(`Frontend revalidated tags successfully: ${tags.join(', ')}`);
        }
      })
      .catch((err) => {
        clearTimeout(timeout);
        this.logger.warn(`Frontend revalidate call failed: ${err.message}`);
      });
  }
}
