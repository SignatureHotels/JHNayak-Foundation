import { Injectable } from '@nestjs/common';
import type { PageContentResponse } from '@jhnayak-workspace/shared-utility';
import { parseStoriesSections } from '@jhnayak-workspace/shared-utility';
import { ContentPagesService } from '../content/pages/content-pages.service';
import type { UpdateStoriesContentDto } from './dto/update-stories-content.dto';
import { STORIES_PAGE_SLUG } from './stories.constants';

@Injectable()
export class StoriesService {
  constructor(private readonly contentPagesService: ContentPagesService) {}

  async getContent(): Promise<PageContentResponse> {
    const page = await this.contentPagesService.getPageBySlug(
      STORIES_PAGE_SLUG
    );

    return {
      ...page,
      sections: parseStoriesSections(page.sections),
    };
  }

  async updateContent(
    payload: UpdateStoriesContentDto
  ): Promise<PageContentResponse> {
    const normalizedSections = parseStoriesSections(payload.sections);

    return this.contentPagesService.updatePageBySlug(STORIES_PAGE_SLUG, {
      title: payload.title,
      sections: normalizedSections,
    });
  }
}
