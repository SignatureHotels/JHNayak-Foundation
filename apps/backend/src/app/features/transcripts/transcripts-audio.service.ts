import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GetSecretValueCommand,
  GetSecretValueCommandOutput,
  SecretsManagerClient,
} from '@aws-sdk/client-secrets-manager';
import { getSignedUrl } from '@aws-sdk/cloudfront-signer';
import {
  getAwsCredentials,
  getConfigValue,
  getPositiveIntConfig,
  getSecretsManagerRegion,
} from '../../common/aws/aws-config.util';

@Injectable()
export class TranscriptsAudioService {
  private readonly logger = new Logger(TranscriptsAudioService.name);
  private secretsClient: SecretsManagerClient | null = null;
  private cachedPrivateKey: string | null = null;

  private get secretsManagerRegion(): string {
    return getSecretsManagerRegion(this.configService);
  }

  constructor(private readonly configService: ConfigService) {}

  private getSecretsClient(): SecretsManagerClient {
    if (!this.secretsClient) {
      this.secretsClient = new SecretsManagerClient({
        region: this.secretsManagerRegion,
        credentials: getAwsCredentials(this.configService),
      });
    }
    return this.secretsClient;
  }

  private get cloudFrontDomain(): string {
    return getConfigValue(this.configService, 'CLOUDFRONT_DOMAIN', true)!;
  }

  private get keyPairId(): string {
    return getConfigValue(this.configService, 'KEY_PAIR_ID', true)!;
  }

  private get secretName(): string {
    return getConfigValue(this.configService, 'SECRET_NAME', true)!;
  }

  private get audioUrlExpiresSeconds(): number {
    return getPositiveIntConfig(
      this.configService,
      'TRANSCRIPTS_AUDIO_URL_EXPIRES_SECONDS',
      3600
    );
  }

  private async getPrivateKey(): Promise<string> {
    if (this.cachedPrivateKey) {
      return this.cachedPrivateKey;
    }

    try {
      const command = new GetSecretValueCommand({
        SecretId: this.secretName,
      });

      let response: GetSecretValueCommandOutput;

      try {
        response = await this.getSecretsClient().send(command);
      } catch (error) {
        this.logger.error(
          `Failed to retrieve transcript audio signing key. Region: ${this.secretsManagerRegion}, Secret: ${this.secretName}`,
          error
        );
        throw new InternalServerErrorException(
          'Failed to retrieve audio signing key'
        );
      }

      if (!response.SecretString) {
        this.logger.error(
          `Transcript audio signing secret has no SecretString. Region: ${this.secretsManagerRegion}, Secret: ${this.secretName}`
        );
        throw new Error('SecretString is empty');
      }

      let privateKey = response.SecretString;

      try {
        const secretObj = JSON.parse(privateKey);
        if (secretObj.cloudfront_private_key) {
          privateKey = secretObj.cloudfront_private_key;
        } else if (secretObj.private_key) {
          privateKey = secretObj.private_key;
        } else {
          const values = Object.values(secretObj);
          if (
            values.length > 0 &&
            typeof values[0] === 'string' &&
            values[0].includes('BEGIN')
          ) {
            privateKey = values[0] as string;
          }
        }
      } catch {
        // Not JSON, assume raw string
      }

      if (privateKey.includes('\\n')) {
        privateKey = privateKey.replace(/\\n/g, '\n');
      }

      if (!privateKey.includes('\n')) {
        let body = privateKey
          .replace('-----BEGIN PRIVATE KEY-----', '')
          .replace('-----END PRIVATE KEY-----', '')
          .trim();

        body = body.replace(/\s/g, '');

        const chunkedBody = body.match(/.{1,64}/g)?.join('\n');

        if (chunkedBody) {
          privateKey = `-----BEGIN PRIVATE KEY-----\n${chunkedBody}\n-----END PRIVATE KEY-----`;
        }
      }

      this.cachedPrivateKey = privateKey;
      return this.cachedPrivateKey;
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }
      this.logger.error(
        `Failed to parse transcript audio signing key. Region: ${this.secretsManagerRegion}, Secret: ${this.secretName}`,
        error
      );
      throw new InternalServerErrorException(
        'Failed to retrieve audio signing key'
      );
    }
  }

  async getSignedAudioUrl(audioPath: string): Promise<{ audio_url: string }> {
    try {
      const privateKey = await this.getPrivateKey();

      const cleanPath = audioPath.startsWith('/')
        ? audioPath.slice(1)
        : audioPath;

      let domain = this.cloudFrontDomain;
      if (!domain.startsWith('http')) {
        domain = `https://${domain}`;
      }

      const encodedKey = cleanPath
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');

      const resourceUrl = `${domain}/${encodedKey}`;

      const expiryDate = new Date();
      expiryDate.setTime(
        expiryDate.getTime() + this.audioUrlExpiresSeconds * 1000
      );

      const signedUrl = getSignedUrl({
        url: resourceUrl,
        keyPairId: this.keyPairId,
        privateKey,
        dateLessThan: expiryDate.toISOString(),
      });

      return { audio_url: signedUrl };
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }
      this.logger.error(
        `Failed to generate transcript audio signed URL. Path: ${audioPath}, Domain: ${this.cloudFrontDomain}, KeyPairId: ${this.keyPairId}`,
        error
      );
      throw new InternalServerErrorException(
        `Failed to generate audio stream URL: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }
}
