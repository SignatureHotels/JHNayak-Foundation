import { Box, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { wordCloudData } from '../../mock-data/word-cloud';
import { CardLayout } from '../../../../components/card-layout';
import WordCloudHeader from './WordCloudHeader';
import WordCloudContent from './WordCloudContent';

const useWordCloudStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: theme.spacing(82), // 656px / 8 = 82
      ...commonStyles.backgroundColor(themeColors.black),
      height: theme.spacing(32.625), // 261px / 8 = 32.625
      padding: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
  };
};

const WordCloud = () => {
  const styles = useWordCloudStyles();

  const handleCopy = () => {
    // Copy functionality can be implemented here
    // TODO: Implement copy functionality
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <WordCloudHeader onCopy={handleCopy} />
      <WordCloudContent words={wordCloudData} />
    </CardLayout>
  );
};

export default WordCloud;
