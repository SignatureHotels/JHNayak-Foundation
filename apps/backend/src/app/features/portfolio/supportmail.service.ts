import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sql } from 'drizzle-orm';
import { TABLE_NAMES, SCHEMA_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { MailService } from '../../mail/mail.service';

type UserAuditInfo = {
  fullName: string;
  email: string;
};

type NewStockAuditRow = {
  stockId?: number | null;
  requestedTicker?: string | null;
  ticker?: string | null;
  canonicalTicker?: string | null;
  companyName?: string | null;
};

@Injectable()
export class SupportMailService {
  private readonly logger = new Logger(SupportMailService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly configService: ConfigService,
    private readonly mailService: MailService
  ) { }

  /** Comma/semicolon-separated list from ADDING_NEW_STOCKS_ALERTS. */
  private resolveAddingNewStocksAlertRecipients(): string[] {
    const raw = this.configService.get<string>('ADDING_NEW_STOCKS_ALERTS')?.trim();
    if (!raw) return [];
    return [
      ...new Set(
        raw
          .split(/[,;]/)
          .map((email) => email.trim())
          .filter(Boolean)
      ),
    ];
  }

  private resolveClientBaseUrl(): string {
    return (
      this.configService.get<string>('CLIENT_BASE_URL')?.trim().replace(/\/+$/, '') ||
      ''
    );
  }

  private resolveClientEnvironmentLabel(): string {
    const baseUrl = this.resolveClientBaseUrl();
    if (!baseUrl) return 'N/A';
    try {
      return new URL(baseUrl).host;
    } catch {
      return baseUrl;
    }
  }

  private escapeHtml(v: unknown): string {
    return String(v ?? 'N/A')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private buildSubjectEnvironmentTag(): string {
    const label = this.resolveClientEnvironmentLabel();
    return label !== 'N/A' ? ` | ${label}` : '';
  }

  private buildEnvironmentHeaderHtml(): string {
    const baseUrl = this.resolveClientBaseUrl();
    const label = this.resolveClientEnvironmentLabel();
    if (!baseUrl) return '';
    return `<br/><span style="color: #94A3B8; font-size: 12px;">Environment: </span><a href="${this.escapeHtml(baseUrl)}" style="color: #60A5FA; font-size: 12px; text-decoration: none;">${this.escapeHtml(label)}</a>`;
  }

  private buildEnvironmentTextLines(): string {
    const baseUrl = this.resolveClientBaseUrl();
    const label = this.resolveClientEnvironmentLabel();
    if (!baseUrl) return '';
    return `- Environment:   ${label} (${baseUrl})\n`;
  }

  private buildEnvironmentHtmlRow(): string {
    const baseUrl = this.resolveClientBaseUrl();
    const label = this.resolveClientEnvironmentLabel();
    if (!baseUrl) return '';
    return `<tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Environment:</td><td style="padding: 6px 0; color: #0F172A;"><a href="${this.escapeHtml(baseUrl)}" style="color: #3B82F6; text-decoration: none;">${this.escapeHtml(label)}</a></td></tr>`;
  }

  async getLoggedUserInfo(userId: number): Promise<UserAuditInfo> {
    if (!userId) {
      return { fullName: 'System', email: '' };
    }

    try {
      const userResult = await this.queryEngine.executeSql<{
        first_name: string;
        last_name: string;
        email: string;
      }>`
        SELECT first_name, last_name, email FROM ingest_db.users WHERE user_id = ${userId}
      `;

      if (userResult.rows.length > 0) {
        const u = userResult.rows[0];
        return {
          fullName:
            `${u.first_name || ''} ${u.last_name || ''}`.trim() ||
            'Unknown User',
          email: u.email || '',
        };
      }
    } catch (error) {
      this.logger.error(
        `Failed to fetch user info for userId ${userId}:`,
        error
      );
    }

    return { fullName: 'Unknown User', email: '' };
  }

  async getUserInfoByEmail(email: string): Promise<UserAuditInfo> {
    const cleanEmail = (email || '').trim();
    if (!cleanEmail) {
      return { fullName: 'Unknown User', email: '' };
    }

    try {
      const userResult = await this.queryEngine.executeSql<{
        first_name: string;
        last_name: string;
        email: string;
      }>`
        SELECT first_name, last_name, email
        FROM ingest_db.users
        WHERE LOWER(email) = LOWER(${cleanEmail})
        LIMIT 1
      `;

      if (userResult.rows.length > 0) {
        const u = userResult.rows[0];
        return {
          fullName:
            `${u.first_name || ''} ${u.last_name || ''}`.trim() ||
            'Unknown User',
          email: u.email || cleanEmail,
        };
      }
    } catch (error) {
      this.logger.error(`Failed to fetch user info for email ${cleanEmail}:`, error);
    }

    return { fullName: cleanEmail, email: cleanEmail };
  }

  async notifyNewStocksAdded(params: {
    stocks: NewStockAuditRow[];
    portfolioId: number;
    userFullName: string;
    userEmail: string;
    requestId?: number | null;
  }): Promise<void> {
    await this.notifyNewStocksAuditAction({
      ...params,
      subjectStatus: 'Added',
      actionLabel: 'New Stock Added',
      description:
        'new stock ingestion has completed and the stock(s) were linked to a portfolio.',
      accentColor: '#22C55E',
      headerSubtitle: 'New Stock Added',
    });
  }

  async notifyNewStocksAddFailed(params: {
    stocks: NewStockAuditRow[];
    portfolioId: number | null;
    userFullName: string;
    userEmail: string;
    status?: string | null;
    message?: string | null;
    requestId?: number | null;
  }): Promise<void> {
    await this.notifyNewStocksAuditAction({
      ...params,
      portfolioId: params.portfolioId ?? 0,
      subjectStatus: 'Failed',
      actionLabel: 'New Stock Add Failed',
      description:
        'a user tried to add new stock(s), but the external ingestion core job failed.',
      accentColor: '#EF4444',
      headerSubtitle: 'New Stock Add Failed',
    });
  }

  /** Fired when external ingestion is triggered — before core success/failure is known. */
  async notifyNewStocksAddRequested(params: {
    stocks: NewStockAuditRow[];
    portfolioId: number | null;
    userFullName: string;
    userEmail: string;
    requestId?: number | null;
    status?: string | null;
    message?: string | null;
  }): Promise<void> {
    await this.notifyNewStocksAuditAction({
      ...params,
      portfolioId: params.portfolioId ?? 0,
      subjectStatus: 'Requested',
      actionLabel: 'New Stock Add Requested',
      description:
        'a user requested to add new stock(s). External ingestion has been triggered and is in progress.',
      accentColor: '#3B82F6',
      headerSubtitle: 'New Stock Add Requested',
    });
  }

  private async notifyNewStocksAuditAction(params: {
    stocks: NewStockAuditRow[];
    portfolioId: number;
    userFullName: string;
    userEmail: string;
    subjectStatus: string;
    actionLabel: string;
    description: string;
    accentColor: string;
    headerSubtitle?: string;
    requestId?: number | null;
    status?: string | null;
    message?: string | null;
  }): Promise<void> {
    const {
      stocks,
      portfolioId,
      userFullName,
      userEmail,
      subjectStatus,
      actionLabel,
      description,
      accentColor,
      headerSubtitle,
      requestId,
      status,
      message,
    } = params;
    if (stocks.length === 0) return;

    try {
      const recipients = this.resolveAddingNewStocksAlertRecipients();
      if (recipients.length === 0) {
        this.logger.warn(
          'ADDING_NEW_STOCKS_ALERTS not set, skipping new stock added email notification'
        );
        return;
      }

      const timestamp = new Date();
      const tickerList = stocks.map(
        (s) =>
          s.canonicalTicker ||
          s.ticker ||
          s.requestedTicker ||
          (s.stockId ? `ID ${s.stockId}` : 'Unknown')
      );
      const envTag = this.buildSubjectEnvironmentTag();
      const subject =
        tickerList.length === 1
          ? `[ARGUS${envTag}] New Stock ${subjectStatus} Notice - ${tickerList[0]}`
          : `[ARGUS${envTag}] ${tickerList.length} New Stocks ${subjectStatus} Notice`;
      const tableText = stocks
        .map(
          (s) =>
            `- Stock ID: ${s.stockId ?? 'N/A'} | Ticker: ${s.ticker || 'N/A'
            } | Canonical: ${s.canonicalTicker || 'N/A'
            } | Company: ${s.companyName || 'N/A'}`
        )
        .join('\n');

      const htmlRows = tickerList
        .map((_ticker, i) => {
          const stock = stocks[i];
          return `<tr>
            <td style="padding: 8px; border-top: 1px solid #E2E8F0; color: #0F172A;">${this.escapeHtml(stock.stockId)}</td>
            <td style="padding: 8px; border-top: 1px solid #E2E8F0; color: #0F172A;">${this.escapeHtml(stock.ticker)}</td>
            <td style="padding: 8px; border-top: 1px solid #E2E8F0; color: #0F172A;">${this.escapeHtml(stock.canonicalTicker)}</td>
            <td style="padding: 8px; border-top: 1px solid #E2E8F0; color: #0F172A;">${this.escapeHtml(stock.companyName)}</td>
          </tr>`;
        })
        .join('');

      const text = `============================================================
ARGUS AI Portal - ${headerSubtitle || 'New Stock Added'}
============================================================

Hello Administrator,

This is an automated notification to inform you that ${description}

Action Details:
------------------------------------------------------------
${this.buildEnvironmentTextLines()}- Action:        ${actionLabel}
- Portfolio ID:  ${portfolioId || 'N/A'}
${requestId != null ? `- Request ID:    ${requestId}` : ''}
- Performed By:  ${userFullName} (${userEmail || 'N/A'})
- Timestamp:     ${timestamp.toISOString()}
${status ? `- Status:        ${status}` : ''}
${message ? `- Message:       ${message}` : ''}

Stocks:
${tableText}
------------------------------------------------------------

Please do not reply to this message.

© 2026 Equities First. All rights reserved.`;

      const html = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff; color: #333333;">
  <div style="background: linear-gradient(135deg, #1E293B, #0F172A); padding: 20px; text-align: center; border-top-left-radius: 8px; border-top-right-radius: 8px;">
    <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 600; letter-spacing: 0.5px;">ARGUS AI Portal</h2>
    <span style="color: #94A3B8; font-size: 13px;">${this.escapeHtml(headerSubtitle || 'New Stock Added')}</span>${this.buildEnvironmentHeaderHtml()}
  </div>
  <div style="padding: 24px; line-height: 1.6;">
    <p style="font-size: 16px; margin-top: 0; color: #1E293B; font-weight: 600;">Hello Administrator,</p>
    <p style="font-size: 14px; color: #475569;">This is an automated notification to inform you that ${this.escapeHtml(description)}</p>
    <div style="margin: 24px 0; background-color: #F8FAFC; border-left: 4px solid ${accentColor}; border-radius: 4px; padding: 16px;">
      <h3 style="margin-top: 0; margin-bottom: 12px; font-size: 14px; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px;">Action Details</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        ${this.buildEnvironmentHtmlRow()}
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; width: 120px; vertical-align: top;">Action:</td><td style="padding: 6px 0; color: ${accentColor}; font-weight: 600;">${this.escapeHtml(actionLabel)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Portfolio ID:</td><td style="padding: 6px 0; color: #0F172A;">${portfolioId || 'N/A'}</td></tr>
        ${requestId != null
          ? `<tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Request ID:</td><td style="padding: 6px 0; color: #0F172A;">${this.escapeHtml(requestId)}</td></tr>`
          : ''
        }
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Performed By:</td><td style="padding: 6px 0; color: #0F172A;">${this.escapeHtml(userFullName)} (${userEmail
          ? `<a href="mailto:${this.escapeHtml(userEmail)}" style="color: #3B82F6; text-decoration: none;">${this.escapeHtml(userEmail)}</a>`
          : 'N/A'
        })</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Timestamp:</td><td style="padding: 6px 0; color: #0F172A;">${timestamp.toLocaleString()}</td></tr>
        ${status
          ? `<tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Status:</td><td style="padding: 6px 0; color: #0F172A;">${this.escapeHtml(status)}</td></tr>`
          : ''
        }
        ${message
          ? `<tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Message:</td><td style="padding: 6px 0; color: #0F172A;">${this.escapeHtml(message)}</td></tr>`
          : ''
        }
      </table>
      <h3 style="margin: 16px 0 8px; font-size: 14px; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px;">Stocks</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr>
            <th style="padding: 8px; text-align: left; color: #475569;">Stock ID</th>
            <th style="padding: 8px; text-align: left; color: #475569;">Ticker</th>
            <th style="padding: 8px; text-align: left; color: #475569;">Canonical</th>
            <th style="padding: 8px; text-align: left; color: #475569;">Company</th>
          </tr>
        </thead>
        <tbody>${htmlRows}</tbody>
      </table>
    </div>
    <p style="font-size: 13px; color: #64748B; margin-bottom: 0; border-top: 1px solid #E2E8F0; padding-top: 16px;">Please do not reply to this message.</p>
  </div>
  <div style="background-color: #F1F5F9; padding: 12px 24px; text-align: center; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; font-size: 12px; color: #64748B;">© 2026 Equities First. All rights reserved.</div>
</div>`;

      this.mailService.queueUserEmail(recipients, subject, text, html);
    } catch (error) {
      this.logger.error('Failed to send new stock added notification:', error);
    }
  }

  async notifyStockDeletion(
    stockId: number,
    userFullName: string,
    userEmail: string,
    ticker?: string
  ): Promise<void> {
    await this.notifyStockAuditAction({
      stockId,
      userFullName,
      userEmail,
      ticker,
      subjectAction: 'Deleted',
      actionLabel: 'Stock Deleted',
      description:
        'a stock has been removed from the active portfolio listings on the ARGUS platform.',
      accentColor: '#EF4444',
    });
  }

  async notifyStockRestore(
    stockId: number,
    userFullName: string,
    userEmail: string
  ): Promise<void> {
    await this.notifyStockAuditAction({
      stockId,
      userFullName,
      userEmail,
      subjectAction: 'Re-added',
      actionLabel: 'Stock Re-added (Restored to Inactive)',
      description:
        'a previously removed stock has been re-added to a portfolio and restored with Inactive status on the ARGUS platform.',
      accentColor: '#22C55E',
    });
  }

  private async notifyStockAuditAction(params: {
    stockId: number;
    userFullName: string;
    userEmail: string;
    ticker?: string;
    subjectAction: string;
    actionLabel: string;
    description: string;
    accentColor: string;
  }): Promise<void> {
    const {
      stockId,
      userFullName,
      userEmail,
      subjectAction,
      actionLabel,
      description,
      accentColor,
    } = params;

    try {
      const recipients = this.resolveAddingNewStocksAlertRecipients();
      if (recipients.length === 0) {
        this.logger.warn(
          `ADDING_NEW_STOCKS_ALERTS not set, skipping stock ${subjectAction.toLowerCase()} email notification`
        );
        return;
      }

      // Use pre-resolved ticker if provided (avoids DB lookup after hard-delete).
      let ticker = params.ticker?.trim();
      if (!ticker) {
        const stockResult = await this.queryEngine.executeSql<{ ticker: string }>`
          SELECT ticker FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
          WHERE stock_id = ${stockId}
        `;
        ticker = stockResult.rows[0]?.ticker || `ID ${stockId}`;
      }
      const timestamp = new Date();
      const envTag = this.buildSubjectEnvironmentTag();
      const subject = `[ARGUS${envTag}] Stock ${subjectAction} Notice - ${ticker}`;

      const text = `============================================================
ARGUS AI Portal - Security & Activity Audit Logs
============================================================

Hello Administrator,

This is an automated notification to inform you that ${description}

Action Details:
------------------------------------------------------------
${this.buildEnvironmentTextLines()}- Action:        ${actionLabel}
- Stock Ticker:  ${ticker}
- Performed By:  ${userFullName} (${userEmail || 'N/A'})
- Timestamp:     ${timestamp.toISOString()}
------------------------------------------------------------

Please do not reply to this message. If you believe this action was unauthorized, please check the activity audit trails or contact system security.

© 2026 Equities First. All rights reserved.`;

      const html = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff; color: #333333;">
  <div style="background: linear-gradient(135deg, #1E293B, #0F172A); padding: 20px; text-align: center; border-top-left-radius: 8px; border-top-right-radius: 8px;">
    <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 600; letter-spacing: 0.5px;">ARGUS AI Portal</h2>
    <span style="color: #94A3B8; font-size: 13px;">Security & Activity Audit Logs</span>${this.buildEnvironmentHeaderHtml()}
  </div>
  <div style="padding: 24px; line-height: 1.6;">
    <p style="font-size: 16px; margin-top: 0; color: #1E293B; font-weight: 600;">Hello Administrator,</p>
    <p style="font-size: 14px; color: #475569;">This is an automated notification to inform you that ${this.escapeHtml(description)}</p>
    <div style="margin: 24px 0; background-color: #F8FAFC; border-left: 4px solid ${accentColor}; border-radius: 4px; padding: 16px;">
      <h3 style="margin-top: 0; margin-bottom: 12px; font-size: 14px; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px;">Action Details</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        ${this.buildEnvironmentHtmlRow()}
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; width: 120px; vertical-align: top;">Action:</td><td style="padding: 6px 0; color: ${accentColor}; font-weight: 600;">${this.escapeHtml(actionLabel)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Stock Ticker:</td><td style="padding: 6px 0; color: #0F172A; font-weight: bold;">${this.escapeHtml(ticker)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Performed By:</td><td style="padding: 6px 0; color: #0F172A;">${this.escapeHtml(userFullName)} (${userEmail
          ? `<a href="mailto:${this.escapeHtml(userEmail)}" style="color: #3B82F6; text-decoration: none;">${this.escapeHtml(userEmail)}</a>`
          : 'N/A'
        })</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Timestamp:</td><td style="padding: 6px 0; color: #0F172A;">${timestamp.toLocaleString()}</td></tr>
      </table>
    </div>
    <p style="font-size: 13px; color: #64748B; margin-bottom: 0; border-top: 1px solid #E2E8F0; padding-top: 16px;">Please do not reply to this message. If you believe this action was unauthorized, please check the activity audit trails or contact system security.</p>
  </div>
  <div style="background-color: #F1F5F9; padding: 12px 24px; text-align: center; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; font-size: 12px; color: #64748B;">© 2026 Equities First. All rights reserved.</div>
</div>`;

      this.mailService.queueUserEmail(recipients, subject, text, html);
    } catch (error) {
      this.logger.error(
        `Failed to send stock ${subjectAction.toLowerCase()} notification for stockId ${stockId}:`,
        error
      );
    }
  }
}
