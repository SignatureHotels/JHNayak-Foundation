import { Box, Typography, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { useWordCloudStyles } from './WordCloud.styles';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';
import { wordCloudData } from '../mock-data/word-cloud';
import { CardLayout } from '../../../../components/card-layout';

const WordCloud = () => {
  const styles = useWordCloudStyles();

  const handleCopy = () => {
    // Copy functionality can be implemented here
    console.log('Copy word cloud');
  };

  return (
    <CardLayout
      variant="black"
      padding={0}
      borderRadius={1.5}
      border={`1px solid ${ComponentColors.BORDER_DEFAULT}`}
      sx={styles.container}
    >
      {/* Header */}
      <Box sx={styles.header}>
        <Typography sx={styles.headerTitle}>
          {ComponentLabels.WORD_CLOUD}
        </Typography>
        <IconButton sx={styles.copyButton} onClick={handleCopy} size="small">
          <Icon
            path={ComponentIcons.COPY}
            size={0.9}
            color={ComponentColors.TEXT_WHITE}
          />
        </IconButton>
      </Box>

      {/* Word Cloud Content */}
      <Box sx={styles.wordCloudContainer}>
        {wordCloudData.map((word) => (
          <Typography key={word.id} sx={styles.word(word.size, word.color)}>
            {word.text}
          </Typography>
        ))}
      </Box>
    </CardLayout>
  );
};

export default WordCloud;
