
import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, Collapse, CircularProgress, Divider } from '@mui/material';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { useAIChartBotMessageStyles } from './AIChatBot.styles';
import { useStockComments } from '../../../../api-hooks/chatroom-listening/useStockComments';
import Icon from '@mdi/react';
import { mdiDownload, mdiCommentTextMultipleOutline, mdiChevronDown } from '@mdi/js';

// Define Comment interface locally or import if available
interface StockComment {
  message_id: string;
  text: string;
  text_en?: string;
  content?: string;
  source?: string;
  source_name?: string;
  source_url?: string;
  main_source_url?: string;
  platform?: string;
  similarity?: number;
  similarity_score?: number;
  [key: string]: any;
}

interface AIChartBotMessageProps {
  message: ChatMessage;
  stockId?: number;
}

const AIChartBotMessage = ({ message, stockId }: AIChartBotMessageProps) => {
  const styles = useAIChartBotMessageStyles();
  const { searchComments, downloadCsv, isSearching } = useStockComments();

  // State for related comments
  const [showComments, setShowComments] = useState(false);
  const [relatedComments, setRelatedComments] = useState<StockComment[]>([]);
  const [csvDownloadLink, setCsvDownloadLink] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(5);
  const [showCausality, setShowCausality] = useState(false);

  const handleSeeMore = () => {
    setVisibleCount(prev => Math.min(prev + 5, relatedComments.length));
  };

  const handleSeeLess = () => {
    setVisibleCount(5);
  };

  // Use a ref to prevent double fetching in strict mode or re-renders
  const hasFetched = useRef(false);

  // Helper to parse bold text (**text**)
  const renderFormattedText = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part && part.startsWith('**') && part.endsWith('**')) {
        return (
          <Box component="span" key={index} sx={styles.boldText}>
            {part.slice(2, -2)}
          </Box>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const messageRef = useRef<HTMLDivElement>(null);

  // Pre-fetch related comments when an AI message mounts
  useEffect(() => {
    // If comments were pre-fetched by parent, use them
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
        if (entry.isIntersecting && message.sender === 'ai' && !hasFetched.current && message.text && message.text !== 'Thinking...') {
          hasFetched.current = true;
          const fetchComments = async () => {
            try {
              const targetStockId = stockId || 1;
              const response = await searchComments({ stockId: targetStockId, text: message.text, topK: 20 });

              if (response && response.results) {
                setRelatedComments(response.results);
                setCsvDownloadLink(response.csv_download_url);
              }
            } catch (error) {
              console.error('Error pre-fetching comments:', error);
              hasFetched.current = false; // Allow retry if needed
            }
          };
          fetchComments();
          observer.disconnect(); // Only fetch once
        }
      },
      { threshold: 0.1 } // Trigger when 10% visible
    );

    if (messageRef.current) {
      observer.observe(messageRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [message.sender, message.text, stockId, searchComments, message.relatedComments, message.csvDownloadLink]);

  const handleShowRelatedComments = () => {
    // Just toggle visibility. Data should be pre-fetching or fetched.
    // If failed/not fetched, we could trigger fetch here again if needed, 
    // but useEffect handles the primary flow.
    // For robustness, if empty and not searching, we could try again.
    if (!showComments && relatedComments.length === 0 && !isSearching) {
      // Trigger manual fetch if pre-fetch failed or missed
      const fetchCommentsManual = async () => {
        try {
          const targetStockId = stockId || 1;
          const response = await searchComments({ stockId: targetStockId, text: message.text, topK: 20 });
          if (response && response.results) {
            setRelatedComments(response.results);
            setCsvDownloadLink(response.csv_download_url);
          }
        } catch (err) {
          console.error("Manual fetch error", err);
        }
      };
      fetchCommentsManual();
    }
    setShowComments(!showComments);
  };

  const handleDownloadCsv = async () => {
    if (!csvDownloadLink) return;
    try {
      // Extract filename from the link if it's a full URL or just use the last segment
      const filename = csvDownloadLink.split('/').pop();
      if (!filename) return;

      const blob = await downloadCsv(filename);

      // Create download link
      const url = window.URL.createObjectURL(blob as Blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading CSV:', error);
    }
  };

  const renderContent = () => {
    const text = message.text || '';

    if (message.sender === 'user') {
      return (
        <Typography variant="body2" sx={styles.getMessageText(message.sender)}>
          {renderFormattedText(text)}
        </Typography>
      );
    }

    // Parse AI response structure
    const lines = text.split('\n').filter((l) => l.trim());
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
        // Start of a new point
        if (currentPoint) {
          points.push(currentPoint);
        }
        currentPoint = {
          number: pointMatch[1],
          title: pointMatch[2],
          explanation: '',
        };
      } else if (currentPoint) {
        // Inside a point - check if it's summary or explanation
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
        // Intro text before any points
        intro += line + '\n';
      } else {
        // Append to summary
        summary += line + '\n';
      }
    });

    // Push the last point if strictly processing points
    if (currentPoint) {
      points.push(currentPoint);
    }

    // If no structure detected (no points), render as plain text block
    let content;
    if (points.length === 0 && !summary && !intro) {
      content = (
        <Typography variant="body2" sx={styles.getMessageText('ai')}>
          {renderFormattedText(text || 'No response content available.')}
        </Typography>
      );
    } else {
      content = (
        <Box>
          {/* Intro Section */}
          {intro && (
            <Typography
              variant="body2"
              sx={{ ...styles.getMessageText('ai'), mb: 1.5 }}
            >
              {renderFormattedText(intro)}
            </Typography>
          )}

          {/* Points Section */}
          {points.map((point, idx) => (
            <Box key={idx} sx={styles.pointContainer}>
              <Box sx={styles.pointHeader}>
                <Typography variant="body2" sx={styles.pointNumber}>
                  {point.number}.
                </Typography>
                <Typography variant="body2" sx={styles.pointContent}>
                  {renderFormattedText(point.title)}
                </Typography>
              </Box>
              {point.explanation && (
                <Typography variant="caption" sx={styles.explanationText}>
                  {renderFormattedText(point.explanation)}
                </Typography>
              )}
            </Box>
          ))}

          {/* Summary Section */}
          {summary && (
            <Box sx={styles.summaryContainer}>
              <Typography variant="body2" sx={styles.getMessageText('ai')}>
                {renderFormattedText(summary)}
              </Typography>
            </Box>
          )}
        </Box>
      );
    }

    return (
      <>
        {content}

        {/* Causality Analysis Section */}
        {message.causality_analysis && (
          <Box sx={styles.causalityContainer}>
            <Box
              sx={styles.causalityHeader}
              onClick={() => setShowCausality(!showCausality)}
            >
              <Typography sx={styles.causalityTitle}>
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
              <Box sx={styles.causalityContent}>
                <Typography variant="body2" sx={styles.getMessageText('ai')}>
                  {renderFormattedText(message.causality_analysis)}
                </Typography>
              </Box>
            </Collapse>
          </Box>
        )}

        {/* Show Related Comments Button logic only for AI messages */}
        {message.sender === 'ai' && message.text !== 'Thinking...' && (
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Icon path={mdiCommentTextMultipleOutline} size={0.7} />}
              onClick={handleShowRelatedComments}
              sx={{
                alignSelf: 'flex-start',
                color: '#00af8e',
                borderColor: '#00af8e',
                textTransform: 'none',
                fontSize: '0.75rem',
                '&:hover': {
                  borderColor: '#00dcb2',
                  backgroundColor: 'rgba(0, 175, 142, 0.1)'
                }
              }}
            >
              {showComments ? 'Hide Related Comments' : 'Show Related Comments'}
            </Button>

            <Collapse in={showComments}>
              <Box sx={{
                mt: 1,
                p: 1.5,
                bgcolor: 'black', // Changed to black as requested
                borderRadius: 1,
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    Related Comments
                  </Typography>
                </Box>

                <Divider sx={{ mb: 1.5, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

                {isSearching ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                    <CircularProgress size={20} sx={{ color: '#00af8e' }} />
                  </Box>
                ) : relatedComments.length > 0 ? (
                  <>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pr: 0.5 }}>
                      {relatedComments.slice(0, visibleCount).map((comment, idx) => (
                        <Box key={idx} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 1 }}>
                          <Typography variant="caption" sx={{ color: 'text.primary', display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                            {comment.text_en || comment.content}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              Source:
                              <a
                                href={comment.source_url || comment.main_source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: '#2196f3', textDecoration: 'none' }}
                              >
                                {comment.source_name || comment.platform || 'Unknown'}
                              </a>
                            </span>
                            <span>Sim: {((comment.similarity_score || 0) * 100).toFixed(1)}%</span>
                          </Typography>
                        </Box>
                      ))}

                      {/* Pagination Controls */}
                      {relatedComments.length > 5 && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, gap: 1 }}>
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
                    {csvDownloadLink && (
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                        <Button
                          size="small"
                          startIcon={<Icon path={mdiDownload} size={0.7} />}
                          onClick={handleDownloadCsv}
                          sx={{
                            textTransform: 'none',
                            fontSize: '0.7rem',
                            color: '#2196f3'
                          }}
                        >
                          Download CSV
                        </Button>
                      </Box>
                    )}
                  </>
                ) : (
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                    No related comments found.
                  </Typography>
                )}
              </Box>
            </Collapse>
          </Box>
        )}
      </>
    );
  };

  return (
    <Box ref={messageRef} sx={styles.getMessageWrapper(message.sender)}>
      <Box sx={styles.getMessageBubble(message.sender)}>
        {renderContent()}
        <Typography variant="body2" sx={styles.getTimestamp(message.sender)}>
          {message.timestamp}
        </Typography>
      </Box>
    </Box>
  );
};

export default AIChartBotMessage;
