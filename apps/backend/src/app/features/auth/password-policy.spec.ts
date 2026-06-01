import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import {
  assertStrongPassword,
  getPasswordPolicyViolation,
} from './password-policy';

describe('password policy', () => {
  it('accepts a password with length and mixed character classes', () => {
    expect(getPasswordPolicyViolation('StrongerPass#2026')).toBeNull();
    expect(() => assertStrongPassword('StrongerPass#2026')).not.toThrow();
  });

  it('rejects short or incomplete passwords', () => {
    expect(getPasswordPolicyViolation('Abc123!')).toBeTruthy();
    expect(getPasswordPolicyViolation('lowercase-password-123')).toBeTruthy();
    expect(getPasswordPolicyViolation('UPPERCASE-PASSWORD-123')).toBeTruthy();
    expect(getPasswordPolicyViolation('NoSpecialPassword123')).toBeTruthy();
  });

  it('rejects common and sequential passwords', () => {
    expect(getPasswordPolicyViolation('Password123!')).toBeTruthy();
    expect(getPasswordPolicyViolation('Qwerty12345!')).toBeTruthy();
  });

  it('throws BadRequestException for violations', () => {
    expect(() => assertStrongPassword('111111111111')).toThrow(
      BadRequestException
    );
  });
});
