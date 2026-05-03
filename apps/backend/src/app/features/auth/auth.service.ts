import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Inject,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from '../../common/base.service';
import { JwtService } from '@nestjs/jwt';
import { QueryEngine } from '../../common/query-engine';
import { MailService } from '../../mail/mail.service';
import * as bcrypt from 'bcrypt';
import { randomBytes, randomInt } from 'crypto';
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
  getRefreshCookieOptions,
} from './auth.config';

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
    private authOtpRedisService: AuthOtpRedisService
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
      let placeholderPassword: string;
      try {
        placeholderPassword = await bcrypt.hash(
          `SIGNUP_PENDING:${randomBytes(24).toString('base64url')}`,
          10
        );
      } catch (err) {
        this.logger.error('Signup placeholder password hash failed', err);
        throw new InternalServerErrorException('Unable to start signup');
      }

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

    let hashedPassword: string;
    try {
      hashedPassword = await bcrypt.hash(password, 10);
    } catch (err) {
      this.logger.error('Signup password hash failed', err);
      throw new InternalServerErrorException('Unable to complete signup');
    }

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

    const result = await this.queryEngine.executeSql`
      SELECT * FROM ingest_db.users
      WHERE LOWER(email) = ${email} AND email_verified = true
    `;

    const user = result.rows[0] as AuthenticatedUser & { password: string };

    if (!user) {
      throw new BadRequestException('User does not exist');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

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
      throw new InternalServerErrorException(`Error creating session for user ${error}`);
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
    const user = await this.getAuthenticatedUserById(rotatedSession.session.userId);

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

    // Fetch user password
    const result = await this.queryEngine.executeSql`
        SELECT password FROM ingest_db.users WHERE user_id = ${userId}
      `;

    if (result.rows.length === 0) {
      throw new UnauthorizedException('User not found');
    }

    const user = result.rows[0] as any;

    // Verify old password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid current password');
    }

    let hashedPassword: string;
    try {
      hashedPassword = await bcrypt.hash(newPassword, 10);
    } catch (err) {
      this.logger.error('Change password hash failed', err);
      throw new InternalServerErrorException('Unable to update password');
    }

    await this.queryEngine.executeSql`
        UPDATE ingest_db.users 
        SET password = ${hashedPassword} 
        WHERE user_id = ${userId}
      `;

    return { success: true, message: 'Password updated successfully' };
  }

  async forgotPassword(email: string) {
    const normalized = email.trim().toLowerCase();

    const result = await this.queryEngine.executeSql`
      SELECT email
      FROM ingest_db.users
      WHERE LOWER(email) = ${normalized} AND email_verified = true
    `;

    if (result.rows.length === 0) {
      return { success: true, message: 'If email exists, OTP sent' };
    }

    const rowEmail = (result.rows[0] as { email: string }).email;
    const otp = randomInt(100_000, 1_000_000).toString();

    await this.authOtpRedisService.setPasswordResetOtp(normalized, otp);

    try {
      await this.mailService.sendUserEmail(
        rowEmail,
        'Password Reset OTP',
        `Your OTP for password reset is: ${otp}`
      );
    } catch (err) {
      this.logger.error('Password reset OTP email failed', err);
      await this.authOtpRedisService.deletePasswordResetOtp(normalized);
      throw new BadRequestException(
        'Failed to send OTP email. Please try again.'
      );
    }

    return { success: true, message: 'OTP sent to email' };
  }

  async resetPassword(payload: ResetPasswordDto) {
    const { email, otp, newPassword } = payload;

    const otpOk = await this.authOtpRedisService.consumePasswordResetOtp(
      email,
      otp
    );
    if (!otpOk) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    let hashedPassword: string;
    try {
      hashedPassword = await bcrypt.hash(newPassword, 10);
    } catch (err) {
      this.logger.error('Reset password hash failed', err);
      throw new InternalServerErrorException('Unable to reset password');
    }

    await this.queryEngine.executeSql`
      UPDATE ingest_db.users 
      SET password = ${hashedPassword} 
      WHERE LOWER(email) = ${email}
    `;

    return { success: true, message: 'Password reset successfully' };
  }

  getRefreshCookieOptions() {
    return getRefreshCookieOptions(this.configService);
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
