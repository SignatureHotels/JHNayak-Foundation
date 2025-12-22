import {
    Controller,
    Post,
    Body,
    UseInterceptors,
    UploadedFile,
    BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
    constructor(private readonly mailService: MailService) { }

    @Post('share-report')
    @UseInterceptors(FileInterceptor('file'))
    async shareReport(
        @Body('to') to: string,
        @Body('subject') subject: string,
        @Body('message') message: string,
        @Body('htmlBody') htmlBody: string,
        @UploadedFile() file?: any
    ) {
        if (!to) {
            throw new BadRequestException('Recipient email is required');
        }

        // Fire and forget - don't wait for SMTP
        this.mailService.sendUserEmail(
            to,
            subject || 'Research Report',
            message || 'Please find the attached report.',
            htmlBody,
            file
        ).catch(err => console.error('Background email sending failed:', err));

        return { success: true, message: 'Email queued for sending' };
    }
}
