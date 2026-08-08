import { IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { ContactPageSections } from '@jhnayak-workspace/shared-utility';

export class UpdateContactContentDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsObject()
  sections!: ContactPageSections;
}
