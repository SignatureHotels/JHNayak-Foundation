import { useState, useRef } from 'react';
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
} from '@mui/material';
import Icon from '@mdi/react';
import { ICONS } from '../../utils/constants';
import { shareReportViaEmail } from '../../../../api/research-copilot/share-report';
import { ChatMessage } from '@ef-workspace/shared-utility';
import ResearchReportPrint from '../print/ResearchReportPrint';
import { generatePdfBlob } from '../../../../utils/pdf-generator';
import { useShareEmailModalStyles } from './Download.styles';
import { CompanyExecutiveSummary } from '@ef-workspace/shared-utility';
import { formatCurrency } from '../../../../utils';
import { researchSummaryData } from '../../dummy-data/research-data';

interface ShareEmailModalProps {
    open: boolean;
    onClose: () => void;
    stockName?: string;
    messages: ChatMessage[];
    onSuccess?: () => void;
    executiveSummary?: CompanyExecutiveSummary;
}

const ShareEmailModal = ({ open, onClose, stockName = 'Research Report', messages, onSuccess, executiveSummary }: ShareEmailModalProps) => {
    const styles = useShareEmailModalStyles();
    const [email, setEmail] = useState('');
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

    const generateHtmlBody = (msgs: ChatMessage[]) => {
        return msgs.map(msg => `
            <div style="margin-bottom: 25px; font-family: 'Segoe UI', Arial, sans-serif; color: #333;">
                <div style="font-weight: bold; font-size: 14px; color: ${msg.role === 'user' ? '#1976d2' : '#2e7d32'}; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">
                    ${msg.role === 'user' ? 'You' : 'Argus Copilot'}
                </div>
                <div style="line-height: 1.6;">
                    ${formatMessageContent(msg.content)}
                </div>
            </div>
        `).join('');
    };

    const handleSend = async () => {
        if (!email) return;

        setLoadingStatus('Generating PDF...');
        setError(null);
        try {
            let file: Blob | undefined;
            if (printRef.current) {
                file = await generatePdfBlob(printRef.current);
            }

            setLoadingStatus('Sending Email...');
            const htmlBody = generateHtmlBody(messages);

            // Normalize Executive Summary Data (Fallback to dummy if missing)
            const displaySummary = executiveSummary ? {
                description: executiveSummary.narrative,
                metrics: [
                    { label: 'Total revenue', value: formatCurrency(executiveSummary.total_revenue || 0) },
                    { label: 'Gross profit', value: formatCurrency(executiveSummary.gross_profit || 0) },
                    { label: 'Operating income', value: formatCurrency(executiveSummary.operating_income || 0) },
                    { label: 'Net income', value: formatCurrency(executiveSummary.net_income || 0) },
                ]
            } : researchSummaryData.executiveSummary;

            // Generate Executive Summary HTML style as a Copilot Message
            // We always show it now, falling back to dummy data if needed
            const summaryHtml = `
                    <div style="margin-bottom: 25px; font-family: 'Segoe UI', Arial, sans-serif; color: #333;">
                        <div style="font-weight: bold; font-size: 14px; color: #2e7d32; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">
                            Executive Summary
                        </div>
                        <div style="line-height: 1.6;">
                            <div style="margin-bottom: 8px;">Here is the executive summary for the stock:</div>
                            <ul style="margin: 10px 0; padding-left: 25px;">
                                ${displaySummary.metrics.map(m =>
                `<li style="margin-bottom: 5px; color: #333333;"><strong>${m.label}:</strong> ${m.value}</li>`
            ).join('')}
                            </ul>
                            <div style="margin-top: 10px;">${formatMessageContent(displaySummary.description || '')}</div>
                        </div>
                    </div>
                `;

            // Wrap in a nice container for the email
            const fullHtml = `
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 800px; margin: 0 auto; color: #333;">
                    <h2 style="color: #1a237e; border-bottom: 2px solid #1a237e; padding-bottom: 10px;">Research Report</h2>
                    <p style="font-style: italic; color: #666; margin-bottom: 20px;">${message}</p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
                    ${summaryHtml}
                    ${htmlBody}
                    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #888; text-align: center;">
                        Generated by Argus AI Research Copilot v2
                    </div>
                </div>
            `;

            await shareReportViaEmail({
                to: email,
                subject,
                message,
                htmlBody: fullHtml,
                file: file,
            });
            if (onSuccess) {
                onSuccess();
            }
            onClose();
        } catch (err) {
            console.error('Failed to send email:', err);
            setError('Failed to send email. Please try again.');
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
                            <Typography color="error" variant="body2">
                                {error}
                            </Typography>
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
                    <ResearchReportPrint messages={messages} />
                </div>
            </div>
        </>
    );
};

export default ShareEmailModal;

