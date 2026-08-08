import { IsObject, IsOptional, IsString } from 'class-validator';
import type { StoriesPageSections } from '@jhnayak-workspace/shared-utility';

export class UpdateStoriesContentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsObject()
  sections!: StoriesPageSections;
}
