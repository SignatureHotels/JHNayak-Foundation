import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
    constructor(private readonly mailerService: MailerService) { }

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
            console.error('Error sending email:', error);
            throw error;
        }
    }
}
