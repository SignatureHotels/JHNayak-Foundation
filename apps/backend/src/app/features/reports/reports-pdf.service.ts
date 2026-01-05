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
            bucketName: process.env.REPORTS_S3_BUCKET || 'ef-stocks-reports-dev',
            transcriptsBucketName: process.env.TRANSCRIPTS_S3_BUCKET || 'ef-stocks-transcripts-dev',
        };
    }

    /**
     * Generates a presigned S3 URL for the requested PDF file.
     * This bypasses CloudFront to avoid origin configuration issues.
     * @param filePath Relative path or full S3 path to the PDF
     * @param overrideBucket Optional bucket name to use instead of the default
     * @returns Presigned URL object
     */
    async getSignedPdfUrl(filePath: string, overrideBucket?: string): Promise<{ pdf_url: string }> {
        try {
            // 1. Determine target region
            // HARDCODED to ap-south-1 to avoid PermanentRedirect in production env (us-east-1)
            // The bucket strictly requires the regional endpoint.
            const targetRegion = 'ap-south-1';
            const { bucketName: defaultBucket, transcriptsBucketName } = this.config;

            // 2. Get the appropriate regional client
            const client = this.getS3Client(targetRegion);

            // 3. Sanitize path: Remove leading slash if present
            let cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
            let finalBucket = overrideBucket;

            if (!finalBucket) {
                // If it's a transcript document, use the transcripts bucket
                if (cleanPath.includes('earnings_call_documents')) {
                    finalBucket = transcriptsBucketName;
                } else {
                    finalBucket = defaultBucket;
                }
            }

            // Handle potential bucket name prefix in the path
            // e.g. /ef-stocks-reports-dev/Weekly/... or /ef-stocks-something/folder/...
            const pathSegments = cleanPath.split('/');

            // Heuristic: If the first segment starts with 'ef-stocks-', it's explicitly a bucket name
            if (pathSegments.length > 1 && pathSegments[0].startsWith('ef-stocks-')) {
                finalBucket = pathSegments[0];
                cleanPath = pathSegments.slice(1).join('/');
            } else if (cleanPath.startsWith(finalBucket + '/')) {
                // Legacy check for exact bucket match
                cleanPath = cleanPath.slice(finalBucket.length + 1);
            }

            // 5. Create the S3 Command with response header overrides
            const command = new GetObjectCommand({
                Bucket: finalBucket,
                Key: cleanPath,
                ResponseContentType: 'application/pdf',
                ResponseContentDisposition: 'inline',
            });

            // Log for debugging (will be visible in backend logs)
            console.log(`[ReportsPdfService] Generating signed URL. Input Path: ${filePath}, Final Bucket: ${finalBucket}, Final Key: ${cleanPath}`);

            // 6. Generate presigned URL (1 hour expiry)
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
