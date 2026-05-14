import { ValidationPipe } from '@nestjs/common';

/**
 * Global request validation (F7 and all DTO-backed routes).
 * Central factory so validation options stay consistent if bootstrap moves or grows.
 */
export function createAppValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
  });
}
