import { Injectable, BadRequestException, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QueryEngine } from '../../common/query-engine';
import { SCHEMA_NAMES, VIEW_NAMES, TABLE_NAMES } from '../../common/database/constants';
import { User, GetUsersResponse, GetUserMarketsResponse, GetAvailableMarketsResponse } from '@ef-workspace/shared-utility';
import { sql } from 'drizzle-orm';
import { MailService } from '../../mail/mail.service';
import * as bcrypt from 'bcrypt';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from '../../common/base.service';
import { PortfolioService } from '../portfolio/portfolio.service';

@Injectable()
export class UsersService extends BaseService {
    constructor(
        @Inject('DATABASE_CONNECTION') database: NodePgDatabase,
        private queryEngine: QueryEngine,
        private mailService: MailService,
        private configService: ConfigService,
        private portfolioService: PortfolioService
    ) {
        super(database);
    }

    async getAllUsers(): Promise<GetUsersResponse> {
        // One row per user; comma-separated markets match AddUser (`market_name.split(',')`).
        const result = await this.queryEngine.executeSql`
            SELECT
                u.user_id,
                u.first_name,
                u.last_name,
                u.email,
                u.role,
                u.created_at,
                COALESCE(
                    string_agg(m.market_name, ',' ORDER BY m.market_name),
                    ''
                ) AS market_name
            FROM ingest_db.users u
            LEFT JOIN transform_db.user_to_market_mapping m ON u.user_id = m.user_id
            GROUP BY u.user_id, u.first_name, u.last_name, u.email, u.role, u.created_at
            ORDER BY u.user_id ASC
        `;

        return { success: true, users: result.rows as unknown as User[] };
    }

    async getAvailableMarkets(): Promise<GetAvailableMarketsResponse> {
        /** Same catalog as portfolio market scoping: human-readable `country_name_display` (not internal `country_name`). */
        const result = await this.queryEngine.executeSql`
            SELECT DISTINCT TRIM(v.country_name_display) AS market_name
            FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} v
            WHERE v.country_name IS NOT NULL
              AND TRIM(COALESCE(v.country_name_display, '')) != ''
            ORDER BY market_name ASC
        `;
        const markets = (result.rows as { market_name: string }[]).map((row) =>
            String(row.market_name).trim()
        ).filter(Boolean);

        // Ensure 'Global' is in the list
        if (!markets.includes('Global')) {
            markets.push('Global');
        }

        return { success: true, markets: markets.sort((a, b) => a.localeCompare(b)) };
    }

    async getUserMarkets(userId: number): Promise<GetUserMarketsResponse> {
        const result = await this.queryEngine.executeSql`
            SELECT market_name FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_USER_TO_MARKET_MAPPING)}
            WHERE user_id = ${userId}
        `;

        const markets = Array.from(
            new Set(
                (result.rows as Array<{ market_name: string | null }>)
                    .flatMap((row) =>
                        (row.market_name || '')
                            .split(',')
                            .map((m) => m.trim())
                            .filter((m) => !!m)
                    )
            )
        );

        // If no markets are assigned, default to 'Global'
        if (markets.length === 0) {
            return { success: true, markets: ['Global'] };
        }

        return { success: true, markets };
    }

    async assignMarket(userId: number, marketName: string) {
        try {
            await this.queryEngine.executeSql`
                INSERT INTO transform_db.user_to_market_mapping (user_id, market_name, last_updated_date)
                VALUES (${userId}, ${marketName}, NOW())
                ON CONFLICT (user_id, market_name) DO NOTHING
            `;
            return { success: true, message: 'Market assigned successfully' };
        } catch (error: any) {
            throw new BadRequestException('Failed to assign market: ' + error.message);
        }
    }

    async revokeMarket(userId: number, marketName: string) {
        try {
            await this.queryEngine.executeSql`
                DELETE FROM transform_db.user_to_market_mapping
                WHERE user_id = ${userId} AND market_name = ${marketName}
            `;
            return { success: true, message: 'Market revoked successfully' };
        } catch (error: any) {
            throw new BadRequestException('Failed to revoke market: ' + error.message);
        }
    }

