import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl as getS3SignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class ReportsPdfService {
    private s3Clients: Map<string, S3Client> = new Map();

    private getS3Client(region: string): S3Client {
        if (!this.s3Clients.has(region)) {
            const credentials = {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
            };

            this.s3Clients.set(region, new S3Client({
                region: region,
                credentials,
            }));
        }
        return this.s3Clients.get(region)!;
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

            // 1. Determine target region
            // HARDCODED to ap-south-1 to avoid PermanentRedirect in production env (us-east-1)
            // The bucket strictly requires the regional endpoint.
            const targetRegion = 'ap-south-1';
            const { bucketName } = this.config;

            // 2. Get the appropriate regional client
            const client = this.getS3Client(targetRegion);

            // 3. Sanitize path: Remove leading slash if present
            const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;

            // 4. Create the S3 Command with response header overrides
            const command = new GetObjectCommand({
                Bucket: bucketName,
                Key: cleanPath,
                ResponseContentType: 'application/pdf',
                ResponseContentDisposition: 'inline',
            });

            // 5. Generate presigned URL (1 hour expiry)
            // The signer will use the client's configured region to build the correct endpoint/signature
            const signedUrl = await getS3SignedUrl(client, command, {
                expiresIn: 3600,
            });

            return { pdf_url: signedUrl };
        } catch (error) {
            throw new InternalServerErrorException('Failed to generate PDF URL');
        }
    }
}
