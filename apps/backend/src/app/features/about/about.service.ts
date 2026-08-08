import { Injectable } from '@nestjs/common';
import type { PageContentResponse } from '@jhnayak-workspace/shared-utility';
import { parseAboutSections } from '@jhnayak-workspace/shared-utility';
import { ContentPagesService } from '../content/pages/content-pages.service';
import { ABOUT_PAGE_SLUG } from './about.constants';
import type { UpdateAboutContentDto } from './dto/update-about-content.dto';

@Injectable()
export class AboutService {
  constructor(private readonly contentPagesService: ContentPagesService) {}

  async getContent(): Promise<PageContentResponse> {
    const page = await this.contentPagesService.getPageBySlug(ABOUT_PAGE_SLUG);

    return {
      ...page,
      sections: parseAboutSections(page.sections),
    };
  }

  async updateContent(
    payload: UpdateAboutContentDto
  ): Promise<PageContentResponse> {
    const normalizedSections = parseAboutSections(payload.sections);

    return this.contentPagesService.updatePageBySlug(ABOUT_PAGE_SLUG, {
      title: payload.title,
      sections: normalizedSections,
    });
  }
}
