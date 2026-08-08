import { Injectable } from '@nestjs/common';
import type { PageContentResponse } from '@jhnayak-workspace/shared-utility';
import { parseGetInvolvedSections } from '@jhnayak-workspace/shared-utility';
import { ContentPagesService } from '../content/pages/content-pages.service';
import type { UpdateGetInvolvedContentDto } from './dto/update-get-involved-content.dto';
import { GET_INVOLVED_PAGE_SLUG } from './get-involved.constants';

@Injectable()
export class GetInvolvedService {
  constructor(private readonly contentPagesService: ContentPagesService) {}

  async getContent(): Promise<PageContentResponse> {
    const page = await this.contentPagesService.getPageBySlug(
      GET_INVOLVED_PAGE_SLUG
    );

    return {
      ...page,
      sections: parseGetInvolvedSections(page.sections),
    };
  }

  async updateContent(
    payload: UpdateGetInvolvedContentDto
  ): Promise<PageContentResponse> {
    const normalizedSections = parseGetInvolvedSections(payload.sections);

    return this.contentPagesService.updatePageBySlug(GET_INVOLVED_PAGE_SLUG, {
      title: payload.title,
      sections: normalizedSections,
    });
  }
}
