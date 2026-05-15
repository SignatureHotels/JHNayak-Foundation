import {
    Injectable,
    BadRequestException,
    Inject,
    Logger,
    InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QueryEngine } from '../../common/query-engine';
import { SCHEMA_NAMES, VIEW_NAMES, TABLE_NAMES } from '../../common/database/constants';
import { User, GetUsersResponse, GetUserMarketsResponse, GetAvailableMarketsResponse } from '@ef-workspace/shared-utility';
import { sql } from 'drizzle-orm';
import { MailService } from '../../mail/mail.service';
import { escapeHtml, resolvePortalUrl } from '../../mail/transactional-mail.util';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from '../../common/base.service';
import { PortfolioService } from '../portfolio/portfolio.service';
import { assertAllowedSignupEmailDomain } from '../auth/auth.config';
import { hashPasswordForStorage } from '../auth/password-hash';
import { AdminAddUserDto } from './dto/admin-add-user.dto';
import { AdminPatchUserDto } from './dto/admin-patch-user.dto';

function isPostgresUniqueViolation(error: unknown): boolean {
    const e = error as { code?: string; cause?: unknown };
    if (e?.code === '23505') {
        return true;
    }
    const cause = e?.cause;
    if (cause && typeof cause === 'object' && cause !== null && 'code' in cause) {
        return (cause as { code?: string }).code === '23505';
    }
    return false;
}

@Injectable()
export class UsersService extends BaseService {
    private readonly logger = new Logger(UsersService.name);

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
            const normalizedMarkets = tx
                ? this.coerceMarketNames(marketNames)
                : await this.assertMarketNamesAllowed(marketNames);

            if (!tx) {
                const roleRow = await this.queryEngine.executeSql`
                    SELECT role FROM ingest_db.users WHERE user_id = ${userId}
                `;
                if (roleRow.rows.length === 0) {
                    throw new BadRequestException('User not found');
                }
                const userRole = (roleRow.rows[0] as { role: string }).role;
                this.assertRoleMarketConstraint(userRole, normalizedMarkets);
            }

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

            // Clear portfolio cache for this user so assignment changes reflect instantly (optional: older builds may omit this hook).
            this.portfolioService.clearUserCache?.(userId);

