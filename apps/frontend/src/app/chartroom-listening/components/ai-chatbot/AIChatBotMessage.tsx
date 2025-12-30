import { Box, Typography } from '@mui/material';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { useAIChartBotMessageStyles } from './AIChatBot.styles';

interface AIChartBotMessageProps {
  message: ChatMessage;
}

const AIChartBotMessage = ({ message }: AIChartBotMessageProps) => {
  const styles = useAIChartBotMessageStyles();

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
    if (points.length === 0 && !summary && !intro) {
      return (
        <Typography variant="body2" sx={styles.getMessageText('ai')}>
          {renderFormattedText(text || 'No response content available.')}
        </Typography>
      );
    }

    return (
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
  };

  return (
    <Box sx={styles.getMessageWrapper(message.sender)}>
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
