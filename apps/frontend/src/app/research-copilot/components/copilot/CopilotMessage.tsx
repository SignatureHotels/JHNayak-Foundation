
import { Box, Typography, Stack, Button, Collapse, Divider, CircularProgress } from '@mui/material';
import { formatTimeAgo } from '../../../../utils';
import { useCopilotChatAreaStyles } from './Copilot.styles';
import { ChatMessage, StockComment } from '@ef-workspace/shared-utility';
import { useEffect, useRef, useState } from 'react';
import Icon from '@mdi/react';
import { mdiCommentTextMultipleOutline, mdiDownload } from '@mdi/js';
import { downloadStockCommentsCsv } from '../../../../api/chatroom-listening/chatroom-listening';
import apiClient from '../../../../utils/api-client';
import { useStockComments } from '../../../../api-hooks/chatroom-listening/useStockComments';

interface CopilotMessageProps {
    message: ChatMessage;
    stockId?: number;
}

const CopilotMessage = ({ message, stockId }: CopilotMessageProps) => {
    const styles = useCopilotChatAreaStyles();
    const { searchComments, isSearching } = useStockComments();

    const [showComments, setShowComments] = useState(false);
    const [relatedComments, setRelatedComments] = useState<StockComment[]>([]);
    const [csvDownloadLink, setCsvDownloadLink] = useState<string | null>(null);
    const [visibleCount, setVisibleCount] = useState(5);

    const hasFetched = useRef(false);
    const messageRef = useRef<HTMLDivElement>(null);

    // Lazy Load Comments
    useEffect(() => {
        // If comments already provided (pre-fetched), use them
        if (message.relatedComments && message.relatedComments.length > 0) {
            setRelatedComments(message.relatedComments);
            if (message.csvDownloadLink) {
                setCsvDownloadLink(message.csvDownloadLink);
            }
            return;
        }

        // Lazy load: Fetch only when visible
        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (entry.isIntersecting && message.role === 'assistant' && !hasFetched.current && message.content) {
                    // Skip if "Thinking..." placeholder
                    if (message.content === 'Thinking...') return;

                    hasFetched.current = true;

                    const fetchComments = async () => {
                        try {
                            // If global mode, logic might differ, but assuming stockId is passed if relevant
                            // If no stockId, we might default to 1 or handle gracefully
                            const targetStockId = stockId || 1;

                            const response = await searchComments({
                                stockId: targetStockId,
                                text: message.content,
                                topK: 20
                            });

                            if (response && response.results) {
                                setRelatedComments(response.results);
                                setCsvDownloadLink(response.csv_download_url);
                            }
                        } catch (error) {
                            console.error('Error fetching comments for copilot:', error);
                            hasFetched.current = false;
                        }
                    };
                    fetchComments();
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );

        if (messageRef.current) {
            observer.observe(messageRef.current);
        }

        return () => observer.disconnect();
    }, [message.role, message.content, message.relatedComments, message.csvDownloadLink, stockId, searchComments]);


    // ... Existing render helpers (renderFormattedText, renderContent) ...
    // Helper to parse bold text (**text**)
    const renderFormattedText = (text: string) => {
        if (!text) return null;
        const parts = text.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return (
                    <Box component="span" key={index} sx={styles.boldText}>
                        {part.slice(2, -2)}
                    </Box>
                );
            }
            return <span key={index}>{part}</span>;
        });
    };

    const renderBody = () => {
        const msg = message;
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

                {/* Render Related Comments if available */}
                {message.role === 'assistant' && message.content !== 'Thinking...' && (
                    <>
                        {/* Button and Collapse Logic Inline or Subcomponent */}
                        {/* Reusing logic from CopilotChatArea roughly, but adapted */}
                        <Box sx={{ mt: 2 }}>
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Icon path={mdiCommentTextMultipleOutline} size={0.7} />}
                                onClick={() => setShowComments(!showComments)}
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

                                    {isSearching && relatedComments.length === 0 ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                            <CircularProgress size={20} />
                                        </Box>
                                    ) : relatedComments.length > 0 ? (
                                        <Box sx={{ maxHeight: '300px', overflowY: 'auto', pr: 1, mr: -1 }}>
                                            <Stack spacing={1.5}>
                                                {relatedComments.slice(0, visibleCount).map((c, i) => (
                                                    <Box key={i} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1 }}>
                                                        <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 0.5, color: '#fff' }}>
                                                            {c.text_en || c.text}
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
                                                            <span>Sim: {((c.similarity_score || 0) * 100).toFixed(0)}%</span>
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
                                            No related comments found.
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
