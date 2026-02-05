
import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, Collapse, Divider } from '@mui/material';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { useAIChartBotMessageStyles } from './AIChatBot.styles';
import { useStockComments } from '../../../../api-hooks/chatroom-listening/useStockComments';
import DynamicLoadingMessage from '../../../research-copilot/components/copilot/DynamicLoadingMessage';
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
  relevance_score?: number;
  [key: string]: any;
}

interface AIChartBotMessageProps {
  message: ChatMessage;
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

const AIChartBotMessage = ({ message, stockId, onRefreshSession }: AIChartBotMessageProps) => {
  const styles = useAIChartBotMessageStyles();
  const { downloadCsv } = useStockComments();

  // State for related comments
  const [showComments, setShowComments] = useState(false);
  const [relatedComments, setRelatedComments] = useState<StockComment[]>([]);
  const [csvDownloadLink, setCsvDownloadLink] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(5);
  const [showCausality, setShowCausality] = useState(false);
  const [isWaitingForMetadata, setIsWaitingForMetadata] = useState(false);

  // Sync related comments when they arrive via props
  useEffect(() => {
    if (message.relatedComments && message.relatedComments.length > 0) {
      const filteredResults = (message.relatedComments as StockComment[]).filter((c: StockComment) => {
        const source = c.source_name || c.source || c.platform || '';
        return source.toLowerCase() !== 'unknown';
      }).sort((a, b) => {
        const dateA = a.analyzed_at ? new Date(a.analyzed_at).getTime() : 0;
        const dateB = b.analyzed_at ? new Date(b.analyzed_at).getTime() : 0;
        return dateB - dateA; // Descending order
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
      // Poll every 5 seconds
      interval = setInterval(() => {
        console.log('[AIChatBotMessage] Polling for metadata refresh...');
        onRefreshSession();
      }, 5000);

      // Stop polling after 120 seconds (2 minutes)
      timeout = setTimeout(() => {
        console.log('[AIChatBotMessage] Polling timeout reached (120s). Stopping wait.');
        setIsWaitingForMetadata(false);
      }, 120000);
    }
    return () => {
      clearInterval(interval);
      if (timeout) clearTimeout(timeout);
    };
  }, [isWaitingForMetadata, onRefreshSession]);

  const handleSeeMore = () => {
    setVisibleCount(prev => Math.min(prev + 5, relatedComments.length));
  };

  const handleSeeLess = () => {
    setVisibleCount(5);
  };

  // Helper to parse bold text (**text**) and URLs
  const renderFormattedText = (text: string) => {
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

  const messageRef = useRef<HTMLDivElement>(null);

  const handleShowRelatedComments = () => {
    if (!showComments && relatedComments.length === 0) {
      if (message.relatedComments && message.relatedComments.length > 0) {
        const filteredResults = (message.relatedComments as StockComment[]).filter((c: StockComment) => {
          const source = c.source_name || c.source || c.platform || '';
          return source.toLowerCase() !== 'unknown';
        });
        setRelatedComments(filteredResults);
      } else if (onRefreshSession) {
        setIsWaitingForMetadata(true);
      }
    }
    setShowComments(!showComments);
  };

  const handleDownloadCsv = async () => {
    if (!csvDownloadLink) return;
    try {
      const filename = csvDownloadLink.split('/').pop();
      if (!filename) return;
      const blob = await downloadCsv(filename);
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

    if (message.isCustomLoading) {
      return (
        <DynamicLoadingMessage
          messages={[message.loadingStatusText || 'Processing...']}
          variant="body2"
          sx={styles.getMessageText('ai')}
        />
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
        if (currentPoint) {
          points.push(currentPoint);
        }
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

    if (currentPoint) {
      points.push(currentPoint);
    }

    let innerContent;
    if (points.length === 0 && !summary && !intro) {
      innerContent = (
        <Typography variant="body2" sx={styles.getMessageText('ai')}>
          {renderFormattedText(text || 'No response content available.')}
        </Typography>
      );
    } else {
      innerContent = (
        <Box>
          {intro && (
            <Typography variant="body2" sx={{ ...styles.getMessageText('ai'), mb: 1.5 }}>
              {renderFormattedText(intro)}
            </Typography>
          )}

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
        {innerContent}

        {message.causality_analysis && (
          <Box sx={styles.causalityContainer}>
            <Box sx={styles.causalityHeader} onClick={() => setShowCausality(!showCausality)}>
              <Typography sx={styles.causalityTitle}>Causality Analysis</Typography>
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

        {message.sender === 'ai' && message.id !== 'loading' && (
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
                  <>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pr: 0.5 }}>
                      {relatedComments.slice(0, visibleCount).map((comment, idx) => (
                        <Box key={idx} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 1 }}>
                          <Typography variant="caption" sx={{ color: 'text.primary', display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                            {comment.text_en || comment.content || (typeof comment.message_text === 'object' ? (comment.message_text as any).text_en || (comment.message_text as any).content : comment.message_text)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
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
                            {comment.analyzed_at && (
                              <span style={{ color: '#888' }}>
                                {new Date(comment.analyzed_at).toLocaleString()}
                              </span>
                            )}
                          </Typography>
                        </Box>
                      ))}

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
                          sx={{ textTransform: 'none', fontSize: '0.7rem', color: '#2196f3' }}
                        >
                          Download CSV
                        </Button>
                      </Box>
                    )}
                  </>
                ) : (
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                    {message.chat_data_filename
                      ? "No related comments found for this query."
                      : "Reference data not available for this session message."}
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
