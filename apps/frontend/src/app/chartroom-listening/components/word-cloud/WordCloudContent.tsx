import { Box, Typography, Tooltip } from '@mui/material';
import { WordCloudWord } from '../../mock-data/word-cloud';
import { useWordCloudContentStyles } from './WordCloud.styles';

interface WordCloudContentProps {
  words: WordCloudWord[];
  onWordClick?: (word: WordCloudWord) => void;
}

const WordCloudContent = ({ words, onWordClick }: WordCloudContentProps) => {
  const styles = useWordCloudContentStyles();

  return (
    <Box sx={styles.scrollContainer}>
      <Box sx={styles.wordCloudContainer}>
        {words.map((word) => {
          const messageCount = word.sample_messages?.length || 0;
          const tooltipTitle = `${word.text}: ${messageCount} message${messageCount !== 1 ? 's' : ''}`;

          return (
            <Tooltip key={word.id} title={tooltipTitle} arrow placement="top">
              <Typography
                component="span"
                variant="body2"
                sx={{
                  ...styles.getWord(word.size, word.color, word.fontSize),
                  cursor: 'pointer',
                  transition: 'opacity 0.2s',
                  '&:hover': {
                    opacity: 0.8,
                    textDecoration: 'underline'
                  }
                }}
                onClick={() => onWordClick?.(word)}
              >
                {word.text}
              </Typography>
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );
};

export default WordCloudContent;