    /**
     * Normalize API payloads so we always persist every selected market.
     * Handles arrays, comma-separated strings, and numeric-key objects (`{ "0": "AU", "1": "DE" }`).
     */
    private coerceMarketNames(raw: unknown): string[] {
        if (raw == null) {
            return [];
        }
        if (Array.isArray(raw)) {
            return Array.from(
                new Set(
                    raw.map((m) => String(m ?? '').trim()).filter((m) => !!m)
                )
            );
        }
        if (typeof raw === 'string') {
            return Array.from(
                new Set(
                    raw.split(',').map((m) => m.trim()).filter((m) => !!m)
                )
            );
        }
        if (typeof raw === 'object' && raw !== null) {
            const o = raw as Record<string, unknown>;
            const numericKeys = Object.keys(o).filter((k) => /^\d+$/.test(k));
            if (numericKeys.length > 0) {
                return Array.from(
                    new Set(
                        [...numericKeys]
                            .sort((a, b) => Number(a) - Number(b))
                            .map((k) => String(o[k] ?? '').trim())
                            .filter((m) => !!m)
                    )
                );
            }
        }
        return [];
    }

    async updateUserMarkets(userId: number, marketNames: unknown, tx?: any) {
        try {
            const normalizedMarkets = this.coerceMarketNames(marketNames);

            const insertValues =
                normalizedMarkets.length > 0
                    ? sql.join(
                          normalizedMarkets.map((marketName) =>
                              sql`(${userId}, ${marketName}, NOW())`
                          ),
                          sql`, `
                      )
                    : null;

            if (tx) {
                await tx.execute(sql`
                    DELETE FROM transform_db.user_to_market_mapping
                    WHERE user_id = ${userId}
                `);

                if (insertValues) {
                    await tx.execute(sql`
                        INSERT INTO transform_db.user_to_market_mapping (user_id, market_name, last_updated_date)
                        VALUES ${insertValues}
                    `);
                }
            } else {
                await this.database.execute(sql`
                    DELETE FROM transform_db.user_to_market_mapping
                    WHERE user_id = ${userId}
                `);

                if (insertValues) {
                    await this.database.execute(sql`
                        INSERT INTO transform_db.user_to_market_mapping (user_id, market_name, last_updated_date)
                        VALUES ${insertValues}
                    `);
                }
            }

            // Clear portfolio cache for this user so assignment changes reflect instantly
            this.portfolioService.clearUserCache(userId);

            return { success: true, message: 'Markets updated successfully' };
        } catch (error: any) {
            throw new BadRequestException('Failed to update markets: ' + error.message);
        }
    }
    async adminAddUser(userData: any) {
        const { firstName, lastName, email, password, role, marketNames } = userData;

        // Domain validation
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

        // Check if user already exists
        const existingUser = await this.queryEngine.executeSql`
            SELECT user_id FROM ingest_db.users WHERE email = ${email}
        `;

        if (existingUser.rows.length > 0) {
            throw new BadRequestException('User with this email already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await this.database.transaction(async (tx) => {
            try {
                const userResult = await tx.execute(sql`
                    INSERT INTO ingest_db.users (first_name, last_name, email, password, role, created_at)
                    VALUES (${firstName}, ${lastName}, ${email}, ${hashedPassword}, ${role || 'sales'}, NOW())
                    RETURNING user_id, email, role
                `);

                const createdUser = userResult.rows[0] as { user_id: number; email: string };

                // Assign markets if provided
                if (marketNames && Array.isArray(marketNames) && marketNames.length > 0) {
                    await this.updateUserMarkets(createdUser.user_id, marketNames, tx);
                }

                // Create default portfolio for the new user
                await this.portfolioService.ensureUserHasDefaultPortfolio(createdUser.user_id, tx);

                return createdUser;
            } catch (error: any) {
                throw new BadRequestException('Failed to create user: ' + error.message);
            }
        });

        // 3. Send welcome email (only if transaction succeeded)
        try {
            const loginUrl = `${this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000'}/login`;
            const subject = 'Welcome to Equities First - Your Account Credentials';
            const text = `
Hello ${firstName},

An account has been created for you on Equities First ARGUS.

Your Login Credentials:
Email: ${email}
Temporary Password: ${password}

Please login at ${loginUrl} and reset your password in your Profile Settings for security.

Best regards,
Equities First Team
                `;

            await this.mailService.sendUserEmail(email, subject, text);
        } catch (mailError) {
            Logger.error(`Failed to send welcome email to ${email}:`, mailError);
            // We don't throw here because the user IS created successfully in DB
        }

        return {
            success: true,
            message: 'User created successfully and welcome email sent',
            user: newUser
        };
    }

