import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Request } from 'express';
import {
  buildUploadFilename,
  ensureUploadsDir,
  toPublicUploadPath,
} from './upload.paths';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/ogg',
]);

const MAX_FILE_BYTES = 50 * 1024 * 1024;

@Controller('content')
export class ContentUploadController {
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (
          _req: Request,
          _file: Express.Multer.File,
          cb: (error: Error | null, destination: string) => void
        ) => {
          try {
            cb(null, ensureUploadsDir());
          } catch (error) {
            cb(error as Error, '');
          }
        },
        filename: (
          _req: Request,
          file: Express.Multer.File,
          cb: (error: Error | null, filename: string) => void
        ) => {
          cb(null, buildUploadFilename(file.originalname || 'image.jpg'));
        },
      }),
      limits: { fileSize: MAX_FILE_BYTES },
      fileFilter: (
        _req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null, acceptFile: boolean) => void
      ) => {
        if (!ALLOWED_MIME.has(file.mimetype)) {
          cb(
            new Error(
              'Only JPEG, PNG, WebP, GIF, MP4, WebM, or OGG files are allowed'
            ),
            false
          );
          return;
        }
        cb(null, true);
      },
    })
  )
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No media file provided');
    }

    const url = toPublicUploadPath(file.filename);
    return {
      url,
      filename: file.filename,
      mimeType: file.mimetype,
      size: file.size,
    };
  }
}
