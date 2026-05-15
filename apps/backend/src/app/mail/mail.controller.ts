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
import { ShareReportDto } from './dto/share-report.dto';
import {
  SHARE_REPORT_ALLOWED_PDF_MIMES,
  SHARE_REPORT_MAX_FILE_BYTES,
  SHARE_REPORT_OCTET_STREAM,
} from './share-report.constants';

type AuthUser = { sub?: unknown };

const PDF_MIMES = new Set<string>(SHARE_REPORT_ALLOWED_PDF_MIMES);

/**
 * F6 — Authenticated share relay + single PDF upload.
 * - Body: {@link ShareReportDto} (global ValidationPipe: email format + length bounds).
 * - File: field `file`, max {@link SHARE_REPORT_MAX_FILE_BYTES} bytes, MIME allowlist
 *   {@link SHARE_REPORT_ALLOWED_PDF_MIMES} plus {@link SHARE_REPORT_OCTET_STREAM} with `.pdf` name,
 *   or empty MIME with `.pdf` name (some clients).
 * - Recipients: any address passing {@link ShareReportDto.to} validation (product: share to anyone).
 */
@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post('share-report')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: SHARE_REPORT_MAX_FILE_BYTES },
      fileFilter: (_req, file, cb) => {
        const mime = (file.mimetype || '').toLowerCase();
        const name = (file.originalname || '').toLowerCase();
        const pdfMime = PDF_MIMES.has(mime);
        const octetPdf =
          mime === SHARE_REPORT_OCTET_STREAM && name.endsWith('.pdf');
        const unnamedPdfMime = !mime && name.endsWith('.pdf');
        if (pdfMime || octetPdf || unnamedPdfMime) {
          return cb(null, true);
        }
        return cb(
          new BadRequestException(
            `Only PDF uploads are allowed (MIME must be one of: ${[
              ...SHARE_REPORT_ALLOWED_PDF_MIMES,
              SHARE_REPORT_OCTET_STREAM,
            ].join(', ')} with .pdf filename, or empty MIME with .pdf filename)`
          ),
          false
        );
      },
    })
  )
  async shareReport(
    @Request() req: { user?: AuthUser },
    @Body() body: ShareReportDto,
    @UploadedFile() file?: { buffer?: Buffer; originalname?: string; mimetype?: string }
  ) {
    if (req.user?.sub == null) {
      throw new UnauthorizedException('Authentication required');
    }

    if (!file?.buffer?.length) {
      throw new BadRequestException(
        'A non-empty PDF attachment is required to share this report'
      );
    }

    this.mailService.queueUserEmail(
      body.to,
      body.subject || 'Research Report',
      body.message || 'Please find the attached report.',
      body.htmlBody,
      file
    );

    return { success: true, message: 'Email queued for sending' };
  }
}