            return { success: true, message: 'Markets updated successfully' };
        } catch (error: any) {
            throw new BadRequestException('Failed to update markets: ' + error.message);
        }
    }

    private async assertMarketNamesAllowed(
        marketNames: unknown
    ): Promise<string[]> {
        const normalized = this.coerceMarketNames(marketNames);
        if (normalized.length === 0) {
            throw new BadRequestException('At least one market is required');
        }

        const { markets } = await this.getAvailableMarkets();
        const allowed = new Set(markets);
        for (const name of normalized) {
            if (!allowed.has(name)) {
                throw new BadRequestException(
                    `Invalid market assignment: "${name}" is not an available market`
                );
            }
        }
        return normalized;
    }

    /**
     * Admin: exactly `['Global']`. Country Head: one or more markets, never `Global`.
     */
    private assertRoleMarketConstraint(role: string, markets: string[]): void {
        const r = role.trim().toLowerCase();
        if (r === 'admin') {
            if (!(markets.length === 1 && markets[0] === 'Global')) {
                throw new BadRequestException(
                    'Admin users must be assigned exactly the Global market.'
                );
            }
            return;
        }
        if (r === 'country head') {
            if (markets.includes('Global')) {
                throw new BadRequestException(
                    'Country Head users cannot be assigned the Global market; choose one or more specific markets.'
                );
            }
            if (markets.length === 0) {
                throw new BadRequestException('At least one market is required');
            }
        }
    }

    async adminAddUser(dto: AdminAddUserDto) {
        const { firstName, lastName, email, password, role, marketNames } = dto;

        assertAllowedSignupEmailDomain(email, this.configService);

        const existingUser = await this.queryEngine.executeSql`
            SELECT user_id FROM ingest_db.users WHERE LOWER(email) = ${email}
        `;

        if (existingUser.rows.length > 0) {
            throw new BadRequestException('User with this email already exists');
        }

        const validatedMarkets = await this.assertMarketNamesAllowed(marketNames);
        this.assertRoleMarketConstraint(role, validatedMarkets);
        const hashedPassword = await hashPasswordForStorage(password, this.logger);

        let newUser: { user_id: number; email: string; role: string };
        try {
            newUser = await this.database.transaction(async (tx) => {
                const userResult = await tx.execute(sql`
                    INSERT INTO ingest_db.users (first_name, last_name, email, password, role, email_verified, created_at)
                    VALUES (${firstName}, ${lastName}, ${email}, ${hashedPassword}, ${role}, true, NOW())
                    RETURNING user_id, email, role
                `);

                const createdUser = userResult.rows[0] as {
                    user_id: number;
                    email: string;
                    role: string;
                };

                await this.updateUserMarkets(
                    createdUser.user_id,
                    validatedMarkets,
                    tx
                );

                return createdUser;
            });
        } catch (err) {
            if (err instanceof BadRequestException) {
                throw err;
            }
            if (isPostgresUniqueViolation(err)) {
                throw new BadRequestException(
                    'User with this email already exists'
                );
            }
            this.logger.error('adminAddUser transaction failed', err);
            throw new InternalServerErrorException('Could not create user');
        }

        const subject = 'Welcome to Equities First - Your Account Credentials';
        const portalUrl = resolvePortalUrl(this.configService);
        if (!portalUrl) {
            this.logger.warn(
                'Set FRONTEND_URL or CORS_ALLOWED_ORIGINS so admin welcome email can include a sign-in URL'
            );
        }
        const linkInstructionsText = portalUrl
            ? `Please sign in to the Equities First ARGUS AI Portal using the link below:\n\nEquities First ARGUS AI Portal\n${portalUrl}\n`
            : 'Please sign in to the Equities First ARGUS AI Portal using the URL supplied by your administrator.\n';

        const text = `Hello ${firstName},

An account has been created for you on the Equities First ARGUS AI Portal.

Your login credentials are as follows:

Email: ${email}
Temporary Password: ${password}

${linkInstructionsText}

For security purposes, kindly change your password under Profile Settings after your first login.

Best regards,
Equities First Team`;

        const linkInstructionsHtml = portalUrl
            ? `<p>Please sign in to the Equities First ARGUS AI Portal using the link below:</p>
<p><a href="${escapeHtml(portalUrl)}">Equities First ARGUS AI Portal</a><br />
<span style="color:#333;font-size:13px;">${escapeHtml(portalUrl)}</span></p>`
            : '<p>Please sign in to the Equities First ARGUS AI Portal using the URL supplied by your administrator.</p>';

        const html = `<p>Hello ${escapeHtml(firstName)},</p>
<p>An account has been created for you on the Equities First ARGUS AI Portal.</p>
<p>Your login credentials are as follows:</p>
<p><strong>Email:</strong> ${escapeHtml(email)}<br />
<strong>Temporary Password:</strong> ${escapeHtml(password)}</p>
${linkInstructionsHtml}
<p>For security purposes, Please change your password under Profile Settings after your first login.</p>
<p>Best regards,<br />
Equities First Team</p>`;

        this.mailService.queueUserEmail(email, subject, text, html);

        return {
            success: true,
            message:
                'User created successfully. A welcome email will be sent shortly.',
            user: newUser,
        };
    }

    private adminPatchDeclaresFields(dto: AdminPatchUserDto): boolean {
        return (
            dto.firstName !== undefined ||
            dto.lastName !== undefined ||
            dto.email !== undefined ||
            dto.password !== undefined ||
            dto.role !== undefined ||
            dto.marketNames !== undefined
        );
    }

    private parseMarketCsv(csv: string): string[] {
        if (!csv?.trim()) {
            return [];
        }
        return csv
            .split(',')
            .map((m) => m.trim())
            .filter(Boolean);
    }

    /** Align empty DB mapping with UI default (matches getUserMarkets). */
    private normalizeMarketsForCompare(names: string[]): string[] {
        const t = names.map((n) => n.trim()).filter(Boolean);
        return t.length === 0 ? ['Global'] : t;
    }

    async adminPatchUser(
        userId: number,
        dto: AdminPatchUserDto,
        actingAdminUserId: number
    ) {
        if (!this.adminPatchDeclaresFields(dto)) {
            throw new BadRequestException(
                'At least one field must be provided to update a user'
            );
        }

        if (userId === actingAdminUserId && dto.role !== undefined) {
            throw new BadRequestException(
                'You cannot change your own role through this endpoint'
            );
        }

        const loaded = await this.queryEngine.executeSql`
            SELECT
                u.user_id,
                u.first_name,
                u.last_name,
                u.email,
                u.role,
                COALESCE(
                    string_agg(m.market_name, ',' ORDER BY m.market_name),
                    ''
                ) AS market_csv
            FROM ingest_db.users u
            LEFT JOIN transform_db.user_to_market_mapping m ON u.user_id = m.user_id
            WHERE u.user_id = ${userId}
            GROUP BY u.user_id, u.first_name, u.last_name, u.email, u.role
        `;

        if (loaded.rows.length === 0) {
            throw new BadRequestException('User not found');
        }

        type CurrentRow = {
            user_id: number;
            first_name: string | null;
            last_name: string | null;
            email: string;
            role: string;
            market_csv: string;
        };

        const current = loaded.rows[0] as CurrentRow;
        const currentMarkets = this.parseMarketCsv(current.market_csv);

        if (dto.email !== undefined) {
            assertAllowedSignupEmailDomain(dto.email, this.configService);
            const existingUser = await this.queryEngine.executeSql`
                SELECT user_id FROM ingest_db.users
                WHERE LOWER(email) = ${dto.email} AND user_id != ${userId}
            `;
            if (existingUser.rows.length > 0) {
                throw new BadRequestException('User with this email already exists');
            }
        }

        const changeLines: string[] = [];
        const setParts: ReturnType<typeof sql>[] = [];

        if (
            dto.firstName !== undefined &&
            dto.firstName !== (current.first_name ?? '')
        ) {
            setParts.push(sql`first_name = ${dto.firstName}`);
            changeLines.push(
                `First name: ${current.first_name ?? ''} -> ${dto.firstName}`
            );
        }

        if (
            dto.lastName !== undefined &&
            dto.lastName !== (current.last_name ?? '')
        ) {
            setParts.push(sql`last_name = ${dto.lastName}`);
            changeLines.push(
                `Last name: ${current.last_name ?? ''} -> ${dto.lastName}`
            );
        }

        if (dto.email !== undefined && dto.email !== current.email) {
            setParts.push(sql`email = ${dto.email}`);
            changeLines.push(`Email: ${current.email} -> ${dto.email}`);
        }

        if (dto.role !== undefined && dto.role !== current.role) {
            setParts.push(sql`role = ${dto.role}`);
            changeLines.push(`Role: ${current.role} -> ${dto.role}`);
        }

        let plaintextPasswordForEmail: string | undefined;
        if (dto.password !== undefined) {
            const hashedPassword = await hashPasswordForStorage(
                dto.password,
                this.logger
            );
            setParts.push(sql`password = ${hashedPassword}`);
            changeLines.push('Password was reset');
            plaintextPasswordForEmail = dto.password;
        }

        let marketsChanged = false;
        let validatedMarkets: string[] | undefined;
        if (dto.marketNames !== undefined) {
            validatedMarkets = await this.assertMarketNamesAllowed(
                dto.marketNames
            );
            const a = this.normalizeMarketsForCompare(validatedMarkets)
                .slice()
                .sort((x, y) => x.localeCompare(y))
                .join('\u0001');
            const b = this.normalizeMarketsForCompare(currentMarkets)
                .slice()
                .sort((x, y) => x.localeCompare(y))
                .join('\u0001');
            if (a !== b) {
                marketsChanged = true;
                changeLines.push('Market assignments were updated');
            }
        }

        const effectiveRole = (dto.role ?? current.role).trim().toLowerCase();
        const marketsForConstraint =
            validatedMarkets !== undefined
                ? validatedMarkets
                : currentMarkets;
        this.assertRoleMarketConstraint(effectiveRole, marketsForConstraint);

        if (setParts.length === 0 && !marketsChanged) {
            return {
                success: true,
                message: 'No effective changes',
                user: {
                    user_id: current.user_id,
                    email: current.email,
                    first_name: current.first_name,
                    last_name: current.last_name,
                    role: current.role,
                },
            };
        }

        let updatedUser: {
            user_id: number;
            email: string;
            first_name: string | null;
            last_name: string | null;
            role: string;
        } = {
            user_id: current.user_id,
            email: current.email,
            first_name: current.first_name,
            last_name: current.last_name,
            role: current.role,
        };

        if (setParts.length > 0) {
            const upd = await this.database.execute(sql`
                UPDATE ingest_db.users
                SET ${sql.join(setParts, sql`, `)}
                WHERE user_id = ${userId}
                RETURNING user_id, email, first_name, last_name, role
            `);
            const row = upd.rows[0] as typeof updatedUser | undefined;
            if (row) {
                updatedUser = row;
            }
        }

        if (marketsChanged && validatedMarkets !== undefined) {
            await this.updateUserMarkets(userId, validatedMarkets);
        }

        if (changeLines.length > 0) {
            const subject = 'Account update — Equities First ARGUS';
            const text = `Hello ${updatedUser.first_name ?? 'User'},

Your account details on Equities First ARGUS have been updated by an administrator.

Changes:
${changeLines.map((c) => `- ${c}`).join('\n')}

${plaintextPasswordForEmail ? `New temporary password: ${plaintextPasswordForEmail}\n` : ''}
Please sign in to the Equities First ARGUS web application to review your account.

Best regards,
Equities First Team`;

            this.mailService.queueUserEmail(updatedUser.email, subject, text);
        }

        return {
            success: true,
            message: 'User updated successfully',
            user: updatedUser,
        };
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

        const targetUser = userResult.rows[0] as {
            email: string;
            first_name: string | null;
        };

        await this.database.transaction(async (tx) => {
            await tx.execute(sql`
                DELETE FROM transform_db.user_to_market_mapping
                WHERE user_id = ${targetUserId}
            `);

            await this.portfolioService.deleteUserPortfolios(targetUserId, tx);

            const deletionResult = await tx.execute(sql`
                DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].USERS)}
                WHERE user_id = ${targetUserId}
                RETURNING user_id
            `);

            if (deletionResult.rows.length === 0) {
                throw new BadRequestException('User not found');
            }
        });

        const firstName = targetUser.first_name || 'User';
        const subject = 'Your Equities First ARGUS account has been deleted';
        const text = `Hello ${firstName},

Your Equities First ARGUS account has been permanently deleted by an administrator. This is not a temporary deactivation: your user record and related access have been removed, and you cannot sign in with this account again.

If you believe this was a mistake, contact your organization administrator.

Best regards,
Equities First Team`;

        this.mailService.queueUserEmail(targetUser.email, subject, text);

        return { success: true, message: 'User and all related data deleted successfully' };
    }
}
