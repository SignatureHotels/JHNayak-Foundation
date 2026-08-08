import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import * as path from 'path';
import { normalizeMailRecipients } from './mail-recipients.helpers';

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

  constructor(private readonly mailerService: MailerService) {}

  /**
   * Fire-and-forget delivery: returns immediately;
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
