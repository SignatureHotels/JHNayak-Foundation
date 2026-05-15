import { ConfigService } from '@nestjs/config';

export function escapeHtml(s: string): string {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function parseCommaSeparatedOrigins(raw: string | undefined): string[] {
    if (!raw?.trim()) {
        return [];
    }
    return raw
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
}

/**
 * Public SPA sign-in URL for transactional email.
 * Prefer FRONTEND_URL; else derive from CORS_ALLOWED_ORIGINS (same list as main.ts).
 */
export function resolvePortalUrl(
    configService: ConfigService
): string | undefined {
    const explicit = configService.get<string>('FRONTEND_URL')?.trim();
    const fromExplicit = explicit?.replace(/\/+$/, '') ?? '';
    if (fromExplicit) {
        return `${fromExplicit}/`;
    }

    const origins = parseCommaSeparatedOrigins(
        configService.get<string>('CORS_ALLOWED_ORIGINS')
    );
    if (origins.length === 0) {
        return undefined;
    }
    if (origins.length === 1) {
        return origins[0].replace(/\/+$/, '') + '/';
    }

    const nonLocalHttps = origins.find(
        (o) => /^https:/i.test(o) && !/localhost|127\.0\.0\.1/i.test(o)
    );
    const picked =
        nonLocalHttps ??
        origins.find((o) => !/localhost|127\.0\.0\.1/i.test(o)) ??
        origins[0];

    return picked.replace(/\/+$/, '') + '/';
}
