import { Body, Controller, Post, Get, HttpCode, HttpStatus, Headers, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { LoginRequest, SignupInitRequest, SignupCompleteRequest, ResetPasswordRequest, ForgotPasswordRequest } from '@ef-workspace/shared-utility';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('signup-init')
    async signupInit(@Body() body: SignupInitRequest) {
        return this.authService.initiateSignup(body);
    }

    @Post('signup-complete')
    async signupComplete(@Body() body: SignupCompleteRequest) {
        return this.authService.completeSignup(body);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() body: LoginRequest) {
        return this.authService.login(body);
    }

    @Post('forgot-password')
    @HttpCode(HttpStatus.OK)
    async forgotPassword(@Body() body: ForgotPasswordRequest) {
        return this.authService.forgotPassword(body.email);
    }

    @Post('reset-password')
    @HttpCode(HttpStatus.OK)
    async resetPassword(@Body() body: ResetPasswordRequest) {
        return this.authService.resetPassword(body);
    }

    @Get('profile')
    async getProfile(@Headers('authorization') authHeader: string) {
        if (!authHeader) {
            throw new UnauthorizedException('No token provided');
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new UnauthorizedException('Invalid token format');
        }

        const decoded = this.authService.verifyToken(token);
        // decoded should contain { email: ..., sub: user_id, ... }
        return this.authService.getProfile(decoded.sub);
    }

    @Post('change-password')
    async changePassword(@Headers('authorization') authHeader: string, @Body() body: any) {
        if (!authHeader) {
            throw new UnauthorizedException('No token provided');
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new UnauthorizedException('Invalid token format');
        }

        const decoded = this.authService.verifyToken(token);
        return this.authService.changePassword(decoded.sub, body);
    }
}
