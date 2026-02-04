import { Box, Typography, Stack, Button, Collapse, Divider, CircularProgress } from '@mui/material';
import { formatTimeAgo } from '../../../../utils';
import { useCopilotChatAreaStyles } from './Copilot.styles';
import { ChatMessage, StockComment } from '@ef-workspace/shared-utility';
import { useEffect, useRef, useState } from 'react';
import Icon from '@mdi/react';
import { mdiCommentTextMultipleOutline, mdiDownload, mdiChevronDown } from '@mdi/js';
import { downloadStockCommentsCsv } from '../../../../api/chatroom-listening/chatroom-listening';
import apiClient from '../../../../utils/api-client';
import { useStockComments } from '../../../../api-hooks/chatroom-listening/useStockComments';
import { ExtendedChatMessage } from '../../../../api-hooks/research-copilot/useResearchCopilotChat';
import DynamicLoadingMessage from './DynamicLoadingMessage';

interface CopilotMessageProps {
    message: ExtendedChatMessage;
    stockId?: number;
}

const CopilotMessage = ({ message, stockId }: CopilotMessageProps) => {
    const styles = useCopilotChatAreaStyles();
    // Updated hook usage to match new API names
    const { getChatData, isFetchingChatData } = useStockComments();

    const [showComments, setShowComments] = useState(false);
    const [showCausality, setShowCausality] = useState(false);
    const [relatedComments, setRelatedComments] = useState<StockComment[]>([]);
    const [csvDownloadLink, setCsvDownloadLink] = useState<string | null>(null);
    const [visibleCount, setVisibleCount] = useState(5);

    const hasFetched = useRef(false);
    const messageRef = useRef<HTMLDivElement>(null);

    const isLoadingComments = isFetchingChatData;

    const handleShowRelatedComments = () => {
        if (!showComments && relatedComments.length === 0 && !isLoadingComments) {
            const chatDataFilename = message.chat_data_filename;

            if (chatDataFilename) {
                // Use new getChatData
                const fetchComments = async () => {
                    try {
                        console.log('[CopilotMessage] Fetching chat data for:', chatDataFilename);
                        const response = await getChatData(chatDataFilename) as any;
                        console.log('[CopilotMessage] Response:', response);

                        if (response && response.results) {
                            // Filter out comments with Unknown source as requested by user
                            const filteredResults = response.results.filter((c: StockComment) => {
                                const source = c.source_name || c.source || c.platform || '';
                                // Relaxed filter: show unknown for now if needed, or keep strict. 
                                // Matching AIChatBot logic:
                                return source.toLowerCase() !== 'unknown';
                            });
                            setRelatedComments(filteredResults);
                            setCsvDownloadLink(response.csv_download_url);
                        }
                    } catch (err) {
                        console.error("Copilot getChatData fetch error", err);
                    }
                };
                fetchComments();
            }
        }
        setShowComments(!showComments);
    };

    // Lazy Load Comments
    useEffect(() => {
        // If comments already provided (pre-fetched), use them
        if (message.relatedComments && message.relatedComments.length > 0) {
            setRelatedComments(message.relatedComments);
            if (message.csvDownloadLink) {
                setCsvDownloadLink(message.csvDownloadLink);
            }
        }
    }, [message.relatedComments, message.csvDownloadLink]);


    // Helper to parse bold text (**text**)
    // Helper to parse bold text (**text**) and URLs
    const renderFormattedText = (text: any) => {
        if (!text) return null;
        const safeText = String(text);

        // Split by bold markers first
        const parts = safeText.split(/(\*\*.*?\*\*)/g);

        return parts.map((part, index) => {
            // Handle Bold
            if (part && part.startsWith('**') && part.endsWith('**')) {
                return (
                    <Box component="span" key={index} sx={styles.boldText}>
                        {part.slice(2, -2)}
                    </Box>
                );
            }

            // Handle URLs within the remaining text
            // Regex to find http/https URLs
            const urlRegex = /(https?:\/\/[^\s]+)/g;
            const subParts = part.split(urlRegex);

            return (
                <span key={index}>
                    {subParts.map((subPart, subIndex) => {
                        if (subPart.match(urlRegex)) {
                            return (
                                <a
                                    key={subIndex}
                                    href={subPart}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: '#2196f3', textDecoration: 'underline' }}
                                    onClick={(e) => e.stopPropagation()} // Prevent bubble clicks
                                >
                                    {subPart}
                                </a>
                            );
                        }
                        return <span key={subIndex}>{subPart}</span>;
                    })}
                </span>
            );
        });
    };

    // Helper to render causality content with proper structure
    const renderCausalityContent = (text: any) => {
        if (!text) return null;
        const safeText = String(text);

        // 1. Pre-process to ensure newlines exist for headers and list items
        let processed = safeText.replace(/([^\n])(#{3,}\s)/g, '$1\n$2');
        processed = processed.replace(/([^\n])(\s\d+\.\s)/g, '$1\n$2');
        processed = processed.replace(/([^\n])(\s-\s)/g, '$1\n$2');

        const lines = processed.split('\n').filter(l => l.trim());

        return lines.map((line, idx) => {
            const trimmed = line.trim();
            if (trimmed.startsWith('### ')) {
                // H3 style
                return (
                    <Typography key={idx} variant="subtitle1" sx={{ color: '#00af8e', fontWeight: 600, mt: 1.5, mb: 0.5 }}>
                        {renderFormattedText(trimmed.replace(/^###\s+/, ''))}
                    </Typography>
                );
            } else if (trimmed.startsWith('#### ')) {
                // H4 style
                return (
                    <Typography key={idx} variant="subtitle2" sx={{ color: '#fff', fontWeight: 600, mt: 1, mb: 0.5 }}>
                        {renderFormattedText(trimmed.replace(/^####\s+/, ''))}
                    </Typography>
                );
            } else if (/^\d+\.\s/.test(trimmed)) {
                // Numbered list item
                return (
                    <Box key={idx} sx={{ display: 'flex', gap: 1, mt: 0.5, mb: 0.5, pl: 1 }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: '15px' }}>
                            {trimmed.match(/^\d+\./)?.[0]}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                            {renderFormattedText(trimmed.replace(/^\d+\.\s/, ''))}
                        </Typography>
                    </Box>
                );
            } else {
                // Standard paragraph
                return (
                    <Typography key={idx} variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5, mb: 0.5 }}>
                        {renderFormattedText(trimmed)}
                    </Typography>
                );
            }
        });
    };

    const renderBody = () => {
        const msg = message;

        // Render Loading State
        if (msg.role === 'assistant' && msg.isCustomLoading) {
            return (
                <Box sx={{ mt: 1, mb: 1 }}>
                    <DynamicLoadingMessage
                        messages={[msg.loadingStatusText || 'Thinking...']}
                        interval={3000}
                        sx={{ color: '#fff' }}
                    />
                </Box>
            );
        }

        if (msg.role === 'user') {
            return (
                <Typography variant="body1" sx={styles.promptText}>
                    {renderFormattedText(msg.content)}
                </Typography>
            );
        }

        const content = msg.content || '';
        const lines = content.split('\n').filter((l) => l.trim());
        const points: { number: string; title: string; explanation: string }[] = [];
        let summary = '';
        let intro = '';
        let currentPoint: {
            number: string;
            title: string;
            explanation: string;
        } | null = null;

        lines.forEach((line) => {
            const pointMatch = line.match(/^(\d+)\.\s*(.*)/);

            if (pointMatch) {
                if (currentPoint) points.push(currentPoint);
                currentPoint = {
                    number: pointMatch[1],
                    title: pointMatch[2],
                    explanation: '',
                };
            } else if (currentPoint) {
                const trimmed = line.trim();
                if (
                    trimmed.startsWith('Overall') ||
                    trimmed.startsWith('Summary') ||
                    trimmed.startsWith('In conclusion')
                ) {
                    summary += line + '\n';
                    points.push(currentPoint);
                    currentPoint = null;
                } else {
                    currentPoint.explanation += line + '\n';
                }
            } else if (!currentPoint && !summary) {
                intro += line + '\n';
            } else {
                summary += line + '\n';
            }
        });

        if (currentPoint) points.push(currentPoint);

        const hasStructure = points.length > 0 || !!intro || !!summary;

        if (!hasStructure) {
            return (
                <Typography variant="body1" sx={styles.promptText}>
                    {renderFormattedText(content)}
                </Typography>
            );
        }

        return (
            <Box>
                {intro && (
                    <Typography variant="body1" sx={{ ...styles.promptText, mb: 1.5 }}>
                        {renderFormattedText(intro)}
                    </Typography>
                )}
                {points.map((point, idx) => (
                    <Box key={idx} sx={styles.pointContainer}>
                        <Box sx={styles.pointHeader}>
                            <Typography variant="body1" sx={styles.pointNumber}>
                                {point.number}.
                            </Typography>
                            <Typography variant="body1" sx={styles.pointContent}>
                                {renderFormattedText(point.title)}
                            </Typography>
                        </Box>
                        {point.explanation && (
                            <Typography variant="body2" sx={styles.explanationText}>
                                {renderFormattedText(point.explanation)}
                            </Typography>
                        )}
                    </Box>
                ))}
                {summary && (
                    <Box sx={styles.summaryContainer}>
                        <Typography variant="body1" sx={styles.promptText}>
                            {renderFormattedText(summary)}
                        </Typography>
                    </Box>
                )}
            </Box>
        );
    };

    // handlers for comments block
    const handleDownload = async () => {
        if (!csvDownloadLink) return;
        try {
            const filename = csvDownloadLink.split('/').pop();
            if (!filename) return;

            const response = await downloadStockCommentsCsv(apiClient, filename);

            const url = window.URL.createObjectURL(new Blob([response]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (e) {
            console.error("Download failed", e);
        }
    };

    const handleSeeMore = () => setVisibleCount(prev => Math.min(prev + 5, relatedComments.length));
    const handleSeeLess = () => setVisibleCount(5);


    return (
        <Box ref={messageRef} sx={styles.messageContainer(message.role)}>
            <Stack direction="row" sx={styles.actionsStack(message.role)}>
                <Typography
                    variant="subtitle2"
                    color={message.role === 'user' ? 'primary.main' : 'text.secondary'}
                >
                    {message.role === 'user' ? 'You' : 'Argus AI'}
                </Typography>
                <Typography variant="caption" sx={styles.timeAgoText}>
                    {formatTimeAgo(message.timestamp)}
                </Typography>
            </Stack>
            <Box sx={styles.promptBox(message.role)}>
                {renderBody()}

                {/* Causality Analysis Section */}
                {message.causality_analysis && (
                    <Box sx={{
                        mt: 2,
                        mb: 2,
                        border: '1px solid rgba(0, 175, 142, 0.3)',
                        borderRadius: 1,
                        overflow: 'hidden'
                    }}>
                        <Box
                            sx={{
                                p: 1.5,
                                bgcolor: 'rgba(0, 175, 142, 0.1)',
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}
                            onClick={() => setShowCausality(!showCausality)}
                        >
                            <Typography variant="subtitle2" sx={{ color: '#00af8e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Icon path={mdiCommentTextMultipleOutline} size={0.8} />
                                Causality Analysis
                            </Typography>
                            <Icon
                                path={mdiChevronDown}
                                size={1}
                                style={{
                                    transform: showCausality ? 'rotate(180deg)' : 'rotate(0deg)',
                                    transition: 'transform 0.3s',
                                    color: 'rgba(255,255,255,0.7)'
                                }}
                            />
                        </Box>
                        <Collapse in={showCausality}>
                            <Box sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.2)' }}>
                                {renderCausalityContent(message.causality_analysis)}
                            </Box>
                        </Collapse>
                    </Box>
                )}

                {/* Render Related Comments if available */}
                {message.role === 'assistant' && !message.isCustomLoading && message.content !== 'Thinking...' && (
                    <>
                        <Box sx={{ mt: 2 }}>
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Icon path={mdiCommentTextMultipleOutline} size={0.7} />}
                                onClick={handleShowRelatedComments}
                                sx={{
                                    textTransform: 'none',
                                    color: 'rgba(255,255,255,0.7)',
                                    borderColor: 'rgba(255,255,255,0.2)',
                                    fontSize: '0.75rem',
                                    '&:hover': {
                                        borderColor: 'rgba(255,255,255,0.5)',
                                        bgcolor: 'rgba(255,255,255,0.05)'
                                    }
                                }}
                            >
                                {showComments ? 'Hide Related Comments' : 'Show Related Comments'}
                            </Button>
                            <Collapse in={showComments}>
                                <Box sx={{
                                    mt: 1.5,
                                    p: 2,
                                    bgcolor: 'rgba(0,0,0,0.2)',
                                    borderRadius: 1,
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                            Related Comments ({relatedComments.length})
                                        </Typography>
                                        {csvDownloadLink && (
                                            <Button
                                                size="small"
                                                startIcon={<Icon path={mdiDownload} size={0.6} />}
                                                onClick={handleDownload}
                                                sx={{ fontSize: '0.7rem', color: 'primary.main', textTransform: 'none', minWidth: 'auto', p: 0.5 }}
                                            >
                                                Download CSV
                                            </Button>
                                        )}
                                    </Box>
                                    <Divider sx={{ mb: 1.5, borderColor: 'rgba(255,255,255,0.1)' }} />

                                    {isLoadingComments && relatedComments.length === 0 ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                            <DynamicLoadingMessage
                                                messages={[
                                                    'Searching for related contexts...',
                                                    'Filtering relevant discussions...',
                                                    'Fetching market sentiment details...'
                                                ]}
                                                variant="caption"
                                                sx={{ color: 'text.secondary' }}
                                            />
                                        </Box>
                                    ) : relatedComments.length > 0 ? (
                                        <Box sx={{ maxHeight: '300px', overflowY: 'auto', pr: 1, mr: -1 }}>
                                            <Stack spacing={1.5}>
                                                {relatedComments.slice(0, visibleCount).map((c, i) => (
                                                    <Box key={i} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1 }}>
                                                        <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 0.5, color: '#fff' }}>
                                                            {c.text_en || c.text || (typeof c.message_text === 'object' ? (c.message_text as any).text_en || (c.message_text as any).content : c.message_text)}
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>
                                                            {c.source_url || c.main_source_url ? (
                                                                <a
                                                                    href={c.source_url || c.main_source_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    style={{ color: '#90caf9', textDecoration: 'none' }}
                                                                >
                                                                    {c.source_name || c.source || 'Unknown'}
                                                                </a>
                                                            ) : (
                                                                <span>{c.source_name || c.source || 'Unknown'}</span>
                                                            )}
                                                        </Typography>
                                                    </Box>
                                                ))}
                                            </Stack>

                                            {relatedComments.length > 5 && (
                                                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, gap: 1 }}>
                                                    {visibleCount < relatedComments.length ? (
                                                        <Button
                                                            size="small"
                                                            onClick={handleSeeMore}
                                                            sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'none' }}
                                                        >
                                                            See More ({Math.min(5, relatedComments.length - visibleCount)} more)
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            size="small"
                                                            onClick={handleSeeLess}
                                                            sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'none' }}
                                                        >
                                                            See Less
                                                        </Button>
                                                    )}
                                                </Box>
                                            )}
                                        </Box>
                                    ) : (
                                        <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                                            {!message.chat_data_filename ? "Reference data not available for this session message" : "No related comments found for this query"}
                                        </Typography>
                                    )}
                                </Box>
                            </Collapse>
                        </Box>
                    </>
                )}
            </Box>
        </Box>
    );
};

export default CopilotMessage;
