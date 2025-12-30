import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl as getS3SignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class ReportsPdfService {
    private s3Client: S3Client;

    constructor() {
        const region = process.env.AWS_REGION || 'ap-south-1';
        const credentials = {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        };

        this.s3Client = new S3Client({
            region: region,
            credentials,
        });
    }

    private get config() {
        return {
            // Fallback to the reports bucket if not explicitly provided
            bucketName: process.env.REPORTS_S3_BUCKET || 'ef-stocks-reports-dev',
        };
    }

    /**
     * Generates a presigned S3 URL for the requested PDF file.
     * This bypasses CloudFront to avoid origin configuration issues.
     * @param filePath Relative path to the PDF in S3 (e.g., /Monthly/JD/Monthly_Report.pdf)
     * @returns Presigned URL object
     */
    async getSignedPdfUrl(filePath: string): Promise<{ pdf_url: string }> {
        try {
            console.log(`[PDF DEBUG] Entering getSignedPdfUrl with path: '${filePath}'`);
            const { bucketName } = this.config;

            // 1. Sanitize path: Remove leading slash if present
            const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
            console.log(`[PDF DEBUG] Using direct S3 access to bucket: ${bucketName}, path: ${cleanPath}`);

            // 2. Create the S3 Command with response header overrides
            const command = new GetObjectCommand({
                Bucket: bucketName,
                Key: cleanPath,
                ResponseContentType: 'application/pdf',
                ResponseContentDisposition: 'inline',
            });

            // 3. Generate presigned URL (1 hour expiry)
            const signedUrl = await getS3SignedUrl(this.s3Client, command, {
                expiresIn: 3600,
            });

            console.log(`[PDF DEBUG] Generated S3 Presigned URL (first 100 chars): ${signedUrl.substring(0, 100)}...`);
            return { pdf_url: signedUrl };
        } catch (error) {
            console.error(`[PDF DEBUG] Failed to generate S3 presigned URL for path: ${filePath}`, error);
            throw new InternalServerErrorException('Failed to generate PDF URL');
        }
    }
}
