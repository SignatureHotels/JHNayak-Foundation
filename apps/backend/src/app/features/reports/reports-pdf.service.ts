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

            console.log(`[PDF DEBUG] Initializing NEW S3 Client for region: ${region}`);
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
            console.log(`[PDF DEBUG] Entering getSignedPdfUrl with path: '${filePath}'`);

            // 1. Determine target region
            // If explicit override exists, use it. Otherwise, default to current environment region.
            // If nothing is set, fall back to ap-south-1 where the bucket primary is.
            const targetRegion = process.env.REPORTS_AWS_REGION || process.env.AWS_REGION || 'ap-south-1';
            const { bucketName } = this.config;

            console.log(`[PDF DEBUG] Target Region identified: ${targetRegion}. Bucket: ${bucketName}`);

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

            console.log(`[PDF DEBUG] Generated S3 Presigned URL for region ${targetRegion} (first 80 chars): ${signedUrl.substring(0, 80)}...`);
            return { pdf_url: signedUrl };
        } catch (error) {
            console.error(`[PDF DEBUG] Failed to generate S3 presigned URL for path: ${filePath}`, error);
            throw new InternalServerErrorException('Failed to generate PDF URL');
        }
    }
}
