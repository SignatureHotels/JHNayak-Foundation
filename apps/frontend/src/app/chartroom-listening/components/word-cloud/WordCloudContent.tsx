import { Box, Typography } from '@mui/material';
import { WordCloudWord } from '../../mock-data/word-cloud';
import { useWordCloudContentStyles } from './WordCloud.styles';

interface WordCloudContentProps {
  words: WordCloudWord[];
  onWordClick?: (word: string) => void;
}

const WordCloudContent = ({ words, onWordClick }: WordCloudContentProps) => {
  const styles = useWordCloudContentStyles();

  return (
    <Box sx={styles.scrollContainer}>
      <Box sx={styles.wordCloudContainer}>
        {words.map((word) => (
          <Typography
            key={word.id}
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
            onClick={() => onWordClick?.(word.text)}
          >
            {word.text}
          </Typography>
        ))}
      </Box>
    </Box>
  );
};

export default WordCloudContent;
