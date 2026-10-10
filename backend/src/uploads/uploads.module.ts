import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { UploadsController } from './uploads.controller';
import { LocalStorageService } from './storage/local-storage.service';
import { S3StorageService } from './storage/s3-storage.service';

@Module({
  controllers: [UploadsController],
  providers: [UploadsService, LocalStorageService, S3StorageService],
  exports: [UploadsService],
})
export class UploadsModule {}
