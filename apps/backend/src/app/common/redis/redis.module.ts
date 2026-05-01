import {
  Global,
  Inject,
  Injectable,
  Module,
  OnModuleDestroy,
  Provider,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

import { REDIS_CLIENT } from './redis.constants';

function createRedisClient(configService: ConfigService): Redis {
  const redisUrl = configService.get<string>('REDIS_URL')?.trim();

  if (redisUrl) {
    const parsedUrl = new URL(redisUrl);
    const isTlsRedis = parsedUrl.protocol === 'rediss:';

    return new Redis(redisUrl, {
      lazyConnect: true,
      connectTimeout: 1000,
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      retryStrategy: (times) => (times > 2 ? null : Math.min(times * 100, 500)),
      tls: isTlsRedis
        ? {
            // Helps with SNI/hostname validation for TLS-enabled ElastiCache.
            servername: parsedUrl.hostname,
          }
        : undefined,
    });
  }

  const host = configService.get<string>('REDIS_HOST')?.trim() || '127.0.0.1';
  const isTls =
    configService.get<string>('REDIS_TLS')?.trim().toLowerCase() === 'true';

  return new Redis({
    host,
    port: Number(configService.get<string>('REDIS_PORT') || 6379),
    username: configService.get<string>('REDIS_USERNAME')?.trim() || undefined,
    password: configService.get<string>('REDIS_PASSWORD')?.trim() || undefined,
    lazyConnect: true,
    connectTimeout: 1000,
    maxRetriesPerRequest: 1,
    enableReadyCheck: true,
    retryStrategy: (times) => (times > 2 ? null : Math.min(times * 100, 500)),
    // SNI required for ElastiCache transit encryption when using host/port config.
    tls: isTls ? { servername: host } : undefined,
  });
}

const redisProvider: Provider = {
  provide: REDIS_CLIENT,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) =>
    createRedisClient(configService),
};

@Injectable()
export class RedisService implements OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly client: Redis) {}

  getClient() {
    return this.client;
  }

  async onModuleDestroy() {
    if (this.client.status === 'end') {
      return;
    }

    try {
      await this.client.quit();
    } catch {
      this.client.disconnect(false);
    }
  }
}

@Global()
@Module({
  providers: [redisProvider, RedisService],
  exports: [redisProvider, RedisService],
})
export class RedisModule {}
