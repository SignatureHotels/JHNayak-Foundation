import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogActions,
    Button,
    TextField,
    Box,
    Typography,
    IconButton,
    Alert,
} from '@mui/material';
import { isAxiosError } from 'axios';
import Icon from '@mdi/react';
import { ICONS } from '../../utils/constants';
import { shareReportViaEmail } from '../../../../api/research-copilot/share-report';
import { getStockReportPdf } from '../../../../api/research-copilot';
import { useApiClient } from '../../../../providers/ApiClientProvider';
import { ChatMessage } from '@ef-workspace/shared-utility';
import ResearchReportPrint from '../print/ResearchReportPrint';
import { generatePdfBlob } from '../../../../utils/pdf-generator';
import { useShareEmailModalStyles } from './Download.styles';
import { CompanyExecutiveSummary, StockInsightsAiSummaryJSON } from '@ef-workspace/shared-utility';
import { formatCurrency, formatNumber } from '../../../../utils';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { useToast } from '../../../../providers/ToastProvider';

function formatShareEmailError(err: unknown): string {
    if (isAxiosError(err)) {
        const data = err.response?.data as { message?: string | string[] } | undefined;
        const m = data?.message;
        if (Array.isArray(m)) return m.join(' ');
        if (typeof m === 'string' && m.trim()) return m.trim();
    }
    if (err instanceof Error && err.message) return err.message;
    return 'Failed to send email. Please try again.';
}

interface ShareEmailModalProps {
    open: boolean;
    onClose: () => void;
    stockName?: string;
    messages: ChatMessage[];
    onSuccess?: () => void;
    executiveSummary?: CompanyExecutiveSummary | StockInsightsAiSummaryJSON;
    stockId?: number;
    mode?: 'global' | 'stock';
}

