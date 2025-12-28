import {
    Injectable,
    InternalServerErrorException,
    Logger,
} from '@nestjs/common';
import {
    GetSecretValueCommand,
    SecretsManagerClient,
} from '@aws-sdk/client-secrets-manager';
import { getSignedUrl } from '@aws-sdk/cloudfront-signer';

@Injectable()
export class TranscriptsAudioService {
    private readonly logger = new Logger(TranscriptsAudioService.name);
    private secretsClient: SecretsManagerClient;
    private cachedPrivateKey: string | null = null;

    constructor() {
        const region = process.env.AWS_REGION || 'ap-south-1';
        this.secretsClient = new SecretsManagerClient({
            region: region,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
            },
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
                SecretId: secretName,
            });

            const response = await this.secretsClient.send(command);

            if (!response.SecretString) {
                throw new Error('SecretString is empty');
            }

            let privateKey = response.SecretString;

            // Attempt to parse validation JSON if the secret is stored as a key/value pair
            try {
                const secretObj = JSON.parse(privateKey);
                // Common keys for this specific secret based on logs
                if (secretObj.cloudfront_private_key) {
                    privateKey = secretObj.cloudfront_private_key;
                } else if (secretObj.private_key) {
                    privateKey = secretObj.private_key;
                } else {
                    // Fallback: pick the first value if it looks like a key
                    const values = Object.values(secretObj);
                    if (
                        values.length > 0 &&
                        typeof values[0] === 'string' &&
                        values[0].includes('BEGIN')
                    ) {
                        privateKey = values[0] as string;
                    }
                }
            } catch (e) {
                // Not JSON, assume raw string
            }

            // Fix escaped newlines if present (common when copying from one line sources)
            if (privateKey.includes('\\n')) {
                privateKey = privateKey.replace(/\\n/g, '\n');
            }

            // CRITICAL FIX: If key has no newlines (single line) but looks like a PEM, format it.
            if (!privateKey.includes('\n')) {
                // 1. Remove standard headers/footers to get just the body
                let body = privateKey
                    .replace('-----BEGIN PRIVATE KEY-----', '')
                    .replace('-----END PRIVATE KEY-----', '')
                    .trim();

                // 2. Remove any remaining spaces in the body
                body = body.replace(/\s/g, '');

                // 3. Chunk the body into 64-char lines
                const chunkedBody = body.match(/.{1,64}/g)?.join('\n');

                // 4. Reconstruct PEM
                if (chunkedBody) {
                    privateKey = `-----BEGIN PRIVATE KEY-----\n${chunkedBody}\n-----END PRIVATE KEY-----`;
                    this.logger.log(
                        '[Audio Debug] Automatically formatted single-line key to PEM.'
                    );
                }
            }

            // Check for legacy encryption headers which cause ERR_OSSL_UNSUPPORTED in Node 17+
            if (privateKey.includes('ENCRYPTED')) {
                this.logger.error(
                    'CRITICAL: Private Key appears to be ENCRYPTED. Node.js (OpenSSL 3) may reject legacy ciphers. Please store the UNENCRYPTED private key in Secrets Manager.'
                );
            }

            this.logger.log(
                `[Audio Debug] Key Header: ${privateKey.substring(0, 40)}...`
            );
            this.logger.log(`[Audio Debug] Key Length: ${privateKey.length}`);
            this.logger.log(
                `[Audio Debug] Has Newlines? ${privateKey.includes('\n')}`
            );
            this.logger.log(
                `[Audio Debug] Has Escaped Newlines? ${privateKey.includes('\\n')}`
            );

            this.cachedPrivateKey = privateKey;
            return this.cachedPrivateKey;
        } catch (error) {
            this.logger.error(
                'Failed to fetch private key from Secrets Manager',
                error
            );
            throw new InternalServerErrorException(
                'Failed to retrieve audio signing key'
            );
        }
    }

    private readonly S3_BASE_FOLDER = 'earnings_call_audio';

    /**
     * Generates a signed CloudFront URL for the requested audio file.
     * @param audioPath Relative path to the audio file (e.g., /JD/Q3_2025_QNA.mp3)
     * @returns Signed URL object
     */
    async getSignedAudioUrl(audioPath: string): Promise<{ audio_url: string }> {
        try {
            this.logger.log(
                `[Audio Debug] Received request for audioPath: '${audioPath}'`
            );

            const { cloudFrontDomain, keyPairId } = this.config;

            if (!cloudFrontDomain || !keyPairId) {
                throw new InternalServerErrorException(
                    'Audio streaming configuration missing'
                );
            }

            const privateKey = await this.getPrivateKey();

            // 1. Sanitize input: Remove leading slash if present to avoid double slashes
            const cleanPath = audioPath.startsWith('/')
                ? audioPath.slice(1)
                : audioPath;

            // 2. Ensure domain has protocol
            let domain = cloudFrontDomain;
            if (!domain.startsWith('http')) {
                domain = `https://${domain}`;
            }

            // 3. Construct path
            // Reverting strict prefixing to see if CloudFront Origin Path handles it
            const finalKey = cleanPath;

            // 4. Encode the path components
            const encodedKey = finalKey
                .split('/')
                .map((segment) => encodeURIComponent(segment))
                .join('/');

            // 5. Construct the resource URL
            const resourceUrl = `${domain}/${encodedKey}`;

            // Calculate expiry (e.g., 1 hour from now)
            const expiryDate = new Date();
            expiryDate.setTime(expiryDate.getTime() + 60 * 60 * 1000); // 1 hour

            const signedUrl = getSignedUrl({
                url: resourceUrl,
                keyPairId: keyPairId,
                privateKey: privateKey,
                dateLessThan: expiryDate.toISOString(),
            });

            console.log(`[Audio Debug] Generated Signed URL: ${signedUrl}`);

            return { audio_url: signedUrl };
        } catch (error) {
            this.logger.error(
                `Failed to generate signed URL for path: ${audioPath}`,
                error
            );
            throw new InternalServerErrorException(
                'Failed to generate audio stream URL'
            );
        }
    }
}
