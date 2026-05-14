import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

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
        to: string,
        subject: string,
        text: string,
        html?: string,
        attachment?: any
    ): void {
        void Promise.resolve()
            .then(() => this.sendUserEmail(to, subject, text, html, attachment))
            .catch((err) =>
                this.logger.error(`Background email failed (to=${to}):`, err)
            );
    }

    async sendUserEmail(
        to: string,
        subject: string,
        text: string,
        html?: string,
        attachment?: any
    ) {
        try {
            const attachments = attachment
                ? [
                    {
                        filename: attachment.originalname || 'report.pdf',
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
