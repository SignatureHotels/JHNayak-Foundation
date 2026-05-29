import { BadRequestException } from '@nestjs/common';

const MIN_PASSWORD_LENGTH = 12;

const COMMON_WEAK_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  'qwerty',
  'qwerty123',
  'admin',
  'admin123',
  'welcome',
  'welcome123',
  'letmein',
  'changeme',
  'abc123',
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '111111',
  '11111111',
]);

export const PASSWORD_POLICY_MESSAGE =
  'Password must be at least 12 characters and include uppercase, lowercase, number, and special character.';

const COMMON_SEQUENCE_PATTERN =
  /(0123|1234|2345|3456|4567|5678|6789|7890|abcd|bcde|cdef|defg|efgh|fghi|ghij|hijk|ijkl|jklm|klmn|lmno|mnop|nopq|opqr|pqrs|qrst|rstu|stuv|tuvw|uvwx|vwxy|wxyz|qwer|wert|erty|rtyu|tyui|yuio|uiop|asdf|sdfg|dfgh|fghj|ghjk|hjkl|zxcv|xcvb|cvbn|vbnm)/i;

export function getPasswordPolicyViolation(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return PASSWORD_POLICY_MESSAGE;
  }

  if (
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/\d/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return PASSWORD_POLICY_MESSAGE;
  }

  const normalized = password.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (COMMON_WEAK_PASSWORDS.has(normalized)) {
    return 'Password is too common or easy to guess.';
  }

  if (/^(.)\1+$/.test(normalized)) {
    return 'Password cannot be made from one repeated character.';
  }

  if (COMMON_SEQUENCE_PATTERN.test(normalized)) {
    return 'Password cannot contain common keyboard or sequential patterns.';
  }

  return null;
}

export function assertStrongPassword(password: string): void {
  const violation = getPasswordPolicyViolation(password);
  if (violation) {
    throw new BadRequestException(violation);
  }
}
