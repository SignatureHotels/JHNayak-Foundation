/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger } from '@nestjs/common';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.use(
    helmet({
      // The "Guest List" Guard: Only allows things from trusted places.
      // We keep it simple: only load things from our own server ('self').
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          imgSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"], // Prevents insecure plugins like Flash.
          upgradeInsecureRequests: [], // Tells browsers to prefer HTTPS.
        },
      },
      // The "Pop-up Window" Guard: Protects your site from malicious pop-ups.
      crossOriginOpenerPolicy: { policy: 'same-origin' },
      // The "No TV Screens of My House" Guard: Stops other sites from embedding your app.
      crossOriginEmbedderPolicy: { policy: 'require-corp' },
      // The "Don't Touch My Stuff" Guard: Stops other sites from using your images/files directly.
      crossOriginResourcePolicy: { policy: 'same-origin' },
      // The "Privacy" Guard: Hides where the user came from when they click a link.
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      // The "Always Use the Secret Tunnel" Guard.
      // Good for production with HTTPS, but can be tricky on localhost.
      strictTransportSecurity:
        process.env.NODE_ENV === 'production'
          ? {
              maxAge: 31536000, // 1 year in seconds
              includeSubDomains: true,
              preload: true,
            }
          : undefined,
      // The "No Copying My House" Guard: Prevents clickjacking.
      xFrameOptions: { action: 'deny' },
      // The "No Guessing Games" Guard: Stops the browser from guessing file types.
      xContentTypeOptions: true, // No options needed, just enabling it is enough.
      // The "Stop Thinking Ahead" Guard: Stops the browser from pre-loading links.
      xDnsPrefetchControl: { allow: false },
    })
  );
  // app.setGlobalPrefix('api');
  const port = process.env.PORT || 8080;
  await app.listen(port);
  Logger.log(`🚀 Application is running on: http://localhost:${port}`);
}

bootstrap();
