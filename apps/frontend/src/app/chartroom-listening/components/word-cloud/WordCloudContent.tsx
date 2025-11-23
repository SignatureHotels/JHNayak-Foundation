import { Box, Typography } from '@mui/material';
import { WordCloudWord } from '../../mock-data/word-cloud';
import { useWordCloudContentStyles } from './WordCloudContent.styles';

interface WordCloudContentProps {
  words: WordCloudWord[];
}

const WordCloudContent = ({ words }: WordCloudContentProps) => {
  const styles = useWordCloudContentStyles();

  return (
    <Box sx={styles.wordCloudContainer}>
      {words.map((word) => (
        <Typography key={word.id} sx={styles.getWord(word.size, word.color)}>
          {word.text}
        </Typography>
      ))}
    </Box>
  );
};

export default WordCloudContent;
