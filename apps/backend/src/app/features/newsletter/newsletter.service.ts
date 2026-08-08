import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import {
  parseProgramsSections,
  parseStoriesSections,
} from '@jhnayak-workspace/shared-utility';
import { QueryEngine } from '../../common/query-engine';
import { MailService } from '../../mail/mail.service';
import {
  escapeHtml,
  resolvePortalUrl,
} from '../../mail/transactional-mail.util';
import { ContentPagesService } from '../content/pages/content-pages.service';
import type { SendNewsletterCampaignDto } from './dto/newsletter.dto';

type SubscriberRow = {
  id: number;
  email: string;
  status: string;
  unsubscribe_token: string;
};

type CampaignContent = {
  id: string;
  type: 'story' | 'program';
  title: string;
  summary: string;
  categoryLabel: string;
  location: string;
  urlPath: string;
};

@Injectable()
export class NewsletterService {
  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly contentPagesService: ContentPagesService,
    private readonly mailService: MailService,
    private readonly configService: ConfigService
  ) {}

  async subscribe(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const token = randomUUID();

    await this.queryEngine.executeSql`
      INSERT INTO public.newsletter_subscribers (
        email,
        status,
        unsubscribe_token,
        subscribed_at,
        confirmed_at,
        updated_at
      )
      VALUES (${normalizedEmail}, 'active', ${token}, NOW(), NOW(), NOW())
      ON CONFLICT (email)
      DO UPDATE SET
        status = 'active',
        unsubscribed_at = NULL,
        confirmed_at = COALESCE(public.newsletter_subscribers.confirmed_at, NOW()),
        updated_at = NOW()
    `;

    this.mailService.queueUserEmail(
      normalizedEmail,
      'Welcome to JH Nayak Foundation stories',
      'Thank you for subscribing. We will share meaningful updates from JH Nayak Foundation.',
      this.buildWelcomeEmail()
    );

    return {
      success: true,
      message: 'You are subscribed to JH Nayak Foundation updates.',
    };
  }

  async unsubscribe(token: string) {
    if (!token?.trim()) {
      throw new BadRequestException('Unsubscribe token is required');
    }

    const result = await this.queryEngine.executeSql`
      UPDATE public.newsletter_subscribers
      SET status = 'unsubscribed',
          unsubscribed_at = NOW(),
          updated_at = NOW()
      WHERE unsubscribe_token = ${token.trim()}
      RETURNING email
    `;

    if (result.rows.length === 0) {
      return {
        title: 'Unsubscribe link expired',
        message:
          'We could not find this subscription. You may already be unsubscribed.',
      };
    }

    return {
      title: 'You have been unsubscribed',
      message:
        'You will no longer receive JH Nayak Foundation newsletter emails.',
    };
  }

  async sendContentUpdate(payload: SendNewsletterCampaignDto) {
    const content = await this.resolveCampaignContent(payload);
    const subscribers = await this.getActiveSubscribers();

    if (subscribers.length === 0) {
      throw new BadRequestException('No active newsletter subscribers found');
    }

    const subject =
      payload.subject?.trim() ||
      `New ${content.type === 'story' ? 'story' : 'program'}: ${content.title}`;
    const campaignResult = await this.queryEngine.executeSql`
      INSERT INTO public.newsletter_campaigns (
        content_type,
        content_id,
        subject,
        preview,
        status,
        recipient_count,
        sent_at
      )
      VALUES (
        ${content.type},
        ${content.id},
        ${subject},
        ${content.summary},
        'sent',
        ${subscribers.length},
        NOW()
      )
      RETURNING id
    `;
    const campaignId = Number(campaignResult.rows[0]?.id);

    for (const subscriber of subscribers) {
      await this.queryEngine.executeSql`
        INSERT INTO public.newsletter_campaign_recipients (
          campaign_id,
          subscriber_id,
          email,
          status
        )
        VALUES (${campaignId}, ${subscriber.id}, ${subscriber.email}, 'queued')
      `;

      this.mailService.queueUserEmail(
        subscriber.email,
        subject,
        this.buildContentEmailText(content, subscriber.unsubscribe_token),
        this.buildContentEmailHtml(content, subscriber.unsubscribe_token)
      );
    }

    return {
      success: true,
      campaignId,
      recipientCount: subscribers.length,
      message: `Newsletter queued for ${subscribers.length} subscriber(s).`,
    };
  }

  private async getActiveSubscribers(): Promise<SubscriberRow[]> {
    const result = await this.queryEngine.executeSql`
      SELECT id, email, status, unsubscribe_token
      FROM public.newsletter_subscribers
      WHERE status = 'active'
      ORDER BY subscribed_at ASC
    `;

    return result.rows as SubscriberRow[];
  }

  private async resolveCampaignContent(
    payload: SendNewsletterCampaignDto
  ): Promise<CampaignContent> {
    if (payload.contentType === 'story') {
      return this.resolveStoryContent(payload.itemId);
    }
    return this.resolveProgramContent(payload.itemId);
  }

  private async resolveStoryContent(itemId?: string): Promise<CampaignContent> {
    const page = await this.contentPagesService.getPageBySlug('stories');
    const { catalog } = parseStoriesSections(page.sections);
    const categoryById = new Map(
      catalog.categories.map((category) => [category.id, category.label])
    );
    const stories = [...catalog.stories].sort(
      (left, right) =>
        this.getCreatedTime(right.createdAt) -
        this.getCreatedTime(left.createdAt)
    );
    const story = itemId
      ? stories.find((item) => item.id === itemId)
      : stories[0];

    if (!story) {
      throw new NotFoundException('Story not found');
    }

    return {
      id: story.id,
      type: 'story',
      title: story.title,
      summary: story.excerpt,
      categoryLabel: categoryById.get(story.categoryId) ?? 'Story',
      location: story.location,
      urlPath: '/stories',
    };
  }

  private async resolveProgramContent(
    itemId?: string
  ): Promise<CampaignContent> {
    const page = await this.contentPagesService.getPageBySlug('programs');
    const { catalog } = parseProgramsSections(page.sections);
    const categoryById = new Map(
      catalog.categories.map((category) => [category.id, category.label])
    );
    const programs = [...catalog.programs].sort(
      (left, right) =>
        this.getCreatedTime(right.createdAt) -
        this.getCreatedTime(left.createdAt)
    );
    const program = itemId
      ? programs.find((item) => item.id === itemId)
      : programs[0];

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    return {
      id: program.id,
      type: 'program',
      title: program.title,
      summary: program.summary,
      categoryLabel: categoryById.get(program.categoryId) ?? 'Program',
      location: program.location,
      urlPath: '/programs',
    };
  }

  private getCreatedTime(createdAt?: string) {
    const parsed = createdAt ? Date.parse(createdAt) : 0;
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private buildWelcomeEmail() {
    return `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1b4332">
        <h1 style="margin:0 0 12px">Welcome to JH Nayak Foundation</h1>
        <p>Thank you for subscribing. We will share thoughtful updates about new stories, programs, and community impact.</p>
      </div>
    `;
  }

  private buildContentEmailText(content: CampaignContent, token: string) {
    return [
      content.title,
      `${content.categoryLabel}${
        content.location ? ` • ${content.location}` : ''
      }`,
      content.summary,
      `Read more: ${this.getPublicUrl(content.urlPath)}`,
      `Unsubscribe: ${this.getUnsubscribeUrl(token)}`,
    ].join('\n\n');
  }

  private buildContentEmailHtml(content: CampaignContent, token: string) {
    const url = this.getPublicUrl(content.urlPath);
    const unsubscribeUrl = this.getUnsubscribeUrl(token);

    return `
      <div style="font-family:Arial,sans-serif;line-height:1.65;color:#26342f;max-width:640px;margin:0 auto">
        <p style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#1b4332;font-weight:700">${escapeHtml(
          content.categoryLabel
        )}</p>
        <h1 style="font-size:30px;line-height:1.2;color:#003d2b;margin:0 0 14px">${escapeHtml(
          content.title
        )}</h1>
        <p style="font-size:16px;color:#4f5a55">${escapeHtml(
          content.summary
        )}</p>
        ${
          content.location
            ? `<p style="font-weight:700;color:#4f5a55">${escapeHtml(
                content.location
              )}</p>`
            : ''
        }
        <p style="margin:28px 0">
          <a href="${escapeHtml(
            url
          )}" style="background:#fb8500;color:#003d2b;padding:14px 22px;text-decoration:none;font-weight:700;display:inline-block">Read on the website</a>
        </p>
        <hr style="border:none;border-top:1px solid #e4e7e2;margin:28px 0" />
        <p style="font-size:12px;color:#6b746f">You are receiving this because you subscribed to JH Nayak Foundation updates. <a href="${escapeHtml(
          unsubscribeUrl
        )}">Unsubscribe</a></p>
      </div>
    `;
  }

  private getPublicUrl(path: string) {
    const base =
      resolvePortalUrl(this.configService) ?? 'http://localhost:3000/';
    return new URL(path.replace(/^\/+/, ''), base).toString();
  }

  private getUnsubscribeUrl(token: string) {
    const apiBase =
      this.configService.get<string>('API_URL')?.trim() ||
      `http://localhost:${this.configService.get<string>('PORT') || '8080'}`;
    return `${apiBase.replace(/\/+$/, '')}/newsletter/unsubscribe/${token}`;
  }
}
