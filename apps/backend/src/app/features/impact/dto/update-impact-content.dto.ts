import {
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { ImpactPageSections } from '@jhnayak-workspace/shared-utility';

export class UpdateImpactContentDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsObject()
  sections!: ImpactPageSections;
}
