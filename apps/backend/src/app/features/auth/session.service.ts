import {
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import crypto from 'crypto';

import {
  getRefreshReuseGraceMs,
  getRefreshTokenTtlSeconds,
  resolveRefreshTokenSecret,
} from './auth.config';
import { REDIS_CLIENT } from '../../common/redis/redis.constants';

type SessionMetadata = {
  ip?: string;
  userAgent?: string;
};

type UsedRefreshMarker = {
  sessionId: string;
  familyId: string;
  rotatedAt: string;
};

export type RefreshSession = {
  userId: number;
  sessionId: string;
  familyId: string;
  rotationCounter: number;
  createdAt: string;
  lastUsedAt: string;
  userAgent?: string;
  createdIp?: string;
  lastUsedIp?: string;
  status: 'active';
  refreshHash: string;
};

const REFRESH_USED_MARKER_SECONDS = 600;

function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

function hashRefreshToken(token: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

@Injectable()
export class AuthSessionService {
  private readonly logger = new Logger(AuthSessionService.name);
  private readonly refreshTokenSecret: string;

  constructor(
    private readonly configService: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {
    this.refreshTokenSecret = resolveRefreshTokenSecret(configService);
  }

  async createSession(params: {
    userId: number;
    ip?: string;
    userAgent?: string;
  }): Promise<{ refreshToken: string; session: RefreshSession }> {
    return this.withRedis(async () => {
      const refreshToken = generateOpaqueToken(32);
      const refreshHash = this.hashToken(refreshToken);
      const sessionId = crypto.randomUUID();
      const familyId = crypto.randomUUID();
      const now = new Date().toISOString();
      const ttlSeconds = this.getRefreshTtlSeconds();
      const familyKey = this.getFamilySetKey(familyId);

      const session: RefreshSession = {
        userId: params.userId,
        sessionId,
        familyId,
        rotationCounter: 0,
        createdAt: now,
        lastUsedAt: now,
        userAgent: params.userAgent,
        createdIp: params.ip,
        lastUsedIp: params.ip,
        status: 'active',
        refreshHash,
      };

      await this.redis
        .multi()
        .set(
          this.getRefreshKey(refreshHash),
          JSON.stringify(session),
          'EX',
          ttlSeconds
        )
        .set(
          this.getSessionKey(sessionId),
          JSON.stringify(session),
          'EX',
          ttlSeconds
        )
        .sadd(this.getUserSessionsKey(params.userId), sessionId)
        .sadd(familyKey, sessionId)
        .expire(familyKey, ttlSeconds)
        .exec();

      this.logger.log(`Session created for user ${params.userId}`);

      return { refreshToken, session };
    });
  }

  async rotateSession(
    refreshToken: string,
    metadata: SessionMetadata
  ): Promise<{ session: RefreshSession; newRefreshToken: string }> {
    return this.withRedis(async () => {
      const oldHash = this.hashToken(refreshToken);
      const reuseKey = this.getUsedRefreshKey(oldHash);
      const reusedMarker = await this.redis.get(reuseKey);

      if (reusedMarker) {
        const marker = this.safeParseMarker(reusedMarker);
        if (marker && this.isWithinReuseGraceWindow(marker.rotatedAt)) {
          throw new ServiceUnavailableException('Refresh already in progress');
        }

        if (marker?.familyId) {
          await this.revokeFamily(marker.familyId);
        }

        this.logger.warn('Refresh token reuse detected');
        throw new UnauthorizedException('Invalid session');
      }

      const rawSession = await this.redis.get(this.getRefreshKey(oldHash));
      if (!rawSession) {
        throw new UnauthorizedException('Invalid session');
      }

      const session = JSON.parse(rawSession) as RefreshSession;
      const lockKey = this.getRefreshLockKey(session.sessionId);
      const lockValue = crypto.randomUUID();
      const acquiredLock = await this.redis.set(
        lockKey,
        lockValue,
        'EX',
        5,
        'NX'
      );

      if (!acquiredLock) {
        throw new ServiceUnavailableException('Refresh already in progress');
      }

      try {
        const newRefreshToken = generateOpaqueToken(32);
        const newHash = this.hashToken(newRefreshToken);
        const now = new Date().toISOString();
        const ttlSeconds = this.getRefreshTtlSeconds();
        const updatedSession: RefreshSession = {
          ...session,
          rotationCounter: session.rotationCounter + 1,
          lastUsedAt: now,
          lastUsedIp: metadata.ip ?? session.lastUsedIp,
          userAgent: metadata.userAgent ?? session.userAgent,
          refreshHash: newHash,
        };
        const usedMarker: UsedRefreshMarker = {
          sessionId: session.sessionId,
          familyId: session.familyId,
          rotatedAt: now,
        };
        const familyKey = this.getFamilySetKey(session.familyId);

        await this.redis
          .multi()
          .set(
            this.getRefreshKey(newHash),
            JSON.stringify(updatedSession),
            'EX',
            ttlSeconds
          )
          .set(
            this.getSessionKey(session.sessionId),
            JSON.stringify(updatedSession),
            'EX',
            ttlSeconds
          )
          .sadd(this.getUserSessionsKey(session.userId), session.sessionId)
          .sadd(familyKey, session.sessionId)
          .expire(familyKey, ttlSeconds)
          .set(
            reuseKey,
            JSON.stringify(usedMarker),
            'EX',
            REFRESH_USED_MARKER_SECONDS
          )
          .del(this.getRefreshKey(oldHash))
          .exec();

        return { session: updatedSession, newRefreshToken };
      } finally {
        const currentLockValue = await this.redis.get(lockKey);
        if (currentLockValue === lockValue) {
          await this.redis.del(lockKey);
        }
      }
    });
  }

  async revokeSessionByRefreshToken(refreshToken: string): Promise<boolean> {
    return this.withRedis(async () => {
      const refreshHash = this.hashToken(refreshToken);
      const rawSession = await this.redis.get(this.getRefreshKey(refreshHash));
      if (!rawSession) {
        return false;
      }

      const session = JSON.parse(rawSession) as RefreshSession;
      await this.deleteSession(session);
      return true;
    });
  }

  async revokeAllUserSessions(userId: number): Promise<void> {
    return this.withRedis(async () => {
      const userSessionsKey = this.getUserSessionsKey(userId);
      const sessionIds = await this.redis.smembers(userSessionsKey);
      if (sessionIds.length === 0) {
        return;
      }

      for (const sessionId of sessionIds) {
        const rawSession = await this.redis.get(this.getSessionKey(sessionId));
        if (!rawSession) {
          continue;
        }

        const session = JSON.parse(rawSession) as RefreshSession;
        await this.deleteSession(session);
      }

      await this.redis.del(userSessionsKey);
    });
  }

  private async deleteSession(session: RefreshSession) {
    await this.redis
      .multi()
      .del(this.getRefreshKey(session.refreshHash))
      .del(this.getSessionKey(session.sessionId))
      .srem(this.getUserSessionsKey(session.userId), session.sessionId)
      .srem(this.getFamilySetKey(session.familyId), session.sessionId)
      .set(
        this.getUsedRefreshKey(session.refreshHash),
        JSON.stringify({
          sessionId: session.sessionId,
          familyId: session.familyId,
          rotatedAt: new Date().toISOString(),
        } satisfies UsedRefreshMarker),
        'EX',
        REFRESH_USED_MARKER_SECONDS
      )
      .exec();
  }

  private async revokeFamily(familyId: string) {
    const familyKey = this.getFamilySetKey(familyId);
    const sessionIds = await this.redis.smembers(familyKey);

    for (const sessionId of sessionIds) {
      const rawSession = await this.redis.get(this.getSessionKey(sessionId));
      if (!rawSession) {
        continue;
      }

      const session = JSON.parse(rawSession) as RefreshSession;
      await this.deleteSession(session);
    }

    await this.redis.del(familyKey);
  }

  private safeParseMarker(value: string): UsedRefreshMarker | null {
    try {
      return JSON.parse(value) as UsedRefreshMarker;
    } catch {
      return null;
    }
  }

  private isWithinReuseGraceWindow(rotatedAt: string): boolean {
    const rotatedAtMs = new Date(rotatedAt).getTime();
    if (Number.isNaN(rotatedAtMs)) {
      return false;
    }

    return (
      Date.now() - rotatedAtMs <= getRefreshReuseGraceMs(this.configService)
    );
  }

  private async withRedis<T>(operation: () => Promise<T>): Promise<T> {
    try {
      if (this.redis.status === 'wait') {
        await this.redis.connect((err) => {
          if (err) {
            this.logger.error('Error connecting to Redis', err);
            throw new ServiceUnavailableException('Error connecting to Redis');
          }
        });
      }

      return await operation();
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      this.logger.error('Redis-backed auth session operation failed');
      throw new ServiceUnavailableException('Session service unavailable');
    }
  }

  private hashToken(token: string) {
    return hashRefreshToken(token, this.refreshTokenSecret);
  }

  private getRefreshTtlSeconds() {
    return getRefreshTokenTtlSeconds(this.configService);
  }

  private getRefreshKey(refreshHash: string) {
    return `auth:rt:${refreshHash}`;
  }

  private getSessionKey(sessionId: string) {
    return `auth:sess:${sessionId}`;
  }

  private getUserSessionsKey(userId: number) {
    return `auth:user:${userId}:sessions`;
  }

  private getFamilySetKey(familyId: string) {
    return `auth:family:${familyId}:sessions`;
  }

  private getUsedRefreshKey(refreshHash: string) {
    return `auth:rt-used:${refreshHash}`;
  }

  private getRefreshLockKey(sessionId: string) {
    return `auth:lock:refresh:${sessionId}`;
  }
}
