
import { Box, Typography, Stack, Button, Collapse, Divider } from '@mui/material';
import { formatTimeAgo } from '../../../../utils';
import { useCopilotChatAreaStyles } from './Copilot.styles';
import { StockComment } from '@ef-workspace/shared-utility';
import { useEffect, useRef, useState } from 'react';
import Icon from '@mdi/react';
import { mdiCommentTextMultipleOutline, mdiDownload, mdiChevronDown } from '@mdi/js';
import { downloadStockCommentsCsv } from '../../../../api/chatroom-listening/chatroom-listening';
import apiClient from '../../../../utils/api-client';
import { ExtendedChatMessage } from '../../../../api-hooks/research-copilot/useResearchCopilotChat';
import DynamicLoadingMessage from './DynamicLoadingMessage';

interface CopilotMessageProps {
    message: ExtendedChatMessage;
    stockId?: number;
    onRefreshSession?: () => void;
}

const ThinkingText = () => {
    return (
        <Box sx={{ color: '#00af8e', fontStyle: 'italic' }}>
            <DynamicLoadingMessage
                messages={[
                    'Waiting for reference data...',
                    'Metadata is being generated...',
                    'Almost there...'
                ]}
                variant="caption"
                interval={3000}
            />
        </Box>
    );
};

const CopilotMessage = ({ message, stockId, onRefreshSession }: CopilotMessageProps) => {
    const styles = useCopilotChatAreaStyles();

    const [showComments, setShowComments] = useState(false);
    const [showCausality, setShowCausality] = useState(false);
    const [relatedComments, setRelatedComments] = useState<StockComment[]>([]);
    const [csvDownloadLink, setCsvDownloadLink] = useState<string | null>(null);
    const [showProcess, setShowProcess] = useState(false);
    const [visibleCount, setVisibleCount] = useState(5);
    const [isWaitingForMetadata, setIsWaitingForMetadata] = useState(false);

    const messageRef = useRef<HTMLDivElement>(null);

    // Track mounting
    useEffect(() => {
        console.log(`[CopilotMessage] Mounted msgId: ${message.id}`);
        // Auto-show process if we have steps but no content yet (Live streaming)
        if (message.steps && message.steps.length > 0 && !message.content) {
            setShowProcess(true);
        }
        return () => console.log(`[CopilotMessage] Unmounted msgId: ${message.id}`);
    }, [message.id]);

    // Update showProcess for live streams: Auto-show during thinking, auto-hide during/after response
    useEffect(() => {
        if (message.steps && message.steps.length > 0) {
            if (!message.content) {
                setShowProcess(true);
            } else if (message.content && !message.isCustomLoading) {
                // Once we have a final answer (isCustomLoading = false), hide the process log
                setShowProcess(false);
            }
        }
    }, [message.steps, message.content, message.isCustomLoading]);

    // Sync related comments when they arrive via props
    useEffect(() => {
        if (message.relatedComments && message.relatedComments.length > 0) {
            console.log('[CopilotMessage] New comments received via props:', message.relatedComments.length);
            const filteredResults = (message.relatedComments as StockComment[]).filter((c: StockComment) => {
                const source = c.source_name || c.source || c.platform || '';
                return source.toLowerCase() !== 'unknown';
            });
            setRelatedComments(filteredResults);
            setIsWaitingForMetadata(false); // Stop waiting
            if (message.csvDownloadLink) {
                setCsvDownloadLink(message.csvDownloadLink);
            }
        }
    }, [message.relatedComments, message.csvDownloadLink]);

    // Polling logic when waiting
    useEffect(() => {
        let interval: any;
        let timeout: any;

        if (isWaitingForMetadata && onRefreshSession) {
            console.log('[CopilotMessage] Starting polling interval...');
            // Poll every 5 seconds
            interval = setInterval(() => {
                console.log('[CopilotMessage] Polling for metadata refresh...');
                onRefreshSession();
            }, 5000);

            // Stop polling after 120 seconds (2 minutes)
            timeout = setTimeout(() => {
                console.log('[CopilotMessage] Polling timeout reached (120s). Stopping wait.');
                setIsWaitingForMetadata(false);
            }, 120000);
        }
        return () => {
            if (interval) {
                console.log('[CopilotMessage] Clearing polling interval');
                clearInterval(interval);
            }
            if (timeout) {
                clearTimeout(timeout);
            }
        };
    }, [isWaitingForMetadata, onRefreshSession]);

    const handleShowRelatedComments = () => {
        console.log('[CopilotMessage] handleShowRelatedComments clicked. Current state:', {
            showComments,
            relatedCommentsEmpty: relatedComments.length === 0,
            hasPropComments: !!(message.relatedComments && message.relatedComments.length > 0),
            hasRefreshCallback: !!onRefreshSession
        });

        if (!showComments && relatedComments.length === 0) {
            if (message.relatedComments && message.relatedComments.length > 0) {
                console.log('[CopilotMessage] Using comments from props');
                const filteredResults = (message.relatedComments as StockComment[]).filter((c: StockComment) => {
                    const source = c.source_name || c.source || c.platform || '';
                    return source.toLowerCase() !== 'unknown';
                }).sort((a, b) => {
                    const dateA = a.analyzed_at ? new Date(a.analyzed_at).getTime() : 0;
                    const dateB = b.analyzed_at ? new Date(b.analyzed_at).getTime() : 0;
                    return dateB - dateA; // Descending order
                });
                setRelatedComments(filteredResults);
            } else if (onRefreshSession) {
                console.log('[CopilotMessage] Setting isWaitingForMetadata = true and calling refresh');
                setIsWaitingForMetadata(true);
                onRefreshSession();
            } else {
                console.warn('[CopilotMessage] No comments and NO refresh callback available!');
            }
        }
        setShowComments(!showComments);
    };

    // Helper to parse bold text (**text**) and URLs
    const renderFormattedText = (text: any) => {
        if (!text) return null;
        const safeText = String(text);
        const parts = safeText.split(/(\*\*.*?\*\*)/g);

        return parts.map((part, index) => {
            if (part && part.startsWith('**') && part.endsWith('**')) {
                return (
                    <Box component="span" key={index} sx={styles.boldText}>
                        {part.slice(2, -2)}
                    </Box>
                );
            }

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
                                    onClick={(e) => e.stopPropagation()}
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

    const renderCausalityContent = (text: any) => {
        if (!text) return null;
        const safeText = String(text);
        let processed = safeText.replace(/([^\n])(#{3,}\s)/g, '$1\n$2');
        processed = processed.replace(/([^\n])(\s\d+\.\s)/g, '$1\n$2');
        processed = processed.replace(/([^\n])(\s\s)/g, '$1\n$2');

        const lines = processed.split('\n').filter(l => l.trim());

        return lines.map((line, idx) => {
            const trimmed = line.trim();
            if (trimmed.startsWith('### ')) {
                return (
                    <Typography key={idx} variant="subtitle1" sx={{ color: '#00af8e', fontWeight: 600, mt: 1.5, mb: 0.5 }}>
                        {renderFormattedText(trimmed.replace(/^###\s+/, ''))}
                    </Typography>
                );
            } else if (trimmed.startsWith('#### ')) {
                return (
                    <Typography key={idx} variant="subtitle2" sx={{ color: '#fff', fontWeight: 600, mt: 1, mb: 0.5 }}>
                        {renderFormattedText(trimmed.replace(/^####\s+/, ''))}
                    </Typography>
                );
            } else if (/^\d+\.\s/.test(trimmed)) {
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
                return (
                    <Typography key={idx} variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5, mb: 0.5 }}>
                        {renderFormattedText(trimmed)}
                    </Typography>
                );
            }
        });
    };

    const renderProcessLog = () => {
        if (!message.steps || message.steps.length === 0) return null;

        return (
            <Box sx={{ mb: 1.5, mt: 0.5 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        cursor: 'pointer',
                        opacity: 0.8,
                        '&:hover': { opacity: 1 }
                    }}
                    onClick={() => setShowProcess(!showProcess)}
                >
                    <Typography variant="caption" sx={{ color: '#00af8e', fontWeight: 600 }}>
                        {showProcess ? 'Hide Research Process' : `View Research Process (${message.steps.length} steps)`}
                    </Typography>
                    <Icon
                        path={mdiChevronDown}
                        size={0.6}
                        style={{
                            transform: showProcess ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s',
                            color: '#00af8e'
                        }}
                    />
                </Box>
                <Collapse in={showProcess}>
                    <Box sx={{
                        mt: 1,
                        pl: 1.5,
                        borderLeft: '1px solid rgba(0, 175, 142, 0.3)',
                        maxHeight: '200px',
                        overflowY: 'auto',
                        py: 0.5,
                        '&::-webkit-scrollbar': { width: '4px' },
                        '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '2px' }
                    }}>
                        {message.steps.map((step, idx) => (
                            <Typography key={idx} variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: '0.7rem', mb: 0.4 }}>
                                {step}
                            </Typography>
                        ))}
                    </Box>
                </Collapse>
            </Box>
        );
    };

    const renderBody = () => {
        const renderStatus = () => {
            if (message.role === 'assistant' && message.isCustomLoading) {
                return (
                    <Box sx={{ mt: 1, mb: 0.5 }}>
                        <DynamicLoadingMessage
                            messages={[message.loadingStatusText || 'Thinking...']}
                            interval={3000}
                            sx={{ color: '#fff' }}
                        />
                    </Box>
                );
            }
            return null;
        };

        if (message.role === 'user') {
            return (
                <Typography variant="body1" sx={styles.promptText}>
                    {renderFormattedText(message.content)}
                </Typography>
            );
        }

        const content = message.content || '';

        // Assistant is loading and NO CONTENT yet, just show loader and process log
        if (message.role === 'assistant' && message.isCustomLoading && !content) {
            return (
                <Box>
                    {renderProcessLog()}
                    {renderStatus()}
                </Box>
            );
        }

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

        if (points.length === 0 && !summary && !intro) {
            return (
                <Box>
                    {renderProcessLog()}
                    {renderStatus()}
                    <Typography variant="body1" sx={styles.promptText}>
                        {renderFormattedText(content)}
                    </Typography>
                </Box>
            );
        }

        return (
            <Box>
                {renderProcessLog()}
                {renderStatus()}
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

                {message.role === 'assistant' && !message.isCustomLoading && message.content !== 'Thinking...' && (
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
                                mt: 1,
                                p: 1.5,
                                bgcolor: 'black',
                                borderRadius: 1,
                                border: '1px solid rgba(255, 255, 255, 0.1)'
                            }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                        Related Comments
                                    </Typography>
                                </Box>
                                <Divider sx={{ mb: 1.5, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

                                {isWaitingForMetadata ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                        <ThinkingText />
                                    </Box>
                                ) : relatedComments.length > 0 ? (
                                    <Box sx={{ maxHeight: '300px', overflowY: 'auto', pr: 1, mr: -1 }}>
                                        <Stack spacing={1.5}>
                                            {relatedComments.slice(0, visibleCount).map((c, i) => (
                                                <Box key={i} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1 }}>
                                                    <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 0.5, color: '#fff' }}>
                                                        {c.text_en || c.text || (typeof c.message_text === 'object' ? (c.message_text as any).text_en || (c.message_text as any).content : c.message_text)}
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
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
                                                        </span>
                                                        {c.analyzed_at && (
                                                            <span style={{ color: 'rgba(255,255,255,0.5)' }}>
                                                                {new Date(c.analyzed_at).toLocaleString()}
                                                            </span>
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
                                        {csvDownloadLink && (
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                                <Button
                                                    size="small"
                                                    startIcon={<Icon path={mdiDownload} size={0.7} />}
                                                    onClick={handleDownload}
                                                    sx={{ textTransform: 'none', fontSize: '0.7rem', color: '#2196f3' }}
                                                >
                                                    Download CSV
                                                </Button>
                                            </Box>
                                        )}
                                    </Box>
                                ) : (
                                    <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                                        {message.chat_data_filename ? "No related comments found for this query." : "Reference data not available for this session message."}
                                    </Typography>
                                )}
                            </Box>
                        </Collapse>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default CopilotMessage;