const ShareEmailModal = ({
    open,
    onClose,
    stockName = 'Research Report',
    messages,
    onSuccess,
    executiveSummary,
    stockId,
    mode = 'stock'
}: ShareEmailModalProps) => {
    const styles = useShareEmailModalStyles();
    const { showToast } = useToast();
    const { data: profile } = useProfile();
    const apiClient = useApiClient();
    const [email, setEmail] = useState('');

    useEffect(() => {
        if (open && profile?.email) {
            setEmail(profile.email);
        }
    }, [open, profile?.email]);
    const [subject, setSubject] = useState(`Research Report: ${stockName}`);
    const [message, setMessage] = useState('Please find the attached research report.');
    const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const printRef = useRef<HTMLDivElement>(null);

    const formatMessageContent = (content: string) => {
        let formatted = content;
        // Bold: **text** -> strong with bold black color
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong style="color: #000000; font-weight: bold;">$1</strong>');

        // Italic: *text*
        formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');

        const lines = formatted.split('\n');
        let inList = false;

        const processedLines = lines.map(line => {
            // Check for list items (start with - or *)
            const listMatch = line.match(/^\s*[-*]\s+(.*)/);

            if (listMatch) {
                const itemContent = listMatch[1];
                const item = `<li style="margin-bottom: 5px; color: #333333;">${itemContent}</li>`;
                if (!inList) {
                    inList = true;
                    return `<ul style="margin: 10px 0; padding-left: 25px;">${item}`;
                }
                return item;
            } else {
                if (inList) {
                    inList = false;
                    return `</ul><div style="margin-bottom: 5px;">${line}</div>`;
                }
                return line.trim() ? `<div style="margin-bottom: 5px;">${line}</div>` : '<br/>';
            }
        });

        if (inList) processedLines.push('</ul>');

        return processedLines.join('');
    };



    const handleSend = async () => {
        if (!email) return;

        setLoadingStatus('Generating PDF...');
        setError(null);
        try {
            let file: Blob | undefined;

            // Stock mode: attach the same server-generated PDF as the iframe viewer
            // (html2canvas + ResearchReportPrint is not that PDF and often lacks summary data).
            if (mode === 'stock' && stockId != null) {
                try {
                    setLoadingStatus('Fetching report PDF...');
                    const reportDate = format(new Date(), 'yyyy-MM-dd');
                    const pdfBlob = await getStockReportPdf(
                        apiClient,
                        stockId,
                        reportDate
                    );
                    file =
                        pdfBlob.type === 'application/pdf'
                            ? pdfBlob
                            : new Blob([pdfBlob], { type: 'application/pdf' });
                } catch (pdfErr) {
                    console.warn(
                        'Failed to fetch server report PDF, falling back to generated view:',
                        pdfErr
                    );
                    if (printRef.current) {
                        setLoadingStatus('Generating PDF from summary...');
                        file = await generatePdfBlob(printRef.current);
                    }
                }
            } else if (printRef.current) {
                file = await generatePdfBlob(printRef.current);
            }

            if (!file || file.size === 0) {
                const msg =
                    'Could not generate the report PDF. Close this dialog and try again, or refresh the page.';
                setError(msg);
                showToast(msg, 'error');
                return;
            }

            setLoadingStatus('Sending Email...');

            // Normalize Executive Summary Data
            const structuredSummary = executiveSummary as StockInsightsAiSummaryJSON;
            const isStructured = !!structuredSummary?.sections;
            const revenueGrowth = structuredSummary?.revenue_growth;

            const summaryTitle = isStructured
                ? ((structuredSummary as any).portfolio_name || (structuredSummary as any).company_name)
                : stockName;

            // Only generate summary content for global mode or as fallback
            let summaryHtml = '';
            // if (mode !== 'stock') {
            if (true) {
                // Generate Full Summary HTML for Email
                let summaryContentHtml = '';
                if (isStructured) {
                    summaryContentHtml = structuredSummary.sections.map(section => `
                        <div style="margin-bottom: 20px;">
                            <div style="font-weight: bold; font-size: 13px; color: #1a237e; text-transform: uppercase; margin-bottom: 8px; border-bottom: 1px solid #eee; padding-bottom: 4px;">
                                ${section.section}
                            </div>
                            ${[
                            section.summary,
                            section.business_description,
                            section.competitive_positioning,
                            section.analyst_view,
                            section.industry_environment,
                            section.macro_considerations,
                            section.revenue_analysis,
                            section.profitability,
                            section.cash_flow,
                            section.valuation_analysis,
                            section.valuation_framework,
                            section.primary_risk,
                            section.conclusion
                        ].filter(Boolean).map(text => `<p style="margin-bottom: 10px; line-height: 1.5;">${formatMessageContent(text || '')}</p>`).join('')}
    
                            ${section.metrics && Object.keys(section.metrics).length > 0 ? `
                                <ul style="margin: 10px 0; padding-left: 20px; font-size: 12px; color: #555;">
                                    ${Object.entries(section.metrics).map(([key, val]) => `
                                        <li style="margin-bottom: 4px;"><strong>${key.replace(/_/g, ' ')}:</strong> ${String(val)}</li>
                                    `).join('')}
                                </ul>
                            ` : ''}
                        </div>
                    `).join('');
                } else if (executiveSummary) {
                    const narrative = (executiveSummary as CompanyExecutiveSummary).narrative;
                    const metrics = [
                        { label: 'Total revenue', value: formatCurrency((executiveSummary as CompanyExecutiveSummary).total_revenue || 0) },
                        { label: 'Gross profit', value: formatCurrency((executiveSummary as CompanyExecutiveSummary).gross_profit || 0) },
                        { label: 'Operating income', value: formatCurrency((executiveSummary as CompanyExecutiveSummary).operating_income || 0) },
                        { label: 'Net income', value: formatCurrency((executiveSummary as CompanyExecutiveSummary).net_income || 0) },
                    ];
                    summaryContentHtml = `
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            ${metrics.map(m => `<li style="margin-bottom: 5px;"><strong>${m.label}:</strong> ${m.value}</li>`).join('')}
                        </ul>
                        <div style="line-height: 1.6;">${formatMessageContent(narrative || '')}</div>
                    `;
                }

                // Growth Data for Email Body
                const growthHtml = revenueGrowth && revenueGrowth.length > 0 ? `
                    <div style="margin-top: 30px; padding-top: 15px; border-top: 2px solid #1a237e;">
                        <div style="font-weight: bold; font-size: 15px; color: #1a237e; margin-bottom: 15px;">Historical Performance Growth:</div>
                        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 13px; border: 1px solid #ddd;">
                            <tr style="background-color: #1a237e; color: #ffffff;">
                                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Fiscal Year</th>
                                <th style="padding: 10px; border: 1px solid #ddd; text-align: right;">Growth (M)</th>
                            </tr>
                            ${revenueGrowth.map(item => `
                                <tr>
                                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${item.fiscal_year}</td>
                                    <td style="padding: 10px; border: 1px solid #ddd; text-align: right; color: ${item.growth_million >= 0 ? '#2e7d32' : '#c62828'}; font-weight: bold;">
                                        ${formatNumber(item.growth_million)}M
                                    </td>
                                </tr>
                            `).join('')}
                        </table>
                    </div>
                ` : '';

                summaryHtml = `
                    <div style="margin-bottom: 25px; font-family: 'Segoe UI', Arial, sans-serif; color: #333; background-color: #fff; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                        <div style="font-weight: bold; font-size: 16px; color: #1a237e; margin-bottom: 15px; border-bottom: 2px solid #1a237e; padding-bottom: 8px;">
                            EXECUTIVE SUMMARY: ${summaryTitle}
                        </div>
                        <div style="font-size: 14px; color: #333;">
                            ${summaryContentHtml}
                        </div>
                        ${growthHtml}
                    </div>
                `;
            }

            // Wrap in a nice container for the email
            const fullHtml = `
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 800px; margin: 0 auto; color: #333; background-color: #f9f9f9; padding: 20px;">
                    <div style="background-color: #1a237e; color: #ffffff; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                        <h1 style="margin: 0; font-size: 24px;">Research Report: ${summaryTitle}</h1>
                    </div>
                    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #ddd; border-top: none;">
                        ${message ? `<p style="font-size: 16px; color: #555; margin-bottom: 25px; border-left: 4px solid #1a237e; padding-left: 15px; font-style: italic;">"${message}"</p>` : ''}
                        
                        ${summaryHtml}

                        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #888; text-align: center;">
                            This report was generated by Argus AI Research Copilot on ${new Date().toLocaleDateString()}.<br/>
                            © ${new Date().getFullYear()} Equities First. All rights reserved.
                        </div>
                    </div>
                </div>
            `;

            const data = await shareReportViaEmail({
                to: email,
                subject,
                message,
                htmlBody: fullHtml,
                file: file,
            });
            const successMsg =
                (typeof data?.message === 'string' && data.message) ||
                'Email queued successfully. Check your inbox shortly.';
            showToast(successMsg, 'success');
            if (onSuccess) {
                onSuccess();
            }
            onClose();
        } catch (err) {
            console.error('Failed to send email:', err);
            const msg = formatShareEmailError(err);
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setLoadingStatus(null);
        }
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                maxWidth="sm"
                fullWidth
                sx={styles.dialog}
            >
                <DialogTitle sx={styles.dialogTitle}>
                    Email Report
                    <IconButton onClick={onClose} size="small" sx={{ color: 'white' }}>
                        <Icon path={ICONS.close} size={1} />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box sx={styles.dialogContent}>
                        <TextField
                            label="To"
                            placeholder="recipient@example.com"
                            fullWidth
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            type="email"
                            variant="outlined"
                            sx={styles.textField}
                        />
                        <TextField
                            label="Subject"
                            fullWidth
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            sx={styles.textField}
                        />
                        <TextField
                            label="Message"
                            fullWidth
                            multiline
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            sx={styles.textField}
                        />
                        {error && (
                            <Alert severity="error" sx={{ mt: 1 }} onClose={() => setError(null)}>
                                {error}
                            </Alert>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={styles.dialogActions}>
                    <Button onClick={onClose} sx={styles.cancelButton}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSend}
                        variant="contained"
                        disabled={!email || !!loadingStatus}
                        sx={styles.sendButton}
                    >
                        {loadingStatus || 'Send Email'}
                    </Button>
                </DialogActions>
            </Dialog>
            <div style={{ position: 'absolute', top: -10000, left: -10000, width: '210mm' }}>
                <div ref={printRef}>
                    <ResearchReportPrint
                        messages={messages}
                        executiveSummary={executiveSummary}
                        stockId={stockId}
                        mode={mode}
                    />
                </div>
            </div>
        </>
    );
};

export default ShareEmailModal;

