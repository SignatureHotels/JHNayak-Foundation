import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Inject,
  Logger,
  InternalServerErrorException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from '../../common/base.service';
import { JwtService } from '@nestjs/jwt';
import { QueryEngine } from '../../common/query-engine';
import { MailService } from '../../mail/mail.service';
import {
  escapeHtml,
  resolvePortalUrl,
} from '../../mail/transactional-mail.util';
import * as bcrypt from 'bcrypt';
import { randomBytes, randomInt } from 'crypto';
import { hashPasswordForStorage } from './password-hash';
import { assertStrongPassword } from './password-policy';
import {
  ChangePasswordRequest,
  LogoutResponse,
  RefreshResponse,
  LoginResponse,
  SignupResponse,
} from '@ef-workspace/shared-utility';
import {
  LoginDto,
  ResetPasswordDto,
  SignupCompleteDto,
  SignupInitDto,
} from './dto/auth.dto';
import { AuthOtpRedisService } from './auth-otp-redis.service';
import { AuthSessionService } from './session.service';
import {
  assertAllowedSignupEmailDomain,
  getAccessTokenTtl,
  getLegacyRefreshCookieOptions,
  getRefreshCookieOptions,
} from './auth.config';
import { LoginRateLimitService } from './login-rate-limit.service';

type SessionRequestMetadata = {
  ip?: string;
  userAgent?: string;
};

type AuthenticatedUser = {
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
};

type AccessTokenPayload = {
  email: string;
  sub: number;
  role: string;
};

const PASSWORD_RESET_REQUEST_RESPONSE = {
  success: true,
  message: 'If an account exists for this email, a reset code has been sent.',
};
const MIN_FORGOT_PASSWORD_RESPONSE_MS = 400;

async function waitForMinimumResponseTime(startedAtMs: number): Promise<void> {
  const remainingMs =
    MIN_FORGOT_PASSWORD_RESPONSE_MS - (Date.now() - startedAtMs);
  if (remainingMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, remainingMs));
  }
}

function buildPasswordResetConfirmationText(params: {
  greetingName: string;
  portalUrl?: string;
}): string {
  const { greetingName, portalUrl } = params;
  const linkBlock = portalUrl
    ? `\nYou can sign in to the Equities First ARGUS AI Portal using this link:\n${portalUrl}\n`
    : '\nYou can sign in using the application URL provided by your administrator.\n';

  return `Hello ${greetingName},

This confirms that the password for your Equities First ARGUS AI Portal account was successfully changed.

If you made this change, no further action is required.
${linkBlock}
If you did not authorize this password change, contact your organization administrator immediately so your account can be secured.

Best regards,
Equities First Team`;
}

function buildPasswordResetConfirmationHtml(params: {
  greetingName: string;
  portalUrl?: string;
}): string {
  const { greetingName, portalUrl } = params;
  const safeName = escapeHtml(greetingName);
  const linkBlock = portalUrl
    ? `<p>You can sign in to the Equities First ARGUS AI Portal using the link below:</p>
<p><a href="${escapeHtml(portalUrl)}">Equities First ARGUS AI Portal</a><br />
<span style="color:#333;font-size:13px;">${escapeHtml(portalUrl)}</span></p>`
    : '<p>Sign in using the application URL provided by your organization.</p>';

  return `<p>Hello ${safeName},</p>
<p>This confirms that the password for your <strong>Equities First ARGUS AI Portal</strong> account was <strong>successfully changed</strong>.</p>
<p>If you made this change, no further action is required.</p>
${linkBlock}
<p>If you did <strong>not</strong> authorize this password change, please contact your organization administrator immediately so your account can be secured.</p>
<p>Best regards,<br />
Equities First Team</p>`;
}

