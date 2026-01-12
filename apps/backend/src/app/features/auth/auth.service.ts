import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { QueryEngine } from '../../common/query-engine';
import { MailService } from '../../mail/mail.service';
import * as bcrypt from 'bcrypt';
import { LoginRequest, SignupInitRequest, SignupCompleteRequest, ResetPasswordRequest, LoginResponse, SignupResponse } from '@ef-workspace/shared-utility';

@Injectable()
export class AuthService {

    constructor(
        private queryEngine: QueryEngine,
        private jwtService: JwtService,
        private mailService: MailService
    ) { }

    async initiateSignup(payload: SignupInitRequest): Promise<SignupResponse> {
        const { email } = payload;
        const allowedDomains = ['equitiesfirst.com', 'buysideresearch.net', 'bernailab.com'];
        const domain = email.split('@')[1];

        if (!domain || !allowedDomains.includes(domain.toLowerCase())) {
            throw new BadRequestException('Email domain not allowed. Access restricted to approved domains.');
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
            throw new BadRequestException('Failed to send OTP email. Please try again.');
        }

        return {
            success: true,
            message: 'OTP sent successfully to your email'
        };
    }

    async completeSignup(payload: SignupCompleteRequest): Promise<SignupResponse> {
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
            user: { user_id: newUser.user_id, email: newUser.email }
        };
    }

    async login(payload: LoginRequest): Promise<LoginResponse> {
        const { email, password } = payload;

        const result = await this.queryEngine.executeSql`
      SELECT * FROM ingest_db.users WHERE email = ${email}
    `;

        const user: any = result.rows[0];

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isMatch = await bcrypt.compare(password || '', user.password);
        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payloadJwt = { email: user.email, sub: user.user_id };

        return {
            access_token: this.jwtService.sign(payloadJwt),
            user: {
                user_id: user.user_id,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name
            }
        };
    }

    async getProfile(userId: number) {
        const result = await this.queryEngine.executeSql`
      SELECT user_id, first_name, last_name, email, created_at 
      FROM ingest_db.users 
      WHERE user_id = ${userId}
    `;

        if (result.rows.length === 0) {
            throw new UnauthorizedException('User not found');
        }

        return result.rows[0];
    }

    verifyToken(token: string): any {
        try {
            return this.jwtService.verify(token);
        } catch (e) {
            throw new UnauthorizedException('Invalid token');
        }
    }



    async changePassword(userId: number, payload: any) {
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
    private static otpStore: Map<string, { otp: string; expires: number }> = new Map();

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
}