    async adminUpdateUser(userId: number, userData: any) {
        const { firstName, lastName, email, password, role, marketNames } = userData;
        const hasMarketUpdate = Array.isArray(marketNames);

        // Domain validation if email is changed
        if (email) {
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

            // Check if email is already taken by another user
            const existingUser = await this.queryEngine.executeSql`
                SELECT user_id FROM ingest_db.users WHERE email = ${email} AND user_id != ${userId}
            `;
            if (existingUser.rows.length > 0) {
                throw new BadRequestException('User with this email already exists');
            }
        }

        try {
            // Fetch current user details to track changes
            const currentUserResult = await this.queryEngine.executeSql`
                SELECT first_name, last_name, email, role FROM ingest_db.users WHERE user_id = ${userId}
            `;

            if (currentUserResult.rows.length === 0) {
                throw new BadRequestException('User not found');
            }

            const currentUser = currentUserResult.rows[0] as any;
            const changes: string[] = [];

            if (firstName && firstName !== currentUser.first_name) changes.push(`First Name: ${currentUser.first_name} -> ${firstName}`);
            if (lastName && lastName !== currentUser.last_name) changes.push(`Last Name: ${currentUser.last_name} -> ${lastName}`);
            if (email && email !== currentUser.email) changes.push(`Email: ${currentUser.email} -> ${email}`);
            if (role && role !== currentUser.role) changes.push(`Role: ${currentUser.role} -> ${role}`);
            if (password) changes.push(`Password has been reset`);

            if (changes.length === 0 && !hasMarketUpdate) {
                return { success: true, message: 'No changes detected' };
            }

            let updatedUser: any = currentUser;

            if (changes.length > 0) {
                const result = await this.queryEngine.executeSql`
                    UPDATE ingest_db.users 
                    SET 
                        first_name = ${firstName || sql`first_name`},
                        last_name = ${lastName || sql`last_name`},
                        email = ${email || sql`email`},
                        role = ${role || sql`role`},
                        password = ${password ? await bcrypt.hash(password, 10) : sql`password`}
                    WHERE user_id = ${userId}
                    RETURNING user_id, email, first_name, last_name, role
                `;

                updatedUser = result.rows[0] as any;

                const loginUrl = `${this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000'}/login`;
                const subject = 'Account Update - Equities First ARGUS';
                const text = `
Hello ${updatedUser.first_name},

Your account details on Equities First ARGUS have been updated by an administrator.

The following changes were made:
${changes.map(c => `- ${c}`).join('\n')}

${password ? `New Temporary Password: ${password}\n` : ''}

Please login at ${loginUrl} to review your changes.

Best regards,
Equities First Team
                `;

                await this.mailService.sendUserEmail(updatedUser.email, subject, text);
            }

            if (hasMarketUpdate) {
                await this.updateUserMarkets(userId, marketNames);
            }

            return {
                success: true,
                message:
                    changes.length > 0
                        ? 'User updated successfully and notification email sent'
                        : hasMarketUpdate
                          ? 'Market assignments updated successfully'
                          : 'No changes detected',
                user: updatedUser
            };
        } catch (error: any) {
            if (error instanceof BadRequestException) throw error;
            throw new BadRequestException('Failed to update user: ' + error.message);
        }
    }

    async adminDeleteUser(targetUserId: number, adminId: number) {
        if (targetUserId === adminId) {
            throw new BadRequestException('Administrators cannot delete their own account');
        }

        // 1. Verify user exists and get detail for email
        const userResult = await this.queryEngine.executeSql`
            SELECT email, first_name FROM ingest_db.users WHERE user_id = ${targetUserId}
        `;

        if (userResult.rows.length === 0) {
            throw new BadRequestException('User not found');
        }

        const targetUser = userResult.rows[0] as any;

        // 2. Execute deletion in transaction
        await this.database.transaction(async (tx) => {
            try {
                // A. Delete user market mappings
                await tx.execute(sql`
                    DELETE FROM transform_db.user_to_market_mapping
                    WHERE user_id = ${targetUserId}
                `);

                // B. Cleanup portfolios via PortfolioService helper
                await this.portfolioService.deleteUserPortfolios(targetUserId, tx);

                // C. Finally delete the user
                const deletionResult = await tx.execute(sql`
                    DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].USERS)}
                    WHERE user_id = ${targetUserId}
                    RETURNING user_id
                `);

                if (deletionResult.rows.length === 0) {
                    throw new BadRequestException('User deletion failed - record not found');
                }
            } catch (error: any) {
                Logger.error('Rollback user deletion:', error);
                throw new BadRequestException(`Failed to delete user: ${error.message}`);
            }
        });

        // 3. Send notification email (only if transaction succeeded)
        try {
            await this.mailService.sendUserEmail(
                targetUser.email,
                'Account Deactivation Notification',
                `Hello ${targetUser.first_name || 'User'},\n\nYour Equities First account has been deleted by an administrator as per the latest organization management updates.\n\nBest regards,\nEquities First Team`
            );
        } catch (error) {
            Logger.error(`Failed to send deactivation email to ${targetUser.email}:`, error);
        }

        return { success: true, message: 'User and all related data deleted successfully' };
    }
}
