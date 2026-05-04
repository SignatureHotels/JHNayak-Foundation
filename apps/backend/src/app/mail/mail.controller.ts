import {
    Controller,
    Post,
    Body,
    Request,
    UseInterceptors,
    UploadedFile,
    BadRequestException,
    UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
    constructor(private readonly mailService: MailService) { }

    @Post('share-report')
    @UseInterceptors(FileInterceptor('file'))
    async shareReport(
        @Request() req: { user?: { sub?: unknown } },
        @Body('to') to: string,
        @Body('subject') subject: string,
        @Body('message') message: string,
        @Body('htmlBody') htmlBody: string,
        @UploadedFile() file?: any
    ) {
        if (req.user?.sub == null) {
            throw new UnauthorizedException('Authentication required');
        }
        if (!to) {
            throw new BadRequestException('Recipient email is required');
        }

        this.mailService.queueUserEmail(
            to,
            subject || 'Research Report',
            message || 'Please find the attached report.',
            htmlBody,
            file
        );

        return { success: true, message: 'Email queued for sending' };
    }
}
