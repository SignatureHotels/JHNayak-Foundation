import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import * as path from 'path';
import {
  ADDING_NEW_STOCKS_ALERTS_ENV,
  normalizeMailRecipients,
  parseMailRecipients,
} from './mail-recipients.helpers';

function safeAttachmentFilename(original?: string): string {
  const raw = original
    ? path.basename(String(original).replace(/\\/g, '/'))
    : 'report.pdf';
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  const base = cleaned.length > 0 ? cleaned : 'report';
  return /\.pdf$/i.test(base) ? base : `${base}.pdf`;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly configService: ConfigService
  ) {}

  /**
   * Recipients for stock add / delete / restore audit emails (`ADDING_NEW_STOCKS_ALERTS`).
   * Accepts one email or a comma/semicolon-separated list in env.
   */
  getAddingNewStocksAlertRecipients(): string[] {
    return parseMailRecipients(
      this.configService.get<string>(ADDING_NEW_STOCKS_ALERTS_ENV)
    );
  }

  /**
   * Fire-and-forget delivery (same pattern as share-report): returns immediately;
   * SMTP runs on the microtask queue so the HTTP handler is not blocked.
   * `to` may be a single address or an array; multiple env-style strings are normalized.
   */
  queueUserEmail(
    to: string | string[],
    subject: string,
    text: string,
    html?: string,
    attachment?: any
  ): void {
    const recipients = normalizeMailRecipients(to);
    if (recipients.length === 0) {
      this.logger.warn('queueUserEmail called with no valid recipients, skipping');
      return;
    }

    void Promise.resolve()
      .then(() => this.sendUserEmail(recipients, subject, text, html, attachment))
      .catch((err) =>
        this.logger.error(
          `Background email failed (to=${recipients.join(', ')}):`,
          err
        )
      );
  }

  async sendUserEmail(
    to: string | string[],
    subject: string,
    text: string,
    html?: string,
    attachment?: any
  ) {
    const recipients = normalizeMailRecipients(to);
    if (recipients.length === 0) {
      throw new Error('At least one valid recipient email is required');
    }

    try {
      const attachments = attachment
        ? [
            {
              filename: safeAttachmentFilename(attachment.originalname),
              content: attachment.buffer,
            },
          ]
        : [];

      await this.mailerService.sendMail({
        to: recipients,
        subject,
        text,
        html: html || text,
        attachments,
      });

      return { success: true, message: 'Email sent successfully' };
    } catch (error) {
      this.logger.error('Error sending email:', error);
      throw error;
    }
  }
}
