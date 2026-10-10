import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { IStorageService } from './storage.interface';

@Injectable()
export class LocalStorageService implements IStorageService {
  private readonly logger = new Logger(LocalStorageService.name);
  private readonly uploadDir: string;

  constructor(private readonly configService: ConfigService) {
    this.uploadDir = path.resolve(process.cwd(), 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async put(key: string, buffer: Buffer): Promise<string> {
    const fullPath = path.join(this.uploadDir, key);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(fullPath, buffer);

    const port = this.configService.get<string>('PORT') || '5000';
    // File tĩnh được phục vụ tại /uploads (AppModule.configure), KHÔNG phải /api/uploads.
    // Host lấy từ env để không nhúng localhost vào URL trả cho client.
    const baseUrl =
      this.configService.get<string>('LOCAL_STORAGE_PUBLIC_BASE_URL') ||
      `http://localhost:${port}`;
    return `${baseUrl.replace(/\/+$/, '')}/uploads/${key.replace(/\\/g, '/')}`;
  }
}
