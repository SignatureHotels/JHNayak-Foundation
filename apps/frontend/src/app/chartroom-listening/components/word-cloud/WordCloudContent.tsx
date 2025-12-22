import { Box, Typography } from '@mui/material';
import { WordCloudWord } from '../../mock-data/word-cloud';
import { useWordCloudContentStyles } from './WordCloud.styles';

interface WordCloudContentProps {
  words: WordCloudWord[];
}

const WordCloudContent = ({ words }: WordCloudContentProps) => {
  const styles = useWordCloudContentStyles();

  return (
    <Box sx={styles.scrollContainer}>
      <Box sx={styles.wordCloudContainer}>
        {words.map((word) => (
          <Typography
            key={word.id}
            component="span"
            variant="body2"
            sx={styles.getWord(word.size, word.color, word.fontSize)}
          >
            {word.text}
          </Typography>
        ))}
      </Box>
    </Box>
  );
};

export default WordCloudContent;
