import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export function getConfigValue(
    configService: ConfigService,
    key: string,
    required = true
): string | undefined {
    const value = configService.get<string>(key)?.trim();
    if (required && !value) {
        throw new InternalServerErrorException(`${key} is not configured`);
    }
    return value || undefined;
}

export function getPositiveIntConfig(
    configService: ConfigService,
    key: string,
    defaultValue?: number
): number {
    const raw = getConfigValue(configService, key, defaultValue === undefined);
    if (!raw) {
        if (defaultValue !== undefined) {
            return defaultValue;
        }
        throw new InternalServerErrorException(`${key} is not configured`);
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new InternalServerErrorException(`${key} must be a positive integer`);
    }
    return parsed;
}

export function getAwsCredentials(configService: ConfigService): {
    accessKeyId: string;
    secretAccessKey: string;
} {
    return {
        accessKeyId: getConfigValue(configService, 'AWS_ACCESS_KEY_ID', true)!,
        secretAccessKey: getConfigValue(configService, 'AWS_SECRET_ACCESS_KEY', true)!,
    };
}

/** S3 region for reports/transcripts PDF buckets. */
export function getReportsS3Region(configService: ConfigService): string {
    return (
        getConfigValue(configService, 'REPORTS_S3_REGION', false) ||
        getConfigValue(configService, 'AWS_REGION', true)!
    );
}

/** AWS region for Secrets Manager (transcript audio signing key). */
export function getSecretsManagerRegion(configService: ConfigService): string {
    return (
        getConfigValue(configService, 'AWS_SECRETS_MANAGER_REGION', false) ||
        getConfigValue(configService, 'AWS_REGION', true)!
    );
}
