import {
  Injectable,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp = require('sharp');
import * as crypto from 'crypto';
import { LocalStorageService } from './storage/local-storage.service';
import { S3StorageService } from './storage/s3-storage.service';
import { IStorageService } from './storage/storage.interface';

const ALLOWED_FOLDERS = ['books', 'articles', 'banners', 'models'];

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private readonly storage: IStorageService;

  constructor(
    private readonly configService: ConfigService,
    private readonly localStorage: LocalStorageService,
    private readonly s3Storage: S3StorageService,
  ) {
    const driver = this.configService.get<string>('STORAGE_DRIVER') || 'local';
    this.storage = driver === 's3' ? this.s3Storage : this.localStorage;
  }

  async processAndUpload(
    file: Express.Multer.File,
    folder: string,
  ): Promise<{ url: string }> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Vui lòng chọn tệp tin cần tải lên');
    }

    if (!ALLOWED_FOLDERS.includes(folder)) {
      throw new BadRequestException(
        `Thư mục không hợp lệ. Chỉ chấp nhận: ${ALLOWED_FOLDERS.join(', ')}`,
      );
    }

    const now = new Date();
    const yyyy = now.getUTCFullYear();
    const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
    const uuid = crypto.randomUUID();

    if (folder === 'models') {
      // 3D GLB model validation
      if (file.size > 25 * 1024 * 1024) {
        throw new BadRequestException('Tệp 3D không được vượt quá 25MB');
      }

      // Check magic 4 bytes: glTF
      const magic = file.buffer.subarray(0, 4).toString('ascii');
      if (magic !== 'glTF') {
        throw new BadRequestException('Tệp không phải định dạng nhị phân 3D GLB hợp lệ');
      }

      const key = `media/${folder}/${yyyy}/${mm}/${uuid}.glb`;
      const url = await this.storage.put(key, file.buffer, 'model/gltf-binary');
      return { url };
    } else {
      // Image validation and processing with Sharp
      if (file.size > 8 * 1024 * 1024) {
        throw new BadRequestException('Kích thước ảnh không được vượt quá 8MB');
      }

      let metadata: sharp.Metadata;
      try {
        metadata = await sharp(file.buffer).metadata();
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        this.logger.warn(
          `Image decode failed (mime=${file.mimetype}, size=${file.size}, buffer=${file.buffer.length}): ${reason}`,
        );
        throw new BadRequestException('Định dạng ảnh không hợp lệ hoặc tệp tin bị hỏng');
      }

      if (!metadata.format || !['jpeg', 'png', 'webp', 'avif', 'tiff'].includes(metadata.format)) {
        throw new BadRequestException(
          'Chỉ chấp nhận các định dạng ảnh: JPEG, PNG, WebP, AVIF, TIFF',
        );
      }

      // Resize max dimension 2000px, rotate according to EXIF, convert to WebP quality 82
      let processedBuffer: Buffer;
      try {
        processedBuffer = await sharp(file.buffer)
          .rotate()
          .resize({
            width: 2000,
            height: 2000,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 82 })
          .toBuffer();
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        this.logger.warn(
          `Image processing failed (mime=${file.mimetype}, size=${file.size}): ${reason}`,
        );
        throw new BadRequestException('Không thể xử lý ảnh. Tệp có thể bị hỏng');
      }

      const key = `media/${folder}/${yyyy}/${mm}/${uuid}.webp`;
      const url = await this.storage.put(key, processedBuffer, 'image/webp');
      return { url };
    }
  }
}
