import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { getSignedUrl } from '@aws-sdk/cloudfront-signer';

@Injectable()
export class TranscriptsAudioService {
    private readonly logger = new Logger(TranscriptsAudioService.name);
    private secretsClient: SecretsManagerClient;
    private cachedPrivateKey: string | null = null;

    constructor() {
        const region = process.env.AWS_REGION || 'ap-south-1';
        this.secretsClient = new SecretsManagerClient({
            region: region
        });
    }

    private get config() {
        return {
            cloudFrontDomain: process.env.CLOUDFRONT_DOMAIN,
            keyPairId: process.env.KEY_PAIR_ID,
            secretName: process.env.SECRET_NAME,
        };
    }

    /**
     * Fetches the private key from AWS Secrets Manager.
     * Caches the key to avoid frequent API calls.
     */
    private async getPrivateKey(): Promise<string> {
        if (this.cachedPrivateKey) {
            return this.cachedPrivateKey;
        }

        const { secretName } = this.config;
        if (!secretName) {
            throw new InternalServerErrorException('SECRET_NAME not configured');
        }

        try {
            const command = new GetSecretValueCommand({
                SecretId: secretName
            });

            const response = await this.secretsClient.send(command);

            if (!response.SecretString) {
                throw new Error('SecretString is empty');
            }

            this.cachedPrivateKey = response.SecretString;
            return this.cachedPrivateKey;
        } catch (error) {
            this.logger.error('Failed to fetch private key from Secrets Manager', error);
            throw new InternalServerErrorException('Failed to retrieve audio signing key');
        }
    }

    /**
     * Generates a signed CloudFront URL for the requested audio file.
     * @param ticker Stock ticker symbol (e.g., AAPL)
     * @param quarter Quarter string (e.g., 2025-Q1)
     * @returns Signed URL object
     */
    async getSignedAudioUrl(ticker: string, quarter: string): Promise<{ audio_url: string }> {
        try {
            const { cloudFrontDomain, keyPairId } = this.config;

            if (!cloudFrontDomain || !keyPairId) {
                throw new InternalServerErrorException('Audio streaming configuration missing');
            }

            const privateKey = await this.getPrivateKey();

            // Construct the resource URL
            // Assuming S3 structure is {ticker}/{quarter}.mp3 based on the python example
            // s3_key = f"{stock}/{quarter}.mp3"
            const resourceUrl = `${cloudFrontDomain}/${ticker}/${quarter}.mp3`;

            // Calculate expiry (e.g., 1 hour from now)
            const expiryDate = new Date();
            expiryDate.setTime(expiryDate.getTime() + 60 * 60 * 1000); // 1 hour

            const signedUrl = getSignedUrl({
                url: resourceUrl,
                keyPairId: keyPairId,
                privateKey: privateKey,
                dateLessThan: expiryDate.toISOString(),
            });

            return { audio_url: signedUrl };
        } catch (error) {
            this.logger.error(`Failed to generate signed URL for ${ticker} ${quarter}`, error);
            throw new InternalServerErrorException('Failed to generate audio stream URL');
        }
    }
}
