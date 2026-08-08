import {
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { ProgramsPageSections } from '@jhnayak-workspace/shared-utility';

export class UpdateProgramsContentDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsObject()
  sections!: ProgramsPageSections;
}
