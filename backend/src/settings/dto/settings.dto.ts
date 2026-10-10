import { IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSettingsDto {
  @ApiProperty({
    example: {
      site_name: 'Book Marketing Hub',
      contact_email: 'contact@bookmarketing.vn',
    },
  })
  @IsObject()
  @IsNotEmpty()
  settings!: Record<string, string>;
}
