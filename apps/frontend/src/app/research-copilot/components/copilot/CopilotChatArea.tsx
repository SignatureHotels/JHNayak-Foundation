import { Box, Stack, Typography } from '@mui/material';
import { useCopilotChatAreaStyles } from './Copilot.styles';
import { ChatMessage } from '@ef-workspace/shared-utility';
import { useEffect, useRef } from 'react';
import CopilotMessage from './CopilotMessage';
import DynamicLoadingMessage from './DynamicLoadingMessage';

interface CopilotChatAreaProps {
  messages: ChatMessage[];
  isLoading?: boolean;
  mode?: 'global' | 'stock';
  stockId?: number; // Add stockId prop
  onSend?: (message: string) => void;
}

const CopilotChatArea = ({
  messages = [],
  isLoading,
  mode = 'global',
  stockId,
  onSend,
}: CopilotChatAreaProps) => {
  const styles = useCopilotChatAreaStyles();
  const containerRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (isLoading) {
      // While loading, scroll to bottom
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      });
    } else if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && lastMessageRef.current) {
        // Scroll to the top of the last assistant message
        const messageTop = lastMessageRef.current.offsetTop;
        container.scrollTo({
          top: messageTop,
          behavior: 'smooth'
        });
      } else {
        // Scroll to bottom
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  }, [messages, isLoading]);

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
    <Box sx={styles.root} ref={containerRef}>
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

      {messages.map((msg, idx) => (
        <Box
          key={msg.id}
          ref={idx === messages.length - 1 ? lastMessageRef : null}
        >
          <CopilotMessage message={msg} stockId={stockId} />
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
            <DynamicLoadingMessage
              messages={[
                'Analyzing Request...',
                'Scanning Market Data...',
                'Checking Sentiment Trends...',
                'Synthesizing Insights...'
              ]}
              sx={styles.promptText}
            />
          </Box>
        </Box>
      )}
      <div ref={bottomRef} />
    </Box>
  );
};

export default CopilotChatArea;
