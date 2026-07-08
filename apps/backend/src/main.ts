
import { Logger } from '@nestjs/common';
import helmet from 'helmet';
import compression from 'compression';
import { NestFactory } from '@nestjs/core';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app/app.module';
import { createAppValidationPipe } from './app/common/pipes/app-validation.pipe';

function parseCorsAllowedOrigins(): string[] {
  const raw = process.env.CORS_ALLOWED_ORIGINS?.trim();
  if (!raw) {
    throw new Error(
      'CORS_ALLOWED_ORIGINS must be set to a comma-separated list of origins (e.g. https://app.example.com,http://localhost:3000)'
    );
  }
  return raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
}

/** Deny powerful browser features by default (API JSON responses). */
const PERMISSIONS_POLICY =
  'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const corsAllowedOrigins = parseCorsAllowedOrigins();
  const isProduction = process.env.NODE_ENV === 'production';
  const hstsEnabled = isProduction || process.env.ENABLE_HSTS === 'true';

  // gzip large JSON responses (e.g. the filtered-sentiment message payload for
  // high-volume tickers like NVDA) to cut transfer time substantially.
  app.use(compression());

  // F7 / input validation: reject malformed bodies with 400 before controllers run.
  app.useGlobalPipes(createAppValidationPipe());

  app.enableCors({
    origin: (
      requestOrigin: string,
      callback: (arg0: null, arg1: boolean) => void
    ) => {
      if (!requestOrigin) {
        callback(null, true);
        return;
      }
      callback(null, corsAllowedOrigins.includes(requestOrigin));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          imgSrc: ["'self'"],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          scriptSrcAttr: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: isProduction ? [] : null,
        },
      },
      crossOriginOpenerPolicy: { policy: 'same-origin' },
      crossOriginEmbedderPolicy: { policy: 'require-corp' },
      crossOriginResourcePolicy: { policy: 'same-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      strictTransportSecurity: hstsEnabled
        ? {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: true,
        }
        : false,
      xFrameOptions: { action: 'deny' },
      xContentTypeOptions: true,
      xDnsPrefetchControl: { allow: false },
    })
  );

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Permissions-Policy', PERMISSIONS_POLICY);
    next();
  });

  if (process.env.TRUST_PROXY === 'true') {
    const expressApp = app.getHttpAdapter().getInstance() as {
      set: (setting: string, val: boolean | number) => void;
    };
    expressApp.set('trust proxy', 1);
  }

  // app.setGlobalPrefix('api');
  const port = process.env.PORT || 8080;
  await app.listen(port);
  Logger.log(`🚀 Application is running on: http://localhost:${port}`);
}

bootstrap();
