import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { UserPreferencesService } from './user-preferences.service';
import { AuthService } from '../auth/auth.service';

@Controller('user-preferences')
export class UserPreferencesController {
  constructor(
    private readonly userPreferencesService: UserPreferencesService,
    private readonly authService: AuthService
  ) {}

  private getUserIdFromAuthHeader(authHeader: string): number {
    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('Invalid token format');
    }
    try {
      const decoded = this.authService.verifyToken(token);
      return decoded.sub;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  @Get(':pageKey')
  async getUserPreferences(
    @Headers('authorization') authHeader: string,
    @Param('pageKey') pageKey: string
  ) {
    const userId = this.getUserIdFromAuthHeader(authHeader);
    const preferences = await this.userPreferencesService.getUserPreferences(
      userId,
      pageKey
    );
    return { success: true, preferences };
  }

  @Put(':pageKey')
  async updateUserPreferences(
    @Headers('authorization') authHeader: string,
    @Param('pageKey') pageKey: string,
    @Body() body: { preferences?: Record<string, unknown> } | undefined
  ) {
    const userId = this.getUserIdFromAuthHeader(authHeader);
    const success = await this.userPreferencesService.updateUserPreferences(
      userId,
      pageKey,
      body?.preferences || {}
    );
    return { success, message: 'Preferences updated successfully' };
  }
}
