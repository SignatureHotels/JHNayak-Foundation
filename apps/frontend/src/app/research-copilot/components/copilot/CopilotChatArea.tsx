import { Box, Typography, Stack } from '@mui/material';
import { formatTimeAgo } from '../../../../utils';
import { useCopilotChatAreaStyles } from './Copilot.styles';
import { ChatMessage } from '@ef-workspace/shared-utility';
import { useEffect, useRef } from 'react';

interface CopilotChatAreaProps {
  messages: ChatMessage[];
  isLoading?: boolean;
}

const CopilotChatArea = ({ messages = [], isLoading }: CopilotChatAreaProps) => {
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

    if (points.length === 0 && !summary && !intro) {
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

  return (
    <Box sx={styles.root}>
      {messages.length === 0 && (
        <Box sx={styles.promptBox('assistant')}>
          <Typography variant="body1" sx={styles.promptText}>
            How can I help you with your research today?
          </Typography>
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
