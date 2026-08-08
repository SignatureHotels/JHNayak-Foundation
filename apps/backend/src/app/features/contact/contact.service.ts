import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  ContactPageSections,
  ContactMessageResponse,
  CreateContactMessageRequest,
  PageContentResponse,
} from '@jhnayak-workspace/shared-utility';
import { parseContactSections } from '@jhnayak-workspace/shared-utility';
import { QueryEngine } from '../../common/query-engine';
import { MailService } from '../../mail/mail.service';
import { escapeHtml } from '../../mail/transactional-mail.util';
import { ContentPagesService } from '../content/pages/content-pages.service';
import { CONTACT_PAGE_SLUG } from './contact.constants';
import type { UpdateContactContentDto } from './dto/update-contact-content.dto';

type ContactInsertRow = {
  id: number;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable()
export class ContactService {
  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
    private readonly contentPagesService: ContentPagesService
  ) {}

  async getContent(): Promise<PageContentResponse> {
    const page = await this.contentPagesService.getPageBySlug(CONTACT_PAGE_SLUG);
    return { ...page, sections: parseContactSections(page.sections) };
  }

  async updateContent(payload: UpdateContactContentDto): Promise<PageContentResponse> {
    const sections: ContactPageSections = parseContactSections(payload.sections);
    return this.contentPagesService.updatePageBySlug(CONTACT_PAGE_SLUG, {
      title: payload.title,
      sections,
    });
  }

  async createMessage(
    payload: CreateContactMessageRequest
  ): Promise<ContactMessageResponse> {
    const message = this.normalizeMessage(payload);

    const result = await this.queryEngine.executeSql`
      INSERT INTO public.contact_messages (
        full_name,
        email,
        subject,
        message
      )
      VALUES (
        ${message.fullName},
        ${message.email},
        ${message.subject},
        ${message.message}
      )
      RETURNING id
    `;

    const row = result.rows[0] as ContactInsertRow;
    this.queueNotificationEmail(row.id, message);

    return {
      id: row.id,
      status: 'received',
      message: 'Message received. Our team will respond within 24 hours.',
    };
  }

  private normalizeMessage(
    payload: CreateContactMessageRequest
  ): CreateContactMessageRequest {
    const fullName = payload.fullName?.trim();
    const email = payload.email?.trim().toLowerCase();
    const subject = payload.subject?.trim();
    const message = payload.message?.trim();

    if (!fullName) {
      throw new BadRequestException('Full name is required.');
    }

    if (!EMAIL_REGEX.test(email)) {
      throw new BadRequestException('Enter a valid email address.');
    }

    if (!subject) {
      throw new BadRequestException('Subject is required.');
    }

    if (!message || message.length < 10) {
      throw new BadRequestException('Message must be at least 10 characters.');
    }

    return { fullName, email, subject, message };
  }

  private queueNotificationEmail(
    id: number,
    message: CreateContactMessageRequest
  ) {
    const recipient = this.configService.get<string>('SMTP_USER')?.trim();
    if (!recipient) {
      return;
    }

    const subject = `New contact message: ${message.subject}`;
    const text = [
      `New contact message #${id}`,
      '',
      `Name: ${message.fullName}`,
      `Email: ${message.email}`,
      `Subject: ${message.subject}`,
      '',
      message.message,
    ].join('\n');

    const html = `
      <main style="font-family:Arial,sans-serif;line-height:1.6;color:#1b4332">
        <h1>New contact message #${id}</h1>
        <p><strong>Name:</strong> ${escapeHtml(message.fullName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(message.email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(message.subject)}</p>
        <hr />
        <p>${escapeHtml(message.message).replace(/\n/g, '<br />')}</p>
      </main>
    `;

    this.mailService.queueUserEmail(recipient, subject, text, html);
  }
}
