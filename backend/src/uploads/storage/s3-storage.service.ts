import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { IStorageService } from './storage.interface';

@Injectable()
export class S3StorageService implements IStorageService {
  private readonly logger = new Logger(S3StorageService.name);
  private readonly s3Client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  constructor(private readonly configService: ConfigService) {
    const region = this.configService.get<string>('AWS_REGION') || 'ap-southeast-2';
    this.bucket = this.configService.get<string>('S3_BUCKET') || 'bm-media';
    this.publicBaseUrl =
      this.configService.get<string>('S3_PUBLIC_BASE_URL') ||
      `https://${this.bucket}.s3.${region}.amazonaws.com`;

    this.s3Client = new S3Client({ region });
  }

  async put(key: string, buffer: Buffer, contentType: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    });

    await this.s3Client.send(command);
    return `${this.publicBaseUrl.replace(/\/+$/, '')}/${key.replace(/^\/+/, '')}`;
  }
}
