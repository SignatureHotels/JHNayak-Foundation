import { IsObject, IsOptional, IsString } from 'class-validator';
import type { GetInvolvedPageSections } from '@jhnayak-workspace/shared-utility';

export class UpdateGetInvolvedContentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsObject()
  sections!: GetInvolvedPageSections;
}
