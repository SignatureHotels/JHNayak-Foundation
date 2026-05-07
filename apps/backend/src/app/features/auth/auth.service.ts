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
import {
  ChangePasswordRequest,
  LoginRequest,
  LogoutResponse,
  RefreshResponse,
  SignupInitRequest,
  SignupCompleteRequest,
  ResetPasswordRequest,
  LoginResponse,
  SignupResponse,
} from '@ef-workspace/shared-utility';
import { AuthSessionService } from './session.service';
import {
  getAccessTokenTtl,
  getLegacyRefreshCookieOptions,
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
    private authSessionService: AuthSessionService
  ) {
    super(database);
  }

  async initiateSignup(payload: SignupInitRequest): Promise<SignupResponse> {
    const { email } = payload;
    const allowedDomains = [
      'equitiesfirst.com',
      'buysideresearch.net',
      'bernailab.com',
    ];
    const domain = email.split('@')[1];

    if (!domain || !allowedDomains.includes(domain.toLowerCase())) {
      throw new BadRequestException(
        'Email domain not allowed. Access restricted to approved domains.'
      );
    }

    // Check if user exists
    const existingUser = await this.queryEngine.executeSql`
      SELECT user_id FROM ingest_db.users WHERE email = ${email}
    `;

    if (existingUser.rows.length > 0) {
      throw new BadRequestException('User already exists');
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 mins

    // Store OTP with prefix to distinguish from password reset
    AuthService.otpStore.set(`signup_${email}`, { otp, expires });

    try {
      await this.mailService.sendUserEmail(
        email,
        'Account Verification OTP',
        `Your OTP for account creation is: ${otp}`
      );
    } catch (error) {
      AuthService.otpStore.delete(`signup_${email}`);
      throw new BadRequestException(
        'Failed to send OTP email. Please try again.'
      );
    }

    return {
      success: true,
      message: 'OTP sent successfully to your email',
    };
  }

  async completeSignup(
    payload: SignupCompleteRequest
  ): Promise<SignupResponse> {
    const { email, password, first_name, last_name, otp } = payload;

    // Verify OTP
    const stored = AuthService.otpStore.get(`signup_${email}`);
    if (!stored || stored.otp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    if (Date.now() > stored.expires) {
      AuthService.otpStore.delete(`signup_${email}`);
      throw new BadRequestException('OTP expired');
    }

    // Double check user existence to be safe
    const existingUser = await this.queryEngine.executeSql`
      SELECT user_id FROM ingest_db.users WHERE email = ${email}
    `;

    if (existingUser.rows.length > 0) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password || '', 10);

    const result = await this.queryEngine.executeSql`
      INSERT INTO ingest_db.users (first_name, last_name, email, password, created_at)
      VALUES (${first_name}, ${last_name}, ${email}, ${hashedPassword}, NOW())
      RETURNING user_id, email
    `;

    // Clear OTP after successful creation
    AuthService.otpStore.delete(`signup_${email}`);

    const newUser = result.rows[0] as any;
    return {
      success: true,
      message: 'User created successfully',
      user: { user_id: newUser.user_id, email: newUser.email },
    };
  }

  async login(
    payload: LoginRequest,
    metadata: SessionRequestMetadata
  ): Promise<{ loginResponse: LoginResponse; refreshToken: string }> {
    const { email, password } = payload;

    const result = await this.queryEngine.executeSql`
      SELECT * FROM ingest_db.users WHERE email = ${email}
    `;

    const user = result.rows[0] as AuthenticatedUser & { password: string };

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password || '', user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    this.logger.log('Creating session for user', user.user_id);

    let refreshToken: string;

    try {
      const result = await this.authSessionService.createSession({
        userId: user.user_id,
        ip: metadata.ip,
        userAgent: metadata.userAgent,
      });
      refreshToken = result.refreshToken;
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

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await this.queryEngine.executeSql`
        UPDATE ingest_db.users 
        SET password = ${hashedPassword} 
        WHERE user_id = ${userId}
      `;

    return { success: true, message: 'Password updated successfully' };
  }

  // Temporary OTP store (In production, use Redis or DB table)
  private static otpStore: Map<string, { otp: string; expires: number }> =
    new Map();

  async forgotPassword(email: string) {
    // Verify user exists
    const result = await this.queryEngine.executeSql`
      SELECT email FROM ingest_db.users WHERE email = ${email}
    `;

    if (result.rows.length === 0) {
      // Don't reveal user existence
      return { success: true, message: 'If email exists, OTP sent' };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 mins

    AuthService.otpStore.set(email, { otp, expires });

    await this.mailService.sendUserEmail(
      email,
      'Password Reset OTP',
      `Your OTP for password reset is: ${otp}`
    );

    return { success: true, message: 'OTP sent to email' };
  }

  async resetPassword(payload: ResetPasswordRequest) {
    const { email, otp, newPassword } = payload;

    const stored = AuthService.otpStore.get(email);
    if (!stored || stored.otp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    if (Date.now() > stored.expires) {
      AuthService.otpStore.delete(email);
      throw new BadRequestException('OTP expired');
    }

    // Update Password
    const hashedPassword = await bcrypt.hash(newPassword || '', 10);

    await this.queryEngine.executeSql`
      UPDATE ingest_db.users 
      SET password = ${hashedPassword} 
      WHERE email = ${email}
    `;

    AuthService.otpStore.delete(email);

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
