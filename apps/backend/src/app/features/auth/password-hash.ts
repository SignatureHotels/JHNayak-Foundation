import { InternalServerErrorException, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

const BCRYPT_COST = 10;

/**
 * Centralized password hashing for persistence (users table).
 * Callers should not log the plaintext password.
 */
export async function hashPasswordForStorage(
  plainPassword: string,
  logger?: Pick<Logger, 'error'>
): Promise<string> {
  try {
    return await bcrypt.hash(plainPassword, BCRYPT_COST);
  } catch (err) {
    logger?.error(
      'Password hashing failed',
      err instanceof Error ? err.stack : String(err)
    );
    throw new InternalServerErrorException('Unable to process password');
  }
}
