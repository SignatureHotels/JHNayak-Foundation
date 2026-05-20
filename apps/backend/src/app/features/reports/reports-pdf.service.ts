import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, GetObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl as getS3SignedUrl } from '@aws-sdk/s3-request-presigner';
import {
    getAwsCredentials,
    getConfigValue,
    getPositiveIntConfig,
    getReportsS3Region,
} from '../../common/aws/aws-config.util';

/** Top-level S3 key prefixes for report objects (not bucket names). */
const REPORT_OBJECT_PREFIXES = new Set([
    'Weekly',
    'Monthly',
    'Quarterly',
    'Annual',
    'earnings_call_documents',
]);

@Injectable()
export class ReportsPdfService {
    private readonly logger = new Logger(ReportsPdfService.name);
    private s3Clients: Map<string, S3Client> = new Map();

    constructor(private readonly configService: ConfigService) {}

    private getS3Client(region: string): S3Client {
        if (!this.s3Clients.has(region)) {
            this.s3Clients.set(
                region,
                new S3Client({
                    region,
                    credentials: getAwsCredentials(this.configService),
                })
            );
        }
        return this.s3Clients.get(region)!;
    }

    private getReportsBucket(required = true): string | undefined {
        return getConfigValue(this.configService, 'REPORTS_S3_BUCKET', required);
    }

    private getTranscriptsBucket(required = true): string | undefined {
        return getConfigValue(this.configService, 'TRANSCRIPTS_S3_BUCKET', required);
    }

    private get s3Region(): string {
        return getReportsS3Region(this.configService);
    }

    private get presignedUrlExpiresSeconds(): number {
        return getPositiveIntConfig(
            this.configService,
            'S3_PRESIGNED_URL_EXPIRES_SECONDS',
            3600
        );
    }

    private get configuredBucketNames(): Set<string> {
        const buckets = new Set<string>();
        const reports = this.getReportsBucket(false);
        const transcripts = this.getTranscriptsBucket(false);
        if (reports) {
            buckets.add(reports);
        }
        if (transcripts) {
            buckets.add(transcripts);
        }
        const extra = getConfigValue(this.configService, 'S3_ADDITIONAL_BUCKETS', false);
        if (extra) {
            extra.split(',').forEach((name) => {
                const trimmed = name.trim();
                if (trimmed) {
                    buckets.add(trimmed);
                }
            });
        }
        return buckets;
    }

    /**
     * Resolves bucket + object key from a DB `file_url` value.
     * Uses REPORTS_S3_BUCKET / TRANSCRIPTS_S3_BUCKET (and optional S3_ADDITIONAL_BUCKETS) from env.
     */
    private resolveBucketAndKey(
        filePath: string,
        overrideBucket?: string
    ): { bucket: string; key: string } {
        let cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;

        if (overrideBucket) {
            return {
                bucket: overrideBucket,
                key: this.stripBucketPrefix(cleanPath, overrideBucket),
            };
        }

        const segments = cleanPath.split('/');
        if (segments.length > 1) {
            const [first, second, ...rest] = segments;
            if (this.isBucketPrefix(first, second)) {
                return {
                    bucket: first,
                    key: [second, ...rest].join('/'),
                };
            }
        }

        if (cleanPath.includes('earnings_call_documents')) {
            const bucket = this.getTranscriptsBucket(true)!;
            return { bucket, key: this.stripBucketPrefix(cleanPath, bucket) };
        }

        const bucket = this.getReportsBucket(true)!;
        return { bucket, key: this.stripBucketPrefix(cleanPath, bucket) };
    }

    private stripBucketPrefix(path: string, bucket: string): string {
        const prefix = `${bucket}/`;
        return path.startsWith(prefix) ? path.slice(prefix.length) : path;
    }

    private isBucketPrefix(firstSegment: string, secondSegment: string): boolean {
        if (this.configuredBucketNames.has(firstSegment)) {
            return true;
        }

        if (REPORT_OBJECT_PREFIXES.has(secondSegment)) {
            return !REPORT_OBJECT_PREFIXES.has(firstSegment);
        }

        return false;
    }

    async objectExists(filePath: string, overrideBucket?: string): Promise<boolean> {
        try {
            const client = this.getS3Client(this.s3Region);
            const { bucket, key } = this.resolveBucketAndKey(filePath, overrideBucket);

            if (!key) {
                return false;
            }

            await client.send(
                new HeadObjectCommand({
                    Bucket: bucket,
                    Key: key,
                })
            );

            return true;
        } catch (error: unknown) {
            const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
            if (
                err.name === 'NotFound' ||
                err.name === 'NoSuchKey' ||
                err.$metadata?.httpStatusCode === 404
            ) {
                return false;
            }

            this.logger.warn(`S3 HeadObject failed for path: ${filePath}`, error);
            return false;
        }
    }

    async getSignedPdfUrl(filePath: string, overrideBucket?: string): Promise<{ pdf_url: string }> {
        try {
            const targetRegion = this.s3Region;
            const client = this.getS3Client(targetRegion);
            const { bucket: finalBucket, key: cleanPath } = this.resolveBucketAndKey(
                filePath,
                overrideBucket
            );

            if (!cleanPath) {
                throw new InternalServerErrorException('Invalid file path');
            }

            const command = new GetObjectCommand({
                Bucket: finalBucket,
                Key: cleanPath,
                ResponseContentType: 'application/pdf',
                ResponseContentDisposition: 'inline',
            });

            this.logger.log(
                `Generating signed URL. Input: ${filePath}, Bucket: ${finalBucket}, Key: ${cleanPath}, Region: ${targetRegion}`
            );

            const signedUrl = await getS3SignedUrl(client, command, {
                expiresIn: this.presignedUrlExpiresSeconds,
            });

            return { pdf_url: signedUrl };
        } catch (error) {
            if (error instanceof InternalServerErrorException) {
                this.logger.error(
                    `PDF URL config error for path ${filePath}: ${error.message}`
                );
                throw error;
            }
            this.logger.error(`Failed to generate PDF URL for path: ${filePath}`, error);
            throw new InternalServerErrorException('Failed to generate PDF URL');
        }
    }
}
