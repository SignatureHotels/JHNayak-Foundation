import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { WordCloudWord } from '../../mock-data/word-cloud';

interface WordCloudContentProps {
  words: WordCloudWord[];
}

const useWordCloudContentStyles = () => {
  const theme = useTheme();

  return {
    wordCloudContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'flex-start',
      alignContent: 'flex-start',
      gap: theme.spacing(1, 1.5),
      padding: theme.spacing(2, 3),
      flex: 1,
      minHeight: 0,
      overflow: 'hidden',
      height: 'calc(100% - 64px)', // Subtract header height
    },
    word: (size: 'large' | 'medium' | 'small', color: 'white' | 'red') => ({
      color: color === 'red' ? themeColors.red : ComponentColors.TEXT_WHITE,
      fontWeight: 400,
      lineHeight: 1.2,
      cursor: 'default',
      whiteSpace: 'nowrap',
      ...(size === 'large' && {
        fontSize: '28px',
        fontWeight: 500,
      }),
      ...(size === 'medium' && {
        fontSize: '18px',
        fontWeight: 400,
      }),
      ...(size === 'small' && {
        fontSize: '14px',
        fontWeight: 400,
      }),
    }),
  };
};

const WordCloudContent = ({ words }: WordCloudContentProps) => {
  const styles = useWordCloudContentStyles();

  return (
    <Box sx={styles.wordCloudContainer}>
      {words.map((word) => (
        <Typography key={word.id} sx={styles.word(word.size, word.color)}>
          {word.text}
        </Typography>
      ))}
    </Box>
  );
};

export default WordCloudContent;
