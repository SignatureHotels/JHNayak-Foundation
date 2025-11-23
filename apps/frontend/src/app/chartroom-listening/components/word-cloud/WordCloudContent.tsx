import { Box, Typography, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { WordCloudWord } from '../../mock-data/word-cloud';

interface WordCloudContentProps {
  words: WordCloudWord[];
}

const useWordCloudContentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    wordCloudContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      ...commonStyles.flexAlignCenter,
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
      color: color === 'red' ? themeColors.red : themeColors.white,
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.2,
      cursor: 'default',
      whiteSpace: 'nowrap',
      ...(size === 'large' && {
        fontSize: theme.spacing(3.5), // 28px / 8 = 3.5
        fontWeight: theme.typography.button.fontWeight || 500,
      }),
      ...(size === 'medium' && {
        fontSize: theme.spacing(2.25), // 18px / 8 = 2.25
        fontWeight: theme.typography.body2.fontWeight || 400,
      }),
      ...(size === 'small' && {
        fontSize: theme.typography.body2.fontSize || '14px',
        fontWeight: theme.typography.body2.fontWeight || 400,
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
