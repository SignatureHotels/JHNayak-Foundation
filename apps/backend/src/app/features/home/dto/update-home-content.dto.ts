import {
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { HomePageSections } from '@jhnayak-workspace/shared-utility';

export class UpdateHomeContentDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsObject()
  sections!: HomePageSections;
}
