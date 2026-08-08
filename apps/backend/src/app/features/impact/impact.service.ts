import { Injectable } from '@nestjs/common';
import type { PageContentResponse } from '@jhnayak-workspace/shared-utility';
import { parseImpactSections } from '@jhnayak-workspace/shared-utility';
import { ContentPagesService } from '../content/pages/content-pages.service';
import { IMPACT_PAGE_SLUG } from './impact.constants';
import type { UpdateImpactContentDto } from './dto/update-impact-content.dto';

@Injectable()
export class ImpactService {
  constructor(private readonly contentPagesService: ContentPagesService) {}

  async getContent(): Promise<PageContentResponse> {
    const page = await this.contentPagesService.getPageBySlug(IMPACT_PAGE_SLUG);

    return {
      ...page,
      sections: parseImpactSections(page.sections),
    };
  }

  async updateContent(
    payload: UpdateImpactContentDto
  ): Promise<PageContentResponse> {
    const normalizedSections = parseImpactSections(payload.sections);

    return this.contentPagesService.updatePageBySlug(IMPACT_PAGE_SLUG, {
      title: payload.title,
      sections: normalizedSections,
    });
  }
}
