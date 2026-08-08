import {
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { AboutPageSections } from '@jhnayak-workspace/shared-utility';

export class UpdateAboutContentDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsObject()
  sections!: AboutPageSections;
}
