import { Injectable } from '@nestjs/common';
import type { PageContentResponse } from '@jhnayak-workspace/shared-utility';
import { parseHomeSections } from '@jhnayak-workspace/shared-utility';
import { ContentPagesService } from '../content/pages/content-pages.service';
import { HOME_PAGE_SLUG } from './home.constants';
import type { UpdateHomeContentDto } from './dto/update-home-content.dto';

@Injectable()
export class HomeService {
  constructor(private readonly contentPagesService: ContentPagesService) {}

  async getContent(): Promise<PageContentResponse> {
    const page = await this.contentPagesService.getPageBySlug(HOME_PAGE_SLUG);

    return {
      ...page,
      sections: parseHomeSections(page.sections),
    };
  }

  async updateContent(
    payload: UpdateHomeContentDto
  ): Promise<PageContentResponse> {
    const normalizedSections = parseHomeSections(payload.sections);

    return this.contentPagesService.updatePageBySlug(HOME_PAGE_SLUG, {
      title: payload.title,
      sections: normalizedSections,
    });
  }
}
