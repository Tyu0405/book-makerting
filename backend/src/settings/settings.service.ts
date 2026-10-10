import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RevalidateService } from '../revalidate/revalidate.service';

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidateService: RevalidateService,
  ) {}

  async getPublicSettings(): Promise<Record<string, string>> {
    const list = await this.prisma.siteSetting.findMany();
    const result: Record<string, string> = {};
    for (const item of list) {
      result[item.key] = item.value;
    }
    return result;
  }

  async getAllSettings(): Promise<Record<string, string>> {
    return this.getPublicSettings();
  }

  async updateSettings(settings: Record<string, string>): Promise<Record<string, string>> {
    for (const [key, value] of Object.entries(settings)) {
      if (typeof value === 'string') {
        await this.prisma.siteSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        });
      }
    }

    this.revalidateService.revalidateTags(['settings']);
    return this.getAllSettings();
  }
}
