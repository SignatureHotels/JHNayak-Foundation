import { Box, Typography, Stack, Button, Collapse, Divider } from '@mui/material';
import { formatTimeAgo } from '../../../../utils';
import { useCopilotChatAreaStyles } from './Copilot.styles';
import { ChatMessage, StockComment } from '@ef-workspace/shared-utility';
import { useEffect, useRef, useState } from 'react';
import Icon from '@mdi/react';
import { mdiCommentTextMultipleOutline, mdiDownload } from '@mdi/js';
import { downloadStockCommentsCsv } from '../../../../api/chatroom-listening/chatroom-listening';
import apiClient from '../../../../utils/api-client';

interface CopilotChatAreaProps {
  messages: ChatMessage[];
  isLoading?: boolean;
  mode?: 'global' | 'stock';
  onSend?: (message: string) => void;
}

const RelatedCommentsBlock = ({ comments, csvLink }: { comments: StockComment[], csvLink?: string }) => {
  const [open, setOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);

  const handleDownload = async () => {
    if (!csvLink) return;
    try {
      const filename = csvLink.split('/').pop();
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

  const handleSeeMore = () => {
    setVisibleCount(prev => Math.min(prev + 5, comments.length));
  };

  const handleSeeLess = () => {
    setVisibleCount(5);
  };

  if (!comments || comments.length === 0) return null;

  return (
    <Box sx={{ mt: 2 }}>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Icon path={mdiCommentTextMultipleOutline} size={0.7} />}
        onClick={() => setOpen(!open)}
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
        {open ? 'Hide Related Comments' : 'Show Related Comments'}
      </Button>
      <Collapse in={open}>
        <Box sx={{
          mt: 1.5,
          p: 2,
          bgcolor: 'rgba(0,0,0,0.2)',
          borderRadius: 1,
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Related Comments ({comments.length})
            </Typography>
            {csvLink && (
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
          <Box sx={{ maxHeight: '300px', overflowY: 'auto', pr: 1, mr: -1 }}>
            <Stack spacing={1.5}>
              {comments.slice(0, visibleCount).map((c, i) => (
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

            {/* Pagination Controls */}
            {comments.length > 5 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, gap: 1 }}>
                {visibleCount < comments.length ? (
                  <Button
                    size="small"
                    onClick={handleSeeMore}
                    sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'none' }}
                  >
                    See More ({Math.min(5, comments.length - visibleCount)} more)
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
        </Box>
      </Collapse>
    </Box>
  );
};

const CopilotChatArea = ({
  messages = [],
  isLoading,
  mode = 'global',
  onSend,
}: CopilotChatAreaProps) => {
  const styles = useCopilotChatAreaStyles();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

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

  const renderContent = (msg: ChatMessage) => {
    if (msg.role === 'user') {
      return (
        <Typography variant="body1" sx={styles.promptText}>
          {renderFormattedText(msg.content)}
        </Typography>
      );
    }

    // Parse AI response structure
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

    const hasStructure = points.length > 0 || !!intro || !!summary;

    // Render Body
    const renderBody = () => {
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
    }

    return (
      <Box>
        {renderBody()}
        {msg.relatedComments && msg.relatedComments.length > 0 && (
          <RelatedCommentsBlock comments={msg.relatedComments} csvLink={msg.csvDownloadLink} />
        )}
      </Box>
    );
  };

  const stockQuestions = [
    'What is happening with this stock right now?',
    'Is this stock volatile right now?',
    'Is this stock behaving normally?',
    "How strong are this company's fundamentals?",
    "Is the company profitable?"
  ];

  const globalQuestions = [
    "What's the current state of my portfolio?",
    'What changed in my portfolio today?',
    'Give me a one-line executive summary.',
    'Is my portfolio behaving normally?',
  ];

  const suggestedQuestions = mode === 'stock' ? stockQuestions : globalQuestions;

  return (
    <Box sx={styles.root}>
      {messages.length === 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: 2,
          }}
        >
          <Stack spacing={1} sx={{ width: '100%', maxWidth: '400px' }}>
            {suggestedQuestions.map((q) => (
              <Box
                key={q}
                onClick={() => onSend?.(q)}
                sx={{
                  padding: '10px 16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                  },
                }}
              >
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '13px' }}>
                  {q}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {messages.map((msg) => (
        <Box key={msg.id} sx={styles.messageContainer(msg.role)}>
          <Stack direction="row" sx={styles.actionsStack(msg.role)}>
            <Typography
              variant="subtitle2"
              color={msg.role === 'user' ? 'primary.main' : 'text.secondary'}
            >
              {msg.role === 'user' ? 'You' : 'Argus AI'}
            </Typography>
            <Typography variant="caption" sx={styles.timeAgoText}>
              {formatTimeAgo(msg.timestamp)}
            </Typography>
          </Stack>
          <Box sx={styles.promptBox(msg.role)}>
            {renderContent(msg)}
          </Box>
        </Box>
      ))}

      {isLoading && (
        <Box key="loading" sx={styles.messageContainer('assistant')}>
          <Stack direction="row" sx={styles.actionsStack('assistant')}>
            <Typography variant="subtitle2" color="text.secondary">
              Argus AI
            </Typography>
          </Stack>
          <Box sx={styles.promptBox('assistant')}>
            <Typography variant="body1" sx={styles.promptText}>
              Thinking...
            </Typography>
          </Box>
        </Box>
      )}
      <div ref={bottomRef} />
    </Box>
  );
};

export default CopilotChatArea;
