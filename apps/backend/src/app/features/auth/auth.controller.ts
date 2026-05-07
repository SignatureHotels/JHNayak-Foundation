import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  SignupCompleteRequest,
  SignupInitRequest,
  ResetPasswordRequest,
} from '@ef-workspace/shared-utility';
import type { Request, Response } from 'express';

import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  ResetPasswordDto,
  SignupCompleteDto,
  SignupInitDto,
} from './dto/auth.dto';
import { readCookieValue } from './auth.config';

type AccessTokenPayload = {
  email: string;
  sub: number;
  role: string;
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup-init')
  async signupInit(@Body() body: SignupInitDto & SignupInitRequest) {
    return this.authService.initiateSignup(body);
  }

  @Post('signup-complete')
  async signupComplete(
    @Body() body: SignupCompleteDto & SignupCompleteRequest
  ) {
    return this.authService.completeSignup(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: LoginDto & LoginRequest,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    // Remove any legacy path-scoped cookie from earlier deployments.
    res.clearCookie(
      'refresh_token',
      this.authService.getLegacyRefreshCookieOptions()
    );

    const loginResult = await this.authService.login(
      body,
      this.getRequestMetadata(req)
    );

    res.cookie(
      'refresh_token',
      loginResult.refreshToken,
      this.authService.getRefreshCookieOptions()
    );

    return loginResult.loginResponse;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const refreshToken = this.getRefreshTokenFromRequest(req);
    if (!refreshToken) {
      throw new UnauthorizedException('Invalid session');
    }

    const refreshResult = await this.authService.refresh(
      refreshToken,
      this.getRequestMetadata(req)
    );

    // Remove any legacy path-scoped cookie from earlier deployments.
    res.clearCookie(
      'refresh_token',
      this.authService.getLegacyRefreshCookieOptions()
    );

    res.cookie(
      'refresh_token',
      refreshResult.refreshToken,
      this.authService.getRefreshCookieOptions()
    );

    return refreshResult.refreshResponse;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const refreshToken = this.getRefreshTokenFromRequest(req);
    res.clearCookie('refresh_token', this.authService.getRefreshCookieOptions());
    res.clearCookie(
      'refresh_token',
      this.authService.getLegacyRefreshCookieOptions()
    );

    if (!refreshToken) {
      return { success: true, message: 'Logged out successfully' };
    }

    return this.authService.logout(refreshToken);
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  async logoutAll(
    @Headers('authorization') authHeader: string | undefined,
    @Res({ passthrough: true }) res: Response
  ) {
    const decoded = this.requireBearerToken(authHeader);
    res.clearCookie('refresh_token', this.authService.getRefreshCookieOptions());
    res.clearCookie(
      'refresh_token',
      this.authService.getLegacyRefreshCookieOptions()
    );
    return this.authService.logoutAll(decoded.sub);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() body: ForgotPasswordDto & ForgotPasswordRequest) {
    return this.authService.forgotPassword(body.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() body: ResetPasswordDto & ResetPasswordRequest) {
    return this.authService.resetPassword(body);
  }

  @Get('profile')
  async getProfile(@Headers('authorization') authHeader: string | undefined) {
    const decoded = this.requireBearerToken(authHeader);
    return this.authService.getProfile(decoded.sub);
  }

  @Post('change-password')
  async changePassword(
    @Headers('authorization') authHeader: string | undefined,
    @Body() body: ChangePasswordDto & ChangePasswordRequest
  ) {
    const decoded = this.requireBearerToken(authHeader);
    return this.authService.changePassword(decoded.sub, body);
  }

  private requireBearerToken(
    authHeader: string | undefined
  ): AccessTokenPayload {
    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }

    const [scheme, token] = authHeader.split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('Invalid token format');
    }

    return this.authService.verifyToken(token);
  }

  private getRefreshTokenFromRequest(req: Request): string | null {
    const cookieHeader =
      typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined;
    return readCookieValue(cookieHeader, 'refresh_token');
  }

  private getRequestMetadata(req: Request) {
    const userAgentHeader = req.headers['user-agent'];
    return {
      ip: req.ip,
      userAgent: Array.isArray(userAgentHeader)
        ? userAgentHeader[0]
        : userAgentHeader,
    };
  }
}