@Injectable()
export class AuthService extends BaseService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    @Inject('DATABASE_CONNECTION') database: NodePgDatabase,
    private queryEngine: QueryEngine,
    private jwtService: JwtService,
    private mailService: MailService,
    private configService: ConfigService,
    private authSessionService: AuthSessionService,
    private authOtpRedisService: AuthOtpRedisService,
    private loginRateLimitService: LoginRateLimitService
  ) {
    super(database);
  }

  async initiateSignup(payload: SignupInitDto): Promise<SignupResponse> {
    const { email, first_name, last_name } = payload;
    assertAllowedSignupEmailDomain(email, this.configService);

    const existing = await this.queryEngine.executeSql`
      SELECT user_id, email_verified
      FROM ingest_db.users
      WHERE LOWER(email) = ${email}
    `;

    const existingRow = existing.rows[0] as
      | { user_id: number; email_verified: boolean }
      | undefined;

    if (existingRow?.email_verified === true) {
      throw new BadRequestException('User already exists');
    }

    const otp = randomInt(100_000, 1_000_000).toString();
    let createdPendingUserId: number | undefined;

    if (!existingRow) {
      const placeholderPassword = await hashPasswordForStorage(
        `SIGNUP_PENDING:${randomBytes(24).toString('base64url')}`,
        this.logger
      );

      try {
        const insert = await this.queryEngine.executeSql`
          INSERT INTO ingest_db.users (
            first_name,
            last_name,
            email,
            password,
            email_verified,
            created_at
          )
          VALUES (
            ${first_name},
            ${last_name},
            ${email},
            ${placeholderPassword},
            false,
            NOW()
          )
          RETURNING user_id
        `;
        createdPendingUserId = (insert.rows[0] as { user_id: number }).user_id;
      } catch (err) {
        this.logger.error('Signup pending user insert failed', err);
        throw new BadRequestException(
          'Could not start signup. If you already started, try completing verification or use a different email.'
        );
      }
    }

    try {
      await this.authOtpRedisService.setSignupOtp(email, otp);
    } catch (err) {
      if (createdPendingUserId != null) {
        await this.queryEngine.executeSql`
          DELETE FROM ingest_db.users WHERE user_id = ${createdPendingUserId}
        `;
      }
      throw err;
    }

    try {
      await this.mailService.sendUserEmail(
        email,
        'Account Verification OTP',
        `Your OTP for account creation is: ${otp}`
      );
    } catch (err) {
      this.logger.error('Signup OTP email send failed', err);
      await this.authOtpRedisService.deleteSignupOtp(email);
      if (createdPendingUserId != null) {
        await this.queryEngine.executeSql`
          DELETE FROM ingest_db.users WHERE user_id = ${createdPendingUserId}
        `;
      }
      throw new BadRequestException(
        'Failed to send OTP email. Please try again.'
      );
    }

    return {
      success: true,
      message: 'OTP sent successfully to your email',
    };
  }

  async completeSignup(payload: SignupCompleteDto): Promise<SignupResponse> {
    const { email, password, otp } = payload;
    assertStrongPassword(password);

    const pending = await this.queryEngine.executeSql`
      SELECT user_id
      FROM ingest_db.users
      WHERE LOWER(email) = ${email} AND email_verified = false
    `;

    if (pending.rows.length === 0) {
      throw new BadRequestException(
        'No pending signup for this email, or the account is already verified.'
      );
    }

    const otpOk = await this.authOtpRedisService.consumeSignupOtp(email, otp);
    if (!otpOk) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const userId = (pending.rows[0] as { user_id: number }).user_id;

    const hashedPassword = await hashPasswordForStorage(password, this.logger);

    await this.queryEngine.executeSql`
      UPDATE ingest_db.users
      SET password = ${hashedPassword}, email_verified = true
      WHERE user_id = ${userId} AND email_verified = false
    `;

    return {
      success: true,
      message: 'User created successfully',
    };
  }

  async login(
    payload: LoginDto,
    metadata: SessionRequestMetadata
  ): Promise<{ loginResponse: LoginResponse; refreshToken: string }> {
    const { email, password } = payload;

    // F7 defense-in-depth: should be unreachable when ValidationPipe + LoginDto run.
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new BadRequestException('Invalid login request');
    }

    await this.loginRateLimitService.assertAllowed({
      email,
      ip: metadata.ip,
    });

    const result = await this.queryEngine.executeSql`
      SELECT * FROM ingest_db.users
      WHERE LOWER(email) = ${email} AND email_verified = true
    `;

    const user = result.rows[0] as
      | (AuthenticatedUser & { password: string })
      | undefined;

    if (!user) {
      await this.loginRateLimitService.recordFailure({
        email,
        ip: metadata.ip,
      });
      // Same response as wrong password — no user enumeration (VAPT F9).
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await this.loginRateLimitService.recordFailure({
        email,
        ip: metadata.ip,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.loginRateLimitService.reset({ email, ip: metadata.ip });

    this.logger.log('Creating session for user', user.user_id);

    let refreshToken: string;

    try {
      const sessionResult = await this.authSessionService.createSession({
        userId: user.user_id,
        ip: metadata.ip,
        userAgent: metadata.userAgent,
      });
      refreshToken = sessionResult.refreshToken;
    } catch (error) {
      this.logger.error('Error creating session for user', user.user_id, error);
      throw new InternalServerErrorException('Error creating session for user');
    }

    return {
      refreshToken,
      loginResponse: {
        access_token: this.signAccessToken(user),
        user: this.buildLoginUser(user),
      },
    };
  }

  async refresh(
    refreshToken: string,
    metadata: SessionRequestMetadata
  ): Promise<{ refreshResponse: RefreshResponse; refreshToken: string }> {
    const rotatedSession = await this.authSessionService.rotateSession(
      refreshToken,
      metadata
    );
    const user = await this.getAuthenticatedUserById(
      rotatedSession.session.userId
    );

    return {
      refreshToken: rotatedSession.newRefreshToken,
      refreshResponse: {
        access_token: this.signAccessToken(user),
      },
    };
  }

  async logout(refreshToken: string): Promise<LogoutResponse> {
    await this.authSessionService.revokeSessionByRefreshToken(refreshToken);
    return { success: true, message: 'Logged out successfully' };
  }

  async logoutAll(userId: number): Promise<LogoutResponse> {
    await this.authSessionService.revokeAllUserSessions(userId);
    return { success: true, message: 'Logged out of all sessions' };
  }

  async getProfile(userId: number) {
    const result = await this.queryEngine.executeSql`
      SELECT user_id, first_name, last_name, email, role, created_at 
      FROM ingest_db.users 
      WHERE user_id = ${userId}
    `;

    if (result.rows.length === 0) {
      throw new UnauthorizedException('User not found');
    }

    return result.rows[0];
  }

  verifyToken(token: string): AccessTokenPayload {
    try {
      return this.jwtService.verify<AccessTokenPayload>(token);
    } catch (e) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async changePassword(userId: number, payload: ChangePasswordRequest) {
    const { currentPassword, newPassword } = payload;
    assertStrongPassword(newPassword);

    // Fetch user password
    const result = await this.queryEngine.executeSql`
        SELECT password, email, first_name FROM ingest_db.users WHERE user_id = ${userId}
      `;

    if (result.rows.length === 0) {
      throw new UnauthorizedException('User not found');
    }

    const user = result.rows[0] as {
      password: string;
      email: string;
      first_name: string | null;
    };

    // Verify old password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid current password');
    }

    const isSameAsCurrent = await bcrypt.compare(newPassword, user.password);
    if (isSameAsCurrent) {
      throw new BadRequestException(
        'New password must be different from current password'
      );
    }

    const hashedPassword = await hashPasswordForStorage(
      newPassword,
      this.logger
    );

    await this.queryEngine.executeSql`
        UPDATE ingest_db.users 
        SET password = ${hashedPassword} 
        WHERE user_id = ${userId}
      `;

    const greetingName = (user.first_name || 'User').trim() || 'User';
    const portalUrl = resolvePortalUrl(this.configService);
    const subject = 'Your Equities First ARGUS password was changed';
    this.mailService.queueUserEmail(
      user.email,
      subject,
      buildPasswordResetConfirmationText({ greetingName, portalUrl }),
      buildPasswordResetConfirmationHtml({ greetingName, portalUrl })
    );

    return { success: true, message: 'Password updated successfully' };
  }

  async forgotPassword(email: string, metadata: SessionRequestMetadata = {}) {
    const startedAtMs = Date.now();
    const normalized = email.trim().toLowerCase();

    await this.authOtpRedisService.assertPasswordResetRequestAllowed({
      normalizedEmail: normalized,
      ip: metadata.ip,
    });
    await this.authOtpRedisService.assertPasswordResetNotLocked(normalized);

    const result = await this.queryEngine.executeSql`
      SELECT email, first_name
      FROM ingest_db.users
      WHERE LOWER(email) = ${normalized} AND email_verified = true
    `;

    if (result.rows.length === 0) {
      await waitForMinimumResponseTime(startedAtMs);
      return PASSWORD_RESET_REQUEST_RESPONSE;
    }

    const row = result.rows[0] as { email: string; first_name: string | null };
    const rowEmail = row.email;
    const first = (row.first_name || '').trim();
    const salutation = first ? `Hello ${first},` : 'Hello,';
    const otp = randomInt(100_000, 1_000_000).toString();

    await this.authOtpRedisService.setPasswordResetOtp(normalized, otp);

    const subject = 'Equities First ARGUS — password reset verification code';
    const text = `${salutation}

You requested a verification code to reset your password for the Equities First ARGUS AI Portal.

Your one-time code is: ${otp}

Enter this code on the reset password screen together with your new password. This code will expire shortly.

If you did not request a password reset, you can ignore this email.

Best regards,
Equities First Team`;

    const salutationHtml = first
      ? `<p>Hello ${escapeHtml(first)},</p>`
      : '<p>Hello,</p>';
    const safeOtp = escapeHtml(otp);
    const html = `${salutationHtml}
<p>You requested a verification code to reset your password for the <strong>Equities First ARGUS AI Portal</strong>.</p>
<p style="font-size:20px;letter-spacing:0.15em;margin:20px 0;font-family:ui-monospace,monospace;"><strong>${safeOtp}</strong></p>
<p>Enter this code on the reset password screen together with your new password. This code will expire shortly.</p>
<p>If you did not request a password reset, you can ignore this email.</p>
<p>Best regards,<br />
Equities First Team</p>`;

    this.mailService.queueUserEmail(rowEmail, subject, text, html);

    await waitForMinimumResponseTime(startedAtMs);
    return PASSWORD_RESET_REQUEST_RESPONSE;
  }

  async resetPassword(payload: ResetPasswordDto) {
    const { email, otp, newPassword } = payload;
    assertStrongPassword(newPassword);

    const normalizedEmail = email.trim().toLowerCase();

    const otpResult = await this.authOtpRedisService.consumePasswordResetOtp(
      normalizedEmail,
      otp
    );
    if (otpResult.status === 'locked') {
      throw new HttpException(
        'Too many invalid OTP attempts. Request a new code later.',
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
    if (otpResult.status !== 'valid') {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const existing = await this.queryEngine.executeSql`
      SELECT user_id, email, first_name, password
      FROM ingest_db.users
      WHERE LOWER(email) = ${normalizedEmail} AND email_verified = true
    `;

    if (existing.rows.length === 0) {
      throw new BadRequestException(
        'Could not update password. Request a new reset code.'
      );
    }

    const row = existing.rows[0] as {
      user_id: number;
      email: string;
      first_name: string | null;
      password: string;
    };

    const isSameAsCurrent = await bcrypt.compare(newPassword, row.password);
    if (isSameAsCurrent) {
      throw new BadRequestException(
        'New password must be different from current password'
      );
    }

    const hashedPassword = await hashPasswordForStorage(
      newPassword,
      this.logger
    );

    await this.queryEngine.executeSql`
      UPDATE ingest_db.users
      SET password = ${hashedPassword}
      WHERE user_id = ${row.user_id}
    `;

    const greetingName = (row.first_name || 'User').trim() || 'User';
    const portalUrl = resolvePortalUrl(this.configService);
    const subject = 'Your Equities First ARGUS password was changed';
    this.mailService.queueUserEmail(
      row.email,
      subject,
      buildPasswordResetConfirmationText({ greetingName, portalUrl }),
      buildPasswordResetConfirmationHtml({ greetingName, portalUrl })
    );

    return { success: true, message: 'Password reset successfully' };
  }

  getRefreshCookieOptions() {
    return getRefreshCookieOptions(this.configService);
  }

  getLegacyRefreshCookieOptions() {
    return getLegacyRefreshCookieOptions(this.configService);
  }

  private signAccessToken(user: AuthenticatedUser) {
    return this.jwtService.sign(
      { email: user.email, sub: user.user_id, role: user.role },
      { expiresIn: getAccessTokenTtl(this.configService) }
    );
  }

  private buildLoginUser(user: AuthenticatedUser): LoginResponse['user'] {
    return {
      user_id: user.user_id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
    };
  }

  private async getAuthenticatedUserById(
    userId: number
  ): Promise<AuthenticatedUser> {
    const result = await this.queryEngine.executeSql`
      SELECT user_id, email, first_name, last_name, role
      FROM ingest_db.users
      WHERE user_id = ${userId}
    `;

    if (result.rows.length === 0) {
      throw new UnauthorizedException('User not found');
    }

    return result.rows[0] as AuthenticatedUser;
  }
}
