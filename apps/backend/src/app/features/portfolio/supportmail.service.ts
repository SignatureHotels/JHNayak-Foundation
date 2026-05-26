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

@Injectable()
export class SupportMailService {
  private readonly logger = new Logger(SupportMailService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly configService: ConfigService,
    private readonly mailService: MailService
  ) {}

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

  async notifyStockDeletion(
    stockId: number,
    userFullName: string,
    userEmail: string
  ): Promise<void> {
    await this.notifyStockAuditAction({
      stockId,
      userFullName,
      userEmail,
      subjectAction: 'Deleted',
      actionLabel: 'Stock Deleted (Soft Delete)',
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
      const smtpUser = this.configService.get<string>('SMTP_USER');
      if (!smtpUser) {
        this.logger.warn(
          `SMTP_USER not set, skipping stock ${subjectAction.toLowerCase()} email notification`
        );
        return;
      }

      const stockResult = await this.queryEngine.executeSql<{ ticker: string }>`
        SELECT ticker FROM ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS
        )}
        WHERE stock_id = ${stockId}
      `;
      const ticker = stockResult.rows[0]?.ticker || `ID ${stockId}`;
      const timestamp = new Date();
      const subject = `[ARGUS] Stock ${subjectAction} Notice - ${ticker}`;

      const text = `============================================================
ARGUS AI Portal - Security & Activity Audit Logs
============================================================

Hello Administrator,

This is an automated notification to inform you that ${description}

Action Details:
------------------------------------------------------------
- Action:        ${actionLabel}
- Stock Ticker:  ${ticker}
- Performed By:  ${userFullName} (${userEmail || 'N/A'})
- Timestamp:     ${timestamp.toISOString()}
------------------------------------------------------------

Please do not reply to this message. If you believe this action was unauthorized, please check the activity audit trails or contact system security.

© 2026 Equities First. All rights reserved.`;

      const html = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff; color: #333333;">
  <div style="background: linear-gradient(135deg, #1E293B, #0F172A); padding: 20px; text-align: center; border-top-left-radius: 8px; border-top-right-radius: 8px;">
    <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 600; letter-spacing: 0.5px;">ARGUS AI Portal</h2>
    <span style="color: #94A3B8; font-size: 13px;">Security & Activity Audit Logs</span>
  </div>
  <div style="padding: 24px; line-height: 1.6;">
    <p style="font-size: 16px; margin-top: 0; color: #1E293B; font-weight: 600;">Hello Administrator,</p>
    <p style="font-size: 14px; color: #475569;">This is an automated notification to inform you that ${description}</p>
    <div style="margin: 24px 0; background-color: #F8FAFC; border-left: 4px solid ${accentColor}; border-radius: 4px; padding: 16px;">
      <h3 style="margin-top: 0; margin-bottom: 12px; font-size: 14px; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px;">Action Details</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; width: 120px; vertical-align: top;">Action:</td><td style="padding: 6px 0; color: ${accentColor}; font-weight: 600;">${actionLabel}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Stock Ticker:</td><td style="padding: 6px 0; color: #0F172A; font-weight: bold;">${ticker}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Performed By:</td><td style="padding: 6px 0; color: #0F172A;">${userFullName} (${
        userEmail
          ? `<a href="mailto:${userEmail}" style="color: #3B82F6; text-decoration: none;">${userEmail}</a>`
          : 'N/A'
      })</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600; color: #475569; vertical-align: top;">Timestamp:</td><td style="padding: 6px 0; color: #0F172A;">${timestamp.toLocaleString()}</td></tr>
      </table>
    </div>
    <p style="font-size: 13px; color: #64748B; margin-bottom: 0; border-top: 1px solid #E2E8F0; padding-top: 16px;">Please do not reply to this message. If you believe this action was unauthorized, please check the activity audit trails or contact system security.</p>
  </div>
  <div style="background-color: #F1F5F9; padding: 12px 24px; text-align: center; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; font-size: 12px; color: #64748B;">© 2026 Equities First. All rights reserved.</div>
</div>`;

      this.mailService.queueUserEmail(smtpUser, subject, text, html);
    } catch (error) {
      this.logger.error(
        `Failed to send stock ${subjectAction.toLowerCase()} notification for stockId ${stockId}:`,
        error
      );
    }
  }
}
