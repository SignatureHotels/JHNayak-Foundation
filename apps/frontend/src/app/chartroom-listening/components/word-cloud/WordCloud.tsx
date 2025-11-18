import { Box } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { wordCloudData } from '../../mock-data/word-cloud';
import { CardLayout } from '../../../../components/card-layout';
import WordCloudHeader from './WordCloudHeader';
import WordCloudContent from './WordCloudContent';

const useWordCloudStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '656px',
      backgroundColor: ComponentColors.BG_BLACK,
      height: '261px',
      padding: 0,
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
  };
};

const WordCloud = () => {
  const styles = useWordCloudStyles();

  const handleCopy = () => {
    // Copy functionality can be implemented here
    console.log('Copy word cloud');
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <WordCloudHeader onCopy={handleCopy} />
      <WordCloudContent words={wordCloudData} />
    </CardLayout>
  );
};

export default WordCloud;
