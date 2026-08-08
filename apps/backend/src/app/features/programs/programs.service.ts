import { Injectable } from '@nestjs/common';
import type { PageContentResponse } from '@jhnayak-workspace/shared-utility';
import { parseProgramsSections } from '@jhnayak-workspace/shared-utility';
import { ContentPagesService } from '../content/pages/content-pages.service';
import { PROGRAMS_PAGE_SLUG } from './programs.constants';
import type { UpdateProgramsContentDto } from './dto/update-programs-content.dto';

@Injectable()
export class ProgramsService {
  constructor(private readonly contentPagesService: ContentPagesService) {}

  async getContent(): Promise<PageContentResponse> {
    const page = await this.contentPagesService.getPageBySlug(
      PROGRAMS_PAGE_SLUG
    );

    return {
      ...page,
      sections: parseProgramsSections(page.sections),
    };
  }

  async updateContent(
    payload: UpdateProgramsContentDto
  ): Promise<PageContentResponse> {
    const normalizedSections = parseProgramsSections(payload.sections);

    return this.contentPagesService.updatePageBySlug(PROGRAMS_PAGE_SLUG, {
      title: payload.title,
      sections: normalizedSections,
    });
  }
}
