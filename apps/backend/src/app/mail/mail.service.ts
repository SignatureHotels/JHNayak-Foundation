import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import * as path from 'path';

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

    constructor(private readonly mailerService: MailerService) { }

    /**
     * Fire-and-forget delivery (same pattern as share-report): returns immediately;
     * SMTP runs on the microtask queue so the HTTP handler is not blocked.
     * Callers supply the final subject/body (including any links) they want delivered.
     */
    queueUserEmail(
        to: string | string[],
        subject: string,
        text: string,
        html?: string,
        attachment?: any
    ): void {
        const recipients = Array.isArray(to) ? to.join(', ') : to;
        void Promise.resolve()
            .then(() => this.sendUserEmail(to, subject, text, html, attachment))
            .catch((err) =>
                this.logger.error(`Background email failed (to=${recipients}):`, err)
            );
    }

    async sendUserEmail(
        to: string | string[],
        subject: string,
        text: string,
        html?: string,
        attachment?: any
    ) {
        try {
            const attachments = attachment
                ? [
                    {
                        filename: safeAttachmentFilename(
                            attachment.originalname
                        ),
                        content: attachment.buffer,
                    },
                ]
                : [];

            await this.mailerService.sendMail({
                to,
                subject,
                text,
                html: html || text, // Use html if provided, fallback to text
                attachments,
            });

            return { success: true, message: 'Email sent successfully' };
        } catch (error) {
            this.logger.error('Error sending email:', error);
            throw error;
        }
    }
}
