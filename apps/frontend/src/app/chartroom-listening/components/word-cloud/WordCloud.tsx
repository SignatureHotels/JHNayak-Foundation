import { CardLayout } from '../../../../components/card-layout';
import { wordCloudData } from '../../mock-data/word-cloud';
import WordCloudHeader from './WordCloudHeader';
import WordCloudContent from './WordCloudContent';
import { useWordCloudStyles } from './WordCloud.styles';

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
